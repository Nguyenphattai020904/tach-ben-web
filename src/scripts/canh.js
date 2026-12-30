// Cảnh sông vẽ bằng canvas: trời, nước, bờ, chiếc ghe. Màu pha theo độ cao mặt trời và mặt trăng thật của ngày đó.
import { bo, bongDua, bui, dua, duaNuoc, M, NOI, nguoi, NUOC, rung, Tam } from "./canh-ve.js";
import { troiLuc } from "../troi.mjs";

const CHAN = 340; // chân trời
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const em = (a, b, x) => ((x = kep((x - a) / (b - a))), x * x * (3 - 2 * x));
const pha = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgb(${c.map((v) => Math.round(kep(v, 0, 255))).join(" ")} / ${a})`;

// độ cao mặt trời, đỉnh trời, lưng trời, chân trời, màu nắng phủ lên mọi vật
const CHIEU = [
  [-16, [8, 19, 26], [12, 34, 39], [27, 60, 58], [0.13, 0.2, 0.21]],
  [-9, [21, 30, 56], [58, 48, 84], [142, 80, 92], [0.24, 0.24, 0.33]],
  [-4, [50, 60, 104], [152, 86, 110], [244, 128, 84], [0.42, 0.35, 0.42]],
  [0, [90, 106, 150], [228, 138, 106], [255, 182, 92], [0.72, 0.51, 0.45]],
  [6, [116, 164, 188], [246, 196, 138], [255, 224, 146], [1, 0.8, 0.6]],
  [16, [96, 176, 208], [170, 216, 216], [244, 238, 204], [1.02, 0.95, 0.82]],
  [40, [66, 160, 214], [142, 208, 228], [222, 242, 234], [1, 1, 1]],
];
const SANG = [
  CHIEU[0],
  [-9, [26, 36, 66], [74, 66, 108], [168, 112, 128], [0.25, 0.26, 0.36]],
  [-4, [62, 78, 122], [168, 122, 152], [250, 164, 140], [0.44, 0.4, 0.48]],
  [0, [108, 134, 172], [236, 172, 168], [255, 208, 158], [0.74, 0.6, 0.56]],
  [6, [132, 182, 202], [248, 214, 184], [255, 238, 196], [1, 0.88, 0.74]],
  CHIEU[5],
  CHIEU[6],
];
function mauTroi(cao, sang) {
  const b = sang ? SANG : CHIEU;
  if (cao <= b[0][0]) return b[0].slice(1);
  if (cao >= b.at(-1)[0]) return b.at(-1).slice(1);
  const i = b.findIndex((d) => d[0] >= cao);
  const t = (cao - b[i - 1][0]) / (b[i][0] - b[i - 1][0]);
  return [1, 2, 3, 4].map((k) => pha(b[i - 1][k], b[i][k], t));
}

/** Quầng sáng vẽ sẵn, dùng lại cho đèn, đom đóm. */
function quang(mau) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, css(mau, 0.95));
  r.addColorStop(0.16, css(mau, 0.5));
  r.addColorStop(0.5, css(mau, 0.12));
  r.addColorStop(1, css(mau, 0));
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return c;
}

const KHUC = 640; // bờ sông cắt thành khúc, khúc nào thấy mới dựng hình
/** Một khúc cảnh: `ve` chỉ chạy lần đầu khúc đó hiện ra. */
const khuc = (x, rong, hat, ve) => {
  let T;
  return { x, rong, hat, get T() {
    if (!T) ve((T = new Tam()), rung(hat));
    return T;
  } };
};

export class Canh {
  constructor(khung) {
    this.khung = khung;
    this.g = khung.getContext("2d");
    this.nen = document.createElement("canvas"); // trời và bờ, chỉ vẽ lại khi giờ đổi
    this.n = this.nen.getContext("2d");
    this.den = quang([255, 196, 104]);
    this.dom = quang([214, 255, 110]);
    const R = rung(7);
    this.sao = Array.from({ length: 170 }, () => [R(), R() ** 1.4 * 0.78, 0.5 + R() * 1.1, R() * 7]);
    this.may = Array.from({ length: 11 }, () => ({ x: R(), y: 46 + R() * 190, w: 90 + R() * 190, h: 7 + R() * 13, s: R() }));
    this.khoa = "";
  }

  /** Dựng bờ sông theo các trạm của một chuyến. */
  datChuyen(tram) {
    let x = 0;
    this.moc = tram.map((t, i) => {
      if (i) {
        const truoc = tram[i - 1];
        x += (truoc.dai ?? 0) + kep((t.tu - truoc.toi) * 30, 1000, 1350);
      }
      return { ...t, x, dai: t.canh === "rach" ? 1300 : (t.dai ?? 0) };
    });
    // rạch dài hơn số ghi ở tour.mjs để ghe lớn khuất hẳn khi khách qua xuồng
    let them = 0;
    this.moc.forEach((m, i) => {
      m.x += them;
      them += m.dai - (tram[i].dai ?? 0);
    });
    const cuoi = this.moc.at(-1).x + 1500;
    const goc = tram.length * 97;
    const vung = this.moc.filter((m) => m.canh !== "vam").map((m) => [m.x - 430, m.x + m.dai + 460]);
    const vam = this.moc.filter((m) => m.canh === "vam");
    const trong = (ds, a) => ds.some(([p, q]) => a > p && a < q);
    const chia = (tu, toi, hat, ve) => Array.from({ length: Math.ceil((toi - tu) / KHUC) }, (_, i) => khuc(tu + i * KHUC, KHUC, goc + hat + i, (T, R) => ve(T, R, tu + i * KHUC)));

    // bờ gần
    const hoVam = vam.map((m) => [m.x - 330, m.x + m.dai + 460]);
    this.gan = chia(-1500, cuoi, 1000, (T, R, x) => {
      for (let a = x; a < x + KHUC; a += 80) if (!trong(hoVam, a + 40)) bo(T, a, a + 80, R);
      for (let a = x; a < x + KHUC; a += 64 + R() * 46) {
        if (trong(hoVam, a) || trong(vung, a)) continue;
        const c = R();
        if (c < 0.36) dua(T, a, NUOC - 8, 128 + R() * 80, (R() - 0.5) * 60, 66 + R() * 16, R);
        else if (c < 0.8) duaNuoc(T, a, NUOC - 2, 74 + R() * 62, R);
        else bui(T, a, NUOC - 6, 30 + R() * 22, R);
      }
    });
    this.noi = this.moc.map((m, i) => Object.assign(khuc(m.x - 420, m.dai + 940, goc + i, (T, R) => NOI[m.canh](T, m.x, R, m.dai)), { m }));
    // lưng chừng và xa: trôi chậm hơn nên chỗ trống ở vàm phải tính theo tốc độ của lớp đó
    const hoLung = vam.map((m) => [m.x * 0.55 - 820, (m.x + m.dai) * 0.55 + 820]);
    this.lung = chia(-1500, cuoi * 0.55 + 1500, 2000, (T, R, x) => {
      for (let a = x; a < x + KHUC; a += 44) {
        if (trong(hoLung, a)) continue;
        T.hop(M.bun_toi, a - 4, 351, 54, 9);
        bui(T, a, 355, 30 + R() * 22, R, [M.la_toi, M.la]);
        if (R() < 0.42) bongDua(T, a + R() * 20, 351, 88 + R() * 58, R);
      }
    });
    this.xa = chia(-1500, cuoi * 0.25 + 1500, 3000, (T, R, x) => {
      for (let a = x; a < x + KHUC; a += 30) {
        T.tron(M.la, a, CHAN - 5, 26 + R() * 14, 13 + R() * 11);
        T.hop(M.la, a - 2, CHAN - 6, 34, 10);
        if (R() < 0.3) bongDua(T, a, CHAN - 5, 40 + R() * 26, R, M.la, M.la);
      }
    });
    // cầu bắc qua sông ở vàm: cầu dầm, nhịp giữa cao hơn
    for (const m of vam) {
      const giua = (m.x + m.dai / 2) * 0.25;
      const cao = (d) => 4 + 50 * Math.max(0, 1 - (d / 640) ** 2);
      this.xa.push(khuc(giua - 640, 1280, 0, (T) => {
        for (let d = -640; d < 640; d += 20) T.hinh(M.xi, giua + d, CHAN - cao(d) - 6, giua + d + 21, CHAN - cao(d + 21) - 6, giua + d + 21, CHAN - cao(d + 21), giua + d, CHAN - cao(d));
        for (let d = -520; d <= 520; d += 104) {
          const h = cao(d);
          T.hinh(M.xi_toi, giua + d - 24, CHAN - h, giua + d + 24, CHAN - h, giua + d + 5, CHAN - h + 9, giua + d - 5, CHAN - h + 9);
          T.hop(M.xi_toi, giua + d - 4, CHAN - h + 4, 8, h);
          for (const e of [0, 52]) T.den.push({ x: giua + d + e, y: CHAN - cao(d + e) - 13, r: 9 });
        }
      }));
    }
    // dừa nước sát mắt người xem, chừa chỗ ghe đậu
    this.truoc = [];
    const R = rung(goc);
    for (let a = -1500; a < cuoi * 1.45 + 900; a += 230 + R() * 420) {
      const gan = this.moc.find((m) => Math.abs(a - (m.x + kep(a / 1.45 - m.x, 0, m.dai)) * 1.45) < 400);
      const rach = gan?.canh === "rach";
      if (gan && !rach) continue;
      this.truoc.push(khuc(a - 260, 520, goc + Math.round(a), (T, r) => duaNuoc(T, a, 640, rach ? 150 + r() * 50 : 170 + r() * 80, r, [M.la_toi, M.la_toi, M.la])));
    }
    // trong rạch, lá chụm lại trên đầu
    for (const m of this.moc.filter((v) => v.canh === "rach"))
      for (let a = (m.x + 60) * 1.45; a < (m.x + m.dai - 60) * 1.45; a += 210 + R() * 150)
        this.truoc.push(khuc(a - 260, 520, goc + Math.round(a), (T, r) => duaNuoc(T, a, -34, -(120 + r() * 90), r, [M.la_toi, M.la_toi, M.la])));
    this.khoa = "";
  }

  /** Cùng chuyến, khác ngày: chỉ giờ xê dịch, bờ sông để nguyên. */
  doiGio(tram) {
    tram.forEach((t, i) => Object.assign(this.moc[i], { tu: t.tu, toi: t.toi }));
    this.khoa = "";
  }

  /** Lúc đó ghe ở đâu, đang ghé trạm nào. */
  luc(phut) {
    const ds = this.moc;
    if (phut <= ds[0].tu) return { x: 0, tram: 0, p: 0 };
    for (let i = 0; i < ds.length; i++) {
      const m = ds[i];
      if (phut <= m.toi) return { x: m.x + m.dai * ((phut - m.tu) / (m.toi - m.tu || 1)), tram: i, p: (phut - m.tu) / (m.toi - m.tu || 1) };
      const s = ds[i + 1];
      if (s && phut < s.tu) {
        const t = em(m.toi, s.tu, phut);
        return { x: m.x + m.dai + (s.x - m.x - m.dai) * t, tram: i, p: 1, dang_di: true, toi: i + 1 };
      }
    }
    return { x: ds.at(-1).x, tram: ds.length - 1, p: 1 };
  }

  /** Quãng tay phải kéo từ đầu chuyến. Lúc ghe đậu yên thì giờ vẫn trôi, nên cũng tính thành quãng kéo. */
  quang(phut) {
    return this.luc(phut).x + this.moc.reduce((s, m) => s + (m.dai ? 0 : kep(phut - m.tu, 0, m.toi - m.tu) * 5), 0);
  }
  phutTai(x) {
    let [a, b] = [this.moc[0].tu, this.moc.at(-1).tu];
    while (b - a > 0.05) {
      const g = (a + b) / 2;
      if (this.quang(g) < x) a = g;
      else b = g;
    }
    return (a + b) / 2;
  }

  do() {
    const { clientWidth: w, clientHeight: h } = this.khung;
    const d = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.5);
    const [W, H] = [Math.round(w * d), Math.round(h * d)];
    if (this.khung.width !== W || this.khung.height !== H) {
      this.khung.width = this.nen.width = W;
      this.khung.height = this.nen.height = H;
      this.khoa = "";
    }
    this.k = H / 600;
    this.W = W / this.k;
    return W > 0 && H > 0;
  }

  /** phut: giờ trong chuyến, giay: đồng hồ cho sóng và đom đóm, muc: off, some, full. */
  ve({ ngay, phut, giay = 0, muc = "some" }) {
    if (!this.do()) return;
    const { g, k, W } = this;
    const o = this.luc(phut);
    const c = o.x - W / 2;
    const khoa = `${ngay}|${phut.toFixed(2)}|${W}|${k}`;
    if (khoa !== this.khoa) {
      this.khoa = khoa;
      this.phaMau(ngay, phut);
      this.veNen(c);
    }
    const s = muc === "off" ? 0 : giay;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(this.nen, 0, 0);
    g.setTransform(k, 0, 0, k, 0, 0);
    this.veNuoc(c, s, muc);
    this.veDen(c, s);
    this.veTrenNuoc(c, o, s, muc);
    this.vedom(c, s, muc);
    for (const t of this.truoc) {
      const x = t.x - c * 1.45 - W * 0.225;
      if (x < W && x + t.rong > 0) this.veTam(g, t.T, t.x - x, 0, 0.62);
    }
  }

  phaMau(ngay, phut) {
    const t = troiLuc(ngay, phut);
    const [dinh, giua, chan, nang] = mauTroi(t.troi.cao, t.troi.ngang < 0);
    this.t = t;
    this.toi = 1 - em(-13, -2, t.troi.cao); // 1 là đêm hẳn
    this.trangSoi = t.trang.cao > 0 ? t.sang ** 1.5 * em(0, 25, t.trang.cao) : 0;
    const dem = this.toi * this.trangSoi;
    this.mau = {
      dinh: pha(dinh, [30, 54, 70], dem * 0.7),
      giua: pha(giua, [44, 78, 90], dem * 0.7),
      chan: pha(chan, [76, 116, 118], dem * 0.6),
      nang: pha(nang, [0.33, 0.42, 0.45], dem * 0.85),
    };
    this.nho = new Map();
  }

  /** Màu một vật dưới ánh sáng lúc này. mo: lẫn vào màu chân trời bao nhiêu vì ở xa. */
  soi(c, mo = 0) {
    const khoa = c.join() + mo;
    let r = this.nho.get(khoa);
    if (!r) this.nho.set(khoa, (r = css(pha(c.map((v, i) => v * this.mau.nang[i]), this.mau.chan, mo))));
    return r;
  }

  viTri(v) {
    return [this.W * (0.5 + kep(v.ngang / 90, -1.2, 1.2) * 0.29), v.cao > 0 ? CHAN - 305 * (1 - Math.exp(-v.cao / 36)) : CHAN - v.cao * 8.5];
  }

  veTam(g, T, lech, mo, toi = 1) {
    g.save();
    g.translate(-lech, 0);
    for (const m of T.mang) {
      g.fillStyle = this.soi(toi === 1 ? m.mau : m.mau.map((v) => v * toi), mo);
      g.fill(m.duong);
    }
    g.textAlign = "center";
    for (const t of T.chu) {
      g.font = `700 ${t.to}px Rowdies, sans-serif`;
      g.fillStyle = this.soi(t.mau, mo);
      g.fillText(t.s, t.x, t.y);
    }
    g.restore();
  }

  veNen(c) {
    const { n: g, k, W, mau, t } = this;
    g.setTransform(k, 0, 0, k, 0, 0);
    const troi = g.createLinearGradient(0, 0, 0, CHAN);
    troi.addColorStop(0, css(mau.dinh));
    troi.addColorStop(0.58, css(mau.giua));
    troi.addColorStop(1, css(mau.chan));
    g.fillStyle = troi;
    g.fillRect(0, 0, W, 600);

    if (this.toi > 0.3) {
      const a = em(0.3, 1, this.toi) * (1 - this.trangSoi * 0.75);
      for (const [x, y, r, l] of this.sao) {
        g.fillStyle = css([236, 244, 226], a * (0.35 + 0.65 * Math.abs(Math.sin(l))));
        g.fillRect(x * W, y * CHAN, r * 1.3, r * 1.3);
      }
    }
    // mặt trời: quầng rồi tới đĩa
    const [sx, sy] = this.viTri(t.troi);
    if (t.troi.cao > -9) {
      const q = g.createRadialGradient(sx, Math.min(sy, CHAN + 30), 4, sx, Math.min(sy, CHAN + 30), 330);
      const manh = em(-9, 1, t.troi.cao) * (1 - 0.55 * em(8, 40, t.troi.cao));
      q.addColorStop(0, css([255, 236, 176], 0.85 * manh));
      q.addColorStop(0.22, css([255, 204, 128], 0.42 * manh));
      q.addColorStop(1, css([255, 190, 120], 0));
      g.fillStyle = q;
      g.fillRect(0, 0, W, CHAN + 30);
    }
    if (t.troi.cao > -4) {
      g.fillStyle = css(t.troi.cao < 7 ? pha([255, 98, 40], [255, 196, 84], em(-2, 7, t.troi.cao)) : pha([255, 196, 84], [255, 252, 232], em(7, 18, t.troi.cao)));
      g.beginPath();
      g.arc(sx, sy, 25, 0, 7);
      g.fill();
    }
    this.veTrang(g, sx, sy);
    // mây mỏng, trôi theo khúc sông rất chậm
    for (const m of this.may) {
      const x = ((((m.x * 2400 - c * 0.06) % 2400) + 2400) % 2400) - 300;
      if (x > W + 200) continue;
      const gan = kep(1 - Math.abs(m.y - 250) / 260);
      g.fillStyle = css(pha(pha(mau.giua, [255, 255, 255], 0.55 * mau.nang[1]), mau.chan, 0.35 * gan), 0.5 - 0.2 * m.s);
      g.beginPath();
      for (const [dx, dy, w, h] of [[0, 0, 1, 0.62], [0.3, -0.62, 0.44, 0.95], [-0.24, -0.42, 0.36, 0.8], [0.62, -0.2, 0.24, 0.5]]) {
        g.moveTo(x + (dx + w) * m.w, m.y + dy * m.h);
        g.ellipse(x + dx * m.w, m.y + dy * m.h, w * m.w, h * m.h, 0, 0, 7);
      }
      g.fill();
    }
    // nước nằm dưới mọi lớp bờ
    const phuSa = pha([186, 134, 88].map((v, i) => v * mau.nang[i]), mau.chan, 0.16);
    const nuoc = g.createLinearGradient(0, CHAN, 0, 600);
    nuoc.addColorStop(0, css(pha(phuSa, mau.chan, 0.72)));
    nuoc.addColorStop(0.3, css(pha(phuSa, mau.giua, 0.34)));
    nuoc.addColorStop(1, css(phuSa.map((v) => v * 0.8)));
    g.fillStyle = nuoc;
    g.fillRect(0, CHAN, W, 260);

    // mỗi lớp lấy giữa màn hình làm gốc để đúng chỗ đã chừa trống
    const giua = c + W / 2;
    this.lx = giua * 0.25 - W / 2;
    this.ll = giua * 0.55 - W / 2;
    const lop = (ds, l, mo) => ds.forEach((q) => q.x + q.rong + 160 > l && q.x - 160 < l + W && this.veTam(g, q.T, l, mo));
    lop(this.xa, this.lx, 0.6);
    if (this.toi > 0.05) {
      g.globalAlpha = this.toi;
      for (const q of this.xa) if (q.x + q.rong > this.lx && q.x < this.lx + W) for (const d of q.T.den) g.drawImage(this.den, d.x - this.lx - d.r, d.y - d.r, d.r * 2, d.r * 2);
      g.globalAlpha = 1;
    }
    lop(this.lung, this.ll, 0.26);
    lop(this.gan, c, 0.04);
    for (const q of this.noi) if (q.x + q.rong > c && q.x < c + W) this.veTam(g, q.T, c, 0.02);
    // cửa sổ lên đèn: tô thẳng vào nền
    if (this.toi > 0.05) {
      g.save();
      g.translate(-c, 0);
      for (const q of this.noi) if (q.x + q.rong > c && q.x < c + W) for (const d of q.T.den) if (d.o) {
        g.fillStyle = css([255, 190, 96], 0.9 * this.toi);
        g.fillRect(...d.o);
      }
      g.restore();
    }
  }

  veTrang(g, sx, sy) {
    const { t, W } = this;
    if (t.trang.cao < -2) return;
    const [x, y] = this.viTri(t.trang);
    const r = 21;
    const ro = 0.22 + 0.78 * this.toi; // ban ngày trăng nhạt
    if (this.toi > 0.1) {
      const q = g.createRadialGradient(x, y, r * 0.6, x, y, 190);
      q.addColorStop(0, css([232, 240, 214], 0.42 * t.sang * this.toi));
      q.addColorStop(1, css([232, 240, 214], 0));
      g.fillStyle = q;
      g.fillRect(0, 0, W, CHAN);
    }
    g.save();
    g.globalAlpha = 0.5 * this.toi;
    g.translate(x, y);
    g.rotate(Math.atan2(sy - y, sx - x)); // phần sáng quay về phía mặt trời, kể cả khi mặt trời đã xuống dưới chân trời
    g.fillStyle = css(pha(this.mau.dinh, [120, 140, 138], 0.28));
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.fill();
    g.globalAlpha = kep(ro);
    g.fillStyle = "rgb(250 246 220)";
    g.beginPath();
    g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    const e = 1 - 2 * t.sang; // 1 trăng non, -1 trăng tròn
    g.ellipse(0, 0, Math.abs(e) * r, r, 0, Math.PI / 2, -Math.PI / 2, e > 0);
    g.fill();
    g.restore();
  }

  veNuoc(c, s, muc) {
    const { g, k, W, mau, t } = this;
    // bóng lật xuống nước, cắt từng dải lệch qua lệch lại
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const day = Math.max(3, Math.round(5 * k));
    const mep = Math.round((NUOC + 2) * k);
    const cuoi = Math.round(204 * k);
    for (let y = 0, i = 0; y < cuoi; y += day, i++) {
      const sau = y / cuoi;
      const nguon = Math.round(NUOC * k - y * 1.4) - day;
      if (nguon < 0) break;
      const lac = Math.sin(i * 0.9 + s * 1.4) * (0.6 + sau * 5) * k + Math.sin(i * 0.37 - s * 0.8) * sau * 4 * k;
      g.globalAlpha = 0.5 * (1 - sau) ** 0.7;
      g.drawImage(this.nen, 0, nguon, W * k, day, lac, mep + y, W * k, day);
    }
    g.restore();
    // vệt nắng, vệt trăng trên nước
    const vet = (v, m, a) => {
      const [x] = this.viTri(v);
      for (let i = 0; i < 26; i++) {
        const y = CHAN + 8 + i * 9.6;
        const w = (9 + i * 2.5) * (0.55 + 0.45 * Math.sin(i * 2.3 + s * 1.7));
        g.fillStyle = css(m, a * (0.8 - i * 0.021) * (0.55 + 0.45 * Math.sin(i * 1.7 + s * 2.2)));
        g.fillRect(x - w + Math.sin(i * 1.9 + s) * (3 + i * 0.7), y, w * 2, 2.6);
      }
    };
    if (t.troi.cao > -3) vet(t.troi, [255, 232, 168], 0.85 * em(-3, 1, t.troi.cao) * (1 - 0.5 * em(14, 45, t.troi.cao)));
    if (this.trangSoi > 0.01 && this.toi > 0.2) vet(t.trang, [240, 244, 214], 0.75 * this.trangSoi * this.toi);
    // gợn nước
    g.fillStyle = css(pha(mau.chan, [255, 255, 255], 0.3), 0.2 + 0.14 * mau.nang[1]);
    const R = rung(31);
    const troi = muc === "off" ? 0 : s * 7;
    for (let i = 0; i < 64; i++) {
      const sau = R() ** 0.7;
      const y = NUOC + 8 + sau * 216;
      const w = (8 + R() * 30) * (0.5 + sau);
      const x = ((((R() * 2000 - c * (1 + sau * 0.45) - troi * (0.4 + sau)) % 2000) + 2000) % 2000) - 100;
      if (x < W) g.fillRect(x, y, w * (0.7 + 0.3 * Math.sin(s * 1.1 + i)), 1 + sau * 1.3);
    }
  }

  veDen(c, s) {
    const { g } = this;
    if (this.toi < 0.05) return;
    const ve = (T, lech, to = 1) => {
      for (const d of T.den) {
        const x = d.x - lech;
        if (x < -80 || x > this.W + 80) continue;
        g.globalAlpha = this.toi * (d.o ? 0.55 : 0.95);
        const r = d.r * to;
        g.drawImage(this.den, x - r, d.y - r, r * 2, r * 2);
        // bóng đèn kéo dài dưới nước
        g.globalAlpha = this.toi * 0.34;
        g.drawImage(this.den, x - r * 0.4 + Math.sin(s * 1.3 + d.x) * 2, NUOC + (NUOC - d.y) * 0.8 - r * 0.6, r * 0.8, r * 2.2);
      }
      g.globalAlpha = 1;
    };
    for (const q of this.noi) if (q.x + q.rong > c && q.x < c + this.W) ve(q.T, c);
  }

  veTrenNuoc(c, o, s, muc) {
    const { g, W } = this;
    for (const q of this.noi) {
      if (q.x + q.rong < c || q.x > c + W) continue;
      g.save();
      g.translate(-c, 0);
      for (const l of q.T.lua) {
        const n = 1 + (muc === "off" ? 0 : Math.sin(s * 9 + l.x) * 0.14);
        g.fillStyle = "rgb(255 140 40)";
        g.beginPath();
        g.ellipse(l.x, l.y - 5 * n, 9, 8 * n, 0, 0, 7);
        g.fill();
        g.fillStyle = "rgb(255 220 110)";
        g.beginPath();
        g.ellipse(l.x, l.y - 3 * n, 5, 5 * n, 0, 0, 7);
        g.fill();
        g.drawImage(this.den, l.x - 40, l.y - 46, 80, 80);
      }
      for (const h of q.T.khoi)
        for (let i = 0; i < 7; i++) {
          const t = (i / 7 + s * 0.09) % 1;
          g.fillStyle = css(pha(this.mau.chan, [255, 255, 255], 0.5 * this.mau.nang[1]), 0.34 * (1 - t) * em(0, 0.15, t));
          g.beginPath();
          g.arc(h.x + Math.sin(t * 5 + i) * 7 + t * 26, h.y - t * 104, 6 + t * 17, 0, 7);
          g.fill();
        }
      if (q.m.canh === "hu_tieu") this.gheHuTieu(q.m.x + 262, 412 + Math.sin(s * 1.2 + 1) * 1.2, s);
      if (q.m.canh === "vam") for (let i = 0; i < 3; i++) this.xuongCau(q.m.x - 250 + i * 480, 366 + i * 7, 0.42 + i * 0.07);
      g.restore();
    }
    const m = this.moc[o.tram];
    this.tatDen = m.canh === "ban" && !o.dang_di;
    const nhun = muc === "off" ? 0 : Math.sin(s * 1.25) * (muc === "full" ? 2.4 : 1.5);
    const lac = muc === "off" ? 0 : Math.sin(s * 0.9 + 0.6) * (muc === "full" ? 0.014 : 0.007);
    const y = 448;
    // qua rạch dừa nước thì khách xuống xuồng, ghe lớn đậu chờ ở đầu rạch
    if (m.canh === "rach" && !o.dang_di && o.p > 0 && o.p < 1) {
      this.ghe((o.p < 0.5 ? m.x : m.x + m.dai) - c, y - 26, 0, 0, s, false);
      this.xuong(W / 2, y + 10 + nhun, lac * 1.5, s, muc);
    } else this.ghe(W / 2, y + nhun, lac, o.dang_di ? 1 : 0, s, true);
  }

  /** Vẽ một vật nổi: bóng dưới nước trước, vật sau. */
  noiNuoc(x, y, nghieng, ve) {
    const { g } = this;
    g.save();
    g.translate(x, y + 3);
    g.scale(1, -0.62);
    g.globalAlpha = 0.24;
    ve(true);
    g.restore();
    g.save();
    g.translate(x, y);
    g.rotate(nghieng);
    ve(false);
    g.restore();
  }

  ghe(x, y, nghieng, chay, s, khach) {
    const { g, toi, W } = this;
    if (x < -260 || x > W + 260) return;
    const L = (c) => this.soi(c);
    // vệt nước sau lái
    if (chay) {
      g.fillStyle = css(pha(this.mau.chan, [255, 255, 255], 0.5), 0.5);
      for (let i = 0; i < 9; i++) g.fillRect(x - 128 - i * 22 - ((s * 26) % 22), y + 3 + (i % 3) * 5, 17 - i, 2.2);
      g.beginPath();
      g.moveTo(x + 112, y + 1);
      g.quadraticCurveTo(x + 60, y + 13, x - 120, y + 11);
      g.quadraticCurveTo(x + 40, y + 20, x + 118, y + 3);
      g.fill();
    }
    this.gheT ??= this.dungGhe();
    this.noiNuoc(x, y, nghieng, (bong) => {
      const [sau, truoc] = this.gheT;
      const ve = (T) => {
        for (const m of T.mang) {
          g.fillStyle = L(m.mau);
          g.fill(m.duong);
        }
      };
      ve(sau);
      ve(truoc);
      if (!bong) {
        g.font = "700 15px Rowdies, sans-serif";
        g.textAlign = "center";
        g.fillStyle = L(M.trang);
        g.fillText("TÁCH BẾN", -14, -5.5);
      }
    });
    if (toi > 0.05 && khach) {
      // tới hàng bần thì tắt đèn
      const tat = this.tatDen ? 0.1 : 1;
      g.globalAlpha = toi * tat;
      for (const dx of [-52, 46]) {
        g.fillStyle = "rgb(255 226 150)";
        g.beginPath();
        g.arc(x + dx, y - 74, 3.6, 0, 7);
        g.fill();
        g.drawImage(this.den, x + dx - 62, y - 136, 124, 124);
      }
      g.globalAlpha = toi * 0.3 * tat;
      g.drawImage(this.den, x - 130, y - 8, 260, 74);
      g.globalAlpha = 1;
    }
  }

  dungGhe() {
    const s = new Tam();
    // lòng ghe tối, ghế, khách mặc áo phao
    s.hinh(M.trong, -100, -22, 92, -20, 86, -8, -96, -8);
    [[-70, M.ao1, true], [-44, M.ao2, false], [-16, M.ao1, true], [12, M.ao2, false], [40, M.ao1, true], [64, M.ao2, false]].forEach(([x, ao, non], i) => nguoi(s, x, -16, ao, { non, phao: true, cao: i === 3 ? 0.78 : 1.02 }));
    // người lái đứng sau
    nguoi(s, -99, -23, M.den, { cao: 1.06, dung: true });
    s.que(M.go, -92, -46, -118, -30, 2.4);
    const t = new Tam();
    for (const x of [-82, -30, 26, 80]) t.que(M.go_toi, x, -20, x, -82, 3.4);
    // mái vòm, diềm sọc đỏ trắng
    const m = t.to(M.trang);
    m.moveTo(-98, -78);
    m.quadraticCurveTo(-6, -104, 94, -78);
    m.lineTo(94, -72);
    m.lineTo(-98, -72);
    m.closePath();
    for (let i = 0; i < 16; i++) {
      const p = t.to(i % 2 ? M.trang : M.do);
      p.moveTo(-98 + i * 12, -74);
      p.lineTo(-86 + i * 12, -74);
      p.lineTo(-86 + i * 12, -67);
      p.quadraticCurveTo(-92 + i * 12, -61, -98 + i * 12, -67);
      p.closePath();
    }
    // vỏ ghe
    const v = t.to(M.go);
    v.moveTo(-122, -31);
    v.quadraticCurveTo(-112, 4, -92, 8);
    v.lineTo(78, 8);
    v.quadraticCurveTo(112, 4, 134, -46);
    v.quadraticCurveTo(84, -19, 0, -18);
    v.quadraticCurveTo(-70, -18, -122, -31);
    v.closePath();
    const d = t.to(M.go_toi);
    d.moveTo(-108, -4);
    d.quadraticCurveTo(-102, 6, -92, 8);
    d.lineTo(78, 8);
    d.quadraticCurveTo(94, 6, 106, -6);
    d.quadraticCurveTo(60, 1, -108, -4);
    d.closePath();
    // mũi đỏ, mắt ghe
    const r = t.to(M.do);
    r.moveTo(70, -20.6);
    r.quadraticCurveTo(106, -26, 134, -46);
    r.quadraticCurveTo(118, -4, 88, 6);
    r.quadraticCurveTo(74, -4, 70, -20.6);
    r.closePath();
    const b = t.to(M.vang);
    b.moveTo(-122, -31);
    b.quadraticCurveTo(-70, -18, 0, -18);
    b.quadraticCurveTo(84, -19, 134, -46);
    b.quadraticCurveTo(84, -14, 0, -13.6);
    b.quadraticCurveTo(-70, -13.6, -121, -27);
    b.closePath();
    t.tron(M.trang, 100, -13, 9.4, 7.4);
    t.tron(M.den, 102.4, -13, 5, 5);
    t.tron(M.trang, 104, -14.6, 1.5);
    return [s, t];
  }

  xuong(x, y, nghieng, s, muc) {
    const { g } = this;
    const cheo = muc === "off" ? 0 : Math.sin(s * 2.1);
    if (!this.xuongT) {
      const T = new Tam();
      nguoi(T, -78, -10, M.den, { cao: 1.05, dung: true });
      [[-34, M.ao1, true], [-6, M.ao2, true], [22, M.ao1, false], [48, M.ao2, true]].forEach(([a, ao, non]) => nguoi(T, a, -6, ao, { non, phao: true }));
      const p = T.to(M.go);
      p.moveTo(-118, -20);
      p.quadraticCurveTo(-90, 6, -60, 7);
      p.lineTo(70, 7);
      p.quadraticCurveTo(98, 5, 124, -22);
      p.quadraticCurveTo(70, -9, 0, -8);
      p.quadraticCurveTo(-70, -9, -118, -20);
      p.closePath();
      T.hinh(M.go_toi, -92, -4, 98, -4, 70, 7, -60, 7);
      this.xuongT = T;
    }
    this.noiNuoc(x, y, nghieng, () => {
      for (const m of this.xuongT.mang) {
        g.fillStyle = this.soi(m.mau);
        g.fill(m.duong);
      }
      g.strokeStyle = this.soi(M.non);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-70 + cheo * 5, -44);
      g.lineTo(-98 - cheo * 15, 14);
      g.stroke();
    });
  }

  gheHuTieu(x, y, s) {
    const { g } = this;
    if (!this.huT) {
      const T = new Tam();
      T.que(M.go_toi, -8, -8, -8, -74, 3);
      T.hinh(M.vang, -62, -66, -8, -92, 46, -66);
      T.hinh(M.do, -30, -66, -8, -92, 14, -66);
      nguoi(T, -34, -8, M.ao2, { cao: 1.1 });
      T.hop(M.xi, 2, -30, 26, 22);
      T.hop(M.xi_toi, 0, -33, 30, 4);
      T.hop(M.go, 34, -20, 30, 12);
      for (const a of [38, 48, 58]) T.hinh(M.trang, a - 5, -26, a + 5, -26, a + 3, -20, a - 3, -20);
      const p = T.to(M.go);
      p.moveTo(-92, -20);
      p.quadraticCurveTo(-74, 6, -48, 7);
      p.lineTo(60, 7);
      p.quadraticCurveTo(82, 5, 100, -22);
      p.quadraticCurveTo(50, -9, 0, -8);
      p.quadraticCurveTo(-50, -9, -92, -20);
      p.closePath();
      T.hinh(M.do, 66, -11, 100, -22, 82, 0, 68, 6);
      this.huT = T;
    }
    this.noiNuoc(x, y, 0, () => {
      for (const m of this.huT.mang) {
        g.fillStyle = this.soi(m.mau);
        g.fill(m.duong);
      }
      g.font = "700 11.5px Rowdies, sans-serif";
      g.textAlign = "center";
      g.fillStyle = this.soi(M.trang);
      g.fillText("HỦ TIẾU", -2, 2.6);
    });
    for (let i = 0; i < 6; i++) {
      const t = (i / 6 + s * 0.12) % 1;
      g.fillStyle = css([255, 255, 255], 0.4 * (1 - t) * em(0, 0.2, t) * this.mau.nang[1]);
      g.beginPath();
      g.arc(x + 15 + Math.sin(t * 6 + i) * 5, y - 34 - t * 58, 4 + t * 11, 0, 7);
      g.fill();
    }
  }

  xuongCau(x, y, k) {
    const { g } = this;
    this.cauT ??= (() => {
      const T = new Tam();
      nguoi(T, 0, -6, M.den, { cao: 1.2 });
      T.hinh(M.go_toi, -70, -14, -48, 6, 50, 6, 74, -16, 20, -6, -30, -6);
      return T;
    })();
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    for (const m of this.cauT.mang) {
      g.fillStyle = this.soi(m.mau, 0.35);
      g.fill(m.duong);
    }
    g.restore();
  }

  /** Đom đóm: con trên cùng một cây chớp gần như một nhịp, trăng càng sáng càng khó thấy. */
  vedom(c, s, muc) {
    const ro = this.toi ** 2 * (1 - 0.86 * this.trangSoi);
    if (ro < 0.05) return;
    const { g, W } = this;
    g.globalCompositeOperation = "lighter";
    for (const q of this.noi) {
      if (q.x + q.rong < c || q.x > c + W || !q.T.dom.length) continue;
      for (const d of q.T.dom) {
        const x = d.x - c;
        if (x < -20 || x > W + 20) continue;
        const nhip = muc === "off" ? 0.35 + 0.65 * d.le : Math.max(0, Math.sin(s * 3.1 + d.cay * 1.9 + d.le * 0.9)) ** 2.2;
        const a = ro * (0.1 + 0.9 * nhip) * (0.5 + 0.5 * d.le);
        const r = 10 * d.to;
        g.globalAlpha = a;
        g.drawImage(this.dom, x - r, d.y - r, r * 2, r * 2);
        g.globalAlpha = a * 0.36;
        g.drawImage(this.dom, x - r * 0.7, NUOC + (NUOC - d.y) * 0.86 - r, r * 1.4, r * 2);
      }
    }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  }
}
