begin;
insert into auth.users(id,raw_user_meta_data)
select ('00000000-0000-4000-8000-00000000007'||i)::uuid,
 jsonb_build_object('role',case when i=1 then 'employer' else 'job_seeker' end)
from generate_series(1,3) i;
set local role authenticated;
do $$
declare
  company text := '00000000-0000-4000-8000-000000000071';
  worker text := '00000000-0000-4000-8000-000000000072';
  post_id uuid;
  project uuid;
begin
  perform set_config('request.jwt.claim.sub',worker,true);
  post_id := public.publish_project('Desain','Dua halaman',100,3,1);
  perform set_config('request.jwt.claim.sub',company,true);
  project := public.offer_project(post_id,'Desain katalog',90);
  begin
    perform public.act_project(project,0,'{"op":"agreed"}');
    raise exception 'Self acceptance';
  exception when raise_exception then if sqlerrm <> 'Action unavailable' then raise; end if; end;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000073',true);
  if exists(select from public.freelance_projects where id=project) then raise exception 'Foreign access'; end if;
  begin
    perform public.act_project(project,0,'{"op":"agreed"}');
    raise exception 'Foreign change';
  exception when no_data_found then null; end;
  perform set_config('request.jwt.claim.sub',worker,true);
  perform public.close_project_post(post_id);
  perform public.act_project(project,0,'{"op":"counter","price":95}');
  perform set_config('request.jwt.claim.sub',company,true);
  if exists(select from public.project_posts where id=post_id) then raise exception 'Closed post'; end if;
  perform public.act_project(project,1,'{"op":"agreed"}');
  perform public.act_project(project,2,'{"op":"sign"}');
  perform set_config('request.jwt.claim.sub',worker,true);
  begin
    perform public.act_project(project,2,'{"op":"sign"}');
    raise exception 'Stale state';
  exception when raise_exception then if sqlerrm <> 'Version changed' then raise; end if; end;
  perform public.act_project(project,3,'{"op":"sign"}');
  for i in 0..2 loop
    perform public.act_project(project,4+i,jsonb_build_object('op','step','index',i));
  end loop;
  perform public.act_project(project,7,'{"op":"deliver","url":"https://example.invalid/v1","note":"awal"}');
  perform set_config('request.jwt.claim.sub',company,true);
  perform public.act_project(project,8,'{"op":"revision","note":"ubah"}');
  perform set_config('request.jwt.claim.sub',worker,true);
  perform public.act_project(project,9,'{"op":"deliver","url":"https://example.invalid/v2","note":"final"}');
  perform set_config('request.jwt.claim.sub',company,true);
  perform public.act_project(project,10,'{"op":"completed"}');
  perform public.act_project(project,11,'{"op":"review","stars":5,"note":"Bagus"}');
  if not exists(select from public.freelance_projects where id=project and version=12 and payload#>>'{reviews,employer,stars}'='5'
    and payload->>'status'='completed' and payload->>'price'='95') then raise exception 'Invalid result'; end if;
end;
$$;
rollback;
