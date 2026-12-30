// Chuyến khách đang chọn. Mọi phần của trang đọc và đổi ở đây, đổi xong thì báo cho các phần khác.
import { congNgay, lich, ngayToiGan, nayVN, tuLink, chuyen } from "../tinh.mjs";

export const NAY = nayVN().ngay;
export const DAU = congNgay(NAY, 1); // đặt sớm nhất là ngày mai
export const CUOI = congNgay(NAY, 365);

export const kho = {
  chuyen: "dom-dom",
  ngay: ngayToiGan(DAU, DAU, true) ?? DAU, // mở ra là cuối tuần tối trời gần nhất
  lon: 6,
  nua: 0,
  be: 0,
  xe: false,
  ...tuLink(location.search, NAY),
};
export const lichNay = () => lich(chuyen(kho.chuyen), kho.ngay);

const ds = [];
export const nghe = (f) => (ds.push(f), f(kho));
export function doi(p) {
  Object.assign(kho, p);
  for (const f of ds) f(kho, p);
}
export const muc = () => document.documentElement.dataset.motion ?? "some";
export const cuon = (s) => document.querySelector(s).scrollIntoView({ behavior: muc() === "off" ? "auto" : "smooth", block: "start" });
