-- Synthetic metadata only. No file upload, Cloudinary call or Storage deletion.
begin;
insert into auth.users (id, raw_user_meta_data) values
  ('00000000-0000-4000-8000-000000000094', '{"role":"job_seeker"}'),
  ('00000000-0000-4000-8000-000000000095', '{"role":"employer"}');

-- Register the records normally written by nyambi-images.
set local role service_role;
with fixtures(owner_id, purpose, id) as (values
  ('00000000-0000-4000-8000-000000000094', 'avatar',    '00000000-0000-4000-8000-000000000901'),
  ('00000000-0000-4000-8000-000000000094', 'avatar',    '00000000-0000-4000-8000-000000000902'),
  ('00000000-0000-4000-8000-000000000094', 'portfolio', '00000000-0000-4000-8000-000000000903'),
  ('00000000-0000-4000-8000-000000000095', 'logo',      '00000000-0000-4000-8000-000000000904')
)
insert into public.profile_images(id, owner_id, purpose, asset_id, public_id, version, delivery, url)
select id::uuid, owner_id::uuid, purpose, 'fixture-' || id, 'nyambi/' || purpose || '/' || id, 1, 'upload',
  'https://res.cloudinary.com/fixture/image/upload/v1/nyambi/' || purpose || '/' || id || '.jpg'
from fixtures;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000094';
insert into storage.objects(bucket_id, name, metadata)
select 'documents', auth.uid()::text || '/' || filename, '{"mimetype":"application/pdf","size":1024}'::jsonb
from (values ('cv-1700000000000.pdf'), ('portfolio-1700000000001.pdf')) files(filename);

do $$
declare
  base constant text := 'https://res.cloudinary.com/fixture/image/upload/v1/nyambi/';
  avatar constant text := base || 'avatar/00000000-0000-4000-8000-000000000901.jpg';
  replacement constant text := base || 'avatar/00000000-0000-4000-8000-000000000902.jpg';
  picture constant text := base || 'portfolio/00000000-0000-4000-8000-000000000903.jpg';
  cv constant jsonb := '{"name":"cv.pdf","size":1024,"savedAt":1700000000000}';
  items constant jsonb := jsonb_build_array(
    jsonb_build_object('id','portfolio-1700000000002','mediaKind','image','url',picture,
      'title','Foto','description','','createdAt','2023-11-14T22:13:20.002Z'),
    jsonb_build_object('id','portfolio-1700000000001','mediaKind','file','url','contoh.pdf',
      'title','PDF','description','','createdAt','2023-11-14T22:13:20.001Z'));
  saved jsonb;
begin
  perform public.save_profile_fields(jsonb_build_object('photo',avatar,'resume',cv,'portfolios',items));
  select details into strict saved from public.profiles where id = auth.uid();
  if saved->>'photo' is distinct from avatar or saved->'portfolios' is distinct from items
    or saved->'resume' is distinct from cv then raise exception 'Media fields missing'; end if;
  if (select count(*) from storage.objects where bucket_id = 'documents' and name in (
    auth.uid()::text || '/cv-' || (saved #>> '{resume,savedAt}') || '.pdf',
    auth.uid()::text || '/' || (saved #>> '{portfolios,1,id}') || '.pdf'
  )) <> 2 then raise exception 'Expected both profile PDFs'; end if;

  perform public.save_profile_fields(jsonb_build_object('photo',replacement));
  select details into strict saved from public.profiles where id = auth.uid();
  if saved->>'photo' is distinct from replacement or saved->'portfolios' is distinct from items
    or saved->'resume' is distinct from cv then raise exception 'Avatar replacement failed'; end if;

  perform public.save_profile_fields('{"resume":null,"portfolios":[]}');
  select details into strict saved from public.profiles where id = auth.uid();
  if saved ? 'resume' or saved->'portfolios' is distinct from '[]'::jsonb
    or saved->>'photo' is distinct from replacement then raise exception 'Media unlink failed'; end if;
end;
$$;

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000095';
do $$
declare
  logo constant text := 'https://res.cloudinary.com/fixture/image/upload/v1/nyambi/logo/00000000-0000-4000-8000-000000000904.jpg';
begin
  perform public.save_profile_fields(jsonb_build_object('photo',logo));
  if not exists (select from public.profiles where id = auth.uid() and details->>'photo' = logo)
    then raise exception 'Company logo missing'; end if;
end;
$$;
reset role;
rollback;
