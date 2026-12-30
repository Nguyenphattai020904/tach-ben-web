// Bộ kiểm chung cho mọi landing page, chạy trên bản đã build:
//   node kiem/chung.mjs [đường khác, ví dụ /en/] [--khach]
// --khach: website thật của khách. Không đòi dòng ghi bản mẫu, và phải KHÔNG có noindex.
// Phục vụ dist như Cloudflare (đọc _headers nên CSP thật), rồi mở ở 8 cỡ màn, 3 mức chuyển động, tắt JavaScript.
// Hình cất ở kiem/hinh/. File này giống nhau ở mọi web: đừng sửa để cho qua.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright-core";

const khach = process.argv.includes("--khach");
const more = process.argv.slice(2).filter((a) => a !== "--khach");
const root = path.resolve(import.meta.dirname, "../dist");
const urls = ["/", ...more];
const out = import.meta.dirname.replaceAll("\\", "/") + "/hinh/";
fs.mkdirSync(out, { recursive: true });
const AXE = fs.readFileSync(import.meta.dirname + "/axe.min.js", "utf8");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain", ".glb": "model/gltf-binary", ".wasm": "application/wasm", ".json": "application/json" };
const TEXT = /html|javascript|css|svg|plain|json/;

const headers = Object.fromEntries(
  fs.readFileSync(root + "/_headers", "utf8").split(/\n(?=\S)/)[0].split(/\r?\n/).slice(1).filter((l) => /^\s+[\w-]+:/.test(l))
    .map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]),
);
const server = http.createServer((q, s) => {
  let f = path.join(root, decodeURIComponent(q.url.split("?")[0]));
  if (q.url.split("?")[0].endsWith("/")) f = path.join(f, "index.html");
  let code = 200;
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) [f, code] = [path.join(root, "404.html"), 404];
  const type = TYPES[path.extname(f)] ?? "application/octet-stream";
  let body = fs.existsSync(f) ? fs.readFileSync(f) : Buffer.from("404");
  const zip = TEXT.test(type) && /gzip/.test(q.headers["accept-encoding"] ?? "");
  if (zip) body = gzipSync(body);
  s.writeHead(code, { ...headers, "Content-Type": type, "Content-Length": body.length, ...(zip ? { "Content-Encoding": "gzip" } : {}) }).end(body);
});
await new Promise((r) => server.listen(0, r));
const U = `http://localhost:${server.address().port}`;

let ok = 0;
const bad = [];
const say = (pass, name, extra = "") => (pass ? ok++ : bad.push(`${name}  ${typeof extra === "string" ? extra : JSON.stringify(extra)}`.slice(0, 700)));
const browser = await chromium.launch({ channel: "chrome", args: ["--ignore-gpu-blocklist"] });
const open = async (w, h, o = {}) => {
  const c = await browser.newContext({ viewport: { width: w, height: h }, locale: "vi-VN", hasTouch: w < 700, isMobile: w < 700, ...o });
  const p = await c.newPage();
  p.setDefaultTimeout(15000);
  p.errors = [];
  p.bytes = 0;
  p.on("pageerror", (e) => p.errors.push(e.stack.slice(0, 250)));
  p.on("console", (m) => m.type() === "error" && p.errors.push(m.text().slice(0, 250)));
  p.on("response", async (r) => (p.bytes += +(r.headers()["content-length"] ?? 0)));
  return p;
};
const scroll = (p) => p.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)); }
  await new Promise((r) => setTimeout(r, 400));
});
const over = (p) => p.evaluate(() => {
  const w = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= w) return null;
  return [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > w + 1).slice(0, 4).map((e) => e.tagName + "." + e.getAttribute("class"));
});

const jobs = [];
for (const u of urls) {
  const tag = u.replaceAll("/", "") || "chinh";
  for (const w of [188, 320, 360, 390, 768, 1024, 1440, 1920])
    jobs.push(async () => {
      const p = await open(w, w < 700 ? 800 : 900);
      await p.goto(U + u);
      await p.waitForTimeout(1200);
      if (w === 390) say(p.bytes < 1_200_000, `${u} ${w}: tải lần đầu dưới 1,2 MB`, `${Math.round(p.bytes / 1024)} KB`);
      if (w === 390 || w === 1440) await p.screenshot({ path: `${out}${tag}-${w}-dau.png` });
      await scroll(p);
      const wide = await over(p);
      say(!wide, `${u} ${w}: không tràn ngang`, wide);
      const broken = await p.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src));
      say(!broken.length, `${u} ${w}: ảnh đủ`, broken);
      if (w === 390 || w === 1440) {
        await p.evaluate(AXE);
        const a = await p.evaluate(() => axe.run().then((r) => r.violations.map((v) => v.id + ": " + v.nodes.slice(0, 3).map((x) => x.target.join(" ")).join(" | "))));
        say(!a.length, `${u} ${w}: axe`, a);
        await p.evaluate(() => scrollTo(0, 0));
        await p.waitForTimeout(300);
        await p.screenshot({ path: `${out}${tag}-${w}.png`, fullPage: true });
      }
      say(!p.errors.length, `${u} ${w}: console sạch`, p.errors);
      await p.context().close();
    });
  jobs.push(async () => {
    const p = await open(390, 800, { javaScriptEnabled: false });
    await p.goto(U + u);
    const t = await p.locator("body").innerText();
    say(t.length > 400 && (await p.locator("h1:visible").count()) === 1, `${u} tắt JavaScript vẫn đọc được, đúng một h1`, `${t.length} chữ`);
    if (!khach) say(/Nguyễn Phát Tài/.test(t), `${u} ghi rõ bản mẫu của ai`);
    await p.screenshot({ path: `${out}${tag}-tat-js.png`, fullPage: true });
    await p.context().close();
  });
  jobs.push(async () => {
    const p = await open(1440, 900, { reducedMotion: "reduce" });
    await p.goto(U + u);
    await p.waitForTimeout(1500);
    const [a, b] = [await p.screenshot(), (await p.waitForTimeout(700), await p.screenshot())];
    say(a.equals(b), `${u} máy đặt giảm chuyển động thì đứng yên`);
    await scroll(p);
    const run = await p.evaluate(() => document.getAnimations().filter((x) => x.playState === "running" && !(x.timeline instanceof (window.ViewTimeline ?? class {})) && !(x.timeline instanceof (window.ScrollTimeline ?? class {}))).length);
    say(!run, `${u} giảm chuyển động: không còn hoạt cảnh chạy`, `${run}`);
    await p.context().close();
  });
  // Mức Vừa đã chụp ở trên; hai mức kia chụp ở đây. Web không có nút chọn mức thì bỏ qua.
  for (const [k, ten] of [["full", "nhieu"], ["off", "tat"]]) for (const w of [390, 1440])
    jobs.push(async () => {
      const p = await open(w, w < 700 ? 800 : 900);
      await p.goto(U + u);
      if (await p.evaluate((k) => { const o = document.querySelector(`input[name="motion"][value="${k}"]`); o?.click(); return !!o; }, k)) {
        await p.reload();
        await p.waitForTimeout(1200);
        await scroll(p);
        const wide = await over(p);
        say(!wide && !p.errors.length && (await p.evaluate(() => document.documentElement.dataset.motion)) === k, `${u} ${w} mức ${ten}: nhớ mức đã chọn, không tràn, console sạch`, [wide, p.errors]);
        await p.evaluate(() => scrollTo(0, 0));
        await p.waitForTimeout(400);
        await p.screenshot({ path: `${out}${tag}-${w}-${ten}.png`, fullPage: true });
      }
      await p.context().close();
    });
  jobs.push(async () => {
    const p = await open(1440, 900, { reducedMotion: "reduce" });
    await p.goto(U + u);
    await p.waitForTimeout(1000);
    await p.evaluate(AXE);
    // mỗi kiểu nút thử một cái; ô đang chọn tính là một kiểu riêng
    const n = await p.evaluate(() => {
      const da = new Set();
      const ds = [...document.querySelectorAll("a[href], button:enabled, label, summary")].filter((e) => {
        const o = e.querySelector("input") ?? e.previousElementSibling;
        if (!e.innerText?.trim() || !e.getClientRects().length || o?.disabled) return false;
        const k = [e.tagName, e.className, e.parentElement.className, e.closest("[class]")?.className, !!o?.checked, e.getAttribute("aria-pressed"), e.getAttribute("aria-current")].join("|");
        return !da.has(k) && da.add(k);
      }).slice(0, 45);
      ds.forEach((e, i) => e.setAttribute("data-kiem-re", i));
      return ds.length;
    });
    const mo = [];
    for (let i = 0; i < n; i++) {
      const s = `[data-kiem-re="${i}"]`;
      const o = await p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); const r = [...e.getClientRects()].find((r) => r.width > 4 && r.height > 4); if (!r) return null; const x = r.x + r.width / 2, y = r.y + r.height / 2; return e.contains(document.elementFromPoint(x, y)) ? [x, y] : null; }, s);
      if (!o) continue;
      await p.mouse.move(...o);
      await p.waitForTimeout(260);
      const r = await p.evaluate((s) => axe.run(s, { runOnly: ["color-contrast"] }).then((r) => r.violations.flatMap((v) => v.nodes.map((x) => `${x.any[0]?.data?.contrastRatio} ${x.html.slice(0, 90)}`))), s);
      mo.push(...r);
    }
    say(!mo.length, `${u} rê chuột lên ${n} kiểu nút, chữ vẫn đủ 4,5:1`, mo.slice(0, 5));
    await p.context().close();
  });
  jobs.push(async () => {
    const p = await open(1440, 900);
    await p.goto(U + u);
    await p.waitForTimeout(800);
    const lost = [];
    for (let i = 0; i < 40; i++) {
      await p.keyboard.press("Tab");
      const r = await p.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return "hết";
        const s = getComputedStyle(e), b = getComputedStyle(e, "::before"), n = e.nextElementSibling && getComputedStyle(e.nextElementSibling);
        const seen = [s, b, n].some((x) => x && ((x.outlineStyle !== "none" && parseFloat(x.outlineWidth) > 0) || x.boxShadow !== "none"));
        return seen ? null : e.outerHTML.slice(0, 90);
      });
      if (r === "hết") break;
      if (r) lost.push(r);
    }
    say(!lost.length, `${u} đi bằng phím Tab thấy viền`, lost.slice(0, 3));
    await p.context().close();
  });
}
jobs.push(async () => {
  const p = await open(390, 800);
  const r = await p.goto(U + "/khong-co-trang-nay/");
  say(r.status() === 404 && (await p.locator("h1").count()) === 1, "có trang 404 riêng");
  await p.context().close();
  const html = fs.readFileSync(root + "/index.html", "utf8");
  const noindex = /name="robots" content="noindex"/.test(html);
  if (khach) say(!noindex && !headers["X-Robots-Tag"], "không có noindex, Google vào được");
  else say(noindex, "có noindex");
  say(/property="og:image"/.test(html) && fs.existsSync(root + "/chia-se.jpg"), "có ảnh chia sẻ chia-se.jpg");
  say(fs.existsSync(root + "/favicon.svg"), "có favicon.svg");
  const csp = headers["Content-Security-Policy"] ?? "";
  say(csp && !/unsafe-inline|unsafe-eval(?<!wasm-unsafe-eval)/.test(csp), "CSP chặt", csp);
  const css = fs.readdirSync(root + "/_astro").filter((f) => f.endsWith(".css")).map((f) => fs.readFileSync(`${root}/_astro/${f}`, "utf8")).join("");
  say(!/animation:[^;}]*(view|scroll)\(/.test(css), "bộ nén không gộp animation-timeline");
  say(!/—/.test(html.replace(/<script[\s\S]*?<\/script>/g, "")), "không có dấu gạch ngang dài trong chữ");
});
// Ba trang một lúc: máy này còn chạy nhiều phiên khác.
await Promise.all(Array.from({ length: 3 }, async () => { for (let j; (j = jobs.shift()); ) await j().catch((e) => bad.push("ĐỨT GIỮA CHỪNG " + e.message.slice(0, 400))); }));
await browser.close();
server.close();
for (const b of bad) console.log("HỎNG  " + b);
console.log(`${ok} đạt, ${bad.length} hỏng. Hình: ${out}`);
process.exitCode = bad.length ? 1 : 0;
