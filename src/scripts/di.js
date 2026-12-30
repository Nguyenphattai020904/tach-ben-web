// Đi thử: kéo cảnh, kéo thanh giờ, bấm trạm hoặc cho ghe tự chạy. Bốn cách đều chỉ đổi một con số là giờ.
import { amChu, amLich, mocLan } from "../troi.mjs";
import { chuyen, gio, ngayChu } from "../tinh.mjs";
import { Canh } from "./canh.js";
import { cuon, doi, kho, lichNay, muc, nghe } from "./kho.js";

const $ = (s) => document.querySelector(s);
const khung = $("[data-khung]");
const canvas = $("[data-canh]");
const keo = $("[data-keo]");
const ol = $("[data-tram]");
const nut = $("[data-chay]");
const canh = new Canh(canvas);

let tram = [];
let phut = 0;
let dich = null; // đang chạy tới giờ này: { tu, toi, luc, lau }
let chay = false;
let thay = true;
let can = true; // phải vẽ lại
let dangKeo = null;
let theCu = -1;

const giuaTram = (t) => t.tu + (t.toi - t.tu) / 2;

function dat(p, tuKeo = false) {
  phut = Math.min(tram.at(-1).toi, Math.max(tram[0].tu, p));
  can = true;
  if (!tuKeo) keo.value = phut;
  const o = canh.luc(phut);
  const i = o.toi ?? o.tram;
  const chu = o.dang_di ? `${gio(phut)}, đang chạy tới ${tram[i].ten}` : `${gio(phut)}, ${tram[i].ten}`;
  keo.setAttribute("aria-valuetext", chu);
  $("[data-dong-ho]").textContent = gio(phut);
  keo.style.setProperty("--o", (phut - tram[0].tu) / (tram.at(-1).toi - tram[0].tu));
  if (i === theCu) return;
  theCu = i;
  const t = tram[i];
  $("[data-the-gio]").textContent = t.toi > t.tu ? `${gio(t.tu)} tới ${gio(t.toi)}` : gio(t.tu);
  $("[data-the-ten]").textContent = t.ten;
  $("[data-the-y]").textContent = t.y;
  for (const [n, b] of [...ol.querySelectorAll("button")].entries()) {
    b.toggleAttribute("aria-current", n === i);
    if (n === i) b.setAttribute("aria-current", "step");
  }
}

function toi(p) {
  dung();
  if (muc() === "off" || !thay) return dat(p);
  const xa = Math.abs(p - phut) / (tram.at(-1).toi - tram[0].tu);
  dich = { tu: phut, toi: p, luc: performance.now(), lau: 700 + 2200 * Math.sqrt(xa) };
  goi();
}

function dung() {
  dich = null;
  chay = false;
  nut.setAttribute("aria-pressed", "false");
  nut.querySelector("span").textContent = "Cho ghe chạy";
}

/** Dựng thanh giờ cho chuyến đang chọn. */
function veThanh() {
  const [a, b] = [tram[0].tu, tram.at(-1).toi];
  keo.min = a;
  keo.max = b;
  ol.replaceChildren(
    ...tram.map((t) => {
      const li = document.createElement("li");
      const n = document.createElement("button");
      n.type = "button";
      n.append(Object.assign(document.createElement("i"), { textContent: gio(t.tu) }), Object.assign(document.createElement("span"), { textContent: t.ten }));
      n.addEventListener("click", () => toi(giuaTram(t)));
      li.style.setProperty("--o", (giuaTram(t) - a) / (b - a));
      li.append(n);
      return li;
    }),
  );
}

// Ba số của vòng vẽ: khai báo trước nghe(), vì nghe() gọi goi() ngay
let id = 0;
let truoc = 0;
let ve = 0;
let chuyenCu = "";
nghe((k, p) => {
  if (p && !("chuyen" in p) && !("ngay" in p)) return;
  const cu = tram;
  tram = lichNay();
  if (k.chuyen !== chuyenCu) {
    chuyenCu = k.chuyen;
    canh.datChuyen(tram);
    dung();
    phut = giuaTram(tram.find((t) => t.canh === chuyen(k.chuyen).mo));
  } else {
    canh.doiGio(tram);
    phut += tram[0].tu - cu[0].tu;
  }
  veThanh();
  theCu = -1;
  dat(phut);
  for (const i of document.querySelectorAll('[name="di-chuyen"]')) i.checked = i.value === k.chuyen;
  const s = mocLan(k.ngay);
  $("[data-troi-ngay]").textContent = `Đang coi ${ngayChu(k.ngay).toLowerCase()}, ${amChu(amLich(k.ngay))}. Mặt trời mọc ${gio(s.moc)}, lặn ${gio(s.lan)}.`;
  const l = document.querySelector(`[data-gio-chuyen="${k.chuyen}"]`);
  l.textContent = `${gio(tram[0].tu)} tới ${gio(tram.at(-1).toi)}`;
  goi();
});

/** Phần khác của trang gọi: mở đúng chuyến, đúng cảnh rồi cuộn lên. */
export function xem(id, tenCanh) {
  if (kho.chuyen !== id) doi({ chuyen: id });
  dung();
  const t = tram.find((x) => x.canh === tenCanh);
  if (t) dat(giuaTram(t));
  goi();
  cuon("#di-thu .khung");
}

document.addEventListener("change", (e) => e.target.name === "di-chuyen" && doi({ chuyen: e.target.value }));
keo.addEventListener("input", () => {
  dung();
  dat(+keo.value, true);
  goi();
});
nut.addEventListener("click", () => {
  if (chay) return dung();
  dung();
  if (phut >= tram.at(-1).tu - 1) dat(tram[0].tu);
  chay = true;
  nut.setAttribute("aria-pressed", "true");
  nut.querySelector("span").textContent = "Dừng ghe";
  goi();
});
khung.addEventListener("pointerdown", (e) => {
  if (e.button || !e.target.closest("[data-khung]")) return;
  dangKeo = { x: e.clientX, goc: canh.quang(phut), di: false };
});
addEventListener("pointermove", (e) => {
  if (!dangKeo) return;
  const d = e.clientX - dangKeo.x;
  if (!dangKeo.di && Math.abs(d) < 6) return;
  if (!dangKeo.di) dung(), (dangKeo.di = true), khung.classList.add("dang-keo");
  dat(canh.phutTai(dangKeo.goc - d / canh.k));
  goi();
});
const tha = () => {
  dangKeo = null;
  khung.classList.remove("dang-keo");
};
addEventListener("pointerup", tha);
addEventListener("pointercancel", tha);

/* ---------- Vòng vẽ: chỉ chạy khi thấy cảnh, mức Tắt thì chỉ vẽ lúc có gì đổi ---------- */
function vong(t) {
  id = 0;
  const dt = Math.min(100, t - truoc);
  truoc = t;
  if (dich) {
    const u = Math.min(1, (t - dich.luc) / dich.lau);
    dat(dich.tu + (dich.toi - dich.tu) * (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2));
    if (u === 1) dich = null;
  } else if (chay) {
    dat(phut + (dt / 30000) * (tram.at(-1).toi - tram[0].tu));
    if (phut >= tram.at(-1).toi) dung();
  }
  const m = muc();
  const nhip = m === "full" ? 0 : 30;
  if (can || (m !== "off" && t - ve >= nhip)) {
    ve = t;
    can = false;
    canh.ve({ ngay: kho.ngay, phut, giay: t / 1000, muc: m });
    khung.classList.add("co-canh");
  }
  if (thay && !document.hidden && (m !== "off" || dich || chay || can)) goi();
}
function goi() {
  if (!id && thay) id = requestAnimationFrame(vong);
}
new IntersectionObserver(([e]) => {
  thay = e.isIntersecting;
  if (!thay) dung();
  goi();
}, { rootMargin: "80px" }).observe(khung);
new ResizeObserver(() => ((can = true), goi())).observe(khung);
document.addEventListener("visibilitychange", goi);
addEventListener("motion", () => {
  if (muc() === "off") dung();
  can = true;
  goi();
});
document.fonts.load('700 15px Rowdies', "TÁCH BẾN").then(() => ((canh.khoa = ""), (can = true), goi()));
