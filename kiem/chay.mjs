// Chạy hết các bài kiểm của web này: npm run kiem (build trước). Phần tính chạy trước, xong mới mở Chrome.
import { spawn } from "node:child_process";

const chay = (f, ...a) => new Promise((r) => {
  const c = spawn(process.execPath, [`${import.meta.dirname}/${f}`, ...a]);
  let ra = "";
  c.stdout.on("data", (d) => (ra += d));
  c.stderr.on("data", (d) => (ra += d));
  c.on("close", (ma) => (console.log(ra.trim()), r(ma)));
});
const ma = [...(await Promise.all([chay("troi.mjs"), chay("tinh.mjs")])), await chay("trang.mjs"), await chay("chung.mjs")];
process.exitCode = ma.some(Boolean) ? 1 : 0;
