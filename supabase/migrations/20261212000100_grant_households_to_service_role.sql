-- S1. 서버(비밀 키 = service_role)에만 households 읽기·쓰기 권한을 준다. (decisions.md D-03)
-- 최근 Supabase 프로젝트는 새 표에 권한을 자동으로 주지 않아서 직접 적어야 한다.
-- 공개 키(anon)와 로그인 사용자(authenticated)에는 계속 아무 권한도 주지 않는다.
grant select, insert, update, delete on table public.households to service_role;
