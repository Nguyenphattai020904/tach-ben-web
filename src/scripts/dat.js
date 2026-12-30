// Tính tiền theo số người, soạn tin nhắn, chép link. Bấm gửi thì chỉ cho xem, không gửi đi đâu.
import { amChu, amLich } from "../troi.mjs";
import { chuyen, demTrang, gio, hopLe, ngayChu, raLink, tien, tinhTien, tinNhan } from "../tinh.mjs";
import { NGUOI_IT, NGUOI_NHIEU, XE } from "../tour.mjs";
import { xem } from "./di.js";
import { CUOI, DAU, doi, kho, lichNay, nghe } from "./kho.js";

const $ = (s) => document.querySelector(s);
const form = $("[data-don]");
const ket = $("[data-ket]");
const o = form.elements;
const e = (ten, chu) => Object.assign(document.createElement(ten), { textContent: chu });
const tong = (k) => k.lon + k.nua + k.be;

o.ngay.min = DAU;
o.ngay.max = CUOI;

const soan = () => tinNhan(kho, { ten: o.ten.value, ghi: o.ghi.value });
const veTin = () => $("[data-tin]").replaceChildren(...soan().map((s) => e("p", s)));

nghe((k) => {
  const t = tinhTien(k);
  const l = lichNay();
  for (const i of form.querySelectorAll('[name="chuyen"]')) i.checked = i.value === k.chuyen;
  if (o.ngay.value !== k.ngay) o.ngay.value = k.ngay;
  o.xe.checked = k.xe;
  $("[data-ngay-nhac]").textContent = `${ngayChu(k.ngay)}, ${amChu(amLich(k.ngay))}.${k.chuyen === "dom-dom" && demTrang(k.ngay).muc !== "toi" ? " Đêm này có trăng, coi lại lịch trăng ở trên." : ` Xuống ghe ${gio(l[0].tu)}.`}`;
  for (const id of ["lon", "nua", "be"]) {
    $(`[data-so="${id}"]`).textContent = k[id];
    $(`[data-bot="${id}"]`).disabled = k[id] <= (id === "lon" ? 1 : 0) || t.nguoi <= NGUOI_IT;
    $(`[data-them="${id}"]`).disabled = t.nguoi >= NGUOI_NHIEU;
  }
  $("[data-nguoi-nhac]").textContent = t.nguoi >= NGUOI_NHIEU ? "Hết chỗ một ghe rồi. Đông hơn thì đi hai ghe, gọi để nhà ghe xếp." : t.nguoi <= NGUOI_IT ? "Ít nhất 2 người ghe mới chạy." : `${t.nguoi} người, ngồi ${t.ghe.ten.toLowerCase()} ${t.ghe.toi_da} chỗ.`;
  const don = l[0].tu - XE.chay;
  $("[data-xe-nhac]").textContent = k.xe ? `xe đón lúc ${gio(don)}${don < 4.5 * 60 ? ", hơi khuya, xuống ngủ lại đêm trước thì khỏe hơn" : ""}` : "xe riêng cho nhóm";
  $("[data-dong] tbody").replaceChildren(...t.dong.map(([ten, gia]) => {
    const r = document.createElement("tr");
    const th = e("th", ten);
    th.scope = "row";
    r.append(th, e("td", gia ? tien(gia) : "0đ"));
    return r;
  }));
  $("[data-tong]").textContent = tien(t.tong);
  $("[data-moi]").textContent = tien(t.moi);
  // rủ thêm mấy người thì rẻ hơn
  const them = [1, 2, 3, 4].map((n) => [n, t.nguoi + n <= NGUOI_NHIEU ? tinhTien({ ...k, lon: k.lon + n }) : null]).filter(([, x]) => x && x.moi < t.moi && x.ghe === t.ghe);
  const [n, x] = them.find(([m]) => m === 2) ?? them[0] ?? [];
  $("[data-ru]").textContent = x ? `Rủ thêm ${n} người lớn thì còn ${tien(x.moi)} mỗi người.` : "";
  $("[data-thanh-chu]").replaceChildren(e("b", chuyen(k.chuyen).ten), ` ${ngayChu(k.ngay).toLowerCase()}, ${t.nguoi} người, ${tien(t.tong)}`);
  ket.textContent = "";
  veTin();
});

form.addEventListener("submit", (ev) => ev.preventDefault());
form.addEventListener("input", (ev) => {
  const { name, value, checked } = ev.target;
  if (name === "chuyen") doi({ chuyen: value });
  else if (name === "xe") doi({ xe: checked });
  else if (name === "ten" || name === "ghi") veTin();
  else if (name === "ngay") {
    if (hopLe(value) && value >= DAU && value <= CUOI) doi({ ngay: value });
    else if (value) $("[data-ngay-nhac]").textContent = value < DAU ? "Đặt sớm nhất là cho ngày mai. Đi trong hôm nay thì gọi." : "Xa quá, nhà ghe chỉ nhận trước một năm.";
  }
});
o.ngay.addEventListener("blur", () => (o.ngay.value = kho.ngay));
form.addEventListener("click", (ev) => {
  const { them, bot } = ev.target.closest("button")?.dataset ?? {};
  if (them && tong(kho) < NGUOI_NHIEU) doi({ [them]: kho[them] + 1 });
  if (bot && tong(kho) > NGUOI_IT) doi({ [bot]: kho[bot] - 1 });
});
for (const a of document.querySelectorAll("[data-dat]")) a.addEventListener("click", () => doi({ chuyen: a.dataset.dat }));
for (const a of document.querySelectorAll("[data-di]")) a.addEventListener("click", (ev) => (ev.preventDefault(), xem(a.dataset.di, { "don-nang": "vam", "tron-ngay": "rach", "dom-dom": "vam" }[a.dataset.di])));

$("[data-gui]").addEventListener("click", () => {
  ket.textContent = "Bản mẫu nên tin này chưa gửi đi đâu. Trang thật sẽ mở Zalo của nhà ghe, có sẵn đúng những dòng ở trên.";
});
$("[data-chep]").addEventListener("click", async () => {
  const link = location.origin + location.pathname + raLink(kho);
  try {
    await navigator.clipboard.writeText(link);
    ket.textContent = "Chép rồi. Dán vô nhóm Zalo, ai mở cũng thấy đúng chuyến, ngày và số người này.";
  } catch {
    ket.textContent = `Máy không cho chép, bạn chép tay giúp: ${link}`;
  }
});
