-- Billing fields and published visibility are server/data rules, not client choices.

create or replace function public.enforce_card_publish_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Requests carrying a user JWT may never touch billing fields or the slug.
  -- The service role (Stripe fulfilment) and direct SQL (dashboard) are allowed.
  if coalesce(auth.role(), '') in ('authenticated', 'anon') then
    if tg_op = 'INSERT' and new.paid_at is not null then
      raise exception 'card payment is server-managed' using errcode = 'P0001';
    end if;

    if tg_op = 'UPDATE' then
      if new.paid_at is distinct from old.paid_at
         or new.published_at is distinct from old.published_at
         or new.slug is distinct from old.slug
         or new.user_id is distinct from old.user_id then
        raise exception 'card billing fields are server-managed' using errcode = 'P0001';
      end if;

      if new.status = 'published' and old.paid_at is null then
        raise exception 'card requires payment before publishing' using errcode = 'P0001';
      end if;
    end if;
  end if;

  if new.status = 'published' and new.paid_at is null then
    raise exception 'card requires payment before publishing' using errcode = 'P0001';
  end if;

  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;

  return new;
end;
$$;

-- Published cards are public content: both anonymous visitors and signed-in
-- users must be able to read them (the "own" policies still apply per user).
drop policy "cards_select_published" on public.cards;
create policy "cards_select_published" on public.cards
  for select to anon, authenticated
  using (status = 'published');

drop policy "card_content_select_published" on public.card_content;
create policy "card_content_select_published" on public.card_content
  for select to anon, authenticated
  using (exists (
    select 1 from public.cards c
    where c.id = card_content.card_id and c.status = 'published'
  ));

drop policy "media_select_published" on public.media;
create policy "media_select_published" on public.media
  for select to anon, authenticated
  using (exists (
    select 1 from public.cards c
    where c.id = media.card_id and c.status = 'published'
  ));
