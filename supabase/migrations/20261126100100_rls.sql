-- Row-level security. Every policy re-evaluates auth.uid() through a subquery
-- so Postgres can treat it as a constant for the whole statement.

alter table public.cards enable row level security;
alter table public.card_content enable row level security;
alter table public.media enable row level security;
alter table public.orders enable row level security;

-- cards -------------------------------------------------------------------
create policy "cards_select_own" on public.cards
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "cards_select_published" on public.cards
  for select to anon
  using (status = 'published');

create policy "cards_insert_own" on public.cards
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "cards_update_own" on public.cards
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "cards_delete_own" on public.cards
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- card_content ------------------------------------------------------------
create policy "card_content_select_own" on public.card_content
  for select to authenticated
  using (exists (
    select 1 from public.cards c
    where c.id = card_content.card_id and c.user_id = (select auth.uid())
  ));

create policy "card_content_select_published" on public.card_content
  for select to anon
  using (exists (
    select 1 from public.cards c
    where c.id = card_content.card_id and c.status = 'published'
  ));

create policy "card_content_insert_own" on public.card_content
  for insert to authenticated
  with check (exists (
    select 1 from public.cards c
    where c.id = card_content.card_id and c.user_id = (select auth.uid())
  ));

create policy "card_content_update_own" on public.card_content
  for update to authenticated
  using (exists (
    select 1 from public.cards c
    where c.id = card_content.card_id and c.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.cards c
    where c.id = card_content.card_id and c.user_id = (select auth.uid())
  ));

create policy "card_content_delete_own" on public.card_content
  for delete to authenticated
  using (exists (
    select 1 from public.cards c
    where c.id = card_content.card_id and c.user_id = (select auth.uid())
  ));

-- media -------------------------------------------------------------------
create policy "media_select_own" on public.media
  for select to authenticated
  using (exists (
    select 1 from public.cards c
    where c.id = media.card_id and c.user_id = (select auth.uid())
  ));

create policy "media_select_published" on public.media
  for select to anon
  using (exists (
    select 1 from public.cards c
    where c.id = media.card_id and c.status = 'published'
  ));

create policy "media_insert_own" on public.media
  for insert to authenticated
  with check (exists (
    select 1 from public.cards c
    where c.id = media.card_id and c.user_id = (select auth.uid())
  ));

create policy "media_update_own" on public.media
  for update to authenticated
  using (exists (
    select 1 from public.cards c
    where c.id = media.card_id and c.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.cards c
    where c.id = media.card_id and c.user_id = (select auth.uid())
  ));

create policy "media_delete_own" on public.media
  for delete to authenticated
  using (exists (
    select 1 from public.cards c
    where c.id = media.card_id and c.user_id = (select auth.uid())
  ));

-- orders: read-only for the owner. Writes come from the service role only
-- (checkout, webhook, cron), so no insert/update/delete policies exist.
create policy "orders_select_own" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()));
