-- Allow the second template without dropping the validation added in hardening.

alter table public.cards drop constraint cards_template_slug_check;

alter table public.cards
  add constraint cards_template_slug_check check (template_slug in ('graduation', 'birthday'));
