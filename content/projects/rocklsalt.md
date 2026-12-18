---
title: rocklsalt.top
description: 你正在看的这个网站。从写下第一篇手记，到把它发布到腾讯云。
tags: [Next.js, FastAPI, PostgreSQL, Nginx]
order: 2
---

## 写一篇文章，要改几个地方？

一篇手记对应一份 Markdown 文件。文件名决定地址，标题、日期和标签写在开头。网站构建时用这份内容生成文章、目录和站点地图。

最早，我连改一句副标题都得找两个文件。[这篇手记](/blog/two-files)记录了那次排查。

## 从提交到上线

代码推送到主分支后，GitHub Actions 运行测试并构建网站。静态文件同步到腾讯云，Nginx 负责把网页交给浏览器。

[从一次 git push 到网站上线](/blog/from-push-to-site)里有更完整的发布过程。

## 哪些地方需要后端？

阅读文章和浏览项目都可以直接打开静态页面。[文字实验室](/text-lab)需要处理访客提交的文字，所以它通过 Nginx 请求 FastAPI，再由 PostgreSQL 保存分析记录。

[在 GitHub 查看网站源码 ↗](https://github.com/RockLSalt521/rock-zero-to-tech)
