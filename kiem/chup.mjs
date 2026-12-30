// Chụp trang bản đã build để xem bằng mắt: node kiem/chup.mjs <thư mục ra> [390 1440 ...]
import { mo } from "./may-chu.mjs";
const [ra, ...co] = process.argv.slice(2);
const m = await mo();
for (const w of co.length ? co.map(Number) : [390, 1440]) {
  const p = await m.trang(w, w < 700 ? 800 : 900);
  await p.goto(m.url);
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${ra}/tour-${w}-dau.png` });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${ra}/tour-${w}.png`, fullPage: true });
  if (p.loi.length) console.log(w, p.loi.slice(0, 4));
  await p.context().close();
}
await m.dong();
