// Nét vẽ cây, nhà, bến của cảnh sông. Mỗi hàm chỉ thêm hình vào một "tấm", màu ghi theo ban ngày,
// canh.js mới pha màu theo giờ. Đơn vị: cảnh cao 600, mép nước gần ở y = NUOC.
export const NUOC = 372;

export function rung(hat) {
  let a = hat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const M = {
  la_toi: [24, 78, 48], la: [44, 118, 56], la_sang: [106, 170, 58], la_non: [172, 208, 78],
  than: [146, 122, 94], than_toi: [92, 72, 55], bun: [116, 84, 58], bun_toi: [82, 58, 42], co: [92, 152, 58],
  mai_la: [188, 146, 86], mai_toi: [136, 98, 55], vach: [214, 182, 128], go: [150, 98, 58], go_toi: [92, 58, 38], trong: [44, 30, 26],
  ton: [196, 82, 52], ton_toi: [142, 52, 38], xi: [214, 208, 192], xi_toi: [158, 152, 140], tuong: [244, 226, 190], tuong2: [236, 176, 128], tuong3: [186, 214, 196],
  do: [214, 48, 32], trang: [250, 246, 234], den: [32, 26, 26], vang: [246, 186, 48], cam: [246, 126, 34], da: [196, 138, 100], non: [236, 218, 168],
  ao1: [58, 92, 130], ao2: [150, 60, 82], dua: [150, 172, 62], xo: [170, 116, 66],
};

/** Một tấm hình: các mảng màu xếp theo thứ tự vẽ, cùng đèn, khói, đom đóm, chữ. */
export class Tam {
  constructor() {
    Object.assign(this, { mang: [], den: [], khoi: [], dom: [], chu: [], lua: [] });
  }
  to(mau) {
    const c = this.mang.at(-1);
    if (c?.mau === mau) return c.duong;
    const duong = new Path2D();
    this.mang.push({ mau, duong });
    return duong;
  }
  hop(mau, x, y, w, h) {
    this.to(mau).rect(x, y, w, h);
  }
  hinh(mau, ...d) {
    const p = this.to(mau);
    p.moveTo(d[0], d[1]);
    for (let i = 2; i < d.length; i += 2) p.lineTo(d[i], d[i + 1]);
    p.closePath();
  }
  tron(mau, x, y, r, ry = r) {
    const p = this.to(mau);
    p.moveTo(x + r, y);
    p.ellipse(x, y, r, ry, 0, 0, 7);
  }
  /** Đoạn thẳng có bề dày, đầu nhỏ dần được. */
  que(mau, x1, y1, x2, y2, w1, w2 = w1) {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1;
    const [nx, ny] = [-(y2 - y1) / l / 2, (x2 - x1) / l / 2];
    this.hinh(mau, x1 + nx * w1, y1 + ny * w1, x2 + nx * w2, y2 + ny * w2, x2 - nx * w2, y2 - ny * w2, x1 - nx * w1, y1 - ny * w1);
  }
}

/** Tàu lá có lá chét hai bên sống lá: dừa thì rủ xuống, dừa nước thì chĩa lên. */
function tau(T, mau, x, y, cx, cy, dx, dy, dai, so, ru) {
  const p = T.to(mau);
  let [px, py] = [x, y];
  for (let i = 1; i <= so; i++) {
    const t = i / so;
    const u = 1 - t;
    const qx = u * u * x + 2 * u * t * cx + t * t * dx;
    const qy = u * u * y + 2 * u * t * cy + t * t * dy;
    const [tx, ty] = [qx - px, qy - py];
    const l = Math.hypot(tx, ty) || 1;
    const [ax, ay] = [tx / l, ty / l];
    // sống lá
    const w = 1.7 * (1 - t * 0.7);
    p.moveTo(px - ay * w, py + ax * w);
    p.lineTo(qx - ay * w, qy + ax * w);
    p.lineTo(qx + ay * w, qy - ax * w);
    p.lineTo(px + ay * w, py - ax * w);
    p.closePath();
    // lá chét: phiến hẹp, nhọn đầu. Hai bên phải cùng chiều vẽ, không thì chỗ chồng nhau bị thủng.
    const L = dai * Math.sin(Math.PI * (0.16 + 0.8 * t)) ** 0.75;
    const rong = Math.min(l * 0.3, 2.6 + dai * 0.03);
    for (const s of [1, -1]) {
      let [vx, vy] = [ax * 0.7 - ay * s * 0.72, ay * 0.7 + ax * s * 0.72 + ru];
      const v = Math.hypot(vx, vy) || 1;
      vx /= v;
      vy /= v;
      const [a, b] = [qx - ax * rong, qy - ay * rong];
      const [c, d] = [qx + ax * rong, qy + ay * rong];
      const [mx, my] = [qx + vx * L * 0.5 + ax * rong * 0.7, qy + vy * L * 0.5 + ay * rong * 0.7];
      p.moveTo(...(s > 0 ? [a, b] : [c, d]));
      if (s > 0) p.lineTo(qx + vx * L, qy + vy * L), p.lineTo(mx, my), p.lineTo(c, d);
      else p.lineTo(mx, my), p.lineTo(qx + vx * L, qy + vy * L), p.lineTo(a, b);
      p.closePath();
    }
    px = qx;
    py = qy;
  }
}

export function dua(T, x, y, cao, nga, r, R) {
  const [ox, oy] = [x + nga, y - cao];
  // thân cong, gốc phình
  const p = T.to(M.than);
  const w = 3 + cao * 0.014;
  p.moveTo(x - w * 1.5, y);
  p.quadraticCurveTo(x + nga * 0.12 - w, y - cao * 0.5, ox - w * 0.55, oy);
  p.lineTo(ox + w * 0.55, oy);
  p.quadraticCurveTo(x + nga * 0.12 + w, y - cao * 0.5, x + w * 1.6, y);
  p.closePath();
  const q = T.to(M.than_toi);
  q.moveTo(x + w * 0.3, y);
  q.quadraticCurveTo(x + nga * 0.12 + w * 0.3, y - cao * 0.5, ox + w * 0.1, oy);
  q.lineTo(ox + w * 0.55, oy);
  q.quadraticCurveTo(x + nga * 0.12 + w, y - cao * 0.5, x + w * 1.6, y);
  q.closePath();
  const goc = [-168, -146, -118, -92, -64, -36, -12, 14, 166];
  const ve = (mau, ds, k) => {
    for (const g of ds) {
      const a = ((g + (R() - 0.5) * 16) * Math.PI) / 180;
      const l = r * k * (0.86 + R() * 0.28);
      const [cx, cy] = [Math.cos(a), Math.sin(a)];
      tau(T, mau, ox, oy, ox + cx * l * 0.62, oy + cy * l * 0.62 - l * 0.22, ox + cx * l, oy + cy * l * 0.72 + l * (0.16 + 0.3 * Math.abs(cx)), l * 0.27, 18, 0.62);
    }
  };
  ve(M.la_toi, goc, 1);
  for (let i = 0; i < 5; i++) T.tron(M.dua, ox + (R() - 0.5) * r * 0.22, oy + 3 + R() * r * 0.1, r * 0.055);
  ve(M.la, [-160, -128, -78, -44, -20], 0.94);
  ve(M.la_sang, [-140, -104, -56], 0.78);
}

export function duaNuoc(T, x, y, cao, R, mau = [M.la_toi, M.la, M.la_sang]) {
  const lop = [[-156, -132, -112, -72, -50, -26], [-140, -100, -84, -38], [-120, -66]];
  lop.forEach((ds, i) => {
    for (const g of ds) {
      const a = ((g + (R() - 0.5) * 12) * Math.PI) / 180;
      const l = cao * (0.82 + R() * 0.34) * (1 - i * 0.1);
      const [cx, cy] = [Math.cos(a), Math.sin(a)];
      const gx = x + (R() - 0.5) * cao * 0.16;
      tau(T, mau[i], gx, y, gx + cx * l * 0.34, y + cy * l * 0.72, gx + cx * l * 0.94, y + cy * l * 0.92, l * 0.21, 20, -0.12);
    }
  });
}

export function bui(T, x, y, r, R, mau = [M.la_toi, M.la, M.la_sang]) {
  mau.forEach((m, k) => {
    for (let i = 0; i < 6 - k; i++) T.tron(m, x + (R() - 0.5) * r * (2.3 - k * 0.5), y - r * (0.3 + k * 0.24 + R() * 0.4), r * (0.5 - k * 0.13) * (0.75 + R() * 0.5));
  });
}

export function chuoi(T, x, y, cao, R) {
  T.que(M.la, x, y, x + 3, y - cao * 0.55, cao * 0.09, cao * 0.06);
  for (const [i, g] of [-150, -118, -88, -58, -28].entries()) {
    const a = ((g + (R() - 0.5) * 14) * Math.PI) / 180;
    const l = cao * 0.62;
    const [ox, oy] = [x + 3, y - cao * 0.52];
    const [dx, dy] = [ox + Math.cos(a) * l, oy + Math.sin(a) * l * 0.8 + Math.abs(Math.cos(a)) * l * 0.42];
    const [mx, my] = [ox + Math.cos(a) * l * 0.6, oy + Math.sin(a) * l * 0.95];
    const p = T.to(i % 2 ? M.la_sang : M.la);
    p.moveTo(ox, oy);
    p.quadraticCurveTo(mx - l * 0.13, my - l * 0.1, dx, dy);
    p.quadraticCurveTo(mx + l * 0.12, my + l * 0.16, ox, oy);
  }
}

/** Cây bần: tán rộng, nhánh xòe, rễ thở chĩa lên quanh gốc. Đom đóm đậu trên tán. */
export function ban(T, x, y, cao, R, cay) {
  for (let i = 0; i < 16; i++) {
    const gx = x + (R() - 0.5) * cao * 1.15;
    T.que(M.bun_toi, gx, y + 5, gx + (R() - 0.5) * 3, y - 7 - R() * 11, 3.2, 0.8);
  }
  T.que(M.than_toi, x, y + 4, x + 4, y - cao * 0.46, cao * 0.1, cao * 0.055);
  for (const [dx, dy] of [[-0.36, 0.62], [-0.16, 0.76], [0.14, 0.8], [0.38, 0.64]]) T.que(M.than_toi, x + 3, y - cao * 0.4, x + dx * cao, y - dy * cao, cao * 0.045, cao * 0.014);
  const tan = [];
  for (let i = 0; i < 17; i++) {
    const a = R() * Math.PI * 2;
    const k = Math.sqrt(R());
    tan.push([x + Math.cos(a) * k * cao * 0.54, y - cao * 0.72 + Math.sin(a) * k * cao * 0.26, cao * (0.13 + R() * 0.07)]);
  }
  for (const [a, b, r] of tan) T.tron(M.la_toi, a, b, r, r * 0.82);
  for (const [a, b, r] of tan) T.tron(M.la, a - r * 0.16, b - r * 0.26, r * 0.72, r * 0.54);
  for (const [a, b, r] of tan.slice(0, 11)) T.tron(M.la_sang, a - r * 0.3, b - r * 0.46, r * 0.34, r * 0.22);
  for (let i = 0; i < 74; i++) {
    const [a, b, r] = tan[Math.floor(R() * tan.length)];
    T.dom.push({ x: a + (R() - 0.5) * r * 2, y: b + (R() - 0.5) * r * 1.7, cay, le: R(), to: 0.6 + R() * 0.8 });
  }
}

/** Dải bờ bùn có cỏ, mép gồ ghề, từ x1 tới x2. */
export function bo(T, x1, x2, R, y = NUOC) {
  const dinh = [];
  for (let x = x1; x < x2; x += 46) dinh.push(x, y - 9 - R() * 8);
  T.hinh(M.bun, x1 - 26, y + 3, ...dinh, x2, y - 8, x2 + 26, y + 3);
  T.hinh(M.bun_toi, x1 - 26, y + 3, x1, y - 3, x2, y - 3, x2 + 26, y + 3);
  for (let i = 0; i < dinh.length; i += 2) T.tron(M.co, dinh[i], dinh[i + 1] + 1, 30, 5.5);
}

export function nguoi(T, x, y, ao, { non = true, cao = 1, dung = false, phao = false } = {}) {
  const k = cao;
  if (dung) {
    T.que(M.den, x - 2 * k, y, x - 2 * k, y - 17 * k, 4 * k);
    T.que(M.den, x + 3 * k, y, x + 2 * k, y - 17 * k, 4 * k);
    y -= 14 * k;
  }
  const p = T.to(ao);
  p.moveTo(x - 6 * k, y);
  p.quadraticCurveTo(x - 7 * k, y - 18 * k, x, y - 19 * k);
  p.quadraticCurveTo(x + 7 * k, y - 18 * k, x + 6 * k, y);
  p.closePath();
  if (phao) {
    T.hinh(M.cam, x - 6 * k, y - 3 * k, x - 5.5 * k, y - 16 * k, x - 1 * k, y - 18 * k, x - 1 * k, y - 3 * k);
    T.hinh(M.cam, x + 6 * k, y - 3 * k, x + 5.5 * k, y - 16 * k, x + 1 * k, y - 18 * k, x + 1 * k, y - 3 * k);
  }
  T.tron(M.da, x, y - 23 * k, 4.6 * k, 5.4 * k);
  if (non) T.hinh(M.non, x - 11 * k, y - 23.5 * k, x, y - 34 * k, x + 11 * k, y - 23.5 * k);
  else {
    const h = T.to(M.den);
    h.moveTo(x - 5 * k, y - 23 * k);
    h.arc(x, y - 24 * k, 5.2 * k, Math.PI, 0);
    h.closePath();
  }
}

function mai(T, x, y, w, h, thut) {
  T.hinh(M.mai_la, x, y, x + thut, y - h, x + w - thut, y - h, x + w, y);
  for (let i = 1; i < 13; i++) {
    const t = i / 13;
    T.que(M.mai_toi, x + thut + (w - 2 * thut) * t, y - h, x + w * t, y - 1, 1, 2.2);
  }
  const p = T.to(M.mai_toi);
  p.moveTo(x - 3, y - 2);
  const n = Math.round(w / 11);
  for (let i = 0; i < n; i++) p.lineTo(x + ((i + 0.5) * w) / n, y + 7 + (i % 3) * 2), p.lineTo(x + ((i + 1) * w) / n, y + 1);
  p.lineTo(x + w + 3, y - 2);
  p.closePath();
  T.que(M.mai_toi, x + thut - 5, y - h, x + w - thut + 5, y - h, 6);
}

const den = (T, x, y, r) => T.den.push({ x, y, r });

/* ---------- Sáu nơi ghé. x là chỗ ghe đậu, nhà cửa nằm lệch về bên phải ghe. ---------- */
export const NOI = {
  ben(T, x, R) {
    // dãy phố sau công viên
    let px = x - 330;
    for (const [w, h, m, tang] of [[96, 128, M.tuong, 3], [74, 96, M.tuong2, 2], [112, 150, M.tuong3, 4], [86, 108, M.tuong, 3], [100, 134, M.tuong2, 3], [78, 92, M.tuong3, 2]]) {
      T.hop(m, px, NUOC - 34 - h, w, h + 10);
      T.hop(M.xi_toi, px - 3, NUOC - 38 - h, w + 6, 6);
      for (let t = 0; t < tang; t++)
        for (let c = 0; c < Math.floor(w / 26); c++) {
          const [cx, cy] = [px + 11 + c * 26, NUOC - 26 - h + t * 34];
          T.hop(M.trong, cx, cy, 13, 17);
          if (R() < 0.45) T.den.push({ x: cx + 6.5, y: cy + 8.5, r: 15, o: [cx, cy, 13, 17] });
        }
      px += w + 14 + R() * 22;
    }
    for (const dx of [-290, -120, 130, 330]) bui(T, x + dx, NUOC - 30, 40, R);
    dua(T, x - 210, NUOC - 24, 128, -14, 62, R);
    dua(T, x + 285, NUOC - 24, 142, 18, 64, R);
    // kè đá và bậc xuống
    T.hop(M.xi, x - 400, NUOC - 30, 830, 9);
    T.hop(M.xi_toi, x - 392, NUOC - 21, 814, 26);
    for (let i = 0; i < 27; i++) T.hop(M.xi, x - 384 + i * 30, NUOC - 14, 1.6, 17);
    for (let i = 0; i < 5; i++) T.hop(i % 2 ? M.xi : M.xi_toi, x + 128 + i * 11, NUOC - 30 + i * 7, 74 - i * 6, 8);
    for (let i = 0; i < 25; i++) if (i < 16 || i > 18) T.que(M.trang, x - 392 + i * 33, NUOC - 30, x - 392 + i * 33, NUOC - 50, 2.4);
    T.que(M.trang, x - 392, NUOC - 49, x + 113, NUOC - 49, 2.4);
    T.que(M.trang, x + 235, NUOC - 49, x + 400, NUOC - 49, 2.4);
    for (const dx of [-250, -40, 246]) {
      T.que(M.den, x + dx, NUOC - 30, x + dx, NUOC - 118, 3.6, 2.4);
      T.que(M.den, x + dx, NUOC - 117, x + dx + 18, NUOC - 119, 2.4);
      T.tron(M.trang, x + dx + 19, NUOC - 115, 5, 4);
      den(T, x + dx + 19, NUOC - 114, 58);
    }
    // bảng tên bến
    T.que(M.den, x + 30, NUOC - 30, x + 30, NUOC - 62, 3);
    T.que(M.den, x + 104, NUOC - 30, x + 104, NUOC - 62, 3);
    T.hop(M.do, x + 14, NUOC - 86, 106, 27);
    T.chu.push({ s: "BẾN AN HỘI", x: x + 67, y: NUOC - 67.5, to: 15.5, mau: M.trang });
    // quán cháo cạnh bến
    T.que(M.go_toi, x + 328, NUOC - 30, x + 328, NUOC - 84, 2.6);
    T.hinh(M.do, x + 290, NUOC - 78, x + 328, NUOC - 100, x + 366, NUOC - 78);
    T.hinh(M.trang, x + 315, NUOC - 78, x + 328, NUOC - 100, x + 341, NUOC - 78);
    T.hop(M.go, x + 306, NUOC - 50, 46, 20);
    den(T, x + 328, NUOC - 66, 40);
    nguoi(T, x + 366, NUOC - 30, M.ao1, { non: false, cao: 0.95, dung: true });
    nguoi(T, x + 166, NUOC - 28, M.ao2, { cao: 0.95, dung: true });
  },

  vam() {},

  hu_tieu(T, x, R) {
    for (let i = 0; i < 8; i++) (i % 3 ? duaNuoc : (t, a, b, c, r) => dua(t, a, b, c * 1.5, 10, 62, r))(T, x - 380 + i * 118 + R() * 30, NUOC - 4, 92 + R() * 36, R);
  },

  lo_keo(T, x, R) {
    dua(T, x - 60, NUOC - 8, 172, -26, 74, R);
    dua(T, x + 345, NUOC - 8, 188, 30, 78, R);
    chuoi(T, x + 392, NUOC - 8, 96, R);
    bui(T, x + 200, NUOC - 60, 90, R);
    // nhà lò: cột cây, mái tôn
    T.hop(M.trong, x + 76, NUOC - 92, 232, 84);
    T.hop(M.vach, x + 232, NUOC - 92, 76, 84);
    T.hop(M.go_toi, x + 250, NUOC - 70, 32, 62);
    for (const dx of [76, 150, 230, 306]) T.que(M.go, x + dx, NUOC - 6, x + dx, NUOC - 96, 6);
    T.hinh(M.ton, x + 54, NUOC - 90, x + 92, NUOC - 138, x + 292, NUOC - 138, x + 334, NUOC - 90);
    for (let i = 1; i < 15; i++) T.que(M.ton_toi, x + 92 + (200 * i) / 15, NUOC - 138, x + 54 + (280 * i) / 15, NUOC - 91, 1, 1.8);
    T.hop(M.ton_toi, x + 54, NUOC - 92, 280, 5);
    T.hop(M.vang, x + 98, NUOC - 86, 112, 24);
    T.chu.push({ s: "KẸO DỪA", x: x + 154, y: NUOC - 69, to: 16, mau: M.do });
    // bếp gạch, chảo gang, người khuấy
    T.hop(M.ton_toi, x + 108, NUOC - 30, 62, 23);
    T.hop(M.den, x + 126, NUOC - 24, 26, 17);
    T.lua.push({ x: x + 139, y: NUOC - 9 });
    T.hinh(M.den, x + 100, NUOC - 34, x + 178, NUOC - 34, x + 160, NUOC - 24, x + 118, NUOC - 24);
    T.tron(M.trang, x + 139, NUOC - 34, 34, 3.6);
    nguoi(T, x + 190, NUOC - 8, M.ao2, { cao: 1.08, dung: true });
    T.que(M.go, x + 186, NUOC - 40, x + 142, NUOC - 34, 2.4);
    T.khoi.push({ x: x + 139, y: NUOC - 40 });
    den(T, x + 222, NUOC - 74, 54);
    // đống vỏ dừa khô
    for (let i = 0; i < 26; i++) T.tron(i % 3 ? M.xo : M.than_toi, x - 18 + (R() - 0.5) * 84 * (1 - (i % 5) / 7), NUOC - 10 - (i % 5) * 8, 8, 6.4);
    // cầu ván ra ghe
    T.hop(M.go, x + 60, NUOC - 9, 262, 6);
    for (let i = 0; i < 9; i++) T.que(M.go_toi, x + 70 + i * 30, NUOC - 6, x + 70 + i * 30, NUOC + 16, 4);
  },

  rach(T, x, R, dai) {
    for (let dx = -260; dx < dai + 330; dx += 58) duaNuoc(T, x + dx + R() * 20, NUOC - 2, 168 + R() * 74, R);
  },

  nha_vuon(T, x, R) {
    dua(T, x - 172, NUOC - 8, 178, -18, 76, R);
    dua(T, x - 40, NUOC - 8, 196, 22, 80, R);
    dua(T, x + 402, NUOC - 8, 166, 26, 72, R);
    chuoi(T, x + 352, NUOC - 8, 104, R);
    chuoi(T, x + 380, NUOC - 8, 84, R);
    bui(T, x + 210, NUOC - 50, 110, R);
    // võng giữa hai cây dừa
    const v = T.to(M.do);
    v.moveTo(x - 168, NUOC - 62);
    v.quadraticCurveTo(x - 104, NUOC - 14, x - 36, NUOC - 62);
    v.quadraticCurveTo(x - 104, NUOC - 30, x - 168, NUOC - 62);
    v.closePath();
    // nhà ba gian mái lá
    T.hop(M.vach, x + 82, NUOC - 88, 236, 72);
    for (const dx of [104, 176, 250]) {
      T.hop(M.go_toi, x + dx, NUOC - 76, 42, 56);
      T.hop(M.trong, x + dx + 4, NUOC - 72, 34, 52);
      T.den.push({ x: x + dx + 21, y: NUOC - 46, r: 44, o: [x + dx + 4, NUOC - 72, 34, 52] });
    }
    T.hop(M.go, x + 60, NUOC - 18, 280, 10);
    for (const dx of [66, 98, 168, 240, 306, 334]) T.que(M.go, x + dx, NUOC - 16, x + dx, NUOC - 92, 5);
    mai(T, x + 40, NUOC - 88, 320, 64, 52);
    den(T, x + 134, NUOC - 78, 46);
    den(T, x + 280, NUOC - 78, 46);
    nguoi(T, x + 158, NUOC - 16, M.ao1, { non: false, cao: 0.95 });
    nguoi(T, x + 230, NUOC - 16, M.ao2, { non: false, cao: 0.95 });
    T.hop(M.go_toi, x + 172, NUOC - 28, 46, 5);
    T.que(M.go_toi, x + 180, NUOC - 24, x + 180, NUOC - 14, 3);
    T.que(M.go_toi, x + 210, NUOC - 24, x + 210, NUOC - 14, 3);
    T.khoi.push({ x: x + 330, y: NUOC - 120 });
    // cầu ván xuống nước
    T.hop(M.go, x + 18, NUOC - 8, 110, 5);
    for (let i = 0; i < 4; i++) T.que(M.go_toi, x + 26 + i * 30, NUOC - 6, x + 26 + i * 30, NUOC + 14, 4);
    for (let i = 0; i < 9; i++) T.tron(i % 2 ? M.la_non : M.la_sang, x - 126 + i * 13, NUOC - 13, 8, 6);
  },

  duong_lang(T, x, R) {
    for (const [dx, h, n] of [[-250, 190, -20], [-150, 168, 16], [30, 206, -24], [300, 182, 22], [410, 198, -12]]) dua(T, x + dx, NUOC - 14, h, n, 78, R);
    for (const dx of [-200, -40, 380]) chuoi(T, x + dx, NUOC - 14, 92, R);
    bui(T, x + 120, NUOC - 34, 60, R);
    // đường nhỏ và cầu cong qua mương
    T.hop(M.xi, x - 330, NUOC - 20, 380, 8);
    T.hop(M.xi, x + 250, NUOC - 20, 260, 8);
    const c = T.to(M.xi);
    c.moveTo(x + 40, NUOC - 20);
    c.quadraticCurveTo(x + 150, NUOC - 74, x + 262, NUOC - 20);
    c.lineTo(x + 262, NUOC - 10);
    c.quadraticCurveTo(x + 150, NUOC - 60, x + 40, NUOC - 10);
    c.closePath();
    for (const dx of [96, 204]) T.que(M.xi_toi, x + dx, NUOC - 34, x + dx, NUOC + 6, 7);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      T.que(M.trang, x + 40 + 222 * t, NUOC - 20 - 108 * t * (1 - t), x + 40 + 222 * t, NUOC - 40 - 108 * t * (1 - t), 2);
    }
    const xeDap = (dx, dy, ao) => {
      const [a, b] = [x + dx, NUOC - 20 + dy];
      for (const w of [-13, 13]) {
        const p = T.to(M.den);
        p.moveTo(a + w + 8.5, b - 8.5);
        p.arc(a + w, b - 8.5, 8.5, 0, 7);
        p.moveTo(a + w + 6.6, b - 8.5);
        p.arc(a + w, b - 8.5, 6.6, 0, 7, true);
      }
      T.que(M.do, a - 13, b - 8, a - 2, b - 22, 2.2);
      T.que(M.do, a - 2, b - 22, a + 10, b - 22, 2.2);
      T.que(M.do, a + 13, b - 8, a + 9, b - 28, 2.2);
      T.que(M.den, a - 2, b - 21, a + 2, b - 7, 3.6);
      nguoi(T, a - 1, b - 22, ao, { cao: 0.95 });
    };
    xeDap(-214, 0, M.ao2);
    xeDap(-128, 0, M.ao1);
    xeDap(152, -27, M.cam);
  },

  ban(T, x, R, dai) {
    let i = 0;
    for (let dx = -330; dx < dai + 420; dx += 172) ban(T, x + dx + R() * 40, NUOC - 2, 190 + R() * 62, R, i++);
    for (let dx = -300; dx < dai + 420; dx += 200) duaNuoc(T, x + dx + 74, NUOC, 56 + R() * 26, R);
  },
};

/** Hàng dừa, bụi cây trên bờ xa: chỉ còn bóng dáng, ít nét. */
export function bongDua(T, x, y, cao, R, m1 = M.la_toi, m2 = M.la) {
  const [ox, oy] = [x + (R() - 0.5) * cao * 0.3, y - cao];
  T.que(M.than_toi, x, y, ox, oy, 3.4, 2);
  for (const [k, m] of [[1, m1], [0.72, m2]])
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * (0.04 + (0.92 * i) / 7) + (R() - 0.5) * 0.2;
      const l = cao * 0.42 * k * (0.85 + R() * 0.3);
      const [dx, dy] = [ox + Math.cos(a) * l, oy + Math.sin(a) * l * 0.55 + Math.abs(Math.cos(a)) * l * 0.42];
      const p = T.to(m);
      p.moveTo(ox, oy - 1);
      p.quadraticCurveTo(ox + Math.cos(a) * l * 0.55, oy + Math.sin(a) * l * 0.8 - l * 0.12, dx, dy);
      p.quadraticCurveTo(ox + Math.cos(a) * l * 0.46, oy + Math.sin(a) * l * 0.4 + l * 0.1, ox, oy + 2);
    }
}
