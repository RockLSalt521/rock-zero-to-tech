---
title: 改一句副标题，为什么要动两个文件？
date: 2026-12-18
description: 顺着一次文案修改，看看浏览器拿到的两份首页介绍。
tags: [React, 个人网站]
---

我把首页副标题里的“我的作品”改成“作品”，挪到“灵感”后面。网页上只变了一行，[那次提交](https://github.com/RockLSalt521/rock-zero-to-tech/commit/7a37256815fafcb1511d7e06b3b8d3c95d7ec2fa)却改了两个文件。

## 浏览器拿到了两份介绍

第一份在前端的 `data/site.js` 里。Next.js 构建网站的时候，已经把它写进了首页的 HTML。即使后端暂时没启动，打开网页也能读到这句话。

第二份在后端的 `backend/main.py` 里。等浏览器运行 React 组件，一次请求又把个人资料取了回来。把当时的逻辑简化一下，就是这样。

```js
const [data, setData] = useState(home)

useEffect(() => {
  fetch("/api/profile")
    .then(response => response.json())
    .then(profile => setData(profile))
}, [])
```

如果只改第一份，等请求一回来，刚改好的字又会变回去。如果只改第二份，访问者最先看到的可能还是旧文案。

## 现在只留一份

我把介绍和近况放在了 `content/profile.json`。首页和关于页都读这个文件。以后改一句话，重新构建一次就够了。

至于文字实验室，每个人提交的句子都不一样。只有等人按下“开始分析”，后端才知道要处理什么。把这两种内容放在一起看，我才理解了为什么有些字可以提前写进网页，有些结果得等到访问时再算。
