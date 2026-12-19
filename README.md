# RockLSalt 个人网站

Next.js 15 静态导出首页、手记、生活、项目和文字实验室。腾讯云上的 Nginx 托管 `out/`，将 `/api/` 转给 FastAPI。只有文字实验室的分析和历史记录使用 PostgreSQL。阅读、导航、主题切换和表盘演示都可以独立运行。

## 更新网站

| 想做的事 | 文件 |
| --- | --- |
| 修改首页短笺和近况 | [content/profile.json](content/profile.json) 包含昵称、问候语和介绍。`signature` 是首页第二行，支持 Markdown 链接。`now` 留空可隐藏近况 |
| 修改站点地址、导航（含 GitHub 图标链接）、实验入口和备案号 | [content/site.json](content/site.json) |
| 更换个人图标 | 页眉使用 [public/porcelain.webp](public/porcelain.webp)，路径由 `content/site.json` 的 `logo` 指定。浏览器图标使用 [app/icon.png](app/icon.png) 和 [app/favicon.ico](app/favicon.ico)，苹果设备的主屏幕图标使用 [app/apple-icon.png](app/apple-icon.png) |
| 编辑首页个人介绍 | [content/about.md](content/about.md) 显示在短笺和近况下方。旧的 `/about` 链接自动跳回首页 |
| 添加手记 | [content/posts/](content/posts/) 下每篇一个 Markdown 文件 |
| 发布照片和随笔 | [content/life/](content/life/) 下每条一个 Markdown 文件，按日期倒序出现在 `/life` |
| 增加项目 | [content/projects/](content/projects/) 下每个项目一个 Markdown 文件，自动生成目录和详情页 |
| 放图片 | 新建 `public/images/`，在文章里写 `![图片说明](/images/example.jpg)` |
| 调整配色或字体 | [css/globals.css](css/globals.css) 里的主题变量。文章和实验室各有独立样式 |

文章文件名决定公开地址。比如 `content/posts/first-note.md` 对应 `/blog/first-note`，文件名只用小写英文字母、数字和连接短横线。改标题时保留文件名，旧链接就能继续使用。

```markdown
---
title: 第一篇手记
date: 2026-12-18
description: 简短说明这篇手记写了什么。
tags: [网站, 学习]
draft: true
---

文章第一段。

## 一个小标题

正文可以包含链接、图片和代码块。
```

发布前删掉 `draft: true` 或改为 `draft: false`。已发布手记需要标题、日期、摘要和正文。日期用于排序，不控制定时发布。手记页按年归档，可以按标签筛选。支持围栏代码块高亮，原始 HTML 以文本显示。

生活记录沿用上面格式，只需要 `date` 和正文，标题可选。可以只放一张照片，正文里的图片路径从 `public/` 下一级开始写。没有公开记录时，页面会显示一幅小插画。

项目可参考 [AIWatch](content/projects/aiwatch.md)。填写 `title`、`description` 和正文，按需填写 `tags` 和 `order`。排序数字越小越靠前，默认 100。文件名决定地址，例如 `content/projects/aiwatch.md` 对应 `/projects/aiwatch`。这个地址还会显示 [表盘演示](components/WatchDemo.jsx)，用于演示的本地计时会在离开页面时结束。文字实验室保留原网址 `/text-lab`，从项目列表可以直接打开。

这三个栏目都支持 `draft: true`。新增文章或项目无需修改首页代码。

**仓库目前是公开的。** 草稿不会生成 HTML 或出现在站点地图，但提交的原文件和放在 `public/` 下的资源仍可能公开。私人内容、凭据和数据库备份放在仓库之外。

## 本地开发

推荐 Node.js 24 和 npm。首次安装或锁文件更新后，在仓库根目录运行以下命令。

```bash
npm ci
npm run dev
```

打开 [本地首页](http://localhost:3000)。改动 Markdown 后刷新页面即可查看。新增页面若在开发模式下没有被识别，可以重启开发服务。深浅色首次跟随设备偏好，手动切换后在当前站点的浏览器存储中记住选择。

### 文字实验室

需要 Python 3.11 以上（CI 和生产使用 3.12）、PostgreSQL 16 和独立的本地数据库。已有本地环境可以复用。新环境中用 PostgreSQL 管理员执行以下命令，按提示设置本地密码。

```sql
CREATE USER textlab_backend;
CREATE DATABASE textlab OWNER textlab_backend;
\password textlab_backend
```

参考 `.env.example` 和 `backend/.env.example`。保留已有私有配置，确保开发服务使用本地库。

| 位置 | 本地设置 | 生产设置 |
| --- | --- | --- |
| 根目录 `.env.local` 的 `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8000` | Actions 构建时显式置空，浏览器用同域 `/api/` |
| `backend/.env` 的 `ALLOWED_ORIGINS` | `http://localhost:3000` | 允许的正式站点来源，多个地址用逗号分隔 |
| `backend/.env` 的 `DATABASE_URL` | 本地连接串，如 `postgresql://textlab_backend:PASSWORD@localhost:5432/textlab` | 沿用服务器私有配置 |

在第二个终端中启动服务。若已有虚拟环境，跳过创建步骤。

```bash
cd backend
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

启动时会检查或创建历史表和索引。首页已移除 `/api/profile`。新接口 `GET /api/health` 检查应用是否响应，不执行数据库查询。`POST /api/analyze` 接收 1 到 2000 个字符，拒绝全空白。提交后会保存原文和结果。`GET /api/history` 限当前会话，默认 10 条，最多 50 条。30 天的 Cookie 到期不会自动删除数据库记录。

## 构建与验收

在项目根目录执行。构建和开发服务会共用 `.next/`，请先停止本地开发服务。

```bash
npm test
backend/.venv/bin/python -B -m unittest discover -s backend/tests -v
NEXT_PUBLIC_API_BASE_URL="" npm run build
npm start
```

- 后端单元测试模拟数据库，不读取真实连接串。只做页面开发时可跳过后端测试。
- 构建会自动检查导出 HTML、站点地图、页面跳转数据、站内链接和图片。打开 [静态预览](http://127.0.0.1:3000)，也可用 `PORT=3100 npm start`。每次重新构建后重启预览。
- 静态预览只服务 `out/`。按上面的生产配置构建时，分析功能需要同域反向代理。需要实际联调时，用上面的双终端开发方式。
- 验收时检查手机导航、主题切换后刷新、首页到手记的跳转、从新标签页直接打开文章及 404。用开发库测试分析和历史记录。

## 发布到腾讯云

[GitHub Actions](.github/workflows/deploy.yml) 与 [服务器更新脚本](scripts/deploy-backend.sh) 配合使用。对 `main` 的 PR 执行测试和构建，**推送或合并到 main 会发布正式网站**。本地保存、切换分支和跑测试不会部署。

1. Actions 在临时环境中安装前后端依赖，运行内容和 API 测试，再用同域配置生成并检查静态页面。
2. 发布时沿用 GitHub Variables 中的 `DEPLOY_USER`、`DEPLOY_HOST`、`SSH_HOST_KEY` 和 Secret `DEPLOY_KEY`，严格检查服务器主机身份。无需新增密钥或修改现有授权。不要在日志里打印密钥。
3. 服务器仓库位于 `~/rock-zero-to-tech`。校验目标提交仍在远端 main 最新位置、本地位于 main、已跟踪文件没有改动，然后快进更新。不要在服务器仓库手改业务代码。
4. 服务器本地 Git 引用 `refs/deploy/healthy-backend` 记录最近通过后端健康检查的版本。首次发布或状态不明会安装依赖、重启 `zero-backend`。后续 `backend/` 变化才重启，`backend/requirements.txt` 变化才重装依赖。仅更新内容时仍会检查后端健康。
5. 检查通过后用 rsync 延迟替换、删除旧文件，同步至 `~/rock-zero-to-tech/out/`。这个目录只放构建产物，手工放入的内容可能被删除。
6. 比对正式域名首页、旧地址跳转页、手记、文字实验室及一篇文章的 HTML 和本轮产物，检查公开的 `/api/health`。如果将来引入 CDN 改写 HTML，请同步调整比对方式。

### Nginx 与运行服务

沿用腾讯云的 HTTPS、证书续期、域名、备案链接、静态目录和 systemd 服务。当前 `try_files $uri $uri.html $uri/ =404;` 支持 `/blog` 和 `/blog/文章名`。保持 `/api/` 中的 `proxy_pass http://127.0.0.1:8000;`，末端不加斜杠，保留路径里的 `/api/`。后端和 PostgreSQL 端口只供本机访问。

**可选增强，尚未应用到服务器。** 若要让直接请求不存在的地址也显示本站 404，并把 `/blog/` 统一到 `/blog`，可在现有 HTTPS 站点的 server 块中加入以下规则。先确认 `out/404.html` 已发布，并备份当前配置。变更时先执行 `sudo nginx -t`，通过后再执行 `sudo systemctl reload nginx`。

```nginx
error_page 404 /404.html;
location = /blog/ {
    return 301 /blog$is_args$args;
}
```

### 失败恢复与备份

- 测试或构建失败时不会连接生产机。后端健康检查失败时静态同步不会开始，但服务器代码或运行中的后端可能已经更新。先看 Actions 日志及 `systemctl status zero-backend`。
- 上传和公网验证并非原子切换，公网检查失败也可能已有新文件上线。对比最近一次成功的提交号和当前线上内容。修复后重新发布，或通过 GitHub 的 Revert 创建撤销提交，检查通过后合并回 main。不要强推或直接重置生产仓库。后端标记只代表后端检查通过。
- 这版沿用原表结构，无需迁移。部署脚本不会备份或回滚数据库。涉及表结构或数据变更前，先用 `pg_dump` 把备份保存在仓库和网站根目录之外，并在独立库验证恢复。服务器配置、环境文件也应单独保管。
