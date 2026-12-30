// Thử phần tính: giờ, tiền, đêm trăng, link. Chạy: node kiem/tinh.mjs
import { congNgay, demTrang, gio, hopLe, lich, chuyen, nayVN, ngayToiGan, raLink, thu, tien, tinhTien, tinNhan, tuLink } from "../src/tinh.mjs";
import { CHUYEN, GHE, NGUOI_NHIEU, XE } from "../src/tour.mjs";
import { amLich, mocLan, troiLuc } from "../src/troi.mjs";

let ok = 0;
const hong = [];
const la = (dung, ten, them = "") => (dung ? ok++ : hong.push(`${ten}  ${typeof them === "string" ? them : JSON.stringify(them)}`));
const don = (o) => ({ chuyen: "dom-dom", ngay: "2027-01-09", lon: 6, nua: 0, be: 0, xe: false, ...o });

// Lịch viết trong tour.mjs phải chạy xuôi, chuyến nào cũng xuất phát và về ở bến
for (const c of CHUYEN) {
  la(c.tram[0].canh === "ben" && c.tram.at(-1).canh === "ben", `${c.id}: đi từ bến về bến`);
  la(c.tram.every((t, i) => t.toi >= t.tu && (!i || t.tu > c.tram[i - 1].toi)), `${c.id}: giờ không chồng nhau`);
  la(c.tram.some((t) => t.canh === c.mo), `${c.id}: cảnh mở ra có trong các trạm`, c.mo);
}
// Cả năm: đón nắng phải đang ở vàm lúc mặt trời mọc, đom đóm phải đang ở vàm lúc lặn, tới hàng bần thì trời tối hẳn
let [mo, lan, toi, lamTron] = [0, 0, 0, 0];
for (let i = 0, n = "2027-01-01"; i < 365; i++, n = congNgay(n, 1)) {
  const s = mocLan(n);
  const a = lich(chuyen("don-nang"), n).find((t) => t.canh === "vam");
  const b = lich(chuyen("dom-dom"), n);
  const v = b.find((t) => t.canh === "vam");
  if (!(a.tu < s.moc && s.moc < a.toi)) mo++;
  if (!(v.tu < s.lan && s.lan < v.toi)) lan++;
  if (troiLuc(n, b.find((t) => t.canh === "ban").tu).troi.cao > -12) toi++;
  if (b.some((t) => t.tu % 5)) lamTron++;
}
la(!mo, "365 ngày: mặt trời mọc lúc ghe đang ở vàm", `${mo} ngày trật`);
la(!lan, "365 ngày: mặt trời lặn lúc ghe đang ở vàm", `${lan} ngày trật`);
la(!toi, "365 ngày: tới hàng bần là trời tối hẳn", `${toi} ngày còn sáng`);
la(!lamTron, "giờ tròn 5 phút");

// Câu dặn theo âm lịch trên trang (từ 20 tới mùng 5 thì tối, mùng 9 tới 16 thì sáng) đúng cho cả hai năm tới
const sai = [];
for (let i = 0, n = "2027-01-01"; i < 730; i++, n = congNgay(n, 1)) {
  const a = amLich(n).ngay;
  const m = demTrang(n).muc;
  if ((a >= 20 || a <= 5) && m === "sang") sai.push(`${n} (${a}) ${m}`);
  if (a >= 9 && a <= 16 && m === "toi") sai.push(`${n} (${a}) ${m}`);
}
la(!sai.length, "câu dặn theo âm lịch đúng 730 đêm", `${sai.length}: ${sai.slice(0, 6)}`);
la(demTrang("2027-01-22").muc === "sang" && demTrang("2027-01-08").muc === "toi", "rằm sáng, mùng 1 tối");
la(demTrang(ngayToiGan("2027-01-22", "2027-01-01")).muc === "toi", "gợi ý ngày tối gần rằm");
const ct = ngayToiGan("2027-01-22", "2027-01-01", true);
la([0, 6].includes(thu(ct)) && demTrang(ct).muc === "toi", "gợi ý cuối tuần tối trời", ct);
la(ngayToiGan("2027-01-22", "2027-01-20") >= "2027-01-20", "không gợi ý ngày đã qua");

// Tiền
let t = tinhTien(don());
la(t.tong === 1100000 + 6 * 220000 && t.moi === 403000, "6 người đom đóm", t.tong);
la(t.dong.reduce((s, d) => s + d[1], 0) === t.tong, "các dòng cộng đúng tổng");
t = tinhTien(don({ lon: 2, nua: 1, be: 1 }));
la(t.nguoi === 4 && t.tong === 1100000 + 2 * 220000 + 110000, "bé 5 tới 10 nửa tiền, dưới 5 không tính", t.tong);
la(tinhTien(don({ lon: 10 })).ghe === GHE[0] && tinhTien(don({ lon: 11 })).ghe === GHE[1], "người thứ 11 qua ghe lớn");
la(tinhTien(don({ lon: 9, be: 2 })).ghe === GHE[1], "em bé cũng chiếm một chỗ ngồi, một áo phao");
la(tinhTien(don({ lon: 6, xe: true })).xe === XE.loai[0] && tinhTien(don({ lon: 7, xe: true })).xe === XE.loai[1], "xe theo số người");
la(tinhTien(don({ lon: NGUOI_NHIEU, xe: true })).xe === XE.loai[2], "20 người có xe 29 chỗ");
for (const c of CHUYEN) for (let n = 2; n <= NGUOI_NHIEU; n++) {
  const x = tinhTien(don({ chuyen: c.id, lon: n }));
  la(x.coc % 50000 === 0 && x.coc >= x.tong * 0.3 && x.coc < x.tong * 0.3 + 50000 && Math.abs(x.moi * n - x.tong) <= 500 * n, `${c.id} ${n} người: cọc và chia đầu`);
}
la(tien(1234567) === "1.234.567đ" && tien(0) === "0đ" && tien(900) === "900đ", "ghi tiền");
la(gio(-15) === "23:45" && gio(5 * 60 + 5) === "5:05" && gio(1440) === "0:00", "ghi giờ");

// Tin nhắn và link
const tin = tinNhan(don({ nua: 1, xe: true }), { ten: " Hạnh ", ghi: "ăn chay 2 người" }).join("\n");
la(/mình là Hạnh/.test(tin) && /thứ bảy 9\/1\/2027 \(mùng 2 tháng Chạp\)/.test(tin) && /1 bé 5 tới 10 tuổi/.test(tin) && /ăn chay 2 người/.test(tin) && /Đón ở Sài Gòn lúc 14:05/.test(tin), "tin nhắn đủ ý", tin);
la(!/undefined|NaN|false/.test(tin + tinNhan(don()).join()), "tin nhắn không lòi chữ lạ");
const d = don({ chuyen: "tron-ngay", lon: 3, nua: 2, be: 1, xe: true });
la(JSON.stringify(tuLink(raLink(d), "2026-12-30")) === JSON.stringify({ chuyen: "tron-ngay", ngay: d.ngay, lon: 3, nua: 2, be: 1, xe: true }), "link đi rồi về đúng");
for (const q of ["?chuyen=xx&ngay=2027-02-30&nguoi=0-0-0", "?ngay=2020-01-01&nguoi=99-0-0", "?nguoi=a-b-c", "?nguoi=1-0-0", "?ngay=<script>", "?nguoi=5--1-0", ""]) la(!Object.keys(tuLink(q, "2026-12-30")).length, `link hỏng thì bỏ qua: ${q}`, tuLink(q, "2026-12-30"));
la(hopLe("2028-02-29") && !hopLe("2027-02-29") && !hopLe(null), "ngày hợp lệ");
la(nayVN(Date.parse("2026-12-30T17:30:00Z")).ngay === "2026-12-31", "ngày tính theo giờ Việt Nam");

for (const h of hong) console.log("HỎNG  " + h);
console.log(`Phần tính: ${ok} đạt, ${hong.length} hỏng`);
process.exitCode = hong.length ? 1 : 0;
