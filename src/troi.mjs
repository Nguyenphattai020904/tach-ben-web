// Mặt trời, mặt trăng và ngày âm lịch, tính cho Bến Tre. Không lấy số ở đâu về, tự tính.
// Công thức thiên văn rút gọn (Meeus): mặt trời sai dưới 1 phút, mặt trăng sai vài phút.
// Ngày viết "2027-01-09", giờ là số phút tính từ 0 giờ, đều theo giờ Việt Nam.

export const BEN = { vi: 10.243, kinh: 106.375 };
const R = Math.PI / 180;
const sin = (d) => Math.sin(d * R);
const cos = (d) => Math.cos(d * R);
const vong = (d) => ((d % 360) + 360) % 360;

/** Số ngày kể từ trưa 1/1/2000 giờ quốc tế. */
const soNgay = (ngay, phut) => (Date.parse(ngay + "T00:00:00+07:00") + phut * 60000) / 86400000 - 10957.5;

const matTroi = (d) => {
  const g = 357.529 + 0.98560028 * d;
  return { lam: vong(280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.02 * sin(2 * g)), beta: 0 };
};

function matTrang(d) {
  const L = 218.316 + 13.176396 * d;
  const M = 134.963 + 13.064993 * d; // cận điểm mặt trăng
  const F = 93.272 + 13.22935 * d;
  const D = 297.85 + 12.190749 * d; // góc lìa mặt trời
  const m = 357.529 + 0.98560028 * d;
  const lam = L + 6.289 * sin(M) + 1.274 * sin(2 * D - M) + 0.658 * sin(2 * D) + 0.214 * sin(2 * M) - 0.186 * sin(m) - 0.114 * sin(2 * F)
    + 0.059 * sin(2 * D - 2 * M) + 0.057 * sin(2 * D - m - M) + 0.053 * sin(2 * D + M) + 0.046 * sin(2 * D - m) - 0.041 * sin(m - M) - 0.035 * sin(D) - 0.03 * sin(m + M);
  const beta = 5.128 * sin(F) + 0.281 * sin(M + F) + 0.278 * sin(M - F) + 0.173 * sin(2 * D - F) + 0.055 * sin(2 * D - M + F) + 0.046 * sin(2 * D - M - F);
  return { lam: vong(lam), beta };
}

/** Độ cao và hướng trên bầu trời. ngang: âm là phía đông, dương là phía tây. */
function tren(d, { lam, beta }, thiSai = 0) {
  const e = 23.439 - 0.0000004 * d;
  const y = sin(lam) * cos(e) * cos(beta) - sin(beta) * sin(e);
  const x = cos(lam) * cos(beta);
  const ra = Math.atan2(y, x) / R;
  const dec = Math.asin(sin(beta) * cos(e) + cos(beta) * sin(e) * sin(lam)) / R;
  const gio = vong(280.46062 + 360.98564737 * d + BEN.kinh - ra);
  const H = gio > 180 ? gio - 360 : gio;
  const cao = Math.asin(sin(BEN.vi) * sin(dec) + cos(BEN.vi) * cos(dec) * cos(H)) / R;
  return { cao: cao - thiSai * cos(cao), ngang: H };
}

export const troiLuc = (ngay, phut) => {
  const d = soNgay(ngay, phut);
  const s = matTroi(d);
  const t = matTrang(d);
  const lia = vong(t.lam - s.lam); // 0 không trăng, 180 trăng tròn
  return {
    troi: tren(d, s),
    trang: tren(d, t, 0.95),
    lia,
    sang: (1 - cos(lia) * cos(t.beta)) / 2, // phần mặt trăng được chiếu sáng, 0 tới 1
  };
};

/** Các lần mọc, lặn trong ngày, theo phút. Không có thì null. */
export function mocLan(ngay, ten = "troi") {
  const cao = (p) => troiLuc(ngay, p)[ten].cao - (ten === "troi" ? -0.833 : -0.567);
  const r = { moc: null, lan: null };
  let truoc = cao(0);
  for (let p = 10; p <= 1440; p += 10) {
    const nay = cao(p);
    if (truoc < 0 !== nay < 0) {
      let [a, b] = [p - 10, p];
      while (b - a > 0.2) {
        const g = (a + b) / 2;
        if (cao(g) < 0 === truoc < 0) a = g;
        else b = g;
      }
      r[truoc < 0 ? "moc" : "lan"] = Math.round(b);
    }
    truoc = nay;
  }
  return r;
}

/* ---------- Âm lịch Việt Nam, múi giờ 7 ---------- */
const jd = (ngay) => Math.round(Date.parse(ngay + "T00:00:00Z") / 86400000) + 2440588;

/** Ngày (số Julius, giờ Việt Nam) có lần sóc thứ k. */
function soc(k) {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const N = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  const j = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * sin(166.56 + 132.87 * T - 0.009173 * T2);
  const c = (0.1734 - 0.000393 * T) * sin(M) + 0.0021 * sin(2 * M) - 0.4068 * sin(N) + 0.0161 * sin(2 * N) - 0.0004 * sin(3 * N) + 0.0104 * sin(2 * F)
    - 0.0051 * sin(M + N) - 0.0074 * sin(M - N) + 0.0004 * sin(2 * F + M) - 0.0004 * sin(2 * F - M) - 0.0006 * sin(2 * F + N) + 0.001 * sin(2 * F - N) + 0.0005 * sin(M + 2 * N);
  const dt = -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Math.floor(j + c - dt + 0.5 + 7 / 24);
}
/** Trung khí lúc 0 giờ ngày đó: 0 là xuân phân, 9 là đông chí. */
const khi = (n) => Math.floor(matTroi(n - 0.5 - 7 / 24 - 2451545).lam / 30);
const soThang = (n) => Math.floor((n - 2415021.076998695) / 29.530588853);

function thang11(nam) {
  const k = soThang(jd(`${nam}-12-31`));
  const n = soc(k);
  return khi(n) >= 9 ? soc(k - 1) : n;
}
function thangNhuan(a11) {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let i = 1;
  let truoc;
  let nay = khi(soc(k + 1));
  do {
    truoc = nay;
    nay = khi(soc(k + ++i));
  } while (nay !== truoc && i < 14);
  return i - 1;
}

export function amLich(ngay) {
  const n = jd(ngay);
  const nam = +ngay.slice(0, 4);
  const k = soThang(n);
  let dau = soc(k + 1);
  if (dau > n) dau = soc(k);
  let a11 = thang11(nam);
  let b11 = a11;
  let namAm;
  if (a11 >= dau) {
    namAm = nam;
    a11 = thang11(nam - 1);
  } else {
    namAm = nam + 1;
    b11 = thang11(nam + 1);
  }
  const lech = Math.floor((dau - a11) / 29);
  let thang = lech + 11;
  let nhuan = false;
  if (b11 - a11 > 365) {
    const l = thangNhuan(a11);
    if (lech >= l) {
      thang = lech + 10;
      nhuan = lech === l;
    }
  }
  if (thang > 12) thang -= 12;
  if (thang >= 11 && lech < 4) namAm--;
  return { ngay: n - dau + 1, thang, nam: namAm, nhuan };
}
const THANG = { 1: "Giêng", 11: "Mười Một", 12: "Chạp" };
export const amChu = (a) => `${a.ngay <= 10 ? "mùng " : ""}${a.ngay} tháng ${THANG[a.thang] ?? a.thang}${a.nhuan ? " nhuận" : ""}`;
