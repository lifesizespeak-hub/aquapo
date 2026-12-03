-- ログインした許可ユーザーだけが記録を読み書きできるようにする
-- 実行前に、Supabaseの Authentication > Users で自分のユーザーを作成しておくこと

-- 利用を許可するユーザーの一覧（ポリシーを作らないので、アプリ側からは読み書きできない）
create table if not exists app_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table app_users enable row level security;

-- 初回の実行時点で登録されているユーザーを許可する
insert into app_users (user_id)
select id from auth.users
where not exists (select 1 from app_users);

-- ユーザーが1人もいないまま実行した場合は中止する
do $$
begin
  if not exists (select 1 from app_users) then
    raise exception '先に Authentication > Users で自分のユーザーを作成してください';
  end if;
end $$;

create or replace function is_app_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.app_users where user_id = auth.uid());
$$;

-- 誰でも操作できるポリシーを削除し、許可ユーザー限定に差し替える
drop policy if exists "tanks_allow_all" on tanks;
drop policy if exists "water_records_allow_all" on water_records;
drop policy if exists "tanks_app_users_only" on tanks;
drop policy if exists "water_records_app_users_only" on water_records;

create policy "tanks_app_users_only" on tanks
  for all to authenticated
  using (is_app_user())
  with check (is_app_user());

create policy "water_records_app_users_only" on water_records
  for all to authenticated
  using (is_app_user())
  with check (is_app_user());

-- 確認用：利用を許可されたメールアドレス（自分のものだけであること）
select u.email from app_users a join auth.users u on u.id = a.user_id;
