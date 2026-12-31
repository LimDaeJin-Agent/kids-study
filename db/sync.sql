-- 초등 공부방 '기기끼리 이어 풀기' 저장소. Supabase SQL Editor에 붙여 넣고 한 번 실행한다. 여러 번 실행해도 괜찮다.
-- 표에는 직접 접근할 수 없고, 가족 코드를 아는 사람만 아래 두 함수로 자기 기록을 읽고 쓴다. 코드는 원래 글자 대신 해시로만 저장한다.
create table if not exists public.study_sync (
  id text primary key,
  rev integer not null default 1,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.study_sync enable row level security;
revoke all on public.study_sync from public, anon, authenticated;

create or replace function public.study_load(p_code text, p_grade text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('rev', s.rev, 'data', s.data) from public.study_sync s
  where s.id = encode(sha256(convert_to(p_grade || ':' || p_code, 'UTF8')), 'hex')
$$;

create or replace function public.study_save(p_code text, p_grade text, p_rev integer, p_data jsonb) returns json
language plpgsql security definer set search_path = '' as $$
declare h text; r integer; d jsonb;
begin
  if p_code !~ '^[A-HJ-NP-Z2-9]{12}$' or p_grade not in ('g1', 'g3') then raise exception 'bad code'; end if;
  if jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 200000 then raise exception 'bad data'; end if;
  h := encode(sha256(convert_to(p_grade || ':' || p_code, 'UTF8')), 'hex');
  if p_rev = 0 then
    if (select count(*) from public.study_sync) >= 200 then raise exception 'full'; end if;  -- 남이 함부로 채우지 못하게
    insert into public.study_sync (id, data) values (h, p_data) on conflict (id) do nothing returning rev into r;
  else
    update public.study_sync set data = p_data, rev = rev + 1, updated_at = now() where id = h and rev = p_rev returning rev into r;
  end if;
  if r is not null then return json_build_object('ok', true, 'rev', r); end if;
  select s.rev, s.data into r, d from public.study_sync s where s.id = h;  -- 다른 기기가 먼저 저장함: 합칠 수 있게 돌려준다
  return json_build_object('ok', false, 'rev', coalesce(r, 0), 'data', d);
end $$;

revoke all on function public.study_load(text, text), public.study_save(text, text, integer, jsonb) from public;
grant execute on function public.study_load(text, text), public.study_save(text, text, integer, jsonb) to anon, authenticated;
