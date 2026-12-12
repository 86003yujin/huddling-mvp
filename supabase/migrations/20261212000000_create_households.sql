-- S1. 결산을 시작하고 링크를 받는다
-- 집(가구) 하나 = 결산 링크 하나 + 숫자 4자리 비밀번호 (decisions.md D-01, D-04, D-17)
-- 권한: RLS를 켜고 허용 규칙은 두지 않는다. 공개 키로는 아무것도 읽고 쓸 수 없다.
--       서버만 비밀 키로 접근한다. (D-03)

-- 모든 표가 같이 쓰는 "고친 시각" 자동 갱신 함수 (D-15)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.households (
  id uuid primary key default gen_random_uuid(),
  -- 결산 링크 열쇠. 추측하기 어려운 긴 무작위 문자열 (32글자 이상)
  link_key text not null unique check (char_length(link_key) >= 32),
  -- 정리하는 사람 / 함께 쓰는 사람의 부를 이름 (1~20자)
  person1_name text not null check (char_length(person1_name) between 1 and 20),
  person2_name text not null check (char_length(person2_name) between 1 and 20),
  -- 집 비밀번호(숫자 4자리)의 해시. 원문은 저장하지 않는다. (D-17)
  -- 작성자가 비우면(null) 다음에 링크를 연 사람이 새로 정한다.
  pin_hash text,
  -- 연속으로 틀린 횟수와 잠금이 끝나는 시각 (5번 틀리면 15분 잠금)
  pin_failed_count integer not null default 0 check (pin_failed_count >= 0),
  pin_locked_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger households_set_updated_at
before update on public.households
for each row execute function public.set_updated_at();

-- 권한 잠금: RLS 켜기 + 허용 규칙 없음
alter table public.households enable row level security;

-- 한 번 더 막기: 공개 키(anon)와 로그인 사용자(authenticated) 역할의 권한을 모두 뺀다
revoke all on table public.households from anon, authenticated;
