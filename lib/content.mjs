import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

const directory = path.join(process.cwd(), "content");

export function parsePost(source, slug, collection = "posts") {
  const fail = (message) => {
    throw new Error(`content/${collection}/${slug}.md — ${message}`);
  };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail("文件名请用小写字母、数字和短横线");
  const match = source.replace(/\r\n?/g, "\n").match(/^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/);
  if (!match) fail("缺少以 --- 包围的文章信息");
  let meta;
  try {
    meta = parse(match[1], { maxAliasCount: 0 });
  } catch (error) {
    fail(error.message);
  }
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) fail("文章信息应为键值对");
  if (meta.draft !== undefined && typeof meta.draft !== "boolean") fail("draft 只能填 true 或 false");
  if (meta.draft) return null;

  const { title = "", date, description = "", tags = [] } = meta;
  if (typeof title !== "string" || (collection !== "life" && !title.trim())) fail("请填写 title");
  if (typeof description !== "string" || (collection !== "life" && !description.trim())) fail("请填写 description");
  if (collection !== "projects" && (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)
      || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)) {
    fail("date 必须是有效日期，格式为 YYYY-MM-DD");
  }
  if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === "string" && tag.trim())) {
    fail("tags 必须是字符串列表");
  }
  const body = match[2].trim();
  if (!body) fail("请填写正文");
  if (collection === "projects") {
    const { order = 100 } = meta;
    if (!Number.isFinite(order)) fail("order 必须是数字");
    return { slug, title, description, tags, body, order };
  }
  return { slug, title, date, description, tags, body };
}

function entries(collection, folder = path.join(directory, collection)) {
  // Git 不保存空目录。最后一篇文章移走后，新的检出也要能构建。
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => name.endsWith(".md"))
    .map((name) => parsePost(readFileSync(path.join(folder, name), "utf8"), name.slice(0, -3), collection))
    .filter(Boolean);
}

function newestFirst(a, b) {
  return b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug);
}

export function getPosts(folder) {
  return entries("posts", folder).sort(newestFirst);
}

export function getLife() {
  return entries("life").sort(newestFirst);
}

export function getProjects() {
  return entries("projects").sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

export function getAbout() {
  return readFileSync(path.join(directory, "about.md"), "utf8");
}
