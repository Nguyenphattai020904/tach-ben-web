# Quy tắc làm web, dành cho agent

File này giống nhau ở mọi website của Nguyễn Phát Tài (https://nguyenphattai.id.vn). Đọc hết trước khi sửa dòng đầu tiên. Web đang mở là web gì, thiết kế theo ý nào, sửa ở file nào: xem `README.md` cùng thư mục.

Hai file nói khác nhau thì `README.md` đúng hơn cho web đó, trừ mục 6. Lời Tài nói trong lúc làm việc đứng trên cả hai.

## 1. Chạy

Cần Node 22.23.4 trở lên và Google Chrome cài sẵn trên máy (để kiểm).

```
npm install
npm run dev          # sửa tới đâu thấy tới đó
npm run build        # ra thư mục dist/
npm run kiem         # kiểm bản vừa build, phải build trước
```

Trang tĩnh Astro, CSS thuần, chạy trên Cloudflare Workers. Không có framework giao diện, không có thư viện CSS, và cứ giữ như vậy.

## 2. Làm một việc từ đầu tới cuối

1. **Hiểu khách của trang.** Viết ra được ba điều trước khi mở file: ai mở trang này, họ sợ hoặc chưa biết điều gì, xong việc thì họ làm gì (gọi, nhắn, đặt). Không trả lời được thì hỏi Tài một câu, đừng đoán.
2. **Sửa nhỏ thì làm thẳng.** Việc đổi bố cục, đổi cách tính tiền, thêm trang thì nói cách làm trong vài dòng rồi làm luôn. Chỉ dừng chờ trả lời khi đụng mục 6.
3. **Sửa đúng chỗ.** Chữ, giá, giờ nằm trong file dữ liệu; cách tính nằm trong file tính. Không gõ thẳng giá vào giao diện. Thêm một món, một chuyến thì tìm luôn chữ và lưới đang đếm sẵn ("Ba chuyến", `repeat(3`).
4. **Kiểm bằng máy, rồi nhìn bằng mắt.** `npm run build`, `npm run kiem`, mở hình trong `kiem/hinh/` ở bề ngang 390 và 1440, đủ ba mức chuyển động, soi như người khó tính, sửa, xem lại.
5. **Báo thật.** Cái gì đã chạy thử, cái gì chưa. Chưa chạy thì nói chưa chạy.

## 3. Thiết kế

**Một điểm nhấn, làm cho tới.** Mỗi trang có đúng một chỗ bấm vào thấy đã tay, và chỗ đó phải có ích thật cho người mua: tính ra tiền, thử được món hàng, biết có kịp ngày không. Hiệu ứng chỉ để đẹp thì không tính.

**Bố cục mọc ra từ món hàng.** Tiệm sơn thì lăn sơn, nhà may thì đường chỉ, tour ghe thì con sông. Đừng lấy khuôn có sẵn rồi đổi màu. Nhìn ba giây phải biết trang của ngành nào.

**Màn đầu tiên trên điện thoại** trả lời xong bốn câu: bán gì, ở đâu, giá cỡ nào, gọi ai.

**Màu và chữ.** Một màu chính rõ ràng, một màu nhấn cho nút, chữ đậm cùng họ màu. Mọi cặp chữ và nền đạt tương phản 4,5:1. Tối đa hai font, giấy phép OFL, file woff2 nằm trong kho. Thử chữ nhiều dấu ("Mộng", "Quẹt", "Đường", "Nguyễn") ở cỡ to nhất trước khi chốt.

**Hình.** Tự vẽ bằng SVG, canvas, CSS, hoặc ảnh thật của tiệm. Không lấy ảnh trên mạng. Chỗ dễ xấu nhất (bàn tay, bông hoa, con người) thì vẽ ở cỡ to, soi kỹ, rồi mới làm tiếp.

**Chi tiết.** Đủ trạng thái cho mọi thứ bấm được: rê chuột, đang bấm, đang chọn, khóa, trống, lỗi. Nút cao từ 44 px; riêng nút chọn mức chuyển động ở dòng trên cùng được nhỏ hơn, từ 24 px. Phím Tab đi được hết và luôn thấy viền.

**Đừng làm những thứ này**, chúng làm trang trông như làm bằng khuôn:
- Hàng ba thẻ giống hệt nhau có biểu tượng tròn ở trên.
- Dòng chữ hoa nhỏ giãn cách nằm trên mỗi tiêu đề.
- Đánh số 01, 02, 03 cho thứ không có thứ tự.
- Mảng màu loang mờ phía sau; nền kem đi với chữ có chân và màu đất nung.
- Mọi góc bo như nhau; mọi khối cùng trồi lên một kiểu khi cuộn.

**Chuyển động có ba mức** Nhiều, Vừa, Tắt cho người xem tự chọn (`public/chuyen-dong.js`). Mặc định Vừa; máy đặt giảm chuyển động thì Tắt. Tắt là đứng yên hẳn. Cả ba mức đủ nội dung như nhau.

## 4. Chữ viết

- Viết như người bán hàng miền Nam nói với khách: ngắn, cụ thể, có con số. Câu nào dán sang tiệm khác vẫn đúng thì bỏ.
- Không dùng: "giải pháp", "nâng tầm", "trải nghiệm", "đẳng cấp", "tận tâm", "uy tín hàng đầu". Không dấu gạch ngang dài.
- Nút ghi đúng việc nó làm: "Gửi qua Zalo", "Đặt chuyến", không phải "Tìm hiểu thêm".
- Báo lỗi thì nói luôn cách sửa: "Ngày này qua rồi, sớm nhất là 2/1."
- Tiền ghi 260.000đ. Ngày ghi 9/1/2027. Giờ tính theo giờ Việt Nam.
- Bản tiếng Anh viết lại cho người đọc tiếng Anh, không dịch từng chữ.

## 5. Kỹ thuật

- **Nhẹ.** Lần mở đầu dưới 1,2 MB. Hình tĩnh hiện trước, phần nặng (canvas, 3D) tải sau. Ra khỏi màn hình thì ngừng vẽ.
- **Tắt JavaScript** vẫn đọc hết và vẫn gọi được.
- **Từ 188 tới 1920 px** không tràn ngang.
- **Chặt.** `public/_headers` có CSP, không `unsafe-inline`. Muốn thêm nguồn ngoài thì hỏi.
- **Dữ liệu trong link** (`?chuyen=...`) là do người lạ gõ: đọc xong phải kiểm, sai thì bỏ qua. Chữ khách gõ chỉ đưa vào trang bằng `textContent`.
- **Tên biến, ghi chú, commit** bằng tiếng Việt theo mã đang có. Ghi chú nói vì sao, không kể lại mã làm gì.
- **Thêm thư viện là một quyết định:** nói tên và lý do, chờ đồng ý.

**Lỗi đã từng dính, đừng dính lại:**
- Đặt `immutable` cho `/_astro/` trong `_headers`: Cloudflare áp luôn cho trang 404, máy khách giữ bản lỗi một năm.
- Bỏ `cssTarget` trong `astro.config.mjs`: bộ nén gộp `animation-timeline` vào `animation`, hiệu ứng theo tay cuộn đứng im mà chỉ bản build mới bị.
- Khung cha của phần tử dùng `animation-timeline: view()` để `overflow: hidden`: cũng đứng im. Dùng `overflow: clip`.
- `display: grid` cho `fieldset` hoặc ô ngày mà quên `minmax(0, 1fr)`: tràn ngang ở màn hẹp.
- Ẩn một ô trong hàng lưới ở mức Tắt: ô kế bên nhảy vào cột của nó. Mức nào cũng phải mở ra xem.
- `label:hover span` thắng `:checked + span`: rê chuột lên ô đang chọn thì chữ chìm mất. Viết `label:hover input:not(:checked) + span`.
- Chỉ thử một bên: nhiều lỗi chỉ có ở bản build, cũng có lỗi chỉ có ở `npm run dev` (biến `let` dùng trước khi khai báo, bộ nén che mất). Kiểm trên `dist/`, rồi mở `npm run dev` xem console có sạch không.

## 6. Không tự làm khi chưa được đồng ý

- Đưa lên mạng (`wrangler deploy`), đẩy lên GitHub, đổi tên miền.
- Xóa dữ liệu, ghi đè file người khác đang sửa dở, chạy `git reset --hard`, `git clean`, `git push --force`.
- Đổi giá, số điện thoại, tên thương hiệu, hoặc hứa thêm điều gì với khách.
- Sửa hay bỏ bài kiểm để nó đạt. Bài kiểm hỏng thì tìm vì sao; thấy bài kiểm sai thì nói ra. Thêm bài kiểm cho phần mới, thêm số liệu mới vào bài cũ thì cứ làm.
- Ghi mật khẩu, khóa, thông tin khách vào mã, ghi chú, hay lịch sử Git.

**Nói thật với người xem:** không bịa đánh giá, giải thưởng, chứng nhận, số khách. Chỗ cần giấy tờ thật thì ghi rõ "chỗ này để giấy của tiệm".

## 7. Bản mẫu và web thật

Web trong kho này là **bản mẫu**: tiệm giả định, có dòng "Bản mẫu do Nguyễn Phát Tài làm" trên cùng, số điện thoại dạng `0900 000 xxx`, `noindex`, nút Zalo chỉ cho xem tin nhắn chứ không gửi. Thiếu số liệu cho bản mẫu thì điền số hợp lý theo những dòng đang có, ghi vào mục "Giả định" của README và nói ra khi báo xong.

Dựng web cho khách thật từ bản mẫu:
1. Xin khách: tên, số, địa chỉ, giờ mở cửa, bảng giá, ảnh thật, giấy tờ được phép công khai. Thiếu thì để trống và báo, không tự điền.
2. Thay hết số giả định. README có mục "Giả định" ghi chỗ nào là số giả.
3. Bỏ dòng bản mẫu ở đầu và chân trang, bỏ `noindex` ở thẻ meta và trong `_headers`.
4. Nối nút Zalo, form vào chỗ nhận thật, rồi tự gửi thử một lần.
5. Kiểm bằng `node kiem/chung.mjs --khach`.
6. Đổi màu, chữ, bố cục theo tiệm đó. Hai tiệm không được trông như anh em sinh đôi.

## 8. Làm một web mẫu mới

Lấy nguyên khung kỹ thuật từ một kho có sẵn: `package.json`, `astro.config.mjs`, `wrangler.jsonc`, `.gitignore`, `public/_headers`, `public/robots.txt`, `public/chuyen-dong.js` (đổi khóa lưu), `kiem/chung.mjs`, `kiem/axe.min.js`, `AGENTS.md`, `CLAUDE.md`. **Không** lấy bố cục, màu, font, câu chữ.

Mỗi web phải khác hẳn những web đã có:

| Kho | Ngành | Nhìn ra sao | Điểm nhấn |
|---|---|---|---|
| quai-web | shop túi | xanh rêu đậm | đặt hàng, có trang quản trị |
| de-web | shop giày | cam và đen | xoay giày 3D |
| moi-vo-web | homestay | đỏ, xanh, vàng của chiếu dệt | không JavaScript |
| mong-web | kệ gỗ | xanh ngọc | tháo ráp kệ 3D, chỉnh kích thước |
| quet-web | tiệm sơn | hồng cánh sen, sặc sỡ | lăn sơn cả trang, tính số thùng |
| ma-hong-web | nail | tím phấn | thử móng trên bàn tay |
| gao-web | nhà máy dừa | trắng lạnh, vàng chanh, nâu | trái dừa đi dọc dây chuyền |
| duong-kim-web | nhà may | xám xanh, đỏ rượu | đường chỉ khâu theo tay cuộn |
| lanh-lai-web | sửa máy lạnh | cam đào | chọn bệnh của máy, không JavaScript |
| tuoi-roi-web | hoa tươi | tối, bông rực lên | tự bó hoa, thấy giá liền |
| len-len-web | hoa len | vàng bắp, tím than | móc từng mũi, tính có kịp ngày |
| tach-ben-web | tour ghe | xanh lá dừa non, đỏ mũi ghe | kéo ghe đi thử, coi trăng |

Font đã dùng, đừng dùng lại: Archivo, Signika, Anybody, Be Vietnam Pro, Alfa Slab One, Commissioner, Asap, Dela Gothic One, Afacad, Sansita Swashed, Barlow, Saira Stencil One, Alegreya Sans, Noto Serif Display, Style Script, Familjen Grotesk, Phudu, Chonburi, Athiti, Mynerve, Baloo 2, Grandstander, Barlow Condensed, Rowdies, K2D.

## 9. Xong là khi nào

- [ ] `npm run build` sạch, `npm run kiem` không còn dòng HỎNG, `npm run dev` mở lên console sạch.
- [ ] Phần bấm riêng của trang có bài thử riêng trong `kiem/`.
- [ ] Đã mở hình ở 390 và 1440 ra xem, cả ba mức chuyển động (`kiem/hinh/`: không đuôi là Vừa, `-nhieu`, `-tat`).
- [ ] Có `public/chia-se.jpg` 1200 x 630, `public/favicon.svg`, trang 404.
- [ ] `README.md` nói đúng với mã: web này là gì, thiết kế theo ý nào, sửa ở file nào, số nào là giả định.
- [ ] Báo lại: làm gì, kiểm được bao nhiêu, cái gì chưa thử.
