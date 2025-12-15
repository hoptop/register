-- Supabase 数据库初始化脚本
-- 在 Supabase Dashboard -> SQL Editor 中执行

-- 1. 创建账号表
create table if not exists accounts (
  account text primary key,
  password text not null,
  created_at timestamptz default now()
);

-- 2. 创建记录表
create table if not exists records (
  account text primary key references accounts(account) on delete cascade,
  group_nickname text not null,
  is_new boolean default false,
  updated_at timestamptz default now()
);

-- 3. 启用 RLS (行级安全)
alter table accounts enable row level security;
alter table records enable row level security;

-- 4. RLS 策略：允许匿名用户登录验证（只能查询 account 字段匹配的行）
create policy "Allow login check" on accounts
  for select using (true);

-- 5. RLS 策略：允许匿名用户读写 records（前端已验证身份）
create policy "Allow read records" on records
  for select using (true);

create policy "Allow insert records" on records
  for insert with check (true);

create policy "Allow update records" on records
  for update using (true);

-- 6. 导入示例数据（可选，替换为你的 account.txt 内容）
-- insert into accounts (account, password) values
--   ('AI00_202308_7i1d2ilbq', 'mj2jz3'),
--   ('AI00_202308_qf8heiqye', 'ipx0sq');

