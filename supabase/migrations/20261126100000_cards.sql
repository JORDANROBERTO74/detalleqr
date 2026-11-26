-- Core card model: one row per card, one content blob, its media and its order.

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  template_slug text not null,
  slug text not null unique,
  status text not null default 'draft' check (status in ('draft', 'published')),
  paid_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create index cards_user_id_created_at_idx on public.cards (user_id, created_at desc);

create table public.card_content (
  card_id uuid primary key references public.cards (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.cards (id) on delete cascade,
  kind text not null check (kind in ('image', 'video')),
  object_key text not null unique,
  width integer,
  height integer,
  bytes integer,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index media_card_id_sort_order_idx on public.media (card_id, sort_order);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null unique references public.cards (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  stripe_session_id text unique,
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'usd',
  coupon_code text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'refunded', 'disputed')),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index orders_user_id_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status);

-- Publishing is a paid action. The rule lives in the database so a buggy
-- server action cannot publish an unpaid card.
create function public.enforce_card_publish_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.paid_at is null then
    raise exception 'card requires payment before publishing' using errcode = 'P0001';
  end if;

  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;

  return new;
end;
$$;

create trigger cards_enforce_publish_rules
before insert or update on public.cards
for each row execute function public.enforce_card_publish_rules();

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger card_content_set_updated_at
before update on public.card_content
for each row execute function public.set_updated_at();
