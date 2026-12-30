// Phục vụ dist kèm _headers (CSP thật) và mở Chrome. Dùng chung cho các bài thử ở thư mục này.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

import { chromium } from "playwright-core";
const root = path.resolve(import.meta.dirname, "../dist");
const KIEU = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };
const headers = Object.fromEntries(fs.readFileSync(root + "/_headers", "utf8").split(/\r?\n/).filter((l) => /^\s+[\w-]+:/.test(l)).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));

export async function mo() {
  const sv = http.createServer((q, s) => {
    let f = path.join(root, decodeURIComponent(q.url.split("?")[0]));
    if (f.endsWith(path.sep)) f += "index.html";
    const co = f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile();
    if (!co) f = path.join(root, "404.html");
    s.writeHead(co ? 200 : 404, { ...headers, "Content-Type": KIEU[path.extname(f)] ?? "application/octet-stream" }).end(fs.readFileSync(f));
  });
  await new Promise((r) => sv.listen(0, r));
  const chrome = await chromium.launch({ channel: "chrome" });
  const url = `http://localhost:${sv.address().port}/`;
  const trang = async (w, h, o = {}) => {
    const c = await chrome.newContext({ viewport: { width: w, height: h }, locale: "vi-VN", hasTouch: w < 700, isMobile: w < 700, ...o });
    const p = await c.newPage();
    p.setDefaultTimeout(8000);
    p.loi = [];
    p.on("pageerror", (e) => p.loi.push(e.stack));
    p.on("console", (m) => m.type() === "error" && p.loi.push(m.text()));
    return p;
  };
  return { url, trang, dong: async () => (await chrome.close(), sv.close()) };
}
