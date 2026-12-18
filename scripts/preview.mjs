// 仅预览 out/，按生产环境的 /路径 -> /路径.html 规则处理文章直达链接。
import { createServer } from "node:http";
import { readdirSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";

const root = join(process.cwd(), "out");
const mime = {
  ".html": "text/html; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2",
  ".svg": "image/svg+xml", ".xml": "application/xml", ".ico": "image/x-icon",
  ".jpeg": "image/jpeg", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".gif": "image/gif", ".avif": "image/avif", ".json": "application/json",
};
const files = new Set(readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name)));

const port = Number(process.env.PORT || 3000);
createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  const path = join(root, pathname === "/" ? "index.html" : pathname);
  const file = [path, path + ".html"].find((item) => files.has(item));
  const target = file || join(root, "404.html");
  try {
    const body = readFileSync(target);
    res.writeHead(file ? 200 : 404, {
      "Content-Type": mime[extname(target)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(body);
  } catch {
    res.writeHead(503).end("Please rebuild and restart the preview.");
  }
}).listen(port, "127.0.0.1", () => console.log(`静态预览 http://127.0.0.1:${port}`));
