-- Storage bucket for card media. Public reads (the card itself is unlisted and
-- the object keys contain random ids); writes are limited to the card owner.

insert into storage.buckets (id, name, public)
values ('cards', 'cards', true)
on conflict (id) do nothing;

create policy "cards_media_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'cards');

create policy "cards_media_owner_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'cards'
    and exists (
      select 1 from public.cards c
      where c.id::text = (storage.foldername(name))[1]
        and c.user_id = (select auth.uid())
    )
  );

create policy "cards_media_owner_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'cards'
    and exists (
      select 1 from public.cards c
      where c.id::text = (storage.foldername(name))[1]
        and c.user_id = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'cards'
    and exists (
      select 1 from public.cards c
      where c.id::text = (storage.foldername(name))[1]
        and c.user_id = (select auth.uid())
    )
  );

create policy "cards_media_owner_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'cards'
    and exists (
      select 1 from public.cards c
      where c.id::text = (storage.foldername(name))[1]
        and c.user_id = (select auth.uid())
    )
  );
