alter table public.wishes
  add column if not exists image_url text;

drop policy if exists "Users can upload own wish photos" on storage.objects;
create policy "Users can upload own wish photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = 'wishes'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "Users can remove own wish photos" on storage.objects;
create policy "Users can remove own wish photos"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = 'wishes'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
