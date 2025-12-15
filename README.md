# 信息收集页面 (GitHub Pages + Supabase)

纯前端版本，使用 GitHub Pages 托管静态文件，Supabase 作为后端数据库。

## 部署步骤

### 1. 创建 Supabase 项目

1. 访问 [supabase.com](https://supabase.com) 注册/登录
2. 创建新项目，记录：
   - **Project URL**: `https://xxx.supabase.co`
   - **anon public key**: 在 Settings -> API 中获取

### 2. 初始化数据库

1. 进入 Supabase Dashboard -> SQL Editor
2. 执行 `supabase-setup.sql` 中的 SQL 语句
3. 导入账号数据（手动或批量）：

```sql
insert into accounts (account, password) values
  ('AI00_202308_7i1d2ilbq', 'mj2jz3'),
  ('AI00_202308_qf8heiqye', 'ipx0sq');
```

### 3. 配置前端

编辑 `config.js`，填入你的 Supabase 配置：

```javascript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key';
```

### 4. 部署到 GitHub Pages

1. 创建 GitHub 仓库
2. 将 `web-supabase` 目录内容推送到仓库
3. Settings -> Pages -> Source 选择 `main` 分支
4. 访问 `https://username.github.io/repo-name/`

## 文件结构

```
web-supabase/
├── index.html       # 主页面
├── app.js           # Supabase API 调用
├── config.js        # Supabase 配置（需修改）
├── style.css        # 样式
├── supabase-setup.sql  # 数据库初始化脚本
└── README.md
```

## 数据导出

从 Supabase Dashboard -> Table Editor -> records 表可直接导出 CSV。

或使用 SQL：

```sql
select account, group_nickname, is_new, updated_at from records order by updated_at;
```

## 安全说明

- 密码明文存储在 Supabase 表中，RLS 策略允许查询（用于登录验证）
- 生产环境建议使用 Supabase Auth 或服务端函数隐藏密码验证逻辑
- 会话使用 localStorage 存储账号名，关闭浏览器不会自动登出

