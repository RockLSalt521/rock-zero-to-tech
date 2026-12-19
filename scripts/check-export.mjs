import { readFileSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { getPosts, getProjects } from "../lib/content.mjs";

const out = resolve("out");
const posts = getPosts();
const site = JSON.parse(readFileSync("content/site.json", "utf8"));

function exists(filename) {
  const fullPath = join(out, filename);
  if (!fullPath.startsWith(out + sep)) return false;
  const stat = statSync(fullPath, { throwIfNoEntry: false });
  return stat?.isFile() && stat.size > 0;
}

const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
const pages = [
  "index", "about", "blog", "life", "projects", "text-lab", "404",
  ...posts.map(({ slug }) => "blog/" + slug),
  ...getProjects().map(({ slug }) => "projects/" + slug),
];
for (const page of pages) {
  const route = page === "index" ? "/" : "/" + page;
  const url = new URL(route, site.url);
  if (!exists(page + ".html")) throw new Error(`未生成页面 ${route}`);
  const html = readFileSync(join(out, page + ".html"), "utf8");
  const listed = sitemap.includes(`<loc>${url.href}</loc>`);
  if (page === "about") {
    // 旧书签通过静态 HTML 跳到首页，无需 Next.js 的页面数据。
    if (listed || !html.includes('http-equiv="refresh" content="0;url=/"')) {
      throw new Error("旧的 /about 应只跳转到首页，且不再出现在站点地图中");
    }
  } else if (page !== "404" && (!exists(page + ".txt") || !listed)) {
    throw new Error(`${route} 缺少导航数据或站点地图记录`);
  }
  for (const [, value] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const link = new URL(value, url);
    if (link.origin !== url.origin || link.pathname === "/") continue;
    const path = decodeURIComponent(link.pathname);
    if (!exists(path) && !exists(path + ".html")) {
      throw new Error(`${route} 中存在无效站内链接或资源：${value}`);
    }
  }
}
console.log(`已检查 ${pages.length} 个静态页面及站内资源，包含 ${posts.length} 篇手记。`);
