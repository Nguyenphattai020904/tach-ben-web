// Vẽ lại các hình tĩnh từ chính mã cảnh sông: hình hiện trước khi JavaScript chạy, hình cuối trang, hình chia sẻ.
// Chạy sau khi sửa src/scripts/canh*.js hoặc lịch trong src/tour.mjs: npm run ve-hinh, rồi build lại.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright-core";

const goc = path.resolve(import.meta.dirname, "..");
const KIEU = { ".js": "text/javascript", ".mjs": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".webp": "image/webp" };
const FONT = ["vietnamese", "latin"].map((s) => `@font-face{font-family:Rowdies;src:url(/src/fonts/rowdies-${s}.woff2);unicode-range:${s === "latin" ? "U+0000-00FF" : "U+0102-0103,U+0110-0111,U+0128-0129,U+01A0-01A1,U+01AF-01B0,U+1EA0-1EF9"}}`).join("");
const sv = http.createServer((q, s) => {
  if (q.url === "/") return s.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(`<style>${FONT}body{margin:0;font-family:Rowdies}</style>`);
  const f = path.join(goc, q.url.split("?")[0]);
  if (!f.startsWith(goc) || !fs.existsSync(f)) return s.writeHead(404).end();
  s.writeHead(200, { "Content-Type": KIEU[path.extname(f)] ?? "application/octet-stream" }).end(fs.readFileSync(f));
});
await new Promise((r) => sv.listen(0, r));
const chrome = await chromium.launch({ channel: "chrome" });
const p = await chrome.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(`http://localhost:${sv.address().port}/`);

const ve = (o) => p.evaluate(async ({ chuyen: id, canh, w, h, cat, luc = 0.5, ngay = "2027-01-09" }) => {
  await Promise.all(["AB", "ẾẠ"].map((s) => document.fonts.load("700 15px Rowdies", s)));
  const { Canh } = await import("/src/scripts/canh.js");
  const { chuyen, lich } = await import("/src/tinh.mjs");
  const c = document.createElement("canvas");
  c.style.cssText = `width:${w}px;height:${h}px;display:block`;
  document.body.replaceChildren(c);
  const k = new Canh(c);
  const l = lich(chuyen(id), ngay);
  const t = l.find((x) => x.canh === canh);
  k.datChuyen(l);
  Object.defineProperty(window, "devicePixelRatio", { value: 1, configurable: true });
  k.ve({ ngay, phut: t.tu + (t.toi - t.tu) * luc, giay: 3.4, muc: "full" });
  let ra = c;
  if (cat) {
    ra = document.createElement("canvas");
    [ra.width, ra.height] = [cat[2], cat[3]];
    ra.getContext("2d").drawImage(c, ...cat, 0, 0, cat[2], cat[3]);
  }
  return ra.toDataURL("image/webp", 0.84);
}, o);
const ghi = (ten, url) => {
  const b = Buffer.from(url.split(",")[1], "base64");
  fs.writeFileSync(`${goc}/public/canh/${ten}`, b);
  console.log(ten, Math.round(b.length / 1024), "KB");
};
ghi("chieu.webp", await ve({ chuyen: "dom-dom", canh: "vam", w: 1600, h: 580 }));
ghi("chieu-nho.webp", await ve({ chuyen: "dom-dom", canh: "vam", w: 780, h: 672 }));
ghi("dem.webp", await ve({ chuyen: "dom-dom", canh: "ban", w: 1600, h: 760, cat: [0, 90, 1600, 520] }));
ghi("ghe.webp", await ve({ chuyen: "don-nang", canh: "hu_tieu", luc: 0.9, w: 1200, h: 2040, cat: [0, 1105, 1200, 620] }));

const h1 = /<h1>([\s\S]*?)<\/h1>/.exec(fs.readFileSync(goc + "/src/components/DiThu.astro", "utf8"))[1];
await p.evaluate((h1) => {
  const m = "<svg viewBox='0 0 40 26' width='92' style='background:#cb2c1a;padding:12px 14px;border-radius:8px 46px 26px 8px'><path d='M1 13C8 3 16 0 23 0c8 0 13 6 16 13-3 7-8 13-16 13C16 26 8 23 1 13Z' fill='#fbf7ea'/><circle cx='22' cy='13' r='8.4' fill='#10261c'/><circle cx='25.4' cy='9.8' r='2.7' fill='#fbf7ea'/></svg>";
  document.body.innerHTML = `<div style="display:grid;grid-template-columns:520px 680px;height:630px;color:#10261c"><div style="background:#bfe062;padding:54px 30px 40px 56px;display:flex;flex-direction:column"><div style="display:flex;gap:16px;align-items:center;font-size:44px">${m}Tách Bến</div><div style="font-size:53px;line-height:1.13;margin-top:44px;text-wrap:balance">${h1.replaceAll("&nbsp;", " ")}</div><div style="font-size:27px;line-height:1.35;margin-top:auto">Coi trăng từng đêm,<br>chọn ngày có đom đóm</div></div><div style="display:grid;grid-template-rows:315px 315px"><img src="/public/canh/chieu-nho.webp" style="width:680px;height:315px;object-fit:cover;object-position:50% 55%"><img src="/public/canh/dem.webp" style="width:680px;height:315px;object-fit:cover"></div></div>`;
}, h1);
await p.waitForTimeout(500);
await p.screenshot({ path: `${goc}/public/chia-se.jpg`, type: "jpeg", quality: 86 });
await chrome.close();
sv.close();
