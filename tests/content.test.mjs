import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getPosts, parsePost } from "../lib/content.mjs";
import { renderMarkdown } from "../lib/markdown.mjs";

const source = "---\ntitle: 我的手记\ndate: 2026-12-18\ndescription: 描述\ntags: [网站]\n---\n正文";

test("公开文章使用文件名作网址，编辑标题不会改变地址", () => {
  const post = parsePost(source.replaceAll("\n", "\r\n"), "my-post");
  assert.equal(post.slug, "my-post");
  assert.equal(post.date, "2026-12-18");
  assert.equal(post.body, "正文");
  assert.deepEqual(post.tags, ["网站"]);
});

test("草稿不发布，拼写有误的布尔值中止构建", () => {
  assert.deepEqual(getPosts("tests/missing-posts-directory"), []);
  assert.equal(parsePost("---\ndraft: true\n---\n未完成", "my-draft"), null);
  assert.throws(() => parsePost(source.replace("title:", 'draft: "true"\ntitle:'), "my-draft"), /draft/);
});

test("日期、文件名、正文和标签校验", () => {
  assert.throws(() => parsePost(source.replace("12-18", "02-30"), "invalid"), /date/);
  assert.throws(() => parsePost(source, "two words"), /文件名/);
  assert.throws(() => parsePost(source.replace("正文", ""), "post"), /正文/);
  assert.throws(() => parsePost(source.replace("[网站]", "网站"), "post"), /tags/);
});

test("Markdown 转义 HTML、保留图片、对代码块高亮", () => {
  const html = renderMarkdown('<script>alert(1)</script>\n\n![照片](/images/a.jpg)\n\n```js\nconst x = 3\n```');
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /src="\/images\/a.jpg"/);
  assert.match(html, /hljs-keyword/);
});

test("网站必需字段、导航、实际文章都可用", () => {
  const read = (name) => JSON.parse(readFileSync("content/" + name + ".json", "utf8"));
  const site = read("site");
  const profile = read("profile");
  assert.equal(new URL(site.url).origin, site.url);
  assert.equal(new URL(site.url).protocol, "https:");
  for (const field of [site.monogram, site.icp, site.lab.title, site.lab.description,
    profile.name, profile.greeting, profile.description]) assert.ok(field?.trim());
  assert.equal(site.lab.href, "/text-lab");
  for (const { href, label } of site.navigation) {
    assert.ok(label.trim());
    assert.match(href, /^(?:\/(?!\/)|https:\/\/)/);
  }
  const posts = getPosts();
  for (let index = 1; index < posts.length; index++) {
    assert.ok(posts[index].date <= posts[index - 1].date);
  }
});
