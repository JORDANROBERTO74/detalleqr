-- One SELECT policy per role: "own OR published" for signed-in users, published
-- only for anonymous visitors. Two permissive policies per role would be
-- evaluated on every row for no benefit.

drop policy "cards_select_own" on public.cards;
drop policy "cards_select_published" on public.cards;
create policy "cards_select_authenticated" on public.cards
  for select to authenticated
  using (user_id = (select auth.uid()) or status = 'published');
create policy "cards_select_anon" on public.cards
  for select to anon
  using (status = 'published');

drop policy "card_content_select_own" on public.card_content;
drop policy "card_content_select_published" on public.card_content;
create policy "card_content_select_authenticated" on public.card_content
  for select to authenticated
  using (exists (
    select 1 from public.cards c
    where c.id = card_content.card_id
      and (c.user_id = (select auth.uid()) or c.status = 'published')
  ));
create policy "card_content_select_anon" on public.card_content
  for select to anon
  using (exists (
    select 1 from public.cards c
    where c.id = card_content.card_id and c.status = 'published'
  ));

drop policy "media_select_own" on public.media;
drop policy "media_select_published" on public.media;
create policy "media_select_authenticated" on public.media
  for select to authenticated
  using (exists (
    select 1 from public.cards c
    where c.id = media.card_id
      and (c.user_id = (select auth.uid()) or c.status = 'published')
  ));
create policy "media_select_anon" on public.media
  for select to anon
  using (exists (
    select 1 from public.cards c
    where c.id = media.card_id and c.status = 'published'
  ));
