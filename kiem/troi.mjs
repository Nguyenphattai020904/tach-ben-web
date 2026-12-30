// So cách tính trời trăng và âm lịch với số đã công bố. Chạy: node kiem/troi.mjs
import { amLich, mocLan, troiLuc } from "../src/troi.mjs";

let ok = 0;
const hong = [];
const la = (dung, ten, them = "") => (dung ? ok++ : hong.push(`${ten}  ${them}`));
const gio = (p) => (p == null ? "không" : `${Math.floor(p / 60)}:${String(p % 60).padStart(2, "0")}`);
const cong = (ngay, n) => new Date(Date.parse(ngay + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);

// Giờ sóc và trăng tròn, đài Griffith và Perth công bố cho năm 2027 (giờ quốc tế).
for (const [utc, goc] of [["2027-01-07T20:24", 0], ["2027-01-22T12:17", 180], ["2027-02-06T15:56", 0], ["2027-02-20T23:23", 180], ["2027-03-08T09:29", 0], ["2027-03-22T10:43", 180]]) {
  const vn = new Date(Date.parse(utc + ":00Z") + 7 * 3600000).toISOString();
  const l = troiLuc(vn.slice(0, 10), +vn.slice(11, 13) * 60 + +vn.slice(14, 16)).lia;
  const lech = Math.abs(((l - goc + 540) % 360) - 180);
  la(lech < 0.5, `pha trăng ${utc}`, `lệch ${lech.toFixed(2)} độ`);
}
// phasesmoon.com, TP.HCM ngày 26/1/2027: mọc 21:36, lặn 9:08. Bến Tre lệch chừng một phút.
const t = mocLan("2027-01-26", "trang");
la(Math.abs(t.moc - (21 * 60 + 36)) <= 5, "trăng mọc 26/1/2027", gio(t.moc));
la(Math.abs(t.lan - (9 * 60 + 8)) <= 5, "trăng lặn 26/1/2027", gio(t.lan));
// Tết và vài ngày hay nhầm (2007: Tết Việt Nam sớm hơn Trung Quốc một ngày).
for (const [n, d, th, nam, nh] of [["2025-01-29", 1, 1, 2025], ["2026-02-17", 1, 1, 2026], ["2027-02-06", 1, 1, 2027], ["2028-01-26", 1, 1, 2028], ["2007-02-17", 1, 1, 2007], ["2025-07-25", 1, 6, 2025, true], ["2026-09-25", 15, 8, 2026]]) {
  const a = amLich(n);
  la(a.ngay === d && a.thang === th && a.nam === nam && a.nhuan === !!nh, `âm lịch ${n}`, JSON.stringify(a));
}
// So với lịch có sẵn trong Node cho từng ngày sáu năm liền. Hai lịch khác múi giờ nên có thể lệch một ngày đầu tháng.
const TQ = new Intl.DateTimeFormat("en-u-ca-chinese", { day: "numeric", month: "numeric", timeZone: "UTC" });
const lech = [];
for (let n = "2026-01-01"; n < "2032-01-01"; n = cong(n, 1)) {
  const p = Object.fromEntries(TQ.formatToParts(new Date(n + "T00:00:00Z")).map((x) => [x.type, x.value]));
  const a = amLich(n);
  if (+p.day !== a.ngay || parseInt(p.month) !== a.thang) lech.push(n);
}
// Chỉ hai tháng được lệch: sóc 22:56 ngày 6/2/2027 và 23:57 ngày 21/4/2031 giờ Việt Nam, sát nửa đêm.
const ngoai = lech.filter((n) => !(n >= "2027-02-06" && n <= "2027-03-08") && !(n >= "2031-04-21" && n <= "2031-05-21"));
la(!ngoai.length, "âm lịch khớp lịch trong máy 2026 tới 2031", `${ngoai.length} ngày lệch: ${ngoai.slice(0, 4)}`);
// Giờ mặt trời ở Bến Tre: time.now (14/12/2026), sunrisesunsettime.org (24/6/2026).
for (const [n, m, l] of [["2026-12-14", 363, 1054], ["2026-06-24", 335, 1098]]) {
  const s = mocLan(n);
  la(Math.abs(s.moc - m) <= 2 && Math.abs(s.lan - l) <= 2, `mặt trời ${n}`, `${gio(s.moc)} ${gio(s.lan)}`);
}

for (const h of hong) console.log("HỎNG  " + h);
console.log(`Trời trăng: ${ok} đạt, ${hong.length} hỏng`);
process.exitCode = hong.length ? 1 : 0;
