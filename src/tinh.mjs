// Cách tính: giờ theo mặt trời, đêm có tối không, tiền, lời tin nhắn. Không đụng tới trang nên thử bằng Node được.
import { CHUYEN, COC, GHE, NGUOI_IT, NGUOI_NHIEU, XE } from "./tour.mjs";
import { amChu, amLich, mocLan, troiLuc } from "./troi.mjs";

export const so = (s) => s.replace(/(\d{4})(\d{3})(\d{3})/, "$1 $2 $3");
export const tien = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".") + "đ";
export const gio = (p) => {
  const t = ((Math.round(p) % 1440) + 1440) % 1440;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
export const lauChu = (p) => [Math.floor(p / 60) && `${Math.floor(p / 60)} tiếng`, p % 60 && `${p % 60} phút`].filter(Boolean).join(" ");
export const chuyen = (id) => CHUYEN.find((c) => c.id === id);

const MS = 86400000;
export const congNgay = (ngay, n) => new Date(Date.parse(ngay + "T00:00:00Z") + n * MS).toISOString().slice(0, 10);
export const cachNgay = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / MS);
export const thu = (ngay) => new Date(ngay + "T00:00:00Z").getUTCDay();
const THU = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
export const ngayChu = (ngay) => `${THU[thu(ngay)]} ${+ngay.slice(8)}/${+ngay.slice(5, 7)}`;
export const hopLe = (ngay) => /^\d{4}-\d\d-\d\d$/.test(ngay ?? "") && !Number.isNaN(Date.parse(ngay)) && new Date(ngay).toISOString().slice(0, 10) === ngay;
/** Ngày và giờ lúc này ở Việt Nam, máy khách để múi giờ nào cũng vậy. */
export function nayVN(luc = Date.now()) {
  const s = new Date(luc + 7 * 3600000).toISOString();
  return { ngay: s.slice(0, 10), phut: +s.slice(11, 13) * 60 + +s.slice(14, 16) };
}

/** Lịch của chuyến trong đúng ngày đó: chuyến chạy theo mặt trời thì dời cả chuyến, làm tròn 5 phút. */
export function lich(c, ngay) {
  const lech = c.theo && ngay ? Math.round((mocLan(ngay)[c.theo] - c.moc_goc) / 5) * 5 : 0;
  return c.tram.map((t) => ({ ...t, tu: t.tu + lech, toi: t.toi + lech }));
}

/** Đêm đó coi đom đóm được không, tính trong lúc ghe đậu ở hàng bần. sang: 0 là tối hẳn, 1 là trăng tròn trên đầu. */
export function demTrang(ngay) {
  const t = lich(chuyen("dom-dom"), ngay).find((x) => x.canh === "ban");
  const luc = [t.tu, (t.tu + t.toi) / 2, t.toi].map((p) => troiLuc(ngay, p));
  const sang = Math.max(...luc.map((l) => (l.trang.cao > 0 ? l.sang ** 1.6 * Math.min(1, 0.35 + l.trang.cao / 40) : 0)));
  return { sang, muc: sang < 0.08 ? "toi" : sang < 0.34 ? "vua" : "sang", phan: luc[1].sang, cao: luc[1].trang.cao, lia: luc[1].lia };
}

/** Ngày tối trời gần ngày đã chọn nhất, không lùi về trước `tu`. Bằng nhau thì lấy ngày sau. */
export function ngayToiGan(ngay, tu, cuoiTuan = false) {
  for (let n = 0; n <= 40; n++)
    for (const d of [congNgay(ngay, n), congNgay(ngay, -n)])
      if (d >= tu && (!cuoiTuan || thu(d) === 6 || thu(d) === 0) && demTrang(d).muc === "toi") return d;
  return null;
}

/** Tiền cả chuyến. don: { chuyen, lon, nua, be, xe } với nua là số bé 5 tới 10 tuổi, be là số bé dưới 5 tuổi. */
export function tinhTien(don) {
  const c = chuyen(don.chuyen);
  const nguoi = don.lon + don.nua + don.be;
  const ghe = GHE.find((x) => nguoi <= x.toi_da) ?? GHE.at(-1);
  const dong = [[`${ghe.ten}, bao nguyên chiếc`, c.ghe * ghe.he_so], [`${don.lon} người lớn x ${tien(c.nguoi)}`, don.lon * c.nguoi]];
  if (don.nua) dong.push([`${don.nua} bé 5 tới 10 tuổi x ${tien(c.nguoi / 2)}`, (don.nua * c.nguoi) / 2]);
  if (don.be) dong.push([`${don.be} bé dưới 5 tuổi`, 0]);
  const xe = don.xe ? XE.loai.find((x) => nguoi <= x.toi_da) : null;
  if (xe) dong.push([`Đón và đưa về Sài Gòn, ${xe.ten}`, xe.gia]);
  const tong = dong.reduce((s, d) => s + d[1], 0);
  return { nguoi, ghe, xe, dong, tong, moi: Math.round(tong / nguoi / 1000) * 1000, coc: Math.ceil((tong * COC) / 50000) * 50000 };
}
export const giaMoi = (id, nguoi) => tinhTien({ chuyen: id, lon: nguoi, nua: 0, be: 0, xe: false }).moi;

export function tinNhan(don, { ten = "", ghi = "" } = {}) {
  const c = chuyen(don.chuyen);
  const l = lich(c, don.ngay);
  const t = tinhTien(don);
  const nhom = [`${don.lon} người lớn`, don.nua && `${don.nua} bé 5 tới 10 tuổi`, don.be && `${don.be} bé dưới 5 tuổi`].filter(Boolean).join(", ");
  return [
    `Chào Tách Bến, ${ten.trim() ? `mình là ${ten.trim()}, ` : ""}mình muốn đi chuyến ${c.ten}.`,
    `Ngày ${ngayChu(don.ngay).toLowerCase()}/${don.ngay.slice(0, 4)} (${amChu(amLich(don.ngay))}), xuống ghe ${gio(l[0].tu)}, về bến ${gio(l.at(-1).toi)}.`,
    `Nhóm ${nhom}.`,
    t.xe && `Đón ở Sài Gòn lúc ${gio(l[0].tu - XE.chay)}, ${t.xe.ten}.`,
    `Tạm tính ${tien(t.tong)}, chừng ${tien(t.moi)} một người. Cọc ${tien(t.coc)}.`,
    ghi.trim() && `Dặn thêm: ${ghi.trim()}`,
    "Ngày đó còn ghe không, nhắn lại giúp mình nha.",
  ].filter(Boolean);
}

/** Chuyến đang chọn ghi trên đường dẫn để gửi cho người khác. */
export const raLink = (d) => "?" + new URLSearchParams({ chuyen: d.chuyen, ngay: d.ngay, nguoi: [d.lon, d.nua, d.be].join("-"), ...(d.xe ? { xe: "1" } : {}) });
export function tuLink(q, nay) {
  const p = new URLSearchParams(q);
  const r = {};
  if (chuyen(p.get("chuyen"))) r.chuyen = p.get("chuyen");
  const n = p.get("ngay");
  if (hopLe(n) && n > nay && cachNgay(nay, n) <= 365) r.ngay = n;
  const s = (p.get("nguoi") ?? "").split("-").map(Number);
  const tong = s[0] + s[1] + s[2];
  if (s.length === 3 && s.every((x) => Number.isInteger(x) && x >= 0) && s[0] >= 1 && tong >= NGUOI_IT && tong <= NGUOI_NHIEU) [r.lon, r.nua, r.be] = s;
  if (p.get("xe") === "1") r.xe = true;
  return r;
}
