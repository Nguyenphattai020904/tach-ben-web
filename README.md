# Tách Bến, tour ghe Bến Tre

**Xem demo: https://tour.nguyenphattai.id.vn**

[![Tách Bến, tour ghe Bến Tre](public/chia-se.jpg)](https://tour.nguyenphattai.id.vn)

Khách kéo chiếc ghe để đi thử một chuyến sông nước, coi đêm nào ít trăng để thấy đom đóm, rồi tính tiền cho cả nhóm.

- **Công nghệ:** Astro, CSS thuần, JavaScript, canvas, Cloudflare Workers
- **Người làm:** Nguyễn Phát Tài, https://nguyenphattai.id.vn
- **Bản mẫu:** nhà ghe, giá, lịch trình, số điện thoại là giả định, không chở khách thật
- **Bản quyền:** mã để xem và tham khảo. Muốn dùng lại thì hỏi tôi trước. Phông theo giấy phép riêng

**Dùng agent (Claude Code, Codex…) để sửa web này:** mở thư mục này rồi giao việc. Claude Code tự đọc `CLAUDE.md`; agent khác thì bảo nó "đọc README.md và AGENTS.md rồi làm".

## Chạy

```
npm install
npm run dev -- --port 4333
npm run build
npm run kiem       # chạy sau khi build, cần Google Chrome trên máy, khoảng một phút
npm run ve-hinh    # vẽ lại hình tĩnh và ảnh chia sẻ, xong thì build lại
node kiem/chup.mjs 390 full tron-ngay    # chụp nhanh một chuyến, một mức chuyển động
```

## Thiết kế theo ý nào

**Khách của trang:** nhóm bạn, gia đình ở Sài Gòn và miền Tây rủ nhau đi một ngày. Họ chưa biết đi ghe thì có gì mà coi, tối đó có thấy đom đóm không, và chia ra mỗi người bao nhiêu.

**Điểm nhấn:** kéo chiếc ghe trên thanh giờ thì con sông trôi theo, trời sáng tối theo đúng giờ, mặt trời và mặt trăng nằm đúng chỗ của ngày đang chọn ở Bến Tre. Chọn đêm rằm thì trăng sáng, đom đóm lác đác; chọn đêm mùng 1 thì trời đen, cây bần chớp đầy. Một ngày, một chuyến, một nhóm người đi suốt cả trang: đổi ở phần nào thì mọi phần đổi theo.

**Nhìn:** xanh lá dừa non cho trang ban ngày, xanh đen của sông đêm cho phần coi trăng, đỏ mũi ghe cho nút đặt. Diềm mái ghe sọc đỏ trắng là đường nối giữa trang và con sông. Mắt ghe làm dấu hiệu. Góc nút bo một bên như mũi ghe. Font: Rowdies cho tiêu đề, K2D cho chữ.

**Giữ nguyên khi sửa:**
- Con sông là vai chính. Đừng đặt thêm chữ hay nút đè lên nó.
- Đom đóm chỉ nói điều chắc: trời càng tối càng dễ thấy. Không hứa số lượng, không hứa chắc có.
- Giờ mặt trời, mặt trăng, ngày âm là tính thật, không gõ tay.

## Sửa ở đâu

| Muốn sửa | File |
|---|---|
| Tên, số điện thoại, giá, giờ từng trạm, lời kể, loại ghe, xe đón | `src/tour.mjs` |
| Cách tính tiền, tiền cọc, lời tin nhắn, đêm nào gọi là tối | `src/tinh.mjs` |
| Mặt trời, mặt trăng, âm lịch cho Bến Tre | `src/troi.mjs` |
| Chữ và bố cục từng phần | `src/components/`, thứ tự ở `src/pages/index.astro` |
| Màu, khoảng cách | `src/styles.css`, bảng màu ở đầu file |
| Nét vẽ cây, nhà, ghe, từng bến | `src/scripts/canh-ve.js` |
| Trời, nước, bóng, đom đóm | `src/scripts/canh.js` |
| Kéo ghe, thanh giờ | `src/scripts/di.js` |
| Lịch trăng | `src/scripts/lich-trang.js` |
| Phần đặt chuyến | `src/scripts/dat.js` |
| Ngày, chuyến, số người dùng chung cả trang | `src/scripts/kho.js` |

**Thêm một chuyến:** thêm một mục vào `CHUYEN` trong `src/tour.mjs`. Trạm nào cũng phải dùng một cảnh có trong `NOI` của `canh-ve.js`; muốn cảnh mới thì vẽ thêm ở đó. Chuyến đi theo mặt trời thì đặt `theo: "moc"` hoặc `"lan"`, giờ cố định thì `theo: null, moc_goc: 0`. `mo` là cảnh hiện ra khi khách chọn chuyến đó. Rồi sửa những chỗ đang tính sẵn cho ba chuyến:

- Chữ "Ba chuyến" ở `src/pages/index.astro`, `src/components/BaChuyen.astro`, `src/components/Dat.astro`, và câu nói chuyến nào chạy theo mặt trời.
- Câu "có đồ ăn" ở `src/components/DiThu.astro`, câu hủy chuyến trong phần hỏi đáp của `src/tour.mjs`, nếu chuyến mới không có bữa ăn.
- Lưới ô chọn chuyến `.chon-chuyen`, `.don-chuyen` trong `src/styles.css`.
- Trục giờ ở phần ba chuyến vẽ từ 5 tới 21 giờ. Chuyến nào ra ngoài khoảng đó thì sửa `A`, `B` trong `BaChuyen.astro` và các vạch giờ trong CSS.

Muốn coi thẳng một chuyến thì mở `/?chuyen=<mã chuyến>`.

**Đổi địa phương:** đổi `BEN` trong `src/troi.mjs`, rồi sửa số đối chiếu trong `kiem/troi.mjs` theo nguồn đã công bố.

Sửa nét vẽ, giờ chuyến Đom đóm hoặc Đón nắng, hoặc câu to đầu trang thì chạy `npm run ve-hinh`, xem lại hình trong `public/canh/` và `public/chia-se.jpg`.

## Kiểm những gì

- `kiem/troi.mjs`: giờ mặt trời, pha trăng, ngày âm, Tết so với số đã công bố.
- `kiem/tinh.mjs`: tiền từng cỡ nhóm, giờ ghe đủ 365 ngày, câu dặn theo âm lịch đủ 730 đêm, link hỏng.
- `kiem/trang.mjs`: bấm thử như khách trên máy tính và điện thoại, ba mức chuyển động, tốc độ trên máy yếu.
- `kiem/chung.mjs`: bộ kiểm chung của mọi web mẫu. Hình nằm ở `kiem/hinh/`.

## Giả định

Giá, giờ, loại ghe, thực đơn, số điện thoại, giờ nghe máy, chỗ đón ở Sài Gòn đều là số mẫu. Có nhà ghe thật thì hỏi lại từng con số, và để giấy phép lữ hành, đăng kiểm, bằng người lái, bảo hiểm của họ vào phần "Ghe nhỏ ngồi 10". Tên "Tách Bến" chưa tra cơ sở dữ liệu nhãn hiệu.

Vị trí mặt trời, mặt trăng tính theo công thức trong `src/troi.mjs`, lệch vài phút so với số công bố.

Phông chữ: Rowdies, K2D, giấy phép OFL trong `src/fonts/`. `kiem/axe.min.js` là axe-core của Deque, giấy phép MPL 2.0.
