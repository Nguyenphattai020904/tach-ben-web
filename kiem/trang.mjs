// Bấm thử trang bản đã build như một người khách. Chạy sau npm run build: node kiem/trang.mjs
import { CHUYEN } from "../src/tour.mjs";
import { mo } from "./may-chu.mjs";

let ok = 0;
const hong = [];
const la = (dung, ten, them = "") => (dung ? ok++ : hong.push(`${ten}  ${typeof them === "string" ? them : JSON.stringify(them)}`));
const m = await mo();
const chu = (p, s) => p.locator(s).first().innerText();
const anh = (p) => p.evaluate(() => { const c = document.querySelector("[data-canh]"); const g = document.createElement("canvas"); g.width = 60; g.height = 30; const x = g.getContext("2d"); x.drawImage(c, 0, 0, 60, 30); return [...x.getImageData(0, 0, 60, 30).data]; });
const lech = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
const cho = async (p, f, ...a) => p.waitForFunction(f, a[0], { timeout: 7000 }).then(() => true, () => false);

const viec = [
  async function keoGhe() {
    const p = await m.trang(1440, 900);
    await p.goto(m.url);
    la(await cho(p, () => document.querySelector(".co-canh")), "cảnh sông hiện ra");
    la((await chu(p, "[data-the-ten]")) === "Mặt trời lặn ở vàm", "mở ra là lúc mặt trời lặn");
    const a = await anh(p);
    await p.getByRole("button", { name: /Hàng bần đom đóm/ }).click();
    la(await cho(p, () => /Hàng bần/.test(document.querySelector("[data-the-ten]").textContent)), "bấm trạm thì ghe chạy tới trạm");
    await p.waitForTimeout(2600);
    const b = await anh(p);
    la(lech(a, b) > 25, "tới hàng bần thì cảnh tối hẳn", lech(a, b).toFixed(1));
    const gio1 = await chu(p, "[data-dong-ho]");
    // kéo cảnh qua phải là lùi giờ
    const o = await p.locator("[data-khung]").boundingBox();
    await p.mouse.move(o.x + 900, o.y + 300);
    await p.mouse.down();
    await p.mouse.move(o.x + 1300, o.y + 300, { steps: 8 });
    await p.mouse.up();
    const gio2 = await chu(p, "[data-dong-ho]");
    la(gio1 !== gio2 && parseInt(gio2) <= parseInt(gio1), "kéo cảnh thì giờ lùi theo", `${gio1} ${gio2}`);
    // bàn phím trên thanh giờ
    await p.locator("[data-keo]").focus();
    await p.keyboard.press("Home");
    la((await chu(p, "[data-the-ten]")) === "Xuống ghe", "phím Home về đầu chuyến");
    la(/Xuống ghe/.test(await p.locator("[data-keo]").getAttribute("aria-valuetext")), "thanh giờ đọc được bằng lời");
    await p.keyboard.press("End");
    la((await chu(p, "[data-the-ten]")) === "Về bến", "phím End tới cuối chuyến");
    // tự chạy rồi dừng
    await p.locator("[data-chay]").click();
    await p.waitForTimeout(900);
    const g = await chu(p, "[data-dong-ho]");
    la((await chu(p, "[data-chay] span")) === "Dừng ghe" && g.startsWith("16:"), "bấm chạy thì đi lại từ đầu", g);
    await p.locator("[data-chay]").click();
    const g2 = await chu(p, "[data-dong-ho]");
    await p.waitForTimeout(500);
    la(g2 === (await chu(p, "[data-dong-ho]")), "bấm dừng thì đứng lại");
    // đổi chuyến
    for (const { ten, tram: { length: n } } of CHUYEN) {
      await p.locator(".chon-chuyen label", { hasText: ten }).click();
      la((await p.locator("[data-tram] li").count()) === n, `${ten}: đủ ${n} trạm trên thanh giờ`);
      await p.waitForTimeout(150);
    }
    // Đi thử chuyến nào thì mở đúng cảnh của chuyến đó, kể cả khi đang coi trạm khác của chính nó
    for (const c of CHUYEN) {
      const dung = c.tram.find((t) => t.canh === c.mo).ten;
      await p.locator(`[data-di="${c.id}"]`).click();
      await p.waitForTimeout(150);
      const mot = await chu(p, "[data-the-ten]");
      await p.locator("[data-keo]").press("End");
      await p.locator(`[data-di="${c.id}"]`).click();
      la(mot === dung && (await cho(p, (t) => document.querySelector("[data-the-ten]").textContent === t, dung)), `${c.ten}: bấm Đi thử thì mở cảnh ${dung}`, mot);
    }
    la(!p.loi.length, "kéo ghe: console sạch", p.loi);
    await p.context().close();
  },
  async function lichTrang() {
    const p = await m.trang(1440, 1000);
    await p.clock.setFixedTime(new Date("2026-12-30T03:00:00Z"));
    await p.goto(m.url);
    await p.locator("#ngay-di").scrollIntoViewIfNeeded();
    la((await chu(p, ".lich-dau h3")) === "Tháng 1/2027", "lịch mở đúng tháng", await chu(p, ".lich-dau h3"));
    la((await chu(p, ".dem-ngay")) === "Thứ bảy 2/1, 25 tháng Mười Một", "mặc định là cuối tuần tối trời gần nhất", await chu(p, ".dem-ngay"));
    await p.locator('[name="ngay-trang"][value="2027-01-22"]').check({ force: true });
    la(/khó thấy/.test(await chu(p, ".dem h3")), "rằm thì báo khó thấy đom đóm");
    la(/Đêm này có trăng/.test(await chu(p, "[data-ngay-nhac]")), "ô ngày ở phần đặt cũng nhắc");
    la((await p.locator("#o-ngay").inputValue()) === "2027-01-22", "chọn trên lịch thì ô ngày đổi theo");
    await p.locator(".goi-ngay button").first().click();
    la(/đom đóm rõ/.test(await chu(p, ".dem h3")) && /mới mọc/.test(await chu(p, ".dem")), "bấm ngày gợi ý thì qua đêm tối, nói rõ vì sao", await chu(p, ".dem"));
    await p.locator(".doi-thang").last().click();
    la((await chu(p, ".lich-dau h3")) === "Tháng 2/2027", "qua tháng sau");
    la((await p.locator(".o-ngay", { hasText: "1/1" }).count()) >= 1, "mùng 1 Tết ghi 1/1");
    await p.locator("#o-ngay").fill("2027-03-20");
    la((await chu(p, ".lich-dau h3")) === "Tháng 3/2027", "đổi ở ô ngày thì lịch nhảy tháng");
    await p.locator("#o-ngay").fill("2026-12-01");
    la(/sớm nhất/.test(await chu(p, "[data-ngay-nhac]")), "ngày đã qua thì báo");
    await p.locator("#o-ngay").blur();
    la((await p.locator("#o-ngay").inputValue()) === "2027-03-20", "ngày sai thì trả lại ngày cũ");
    await p.locator(".dem .hang-nut button").click();
    la(await cho(p, () => /Hàng bần/.test(document.querySelector("[data-the-ten]").textContent) && scrollY < 700), "coi thử hàng bần đêm đó: cuộn lên đúng cảnh");
    la(!p.loi.length, "lịch trăng: console sạch", p.loi);
    await p.context().close();
  },
  async function datChuyen() {
    const p = await m.trang(390, 800);
    await p.goto(m.url);
    await p.locator("[data-dat='tron-ngay']").click();
    la((await p.locator('[name="chuyen"]:checked').inputValue()) === "tron-ngay", "bấm Đặt chuyến này thì chọn sẵn chuyến");
    const them = (id, n) => (async () => { for (let i = 0; i < n; i++) await p.locator(`[data-them="${id}"]`).click(); })();
    await them("lon", 2);
    await them("nua", 1);
    await them("be", 1);
    la((await chu(p, "[data-tong]")) === "4.420.000đ", "8 người lớn, 2 bé, trọn ngày", await chu(p, "[data-tong]"));
    la((await chu(p, "[data-ru]")) === "", "đầy ghe nhỏ thì không xúi rủ thêm");
    await them("lon", 1);
    la(/ghe lớn 20 chỗ/.test(await chu(p, "[data-nguoi-nhac]")), "người thứ 11 thì qua ghe lớn");
    await them("lon", 9);
    la(await p.locator('[data-them="lon"]').isDisabled(), "đủ 20 người thì khóa nút thêm");
    for (let i = 0; i < 40 && (await p.locator('[data-bot="lon"]').isEnabled()); i++) await p.locator('[data-bot="lon"]').click();
    la((await chu(p, '[data-so="lon"]')) === "1", "trẻ em phải có ít nhất một người lớn đi cùng");
    await p.locator('[name="chuyen"][value="don-nang"]').check({ force: true });
    await p.locator('[name="xe"]').check();
    la(/hơi khuya/.test(await chu(p, "[data-xe-nhac]")), "đón ở Sài Gòn cho chuyến sớm thì nhắc ngủ lại");
    await p.locator('[name="ten"]').fill("<b>Hạnh</b>");
    await p.locator('[name="ghi"]').fill("một người ăn chay");
    const tin = await chu(p, "[data-tin]");
    la(tin.includes("<b>Hạnh</b>") && tin.includes("ăn chay") && tin.includes("Đón nắng"), "tin nhắn có tên, lời dặn, không chạy mã lạ", tin);
    await p.locator("[data-gui]").click();
    la(/chưa gửi đi đâu/.test(await chu(p, "[data-ket]")), "bấm gửi thì nói rõ là bản mẫu");
    await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await p.locator("[data-chep]").click();
    await p.waitForTimeout(200);
    const link = await p.evaluate(() => navigator.clipboard.readText());
    la(/chuyen=don-nang/.test(link) && /nguoi=1-1-1/.test(link) && /xe=1/.test(link), "chép link", link);
    const q = await m.trang(390, 800);
    await q.goto(link);
    la((await chu(q, "[data-tong]")) === (await chu(p, "[data-tong]")) && (await q.locator('[name="di-chuyen"]:checked').inputValue()) === "don-nang", "mở link ra đúng chuyến đó");
    la(/Đón nắng/.test(await chu(q, "[data-thanh-chu]")), "thanh dưới điện thoại ghi chuyến đang chọn");
    la(!p.loi.length && !q.loi.length, "đặt chuyến: console sạch", [...p.loi, ...q.loi]);
    await q.context().close();
    await p.context().close();
  },
  async function mucChuyenDong() {
    const p = await m.trang(1200, 800);
    await p.goto(m.url);
    await cho(p, () => document.querySelector(".co-canh"));
    await p.waitForTimeout(500);
    const doi = async () => { const a = await anh(p); await p.waitForTimeout(500); return lech(a, await anh(p)); };
    la((await doi()) > 0, "mức Vừa: nước có lăn tăn");
    await p.locator('.motion label', { hasText: "Tắt" }).click();
    await p.waitForTimeout(200);
    la((await doi()) === 0, "mức Tắt: cảnh đứng yên hẳn");
    la(await p.locator("[data-chay]").isHidden(), "mức Tắt: không còn nút cho ghe chạy");
    await p.getByRole("button", { name: /Cơm chiều/ }).click();
    la((await chu(p, "[data-the-ten]")) === "Cơm chiều nhà vườn" && (await doi()) === 0, "mức Tắt: bấm trạm thì qua liền, không trượt");
    await p.reload();
    la((await p.locator('[name="motion"]:checked').inputValue()) === "off", "nhớ mức đã chọn");
    await p.context().close();
  },
  async function nheMay() {
    const p = await m.trang(390, 800);
    const c = await p.context().newCDPSession(p);
    await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.goto(m.url);
    await cho(p, () => document.querySelector(".co-canh"));
    await p.waitForTimeout(800);
    // kéo liên tục trong 2 giây trên máy chậm gấp bốn, đếm số hình vẽ được
    const n = await p.evaluate(async () => {
      const k = document.querySelector("[data-keo]");
      const [a, b] = [+k.min, +k.max];
      const t0 = performance.now();
      const ds = [];
      let truoc = t0;
      while (performance.now() - t0 < 2000) {
        k.value = a + ((b - a) * (performance.now() - t0)) / 2000;
        k.dispatchEvent(new Event("input"));
        await new Promise(requestAnimationFrame);
        ds.push(performance.now() - truoc);
        truoc = performance.now();
      }
      return { hinh: ds.length / 2, lau: Math.round(Math.max(...ds)) };
    });
    console.log(`Máy chậm gấp 4: ${n.hinh} hình mỗi giây lúc kéo, chậm nhất ${n.lau} ms`);
    la(n.hinh >= 20, "điện thoại yếu kéo vẫn mượt", n);
    await p.context().close();
  },
];
// ba việc một lúc, việc đo tốc độ chạy sau cùng cho khỏi nhiễu
const cuoi = viec.pop();
await Promise.all([0, 1, 2].map(async () => { for (let v; (v = viec.shift()); ) await v().catch((e) => hong.push(`${v.name} đứt giữa chừng: ${e.message.slice(0, 300)}`)); }));
await cuoi().catch((e) => hong.push(`đo tốc độ đứt: ${e.message.slice(0, 300)}`));
await m.dong();
for (const h of hong) console.log("HỎNG  " + h);
console.log(`Bấm thử trang: ${ok} đạt, ${hong.length} hỏng`);
process.exitCode = hong.length ? 1 : 0;
