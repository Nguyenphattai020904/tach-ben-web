// Mọi thứ của nhà ghe: thông tin, ba chuyến, giá, ghe, lời dặn. Sửa chữ và giá ở đây.
// Giá tính bằng đồng. Giờ là số phút tính từ 0 giờ.

export const NHA_GHE = {
  ten: "Tách Bến",
  sdt: "0900000433",
  ben: "Bến ghe công viên An Hội, Bến Tre",
  goi: "7 giờ sáng tới 9 giờ tối",
  web: "https://tour.nguyenphattai.id.vn/",
};

const g = (gio, phut = 0) => gio * 60 + phut;

/**
 * Ba chuyến.
 * theo: "moc" thì mọi giờ trong chuyến chạy theo giờ mặt trời mọc, "lan" theo giờ lặn, null là giờ cố định.
 *   moc_goc là giờ mọc hoặc lặn đã dùng khi viết các con số bên dưới.
 * ghe: tiền nguyên chiếc ghe nhỏ, có người lái và người dẫn. nguoi: tiền ăn uống, xuồng chèo, vé, tính từng người.
 * mo: cảnh hiện ra khi khách chọn chuyến đó.
 * tram: canh là cảnh vẽ (src/scripts/canh-ve.js), tu và toi là lúc ghé và lúc đi, dai là đoạn sông ghe trôi trong lúc đó.
 */
export const CHUYEN = [
  {
    id: "don-nang", ten: "Đón nắng", mot_cau: "Ra sông lúc còn tối, ăn sáng trên ghe, trưa là về.", theo: "moc", moc_goc: g(6), mo: "vam", ghe: 900000, nguoi: 110000,
    gom: "Cà phê, hủ tiếu, kẹo gói thử, xuồng chèo",
    tram: [
      { canh: "ben", ten: "Xuống ghe", tu: g(5, 15), toi: g(5, 25), y: "Mặc áo phao trước rồi mới rời bến. Trên ghe có cà phê nóng và mền mỏng, giờ này sông lạnh." },
      { canh: "vam", ten: "Ra vàm Hàm Luông", tu: g(5, 45), toi: g(6, 20), dai: 420, y: "Tắt máy, thả ghe trôi giữa sông coi mặt trời lên. Ngồi mạn trái là thấy trước." },
      { canh: "hu_tieu", ten: "Hủ tiếu ghe", tu: g(6, 40), toi: g(7, 15), y: "Ghe hủ tiếu cặp sát mạn, múc từng tô đưa qua. Ăn chay thì dặn trước một ngày." },
      { canh: "lo_keo", ten: "Lò kẹo dừa", tu: g(7, 40), toi: g(8, 25), y: "Coi thắng kẹo trên chảo lửa, tự gói vài viên. Kẹo còn ấm mới dẻo, mua hay không tùy bạn." },
      { canh: "rach", ten: "Chèo xuồng rạch dừa nước", tu: g(8, 45), toi: g(9, 35), dai: 700, y: "Qua xuồng ba lá, mỗi xuồng bốn khách, có người chèo. Lá che kín đầu nên nắng cũng mát." },
      { canh: "ben", ten: "Về bến", tu: g(10, 15), toi: g(10, 15), y: "Lên lại đúng bến lúc đi. Còn nguyên buổi trưa để chạy về nhà." },
    ],
  },
  {
    id: "tron-ngay", ten: "Trọn ngày", mot_cau: "Chèo xuồng, ăn cơm nhà vườn, đạp xe đường làng.", theo: null, moc_goc: 0, mo: "rach", ghe: 1700000, nguoi: 320000,
    gom: "Cơm trưa, dừa uống, trái cây, xuồng chèo, xe đạp",
    tram: [
      { canh: "ben", ten: "Xuống ghe", tu: g(8), toi: g(8, 10), y: "Từ Sài Gòn xuống cũng kịp. Gửi xe máy, xe hơi ngay bến." },
      { canh: "lo_keo", ten: "Lò kẹo dừa", tu: g(8, 40), toi: g(9, 25), y: "Coi thắng kẹo trên chảo lửa, tự gói vài viên. Kẹo còn ấm mới dẻo, mua hay không tùy bạn." },
      { canh: "rach", ten: "Chèo xuồng rạch dừa nước", tu: g(9, 45), toi: g(10, 40), dai: 700, y: "Qua xuồng ba lá, mỗi xuồng bốn khách, có người chèo. Lá che kín đầu nên nắng cũng mát." },
      { canh: "nha_vuon", ten: "Cơm trưa nhà vườn", tu: g(11, 5), toi: g(13, 20), y: "Cá lóc nướng, canh chua, rau hái sau nhà. Ăn xong có võng, ngủ một giấc tới hết nắng gắt." },
      { canh: "duong_lang", ten: "Đạp xe đường làng", tu: g(13, 40), toi: g(14, 50), y: "Đường bê tông nhỏ dưới bóng dừa, bằng phẳng. Có xe cho con nít và xe có ghế chở em bé." },
      { canh: "vam", ten: "Thả ghe trên Hàm Luông", tu: g(15, 15), toi: g(15, 45), dai: 420, y: "Tắt máy ngồi chơi, uống dừa. Gió lên rồi, ghe lắc nhẹ, ai say sóng thì ngồi giữa ghe." },
      { canh: "ben", ten: "Về bến", tu: g(16, 30), toi: g(16, 30), y: "Kịp chạy về Sài Gòn ăn cơm tối." },
    ],
  },
  {
    id: "dom-dom", ten: "Đom đóm", mot_cau: "Coi mặt trời lặn, ăn cơm chiều, tối ra hàng bần.", theo: "lan", moc_goc: g(17, 45), mo: "vam", ghe: 1100000, nguoi: 220000,
    gom: "Cơm chiều, nước uống, thuốc muỗi",
    tram: [
      { canh: "ben", ten: "Xuống ghe", tu: g(16, 30), toi: g(16, 40), y: "Mặc áo phao, thoa thuốc muỗi trước khi rời bến. Thuốc trên ghe có sẵn." },
      { canh: "vam", ten: "Mặt trời lặn ở vàm", tu: g(17, 15), toi: g(17, 55), dai: 420, y: "Tắt máy, thả ghe trôi giữa sông Hàm Luông. Mặt trời xuống bên kia cầu." },
      { canh: "nha_vuon", ten: "Cơm chiều nhà vườn", tu: g(18, 10), toi: g(19), y: "Cá kho tộ, canh chua, đèn dầu ngoài hiên. Nhà có phòng vệ sinh sạch, ghé trước khi đi tiếp." },
      { canh: "ban", ten: "Hàng bần đom đóm", tu: g(19, 20), toi: g(20, 5), dai: 620, y: "Tắt máy, tắt đèn, ngồi im chừng năm phút là mắt quen. Đừng rọi đèn pin lên cây, tụi nó tắt hết." },
      { canh: "ben", ten: "Về bến", tu: g(20, 45), toi: g(20, 45), y: "Có người cầm đèn đón ở bậc lên. Quán cháo cạnh bến còn mở." },
    ],
  },
];

export const NGUOI_IT = 2;
export const NGUOI_NHIEU = 20;
export const GHE = [
  { toi_da: 10, ten: "Ghe nhỏ", he_so: 1 },
  { toi_da: 20, ten: "Ghe lớn", he_so: 1.5 },
];

/** Xe đón ở Sài Gòn, hai chiều, giá cho cả nhóm. chay: phút chạy một chiều, tính dư. */
export const XE = {
  chay: 150,
  loai: [
    { toi_da: 6, ten: "xe 7 chỗ", gia: 1900000 },
    { toi_da: 15, ten: "xe 16 chỗ", gia: 2700000 },
    { toi_da: 20, ten: "xe 29 chỗ", gia: 3900000 },
  ],
};

export const COC = 0.3;

export const DAN = [
  { hoi: "Mưa thì sao?", dap: "Mưa rào thì thả bạt, đi tiếp. Mưa to hay gió lớn thì không ra sông: dời qua ngày khác hoặc trả lại đủ tiền cọc, bạn chọn." },
  { hoi: "Trên ghe có nhà vệ sinh không?", dap: "Không có. Cứ chừng một tiếng rưỡi là ghé bờ một lần, trạm nào có nhà vệ sinh thì người dẫn nói trước." },
  { hoi: "Có con nhỏ, có người lớn tuổi, đi được không?", dap: "Được. Bến có bậc và tay vịn. Lúc qua xuồng chèo phải bước xuống thấp, ai đau gối thì ngồi lại ghe lớn chờ ở đầu rạch." },
  { hoi: "Mang theo gì?", dap: "Dép có quai, nón, áo khoác mỏng cho chuyến sớm và chuyến tối. Điện thoại bỏ bao chống nước, trên ghe có sẵn vài cái." },
  { hoi: "Đổi ngày, hủy thì tính sao?", dap: "Báo trước một ngày thì đổi hay hủy đều không mất gì. Báo trong ngày thì nhà ghe giữ tiền cọc, vì đồ ăn đã mua." },
];
