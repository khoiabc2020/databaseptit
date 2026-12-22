(() => {
  const additions = {
    m_ch1: `
### Phân biệt thay đổi ở ba mức bằng ví dụ phòng đào tạo

| Thay đổi | Mức chịu tác động | Điều có thể giữ nguyên |
| --- | --- | --- |
| Thêm chỉ mục MaSV trên bảng DIEM | Mức trong | Bảng logic và truy vấn của ứng dụng |
| Tách bảng logic SINH_VIEN thành hai bảng và dùng khung nhìn ghép lại | Mức quan niệm | Cách ứng dụng cũ đọc dữ liệu qua khung nhìn |
| Cấp thêm khung nhìn thống kê cho giáo viên | Mức ngoài | Cấu trúc logic chung và cách lưu dữ liệu |
| Đổi nhãn “MaSV” thành “Mã sinh viên” trên màn hình | Giao diện ứng dụng | Tên cột, lược đồ và cách lưu trong DBMS |

Độc lập vật lý giúp ứng dụng tiếp tục dùng giao diện logic khi đổi tệp, cấu trúc lưu trữ hoặc chỉ mục. Độc lập logic giúp giữ giao diện bên ngoài khi cấu trúc logic chung thay đổi. Với khung nhìn ghép, khả năng đọc tương thích không mặc nhiên bảo đảm thao tác ghi cũng tương thích.

**Khách–chủ và tập trung–phân tán xét hai khía cạnh khác nhau.** Khách–chủ mô tả ai gửi yêu cầu và ai xử lý. Tập trung–phân tán mô tả dữ liệu được quản lý ở đâu. Một hệ thống có nhiều máy khách ở nhiều tỉnh vẫn có thể quản lý dữ liệu tại một địa điểm trung tâm.
`,
    m_ch5: `
### CTE thường và CTE đệ quy

CTE là kết quả trung gian có tên và chỉ tồn tại trong câu lệnh chứa WITH. Dùng CTE thường để chia một truy vấn dài thành các bước có thể đọc riêng, chẳng hạn gom doanh thu theo cửa hàng rồi xếp hạng. CTE đệ quy phù hợp khi số tầng chưa biết trước, như tìm toàn bộ nhân viên dưới quyền một quản lý.

Giả sử bảng NhanVien có các dòng (MaNV, QuanLy) lần lượt là (1, NULL), (2, 1), (3, 1), (4, 2). Truy vấn dưới đây lấy cây dưới quản lý 1, kể cả chính quản lý.

~~~sql
WITH RECURSIVE Cay AS (
    SELECT MaNV, 0 AS Cap
    FROM NhanVien WHERE MaNV = 1
    UNION ALL
    SELECT n.MaNV, c.Cap + 1
    FROM NhanVien AS n
    JOIN Cay AS c ON n.QuanLy = c.MaNV
)
SELECT MaNV, Cap FROM Cay ORDER BY Cap, MaNV;
~~~

| Vòng | Dòng mới | Nguồn |
| --- | --- | --- |
| 0 | (1, 0) | Truy vấn khởi đầu chọn quản lý 1 |
| 1 | (2, 1), (3, 1) | Nhân viên có QuanLy = 1 |
| 2 | (4, 2) | Nhân viên có QuanLy = 2 |
| 3 | Không có | Đệ quy dừng |

**Điều kiện dừng:** Mỗi vòng phải tiến thêm một cấp và cuối cùng không sinh dòng mới. Ví dụ giả định dữ liệu là cây không có chu trình. Nếu dữ liệu là đồ thị, cần theo dõi các nút đã đi qua trên đường hiện tại hoặc dùng một giới hạn độ sâu phù hợp với yêu cầu.
`,
    m_ch6: `
### Đọc kế hoạch thực thi và lọc theo khoảng chỉ mục

Cho DON_HANG(MaDH, MaKH, NgayLap) có chỉ mục ghép (MaKH, NgayLap). Bài toán là lấy đơn của khách 42 trong tháng 12/2026. MaKH được so bằng. NgayLap tạo khoảng liên tục trong nhóm MaKH = 42, nên truy vấn có thể tìm đầu khoảng rồi duyệt đến cận trên.

~~~sql
EXPLAIN
SELECT MaDH
FROM DON_HANG
WHERE MaKH = 42
  AND NgayLap >= '2026-12-01'
  AND NgayLap <  '2027-01-01';
~~~

| Dấu hiệu trong EXPLAIN | Cách đọc |
| --- | --- |
| key | Chỉ mục được chọn cho bước đọc |
| type = range | Có thể duyệt một hoặc nhiều khoảng khóa |
| rows | Số dòng ước tính phải xét, có thể lệch với thực tế |
| Extra = Using index | Bước này có thể lấy các cột cần dùng từ chỉ mục |
| type = ALL | Quét bảng, đôi khi có lợi khi phần lớn dữ liệu thỏa lọc |

Nếu thay các cận bằng YEAR(NgayLap) = 2026 AND MONTH(NgayLap) = 12, biểu thức áp dụng hàm lên cột khiến việc dùng phần NgayLap của chỉ mục thường khó hơn. Chỉ mục vẫn có thể hỗ trợ MaKH. Dùng cận trên loại trừ để bao gồm mọi giờ ngày 31/12 mà không cần biết độ chính xác của cột thời gian.

### Hai giao dịch cập nhật hai dòng vẫn có thể phá vỡ ràng buộc

Phòng trực có hai người A và B. Quy tắc yêu cầu luôn còn ít nhất một người trực. Với cơ chế đọc ảnh chụp và kiểm tra xung đột ghi trên từng dòng, hai giao dịch có thể diễn ra như sau.

| Bước | Giao dịch A | Giao dịch B |
| --- | --- | --- |
| 1 | Thấy A và B đang trực | Thấy A và B đang trực |
| 2 | Cho A nghỉ vì thấy B đang trực | Cho B nghỉ vì thấy A đang trực |
| 3 | Xác nhận thay đổi dòng A | Xác nhận thay đổi dòng B |

Kết quả có thể là cả hai đều nghỉ. Đây là **write skew**, vì mỗi giao dịch ra quyết định dựa trên dữ liệu giao dịch kia đang thay đổi. Hai giao dịch ghi hai dòng khác nhau nên kiểm tra ghi trùng dòng không bắt được.

Một cách xử lý là dùng mức cô lập khả tuần tự và chạy lại toàn bộ giao dịch nếu hệ quản trị báo lỗi tuần tự hóa. Cũng có thể khóa một dòng đại diện cho phòng trực trước khi đọc danh sách và áp dụng cùng quy tắc khóa cho mọi giao dịch thay đổi lịch. Điều kiện phải được kiểm tra lại sau khi lấy được khóa.
`
  };
  for (const [id, md] of Object.entries(additions)) {
    CSDL_DATA.theory.find(chapter => chapter.id === id).md += '\n\n' + md.replaceAll('~~~', '\x60\x60\x60');
  }
})();

(() => {
  const chapter = CSDL_DATA.theory.find(item => item.id === 'm_ch4');
  const [diagramSection, diagram] = chapter.md.match(/^### Sơ đồ minh họa trực quan[^\n]*\n\n(<svg[\s\S]*?<\/svg>)\n+---\n+/);
  const correctedDiagram = diagram
    .replace('CHƯA TỐI ƯU (Tốn RAM / I/O)', 'TÍCH ĐỀ-CÁC RỒI LỌC')
    .replace('ĐÃ TỐI ƯU (Giảm mạnh số dòng)', 'LỌC TRƯỚC KHI NỐI')
    .replace("σ MaMH='CSDL' ∧ Khoa='IT'</text>", "<tspan x=\"170\" y=\"94\">σ SV.MaSV = KQ.MaSV</tspan><tspan x=\"170\" y=\"105\">∧ MaMH='CSDL' ∧ Khoa='IT'</tspan></text>")
    .replace('π MaSV,Tên (', 'π MaSV,TênSV (');
  const explanation = [
    '### Cây đại số quan hệ trước và sau tối ưu',
    'Ví dụ tìm tên sinh viên khoa IT có kết quả môn CSDL. Trong hình, SV là SINHVIEN và KQ là KETQUA.',
    correctedDiagram,
    '| Thao tác | Lý do |',
    '|---|---|',
    '| Lọc Khoa và MaMH ở từng nhánh | Mỗi điều kiện chỉ dùng cột trong một quan hệ. Có thể áp dụng trước khi nối để giảm dòng trung gian. |',
    '| Nối theo MaSV | Cây bên trái kiểm tra SV.MaSV = KQ.MaSV sau tích Đề-các. Cây bên phải đưa điều kiện đó vào phép nối. |',
    '| Chiếu cột cần thiết | Giữ MaSV để nối và TênSV để lấy kết quả. Trong đại số quan hệ, phép chiếu loại các bộ trùng. |'
  ].join('\n\n').replace(/\|\n\n(?=\|)/g, '|\n');
  chapter.md = chapter.md.slice(diagramSection.length).replace(
    /(?:^|\n)(?:---\s*\n\s*)+### Sơ đồ minh họa trực quan[^\n]*\n\s*---\s*(?=### 1\. Ba bước xử lý)/,
    '\n\n' + explanation + '\n\n');
})();

(() => {
  const chapter = CSDL_DATA.theory.find(item => item.id === 'm_ch5');
  chapter.md = chapter.md
    .replace('số hàng $= \\|T_1\\| \\times \\|T_2\\|$', 'số hàng $= \\lvert T_1 \\rvert \\times \\lvert T_2 \\rvert$')
    .replace('Tổng hợp đầy đủ các phép `JOIN` trong SQL (SQL Phần 3 & Phần 4)', 'Các kiểu `JOIN` trong SQL')
    .replace('Nối $N$ bảng cần tối thiểu $N - 1$ điều kiện nối (tránh nối vòng tròn). Phải ghi rõ tiền tố bảng nếu trùng tên cột.',
      'Đặt điều kiện ghép trong `WHERE`. Thiếu điều kiện nối một bảng với phần còn lại có thể tạo tích Đề-các. Khóa ghép có thể cần so sánh nhiều cột.')
    .replace('**Không được** ghi tiền tố bảng trong `USING` (Oracle báo lỗi).',
      'Trong `USING`, liệt kê tên cột chung, không kèm tiền tố bảng.')
    .replace('dòng không khớp của **cả hai bảng `T1` và `T2`**. |',
      'dòng không khớp của **cả hai bảng `T1` và `T2`**. MySQL 8.4 không có cú pháp `FULL OUTER JOIN` trực tiếp. |');
})();

(() => {
  const chapter = CSDL_DATA.theory.find(item => item.id === 'm_ch5');
  chapter.md = chapter.md
    .replace('Truy vấn bên trong (*inner query*) thực thi trước (trừ truy vấn tương quan), kết quả làm đầu vào cho truy vấn ngoài (*outer query*). Có 5 dạng chính:',
      'Truy vấn con cung cấp một giá trị, một tập giá trị hoặc một bảng cho truy vấn ngoài. Truy vấn con tương quan tham chiếu cột từ truy vấn ngoài. Bộ tối ưu có thể chọn cách thực thi khác với cách viết. Có 5 dạng thường gặp:')
    .replace('Lớn hơn **mọi** giá trị (tương đương lớn hơn `MAX`).',
      'Lớn hơn **mọi** giá trị. Tập rỗng cho TRUE. Chỉ có thể thay bằng `> MAX(...)` khi tập có ít nhất một dòng và không có NULL.')
    .replace('Lớn hơn **ít nhất một** giá trị (tương đương lớn hơn `MIN`).',
      'Lớn hơn **ít nhất một** giá trị. Tập rỗng cho FALSE. Chỉ có thể thay bằng `> MIN(...)` khi tập có ít nhất một dòng và không có NULL.');
})();

(() => {
  const chapter = CSDL_DATA.theory.find(item => item.id === 'm_ch3');
  chapter.md = chapter.md
    .replace(/<text x="(?:64|108|150|192|236)" y="116" ([^>]+)>(1NF|2NF|3NF|BCNF|4NF)<\/text>/g,
      (_, attributes, label) => {
        const center = { '1NF':50, '2NF':98, '3NF':143, BCNF:190, '4NF':237 }[label];
        return '<text x="'+center+'" y="116" text-anchor="middle" '+attributes+'>'+label+'</text>';
      });
})();
