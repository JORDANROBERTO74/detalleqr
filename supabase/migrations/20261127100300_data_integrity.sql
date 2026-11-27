-- Keep the template registry and the content payload bounded.

alter table public.cards
  add constraint cards_template_slug_check check (template_slug in ('graduation'));

alter table public.card_content
  add constraint card_content_size_check check (pg_column_size(data) < 32768);
