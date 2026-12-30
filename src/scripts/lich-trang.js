// Lịch trăng: mỗi ô là mặt trăng của đêm đó, có đom đóm là coi được. Bấm ngày nào thì cả trang đi theo ngày đó.
import { amChu, amLich, mocLan } from "../troi.mjs";
import { cachNgay, chuyen, congNgay, demTrang, gio, lich, ngayChu, ngayToiGan, thu } from "../tinh.mjs";
import { trangSvg } from "../trang-ve.mjs";
import { xem } from "./di.js";
import { CUOI, DAU, doi, kho, nghe } from "./kho.js";

const o = document.querySelector("[data-lich]");
const dem = document.querySelector("[data-dem]");
const KET = { toi: "Tối trời, đom đóm rõ", vua: "Có trăng, đom đóm nhạt bớt", sang: "Trăng sáng, đom đóm khó thấy" };
const the = (ten, tt = {}, ...con) => {
  const e = Object.assign(document.createElement(ten), tt);
  e.append(...con);
  return e;
};

let thang = "";
function veThang(m) {
  thang = m;
  const dau = m + "-01";
  const sau = congNgay(dau, 32).slice(0, 7);
  const truoc = congNgay(dau, -1).slice(0, 7);
  const lui = the("button", { type: "button", className: "doi-thang", textContent: "←", disabled: m <= DAU.slice(0, 7) });
  const toi = the("button", { type: "button", className: "doi-thang", textContent: "→", disabled: sau > CUOI.slice(0, 7) });
  lui.setAttribute("aria-label", "Tháng trước");
  toi.setAttribute("aria-label", "Tháng sau");
  lui.onclick = () => (veThang(truoc), o.querySelector(".doi-thang:not(:disabled)")?.focus());
  toi.onclick = () => (veThang(sau), [...o.querySelectorAll(".doi-thang:not(:disabled)")].at(-1)?.focus());

  const luoi = the("fieldset", { className: "luoi" }, the("legend", { className: "an", textContent: "Chọn ngày đi" }));
  for (const t of ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]) {
    const s = the("span", { className: "thu", textContent: t });
    s.ariaHidden = "true";
    luoi.append(s);
  }
  for (let n = dau; n.startsWith(m); n = congNgay(n, 1)) {
    const d = demTrang(n);
    const a = amLich(n);
    const i = the("input", { type: "radio", name: "ngay-trang", value: n, checked: n === kho.ngay, disabled: n < DAU || n > CUOI });
    i.autocomplete = "off";
    i.ariaLabel = `${ngayChu(n)}, ${amChu(a)}. ${KET[d.muc]}`;
    const s = the("span", { className: "ngay" });
    s.innerHTML = trangSvg(d.phan, d.lia) + '<i class="dom"></i><i class="dom"></i><i class="dom"></i>';
    s.append(the("b", { textContent: +n.slice(8) }), the("small", { textContent: a.ngay === 1 ? `1/${a.thang}` : a.ngay }));
    const l = the("label", { className: `o-ngay ${d.muc}${thu(n) % 6 ? "" : " cuoi-tuan"}` }, i, s);
    if (n === dau) l.style.gridColumnStart = ((thu(n) + 6) % 7) + 1;
    luoi.append(l);
  }
  o.replaceChildren(
    the("div", { className: "lich-dau" }, lui, the("h3", { textContent: `Tháng ${+m.slice(5)}/${m.slice(0, 4)}` }), toi),
    luoi,
    the("p", { className: "chu-thich" }, "Số nhỏ là ngày âm. ", the("span", { className: "vi-du" }, the("i", { className: "dom" }), the("i", { className: "dom" }), the("i", { className: "dom" })), " là đêm coi được đom đóm. Có đêm trăng còn to mà vẫn coi được, vì ghe về bến rồi trăng mới mọc."),
  );
}

/** Vì sao đêm đó tối hay sáng, nói bằng giờ trăng mọc, trăng lặn. */
function viSao(ngay, d) {
  const b = lich(chuyen("dom-dom"), ngay).find((t) => t.canh === "ban");
  const luc = `Ghe đậu ở hàng bần từ ${gio(b.tu)} tới ${gio(b.toi)}`;
  const { moc, lan } = mocLan(ngay, "trang");
  const phan = `${Math.round(d.phan * 100)}%`;
  if (d.phan < 0.04) return `${luc}, đêm đó coi như không có trăng.`;
  if (d.cao < 0 && d.lia > 180) return `${luc}. ${moc != null && moc > b.toi ? `Trăng ${gio(moc)} mới mọc, lúc đó ghe đi rồi.` : "Trăng tới khuya mới mọc."}`;
  if (d.cao < 0) return `${luc}. Trăng lặn từ ${gio(lan ?? 0)}.`;
  if (d.muc === "toi") return `${luc}. Trăng còn mỏng, sáng ${phan}, chưa đủ làm lóa.`;
  return `${luc}, đúng lúc trăng sáng ${phan} đang ở trên đầu.`.replace("trên đầu", d.cao > 45 ? "trên đầu" : "trên ngọn cây");
}

function veDem(k) {
  const d = demTrang(k.ngay);
  const s = mocLan(k.ngay);
  const a = amLich(k.ngay);
  const hinh = the("div", { className: `dem-trang ${d.muc}` });
  hinh.innerHTML = trangSvg(d.phan, d.lia);
  const chu = the("div", {}, the("p", { className: "dem-ngay", textContent: `${ngayChu(k.ngay)}, ${amChu(a)}` }), the("h3", { textContent: KET[d.muc] }), the("p", { textContent: viSao(k.ngay, d) }));
  if (d.muc !== "toi") {
    const goi = [...new Set([ngayToiGan(k.ngay, DAU), ngayToiGan(k.ngay, DAU, true)])].filter((n) => n && n <= CUOI);
    chu.append(the("p", { className: "goi-ngay" }, "Gần đó mà tối trời: ", ...goi.map((n) => Object.assign(the("button", { type: "button", className: "nut nho sang", textContent: ngayChu(n) }), { onclick: () => doi({ ngay: n }) }))));
  }
  if ([29, 30, 1, 2, 3, 15, 16, 17, 18].includes(a.ngay)) chu.append(the("p", { className: "nhac-nuoc", textContent: "Mấy ngày này nước rong, sông lên cao. Giờ xuống ghe có thể xê dịch, nhà ghe gọi báo trước một ngày." }));
  const coi = the("button", { type: "button", className: "nut nho vien-sang", textContent: "Coi thử hàng bần đêm đó" });
  coi.onclick = () => xem("dom-dom", "ban");
  chu.append(the("p", { className: "hang-nut" }, coi));
  const gioTroi = the("dl", { className: "gio-troi" }, ...[["Mặt trời mọc", s.moc], ["Mặt trời lặn", s.lan]].map(([t, p]) => the("div", {}, the("dt", { textContent: t }), the("dd", { textContent: gio(p) }))));
  dem.replaceChildren(hinh, chu, gioTroi);
}

nghe((k, p) => {
  if (p && !("ngay" in p)) return;
  const m = k.ngay.slice(0, 7);
  if (m !== thang) veThang(m);
  else for (const i of o.querySelectorAll("input")) i.checked = i.value === k.ngay;
  veDem(k);
});
o.addEventListener("change", (e) => e.target.name === "ngay-trang" && cachNgay(DAU, e.target.value) >= 0 && doi({ ngay: e.target.value }));
