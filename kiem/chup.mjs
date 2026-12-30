// Chụp trang bản đã build để xem bằng mắt, hình vào kiem/hinh/:
//   node kiem/chup.mjs [390 1440 ...] [full some off] [mã chuyến, ví dụ tron-ngay]
import fs from "node:fs";
import { CHUYEN } from "../src/tour.mjs";
import { mo } from "./may-chu.mjs";

const lenh = process.argv.slice(2);
const chon = (f, macDinh) => (lenh.some(f) ? lenh.filter(f) : macDinh);
const co = chon((x) => /^\d+$/.test(x), ["390", "1440"]).map(Number);
const muc = chon((x) => ["full", "some", "off"].includes(x), ["some"]);
const chuyen = chon((x) => CHUYEN.some((c) => c.id === x), ["dom-dom"]);
const ra = import.meta.dirname + "/hinh";
fs.mkdirSync(ra, { recursive: true });
const m = await mo();
for (const w of co) for (const k of muc) for (const c of chuyen) {
  const p = await m.trang(w, w < 700 ? 800 : 900);
  await p.addInitScript((k) => localStorage.setItem("tach-ben-chuyen-dong", k), k);
  await p.goto(`${m.url}?chuyen=${c}`);
  await p.waitForSelector(".co-canh");
  await p.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    await Promise.all([...document.images].map((i) => i.decode().catch(() => 0)));
    scrollTo(0, 0);
  });
  await p.waitForTimeout(500);
  const f = `${ra}/${c}-${w}-${k}.png`;
  await p.screenshot({ path: f, fullPage: true });
  console.log(f, p.loi.length ? p.loi.slice(0, 3) : "");
  await p.context().close();
}
await m.dong();
