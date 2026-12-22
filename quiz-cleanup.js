(()=>{
  const banks=[CSDL_DATA.ptit250,CSDL_DATA.hutech356,CSDL_DATA.sqlMcq143];
  function revise(bank,number,question,options,answer,note){
    const item=banks[bank][number-1];
    Object.assign(item,{question:question||item.question,options,answer,note,corrected:true,verifiedNote:true});
  }
  // The excerpt for question 120 has no figure. Keep the option order so an
  // in-progress exam can resume at the same question.
  revise(0,120,'Cho ERD bên dưới. Khi chuyển sang lược đồ quan hệ, cần bao nhiêu bảng? Giả sử các thực thể có khóa riêng, không có thuộc tính đa trị.',banks[0][119].options,1,
    'Bốn thực thể tạo bốn bảng SACH, TAC_GIA, DOC_GIA và NHA_XUAT_BAN. Hai mối kết hợp N–M VIET và MUON tạo hai bảng trung gian. Với mối kết hợp 1–N XUAT_BAN, đặt khóa ngoại nhà xuất bản trong SACH. Tổng cộng có 6 bảng.');
  Object.assign(banks[0][119], {
    rebuilt: true,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 310" role="img"
      aria-label="Tác giả và Sách có quan hệ Viết N–M. Độc giả và Sách có quan hệ Mượn N–M. Nhà xuất bản và Sách có quan hệ Xuất bản 1–N."
      style="width:100%;max-width:760px;height:auto;display:block;margin:10px auto;background:#fff">
      <g stroke="#475569" stroke-width="2" fill="none">
        <path d="M210 64H277M415 64H436L550 153M210 155H277M415 155H550M210 246H277M415 246H436L550 157"/>
      </g>
      <g fill="#eff6ff" stroke="#2563eb" stroke-width="2">
        <rect x="24" y="37" width="186" height="54" rx="9"/>
        <rect x="24" y="128" width="186" height="54" rx="9"/>
        <rect x="24" y="219" width="186" height="54" rx="9"/>
        <rect x="550" y="128" width="186" height="54" rx="9"/>
      </g>
      <g fill="#fffbeb" stroke="#b45309" stroke-width="2">
        <path d="M277 64l69-31 69 31-69 31Z"/>
        <path d="M277 155l69-31 69 31-69 31Z"/>
        <path d="M277 246l69-31 69 31-69 31Z"/>
      </g>
      <g font-family="system-ui,sans-serif" font-size="19" font-weight="700" text-anchor="middle" dominant-baseline="middle">
        <g fill="#1e3a8a">
          <text x="117" y="64">TÁC GIẢ</text><text x="117" y="155">ĐỘC GIẢ</text>
          <text x="117" y="246">NHÀ XUẤT BẢN</text><text x="643" y="155">SÁCH</text>
        </g>
        <g fill="#78350f">
          <text x="346" y="64">VIẾT</text><text x="346" y="155">MƯỢN</text><text x="346" y="246">XUẤT BẢN</text>
        </g>
        <g fill="#9f1239" font-size="18">
          <text x="235" y="49">N</text><text x="515" y="110">M</text>
          <text x="235" y="140">N</text><text x="515" y="143">M</text>
          <text x="235" y="231">1</text><text x="515" y="202">N</text>
        </g>
      </g>
    </svg>`,
  });

  // Keep explanatory captions out of the diagram shown with the question.
  const answerCaption = /<text\b[^>]*>(?:Mô hình ER|Thuộc tính 'Ngày nhập học' nằm trên|Đáp án chuẩn|Thực thể yếu:|ROOM là thực thể yếu|1 User có nhiều Profile|N–M giữa Diễn viên và Phim|Cụ thể hóa \(ISA\)|Kế thừa ISA|ORDER_DETAIL là thực thể yếu|N–M giữa STUDENT &amp; COURSE|N–M giữa STUDENT & COURSE|Quan hệ đệ quy N–M|Phân hoạch Disjoint)[^<]*<\/text>/gu;
  for (const item of banks[0]) {
    if (item.svg) item.rebuilt = true;
  }
  for (const item of [...banks[0], ...CSDL_DATA.erd143]) {
    if (!item.svg) continue;
    item.svg = item.svg.replace(answerCaption, '');
  }

  function replaceAnswer(bank,number,option,note){
    const item=banks[bank][number-1];
    const options=item.options.slice();
    options[item.answer]=option;
    revise(bank,number,null,options,item.answer,note);
  }

  revise(0,2,'Cho SinhVien(MaSV, HoSV, TenSV) và KetQua(MaSV, MaMH, LanThi, Diem). Truy vấn nào chạy trên MySQL và trả mỗi sinh viên đạt điểm cao nhất môn CSDL đúng một lần, kể cả đồng hạng và thi nhiều lần?',[
    "SELECT s.MaSV, s.HoSV, s.TenSV FROM SinhVien s JOIN KetQua k ON s.MaSV=k.MaSV WHERE k.MaMH='CSDL' ORDER BY k.Diem DESC LIMIT 1",
    "SELECT DISTINCT s.MaSV, s.HoSV, s.TenSV FROM SinhVien s JOIN KetQua k ON s.MaSV=k.MaSV WHERE k.MaMH='CSDL' AND k.Diem=(SELECT MAX(Diem) FROM KetQua WHERE MaMH='CSDL')",
    "SELECT s.MaSV, s.HoSV, s.TenSV FROM SinhVien s JOIN KetQua k ON s.MaSV=k.MaSV WHERE k.Diem=(SELECT MAX(Diem) FROM KetQua)",
    "SELECT s.MaSV, s.HoSV, s.TenSV FROM SinhVien s JOIN KetQua k ON s.MaSV=k.MaSV WHERE k.MaMH='CSDL' ORDER BY k.Diem ASC LIMIT 1"
  ],1,'Tính MAX trong môn CSDL rồi so từng điểm với giá trị đó. Điều kiện bằng giữ đồng hạng. DISTINCT gộp nhiều lần thi đạt cùng điểm của một sinh viên.');
  revise(0,31,'Cho PhongBan(MaPB, TruongPhong) và NhanVien(MaNV, HoTen, MaPB). TruongPhong tham chiếu MaNV. Truy vấn nào trả mã phòng, mã nhân viên và họ tên của từng trưởng phòng đã được bổ nhiệm?',[
    'SELECT p.MaPB, n.MaNV, n.HoTen FROM PhongBan p JOIN NhanVien n ON p.TruongPhong=n.MaNV',
    'SELECT p.MaPB, n.MaNV, n.HoTen FROM PhongBan p JOIN NhanVien n ON p.MaPB=n.MaPB',
    'SELECT p.MaPB, n.MaNV, n.HoTen FROM PhongBan p CROSS JOIN NhanVien n',
    'SELECT p.MaPB, n.MaNV, n.HoTen FROM PhongBan p LEFT JOIN NhanVien n ON p.TruongPhong=n.MaNV WHERE n.MaNV IS NULL'
  ],0,'Điều kiện p.TruongPhong = n.MaNV tìm người được chỉ định làm trưởng phòng. Ghép theo MaPB lấy mọi nhân viên của phòng. Điều kiện IS NULL ở D tìm phòng chưa có người khớp.');
  replaceAnswer(0,50,'Trả cả TenSV và điểm trung bình của từng nhóm cùng tên có AVG(Diem) > 70.',
    'GROUP BY TenSV gom cả những sinh viên trùng tên. SELECT xuất hai cột. Nếu muốn một nhóm cho từng người, nhóm theo MaSV cùng TenSV.');
  const notIn=banks[0][61];
  revise(0,62,notIn.question.replace('Chọn câu trả lời đúng?', "Giả sử SinhVien chứa SV1 và SV2. KetQua chỉ có dòng của SV1 ở môn CSDL. So sánh hai kết quả."),notIn.options,0,
    'NOT IN loại SV1 và giữ SV2. NOT EXISTS bên dưới không tham chiếu dòng ngoài. Vì luôn có một dòng CSDL, điều kiện sai cho mọi sinh viên và kết quả rỗng.');
  replaceAnswer(0,63,'Với các mã môn có hơn 5 dòng kết quả, đếm các dòng có Diem > 40 và gom theo TenMH.',
    'Truy vấn con dùng COUNT(*) trên mọi dòng của từng mã môn. Truy vấn ngoài chỉ giữ điểm trên 40 và đếm số dòng, kể cả nhiều dòng của cùng một sinh viên. GROUP BY TenMH có thể gộp các mã môn trùng tên.');
  replaceAnswer(0,70,'SELECT p.TenSP FROM SanPham p WHERE p.MaSP IN (SELECT MaSP FROM DatHang GROUP BY MaSP HAVING COUNT(DISTINCT MaKH) >= 2)',
    'Đếm mã khách phân biệt theo sản phẩm. Hai đơn của cùng một khách chỉ tính một lần. Không giới hạn việc tìm ở riêng C01 và C02.');
  const average=banks[0][66];
  revise(0,67,average.question+' Dùng SQL Server và giả sử Diem khác NULL, MaSV trong KetQua tham chiếu SinhVien.',
    average.options,average.answer,'Nhóm theo sinh viên rồi so AVG(Diem) với mọi điểm trung bình nhóm bằng >= ALL. Giá trị bằng cực đại thỏa điều kiện, kể cả nhiều sinh viên cùng đạt.');
  const classSize=banks[0][67];
  revise(0,68,classSize.question+' Kết quả phải có cả lớp chưa có sinh viên. MaSV là khóa chính.',
    [...classSize.options.slice(0,2),'SELECT l.MaLop, l.TenLop, COUNT(s.MaSV) AS SiSo FROM Lop l LEFT JOIN SinhVien s ON l.MaLop=s.MaLop GROUP BY l.MaLop,l.TenLop',classSize.options[3]],2,
    'LEFT JOIN giữ cả lớp trống. COUNT(s.MaSV) bỏ dòng đệm chứa NULL và trả 0. COUNT(*) sẽ đếm dòng đệm thành 1.');
  replaceAnswer(0,74,'SELECT h.MaHang FROM HangHoa h WHERE NOT EXISTS (SELECT 1 FROM NhaCungCap n WHERE NOT EXISTS (SELECT 1 FROM CungUng c WHERE c.MaHang=h.MaHang AND c.MaNCC=n.MaNCC))',
    'Một mặt hàng được giữ khi không tìm được nhà cung cấp nào thiếu dòng tương ứng. Dòng cung ứng lặp không làm thay đổi kết quả. Khi tập nhà cung cấp rỗng, mọi mặt hàng thỏa điều kiện phổ quát.');
  const keys=banks[0][188];
  revise(0,189,'Cho một lược đồ có 5 thuộc tính và một khóa ứng viên K gồm 3 thuộc tính. Có bao nhiêu siêu khóa chứa K?',keys.options,2,
    'Mỗi tập chứa K là siêu khóa. Hai thuộc tính còn lại có thể chọn độc lập nên có 2² = 4 tập. Đề hỏi các siêu khóa chứa K, do lược đồ có thể có khóa ứng viên khác.');
  const decomposition=banks[0][228];
  revise(0,229,decomposition.question.replace('Phép phân rã đạt chuẩn:', 'Dạng chuẩn thấp nhất trong ba lược đồ con là gì? Giả sử thuộc tính nguyên tử.'),decomposition.options,0,
    'Trong ABEFH, từ AF suy ra B qua A → D và DF → BC. Hai khóa ứng viên là AEF và AFH. B ngoài khóa nhưng phụ thuộc AF, một phần thực sự của cả hai khóa, nên ABEFH chỉ đạt 1NF.');
  revise(0,109,'Để nối bằng theo khóa ngoại, điều kiện ON thường so sánh gì?',
    ['Tổng số cột của hai bảng','Toàn bộ các cột của cả hai bảng','Giá trị các cột khóa ngoại với khóa được tham chiếu','Số thứ tự các dòng trên đĩa'],2,
    'Ví dụ ON SinhVien.MaLop = Lop.MaLop. Hai cột cần so sánh tương thích và có thể khác tên. Một phép JOIN tổng quát có thể dùng điều kiện khác.');
  replaceAnswer(0,137,'Với mọi X → A không tầm thường trong F⁺, X là siêu khóa hoặc A thuộc ít nhất một khóa ứng viên.',
    'Kiểm tra tất cả khóa ứng viên. BCNF yêu cầu X là siêu khóa trong mọi trường hợp, còn 3NF cho phép A là thuộc tính khóa.');
  revise(0,185,'Lệnh SQL nào sửa giá trị tại các dòng đã tồn tại?',
    ['INSERT','UPDATE','DELETE','SELECT'],1,'UPDATE đặt giá trị mới cho cột bằng SET. WHERE chọn những dòng bị sửa.');
  revise(0,190,'Cho quan hệ H(N,K,M,E) và phụ thuộc hàm NK → ME. Nếu hai bộ trùng N và K, có thể kết luận gì?',
    ['Hai bộ được phép khác M','Hai bộ được phép khác E','Hai bộ cũng phải trùng M và E','N một mình luôn xác định M và E'],2,
    'Hai bộ trùng toàn bộ vế trái buộc trùng cả vế phải. Vì NKME gồm mọi thuộc tính của H nên NK là siêu khóa. Cần thêm kiểm tra tối thiểu để gọi NK là khóa ứng viên.');

  revise(1,30,'Điểm khác biệt về cấu trúc giữa mô hình dữ liệu mạng và mô hình phân cấp là gì?',
    ['Một bản ghi có thể tham gia nhiều liên kết, cho phép nhiều đường truy cập','Mỗi bản ghi con bắt buộc chỉ có một bản ghi cha','Mọi dữ liệu phải lưu trong một quan hệ phẳng','Truy cập bản ghi không thể đi qua các liên kết'],0,
    'Mô hình phân cấp tổ chức thành cây. Mô hình mạng biểu diễn các mối liên kết theo đồ thị và cho phép một bản ghi tham gia nhiều đường truy cập.');
  revise(1,53,'Thứ tự viết đầy đủ của các mệnh đề trong một truy vấn SELECT thông thường là gì?',[
    'SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY','SELECT, WHERE, FROM, GROUP BY, HAVING, ORDER BY',
    'SELECT, FROM, HAVING, GROUP BY, WHERE, ORDER BY','SELECT, FROM, GROUP BY, HAVING, WHERE, ORDER BY'
  ],0,'Phân biệt thứ tự viết và thứ tự xử lý logic. FROM rồi WHERE chạy trước bước gom nhóm. HAVING lọc nhóm, SELECT tạo cột kết quả và ORDER BY sắp xếp.');
  revise(1,211,'Câu nào cấp quyền SELECT trên bảng R cho người dùng U1?',
    ['GRANT ON R SELECT TO U1','GRANT SELECT ON R TO U1','GRANT SELECT FROM R TO U1','REVOKE SELECT ON R FROM U1'],1,
    'Với GRANT, thứ tự là quyền, ON đối tượng, TO người nhận.');
  revise(1,212,'Câu nào thu hồi quyền SELECT trên bảng R của U1?',
    ['REVOKE SELECT ON R FROM U1','REVOKE SELECT ON R TO U1','REVOKE ON R SELECT FROM U1','GRANT SELECT ON R TO U1'],0,
    'REVOKE ghi quyền trước, sau đó đối tượng và FROM người bị thu hồi.');
  revise(1,239,'Nếu X → Y đúng trên quan hệ R, điều gì xảy ra khi hai bộ trùng giá trị trên X?',
    ['Chúng luôn trùng mọi thuộc tính của R','Chúng có thể khác trên Y','Chúng bắt buộc khác Y','Chúng trùng trên Y'],3,
    'Phụ thuộc chỉ yêu cầu hai bộ trùng trên vế phải Y khi trùng toàn bộ vế trái X. Các thuộc tính khác vẫn có thể khác nhau.');
  revise(1,331,'Phép chiếu lên một tập con thuộc tính thực hiện thao tác nào?',
    ['Giữ các bộ thỏa một điều kiện','Nối mọi cặp bộ từ hai quan hệ','Thêm cột mới vào lược đồ','Giữ các thuộc tính đã chọn và loại bộ trùng theo ngữ nghĩa tập hợp'],3,
    'Chiếu cột Lop từ hai bộ (SV1,A) và (SV2,A) chỉ thu được một bộ (A) trong đại số quan hệ.');

  const cableQuestion='Cho bảng LAP_CAP(MaCap, MaViTri, TenCap, NgayLap) có khóa chính ghép (MaCap, MaViTri). Hệ thống chưa có bảng danh mục cáp. Có thể lưu một loại cáp mới nếu chưa có vị trí lắp đặt và không được tạo vị trí giả không?';
  const cableChoices=[
    'Không. MaViTri là một phần của khóa chính và chưa có giá trị.',
    'Có. Chỉ cần nhập MaCap và TenCap, để MaViTri là NULL.',
    'Không. TenCap phải khác tên của mọi dòng khác.',
    'Có. Khóa chính ghép cho phép một thành phần là NULL.'
  ];
  for(const id of [38,168]){
    revise(1,id,cableQuestion,cableChoices,0,
      'Mọi thành phần của khóa chính đều phải khác NULL. Chưa có MaViTri thì không thể thêm dòng vào bảng này. Đây là dị thường chèn. Tách LOAI_CAP(MaCap, TenCap) khỏi LAP_CAP(MaCap, MaViTri, NgayLap) để lưu danh mục trước và chỉ ghi lần lắp khi có vị trí.');
  }
  revise(1,67,'Cho CAP(MaCap, TenCap, Gia, MaNuoc, TenNuoc), với F = {MaCap → TenCap Gia MaNuoc TenNuoc, MaNuoc → TenNuoc}. Muốn lưu tên nước một lần và vẫn tra được nước sản xuất của từng loại cáp, nên tách thế nào?',
    ['CAP(MaCap, TenCap, Gia) và NUOC(MaNuoc, TenNuoc)','CAP(MaCap, TenCap, Gia, MaNuoc, TenNuoc) và NUOC(MaNuoc, TenNuoc)','CAP(MaCap, TenCap, Gia, TenNuoc) và NUOC(MaNuoc, TenNuoc)','CAP(MaCap, TenCap, Gia, MaNuoc) và NUOC(MaNuoc, TenNuoc)'],3,
    'Đưa MaNuoc → TenNuoc sang NUOC. Giữ MaNuoc trong CAP làm khóa ngoại để nối lại theo mã. A mất liên kết, B vẫn lưu tên nước lặp và C nối theo tên thay vì mã, có thể ghép sai khi tên trùng.');
  revise(1,165,'Bảng LAP_CAP gộp tên loại cáp và thông tin lắp đặt. Mỗi dòng lưu một lần lắp, không có bảng danh mục riêng. Điều gì có thể xảy ra nếu xóa lần lắp cuối cùng của một loại cáp?',
    ['Mọi vị trí khác bị xóa theo','Tên của loại cáp đó cũng biến mất khỏi dữ liệu','Hệ quản trị bắt buộc tạo một dòng thay thế','Khóa chính tự đổi thành TenCap'],1,
    'Thông tin tên cáp chỉ tồn tại trong các dòng lắp đặt. Xóa dòng cuối làm mất cả sự kiện lắp đặt lẫn thông tin danh mục. Đây là dị thường xóa.');
  revise(1,167,'Cho CAP(MaCap, MaNuoc, TenNuoc), F = {MaCap → MaNuoc, MaNuoc → TenNuoc}. Vì sao một bảng đạt 2NF vẫn có thể gặp dị thường chèn?',
    ['Mọi bảng ở 2NF đều cấm INSERT','Khóa MaCap phải gồm ít nhất hai cột','Chưa có loại cáp thì không thể lưu một nước mới trong bảng yêu cầu MaCap','TenNuoc luôn là khóa ứng viên'],2,
    'MaCap là khóa đơn nên bảng đạt 2NF khi các giá trị nguyên tử. MaNuoc → TenNuoc tạo phụ thuộc bắc cầu. Tách NUOC(MaNuoc, TenNuoc) cho phép nhập nước trước khi có loại cáp.');
  revise(1,170,'Đã tách LOAI_CAP(MaCap, TenCap) và LAP_CAP(MaCap, MaViTri, NgayLap), trong đó LAP_CAP.MaCap tham chiếu LOAI_CAP.MaCap. Muốn sửa tên của một loại cáp thì sửa ở đâu?',
    ['Một dòng trong LOAI_CAP','Từng dòng LAP_CAP tham chiếu loại cáp đó','Cả hai bảng phải cùng lưu và sửa TenCap','Chỉ sửa giá trị MaViTri'],0,
    'TenCap nằm trong bảng danh mục nên chỉ cập nhật một dòng theo MaCap. Khi truy vấn, nối qua MaCap để lấy tên mới cho mọi lần lắp đặt.');
  revise(1,253,'Một phép tách lược đồ được gọi là không mất thông tin khi điều kiện nào đúng với mọi thể hiện R thỏa F?',
    ['Nối tự nhiên các hình chiếu lên những lược đồ con thu lại đúng R','Phép nối có thể sinh bộ giả miễn là còn giữ đủ các bộ ban đầu','Chỉ cần nối lại đúng trên một dữ liệu mẫu','Mọi lược đồ con phải có cùng khóa chính'],0,
    'Nối hình chiếu luôn thu lại được các bộ gốc, nhưng có thể sinh thêm bộ giả. Tách không mất thông tin đòi hỏi phép nối bằng đúng R trên mọi dữ liệu thỏa F.');
  const fullDependencyQuestion='Cho lược đồ R(Số thứ tự, Mã lớp, Họ tên, Mã sinh viên, Mã khoa). F gồm (Số thứ tự, Mã lớp) → Họ tên, Mã sinh viên → Họ tên và Mã lớp → Mã khoa. Xét các phụ thuộc suy ra từ F, phụ thuộc nào là đầy đủ?';
  const fullDependencyChoices=[
    '(Số thứ tự, Mã lớp) → Họ tên',
    '(Số thứ tự, Mã lớp) → Mã khoa',
    '(Mã sinh viên, Mã lớp) → Họ tên',
    '(Mã sinh viên, Mã lớp) → Mã khoa'
  ];
  for(const id of [36,150]){
    revise(1,id,fullDependencyQuestion,fullDependencyChoices,0,
      'A đúng. Bỏ Mã lớp thì (Số thứ tự)⁺ không có Họ tên. Bỏ Số thứ tự thì (Mã lớp)⁺ chỉ thêm Mã khoa. B và D dư thuộc tính vì Mã lớp một mình đã xác định Mã khoa. C dư Mã lớp vì Mã sinh viên một mình đã xác định Họ tên.');
    banks[1][id-1].category='Phụ thuộc hàm';
  }
  revise(1,140,'Mỗi mã sinh viên xác định một họ tên, một địa chỉ và một số điện thoại trong bảng. Những người khác nhau có thể trùng họ tên dù địa chỉ và số điện thoại khác nhau. Phụ thuộc nào được bảo đảm?',
    ['Họ tên → Mã sinh viên','Họ tên → Địa chỉ','Họ tên → Số điện thoại','Mã sinh viên → Họ tên'],3,
    'Hai dòng cùng mã sinh viên buộc cùng họ tên. Hai sinh viên trùng họ tên vẫn có thể khác mã, địa chỉ và số điện thoại.');
  revise(1,143,'Quy tắc gia tăng của Armstrong viết trực tiếp như thế nào?',
    ['X → Y suy ra Y → X','X → Y suy ra X → YZ','X → Y suy ra YZ → XZ','X → Y suy ra XZ → YZ'],3,
    'Ghép cùng tập Z vào cả hai vế. Từ XZ → YZ có thể tách vế phải để nhận XZ → Y. Không được ghép Z tùy ý vào riêng vế phải.');
  revise(1,240,'Điều kiện nào xác định X → Y là phụ thuộc hàm đầy đủ?',
    ['Y phải có ít nhất hai thuộc tính','X và Y phải có thuộc tính chung','X → Y đúng và có một tập con thực sự của X cũng xác định Y','X → Y đúng và không có tập con thực sự nào của X xác định được Y'],3,
    'Tính X⁺ để kiểm tra Y, rồi bỏ lần lượt từng thuộc tính của X và tính bao đóng lại. Nếu có lần bỏ mà vẫn suy ra toàn bộ Y, phụ thuộc chưa đầy đủ.');
  revise(1,241,'Cho R(A,B,C,D) và F = {A → C, BC → D}. Phụ thuộc nào suy ra được và có vế trái tối thiểu để xác định vế phải?',
    ['AB → C','AB → A','BC → D','AC → D'],2,
    'B⁺ = {B} và C⁺ = {C}, nên BC → D là đầy đủ. A đã suy ra C, nên AB → C dư B. AB → A cũng dư B do phản xạ. (AC)⁺ không chứa D.');
  revise(1,247,'Điều kiện nào đủ để X là một khóa ứng viên của lược đồ R?',
    ['X có nhiều hơn một thuộc tính','X có mặt ở vế trái của ít nhất một phụ thuộc','X⁺ = R, kể cả khi một tập con thực sự của X cũng phủ R','X⁺ = R và không có tập con thực sự nào của X có bao đóng bằng R'],3,
    'Bao đóng phủ R chứng minh X là siêu khóa. Tính tối thiểu mới phân biệt khóa ứng viên. Ví dụ nếu A⁺ = R thì AB là siêu khóa, còn A là khóa ứng viên nếu ∅⁺ không phủ R.');
  revise(1,248,'Cho R(A,B,C) và F = {A → BC}. Tập nào là siêu khóa nhưng không phải khóa ứng viên?',
    ['C','AB','A','B'],1,
    '(AB)⁺ = {A,B,C}, nhưng bỏ B vẫn còn A⁺ = {A,B,C}, nên AB dư thuộc tính. A là khóa ứng viên. B và C không phủ R.');
  revise(1,260,'Trong mô hình quan hệ phẳng, dạng chuẩn 1NF yêu cầu điều gì ở giá trị các thuộc tính?',
    ['Mọi thuộc tính ngoài khóa phụ thuộc đầy đủ vào khóa ghép','Mỗi bảng chỉ được có một cột','Mỗi ô chứa một giá trị nguyên tử theo miền đã định','Mọi vế trái của phụ thuộc hàm đều là siêu khóa'],2,
    '1NF xét cấu trúc giá trị. Ví dụ danh sách nhiều số điện thoại trong một ô có thể được tách thành nhiều dòng. Phụ thuộc bộ phận và siêu khóa lần lượt là nội dung của các dạng chuẩn cao hơn.');
  for(const id of [262,352]){
    revise(1,id,'Một quan hệ đã ở 1NF sẽ vi phạm 2NF trong trường hợp nào?',
      ['Có thuộc tính ngoài khóa phụ thuộc vào tập con thực sự của một khóa ứng viên','Một thuộc tính khóa nằm trong khóa ghép','Mọi thuộc tính ngoài khóa phụ thuộc đầy đủ vào mọi khóa ứng viên','Có hai khóa ứng viên khác nhau'],0,
      'Nếu khóa là (MaSV, MaMH) nhưng MaSV đã xác định TenSV, TenSV phụ thuộc bộ phận vào khóa. Tách thông tin sinh viên khỏi bảng điểm để bỏ phụ thuộc này.');
  }
  revise(1,263,'Khi nào phụ thuộc không tầm thường X → A vi phạm 3NF?',
    ['X là siêu khóa và A ngoài khóa','X không phải siêu khóa và A không thuộc bất kỳ khóa ứng viên nào','A là thuộc tính khóa dù X không phải siêu khóa','X là siêu khóa và A là thuộc tính khóa'],1,
    '3NF chấp nhận phụ thuộc nếu X là siêu khóa hoặc A thuộc ít nhất một khóa ứng viên. Ví dụ A → B, B → C với khóa A làm B → C vi phạm 3NF vì B⁺ thiếu A và C ngoài khóa.');
  revise(1,264,'Cho CAP(MaCap, TenCap, Gia, MaNuoc, TenNuoc), và F = {MaCap → TenCap Gia MaNuoc TenNuoc, MaNuoc → TenNuoc}. Giả sử các giá trị nguyên tử. Dạng chuẩn cao nhất là gì?',
    ['BCNF','1NF','3NF','2NF'],3,
    'MaCap là khóa ứng viên đơn nên không có phụ thuộc bộ phận. MaNuoc xác định TenNuoc, nhưng MaNuoc không là siêu khóa và TenNuoc ngoài khóa. Quan hệ vi phạm 3NF và đạt 2NF.');
  revise(1,321,'Hoàn thành phát biểu. Một quan hệ ở 1NF sẽ vi phạm 2NF nếu có phụ thuộc X → A mà X là tập con thực sự của một khóa ứng viên và A thuộc nhóm nào?',
    ['Thuộc một khóa ứng viên','Không thuộc bất kỳ khóa ứng viên nào','Nằm trong X','Là một khóa ứng viên đơn'],1,
    '2NF cấm phụ thuộc bộ phận đối với thuộc tính ngoài khóa. A ngoài khóa nghĩa là A không thuộc bất kỳ khóa ứng viên nào.');
  for(const id of [139,319])revise(1,id,'Khi đánh giá chất lượng một phép tách lược đồ, điều kiện nào phải kiểm tra để tránh sinh bộ giả khi ghép các bảng con?',
    ['Mỗi bảng con có cùng số lượng thuộc tính','Nối tự nhiên các hình chiếu khôi phục đúng quan hệ gốc','Mọi bảng con đều có khóa một cột','Mỗi phụ thuộc hàm phải có vế phải chứa hai thuộc tính'],1,
    'Phép tách không mất thông tin khi nối các hình chiếu thu lại đúng quan hệ ban đầu với mọi thể hiện thỏa F. Bảo toàn phụ thuộc là tiêu chí riêng. Dạng chuẩn của từng bảng cũng cần xét riêng.');
  revise(1,320,'Cho bảng DIEM(MaSV, MaMH, TenSV, Diem) đã ở 1NF. Khóa là (MaSV, MaMH) và MaSV → TenSV. Dị thường cập nhật nào có thể xảy ra?',
    ['Không thể ghi điểm khác nhau giữa hai môn','Đổi tên sinh viên có thể phải sửa nhiều dòng điểm của sinh viên đó','Không thể lưu nhiều sinh viên đỗ cùng môn','Thay một điểm luôn sửa mọi điểm thuộc cùng môn'],1,
    'TenSV bị lặp ở từng dòng điểm. Nếu chỉ sửa một hàng, cùng mã sinh viên có thể xuất hiện với hai tên khác nhau. Tách SINHVIEN(MaSV, TenSV) lưu tên một lần.');
  revise(1,322,'Cho bảng Điểm(MaSV, MaMH, Diem) ở 2NF, khóa chính (MaSV, MaMH). Cột Diem được phép NULL. Khi thêm một hàng, điều kiện nào cần thỏa về NULL?',
    ['Cả MaSV và MaMH phải có giá trị','Chỉ Diem bắt buộc có giá trị','Có thể để MaSV NULL nếu MaMH đã có','Có thể để cả MaSV và MaMH NULL'],0,
    'Mọi thành phần của PRIMARY KEY đều phải khác NULL. Cột Diem ngoài khóa có thể NULL theo giả thiết. Đây là ràng buộc khóa của bảng SQL.');
  const intro=[
    [8,'Trong hệ CSDL khách–chủ, nhận định nào đúng về chi phí truyền thông?',
      ['Phụ thuộc khối lượng và tần suất dữ liệu trao đổi','Luôn giảm khi thêm máy khách','Luôn bằng không nếu cùng mạng LAN','Không liên quan đến cách ứng dụng truy vấn'],0,
      'Nhiều lượt truy vấn nhỏ có thể tăng thời gian đi lại trên mạng. Gom truy vấn hoặc lọc tại máy chủ giúp tiết kiệm lưu lượng trong trường hợp phù hợp.'],
    [13,'Một CSDL nghiệp vụ được quản lý tại một địa điểm và người dùng nhiều nơi truy cập qua mạng. Điều gì xác định đây là mô hình lưu trữ tập trung trong ví dụ?',
      ['Mỗi người dùng giữ một mảnh chính của CSDL','Dữ liệu do một địa điểm trung tâm quản lý','CSDL tách thành các mảnh do nhiều địa điểm quản lý','Mọi người dùng phải cùng ở cạnh máy chủ'],1,
      'Vị trí máy khách không quyết định dữ liệu tập trung hay phân tán. Một địa điểm trung tâm có thể dùng nhiều máy vật lý để xử lý hoặc dự phòng.'],
    [15,'Nhận định nào đúng về tài nguyên máy chủ khi có thêm nhiều máy khách truy vấn đồng thời?',
      ['Máy chủ có thể phải xử lý thêm kết nối, CPU hoặc I/O','RAM trên máy chủ luôn giảm khi số máy khách tăng','Dữ liệu tự chia đều sang máy khách mà không cần thiết kế','Số truy vấn đồng thời không ảnh hưởng đến tải máy chủ'],0,
      'Máy khách phát yêu cầu, máy chủ thực thi. Nhu cầu phần cứng phụ thuộc mức đồng thời, dữ liệu và truy vấn, nên không thể suy ra chi phí luôn giảm.'],
    [18,'Khai báo VARCHAR(30) cho cột HoTen chủ yếu đặt giới hạn nào?',
      ['Mỗi bản ghi chiếm đúng 30 byte','Bảng có tối đa 30 sinh viên','Giá trị trong cột có tối đa 30 ký tự','Họ tên được tự kiểm tra có đúng tên thật hay không'],2,
      'VARCHAR có độ dài biến đổi. Trong MySQL, 30 là số ký tự tối đa, số byte còn phụ thuộc bộ ký tự. Kiểu này không kiểm chứng tính đúng đắn ngoài đời của tên.'],
    [31,'Trong mô hình dữ liệu mạng, ứng dụng kiểu điều hướng thường tìm bản ghi liên quan bằng cách nào?',
      ['Chỉ duyệt xuống từ một gốc duy nhất','Đi theo các liên kết giữa những bản ghi','Sắp xếp dữ liệu theo vị trí trên màn hình','Luôn tính tích Descartes giữa mọi bản ghi'],1,
      'Các bản ghi có thể nối thành đồ thị. Đường đi cung cấp cách truy cập bản ghi liên quan và có thể khác với thứ tự lưu vật lý.'],
    [62,'DBA thêm một chỉ mục cho bảng SinhVien. Cấu trúc logic của bảng và truy vấn ứng dụng giữ nguyên. Đây là dạng độc lập dữ liệu nào?',
      ['Độc lập dữ liệu logic','Phân mảnh ngang','Toàn vẹn tham chiếu','Độc lập dữ liệu vật lý'],3,
      'Thay cách truy cập hoặc lưu trữ ở mức trong mà không sửa lược đồ logic là độc lập vật lý. Một truy vấn có thể được thực thi bằng chỉ mục mới hoặc bằng quét bảng.'],
    [69,'DBA tách bảng logic thành hai bảng nhưng dùng khung nhìn để ứng dụng cũ tiếp tục đọc đúng các cột và dữ liệu như trước. Đây là ví dụ về gì?',
      ['Độc lập dữ liệu logic','Độc lập dữ liệu vật lý','Khóa chia sẻ','Sao chép vật lý'],0,
      'Lược đồ quan niệm đã thay đổi, còn giao diện mức ngoài được giữ thông qua khung nhìn. Độc lập logic không đòi hỏi mọi thao tác ghi qua khung nhìn đều tự động hỗ trợ.'],
    [81,'Phát biểu nào mô tả đúng một cơ sở dữ liệu?',
      ['Tập dữ liệu liên quan được tổ chức theo cấu trúc để lưu trữ và khai thác','Tập lệnh điều khiển CPU','Một bản sao lưu bắt buộc phải có kích thước lớn','Một trình soạn thảo biểu mẫu'],0,
      'Ví dụ một bảng danh bạ với vài dòng vẫn có thể là dữ liệu có cấu trúc trong CSDL. Kích thước lớn không phải điều kiện định nghĩa.'],
    [84,'Bộ phận nào của DBMS chọn cách quét bảng hoặc dùng chỉ mục cho một truy vấn SELECT?',
      ['Bộ tối ưu hóa truy vấn','Giao diện nhập liệu','Bộ sinh dữ liệu mẫu','Công cụ vẽ ERD'],0,
      'Bộ tối ưu hóa so sánh chi phí các kế hoạch dựa trên chỉ mục và thống kê. Bộ thực thi sau đó chạy kế hoạch được chọn.'],
    [95,'Trong kiến trúc ba mức, lược đồ quan niệm mô tả nội dung nào?',
      ['Số trang đĩa phải đọc cho mỗi truy vấn','Một khung nhìn riêng của sinh viên','Cấu trúc logic chung như thực thể, liên kết và ràng buộc','Cách phân trang trên màn hình'],2,
      'Lược đồ quan niệm mô tả dữ liệu toàn hệ thống ở mức logic. Khung nhìn cho từng vai trò nằm ở mức ngoài, còn cấu trúc tệp và chỉ mục ở mức trong.'],
    [102,'Trong mô hình phân cấp dạng cây, bản ghi con trong cùng một cây có thể có bao nhiêu cha trực tiếp?',
      ['Nhiều cha trực tiếp','Chỉ đúng một cha trực tiếp','Không bao giờ có cha trực tiếp','Một cha cho mỗi truy vấn'],1,
      'Một cây có một nút gốc không có cha. Mỗi nút còn lại có đúng một cha trực tiếp. Mô hình mạng có thể biểu diễn nhiều đường liên kết tới cùng bản ghi.'],
    [104,'Trong cây Phòng ban → Nhân viên, tên kỹ năng K chỉ xuất hiện trong bản ghi phụ thuộc của một nhân viên và không có danh mục kỹ năng riêng. Khi xóa bản ghi phụ thuộc đó, điều gì xảy ra với K?',
      ['Bắt buộc xóa phòng ban','Bắt buộc chuyển K sang nhân viên khác','Tự tạo bản ghi danh mục K','Mất lần lưu K cuối cùng nếu không có bản ghi nào khác lưu kỹ năng này'],3,
      'Dữ kiện nằm duy nhất trong bản ghi bị xóa nên không còn trong dữ liệu hiện hành. Lưu danh mục kỹ năng riêng giúp giữ K ngay cả khi chưa gắn cho ai.'],
    [219,'Hai người dùng được cấp cùng một khung nhìn, và một trong hai được cấp thêm khung nhìn thống kê. Điều này có phù hợp với kiến trúc ba mức không?',
      ['Có. Một người có thể dùng nhiều khung nhìn và nhiều người có thể dùng chung một khung nhìn','Không. Một khung nhìn chỉ phục vụ một người','Không. Mỗi người chỉ được một khung nhìn','Chỉ phù hợp nếu mỗi khung nhìn lưu trong máy riêng'],0,
      'Khung nhìn mức ngoài phản ánh nhu cầu và quyền truy cập. Có thể dùng chung cho một nhóm và cấp thêm khung nhìn khác khi nhiệm vụ yêu cầu.'],
    [220,'Lược đồ nào thường mô tả cấu trúc logic chung mà các khung nhìn riêng được ánh xạ tới trong mô hình ANSI/SPARC?',
      ['Lược đồ trong','Lược đồ quan niệm','Lược đồ riêng cho từng cửa sổ ứng dụng','Danh sách tệp lưu trên đĩa'],1,
      'Mức quan niệm là lược đồ logic chung. Nhiều lược đồ ngoài có thể cung cấp các góc nhìn khác nhau trên dữ liệu chung.'],
    [221,'Với cùng một lược đồ logic, DBMS có thể đổi cách tổ chức tệp hoặc thêm chỉ mục không?',
      ['Không, vì một lược đồ logic chỉ có thể có một thiết kế lưu trữ khả dĩ','Có, miễn vẫn cung cấp đúng dữ liệu và ràng buộc ở giao diện logic','Không, trừ khi mọi truy vấn phải viết lại','Có, nhưng đổi chỉ mục luôn đổi nội dung bảng'],1,
      'Mức trong mô tả cách lưu đang được sử dụng và có thể thay đổi theo thời gian. Một chỉ mục mới có thể đổi kế hoạch truy vấn nhưng không đổi tập kết quả được SQL bảo đảm.'],
    [246,'Cho F = {A → B, B → C, A → C}. Phụ thuộc nào có thể bỏ mà vẫn suy ra cùng các phụ thuộc như F?',
      ['A → B','A → C','B → C','Không thể bỏ phụ thuộc nào'],1,
      'Tạm bỏ A → C vẫn có A → B rồi B → C để suy ra nó. Đây là phụ thuộc dư thừa. Thuộc tính thừa ở vế trái là phép kiểm tra khác, khi ta rút bớt một thành phần của vế trái.'],
    [282,'Sau khi hệ thống đã xác thực U là nhân viên, bước nào quyết định U có được UPDATE bảng điểm hay không?',
      ['Xác thực mật khẩu một lần nữa','Kiểm tra quyền UPDATE trên bảng điểm','Tạo khóa chính cho bảng điểm','Đổi định dạng lưu trữ bảng'],1,
      'Xác thực xác định danh tính. Phân quyền xác định người đó được thực hiện thao tác gì trên đối tượng nào. Có quyền SELECT chưa đồng nghĩa có quyền UPDATE.'],
    [290,'Trong kiến trúc ba mức, lược đồ ngoài cho giáo viên chỉ hiển thị điểm của lớp họ dạy. Các bảng và ràng buộc dùng chung của toàn trường thuộc mức nào?',
      ['Mức quan niệm','Mức ngoài của riêng giáo viên','Mức trong','Mức vật lý của thiết bị'],0,
      'Mức quan niệm mô tả toàn thể dữ liệu logic, kể cả các bảng không xuất hiện trong một khung nhìn cụ thể.'],
    [291,'Một ứng dụng đổi tiêu đề cột hiển thị từ “MaSV” thành “Mã sinh viên” mà tên cột và cách lưu bên trong DBMS giữ nguyên. Thay đổi xảy ra ở đâu?',
      ['Lược đồ vật lý','Giao diện trình bày của ứng dụng','Khóa chính của bảng','Chỉ mục của bảng'],1,
      'Nhãn hiển thị có thể đổi độc lập với tên cột trong CSDL. Ứng dụng hoặc bí danh AS trong truy vấn có thể cung cấp nhãn đó.']
  ];
  for(const [id,question,options,answer,note] of intro)revise(1,id,question,options,answer,note);
  for(const id of [73,151,314]){
    revise(1,id,'Cột thuộc khóa chính của một bảng SQL có được nhận NULL không?',
      ['Có nếu khóa gồm một cột','Không, mọi thành phần của khóa chính đều phải khác NULL','Có nếu các dòng còn lại có giá trị','Có nếu khóa gồm từ hai cột trở lên'],1,
      'PRIMARY KEY phải nhận diện từng hàng. Với khóa ghép (MaSV, MaMH), mỗi cột đều phải khác NULL và cả cặp phải duy nhất. Không áp dụng cùng lập luận cho mọi ràng buộc UNIQUE có cột cho phép NULL.');
  }
  const sql=(n,question,options,answer,note)=>revise(2,n,question,options,answer,note);
  sql(50,'Bảng Employees có ba dòng (1, An), (2, Bình), (3, NULL). SELECT COUNT(*) FROM Employees trả về bao nhiêu?',
    ['1','2','3','4'],2,'COUNT(*) đếm tất cả ba dòng. COUNT(HoTen) chỉ đếm hai tên khác NULL.');
  sql(64,'Chỉ mục trong cơ sở dữ liệu là gì?',
    ['Cấu trúc dữ liệu hỗ trợ tìm và truy cập dòng theo khóa tìm kiếm','Một cột bắt buộc có trong mọi bảng','Một bản sao đầy đủ của cơ sở dữ liệu','Một điều kiện CHECK'],0,
    'Chỉ mục B-tree lưu các giá trị khóa theo thứ tự để thu hẹp phạm vi đọc. Nó dùng thêm không gian và cần cập nhật khi thay đổi dữ liệu.');
  sql(92,'Mệnh đề nào chỉ ra một hoặc nhiều nguồn bảng cho truy vấn SELECT?',
    ['FROM','WHERE','HAVING','ORDER BY'],0,'FROM nêu các nguồn dữ liệu. Có thể kết hợp các nguồn bằng JOIN. WHERE lọc các dòng đã xác định từ nguồn.');
  replaceAnswer(2,94,"SELECT * FROM Contest WHERE ContestDate >= '2019-03-25'",'Dùng dạng ngày ISO YYYY-MM-DD để tránh phụ thuộc định dạng ngày của phiên.');
  replaceAnswer(2,98,'Quy định cách xử lý các hàng con liên quan khi giá trị khóa được tham chiếu thay đổi.',
    'ON UPDATE CASCADE chuyển giá trị khóa ngoại của hàng con theo khóa cha. RESTRICT ngăn đổi khóa cha nếu còn hàng tham chiếu.');
  sql(113,'Trong SQL Server, trigger DML khai báo AFTER DELETE chạy khi nào?',
    ['Trước khi SELECT đọc bảng','Sau khi lệnh DELETE thực hiện thành công','Khi mở kết nối','Chỉ khi DROP TABLE'],1,
    'Trigger phản ứng với câu lệnh xóa. Bảng logic deleted cho biết các dòng bị xóa. Trigger vẫn chạy trong giao dịch của câu lệnh.');
  sql(116,'Trong SQL Server, lệnh nào xóa một trigger DML tên trg_Log thuộc schema dbo?',
    ['DROP TRIGGER dbo.trg_Log','DELETE TRIGGER dbo.trg_Log','DROP TABLE dbo.trg_Log','DISABLE TRIGGER dbo.trg_Log'],0,
    'DROP TRIGGER xóa định nghĩa trigger. Tên trigger DML được xác định bằng schema và tên. DISABLE TRIGGER chỉ vô hiệu hóa trigger.');
  sql(118,'Trong SQL Server, trigger AFTER DELETE lấy ảnh cũ của các dòng đã xóa từ đâu?',
    ['Bảng logic inserted','Bảng logic deleted','Toàn bộ bảng gốc trước giao dịch','Một bảng thường tên Deleted tồn tại từ lúc tạo trigger'],1,
    'deleted là bảng logic chỉ dùng trong ngữ cảnh trigger. Nó chứa tất cả dòng bị DELETE và ảnh trước của các dòng bị UPDATE.');
  sql(120,'Trong SQL Server, cách nào ghép tiền tố tiếng Việt với biến số nguyên @A để in ra?',
    ["PRINT N'Giá trị ' & @A","PRINT N'Giá trị ' - @A","PRINT N'Giá trị ' + @A","PRINT N'Giá trị ' + CAST(@A AS nvarchar(12))"],3,
    'Toán tử + nối chuỗi sau khi đổi số nguyên thành nvarchar. Nếu cộng thẳng số nguyên, ưu tiên kiểu có thể khiến SQL Server cố chuyển tiền tố thành số.');
  sql(127,'Trong SQL Server, cách nào gọi thủ tục dbo.TimSinhVien với tham số @MaSV = 1?',
    ['SELECT dbo.TimSinhVien @MaSV = 1','CALL dbo.TimSinhVien(1)','EXEC dbo.TimSinhVien @MaSV = 1','ALTER dbo.TimSinhVien @MaSV = 1'],2,
    'EXEC hoặc EXECUTE gọi thủ tục. Cú pháp @MaSV = 1 truyền giá trị theo tên tham số.');
  replaceAnswer(2,128,'Chỉ trả về các cặp hàng thỏa điều kiện nối, kể cả khi điều kiện dùng bất đẳng thức.',
    'INNER JOIN có thể dùng ON A.Ma = B.Ma hoặc điều kiện như ON A.Gia > B.Gia. Cặp không thỏa điều kiện bị loại.');
  replaceAnswer(2,129,'Quy định hành động khi giá trị khóa được tham chiếu ở bảng cha bị cập nhật.',
    'CASCADE chuyển đổi giá trị khóa ngoại ở bảng con theo khóa cha, còn SET NULL chỉ phù hợp khi cột khóa ngoại chấp nhận NULL.');
  sql(131,'Khai báo tham số kiểu INT trong phần đầu CREATE PROCEDURE của SQL Server viết thế nào?',
    ['Ma INT','@Ma INT','DECLARE @Ma INT','VAR @Ma INT'],1,
    'Tham số thủ tục SQL Server đặt trực tiếp sau tên thủ tục, với tên bắt đầu bằng @ và theo sau là kiểu dữ liệu. DECLARE dùng tạo biến cục bộ trong thân lệnh.');
  sql(132,'Lệnh nào thêm cột NamSinh kiểu INT vào bảng SinhVien?',
    ['UPDATE SinhVien SET NamSinh = INT','ALTER TABLE SinhVien NamSinh INT','ALTER TABLE SinhVien ADD NamSinh INT','INSERT INTO SinhVien (NamSinh) VALUES (INT)'],2,
    'ALTER TABLE … ADD … thay đổi cấu trúc. INSERT và UPDATE chỉ thao tác trên các dòng hiện có hoặc thêm dòng mới.');
  replaceAnswer(2,135,'DECLARE @Ma INT;','DECLARE @Ma INT tạo biến cục bộ trong SQL Server. SET @Ma = 1 có thể gán giá trị cho biến sau đó.');
  sql(137,'Trong SQL Server, câu nào thay định nghĩa của thủ tục dbo.P đã tồn tại?',
    ['ALTER TABLE dbo.P AS SELECT 1','ALTER STORE PROCEDURE dbo.P AS SELECT 1','UPDATE PROCEDURE dbo.P AS SELECT 1','ALTER PROCEDURE dbo.P AS SELECT 1'],3,
    'ALTER PROCEDURE cập nhật định nghĩa của thủ tục có sẵn.');
  sql(140,'Câu nào thêm một hàng có Ma = 1 vào bảng T?',
    ['INSERT INTO T','INSERT INTO T (Ma) VALUES (1)','INSERT INTO VALUES (1)','INSERT VALUES (1) INTO T'],1,
    'INSERT INTO cần tên bảng và dữ liệu nguồn. Khi viết VALUES, tên cột và giá trị tương ứng theo vị trí.');
  sql(141,'Câu nào xóa cột GhiChu khỏi cấu trúc bảng T?',
    ['DELETE FROM T WHERE GhiChu IS NULL','ALTER TABLE T DROP COLUMN GhiChu','DROP TABLE T','UPDATE T SET GhiChu = NULL'],1,
    'DROP COLUMN bỏ định nghĩa cột và dữ liệu của cột. UPDATE chỉ thay giá trị, DROP TABLE xóa cả bảng.');
  sql(143,'Trong SQL Server, câu nào khai báo thủ tục dbo.P trả về một dòng chứa số 1?',
    ['CREATE PROCEDURE dbo.P AS SELECT 1','CREATE PROCEDURE dbo.P SELECT 1','CREATE PROCEDURE AS dbo.P SELECT 1','CREATE STORE PROCEDURE dbo.P AS SELECT 1'],0,
    'CREATE PROCEDURE đứng trước tên thủ tục. AS phân tách phần khai báo và thân thủ tục.');
  const [ptit, hutech, sqlMcq] = banks;
  revise(0,54,null,[...ptit[53].options.slice(0,3),'Không suy ra được H → P từ các phụ thuộc đã cho'],3,
    'H⁺ chỉ chứa H. Muốn áp dụng HI → D phải có cả I, nên chưa suy ra D và cũng chưa suy ra P.');
  revise(0,124,'Giả sử quan hệ đạt 1NF. Mỗi thuộc tính không khóa phụ thuộc hàm đầy đủ vào mọi khóa ứng viên. Quan hệ chắc chắn đạt ít nhất dạng chuẩn nào?',ptit[123].options,1,
    'Phụ thuộc đầy đủ vào mọi khóa ứng viên loại trừ phụ thuộc bộ phận, nên đạt 2NF. Vẫn cần kiểm tra phụ thuộc bắc cầu để kết luận 3NF.');
  revise(0,174,'Giả sử quan hệ đạt 1NF và mọi khóa ứng viên đều có đúng một thuộc tính. Quan hệ chắc chắn đạt ít nhất dạng chuẩn nào?',ptit[173].options,1,
    'Với bài toán chuẩn hóa thông thường, không có tập con khác rỗng của khóa đơn. Câu này giả sử không có phụ thuộc với vế trái rỗng, nên không có phụ thuộc bộ phận.');
  ptit[173].question=ptit[173].question.replace('Quan hệ chắc chắn','Giả sử không có phụ thuộc hàm với vế trái rỗng. Quan hệ chắc chắn');
  revise(0,230,'Quan hệ STUDENT(Sno, Sname, Cname, Cno) đã đạt 1NF. Hai khóa ứng viên là (Sno, Cno) và (Sname, Cname). Dạng chuẩn cao nhất có thể khẳng định chỉ từ dữ kiện này là gì?',ptit[229].options,2,
    'Mọi thuộc tính đều thuộc ít nhất một khóa ứng viên, nên điều kiện 3NF được thỏa. Muốn khẳng định BCNF còn phải kiểm tra vế trái của mọi phụ thuộc không tầm thường.');
  revise(0,236,ptit[235].question.replace('NguoiQL','MaTruongPhong').replace('cuả','của')+' Giả sử các giá trị nguyên tử và tập phụ thuộc đã cho là đủ để xét chuẩn hóa.',ptit[235].options,1,
    'MaNV là khóa đơn. MaPB → MaTruongPhong có vế trái không là siêu khóa và vế phải không thuộc khóa. Vì vậy đạt 2NF và vi phạm 3NF.');
  revise(1,64,'Mục tiêu của việc phân rã một quan hệ khi chuẩn hóa là gì?',[
    'Luôn làm mọi truy vấn chạy nhanh hơn',
    'Giảm dị thường dữ liệu và bảo đảm nối lại không mất mát',
    'Loại bỏ tất cả khóa ngoại',
    'Giảm số bảng trong mọi trường hợp'
  ],1,'Chuẩn hóa dùng các phụ thuộc để giảm dư thừa và dị thường. Phân rã cần nối không mất mát để khôi phục quan hệ gốc.');
  function reviseSqlId(id, question, options, answer, note) {
    const index = sqlMcq.findIndex(q => q.id === id);
    if (index < 0) throw new Error('Không tìm thấy câu SQL ' + id);
    revise(2,index+1,question,options,answer,note);
  }

  reviseSqlId(111,'Cho Sales(KhachHang, DonDatHang). Truy vấn SELECT KhachHang, COUNT(DonDatHang) FROM Sales GROUP BY KhachHang HAVING COUNT(DonDatHang) > 5 trả về gì?',[
    'Mỗi khách có hơn 5 dòng mang DonDatHang khác NULL, kèm số dòng đó.',
    'Mọi khách xuất hiện trong Sales, kể cả nhóm không đủ 6 dòng.',
    'Một dòng duy nhất đếm tổng số đơn của mọi khách.'
  ],0,'COUNT(DonDatHang) bỏ qua NULL và đếm theo từng nhóm khách. HAVING giữ các nhóm có số đếm lớn hơn 5.');
  reviseSqlId(131,'Mệnh đề ORDER BY dùng để sắp xếp các dòng kết quả theo chiều tăng hoặc giảm.',['Đúng','Sai'],0,
    'ORDER BY dùng ASC để tăng dần và DESC để giảm dần. Nếu bỏ hướng sắp xếp, mặc định là ASC.');
  reviseSqlId(215,'Trong truy vấn có GROUP BY, biểu thức sau HAVING được dùng để làm gì?',[
    'Lọc từng dòng đầu vào trước khi gom nhóm','Lọc nhóm dựa trên điều kiện','Đổi tên các cột kết quả','Sắp xếp kết quả theo chiều giảm dần'
  ],1,'HAVING giữ hoặc loại nhóm sau khi gom. WHERE lọc các dòng trước khi gom.');
  reviseSqlId(210,'Cho DonHang(CongTy, MaDon). SELECT CongTy, MaDon FROM DonHang ORDER BY CongTy trả về gì?',[
    'Mỗi công ty và tổng số đơn của công ty đó','Mỗi mã đơn duy nhất, bỏ cột công ty','Tên công ty và mã của từng dòng đơn hàng, sắp xếp theo tên công ty','Một dòng đại diện cho mỗi công ty'
  ],2,'Truy vấn chọn hai cột từ từng dòng, không có GROUP BY hay COUNT. ORDER BY chỉ đổi thứ tự hiển thị.');
  reviseSqlId(211,"Trong SQL Server, biểu thức LIKE 'A[BC]' khớp với giá trị nào?",[
    'AB và AC','Chỉ ABC','Mọi chuỗi bắt đầu bằng A','Chỉ A'
  ],0,'[BC] khớp với một ký tự B hoặc C ở đúng vị trí đó. Không có ký tự đại diện sau nhóm.');
  reviseSqlId(212,"Trong SQL Server, ký tự % trong mẫu LIKE 'A%' khớp với gì?",[
    'Đúng một ký tự sau A','Không hoặc nhiều ký tự sau A','Chỉ các chữ số sau A','Dấu phần trăm theo nghĩa đen'
  ],1,'% khớp chuỗi có độ dài bất kỳ, kể cả chuỗi rỗng. A, AB và ABC đều thỏa mẫu.');
  reviseSqlId(218,'Trong SQL Server, CREATE TRIGGER dbo.trg_Log ON dbo.DonHang AFTER DELETE AS BEGIN SET NOCOUNT ON; END làm gì?',[
    'Tạo một trigger cho mọi thao tác trên bảng','Thay đổi trigger đã tồn tại','Ngăn mọi lệnh DELETE trên bảng DonHang','Tạo một trigger AFTER DELETE trên bảng dbo.DonHang'
  ],3,'CREATE TRIGGER tạo trigger mới. AFTER DELETE đăng ký cho sự kiện DELETE. Thân lệnh này chỉ tắt thông báo số dòng chịu tác động.');
  reviseSqlId(27,'Trong SQL Server, tổ hợp nào gồm đủ ba kiểu nối ngoài?',[
    'INNER JOIN, LEFT JOIN, RIGHT JOIN','LEFT JOIN, INNER JOIN, FULL JOIN','CROSS JOIN, LEFT JOIN, FULL JOIN','LEFT OUTER JOIN, RIGHT OUTER JOIN, FULL OUTER JOIN'
  ],3,'Nối ngoài có ba kiểu theo phía được giữ lại: trái, phải hoặc cả hai phía. INNER JOIN chỉ giữ các cặp khớp.');
  const firstViolation=CSDL_DATA.onthiSets.chuanhoa.find(q=>q.id===33);
  firstViolation.note='A là khóa đơn. Lược đồ đạt 2NF. B → C vi phạm 3NF vì B không là siêu khóa và C không thuộc khóa. Do đó mức đầu tiên bị vi phạm là 3NF.';
  firstViolation.verifiedNote=true;
  const brokenMathErd = CSDL_DATA.erd143.find(q => q.id === '87aa45bc-a769-480e-860a-1af3e7191ede');
  Object.assign(brokenMathErd, {
    content:'<p>Một tác giả có thể dùng nhiều bút danh. Một bút danh tập thể có thể do nhiều tác giả dùng chung. ERD nối TÁC GIẢ với BÚT DANH bằng mối kết hợp SỬ DỤNG. Mối kết hợp này có lực lượng nào?</p>',
    note:'Một tác giả có thể liên kết tới nhiều bút danh. Một bút danh cũng có thể liên kết tới nhiều tác giả. Mối kết hợp là N–N.',
    verifiedNote:true
  });

  const erdCases = [
    [
      "Mỗi phòng ban có thể chưa có nhân viên. Mỗi nhân viên làm việc tại đúng một phòng. Trong ERD, chọn số nhân viên của mỗi phòng và số phòng của mỗi nhân viên.",
      [
        "0–N nhân viên và 1–1 phòng",
        "1–N nhân viên và 0–1 phòng",
        "0–1 nhân viên và 1–N phòng",
        "1–1 nhân viên và 1–1 phòng"
      ],
      0,
      "Phòng có thể có từ 0 đến nhiều nhân viên. Mỗi nhân viên thuộc đúng một phòng."
    ],
    [
      "Mỗi xe có thể chưa được gán chỗ đỗ. Mỗi chỗ có thể trống hoặc dành cho một xe. Quan hệ trong ERD có dạng gì?",
      [
        "1–N bắt buộc hai phía",
        "N–M tùy chọn hai phía",
        "1–1 tùy chọn hai phía",
        "1–1 và mọi xe phải có chỗ"
      ],
      2,
      "Mỗi phía có lực lượng từ 0 đến 1."
    ],
    [
      "Mỗi nhân viên có tối đa một quản lý trực tiếp và có thể quản lý nhiều cấp dưới. Chọn mô hình ERD phù hợp.",
      [
        "Hai thực thể độc lập đều tham gia bắt buộc",
        "Mối kết hợp đệ quy trên NHÂN VIÊN có hai vai quản lý và cấp dưới",
        "Mối kết hợp đệ quy 1–1",
        "Mối kết hợp N–M trên NHÂN VIÊN"
      ],
      1,
      "Quản lý và cấp dưới thuộc cùng tập thực thể. Mỗi cấp dưới có tối đa một quản lý."
    ],
    [
      "Mỗi lần kê thuốc có đúng một bác sĩ, một bệnh nhân, một thuốc và một liều. Một bác sĩ có thể kê cùng thuốc nhiều lần cho cùng bệnh nhân. Mô hình ERD nào giữ được liều từng lần?",
      [
        "Gắn liều vào THUỐC",
        "Gắn liều vào liên kết BÁC SĨ–THUỐC",
        "Chỉ giữ ba mối kết hợp đôi độc lập",
        "Dùng thực thể LẦN KÊ có định danh, mang liều và liên kết với ba thực thể"
      ],
      3,
      "Liều thuộc một lần kê cụ thể. Ba mối kết hợp đôi không phân biệt từng lần."
    ],
    [
      "Mỗi tài khoản phải thuộc ít nhất một trong hai nhóm CÁ NHÂN và KINH DOANH và có thể thuộc cả hai. Chọn ràng buộc chuyên biệt hóa trong ERD.",
      [
        "Toàn bộ và giao nhau",
        "Toàn bộ và loại trừ",
        "Một phần và giao nhau",
        "Một phần và loại trừ"
      ],
      0,
      "Mỗi tài khoản phải có lớp con. Cùng một tài khoản có thể xuất hiện ở hai lớp con."
    ],
    [
      "Trong ERD, số bản sao chỉ duy nhất trong phạm vi một đầu sách. Chọn cách mô hình hóa BẢN SAO.",
      [
        "Dùng số bản sao làm định danh toàn cục",
        "Dùng đầu sách làm thực thể yếu của bản sao",
        "BẢN SAO là thực thể yếu, số bản sao là khóa bán phần",
        "Dùng số bản sao làm thuộc tính của độc giả"
      ],
      2,
      "Cần cặp định danh đầu sách và số bản sao để xác định một bản sao."
    ],
    [
      "Một người có thể đăng ký nhiều địa chỉ. Mỗi địa chỉ gồm số nhà, đường, phường, tỉnh. Nếu biểu diễn Địa chỉ là một thuộc tính trong ERD thì loại nào phù hợp?",
      [
        "Đơn trị và đơn giản",
        "Đa trị và phức hợp",
        "Đơn trị và dẫn xuất",
        "Đa trị và dẫn xuất"
      ],
      1,
      "Mỗi người có nhiều địa chỉ và mỗi địa chỉ lại gồm nhiều thành phần."
    ],
    [
      "Một khách có thể đặt cùng một phòng nhiều lần. Mỗi lần có ngày nhận và ngày trả riêng. Chọn ERD giữ trọn dữ kiện.",
      [
        "Chỉ gắn ngày vào PHÒNG",
        "Chỉ gắn ngày vào KHÁCH",
        "Dùng thực thể LƯỢT ĐẶT có định danh riêng, mang ngày nhận và trả, liên kết tới khách và phòng",
        "Chỉ lưu khách gần nhất của mỗi phòng"
      ],
      2,
      "Ngày nhận và trả thuộc một lượt đặt cụ thể. Một cặp khách và phòng có thể có nhiều lượt khác nhau."
    ]
  ];
  for (const [index,[prompt,answers,answer,note]] of erdCases.entries()) {
    CSDL_DATA.erd143.push({
      id:'erd-audit-'+(index+1),content:'<p>'+prompt+'</p>',answers,answer,note,verifiedNote:true,difficulty:'Medium'
    });
  }
  // Tighten the stated assumptions and keep option positions stable for saved attempts.
  revise(0,87,'Cho R(B, K, Q, A, O) với F = {BK → QO, K → A, A → B}. Phụ thuộc hàm nào không suy ra được từ F?',[
    'K → AQO','B → KQO','AK → QO','K → B'
  ],1,'K → A → B, nên có cả B lẫn K để áp dụng BK → QO. K⁺ chứa A, B, K, O, Q. Vì vậy phương án A, C và D đều suy ra được. B⁺ chỉ chứa B nên không suy ra KQO.');
  revise(0,95,'Cho lược đồ Sach(TenSach, TacGia, NamXB, NhaXB). Không có ràng buộc nghiệp vụ nào khác. Phụ thuộc hàm nào luôn đúng chỉ từ lược đồ này?',ptit[94].options,0,
    'Theo luật phản xạ, nếu Y là tập con của X thì X → Y luôn đúng. Tên sách có thể trùng, một tác giả có thể làm việc với nhiều nhà xuất bản và một năm có thể có nhiều nhà xuất bản.');
  revise(0,97,'Giả sử STUDENT(Sno, Sname, Cname, Cno) đã đạt 1NF và có đúng hai khóa ứng viên (Sno, Cno) và (Sname, Cname). Dạng chuẩn cao nhất chắc chắn suy ra từ các dữ kiện này là gì?',ptit[96].options,3,
    'Tất cả thuộc tính đều thuộc một khóa ứng viên. Điều kiện 3NF vì vậy được thỏa, còn BCNF đòi hỏi kiểm tra vế trái của mọi phụ thuộc không tầm thường.');
  revise(0,98,'Cho R(A, B, C) ở 1NF với tập phụ thuộc hàm F = {A → B, A → C, B → C}. Dạng chuẩn cao nhất của R là gì?',[
    '2NF, chưa đạt 3NF','1NF, chưa đạt 2NF','3NF, chưa đạt BCNF','BCNF'
  ],0,'A là khóa ứng viên duy nhất. Khóa đơn nên không có phụ thuộc bộ phận. B → C vi phạm 3NF vì B không là siêu khóa và C không thuộc khóa.');
  revise(0,100,'Cho CungUng(MaNCC, MaHang, SoLuong). Truy vấn SQL nào tương đương với π_MaNCC(σ_SoLuong>35(CungUng)) theo ngữ nghĩa tập hợp?',ptit[99].options,3,
    'WHERE chọn các dòng có SoLuong > 35. SELECT DISTINCT MaNCC thực hiện phép chiếu và loại mã nhà cung cấp trùng.');

  function fixErdOption(id, prompt, option, note) {
    const q = CSDL_DATA.erd143.find(item => item.id === id);
    if (prompt) q.content = '<p>' + prompt + '</p>';
    if (option) q.answers[q.answer] = '<p>' + option + '</p>';
    Object.assign(q, { note, verifiedNote: true, corrected: true });
  }
  fixErdOption('2d74c394-814b-4722-8ec1-da9e7a2dbd02',
    'Cho STUDENT(SID, Email, Ten). SID là khóa chính. Theo quy tắc nghiệp vụ, mỗi sinh viên bắt buộc có Email và hai sinh viên khác nhau không dùng chung Email. Khi vẫn giữ SID làm khóa chính, phát biểu nào đúng?',
    'Email là một khóa ứng viên khác. Có thể dùng NOT NULL và UNIQUE để thực thi hai quy tắc của Email.',
    'Email định danh duy nhất từng sinh viên và không được để trống. Vì chỉ gồm một thuộc tính, Email là khóa ứng viên. SID vẫn là khóa chính đã chọn.');
  fixErdOption('fc62e6b7-5f51-4910-9b7c-af3782c5f10a',
    'Trong ERD, mỗi GIẢNG VIÊN bắt buộc có đúng một số CMND và không có hai giảng viên cùng số CMND. Số CMND thuộc loại thuộc tính nào?',
    null,'Số CMND xác định duy nhất một giảng viên, nên có thể dùng làm thuộc tính khóa theo các giả thiết đã cho.');
  fixErdOption('ae06431b-a32c-45c6-906f-e947b93f2ac1',
    'Cho R(A,B,C,D,E), F = {AB→C, C→D, D→E, E→C}. Trong các phương án sau, phân rã nào đạt BCNF, nối không mất mát và dùng ít lược đồ con nhất?',
    null,'C, D, E suy ra lẫn nhau nên CDE đạt BCNF. AB là khóa của ABC. Giao giữa hai lược đồ là C và C → DE, nên phép nối không mất mát. Phương án B cũng đạt BCNF và nối không mất mát, nhưng dùng ba lược đồ con.');
  fixErdOption('8728020a-3190-4476-88f3-e991eec78919',
    null,'{R1(B,D), R2(C,D), R3(A,C,E)}',
    'Tách theo D → B thành BD và ACDE, rồi tách ACDE theo C → D thành CD và ACE. Cả hai lần đều nối không mất mát. D là khóa của BD, C là khóa của CD, còn ACE không có phụ thuộc chiếu không tầm thường.');
  fixErdOption('023cc954-ce47-46cf-aa20-50bce7b5d3d4',
    'Cho R(A,B,C,D), F = {A→B, B→A, B→C}. Trong các phương án sau, phân rã nào đạt BCNF, nối không mất mát và dùng ít lược đồ con nhất?',
    null,'A và B đều là khóa trong ABC. BD không có phụ thuộc không tầm thường chiếu từ F. Khi nối ABC với BD, giao là B và B suy ra toàn bộ ABC. Phương án D cũng đạt hai điều kiện nhưng dùng ba lược đồ.');

  function fixAlgebra(id, prompt, change, note) {
    const q = CSDL_DATA.onthiSets.daisoquanhe.find(item => item.id === id);
    if (prompt) q.question = prompt;
    for (const [position, expression] of Object.entries(change)) q.options[position] = expression;
    Object.assign(q, { note, verifiedNote: true, corrected: true });
  }
  fixAlgebra(6,'Cho R(A,B) và S(B). Theo đại số quan hệ cơ bản, biểu thức nào trả về các bộ của R có B không xuất hiện trong S?',
    {1:'π_{A,B}(R ⋈ S)'},
    'Nối R với S để tìm những bộ có B khớp, rồi trừ chúng khỏi R để giữ các bộ không khớp.');
  const courseModel='Cho STUDENT(SID, Major, GPA), COURSE(CID, Title, Dept), ENROLL(SID, CID). CID là khóa của COURSE. Hai môn khác mã có thể trùng Title. ';
  fixAlgebra(11,courseModel+'Lấy Title của các môn khoa CS chưa có sinh viên ngành CS đăng ký.',
    {1:"π_Title(COURSE ⋈ (π_CID(σ_Dept='CS'(COURSE)) − π_CID(σ_Major='CS'(STUDENT) ⋈ ENROLL)))"},
    'Lấy mã các môn của khoa CS rồi bỏ mã các môn có sinh viên ngành CS đăng ký. Sau khi xác định đúng từng môn theo CID mới chiếu Title. Trừ trực tiếp trên Title có thể loại nhầm môn trùng tên.');
  fixAlgebra(17,courseModel+'Lấy Title của các môn khoa CS chưa có sinh viên nào có GPA > 3.5 đăng ký.',
    {1:"π_Title(COURSE ⋈ (π_CID(σ_Dept='CS'(COURSE)) − π_CID(σ_GPA>3.5(STUDENT) ⋈ ENROLL)))"},
    'Hiệu hai tập mã môn giữ các môn khoa CS chưa có lượt đăng ký của nhóm GPA > 3.5. Nối lại theo CID để lấy Title, kể cả khi hai môn trùng tên.');
  fixAlgebra(19,'Cho STUDENT(SID, Name), COURSE(CID, Title, Dept), ENROLL(SID, CID, Semester, Grade). Biểu thức nào trả về Name của sinh viên đăng ký môn có Title là Database?',
    {2:"π_Name(σ_Title='Database'(STUDENT ⋈ ENROLL))"},
    'Cần nối STUDENT với ENROLL theo SID và nối COURSE theo CID để có cả Name và Title. Sau đó lọc Title và chiếu Name.');
  fixAlgebra(21,'Cho COURSE(CID, Title, Dept) và ENROLL(SID, CID, Semester, Grade). CID là khóa của COURSE và Title có thể trùng. Biểu thức nào lấy Title của các môn chưa có lượt đăng ký?',
    {1:'π_Title(COURSE ⋈ (π_CID(COURSE) − π_CID(ENROLL)))'},
    'Tìm môn chưa có lượt đăng ký bằng hiệu trên CID. Chỉ chiếu Title sau khi nối với COURSE. Hai môn khác CID có thể cùng Title và chỉ một môn được đăng ký.');
  function reviseById(bank, id, question, options, note) {
    const source = CSDL_DATA[bank] || CSDL_DATA.onthiSets[bank];
    const q = source.find(item => item.id === id);
    if (!q) throw new Error('Không tìm thấy câu ' + bank + ':' + id);
    const optionKey = q.answers ? 'answers' : 'options';
    Object.assign(q, {
      [q.content ? 'content' : 'question']: question,
      [optionKey]: options || q[optionKey],
      note, verifiedNote: true, corrected: true
    });
  }

  // Keep option positions so saved attempts still refer to the same choice.
  const fdEdits = [
    [27, 'Cho D(H, K, I, Y, Z) với C = {HK → IZ, K → Y, Y → H}. Phụ thuộc hàm nào không suy ra được từ C?', ['HY → IZ', 'KZ → HI', 'HK → YH', 'K → H'],
      'Từ HY chỉ có H và Y nên không áp dụng được HK → IZ. Từ K suy ra Y rồi H, sau đó suy ra I và Z. Vì vậy ba phương án có K ở vế trái đều suy ra được.'],
    [41, 'Cho TT(Q, I, C, E, B) với F = {Q → EB, E → IC, QC → I}. Bao đóng của {I, E, B} theo F là tập nào?', ['{B, C, E, I}', '{B, C, E, Q}', '{C, E, I, Q}', '{B, E, I}'],
      'Bắt đầu với I, E, B. Dùng E → IC để thêm C. Không có phụ thuộc nào sinh Q nên bao đóng dừng ở {B, C, E, I}.'],
    [42, 'Cho TT(Q, K, J, U, H) với F = {Q → UH, U → KJ, QJ → K}. Bao đóng của {Q, U} theo F là tập nào?', ['{H, J, K, Q, U}', '{H, J, K, U}', '{H, K, Q, U}', '{J, K, Q, U}'],
      'Từ Q thêm H, từ U thêm K và J. Cùng với Q và U ban đầu, ta có đủ năm thuộc tính.'],
    [43, 'Cho TT(V, S, J, A, E, D, N) với F = {VS → DN, E → VSJ, JD → AN, ANJ → D, VNS → E}. Bao đóng của {V, S} theo F là tập nào?', ['{A, D, E, J, N, S, V}', '{D, E, J, N, S, V}', '{A, E, J, N, S, V}', '{A, D, E, J, N, V}'],
      'VS → DN thêm D và N. VNS → E thêm E. E → VSJ thêm J, rồi JD → AN thêm A. Bao đóng chứa đủ bảy thuộc tính.'],
    [55, 'Cho lược đồ B(Z, Q, A, N, C) với F = {ZQ → ANC, Z → C}. Tập thuộc tính nào là khóa ứng viên của B?', ['{Z}', '{Q}', '{Q C}', '{Z Q}'],
      'Z và Q không xuất hiện ở vế phải của phụ thuộc nào nên mọi khóa phải chứa cả hai. {Z, Q} suy ra A, N, C, nên bao đóng chứa đủ năm thuộc tính. Đây là khóa ứng viên duy nhất.'],
    [79, 'Cho Q(A, B, C, D) với F = {AB → CD, B → C, C → D}. Có thể bỏ phụ thuộc hàm nào mà vẫn suy ra được toàn bộ F?', ['AB → CD', 'B → C', 'C → D', 'Không thể bỏ phụ thuộc nào'],
      'Tạm bỏ AB → CD. Từ AB áp dụng B → C rồi C → D nên vẫn suy ra được C và D. Hai phụ thuộc còn lại không suy ra được từ phần còn lại nếu bỏ từng phụ thuộc ấy.'],
    [86, 'Cho R(A, B, C, D) với F = {A → BC, B → D, AB → D}. Có thể bỏ phụ thuộc hàm nào mà vẫn suy ra được toàn bộ F?', ['A → BC', 'B → D', 'AB → D', 'Không thể bỏ phụ thuộc nào'],
      'AB chứa B, vì vậy B → D đủ để suy ra AB → D.'],
    [224, 'Cho R(T, V, X, P, K) với F = {TV → X, XP → K, X → T, K → P}. Bao đóng của {T, V, K} theo F là tập nào?', ['{K, P, T, V}', '{K, P, T, V, X}', '{K, T, V, X}', '{K, T, V}'],
      'Từ T và V thêm X theo TV → X. Từ K thêm P theo K → P. Cùng với tập ban đầu, bao đóng chứa đủ năm thuộc tính.'],
    [225, 'Cho R(I, A, N, G, X) với F = {IA → NGX, I → X}. Tập thuộc tính nào là khóa ứng viên của R?', ['{I}', '{A X}', '{I A}', '{I X}'],
      'Không phụ thuộc nào sinh I hoặc A. Tập {I, A} chứa cả hai và suy ra N, G, X, nên là khóa ứng viên duy nhất.'],
    [231, 'Cho R(A, B, C) với F = {A → BC, A → C, B → C}. Có thể bỏ phụ thuộc hàm nào mà vẫn suy ra được toàn bộ F?', ['A → BC', 'A → C', 'B → C', 'Không thể bỏ phụ thuộc nào'],
      'Tách vế phải của A → BC cho ta A → C. Nếu bỏ A → BC thì không còn phụ thuộc nào sinh B từ A. Nếu bỏ B → C thì B chỉ suy ra được chính nó.'],
    [240, 'Cho R(B, F, D, H, I) với T = {B → HI, H → FD, BD → F}. Bao đóng của {B, H} theo T là tập nào?', ['{D, F, H, I}', '{B, D, F, H}', '{B, D, F, H, I}', '{B, F, H, I}'],
      'Từ B thêm I theo B → HI. Từ H thêm F và D theo H → FD. Bao đóng chứa đủ năm thuộc tính.'],
    [242, 'Cho R(C, A, M, I, Z) với T = {C → IZ, I → AM, CM → A}. Bao đóng của {A, I, Z} theo T là tập nào?', ['{A, C, I, M}', '{A, I, M, Z}', '{A, C, I, Z}', '{C, I, M, Z}'],
      'I → AM thêm M. Không có phụ thuộc nào sinh C, nên bao đóng là {A, I, M, Z}.'],
  ];
  for (const [id, prompt, choices, note] of fdEdits) reviseById('ptit250', id, prompt, choices, note);
  reviseById('phuthuocham',25,'Cho R(A, B, C, D, E) với F = {ABC → D, AB → D, D → E}. Trong vế trái của ABC → D, thuộc tính nào có thể bỏ mà vẫn suy ra D từ tập còn lại?',[
    'A', 'B', 'C', 'Không có thuộc tính nào'
  ],'Bỏ C còn AB, nên áp dụng được AB → D. Bỏ A chỉ còn BC, bỏ B chỉ còn AC. Hai tập đó đều không suy ra được D.');
  reviseById('chuanhoa',30,'Cho R(A, B, C, D) ở 1NF với F = {A → B, B → C, C → D}. Dạng chuẩn cao nhất của R là gì?',null,
    'A là khóa ứng viên duy nhất nên không có phụ thuộc bộ phận của thuộc tính ngoài khóa. B → C có vế trái không là siêu khóa và vế phải ngoài khóa, nên R đạt 2NF nhưng chưa đạt 3NF.');
  reviseById('ptit250',82,'Cho Q(A, B, C, D, E, G, H) ở 1NF với F = {C → AB, D → E, B → G}. Dạng chuẩn cao nhất của Q là gì?',null,
    'C, D, H đều không xuất hiện ở vế phải. Tập {C, D, H} suy ra mọi thuộc tính và là khóa ứng viên duy nhất. D → E cho thấy E phụ thuộc vào một phần của khóa, nên Q chưa đạt 2NF.');
  reviseById('ptit250',54,'Cho N(H, I, D, P) và F = {HI → D, D → P}. Kết luận nào đúng về H → P?',null,
    'H⁺ = {H}. Cần cả H và I để áp dụng HI → D rồi mới suy ra P. Từ riêng H không suy ra P.');
  reviseById('ptit250',188,'Cho R(A, B, C) và F = {A → B, B → C}. Thuộc tính đơn nào là khóa ứng viên của R?',[
    'C','B','A','Không có khóa ứng viên gồm một thuộc tính'
  ],'A⁺ = {A, B, C}. B⁺ không có A, còn C⁺ chỉ có C.');
  reviseById('hutech356',138,'Trong quan hệ SinhVien, hai dòng cùng MaSV luôn có cùng HoTen. Loại ràng buộc nào biểu diễn trực tiếp quy tắc này?',[
    'Phụ thuộc hàm MaSV → HoTen','Ràng buộc miền của HoTen','Ràng buộc độ dài của MaSV','Phụ thuộc hàm HoTen → MaSV'
  ],'MaSV là vế xác định. Hai dòng cùng họ tên vẫn có thể thuộc hai sinh viên khác nhau.');
  reviseById('hutech356',269,'Cho R(A,B) và S(A,B) khả hợp theo ngữ nghĩa tập hợp. R ∩ S gồm những bộ nào?',[
    'Mọi bộ thuộc R hoặc S','Các bộ chỉ có trong R','Các bộ chỉ có trong S','Các bộ xuất hiện trong cả R và S'
  ],'Một bộ thuộc giao khi nó đồng thời thuộc cả R và S. Lược đồ kết quả vẫn gồm A và B.');
  reviseById('hutech356',277,'Mục tiêu của việc viết lại một biểu thức đại số quan hệ trong tối ưu hóa truy vấn là gì?',[
    'Giữ nguyên kết quả trên mọi đầu vào hợp lệ và tìm cách giảm chi phí thực hiện','Giảm số toán tử bằng mọi giá, kể cả khi đổi kết quả','Giảm số cột đầu ra dù truy vấn yêu cầu chúng','Thay đổi dữ liệu lưu trữ để truy vấn cũ chạy nhanh hơn'
  ],'Các phép biến đổi giữ nguyên ngữ nghĩa của truy vấn. Chi phí có thể giảm nhờ ít bộ trung gian, ít I/O hoặc ít phép xử lý hơn.');
  const authorEducation=CSDL_DATA.onthiSets.anhxa.find(q=>q.id===14);
  const authorOptions=authorEducation.options.slice();
  authorOptions[0]='AUTHOR(AuthorID PK, Name); AUTHOR_EDUCATION(AuthorID FK→AUTHOR, Degree, University, Year, PK(AuthorID,Degree,University,Year)); BOOK(BookID PK, Title); WRITES(AuthorID FK→AUTHOR, BookID FK→BOOK, PK(AuthorID,BookID)); CONTRIBUTION(AuthorID, BookID, Role, Percentage, FK(AuthorID,BookID)→WRITES, PK(AuthorID,BookID,Role))';
  reviseById('anhxa',14,'Author có nhiều bộ học vấn (Degree, University, Year), có thể lặp cùng bằng và trường ở năm khác. Author viết Book theo quan hệ N–N. Một lượt viết có thể chưa có đóng góp chi tiết; mỗi vai trò trong một lượt có tối đa một tỷ lệ. Chọn lược đồ quan hệ đầy đủ.',authorOptions,
    'Giữ WRITES độc lập để lưu cả lượt viết chưa có chi tiết. CONTRIBUTION tham chiếu cặp khóa của WRITES. Khóa của AUTHOR_EDUCATION gồm cả Year để phân biệt các bộ học vấn khác năm.');
  reviseById('hutech356',298,'Trong mô hình mạng kiểu CODASYL, giả sử mỗi kiểu liên kết tập hợp có một bản ghi chủ và nhiều bản ghi thành viên. Muốn biểu diễn nhiều nhân viên làm nhiều dự án thì chọn cách nào?',[
    'Mỗi dự án chỉ có một nhân viên','Lưu danh sách dự án dưới dạng một cột chuỗi trong nhân viên','Dùng bản ghi THAM_GIA làm trung gian, liên kết một–nhiều từ NHÂN_VIÊN và DỰ_ÁN tới THAM_GIA','Dùng chung mã nhân viên và mã dự án làm một mã đối tượng'
  ],'Mỗi bản ghi THAM_GIA thuộc đúng một nhân viên và một dự án. Từ hai phía đều có thể có nhiều bản ghi tham gia.');
  reviseById('hutech356',233,'Với tập thuộc tính X và Y, luật phản xạ Armstrong phát biểu điều gì?',[
    'Nếu X ⊆ Y thì X → Y','Nếu X và Y giao nhau thì X → Y','Nếu Y ⊆ X thì X → Y','Nếu X → Y thì Y → X'
  ],'Hai bộ giống nhau trên X sẽ giống nhau trên mọi thuộc tính của tập con Y.');
  reviseById('ptit250',186,'Cho T(A,B,C) và F = {A → B, B → C}. Tách T thành R(A,B) và S(B,C) bằng phép chiếu. Phép nối tự nhiên của R và S có tính chất gì?',[
    'Có thể sinh bộ giả dù B → C luôn đúng','Luôn mất một phần dữ liệu gốc','Nối không mất mát','Chỉ nối không mất mát khi C → A'
  ],'Giao của hai lược đồ là {B}. Vì B xác định toàn bộ S(B,C), phép tách hai thành phần nối không mất mát.');
  reviseById('hutech356',235,'Với phụ thuộc hàm A → B, kết luận nào áp dụng đúng luật gia tăng Armstrong với tập thuộc tính C?',[
    'AC → BC','A → BC','B → AC','AC → A, và đây là kết luận của phép gia tăng A → B'
  ],'Thêm C vào hai vế của A → B cho AC → BC. AC → A đúng do phản xạ, nhưng không phải kết quả của phép gia tăng đang hỏi.');
  reviseById('hutech356',293,'Bảng SINH_VIEN quy định NgaySinh phải là giá trị kiểu DATE, đồng thời các dòng có cùng MaSV phải có cùng HoTen. Hai quy tắc lần lượt thuộc loại nào?',[
    'Phụ thuộc hàm và ràng buộc miền','Phụ thuộc hàm và khóa ngoại','Khóa ngoại và ràng buộc miền','Ràng buộc miền và phụ thuộc hàm'
  ],'Kiểu DATE giới hạn miền giá trị của NgaySinh. Quy tắc thứ hai là MaSV → HoTen.');
  reviseById('hutech356',312,'Tập thuộc tính X của lược đồ R xác định hàm tất cả thuộc tính của R. X được gọi là gì?',[
    'Khóa ngoại','Siêu khóa','Thuộc tính dẫn xuất','Khóa ứng viên trong mọi trường hợp'
  ],'Mọi tập thuộc tính có bao đóng bằng R đều là siêu khóa. Muốn là khóa ứng viên còn phải tối thiểu.');
  reviseById('hutech356',340,'Hai biểu thức đại số quan hệ được gọi là tương đương khi nào?',[
    'Trả cùng một quan hệ kết quả trên mọi bộ dữ liệu đầu vào hợp lệ','Trả cùng kết quả trên một bộ dữ liệu mẫu bất kỳ','Có cùng số toán tử','Có cùng thời gian thực hiện trên một máy'
  ],'Tương đương là tính chất của kết quả trên mọi đầu vào hợp lệ, không phụ thuộc vào kế hoạch thực hiện.');
  reviseById('hutech356',270,'Cho hai quan hệ khả hợp R và S. Theo ngữ nghĩa tập hợp, R − S chứa những bộ nào?',[
    'Mọi bộ của cả hai quan hệ','Các bộ của S không có trong R','Các bộ xuất hiện trong cả hai quan hệ','Các bộ của R không xuất hiện trong S'
  ],'Hiệu có hướng: lấy các bộ thuộc R rồi bỏ các bộ cũng có trong S.');
  reviseById('ptit250',113,'Giả sử R(K, W, U, I, Z) đạt 3NF và có khóa ứng viên duy nhất {K, W}. Phụ thuộc hàm nào không thể đúng nếu lược đồ vẫn đạt 3NF?',[
    'KW → U','UI → Z','KW → W','KW → I'
  ],'Nếu UI → Z thì UI⁺ chỉ có thể phủ toàn bộ R nếu UI còn suy ra K và W. Một siêu khóa phải chứa khóa ứng viên duy nhất KW, nhưng UI không chứa KW. Z không thuộc khóa, nên UI → Z vi phạm 3NF.');
  reviseById('hutech356',162,'Trong chuẩn hóa dựa trên 2NF, 3NF và BCNF, loại ràng buộc nào mô tả việc một tập thuộc tính xác định giá trị của tập thuộc tính khác?',[
    'Ràng buộc miền','Phụ thuộc hàm','Ràng buộc kiểm tra cú pháp SQL','Chỉ mục vật lý'
  ],'Phụ thuộc hàm X → Y nghĩa là các bộ giống nhau trên X phải giống nhau trên Y.');
  reviseById('anhxa',7,'ERD: Employee(1) — has — Dependent(N). Mỗi Dependent là thực thể yếu, được phân biệt bằng DepName trong phạm vi một Employee. Chọn lược đồ đúng.',null,
    'EID là khóa của Employee. Khi ghép với khóa bán phần DepName, cặp (EID, DepName) định danh được Dependent.');
  const roleMapping=CSDL_DATA.erd143.find(q=>q.id==='2ec413f5-b53f-4295-a4e7-e6946436be7b');
  reviseById('erd143',roleMapping.id,'<p>Mỗi cặp bác sĩ–phòng khám có một vai trò cố định, và có thể chưa có ca làm hoặc có nhiều ca làm. Chọn cách ánh xạ giữ vai trò ở một chỗ và lưu đầy đủ các ca làm.</p>',null,
    'Một dòng WORKS_AT lưu vai trò của cặp bác sĩ–phòng khám. WORK_SCHEDULE lưu các ca làm riêng và tham chiếu cặp khóa của WORKS_AT. Cặp chưa có lịch vẫn lưu được.');
  reviseById('erd143','7ed98439-e3c9-4e43-8e16-fdc160f816a3',
    '<p>Mỗi nhân viên có thể có nhiều người phụ thuộc. Mỗi người phụ thuộc thuộc một nhân viên và cần lưu tên, ngày sinh, quan hệ gia đình. Chọn mô hình ERD dùng thực thể để quản lý từng người phụ thuộc.</p>',[
      'Lưu toàn bộ người phụ thuộc vào một thuộc tính đơn trị của nhân viên',
      'Lưu tên người phụ thuộc trong thuộc tính đặc trưng của phòng ban',
      'Dùng mối kết hợp N–M giữa nhân viên và người phụ thuộc',
      'Dùng thực thể NGƯỜI PHỤ THUỘC, liên kết 1–N từ NHÂN VIÊN'
    ],'Mỗi người phụ thuộc thuộc đúng một nhân viên. Một nhân viên có thể liên kết với nhiều người phụ thuộc.');
  reviseById('erd143','5bbd0d91-579b-4a2a-bbba-2d458548c5d7',
    '<p>Trong mạng xã hội, mỗi người dùng có thể kết bạn với nhiều người dùng khác. Ngày kết bạn SinceDate thuộc từng cặp bạn bè. ERD nào biểu diễn đúng lực lượng?</p>',
    null,'Hai vai cùng thuộc tập thực thể USER. Mỗi người có thể liên kết với nhiều người ở vai kia, nên đây là mối kết hợp đệ quy N–N. SinceDate thuộc mối kết hợp.');
  reviseById('hutech356',306,'Trong mô hình quan hệ, một bảng dữ liệu được tổ chức như thế nào?',[
    'Các dòng là bộ dữ liệu, các cột là thuộc tính','Mỗi cột là một cơ sở dữ liệu độc lập','Thứ tự lưu trữ các dòng là một phần của định nghĩa quan hệ','Mọi thuộc tính phải có cùng một miền giá trị'
  ],'Mỗi cột mô tả một thuộc tính với miền giá trị riêng. Mỗi dòng biểu diễn một bộ, và thứ tự dòng không thuộc định nghĩa mô hình quan hệ.');
  reviseById('hutech356',286,'Cho bảng VietSach(MaTacGia, MaSach, VaiTro). Mỗi cặp tác giả–sách có đúng một vai trò, còn cùng tác giả có thể có vai trò khác nhau ở nhiều sách. Phụ thuộc hàm nào được bảo đảm?',[
    'MaTacGia → VaiTro','VaiTro → MaTacGia','MaSach → MaTacGia','(MaTacGia, MaSach) → VaiTro'
  ],'VaiTro được xác định bởi cả cặp tác giả–sách. Một tác giả hoặc một sách riêng lẻ không đủ để suy ra vai trò.');
  reviseById('hutech356',329,'Trong đại số quan hệ, cho hai quan hệ khả hợp R và S. Một bộ t thuộc R ∩ S khi nào?',[
    't thuộc ít nhất một trong R và S','t thuộc R nhưng không thuộc S','t đồng thời thuộc R và S','t không thuộc cả R lẫn S'
  ],'Phép giao giữ các bộ chung của hai quan hệ khả hợp.');
  CSDL_DATA.hutech356.find(q=>q.id===329).category='Đại số quan hệ';
  reviseById('hutech356',223,'Ràng buộc toàn vẹn trong cơ sở dữ liệu thực hiện chức năng nào?',[
    'Sắp xếp dữ liệu theo thứ tự vật lý','Quy định giao diện mà người dùng nhìn thấy','Tự chọn chỉ mục cho mọi truy vấn','Giới hạn các trạng thái dữ liệu được chấp nhận theo quy tắc nghiệp vụ'
  ],'Ràng buộc khóa, miền giá trị và tham chiếu loại những trạng thái dữ liệu không hợp lệ.');
  CSDL_DATA.hutech356.find(q=>q.id===223).category='ER và Mô hình quan hệ';
  reviseById('hutech356',33,'Trong SQL, nhóm lệnh thao tác dữ liệu DML được dùng để làm gì?',[
    'Phân quyền trên các đối tượng','Thêm, sửa hoặc xóa dữ liệu trong bảng','Tạo mới hoặc thay đổi cấu trúc bảng','Khai báo chỉ mục'
  ],'INSERT, UPDATE và DELETE thay đổi nội dung các bảng. Lệnh tạo cấu trúc thuộc DDL.');
  CSDL_DATA.hutech356.find(q=>q.id===33).category='SQL';
  reviseById('hutech356',195,'Vì sao hệ quản trị cơ sở dữ liệu cần tối ưu hóa truy vấn?',[
    'Để kết quả mỗi lần chạy có thể khác nhau','Để bỏ các thuộc tính mà người dùng đã yêu cầu','Để bắt buộc lưu vật lý các bảng theo thứ tự truy vấn','Để tìm kế hoạch ít tốn tài nguyên hơn trong khi vẫn trả đúng kết quả'
  ],'Hai kế hoạch tương đương về kết quả có thể khác nhau đáng kể về số lần đọc dữ liệu, bộ nhớ và thời gian.');
  reviseById('hutech356',137,'Toán hạng của phép chọn trong đại số quan hệ là gì?',[
    'Một giá trị số độc lập','Một biểu thức Boolean độc lập, không có quan hệ','Một quan hệ hoặc kết quả của biểu thức quan hệ','Một tên cột đứng riêng'
  ],'Phép chọn áp dụng điều kiện lên các bộ của quan hệ đầu vào. Điều kiện là tham số của phép chọn.');
  reviseById('hutech356',271,'Trong cây biểu diễn một truy vấn đại số quan hệ, nút trong và nút lá lần lượt biểu diễn gì?',[
    'Tên cột và hằng số','Phép toán quan hệ và quan hệ nguồn','Quan hệ nguồn và khóa chính','Khóa ngoại và chỉ mục'
  ],'Các nút lá đưa quan hệ nguồn vào cây. Mỗi nút trong áp dụng một phép toán quan hệ lên kết quả của các nút con.');
  reviseById('ptit250',167,'Trong lý thuyết chuẩn hóa, khi nào một thuộc tính được gọi là thuộc tính không khóa?',[
    'Không thuộc bất kỳ khóa ứng viên nào','Không thuộc khóa chính đã chọn nhưng có thể thuộc khóa ứng viên khác','Phải có giá trị khác NULL','Nằm trong một khóa ngoại'
  ],'Một thuộc tính khóa nằm trong ít nhất một khóa ứng viên, dù khóa đó có được chọn làm khóa chính hay không.');
  const insurance=CSDL_DATA.erd143.find(q=>q.id==='f7a44c6d-900f-4d77-a45a-f03e18d0b864');
  const insuranceOptions=insurance.answers.map(x=>x.replace(/<img[^>]*>/gi,''));
  insuranceOptions[1]='INSURANCE_COMPANY(CompID PK, Name); ASSET(AssetID PK, Value, Type, CompID FK→INSURANCE_COMPANY(CompID) NOT NULL); VEHICLE(AssetID PK/FK→ASSET(AssetID), PlateNo); BUILDING(AssetID PK/FK→ASSET(AssetID), Address)';
  reviseById('erd143',insurance.id,'<p>Mỗi tài sản bắt buộc có đúng một công ty bảo hiểm. Một công ty có thể bảo hiểm nhiều tài sản. VEHICLE và BUILDING là lớp con của ASSET. Chọn ánh xạ dùng bảng riêng cho lớp cha và mỗi lớp con.</p>',insuranceOptions,
    'CompID nằm trong ASSET, vừa tham chiếu công ty bảo hiểm vừa bắt buộc khác NULL. Khóa của từng bảng lớp con cũng là khóa ngoại tham chiếu ASSET.');
  const transcript=CSDL_DATA.erd143.find(q=>q.id==='0b31dafc-a806-40f1-aa88-4808ae905bbe');
  const transcriptOptions=transcript.answers.slice();
  transcriptOptions[0]='STUDENT(SID PK, Name); TRANSCRIPT(SID FK→STUDENT(SID), Term, GPA, PK(SID, Term)); TRANSCRIPT_NOTE(SID, Term, NoteNo, FK(SID, Term)→TRANSCRIPT(SID, Term), PK(SID, Term, NoteNo))';
  reviseById('erd143',transcript.id,'<p>Chọn ánh xạ theo sơ đồ. Term chỉ duy nhất trong phạm vi một sinh viên. NoteNo chỉ duy nhất trong phạm vi một bảng điểm.</p>',transcriptOptions,
    'Mỗi bảng điểm dùng khóa ghép (SID, Term). Bảng ghi chú phải tham chiếu cặp đó bằng một khóa ngoại ghép, đồng thời thêm NoteNo vào khóa chính.');
  reviseById('erd143','7317f9b6-2e28-4fdb-9bd0-809578611be9',
    '<p>Mỗi nhân viên có thể tham gia nhiều dự án và mỗi dự án có thể có nhiều nhân viên. Vai trò và số giờ phụ thuộc vào cặp nhân viên–dự án. Chọn sơ đồ thể hiện đúng lực lượng của mối kết hợp.</p>',null,
    'Hai phía đều có thể tham gia nhiều lần. Role và Hours là thuộc tính của mối kết hợp M–N.');
  const cardinality = CSDL_DATA.hutech356.find(q=>q.id===229);
  cardinality.answer=1;
  reviseById('hutech356',229,'Ba dạng lực lượng tối đa cơ bản của mối kết hợp nhị nguyên trong ERD là gì?',[
    'Chỉ gồm 1–1 và 1–N','1–1, 1–N và N–M','Chỉ gồm N–1 và N–M','Thực thể, thuộc tính và mối kết hợp'
  ],'N–1 là cách đọc 1–N từ hướng ngược lại. Ba dạng cơ bản là 1–1, 1–N và N–M.');
  reviseById('erd143','ee869efb-30fa-4cc4-bf2d-82ff1e8013ed',
    '<p>Mỗi đơn hàng thuộc đúng một khách hàng. Một khách hàng có thể chưa có đơn nào hoặc có nhiều đơn. Chọn mô tả thể hiện cả lực lượng và sự tham gia bắt buộc.</p>',[
      'CUSTOMER–ORDER là 1–N và mọi khách hàng phải có ít nhất một đơn hàng',
      'CUSTOMER–ORDER là 1–N. Mỗi đơn hàng bắt buộc có một khách hàng, còn khách hàng có thể chưa đặt đơn',
      'CUSTOMER–ORDER là N–M và đơn hàng bắt buộc có khách hàng',
      'CUSTOMER–ORDER là 1–1. Cả khách hàng và đơn hàng phải tham gia'
    ],'Một khách hàng liên kết với 0 đến nhiều đơn. Mỗi đơn tham gia toàn phần và liên kết với đúng một khách hàng.');
  reviseById('hutech356',197,'Khi tối ưu một phép nối trong đại số quan hệ, biến đổi nào thường giảm số bộ trung gian mà vẫn giữ nguyên kết quả?',[
    'Đẩy phép chọn chỉ dùng thuộc tính của một phía xuống phía đó trước khi nối','Luôn bỏ điều kiện nối có chi phí cao','Đổi phép nối thành tích Descartes mà không lọc lại','Thực hiện phép chiếu bỏ cột dùng để nối'
  ],'Ví dụ σ_{R.A > 0}(R ⋈ S) = σ_{R.A > 0}(R) ⋈ S khi điều kiện chỉ dùng R.');
  CSDL_DATA.hutech356.find(q=>q.id===197).category='Đại số quan hệ';
  reviseById('hutech356',142,'Với biểu thức π_A(σ_{B>0}(R ⋈ S)), thứ tự đánh giá theo đúng cấu trúc ngoặc là gì?',[
    'Chiếu A, rồi lọc B, rồi nối','Nối R với S, rồi lọc B > 0, rồi chiếu A','Lọc B > 0 sau khi hoàn tất phép chiếu A','Có thể bỏ phép nối và chỉ chiếu A từ R'
  ],'Biểu thức lồng nhau được đọc từ trong ra ngoài. Bộ tối ưu có thể viết lại cây nếu chứng minh hai biểu thức tương đương.');
  reviseById('hutech356',336,'Trong cây đại số quan hệ, điều kiện a ∧ b có thể được tách thành hai điều kiện đơn giản theo đẳng thức nào?',[
    'σ_{a ∧ b}(R) = σ_a(R) ∪ σ_b(R)','σ_{a ∧ b}(R) = σ_a(σ_b(R))','σ_{a ∧ b}(R) = σ_a(R) − σ_b(R)','σ_{a ∧ b}(R) = π_a(π_b(R))'
  ],'Lọc theo b rồi lọc theo a chỉ giữ những bộ đồng thời thỏa cả hai điều kiện.');
  reviseById('hutech356',334,'Khi tối ưu hóa truy vấn, yêu cầu nào phải giữ nguyên từ biểu thức gốc sang biểu thức đã viết lại?',[
    'Tên của mọi biến trung gian','Kết quả trên mọi đầu vào hợp lệ','Thứ tự các phép toán nội bộ','Số lần đọc bảng'
  ],'Chi phí và thứ tự thực thi có thể thay đổi, nhưng ngữ nghĩa truy vấn phải được giữ nguyên.');
  reviseById('ptit250',178,'Các giá trị thuộc tính đều nguyên tử và không có nhóm lặp. Chỉ với dữ kiện này, dạng chuẩn nào được bảo đảm?',null,
    'Điều kiện nguyên tử và không có nhóm lặp cho 1NF. Để khẳng định các dạng chuẩn cao hơn, cần thêm dữ kiện về khóa và phụ thuộc hàm.');
  reviseById('ptit250',232,'Cho R(A,B,C,D) có khóa ứng viên duy nhất là A. Phụ thuộc hàm nào không thể đúng đồng thời với giả thiết A là khóa ứng viên duy nhất?',null,
    'Nếu C → A thì C suy ra toàn bộ R qua A. C chỉ gồm một thuộc tính nên cũng là khóa ứng viên. Điều này trái giả thiết chỉ có khóa A.');
  reviseById('ptit250',156,'Nếu một lược đồ đạt BCNF, phát biểu nào luôn đúng về dạng chuẩn của nó?',[
    'Lược đồ đạt 2NF nhưng không đạt 3NF','Lược đồ có thể vi phạm 3NF','Lược đồ đồng thời đạt 3NF và BCNF','Chưa thể kết luận lược đồ đạt 3NF'
  ],'BCNF yêu cầu vế trái của mọi phụ thuộc không tầm thường là siêu khóa. Điều đó đủ để thỏa điều kiện 3NF.');
  reviseById('hutech356',71,'Một kiểu liên kết theo mô hình mạng CODASYL có đúng một bản ghi chủ cho mỗi bản ghi thành viên. Lực lượng tối đa của liên kết trực tiếp này theo chiều chủ → thành viên là gì?',[
    'N–M','1–N','N–1, với mỗi bản ghi thành viên có nhiều chủ','Luôn 1–1'
  ],'Một bản ghi chủ có thể chứa nhiều thành viên; mỗi thành viên của kiểu liên kết đó có một chủ.');
  reviseById('erd143','87ecc7a6-7f02-4fd6-95cb-50678a4a7fdf',
    '<p>Mỗi hồ sơ Profile có mã ProfileID định danh độc lập và thuộc đúng một người dùng. Một người dùng có thể có nhiều hồ sơ. Chọn mối kết hợp phù hợp.</p>',null,
    'Mỗi người dùng có thể có nhiều hồ sơ. Profile có định danh độc lập, nên đây là liên kết 1–N không định danh.');
  reviseById('erd143','df84557a-7132-494c-8408-a9a0dd59cc51',
    '<p>Một Order có nhiều dòng OrderDetail. LineNo chỉ duy nhất trong phạm vi một OrderID. Chọn mối kết hợp ERD phù hợp.</p>',null,
    'OrderDetail là thực thể yếu. Một Order có nhiều dòng và khóa đầy đủ của dòng là (OrderID, LineNo).');
  reviseById('hutech356',66,'Một bảng đã đạt 1NF vẫn có thể gặp vấn đề gì nếu các thuộc tính không khóa còn phụ thuộc bộ phận vào khóa?',[
    'Không thể chứa dữ liệu nguyên tử','Vẫn có thể dư thừa và gặp dị thường khi thêm, sửa hoặc xóa','Mọi hàng tự động mất danh tính','Không thể dùng truy vấn SELECT'
  ],'1NF chỉ đảm bảo cách biểu diễn giá trị nguyên tử. Nó không loại bỏ phụ thuộc bộ phận.');
  reviseById('ptit250',214,'Trong đại số quan hệ, phép toán nào yêu cầu cả hai đầu vào khả hợp về lược đồ và miền thuộc tính tương ứng?',null,
    'Phép giao so sánh toàn bộ bộ dữ liệu nên cần hai đầu vào khả hợp. Nối bằng và tích Descartes không yêu cầu toàn bộ lược đồ giống nhau.');
  reviseById('hutech356',181,'Theo ngữ nghĩa tập hợp, phép chiếu π_A(R) tạo ra kết quả nào?',[
    'Chỉ giữ cột A của R và loại các bộ trùng sau khi chiếu','Giữ mọi thuộc tính và chỉ loại bộ trùng','Lọc dòng theo một điều kiện trên A nhưng giữ nguyên các cột','Thêm một cột mới có tên A'
  ],'Phép chiếu chọn các thuộc tính cần giữ. Vì kết quả là tập, các bộ kết quả giống nhau được gộp.');
  reviseById('ptit250',187,'Quan hệ đã đạt 1NF. Mọi thuộc tính không khóa đều phụ thuộc hàm đầy đủ vào từng khóa ứng viên. Quan hệ chắc chắn đạt ít nhất dạng chuẩn nào?',null,
    'Dữ kiện loại trừ phụ thuộc bộ phận vào khóa, nên quan hệ đạt 2NF. Cần xét thêm các phụ thuộc khác để kết luận 3NF.');
  const passportMapping=CSDL_DATA.onthiSets.anhxa.find(q=>q.id===43);
  const passportOptions=passportMapping.options.slice();
  passportOptions[2]='PERSON(PID PK); PASSPORT(PassID PK, PID FK→PERSON UNIQUE NOT NULL)';
  reviseById('anhxa',43,'Mỗi hộ chiếu bắt buộc thuộc đúng một người. Mỗi người có thể chưa có hộ chiếu hoặc có tối đa một hộ chiếu. Chọn lược đồ thực thi đúng 1–1 và tính bắt buộc của phía PASSPORT.',passportOptions,
    'Đặt PID trong PASSPORT. NOT NULL buộc mỗi hộ chiếu có chủ; UNIQUE giới hạn mỗi người có tối đa một hộ chiếu; FK yêu cầu chủ tồn tại.');
  reviseById('hutech356',68,'Trong tối ưu hóa truy vấn, bộ tối ưu chọn kế hoạch thực hiện theo tiêu chí nào?',[
    'Chỉ dựa vào thứ tự viết các mệnh đề','Chọn biểu thức trả về ít dòng hơn dù làm đổi kết quả','Giữ nguyên kết quả và so sánh các kế hoạch theo mô hình chi phí','Luôn chọn kế hoạch có ít toán tử nhất'
  ],'Mô hình chi phí có thể xét I/O, CPU và bộ nhớ. Kế hoạch được so sánh phải giữ nguyên kết quả.');
  reviseById('hutech356',26,'Cho bảng HANG_HOA có SoLuong, DonGia và ThanhTien. Quy tắc ThanhTien = SoLuong × DonGia là ví dụ về gì?',[
    'Ràng buộc về thứ tự lưu trữ các bản ghi','Ràng buộc biểu thức giữa các thuộc tính','Ràng buộc định dạng tên bảng','Khóa ngoại giữa hai bảng'
  ],'Giá trị ba thuộc tính trong cùng một dòng chịu một điều kiện đại số.');
  reviseById('hutech356',276,'Cho biểu thức π_A(σ_{B>0}(R(A,B))). Vì sao không thể chiếu chỉ A trước rồi mới áp dụng phép chọn như cũ?',[
    'Do phép chiếu luôn làm tăng số bộ','Vì điều kiện chọn vẫn cần cột B','Vì phép chọn không thể đứng sau bất cứ phép chiếu nào','Vì việc chiếu A làm thay đổi kiểu của B'
  ],'Phép chọn sau khi chiếu chỉ hợp lệ nếu kết quả chiếu vẫn còn đủ các thuộc tính mà điều kiện cần đọc.');
  reviseById('hutech356',194,'Tối ưu hóa truy vấn khác với chỉ phân tích cú pháp ở điểm nào?',[
    'Tối ưu hóa chỉ kiểm tra câu truy vấn có đặt dấu ngoặc đúng','Tối ưu hóa chỉ đổi tên các quan hệ trong câu truy vấn','Tối ưu hóa xác định cú pháp hợp lệ, không xét cách thực thi','Tối ưu hóa so sánh các cách thực hiện để chọn cách có chi phí ước tính thấp, giữ nguyên kết quả'
  ],'Kế hoạch khác nhau có thể truy cập dữ liệu theo những cách khác nhau nhưng cho cùng kết quả.');
  reviseById('ptit250',161,'Phát biểu nào đúng về điều kiện 3NF? Xét các phụ thuộc không tầm thường X → A có vế phải là một thuộc tính.',[
    'X phải là một thuộc tính đơn','A luôn phải là thuộc tính không khóa','X là siêu khóa hoặc A thuộc ít nhất một khóa ứng viên','X luôn phải là khóa chính đã chọn'
  ],'3NF cho phép một phụ thuộc có vế trái không là siêu khóa nếu thuộc tính ở vế phải là thuộc tính khóa.');
  reviseById('ptit250',65,'Cho B(P, Z, X, E) đạt BCNF và P là khóa ứng viên duy nhất. Phụ thuộc hàm nào không thể đúng đồng thời với các giả thiết?',null,
    'Nếu E → Z thì đây là phụ thuộc không tầm thường với vế trái E không chứa khóa P. Điều đó vi phạm BCNF.');
  reviseById('bangocQA',28,'Xét các phụ thuộc hàm có vế trái khác rỗng. Phát biểu nào về chuẩn hóa là sai?',null,
    'Phân rã BCNF luôn có thể thực hiện với nối không mất mát, nhưng có trường hợp không thể đồng thời bảo toàn mọi phụ thuộc. Tổng hợp 3NF có thể đạt cả hai tính chất.');
  reviseById('anhxa',1,'Mỗi Course bắt buộc có đúng một đề cương Syllabus. Một Syllabus có thể chưa được dùng hoặc được dùng bởi tối đa một Course. Chọn lược đồ thực thi các ràng buộc chỉ với khóa và NOT NULL.',[
    'COURSE(CID PK, SID FK); SYLLABUS(SID PK), không có UNIQUE và NOT NULL trên COURSE.SID',
    'COURSE(CID PK); SYLLABUS(SID PK, CID FK), không có UNIQUE',
    'COURSE(CID PK); SYLLABUS(SID PK); COURSE_SYLLABUS(CID, SID, PK(CID,SID))',
    'COURSE(CID PK, SID FK→SYLLABUS UNIQUE NOT NULL); SYLLABUS(SID PK)'
  ],'NOT NULL cùng khóa ngoại bảo đảm mỗi Course có đề cương hợp lệ. UNIQUE ngăn hai Course dùng cùng một Syllabus.');
  reviseById('anhxa',24,'Trong ERD, mỗi môn có thể có nhiều môn tiên quyết. Mỗi cặp (môn, môn tiên quyết) chỉ lưu một học kỳ áp dụng Sem. Chọn ánh xạ lưu cả hai vai của COURSE.',null,
    'CID và PreCID là hai khóa ngoại cùng trỏ tới COURSE. Cặp (CID, PreCID) định danh mối kết hợp. Sem nằm trong bảng mối kết hợp.');
  reviseById('erd143','db94a42e-8614-4af9-b163-2d0a0a4a60e2',
    '<p>Cho mối kết hợp ba ngôi: bác sĩ kê thuốc cho bệnh nhân, có thuộc tính Dose. Mỗi cặp (bệnh nhân, thuốc) do tối đa một bác sĩ kê trong phạm vi dữ liệu này. Chọn lược đồ dùng khóa chính tối thiểu cho bảng PRESCRIBE.</p>',null,
    'Cặp (PID, RID) xác định bác sĩ và liều. Một bệnh nhân có thể được kê nhiều thuốc, nên PID riêng lẻ không đủ. Ba mã vẫn là khóa ngoại tới các thực thể tương ứng.');
  reviseById('erd143','7ac7a0b8-0cc2-4140-864f-7a892b61d66d',
    '<p>Một sinh viên có thể học lại cùng môn nhiều lần. Hệ thống phải lưu từng lần học riêng. Chọn ERD dùng thực thể LẦN HỌC.</p>',[
      'Hai tập thực thể Sinh viên và Môn học, một liên kết M–N không lưu lần học',
      'Ba tập thực thể, với hai liên kết 1–N từ Sinh viên và Môn học tới Lần học',
      'Ba tập thực thể, trong đó một Lần học thuộc nhiều sinh viên và nhiều môn',
      'Hai thực thể nối 1–N, mỗi sinh viên chỉ học một môn'
    ],'Mỗi lần học thuộc đúng một sinh viên và một môn. Một cặp sinh viên–môn có thể có nhiều lần học.');
  reviseById('hutech356',155,'Cho các lược đồ con R₁,…,Rₙ của R. Điều kiện nào định nghĩa phép tách nối không mất mát theo F?',[
    'Các lược đồ con có cùng số cột','Các lược đồ con không có thuộc tính chung','Với mọi thể hiện r thỏa F, nối tự nhiên các hình chiếu của r cho lại đúng r','Chỉ cần một tập dữ liệu mẫu nối lại đúng'
  ],'Định nghĩa yêu cầu khôi phục đúng quan hệ với mọi thể hiện hợp lệ, không sinh bộ giả.');
  CSDL_DATA.hutech356.find(q=>q.id===155).category='Chuẩn hóa';
  reviseById('hutech356',297,'Một địa chỉ được lưu lặp lại ở nhiều nhánh của cấu trúc hình cây. Chương trình chỉ sửa địa chỉ ở một bản sao. Hậu quả trực tiếp là gì?',null,
    'Cùng một dữ kiện nay có nhiều giá trị khác nhau tại các vị trí lưu trữ, tạo ra dị thường cập nhật.');
  CSDL_DATA.hutech356.find(q=>q.id===297).category='Tổng quan & Kiến trúc';
  reviseById('hutech356',258,'Khi chuẩn hóa bằng phép phân rã, cách làm nào vừa hướng đến dạng chuẩn cao hơn vừa có thể khôi phục đúng dữ liệu ban đầu?',[
    'Chỉ bỏ các dòng trùng trong bảng cũ','Tách ngẫu nhiên thuộc tính thành nhiều bảng','Phân rã theo phụ thuộc hàm và kiểm tra phép nối không mất mát','Giữ nguyên bảng rồi sắp xếp theo khóa'
  ],'Phụ thuộc hàm định hướng cách phân rã. Phép nối không mất mát bảo đảm dữ liệu gốc được khôi phục từ các hình chiếu.');
  CSDL_DATA.hutech356.find(q=>q.id===258).category='Chuẩn hóa';
  reviseById('hutech356',335,'Khi viết lại một biểu thức đại số quan hệ trong tối ưu hóa, tiêu chí nào đúng?',[
    'Mọi phép viết lại tương đương đều chắc chắn giảm thời gian','Phải giữ nguyên số toán tử','Được bỏ bớt kết quả để giảm bộ nhớ','Chỉ dùng phép biến đổi tương đương, rồi so sánh chi phí các kế hoạch'
  ],'Tương đương là điều kiện về kết quả. Một phép biến đổi tương đương chưa chắc làm giảm chi phí với mọi dữ liệu.');
  CSDL_DATA.hutech356.find(q=>q.id===335).category='Đại số quan hệ';
  reviseById('hutech356',278,'Trong tối ưu hóa đại số quan hệ, khi nào đẩy phép chiếu xuống trước phép nối là hợp lệ?',[
    'Khi có thể bỏ tất cả thuộc tính nối','Khi giữ mọi thuộc tính còn cần cho điều kiện nối và kết quả phía trên','Khi hai quan hệ nguồn có cùng số dòng','Chỉ khi không có phép chọn trong biểu thức'
  ],'Chiếu sớm giảm số cột, nhưng phải giữ các cột cần để nối, lọc hoặc tạo kết quả.');
  reviseById('hutech356',338,'Một cây nối sâu trái (left-deep join tree) có đặc điểm cấu trúc nào?',[
    'Mỗi nút nối ghép kết quả phía trái với một quan hệ cơ sở ở phía phải','Mọi nút nối có hai cây con phức tạp cùng độ sâu','Mọi quan hệ cơ sở đều chỉ xuất hiện ở phía trái','Không có thứ tự nối xác định'
  ],'Ở mỗi bước, cây sâu trái lấy kết quả nối trước đó ở bên trái và một quan hệ cơ sở ở bên phải.');
  const syllabus=CSDL_DATA.onthiSets.anhxa.find(q=>q.id===46);
  const syllabusOptions=syllabus.options.slice();
  syllabusOptions[3]='SYLLABUS(SID PK); COURSE(CID PK, SID FK→SYLLABUS NOT NULL)';
  reviseById('anhxa',46,'Theo sơ đồ, mỗi Course dùng đúng một Syllabus. Một Syllabus có thể được nhiều Course dùng chung. Chọn ánh xạ tối thiểu dùng khóa ngoại trực tiếp.',syllabusOptions,
    'Đặt SID làm khóa ngoại trong COURSE. NOT NULL buộc mỗi Course có đề cương; không đặt UNIQUE để nhiều Course có thể dùng cùng một đề cương.');
  reviseById('anhxa',35,'Mỗi dự án thuộc đúng một văn phòng. Mỗi cặp nhân viên–dự án có một bản phân công với ngày bắt đầu, ngày kết thúc và vai trò. Chọn ánh xạ tương ứng với sơ đồ.',null,
    'Đặt OfficeID bắt buộc trong PROJECT. WORKS_ON biểu diễn mối kết hợp N–M và mang các thuộc tính phân công, với khóa (EmpID, ProjectID).');
  reviseById('hutech356',305,'Khi INSERT, UPDATE hoặc DELETE dữ liệu, hệ quản trị kiểm tra các ràng buộc đã khai báo nhằm mục đích gì?',[
    'Không để thao tác tạo ra trạng thái vi phạm ràng buộc toàn vẹn','Tự phân rã bảng về BCNF','Tự tạo bản sao trên mọi thiết bị','Bảo đảm mọi truy vấn có cùng chi phí'
  ],'Các thao tác cập nhật phải tuân thủ khóa và các ràng buộc đã khai báo. Hệ quản trị không tự chuẩn hóa lược đồ khi chạy thao tác.');
  CSDL_DATA.hutech356.find(q=>q.id===305).category='SQL';
  reviseById('hutech356',154,'Với phép tách nối không mất mát, phép toán nào dùng để khôi phục quan hệ gốc từ các hình chiếu, với mọi dữ liệu thỏa ràng buộc?',[
    'Nối tự nhiên tất cả hình chiếu','Hợp các hình chiếu','Giao các hình chiếu','Lấy tích Descartes không kèm điều kiện'
  ],'Nối tự nhiên các hình chiếu phải trả đúng quan hệ gốc khi phép tách không mất mát.');
  CSDL_DATA.hutech356.find(q=>q.id===154).category='Chuẩn hóa';
  reviseById('hutech356',302,'Trong mô hình quan hệ, một quan hệ trên các miền D₁,…,Dₙ là gì?',[
    'Hợp của các miền D₁,…,Dₙ','Giao của các miền D₁,…,Dₙ','Một miền duy nhất không phân biệt vị trí các cột','Một tập con của tích Descartes D₁ × … × Dₙ'
  ],'Mỗi bộ chọn một giá trị từ từng miền theo đúng thứ tự thuộc tính. Quan hệ là tập những bộ như vậy.');
  reviseById('hutech356',58,'Khi nào hai biểu thức đại số quan hệ E₁ và E₂ được xem là tương đương?',[
    'Cho cùng một quan hệ kết quả với mọi bộ quan hệ đầu vào hợp lệ','Dùng đúng cùng một thứ tự các toán tử','Cho cùng một kết quả trên một bộ dữ liệu mẫu','Có cùng tên cho tất cả biến trung gian'
  ],'Tính tương đương phải đúng với mọi thể hiện hợp lệ, không chỉ với một mẫu đã thử.');
  reviseById('ptit250',164,'Cho một bảng đã đạt 1NF và có đúng một khóa ứng viên gồm một thuộc tính. Không có phụ thuộc với vế trái rỗng, nhưng có phụ thuộc bắc cầu làm vi phạm 3NF. Dạng chuẩn cao nhất là gì?',null,
    'Khóa ứng viên đơn loại trừ phụ thuộc bộ phận khi không có phụ thuộc từ tập rỗng. Do đó đạt 2NF và không đạt 3NF.');
  const cover=CSDL_DATA.onthiSets.phuthuocham.find(q=>q.id===26);
  const coverOptions=cover.options.slice();
  coverOptions[1]='{A→C, C→D, A→E, E→B}';
  reviseById('phuthuocham',26,'Cho R(A,B,C,D,E), F = {AB→C, A→C, C→D, AD→E, E→B}. Chọn phủ tối thiểu tương đương.',coverOptions,
    'AB → C dư vì A → C. A → C → D cho thấy D thừa ở vế trái của AD → E, rút còn A → E. Tập còn lại tương đương F, mỗi vế phải có một thuộc tính và không có phụ thuộc nào bỏ được.');
  reviseById('erd143','69323750-23e0-4b4f-bea5-0074995a1a88',
    '<p>Mỗi lần học thuộc đúng một sinh viên và một môn. Một sinh viên có thể học lại cùng môn nhiều lần. Mỗi lần học còn được gán đúng một sinh viên trợ giảng. Một sinh viên làm trợ giảng cho tối đa một lần học. Mô hình ERD nào đúng?</p>',null,
    'LẦN HỌC liên kết 1–N với MÔN và với SINH VIÊN theo vai người học. Vai trợ giảng là một mối kết hợp 1–1 riêng, với lần học bắt buộc có trợ giảng.');
  reviseById('ptit250',40,'Cho T(P,O,C), F = {P → O, P → C, C → O}. Chuỗi P → C → O minh họa quy tắc suy diễn nào?',null,
    'Từ P → C và C → O suy ra P → O theo luật bắc cầu.');
  reviseById('hutech356',128,'Trong SQL, chọn nhóm lệnh DML dùng để cập nhật các dòng trong bảng.',[
    'INSERT, UPDATE, DELETE','CREATE, ALTER, DROP','GRANT và REVOKE','COMMIT và ROLLBACK'
  ],'INSERT thêm dòng, UPDATE sửa dòng và DELETE xóa dòng. Các nhóm còn lại thay đổi cấu trúc, quyền hoặc trạng thái giao dịch.');
  CSDL_DATA.hutech356.find(q=>q.id===128).category='SQL';
  reviseById('bangocQA',32,'R trên tập thuộc tính ABCDE có đúng một khóa ứng viên là AD. Tập thuộc tính nào không phải là siêu khóa?',null,
    'Mọi siêu khóa chứa một khóa ứng viên. AD là khóa duy nhất, nên ABCE thiếu D. Ba tập còn lại đều chứa AD.');
  const flight=CSDL_DATA.erd143.find(q=>q.id==='3aae72fa-c15a-4f91-a965-3f9ba5e1b15c');
  const ticketOptions=flight.answers.slice();
  ticketOptions[0]='FLIGHT(FlightID PK, Code); SEAT(FlightID FK→FLIGHT, SeatNo, Class, PK(FlightID,SeatNo)); TICKET(TicketID PK, Price, FlightID NOT NULL, SeatNo NOT NULL, FK(FlightID,SeatNo)→SEAT, UNIQUE(FlightID,SeatNo))';
  reviseById('erd143',flight.id,'<p>SeatNo chỉ duy nhất trong từng chuyến. Mỗi vé phải gắn với một ghế thuộc một chuyến; mỗi ghế bán tối đa một vé. Chọn ánh xạ phù hợp.</p>',ticketOptions,
    'Cặp (FlightID, SeatNo) định danh ghế. Khóa ngoại ghép bảo đảm ghế thuộc chuyến đúng; NOT NULL bắt buộc chọn ghế và UNIQUE ngăn bán một ghế hai lần.');
  reviseById('erd143','b2268bf9-0fc3-4287-979d-e1e554f2cda1',
    '<p>Mỗi nhân viên làm việc tại đúng một phòng, mỗi phòng có nhiều nhân viên. Mỗi phòng có đúng một trưởng phòng và một nhân viên chỉ được làm trưởng tối đa một phòng. Chọn hai mối kết hợp cần dùng trong ERD.</p>',[
      'LÀM VIỆC 1–N và TRƯỞNG PHÒNG N–M','LÀM VIỆC 1–N và TRƯỞNG PHÒNG 1–1','Chỉ có một mối kết hợp N–M','Chỉ có một mối kết hợp 1–N'
    ],'Phòng có nhiều người làm việc, còn mỗi phía của mối kết hợp trưởng phòng có tối đa một đối tượng. Phòng bắt buộc có trưởng, nhân viên có thể không làm trưởng.');
  reviseById('hutech356',63,'Trong chuẩn hóa, phương án nào mô tả đúng việc phân rã một lược đồ mà vẫn giữ dữ liệu?',[
    'Tách theo các phụ thuộc hàm và kiểm tra nối không mất mát','Chỉ cần phép nối còn chứa mọi bộ gốc, dù sinh thêm bộ giả','Chuyển cột văn bản sang số mà không đổi lược đồ','Tách tùy ý miễn sao mỗi bảng con có hai cột'
  ],'Nối lại phải cho đúng dữ liệu gốc, không chỉ chứa các bộ gốc. Bộ giả cũng là dấu hiệu phép tách mất mát.');
  reviseById('hutech356',252,'Khi phân rã lược đồ trong chuẩn hóa, điều kiện nào trực tiếp ngăn việc nối lại sinh bộ giả?',[
    'Nối tự nhiên các hình chiếu luôn khôi phục đúng quan hệ gốc','Mỗi bảng con có chung một tên khóa chính','Tất cả bảng con có cùng bậc','Mỗi bảng con có ít nhất một thuộc tính ngoài khóa'
  ],'Điều kiện nối không mất mát được xét trên mọi thể hiện thỏa các phụ thuộc, không chỉ một dữ liệu mẫu.');
  reviseById('hutech356',163,'Điều kiện nào đủ để khẳng định một lược đồ đang ở 1NF cũng đạt 2NF?',[
    'Mọi thuộc tính có tên khác nhau','Mọi khóa ngoại đều có chỉ mục','Mọi thuộc tính không khóa phụ thuộc đầy đủ vào từng khóa ứng viên','Khóa chính không chứa NULL'
  ],'Phụ thuộc đầy đủ loại trừ việc một tập con thực sự của khóa ứng viên xác định thuộc tính không khóa.');
  reviseById('hutech356',50,'Cho NHAN_VIEN(MaSo, HoTen, DiaChi) ở 1NF với toàn bộ phụ thuộc không tầm thường sinh từ MaSo → HoTen DiaChi. Dạng chuẩn cao nhất là gì?',[
    '2NF nhưng chưa đạt 3NF','Chỉ đạt 1NF','BCNF','3NF nhưng chưa đạt BCNF'
  ],'MaSo là khóa. Mỗi phụ thuộc không tầm thường suy ra từ tập đã cho đều có vế trái chứa MaSo, tức là siêu khóa.');
  reviseById('erd143','6c08f943-3711-48b3-9e3a-6e50bcd14c5c',
    '<p>Một dự án có nhiều hạng mục, mỗi hạng mục thuộc một dự án và do một chi nhánh quản lý. Một chi nhánh quản lý nhiều hạng mục và có nhiều nhân viên; mỗi nhân viên thuộc một chi nhánh. Một nhân viên tham gia nhiều hạng mục và mỗi hạng mục có nhiều nhân viên. Tài nguyên là thực thể riêng, mỗi tài nguyên có thể được nhiều hạng mục dùng và mỗi hạng mục dùng nhiều tài nguyên. ERD có bao nhiêu thực thể và liên kết?</p>',[
      '4 tập thực thể, 3 liên kết 1–N và 1 liên kết N–M','4 tập thực thể, 2 liên kết 1–N và 2 liên kết N–M','5 tập thực thể, 2 liên kết 1–N và 2 liên kết N–M','5 tập thực thể, 3 liên kết 1–N và 2 liên kết N–M'
    ],'Ba liên kết 1–N là Dự án–Hạng mục, Chi nhánh–Hạng mục và Chi nhánh–Nhân viên. Hai liên kết N–M nối Hạng mục với Nhân viên và với Tài nguyên.');
  reviseById('hutech356',242,'Bao đóng X⁺ của tập thuộc tính X theo F là gì?',[
    'Hợp tất cả vế phải của F','Hợp tất cả vế trái của F','Chỉ các thuộc tính suy ra được sau một lần áp dụng F','Toàn bộ thuộc tính mà X xác định được theo F, kể cả các thuộc tính của X'
  ],'Khởi đầu với X rồi áp dụng những phụ thuộc có đủ vế trái, lặp cho tới khi không thêm được thuộc tính nào.');
  reviseById('ptit250',162,'Giả sử R ở 1NF và xét các phụ thuộc X → Y không tầm thường trong F⁺. Điều kiện BCNF là gì?',[
    'Chỉ cần không có phụ thuộc bắc cầu giữa các thuộc tính ngoài khóa','Chỉ cần R đạt 3NF','Chỉ cần R đạt 2NF','Mọi vế trái X của các phụ thuộc đang xét đều là siêu khóa'
  ],'BCNF xét các phụ thuộc không tầm thường, kể cả các phụ thuộc suy ra từ F.');
  reviseById('ptit250',88,'Cho R(EmpID, DeptID, City), F = {EmpID → City, EmpID → DeptID, DeptID → City, (EmpID, DeptID) → City}. Phủ tối thiểu nào tương đương F?',[
    '{(EmpID, DeptID) → City, EmpID → DeptID}','{EmpID → DeptID, DeptID → City}','{EmpID → City, DeptID → City}','{EmpID → City, EmpID → DeptID}'
  ],'Hai phụ thuộc ở B suy ra EmpID → City theo bắc cầu và (EmpID, DeptID) → City theo gia tăng. Cả hai phụ thuộc cần giữ đều có vế trái và phải đơn.');
  reviseById('hutech356',182,'Trong đại số quan hệ, nối tự nhiên R ⋈ S đối sánh các bộ của R và S theo điều kiện nào?',[
    'Theo số thứ tự dòng vật lý','Theo mọi cặp cột có kiểu giống nhau, kể cả khác tên','Theo một khóa tự sinh từ vị trí của hai bộ','Bằng nhau trên mọi thuộc tính cùng tên của hai quan hệ'
  ],'Nối tự nhiên so khớp các thuộc tính cùng tên và chỉ giữ một bản của mỗi thuộc tính chung trong kết quả.');
  const prescribe=CSDL_DATA.onthiSets.anhxa.find(q=>q.id===4);
  const prescribeOptions=prescribe.options.slice();
  prescribeOptions[1]='DOCTOR(DoctorID PK); PATIENT(PatientID PK); MED(MedID PK); PRESCRIPTION(DoctorID FK→DOCTOR, PatientID FK→PATIENT, MedID FK→MED, Dose, Date, PK(DoctorID,PatientID,MedID,Date))';
  reviseById('anhxa',4,'Bác sĩ kê thuốc cho bệnh nhân. Với mỗi bộ ba bác sĩ–bệnh nhân–thuốc, có tối đa một lần kê mỗi ngày. Lưu ngày kê và liều. Chọn ánh xạ đầy đủ.',prescribeOptions,
    'Mỗi lần kê tham chiếu ba thực thể. Thêm Date vào khóa để phân biệt các ngày của cùng bộ ba. Dose lưu tại lần kê.');
  const projection=CSDL_DATA.ptit250.find(q=>q.id===229);
  projection.answer=3;
  reviseById('ptit250',229,'Cho R(A,B,C,D,E,F,H), F = {A→D, AE→H, DF→BC, E→C, H→E}. Tách thành AD, EC và ABEFH. Với các phụ thuộc chiếu từ F⁺ và giả sử 1NF, dạng chuẩn cao nhất của lược đồ con có dạng chuẩn thấp nhất là gì?',[
    'BCNF','3NF','2NF','1NF'
  ],'AD và EC đạt BCNF với khóa lần lượt là A và E. Trong ABEFH, các khóa là AEF và AFH. AF → B suy ra qua A → D và DF → B. AF là phần thực sự của khóa còn B ngoài khóa, nên ABEFH chỉ đạt 1NF.');
  reviseById('ptit250',112,'Cho R(A,B,C,D) ở 3NF, với khóa ứng viên duy nhất AB. Phụ thuộc nào sẽ làm vi phạm 3NF nếu nó đúng?',[
    'AB → D','AB → C','C → C','C → D'
  ],'C không thể là siêu khóa vì không chứa khóa ứng viên AB. D không thuộc khóa ứng viên. Phụ thuộc không tầm thường C → D vì thế vi phạm 3NF.');
  reviseById('ptit250',44,'Cho R(U,B,Q,T,A), F = {U→BQ, QT→A, UQ→A, B→T, A→UB}. Phương án nào liệt kê đầy đủ tất cả khóa ứng viên?',null,
    'U và A đều suy ra mọi thuộc tính. BQ suy ra T, rồi QT suy ra A. QT cũng suy ra A. Các tập không chứa U hay A cần Q đi cùng B hoặc T để kích hoạt QT → A.');
  reviseById('hutech356',27,'Trong quan hệ LOP(MaLop, MaKhoa), mỗi mã lớp chỉ thuộc một khoa. Phụ thuộc nào thể hiện trực tiếp quy tắc này?',[
    'MaLop → MaKhoa','MaKhoa → MaLop','MaLop → MaLop','MaKhoa → MaKhoa'
  ],'Hai dòng có cùng mã lớp phải có cùng mã khoa. Một khoa vẫn có thể có nhiều lớp.');
  reviseById('hutech356',187,'Xét thứ tự xử lý logic của truy vấn SQL có FROM, WHERE, GROUP BY, SELECT và ORDER BY. Thứ tự nào đúng?',[
    'FROM → WHERE → GROUP BY → SELECT → ORDER BY','FROM → GROUP BY → WHERE → SELECT → ORDER BY','SELECT → FROM → WHERE → ORDER BY → GROUP BY','WHERE → FROM → SELECT → GROUP BY → ORDER BY'
  ],'FROM xác định nguồn, WHERE lọc dòng, GROUP BY gom nhóm, SELECT tạo kết quả và ORDER BY sắp xếp kết quả. Trình tối ưu có thể triển khai vật lý khác với thứ tự logic.');
  const purchase=CSDL_DATA.erd143.find(q=>q.id==='bb2b0843-4d62-46b8-9d09-ad4f1390bba0');
  const purchaseOptions=purchase.answers.slice();
  purchaseOptions[0]='PERSON(PID PK, Name); CUSTOMER(PID PK/FK→PERSON, Job); EMPLOYEE(PID PK/FK→PERSON, Position); PRODUCT(ProdID PK, Name); PURCHASE(PID FK→CUSTOMER, ProdID FK→PRODUCT, PurchaseDate, PK(PID,ProdID,PurchaseDate))';
  reviseById('erd143',purchase.id,'<p>Chọn cách ánh xạ dùng bảng riêng cho mỗi lớp trong sơ đồ. Chỉ CUSTOMER mua PRODUCT. Mỗi khách có tối đa một giao dịch với cùng một sản phẩm mỗi ngày.</p>',purchaseOptions,
    'Hai lớp con dùng PID vừa làm khóa vừa tham chiếu PERSON. PURCHASE chỉ tham chiếu CUSTOMER, không tham chiếu trực tiếp PERSON. Khóa gồm cả ngày để phân biệt các lần mua khác ngày.');
  const shipment=CSDL_DATA.onthiSets.anhxa.find(q=>q.id===12);
  reviseById('anhxa',12,'Một nhà cung cấp có nhiều số liên hệ. Trong cùng một nhà cung cấp, mỗi số có tối đa một PhoneType. Quan hệ SUPPLIES nối Supplier, Part và Warehouse. Với mỗi bộ ba, có thể chưa có chuyến hàng hoặc có nhiều chuyến, tối đa một chuyến mỗi ngày. Chọn ánh xạ đầy đủ.',shipment.options,
    'Số điện thoại được lưu riêng theo nhà cung cấp. Bộ ba khóa ngoại định danh SUPPLIES. SHIPMENT tham chiếu bộ ba và thêm ShipDate để định danh một chuyến.');
  reviseById('hutech356',169,'Cho quan hệ đạt 1NF. Với phụ thuộc không tầm thường X → A, điều kiện nào được phép trong 3NF?',[
    'Mọi thuộc tính không khóa đều không phụ thuộc vào bất kỳ thuộc tính nào','X là siêu khóa hoặc A là thuộc tính khóa','X luôn phải là khóa chính đã chọn','A luôn phải là thuộc tính ngoài khóa'
  ],'3NF kiểm tra tất cả phụ thuộc không tầm thường. Vế trái có thể không là siêu khóa nếu vế phải thuộc ít nhất một khóa ứng viên.');
  reviseById('hutech356',265,'Theo lý thuyết chuẩn hóa với phụ thuộc hàm, phát biểu nào đúng về việc phân rã một lược đồ bất kỳ về 3NF?',[
    'Mọi phép tách về 3NF đều mất mát','Chỉ lược đồ đã đạt 2NF mới có thể tách về 3NF','Luôn tồn tại phép phân rã về 3NF nối không mất mát và bảo toàn phụ thuộc hàm','Mọi phép tách tùy ý về 3NF đều tự động bảo toàn phụ thuộc'
  ],'Thuật toán tổng hợp 3NF dùng phủ tối thiểu và thêm một lược đồ chứa khóa ứng viên nếu cần.');
  reviseById('hutech356',330,'Cho R(A,B) và S(C,D) có tên thuộc tính không trùng nhau. Lược đồ của tích Descartes R × S gồm những thuộc tính nào?',[
    'A, B, C, D','Chỉ A, B','Chỉ C, D','Không có thuộc tính nào'
  ],'Mỗi bộ kết quả ghép một bộ của R với một bộ của S. Do tên cột đã phân biệt, lược đồ chứa thuộc tính của cả hai quan hệ.');
  reviseById('hutech356',231,'Trong chuẩn hóa quan hệ theo 2NF, 3NF và BCNF, dùng loại ràng buộc nào để xác định thuộc tính này suy ra thuộc tính khác?',[
    'Phụ thuộc hàm','Ràng buộc sắp xếp vật lý','Ràng buộc về quyền người dùng','Thứ tự cột trong lệnh SELECT'
  ],'Phụ thuộc hàm X → Y quy định hai bộ bằng nhau trên X cũng phải bằng nhau trên Y.');
  reviseById('hutech356',118,'Khi lựa chọn mô hình dữ liệu cho một ứng dụng, yếu tố nào cần xét?',[
    'Luôn chọn mô hình có ít kiểu quan hệ nhất','Mọi ứng dụng phải dùng cùng một mô hình','Yêu cầu biểu diễn, ràng buộc và cách truy xuất dữ liệu của ứng dụng','Chỉ dựa vào số lượng cột trong một bảng'
  ],'Một thiết kế phù hợp phải biểu diễn được ngữ nghĩa, áp dụng được ràng buộc và phục vụ các thao tác cần thiết.');
  reviseById('anhxa',48,'Mỗi bộ (bác sĩ, bệnh nhân, thuốc, ngày) có tối đa một lần kê trong phạm vi bài toán. Bác sĩ, bệnh nhân và thuốc đã có bảng riêng. Bảng lần kê nên được định nghĩa thế nào?',null,
    'Giữ ba khóa ngoại để nhận diện các phía. Ngày phải nằm trong khóa cùng bộ ba vì họ có thể có lần kê vào nhiều ngày khác nhau.');
  reviseById('hutech356',311,'Giả sử X → Y đúng. Khi nào Y phụ thuộc hàm đầy đủ vào X?',[
    'Mọi tập con thực sự của X đều xác định được Y','Tồn tại ít nhất một tập con thực sự của X xác định được Y','X và Y bắt buộc có một thuộc tính chung','Không có tập con thực sự nào của X xác định được Y'
  ],'Nếu bỏ một thuộc tính khỏi X mà vẫn xác định Y, thuộc tính đó thừa ở vế trái và phụ thuộc không đầy đủ.');
  reviseById('hutech356',65,'Một phép tách lược đồ bất kỳ có luôn nối không mất mát không?',[
    'Có, khi mọi thuộc tính còn xuất hiện ở ít nhất một lược đồ con','Có, nếu mọi lược đồ con đều ở 1NF','Không, mọi phép tách đều sinh bộ giả','Không. Tùy lược đồ con và các phụ thuộc, phép nối có thể sinh bộ giả'
  ],'Ví dụ tách R(A,B) thành A và B với hai dòng (1,x), (2,y). Nối hai hình chiếu sinh thêm (1,y) và (2,x).');
  reviseById('bangocQA',26,'Cho R(X, Y, Z) gồm bốn bộ (1, a, u), (2, a, v), (1, b, u), (2, b, w). Phụ thuộc hàm nào đúng trên thể hiện dữ liệu này?',null,
    'Cặp (Y,Z) khác nhau ở cả bốn dòng nên YZ → X đúng. Hai dòng đầu và thứ ba thích hợp để kiểm tra: (1,a,u) và (1,b,u) vi phạm X → Y, Z → Y và XZ → Y.');
  reviseById('phuthuocham',50,'F = {A→B, B→C, AC→D}. Bao đóng chính xác của A theo F là tập nào?',null,
    'Từ A suy ra B rồi C. Có A và C nên áp dụng AC → D. Bao đóng là {A,B,C,D}.');
  const supply=CSDL_DATA.erd143.find(q=>q.id==='c7b60734-82f9-429f-ac8d-11f4be41eaaa');
  const supplyOptions=supply.answers.slice();
  supplyOptions[0]='SUPPLIER(SID PK); PART(PID PK); PROJECT(JID PK); SPJ(SID FK, PID FK, JID FK, Qty, PK(SID,PID))';
  supplyOptions[1]='SUPPLIER(SID PK, Name); PART(PID PK, Name); PROJECT(JID PK, Name); SPJ(SID FK→SUPPLIER, PID FK→PART, JID FK→PROJECT, Qty, PK(SID,PID,JID))';
  reviseById('erd143',supply.id,'<p>Nhà cung cấp giao linh kiện cho dự án. Mỗi bộ ba (nhà cung cấp, linh kiện, dự án) ghi đúng một Qty. Cùng một cặp ở hai phía bất kỳ có thể xuất hiện với nhiều giá trị ở phía còn lại. Chọn ánh xạ đầy đủ.</p>',supplyOptions,
    'Không có cặp nào đủ để định danh một dòng cấp hàng. Dùng khóa chính gồm ba mã và ba khóa ngoại tương ứng.');
  reviseById('hutech356',159,'Bảng DU_AN_NHAN_VIEN gộp hồ sơ nhân viên với việc tham gia dự án. Khi thêm nhân viên chưa có dự án, quy tắc bắt buộc MaDuAn khiến không thể nhập hồ sơ. Đây là gì?',[
    'Dị thường xóa','Dị thường cập nhật','Dị thường chèn','Một dạng khóa ngoại ghép'
  ],'Không thể thêm thông tin riêng về nhân viên nếu chưa có dòng liên kết dự án là dị thường chèn.');
  reviseById('ptit250',11,'Vì sao trong mô hình quan hệ theo ngữ nghĩa tập hợp không có hai bộ hoàn toàn giống nhau?',[
    'Vì mọi thuộc tính đều là khóa chính','Vì giá trị của từng cột bắt buộc duy nhất','Vì hệ quản trị luôn thêm một cột ID','Vì quan hệ là tập hợp các bộ và một phần tử của tập hợp chỉ xuất hiện một lần'
  ],'Hai bộ có cùng giá trị tại mọi thuộc tính là cùng một phần tử. Trong SQL, bảng hoặc kết quả truy vấn có thể cho phép dòng trùng nếu không có ràng buộc hoặc DISTINCT.');
  reviseById('ptit250',15,'Truy vấn nào đếm chính xác số dòng trong bảng T, kể cả các dòng có NULL?',[
    'SELECT MAX(Id) FROM T','SELECT COUNT(GhiChu) FROM T','SELECT COUNT(*) FROM T','SELECT COUNT(DISTINCT GhiChu) FROM T'
  ],'COUNT(*) đếm dòng. COUNT(GhiChu) bỏ qua dòng có GhiChu bằng NULL, còn MAX(Id) không phải số dòng.');
  CSDL_DATA.ptit250.find(q=>q.id===15).answer=2;
  reviseById('ptit250',17,"Câu lệnh SELECT * FROM Customer WHERE Cust_Type = 'Best' trả về gì?",[
    "Tất cả cột của những dòng có Cust_Type bằng 'Best' theo quy tắc so sánh của cột",
    "Chỉ một cột tên là * của những dòng có Cust_Type bằng Best",
    "Tất cả cột của mọi dòng, kể cả dòng không thỏa điều kiện",
    "Chỉ cột Cust_Type của các dòng lọc được"
  ],'SELECT * lấy tất cả cột; WHERE kiểm tra điều kiện cho từng dòng. Dấu nháy đơn biểu diễn hằng chuỗi.');
  reviseById('ptit250',18,'Trong MySQL, truy vấn nào lấy ProductID từ order_details và mỗi giá trị xuất hiện tối đa một lần?',null,
    'SELECT DISTINCT loại bỏ giá trị trùng trong các cột kết quả.');
  reviseById('ptit250',25,'Thuật ngữ nào mô tả ba thành phần cấu trúc cơ bản của mô hình quan hệ?',[
    'Tập tin, mẫu tin và đường dẫn','Nút gốc, nút lá và cạnh','Đối tượng, lớp và phương thức','Quan hệ, bộ và thuộc tính'
  ],'Quan hệ thường trình bày dưới dạng bảng. Mỗi bộ là một dòng và mỗi thuộc tính tương ứng một cột.');
  reviseById('ptit250',28,'Dùng SQL Server. Cột Luong khác NULL. Truy vấn nào trả tất cả nhân viên có lương cao nhất, kể cả đồng hạng?',[
    'SELECT * FROM NhanVien ORDER BY Luong DESC;',
    'SELECT TOP (1) * FROM NhanVien ORDER BY Luong DESC;',
    'SELECT TOP (1) WITH TIES * FROM NhanVien ORDER BY Luong DESC;',
    'SELECT TOP (1) * FROM NhanVien ORDER BY Luong ASC;'
  ],'TOP (1) WITH TIES giữ tất cả hàng có cùng giá trị Luong ở vị trí đầu do ORDER BY Luong DESC xác định.');
  reviseById('ptit250',29,'Cho NhanVien(MaNV, TenNV, Luong, NgayBatDauVaoLam) với NgayBatDauVaoLam là cột ngày. Truy vấn nào lấy đúng mọi nhân viên bắt đầu trong năm 2005?',[
    'SELECT * FROM NhanVien WHERE NgayBatDauVaoLam = 2005;',
    "SELECT * FROM NhanVien WHERE NgayBatDauVaoLam >= '2005-01-01';",
    'SELECT * FROM NhanVien WHERE YEAR(NgayBatDauVaoLam) = 2005;',
    "SELECT * FROM NhanVien WHERE NgayBatDauVaoLam < '2006-01-01';"
  ],'Chỉ phương án YEAR kiểm tra đồng thời cả cận đầu và cuối của năm 2005.');
  reviseById('hutech356',328,'Cho hai quan hệ R và S khả hợp. Phép hợp R ∪ S theo ngữ nghĩa tập hợp trả về những bộ nào?',[
    'Chỉ những bộ xuất hiện trong cả R và S','Chỉ những bộ xuất hiện trong R nhưng không xuất hiện trong S','Những bộ có mặt trong ít nhất một quan hệ, mỗi bộ chỉ xuất hiện một lần','Ghép từng bộ của R với từng bộ của S'
  ],'Hợp lấy các bộ của hai phía. Nếu một bộ xuất hiện ở cả hai phía, kết quả tập hợp vẫn chỉ chứa bộ đó một lần.');
  reviseById('hutech356',259,'Cho NHAN_VIEN(MaNV, HoTen, DiaChi) ở 1NF và chỉ có khóa ứng viên MaNV. Giả sử không có phụ thuộc từ tập rỗng. Dạng chuẩn nào chắc chắn đạt, kể cả khi chưa biết toàn bộ phụ thuộc khác?',[
    'BCNF trong mọi trường hợp','Ít nhất 2NF','3NF trong mọi trường hợp','Có thể vi phạm 2NF chỉ vì có ba thuộc tính'
  ],'Mọi thuộc tính ngoài khóa phụ thuộc đầy đủ vào khóa MaNV gồm một thuộc tính. Chưa đủ dữ kiện để loại trừ phụ thuộc gây vi phạm 3NF.');
  CSDL_DATA.ptit250.find(q=>q.id===191).answer=0;
  reviseById('ptit250',191,'Cho phân rã nối không mất mát của lược đồ R thành R₁, …, Rₙ. Với mọi thể hiện r thỏa các ràng buộc của R, phép nối tự nhiên các hình chiếu của r lên R₁, …, Rₙ cho kết quả gì?',[
    'Khôi phục đúng các bộ của r ban đầu',
    'Chỉ bảo đảm số bộ bằng số bộ của r',
    'Giữ mọi bộ của r và luôn sinh thêm ít nhất một bộ giả',
    'Có thể làm mất các bộ gốc khi nối nhiều hơn hai hình chiếu'
  ],'Theo định nghĩa, π_{R₁}(r) ⋈ π_{R₂}(r) ⋈ … ⋈ π_{Rₙ}(r) = r với mọi r hợp lệ. Hai quan hệ có cùng số bộ vẫn có thể chứa các bộ khác nhau, nên phải kiểm tra sự bằng nhau của tập bộ.');
  reviseById('hutech356',261,'Cho R(A,B,C), F = {A→C, A→B}. Ràng buộc của R được suy ra từ F. Những thuộc tính nào không thuộc khóa ứng viên nào?',[
    'A và B','Chỉ A','Chỉ B','B và C'
  ],'A là khóa ứng viên duy nhất. Không có quy tắc nào suy ra A từ các tập chỉ gồm B và C.');
  reviseById('ptit250',226,'Cho R(A,B,C,D) đã đạt 1NF và F = {A→BC, B→D}. Dạng chuẩn cao nhất của R là gì?',null,
    'A là khóa đơn nên đạt 2NF. B → D vi phạm 3NF vì B không là siêu khóa và D ngoài khóa.');
  reviseById('hutech356',318,'Một bảng duy nhất lưu MaDon, MaKH, TenKH. Biết MaDon → MaKH và MaKH → TenKH. Sau khi chuẩn hóa để tránh lặp TenKH, nên lưu những bảng nào?',[
    'Chỉ DON_HANG(MaDon, TenKH)','DON_HANG(MaDon, MaKH) và KHACH_HANG(MaKH, TenKH)','DON_HANG(MaDon, MaKH, TenKH) và KHACH_HANG(MaKH, TenKH)','DON_HANG(MaDon) và KHACH_HANG(TenKH)'
  ],'Tên khách phụ thuộc vào mã khách. Lưu một lần bên KHACH_HANG rồi tham chiếu MaKH từ DON_HANG.');
  reviseById('ptit250',72,'Cho R(Patient, Consultant, Hospital, Address, VisitDate, VisitTime) ở 1NF. Tập phụ thuộc hàm gồm (Patient, Consultant) → {Hospital, VisitDate, VisitTime} và Hospital → Address. Dạng chuẩn cao nhất là gì?',null,
    'Khóa ứng viên là (Patient, Consultant). Không vế nào riêng lẻ suy ra thuộc tính không khóa. Hospital → Address làm vi phạm 3NF, nên R ở 2NF.');
  reviseById('ptit250',108,'Quan hệ ở 1NF, không có phụ thuộc hàm với vế trái rỗng. Điều kiện nào đủ để bảo đảm quan hệ đạt 2NF?',[
    'Có phụ thuộc bắc cầu','Mọi khóa ứng viên đều chỉ gồm một thuộc tính','Chỉ có duy nhất một khóa ứng viên, dù khóa đó có thể là khóa ghép','Có một thuộc tính không khóa phụ thuộc riêng phần vào khóa ghép'
  ],'Mọi khóa đơn không có tập con thực sự khác rỗng. Theo giả thiết loại trừ tập rỗng, không còn khả năng có phụ thuộc bộ phận.');
  reviseById('phuthuocham',53,'Theo định nghĩa phủ tối thiểu yêu cầu mỗi vế phải chỉ có một thuộc tính, chọn phủ tối thiểu tương đương F = {A→B, A→C}.',[
    '{B→C}','{A→B, A→C}','{AB→C}','{A→B}'
  ],'Hai phụ thuộc đã có vế phải đơn. Bỏ A → B sẽ mất khả năng suy ra B từ A; bỏ A → C sẽ mất khả năng suy ra C từ A.');
  reviseById('hutech356',166,'Điều kiện nào định nghĩa dạng chuẩn 2NF?',[
    'Quan hệ ở 1NF và không có thuộc tính không khóa phụ thuộc vào tập con thực sự của bất kỳ khóa ứng viên nào',
    'Quan hệ ở 1NF và còn ít nhất một phụ thuộc bộ phận',
    'Chỉ cần quan hệ có khóa chính một cột',
    'Chỉ cần một thuộc tính không khóa phụ thuộc đầy đủ vào khóa'
  ],'2NF xét mọi khóa ứng viên và mọi thuộc tính không khóa. Kiểm tra một khóa chính được chọn là chưa đủ.');
  reviseById('hutech356',172,'Trong ví dụ chuẩn hóa với một khóa ứng viên, cần xử lý những dạng phụ thuộc nào của thuộc tính không khóa để đi từ 1NF lên 3NF?',[
    'Chỉ phụ thuộc bắc cầu, kể cả khi vẫn còn phụ thuộc bộ phận',
    'Chỉ phụ thuộc bộ phận, kể cả khi vẫn còn phụ thuộc bắc cầu',
    'Phụ thuộc bộ phận vào khóa và các phụ thuộc bắc cầu vi phạm 3NF',
    'Mọi phụ thuộc đầy đủ vào khóa'
  ],'Loại các phụ thuộc bộ phận để đạt 2NF, sau đó xử lý các phụ thuộc vi phạm 3NF. Phân rã còn phải được kiểm tra nối không mất mát.');
  reviseById('erd143','acf72486-7f60-41a3-aa98-2dbbefdcca17',
    '<p>Mỗi khoa có đúng một chủ nhiệm. Một giáo sư làm chủ nhiệm tối đa một khoa và có thể không làm chủ nhiệm. Chọn ánh xạ dùng khóa ngoại trực tiếp để thực thi cả hai điều kiện.</p>',null,
    'Đặt ChairProfID trong DEPARTMENT. NOT NULL buộc có chủ nhiệm, khóa ngoại buộc giáo sư tồn tại và UNIQUE ngăn một giáo sư chủ nhiệm nhiều khoa.');
  reviseById('ptit250',38,'Cho SinhVien(MaSV, TenSV, ChuyenNganh) có khóa chính (MaSV, ChuyenNganh). Một sinh viên có thể học nhiều chuyên ngành và có một tên theo MaSV. Truy vấn nào trả mỗi sinh viên chưa đăng ký CNTT đúng một lần?',[
    "SELECT MaSV, TenSV FROM SinhVien WHERE ChuyenNganh <> 'CNTT'",
    "SELECT DISTINCT MaSV, TenSV FROM SinhVien WHERE ChuyenNganh = 'CNTT'",
    "SELECT DISTINCT s.MaSV, s.TenSV FROM SinhVien s WHERE NOT EXISTS (SELECT 1 FROM SinhVien t WHERE t.MaSV=s.MaSV AND t.ChuyenNganh='CNTT')",
    "SELECT DISTINCT s.MaSV, s.TenSV FROM SinhVien s WHERE NOT EXISTS (SELECT 1 FROM SinhVien t WHERE t.ChuyenNganh='CNTT')"
  ],'Kiểm tra không tồn tại ngành CNTT cho từng MaSV, không chỉ lọc các dòng ngành khác CNTT. DISTINCT gộp các dòng ngành của cùng sinh viên.');
  for (const id of [39,57,61]) {
    const q=CSDL_DATA.ptit250.find(item=>item.id===id);
    reviseById('ptit250',id,'Dùng SQL Server. '+q.question.replace(/\s*Thiếu GROUP BY\s*$/,'').trim(),null,
      id===61?'TenSV không được gom nhóm trong khi AVG(Diem) là hàm tổng hợp. SQL Server báo lỗi.':
      'Cột được dùng trong HAVING không có trong GROUP BY và không được tổng hợp. SQL Server báo lỗi.');
  }
  for (const id of [46,49]) {
    const q=CSDL_DATA.ptit250.find(item=>item.id===id);
    reviseById('ptit250',id,q.question.replace(/[‘’]/g,"'"),null,
      id===46?'IN giữ khách ở bất kỳ một trong ba thành phố đã liệt kê. SELECT trả về tên và điện thoại.':
      'WHERE lọc các sản phẩm Cotton; SUM cộng DonGia của các dòng thỏa và bỏ qua NULL.');
  }
  const weight=CSDL_DATA.ptit250.find(q=>q.id===47);
  const weightOptions=weight.options.slice();
  weightOptions[3]='Mã và mô tả của mọi mặt hàng có trọng lượng nằm giữa 100 và 200, không gồm hai đầu mút.';
  reviseById('ptit250',47,weight.question,weightOptions,'So sánh > và < loại hai đầu mút. Giá trị thập phân như 100.5 vẫn được chọn.');
  const minText=CSDL_DATA.ptit250.find(q=>q.id===48);
  minText.answer=0;
  reviseById('ptit250',48,'Cho cột MoTaSanPham có kiểu chuỗi. SELECT MIN(MoTaSanPham) FROM SanPham trả về gì?',[
    'Một giá trị chuỗi nhỏ nhất theo quy tắc đối chiếu của cột; trả NULL nếu không có giá trị khác NULL',
    'Một dòng chứa tất cả cột của sản phẩm có mô tả nhỏ nhất',
    'Độ dài nhỏ nhất trong số các mô tả',
    'Chỉ ký tự đầu tiên của mỗi mô tả'
  ],'MIN áp dụng thứ tự so sánh của kiểu dữ liệu. Truy vấn tổng hợp này cho một giá trị, không trả toàn bộ hàng.');
  const buyer=CSDL_DATA.ptit250.find(q=>q.id===58);
  const buyerOptions=buyer.options.slice();
  buyerOptions[2]="SELECT c.TenKH FROM KhachHang c WHERE EXISTS (SELECT 1 FROM DatHang o WHERE o.MaKH=c.MaKH AND o.MaSP='P02')";
  reviseById('ptit250',58,'Cho KhachHang(MaKH, TenKH) và DatHang(MaDH, MaKH, MaSP). MaKH là khóa của KhachHang. Truy vấn nào trả tên mỗi khách đã mua sản phẩm P02 đúng một dòng theo mã khách, kể cả khi khách mua nhiều lần?',buyerOptions,
    'EXISTS kiểm tra có ít nhất một đơn P02 theo MaKH mà không nhân số dòng khách. Hai khách khác mã có thể cùng tên.');
  const nullFreeNotIn=CSDL_DATA.ptit250.find(q=>q.id===59);
  reviseById('ptit250',59,nullFreeNotIn.question.replace('Cho 2 câu truy vấn SQL sau:','Giả sử SinhVien.MaSV và KetQua.MaSV đều NOT NULL. So sánh tập kết quả của hai truy vấn:'),null,
    'Khi mã sinh viên hai phía không thể NULL, NOT IN và NOT EXISTS tương quan đều loại sinh viên có kết quả ở môn CSDL.');
  const bag=CSDL_DATA.ptit250.find(q=>q.id===64);
  reviseById('ptit250',64,bag.question.replace('cho hai quan hệ','Cho hai bảng, xét số lần lặp của mỗi giá trị N trong SQL và không dùng DISTINCT. Hai bảng'),[
    'Hai truy vấn luôn trả cùng số lần lặp cho mỗi N','Hai truy vấn luôn có khác biệt','Mỗi N xuất hiện trong P ít nhất nhiều lần bằng trong T; hai kết quả có thể bằng nhau','Mỗi N xuất hiện trong T ít nhất nhiều lần bằng trong P, kể cả khi một dòng C khớp nhiều dòng A'
  ],'Với mỗi dòng C, phép nối P sinh một lượt cho mỗi dòng A khớp. Truy vấn T giữ dòng C đúng một lượt nếu có ít nhất một dòng khớp.');
  for (const [key, [prompt, changes, note]] of Object.entries({
  "ptit250:73": [
    "Cho NhaCungCap(MaNCC, TenNCC, ThanhPho), HangHoa(MaHang, TenHang) và CungUng(MaNCC, MaHang, SoLuong). Mỗi cặp nhà cung cấp–mặt hàng có thể có nhiều dòng cung ứng. Với mỗi mặt hàng có dòng cung ứng trên 100 đơn vị từ Atlanta, truy vấn MySQL nào trả mã, tên hàng và số nhà cung cấp phân biệt thỏa điều kiện?",
    {
      "2": "SELECT h.MaHang, h.TenHang, COUNT(DISTINCT n.MaNCC) FROM HangHoa h JOIN CungUng c ON c.MaHang=h.MaHang JOIN NhaCungCap n ON n.MaNCC=c.MaNCC WHERE n.ThanhPho='Atlanta' AND c.SoLuong>100 GROUP BY h.MaHang,h.TenHang"
    },
    "WHERE lọc theo từng dòng cung ứng. COUNT(DISTINCT n.MaNCC) đếm mỗi nhà cung cấp một lần cho mỗi mặt hàng, dù có nhiều dòng đạt ngưỡng."
  ],
  "ptit250:75": [
    "Cho CungUng(MaNCC, MaHang, SoLuong). Truy vấn nào trả một dòng cho mỗi mã hàng đã có cung ứng, gồm mã hàng và tổng số lượng qua mọi nhà cung cấp?",
    null,
    "GROUP BY MaHang tạo một nhóm cho mỗi mặt hàng. SUM cộng số lượng của các dòng trong nhóm. Nhóm thêm MaNCC sẽ tách một mặt hàng thành nhiều dòng."
  ],
  "ptit250:76": [
    "Cho PhongBan(MaPB, TenPB, NganSach) và NhanVien(MaNV, TenNV, Luong, MaPB). Chỉ xét phòng có ít nhất một nhân viên và giả sử Luong luôn có giá trị. Truy vấn nào trả về tên các phòng có ngân sách nhỏ hơn tổng lương của nhân viên thuộc phòng đó?",
    null,
    "Truy vấn con dùng mã của phòng hiện tại để chỉ cộng lương nhân viên thuộc phòng đó. SUM trên tập rỗng trả NULL nên phòng không có nhân viên không thỏa điều kiện."
  ],
  "ptit250:102": [
    "Từ khóa nào loại những dòng trùng nhau trên toàn bộ danh sách cột được chọn?",
    null,
    "SELECT DISTINCT a, b giữ một dòng cho mỗi cặp (a, b) phân biệt."
  ],
  "ptit250:111": [
    "Bảng Employee có n dòng, với n > 1. SELECT e1.name, e2.name FROM Employee e1 CROSS JOIN Employee e2 trả về chính xác bao nhiêu dòng?",
    {
      "1": "n²"
    },
    "Mỗi dòng phía e1 ghép với cả n dòng phía e2. Tổng cộng n × n dòng, kể cả khi tên trùng nhau."
  ],
  "ptit250:127": [
    "Khi DROP TABLE thực thi thành công, dữ liệu của chính bảng bị xóa sẽ ra sao?",
    null,
    "DROP TABLE xóa cả định nghĩa lẫn dữ liệu của bảng. Một bảng đang được tham chiếu bởi khóa ngoại có thể khiến hệ quản trị từ chối lệnh."
  ],
  "ptit250:130": [
    "Nếu DELETE FROM T thực thi thành công mà không có WHERE hoặc LIMIT, điều gì xảy ra với dữ liệu trong bảng T?",
    {
      "2": "Tất cả dòng trong T bị xóa, cấu trúc bảng vẫn còn."
    },
    "Không có điều kiện WHERE nên mọi dòng đều thuộc phạm vi của lệnh DELETE."
  ],
  "ptit250:213": [
    "Trong MySQL 8.4, tên nào dưới đây không phải hàm tổng hợp dựng sẵn?",
    null,
    "MySQL dùng SUM để tính tổng. Hàm TOTAL tồn tại trong SQLite, vì vậy cần ghi rõ hệ quản trị."
  ],
  "ptit250:222": [
    "Trong SQL Server, hai bảng trong cùng một cơ sở dữ liệu có thể có cùng tên riêng khi nào?",
    [
      "Khi do hai tài khoản khác nhau tạo trong cùng schema.",
      "Khi chúng thuộc hai schema khác nhau.",
      "Khi có số lượng cột khác nhau trong cùng schema.",
      "Khi được tạo tại hai thời điểm khác nhau trong cùng schema."
    ],
    "Tên đầy đủ gồm cả schema. Ví dụ, dbo.NhanVien và nhansu.NhanVien là hai bảng có thể cùng tồn tại."
  ],
  "ptit250:223": [
    "Cho R(A,B,C) gồm (a1,b1,c1), (a1,b2,c2), (a2,b1,c1), (a2,b3,c2), (a2,b3,c3), (a4,b3,c3). Cho S(B,C) gồm (b1,c1), (b2,c2), (b4,c3), (b5,c2). SELECT A FROM R WHERE B = ANY (SELECT B FROM S) trả về những dòng nào, xét cả lần lặp?",
    null,
    "Điều kiện khớp b1 hoặc b2, nên giữ ba dòng đầu và chiếu A. Không có DISTINCT, cả hai lần xuất hiện của a1 đều được giữ. Thứ tự dòng không được đảm bảo."
  ],
  "ptit250:250": [
    "Trong MySQL, tên nào không phải tên hàm tổng hợp dựng sẵn?",
    null,
    "Tên hàm tính trung bình là AVG."
  ],
  "sqlMcq143:4": [
    "Lệnh DML nào xóa các dòng được chọn bằng điều kiện WHERE?",
    null,
    "DELETE FROM T WHERE điều_kiện xóa các dòng thỏa điều kiện. TRUNCATE TABLE xóa toàn bộ dữ liệu của bảng."
  ],
  "sqlMcq143:25": [
    "Có thể viết phép nối trong bằng FROM T1, T2 WHERE T1.id = T2.id mà không dùng từ khóa JOIN không?",
    [
      "Không",
      "Có"
    ],
    "FROM liệt kê hai nguồn, sau đó WHERE giữ các cặp khớp. Dạng INNER JOIN … ON diễn đạt rõ điều kiện ghép."
  ],
  "sqlMcq143:38": [
    "Trong MySQL, chọn mọi dòng có LastName nằm trong khoảng từ Hansen đến Pettersen, bao gồm hai giá trị biên theo đối chiếu của cột. Không yêu cầu sắp xếp đầu ra.",
    null,
    "BETWEEN dùng điều kiện biên bao hàm. Nếu cần thứ tự đầu ra thì bổ sung ORDER BY."
  ],
  "sqlMcq143:42": [
    "Bảng Persons gồm đúng hai cột theo thứ tự FirstName, LastName. Câu nào chèn một dòng có FirstName = Jimmy và LastName = Jackson?",
    {
      "0": "INSERT INTO Persons (FirstName, LastName) VALUES ('Jimmy', 'Jackson')"
    },
    "Danh sách cột xác định rõ từng giá trị được ghi vào đâu."
  ],
  "sqlMcq143:43": [
    "Cho bảng Persons có LastName và các cột còn lại đều cho phép NULL, có mặc định hoặc tự sinh. Lệnh nào chèn một dòng mới với LastName = Olsen?",
    null,
    "INSERT INTO Persons (LastName) chỉ cung cấp giá trị cho LastName. Các cột còn lại dùng mặc định, giá trị tự sinh hoặc NULL theo khai báo."
  ],
  "sqlMcq143:45": [
    "Xóa toàn bộ các dòng trong Persons có FirstName bằng Peter bằng truy vấn nào?",
    null,
    "DELETE xóa cả dòng thỏa WHERE, kể cả khi nhiều người cùng tên Peter."
  ],
  "sqlMcq143:47": [
    "Kiểu nối nào chỉ giữ các cặp dòng thỏa điều kiện ON?",
    [
      "INNER JOIN",
      "LEFT OUTER JOIN",
      "RIGHT OUTER JOIN",
      "FULL OUTER JOIN"
    ],
    "INNER JOIN chỉ trả các cặp thỏa điều kiện. Các phép nối ngoài còn giữ dòng không có đối tác ở phía tương ứng."
  ],
  "sqlMcq143:104": [
    "Trong một truy vấn gom nhóm, HAVING có vai trò gì?",
    [
      "Chèn dòng mới",
      "Ghép hai bảng",
      "Lọc dòng trước khi gom nhóm",
      "Lọc các nhóm theo điều kiện"
    ],
    "WHERE lọc dòng đầu vào. HAVING lọc nhóm, ví dụ HAVING COUNT(*) > 5."
  ],
  "sqlMcq143:106": [
    "Cho Sales(SaleDate) có kiểu DATE trong MySQL. Truy vấn nào lấy các dòng từ ngày 12/10/2005 đến ngày 01/01/2006, tính cả hai ngày?",
    [
      "SELECT * FROM Sales WHERE SaleDate BETWEEN '2005-10-12' AND '2006-01-01'",
      "SELECT * FROM Sales WHERE SaleDate > '2005-10-12' AND SaleDate < '2006-01-01'",
      "SELECT * FROM Sales WHERE SaleDate >= '2006-01-01'"
    ],
    "Chuỗi ngày viết theo YYYY-MM-DD. BETWEEN trên cột DATE giữ cả hai ngày biên."
  ],
  "sqlMcq143:120": [
    "Để lọc từng dòng trong bảng Persons theo mẫu FirstName bắt đầu bằng A trước khi gom nhóm, mệnh đề nào chứa điều kiện FirstName LIKE 'A%'?",
    null,
    "Trong truy vấn này, WHERE lọc từng dòng. LIKE là toán tử so khớp mẫu và cũng có thể xuất hiện ở vị trí khác cho phép điều kiện."
  ],
  "sqlMcq143:124": [
    "Trong MySQL, câu lệnh nào dùng DELETE để xóa toàn bộ dòng của bảng Sales?",
    null,
    "DELETE FROM Sales trả cấu trúc bảng về trạng thái rỗng nếu lệnh thực thi thành công. MySQL yêu cầu FROM trong dạng DELETE một bảng."
  ],
  "sqlMcq143:130": [
    "Cho đúng một bảng customers gồm customer_name và cat_id. Trong MySQL, câu nào lấy customer_name của các dòng có cat_id = 12?",
    null,
    "SELECT ghi các cột cần lấy, FROM chỉ bảng nguồn, WHERE lọc trước ORDER BY."
  ],
  "sqlMcq143:132": [
    "Bỏ qua quyền và trạng thái cơ sở dữ liệu. Câu nào có cú pháp sai trong MySQL?",
    null,
    "IF NOT EXISTS nằm sau CREATE DATABASE và trước tên cơ sở dữ liệu. Dấu chấm phẩy là ký hiệu kết thúc câu lệnh ở phía công cụ khách."
  ],
  "sqlMcq143:137": [
    "Cho Users(Username, Password). Truy vấn MySQL nào trả riêng hai cột Username và Password cho mọi người dùng?",
    null,
    "Dấu phẩy phân tách hai biểu thức kết quả. AND nối điều kiện logic."
  ],
  "sqlMcq143:138": [
    "Trong MySQL, chèn vào Projects với danh sách cột tường minh ProjectName, ProjectDescription bằng câu lệnh nào?",
    null,
    "Tên cột được ghi trong dấu ngoặc sau tên bảng. MySQL cho phép lược INTO trong một số dạng INSERT, nên yêu cầu danh sách cột tường minh giúp phân biệt lựa chọn."
  ],
  "sqlMcq143:140": [
    "Trong MySQL 8.4 với ONLY_FULL_GROUP_BY bật, truy vấn nào trả CustomerName và số dòng có CustomerName khác NULL trong mỗi nhóm tên? Giả sử cột CustomerName không duy nhất.",
    null,
    "GROUP BY CustomerName tạo một nhóm cho mỗi tên. COUNT(CustomerName) bỏ qua NULL. ORDER BY chỉ sắp xếp và không tạo nhóm."
  ],
  "sqlMcq143:146": [
    "Trong SQL Server, ALTER TABLE dùng để làm gì?",
    [
      "Thêm, sửa hoặc bỏ cột hay ràng buộc của bảng đã có.",
      "Đổi giá trị của một dòng dữ liệu.",
      "Tạo một bảng mới.",
      "Thêm một dòng vào bảng."
    ],
    "ALTER TABLE sửa cấu trúc. UPDATE sửa giá trị của dòng. SQL Server có thủ tục sp_rename riêng để đổi tên cột."
  ],
  "sqlMcq143:203": [
    "Cho Khoa(makhoa CHAR(10) PRIMARY KEY, tenkhoa CHAR(30), dienthoai CHAR(11)). Lệnh nào tạo GiangVien với magv là khóa chính và makhoa là khóa ngoại tham chiếu Khoa(makhoa)?",
    null,
    "FOREIGN KEY (makhoa) REFERENCES Khoa(makhoa) nối cột của bảng con với khóa được tham chiếu của bảng Khoa."
  ],
  "sqlMcq143:205": [
    "Chọn mẫu khai báo ràng buộc CHECK có tên CK_Luong tại mức bảng trong CREATE TABLE.",
    [
      "CONSTRAINT CK_Luong CHK (Luong >= 0)",
      "CONSTRAINT CHECK (Luong >= 0)",
      "CONSTRAINT CK_Luong CHECK (Luong >= 0)",
      "CHECK CK_Luong CONSTRAINT (Luong >= 0)"
    ],
    "CONSTRAINT CK_Luong đặt tên ràng buộc, phần CHECK mô tả điều kiện trên dữ liệu."
  ],
  "sqlMcq143:206": [
    "Trong SQL Server, giả sử phiên làm việc chưa có giao dịch đang mở. BEGIN TRAN rồi thực hiện các lệnh cập nhật thành công và COMMIT có ý nghĩa gì?",
    {
      "0": "Mở giao dịch, thực hiện cập nhật và xác nhận thay đổi khi COMMIT thành công."
    },
    "BEGIN TRAN mở giao dịch tường minh. COMMIT xác nhận thay đổi của giao dịch ngoài cùng."
  ],
  "sqlMcq143:214": [
    "Trong SQL Server, cơ sở dữ liệu QuanLyTuyenSinh có bảng dbo.DiemKhoiA(SoBaoDanh, KetQua), mỗi thí sinh một dòng. Câu nào đếm các thí sinh có kết quả Đỗ?",
    [
      "SELECT COUNT(*) FROM dbo.DiemKhoiA WHERE KetQua = N'Đỗ'",
      "SELECT COUNT(*) FROM dbo.DiemKhoiA WHERE KetQua = N'Trượt'",
      "SELECT COUNT(*) FROM dbo.DiemKhoiA ORDER BY KetQua = N'Đỗ'",
      "SELECT COUNT(*) FROM dbo.DiemKhoiA"
    ],
    "FROM phải trỏ tới bảng DiemKhoiA. WHERE giữ các dòng Đỗ trước bước COUNT(*). Tiền tố N giữ chuỗi Unicode trong T-SQL."
  ],
  "sqlMcq143:216": [
    "Trong SQL Server, SELECT RIGHT(N'Hà Nội', 3) trả về chuỗi nào?",
    null,
    "RIGHT lấy ba ký tự cuối của chuỗi, tức Nội. Tiền tố N khai báo literal Unicode."
  ],
  "sqlMcq143:219": [
    "Khi khai báo trigger DML trong SQL Server bằng CREATE TRIGGER tên ON đối_tượng AFTER INSERT AS ..., phần sau ON xác định gì?",
    {
      "1": "Tên bảng đích mà trigger AFTER được gắn vào."
    },
    "ON chỉ đối tượng đích. Trigger AFTER gắn trên bảng, còn INSTEAD OF có thể dùng cho view."
  ],
  "sqlMcq143:221": [
    "Trong SQL Server, lệnh nào vô hiệu hóa trigger DML dbo.trg_Log thuộc bảng dbo.DonHang?",
    [
      "DISABLE TRIGGER dbo.trg_Log IN dbo.DonHang",
      "DISABLE TRIGGER dbo.trg_Log ON dbo.DonHang",
      "DROP TRIGGER dbo.trg_Log",
      "ALTER TABLE dbo.DonHang DROP TRIGGER dbo.trg_Log"
    ],
    "DISABLE TRIGGER … ON … tạm tắt trigger mà vẫn giữ định nghĩa."
  ],
  "sqlMcq143:223": [
    "Trong SQL Server, biến @Ma kiểu INT đã được khai báo. Cặp lệnh nào minh họa hai cách hợp lệ để gán giá trị 7?",
    [
      "SET @Ma = 7 hoặc SELECT @Ma = 7",
      "SET Ma = 7 hoặc SELECT Ma = 7",
      "ASSIGN @Ma = 7 hoặc PRINT @Ma = 7",
      "UPDATE @Ma = 7 hoặc INSERT @Ma = 7"
    ],
    "Cả SET lẫn SELECT đều gán được giá trị cho biến cục bộ. Tên biến bắt đầu bằng @."
  ],
  "sqlMcq143:227": [
    "Trong SQL Server, nếu một tài khoản chỉ được đọc bảng BaoCao, thao tác nào áp dụng đúng nguyên tắc cấp quyền tối thiểu?",
    [
      "Chỉ cấp SELECT trên bảng BaoCao.",
      "Cấp CONTROL trên cơ sở dữ liệu.",
      "Cấp SELECT và UPDATE trên mọi bảng.",
      "Thêm tài khoản vào db_owner."
    ],
    "Cấp quyền SELECT đúng đối tượng đủ cho nhu cầu đọc. Các quyền khác mở rộng phạm vi thao tác."
  ],
  "sqlMcq143:228": [
    "Trong SQL Server, bật Allow Nulls khi thiết kế một cột có ý nghĩa gì?",
    [
      "Mọi cột trong bảng đều bắt buộc có giá trị.",
      "Mọi dữ liệu thiếu sẽ tự chuyển thành 0.",
      "Cột đó được phép lưu giá trị NULL.",
      "Cột đó bắt buộc phải có giá trị DEFAULT."
    ],
    "Cột cho phép NULL có thể lưu giá trị chưa biết hoặc không áp dụng. DEFAULT là khai báo riêng."
  ],
  "sqlMcq143:229": [
    "Kiểu datetime của SQL Server lưu những thành phần nào?",
    [
      "Chỉ ngày, tháng, năm.",
      "Chỉ ngày và múi giờ.",
      "Ngày và giờ, không lưu độ lệch múi giờ.",
      "Chỉ giờ, phút, giây."
    ],
    "datetime lưu phần ngày và phần thời gian. Định dạng nhập hoặc hiển thị không phải kiểu lưu trữ. datetimeoffset có thêm độ lệch múi giờ."
  ],
  "sqlMcq143:230": [
    "Trong thiết kế bảng, Data Type của một cột dùng để làm gì?",
    [
      "Khai báo kiểu giá trị cột có thể lưu.",
      "Khai báo tên cột.",
      "Chỉ định khóa ngoại của cột.",
      "Chọn thứ tự hiển thị cột."
    ],
    "Kiểu dữ liệu quy định miền giá trị và các phép toán phù hợp, ví dụ INT, DATE hoặc DECIMAL(7,4)."
  ],
  "sqlMcq143:238": [
    "Trong SQL Server, mô tả nào đúng về kiểu nchar(n)?",
    [
      "Chuỗi Unicode có độ dài thay đổi.",
      "Chuỗi không Unicode có độ dài thay đổi.",
      "Chuỗi Unicode có độ dài lưu trữ cố định, n tính theo cặp byte.",
      "Chuỗi Unicode luôn chứa đúng n ký tự theo nghĩa ký tự hiển thị."
    ],
    "nchar(n) có độ dài lưu trữ cố định. Một ký tự bổ sung trong UTF-16 có thể cần hai cặp byte."
  ],
  "sqlMcq143:240": [
    "Trong SQL Server, mô tả nào đúng về kiểu nvarchar(50)?",
    [
      "Chuỗi không Unicode có độ dài thay đổi.",
      "Chuỗi không Unicode có độ dài cố định.",
      "Chuỗi Unicode có độ dài thay đổi, tối đa 50 cặp byte.",
      "Chuỗi Unicode có độ dài lưu trữ cố định."
    ],
    "nvarchar lưu chuỗi Unicode với độ dài thay đổi. Tham số 50 tính theo cặp byte. Số ký tự lưu được có thể thấp hơn với ký tự bổ sung."
  ],
  "sqlMcq143:243": [
    "Cách nào đặt tên CK_Diem cho ràng buộc CHECK bảo đảm Diem nằm từ 0 đến 10 trong CREATE TABLE?",
    [
      "CONSTRAINT CK_Diem CHECK (Diem BETWEEN 0 AND 10)",
      "CONSTRAINT CHECK (Diem BETWEEN 0 AND 10)",
      "CHECK (Diem BETWEEN 0 AND 10)",
      "CONSTRAINT CK_Diem CHECK (Diem > 10)"
    ],
    "CHECK không có tên tường minh vẫn hợp lệ, nhưng chỉ phương án A vừa đặt tên CK_Diem vừa kiểm tra đúng khoảng yêu cầu."
  ]
})) {
    const [bank, id] = key.split(':');
    const original = CSDL_DATA[bank].find(item => item.id === Number(id));
    const choices = Array.isArray(changes) ? changes : original.options.map((choice, i) => changes?.[i] ?? choice);
    reviseById(bank, Number(id), prompt, choices, note);
  }
  for (const [key, [prompt, note, changes]] of Object.entries({
  "anhxa:19": [
    "Student và Course liên kết N–N qua Enroll có thuộc tính Grade. Mỗi sinh viên ghi danh một môn tối đa một lần trong phạm vi bài toán. Chọn ánh xạ đúng.",
    "ENROLL có hai khóa ngoại. Cặp (SID,CID) định danh lần ghi danh và Grade thuộc lần ghi danh đó.",
    null
  ],
  "anhxa:36": [
    "Theo ERD, mỗi bệnh nhân thuộc đúng một bệnh viện và có thể được chẩn đoán nhiều bệnh. Một bệnh có thể được chẩn đoán cho nhiều bệnh nhân. Chọn ánh xạ lưu mỗi cặp bệnh nhân–bệnh đúng một lần.",
    "HospitalID là khóa ngoại bắt buộc ở PATIENT. DIAGNOSED_WITH giữ khóa ghép (PatientID,DiseaseID). Bệnh viện đã xác định qua bệnh nhân.",
    null
  ],
  "anhxa:44": [
    "Một nhân viên có thể được giao lại cùng công việc vào các ngày khác nhau. Mỗi cặp nhân viên–công việc có tối đa một lần giao trong một ngày. Chọn ánh xạ phù hợp với sơ đồ.",
    "Cặp (EID,TID) chưa đủ vì cùng người và công việc có thể xuất hiện ngày khác. Khóa đầy đủ là (EID,TID,Date).",
    null
  ],
  "anhxa:47": [
    "Cho ERD trong hình. Chọn ánh xạ dùng một bảng riêng cho Vehicle và một bảng riêng cho mỗi lớp con Car, Truck.",
    "VID là khóa chính của VEHICLE. Trong CAR và TRUCK, VID vừa là khóa chính vừa là khóa ngoại tham chiếu bản ghi lớp cha.",
    null
  ],
  "anhxa:50": [
    "Theo ERD, mỗi đội có một kết quả tổng hợp cho mỗi giải mà đội tham gia. Chọn ánh xạ lưu được kết quả theo cặp đội–giải.",
    "Đặt Result trong bảng liên kết PARTICIPATE. Mỗi cặp (TID,TrID) có một kết quả.",
    null
  ],
  "anhxa:55": [
    "Theo ERD, bác sĩ có thể kê cùng một thuốc cho cùng một bệnh nhân nhiều lần trong ngày. Mỗi lần kê có một mã RxID duy nhất và vẫn cần lưu ngày kê cùng liều dùng. Ba bảng thực thể đã tồn tại. Chọn định nghĩa bảng lần kê.",
    "Khóa ghép (DoctorID,PatientID,MedID,Date) chỉ phân biệt đến ngày và sẽ chặn lần kê thứ hai trong ngày. RxID định danh từng lần kê.",
    {
      "1": "PRESCRIPTION(RxID PK, DoctorID FK, PatientID FK, MedID FK, Dose, Date)",
      "2": "PRESCRIPTION(DoctorID FK, PatientID FK, MedID FK, Dose, Date, PK(DoctorID,PatientID,MedID,Date))"
    }
  ],
  "erd143:a3cec6ae-cc87-4e54-8991-5f66e0e6920b": [
    "Cho ENROLL là bảng đăng ký môn. Sinh viên được đăng ký nhiều môn và một môn được nhiều sinh viên đăng ký. Cặp (SID,CID) là duy nhất theo quy tắc nghiệp vụ. Phát biểu nào đúng?",
    "SID có thể lặp giữa nhiều môn. CID có thể lặp giữa nhiều sinh viên. Cặp (SID,CID) kết hợp mới định danh được dòng.",
    null
  ],
  "erd143:8c732cee-6439-4678-9c2c-bd13fd9cfa41": [
    "Age là tuổi tại ngày tra cứu và tính được từ BirthDate. Để tránh lưu dữ liệu dư thừa, nên ánh xạ thuộc tính này thế nào?",
    "Tuổi thay đổi khi qua sinh nhật dù bản ghi không được sửa. Lưu ngày sinh đủ để tính tuổi tại ngày cần tra cứu.",
    null
  ],
  "erd143:bc721cf0-a351-4f54-a21d-ebee67180469": [
    "Trong bảng A, cột B_ID tham chiếu B. B_ID phải có giá trị và hai dòng A không được dùng chung một B_ID. Cần khai báo thêm ràng buộc nào trên cột đó?",
    "NOT NULL buộc một dòng A tham chiếu B. UNIQUE chặn hai dòng A dùng cùng B.",
    {
      "0": "Cả UNIQUE và NOT NULL."
    }
  ],
  "erd143:bf2c0f29-eccb-4eeb-b35f-ffda0a8c3e93": [
    "A có B_ID vừa là khóa ngoại, vừa UNIQUE và NOT NULL, tham chiếu khóa chính của B. Tình huống nào vẫn được phép?",
    "Các ràng buộc ở A kiểm soát chiều tham chiếu A sang B. Chúng chưa buộc mỗi B phải được A tham chiếu.",
    [
      "A tham chiếu một ID không tồn tại trong B.",
      "Có dòng B chưa được dòng A nào tham chiếu.",
      "Hai dòng A cùng tham chiếu một ID của B.",
      "Một dòng A có B_ID là NULL."
    ]
  ],
  "erd143:b1b36ab7-4708-48d0-857f-21e02687e081": [
    "Chọn ánh xạ phù hợp nhất với sơ đồ. Mỗi chuyến có đúng một hãng, một sân bay đi và một sân bay đến. Với mỗi chuyến cần lưu ngày, giờ đi, giờ đến và số ghế.",
    "Ba liên kết đều đưa khóa ngoại bắt buộc vào FLIGHT. Sân bay đi và đến là hai vai trò riêng nên cần hai cột. Số ghế cũng phải được lưu theo chuyến.",
    {
      "3": "AIRLINE(AirlineID PK, Name); AIRPORT(AirportID PK, Name); FLIGHT(FlightID PK, AirlineID FK→AIRLINE NOT NULL, OriginAirportID FK→AIRPORT NOT NULL, DestAirportID FK→AIRPORT NOT NULL, DepartTime, LandTime, Date, Seats)"
    }
  ],
  "erd143:f7a44c6d-900f-4d77-a45a-f03e18d0b864": [
    null,
    "Đặt CompID NOT NULL trong ASSET. VEHICLE và BUILDING dùng AssetID vừa làm khóa chính vừa làm khóa ngoại về ASSET.",
    {
      "0": "INSURANCE_COMPANY(CompID PK, Name); ASSET(AssetID PK, Value, Type); VEHICLE(AssetID PK/FK→ASSET, PlateNo); BUILDING(AssetID PK/FK→ASSET, Address); INSURES(AssetID FK→ASSET, CompID PK/FK→INSURANCE_COMPANY)"
    }
  ],
  "erd143:05f73b4f-11e3-40ce-b6b2-d5eec5f8c461": [
    "Chọn ánh xạ phù hợp với sơ đồ. Một môn có thể không mở vào một kỳ hoặc mở đúng một lớp trong kỳ đó. Lớp đã mở phải có phòng và giảng viên.",
    "Cặp (CID,SemID) định danh lớp. Nếu thêm IID vào khóa, cùng một môn và kỳ có thể xuất hiện nhiều lần với các giảng viên khác nhau.",
    {
      "1": "COURSE(CID PK, Title); SEMESTER(SemID PK, Name); INSTRUCTOR(IID PK, Name); OFFERING(CID FK→COURSE, SemID FK→SEMESTER, Room NOT NULL, IID FK→INSTRUCTOR NOT NULL, PK(CID,SemID))"
    }
  ],
  "phuthuocham:16": [
    "Cho F = {A→B, A→C, B→D}. Theo quy ước mỗi vế phải có đúng một thuộc tính, chọn phủ tối thiểu tương đương.",
    "Không bỏ được phụ thuộc nào mà vẫn suy ra F. Nếu dùng quy ước gộp cùng vế trái, có thể viết A→BC cùng B→D.",
    {
      "0": "{A→B, A→C, B→D}"
    }
  ],
  "phuthuocham:33": [
    "Cho R(A,B,C,D,E), F = {A→BC, B→C, CD→E, E→A}. Chọn phủ tối thiểu tương đương có đúng một thuộc tính ở mỗi vế phải.",
    "Tách A→BC thành A→B và A→C, rồi bỏ A→C vì suy ra được qua B.",
    null
  ],
  "chuanhoa:40": [
    "Cho R(A,B,C) ở 1NF với F = {AB→C, A→C}. AB là khóa ứng viên duy nhất. Dạng chuẩn đầu tiên mà R vi phạm là gì?",
    "C ngoài khóa phụ thuộc vào A, một phần thực sự của khóa AB. Vì vậy R vi phạm 2NF.",
    {
      "1": "3NF",
      "2": "2NF"
    }
  ],
  "daisoquanhe:7": [
    "Trong phép chia R(A,B) ÷ S(B), xét các giá trị A xuất hiện trong R. Điều kiện để một giá trị A xuất hiện trong kết quả là gì?",
    "Giữ A khi cặp (A,B) có trong R với mọi B thuộc S. Nếu S rỗng, mọi A có trong π_A(R) thỏa.",
    null
  ],
  "hutech356:3": [
    "Trong mô hình quan hệ, một phép θ-join giữa hai bảng dùng điều kiện nào?",
    "Nối tổng quát dùng điều kiện như A.x < B.y. Nối theo PK–FK là một trường hợp thường gặp.",
    {
      "1": "Bắt buộc có cột trùng tên.",
      "2": "Điều kiện so sánh trên thuộc tính của hai bảng, có thể dùng cột không phải khóa.",
      "3": "Chỉ được so sánh khóa chính với khóa chính."
    }
  ],
  "hutech356:4": [
    "Một ứng dụng lưu CSDL cá nhân trên một máy. Có thể kết luận gì chỉ từ mô tả này?",
    "Vị trí lưu trữ được nêu trong đề. Quyền, mức bảo vệ và khả năng truy cập đồng thời phụ thuộc cấu hình.",
    [
      "Người dùng luôn có quyền quản trị.",
      "Dữ liệu của ứng dụng nằm trên một máy.",
      "Dữ liệu chắc chắn an toàn hơn hệ khách–chủ.",
      "Chỉ một người có thể truy cập tại một thời điểm."
    ]
  ],
  "hutech356:5": [
    "MaSV và Email đều là khóa ứng viên của SINHVIEN. MaSV ổn định còn Email có thể đổi. Nên chọn khóa chính nào nếu ưu tiên mã định danh ổn định?",
    "MaSV ổn định hơn cho các tham chiếu. Cặp (MaSV,Email) là siêu khóa nhưng không tối thiểu.",
    [
      "MaSV",
      "Email",
      "Cặp (MaSV,Email)",
      "Bất kỳ cột nào, kể cả cột cho phép trùng"
    ]
  ],
  "hutech356:6": [
    "Cơ sở dữ liệu quan hệ là gì?",
    "CSDL quan hệ tổ chức dữ liệu thành các quan hệ. DBMS là phần mềm dùng để quản lý cơ sở dữ liệu đó.",
    [
      "Phần mềm quản trị dùng để tạo và truy vấn dữ liệu.",
      "Một chương trình soạn bảng tính.",
      "Bất kỳ tập dữ liệu nào được lưu trên máy chủ.",
      "Cơ sở dữ liệu được tổ chức theo mô hình dữ liệu quan hệ."
    ]
  ],
  "hutech356:7": [
    "Để DBMS kiểm tra mỗi mã khoa trong SINHVIEN tham chiếu một khoa đã có, cần khai báo liên kết nào?",
    "Khóa ngoại thực thi kiểm tra tham chiếu. Đặt cùng tên cột không tự tạo ràng buộc.",
    {
      "0": "Khóa ngoại SINHVIEN.MaKhoa tham chiếu khóa của KHOA.",
      "1": "Chỉ đặt cùng tên MaKhoa ở hai bảng."
    }
  ],
  "hutech356:10": [
    "Trong một bảng SQL, phát biểu nào sai khi phân biệt khóa chính và khóa ứng viên?",
    "Mỗi bảng SQL có tối đa một PRIMARY KEY. Khóa chính có thể gồm nhiều cột và vẫn có thể có các khóa ứng viên khác.",
    [
      "Có thể có nhiều khóa ứng viên.",
      "Khóa chính có thể gồm nhiều cột.",
      "Có thể khai báo nhiều PRIMARY KEY cho một bảng.",
      "Các khóa ứng viên còn lại có thể được thực thi bằng UNIQUE và NOT NULL."
    ]
  ],
  "hutech356:11": [
    "DBMS từ chối sửa SINHVIEN.MaKhoa thành mã không tồn tại trong bảng KHOA mà cột đang tham chiếu. Đây là ví dụ của ràng buộc nào?",
    "Toàn vẹn tham chiếu yêu cầu mã được tham chiếu tồn tại ở bảng cha, trừ trường hợp NULL được phép.",
    [
      "Toàn vẹn miền",
      "Toàn vẹn thực thể",
      "Toàn vẹn tham chiếu",
      "Phân quyền"
    ]
  ],
  "hutech356:18": [
    "Trong MySQL, cột HoTen được khai báo VARCHAR(30). Số 30 biểu thị giới hạn nào?",
    "30 là số ký tự tối đa. Số byte cần lưu tùy nội dung và bộ ký tự.",
    null
  ],
  "hutech356:19": [
    "Trong SQL, nhóm thao tác nào xác lập cấu trúc bảng và liên kết ban đầu?",
    "CREATE TABLE khai báo cấu trúc và các ràng buộc. INSERT, UPDATE và DELETE thao tác trên dữ liệu trong cấu trúc đó.",
    [
      "Tạo bảng, khai báo khóa chính và khóa ngoại.",
      "Chèn, sửa và xóa các dòng dữ liệu.",
      "Lọc, gom nhóm và sắp xếp kết quả.",
      "Đăng nhập, đăng xuất và đổi mật khẩu."
    ]
  ],
  "hutech356:21": [
    "Một tài khoản không có quyền SELECT bị từ chối đọc bảng. DBMS đang thực thi mục tiêu nào?",
    "Hệ quản trị kiểm tra quyền của tài khoản trước khi chạy thao tác.",
    [
      "Tăng tốc sao lưu",
      "Kiểm soát truy cập",
      "Chuẩn hóa các bảng",
      "Khôi phục bản ghi"
    ]
  ],
  "hutech356:22": [
    "Trong kiến trúc ba mức, lược đồ ngoài mô tả điều gì?",
    "Mức ngoài cung cấp khung nhìn theo nhu cầu của người sử dụng hoặc ứng dụng.",
    [
      "Cách trang dữ liệu được lưu trên đĩa.",
      "Toàn bộ lược đồ logic dùng chung.",
      "Cấu hình mạng máy chủ.",
      "Khung nhìn dữ liệu dành cho một nhóm người dùng hoặc ứng dụng."
    ]
  ],
  "hutech356:24": [
    "Trong kiến trúc ba mức, ánh xạ quan niệm–ngoài nối hai thành phần nào?",
    "Ánh xạ này diễn giải một khung nhìn theo lược đồ logic chung. Ánh xạ quan niệm–trong nối lược đồ logic và lược đồ lưu trữ.",
    [
      "Hai cách lưu vật lý.",
      "Hai khung nhìn ngoài.",
      "Một khung nhìn ngoài và lược đồ trong.",
      "Một lược đồ ngoài và lược đồ quan niệm."
    ]
  ],
  "hutech356:25": [
    "Tạo thêm chỉ mục mà người dùng vẫn dùng nguyên lược đồ logic và câu SQL cũ minh họa tính chất nào?",
    "Chỉ mục thay đổi tổ chức mức trong. Cấu trúc logic và cách truy vấn có thể giữ nguyên.",
    [
      "Toàn vẹn tham chiếu",
      "Độc lập dữ liệu vật lý",
      "Phục hồi giao dịch",
      "Độc lập dữ liệu logic"
    ]
  ],
  "hutech356:29": [
    "Trong một hệ phân cấp, hồ sơ nhân viên được sao chép dưới mọi dự án mà người đó tham gia. Khi sửa tên ở một dự án, rủi ro nào có thể xảy ra?",
    "Các bản sao của cùng dữ kiện có thể lệch nếu chỉ cập nhật một nơi. Đây là dị thường cập nhật.",
    [
      "Mọi bản sao tự đồng bộ.",
      "Thông tin nhân viên tự chuẩn hóa.",
      "Thêm dự án sẽ tự xóa bản sao cũ.",
      "Một số bản sao có thể vẫn mang tên cũ."
    ]
  ],
  "hutech356:32": [
    "Trong mô hình quan hệ, nếu thuộc tính được nhận diện bằng tên, đổi thứ tự hiển thị các hàng hoặc các cột có tác dụng gì?",
    "Quan hệ là tập các bộ. Nếu mọi giá trị vẫn gắn với đúng tên thuộc tính, việc đổi cách trình bày không thay đổi nội dung quan hệ.",
    [
      "Đổi thứ tự hàng làm thay đổi tập bộ.",
      "Nội dung quan hệ giữ nguyên.",
      "Đổi thứ tự cột làm mất một thuộc tính.",
      "Cả hai thao tác đều thay đổi khóa ứng viên."
    ]
  ],
  "hutech356:35": [
    "Cho A→B và A→C. Áp dụng trực tiếp luật hợp cho hai phụ thuộc đã cho thu được gì?",
    "Luật hợp gộp hai vế phải của các phụ thuộc có cùng vế trái A.",
    [
      "A→BC",
      "B→C",
      "C→B",
      "BC→A"
    ]
  ],
  "hutech356:40": [
    "Đầu ra của một biểu thức đại số quan hệ hợp lệ thuộc loại đối tượng nào?",
    "Đại số quan hệ có tính đóng. Kết quả là một quan hệ và có thể dùng làm đầu vào phép tiếp theo.",
    null
  ],
  "hutech356:42": [
    "Bảng ĐĂNG KÝ lưu cả tên môn. Xóa lượt đăng ký cuối cùng cũng làm mất tên môn khỏi hệ thống. Hiện tượng này gọi là gì?",
    "Xóa lượt đăng ký làm mất một dữ kiện độc lập về môn vì cả hai được lưu chung.",
    [
      "Dị thường chèn",
      "Dị thường cập nhật",
      "Dị thường xóa",
      "Vi phạm phân quyền"
    ]
  ],
  "hutech356:44": [
    "Hệ quản trị cơ sở dữ liệu (DBMS) là gì?",
    "DBMS là phần mềm quản lý CSDL. Nó cung cấp truy vấn, quản lý giao dịch, quyền và lưu trữ.",
    [
      "Hệ thống phần mềm dùng để lưu trữ, truy vấn, cập nhật và quản trị cơ sở dữ liệu.",
      "Tập các hàng đang lưu trong một bảng.",
      "Một bản sao lưu của cơ sở dữ liệu.",
      "Tên của lược đồ quan hệ."
    ]
  ],
  "hutech356:45": [
    "Một mô hình dữ liệu quy định những thành phần cơ bản nào?",
    "Mô hình mô tả cách tổ chức dữ liệu, các thao tác và các điều kiện xác định dữ liệu hợp lệ.",
    [
      "Chỉ vị trí vật lý của tệp.",
      "Cấu trúc dữ liệu, thao tác và ràng buộc.",
      "Chỉ danh sách tài khoản.",
      "Chỉ những hàng đang tồn tại."
    ]
  ],
  "hutech356:49": [
    "Mục tiêu thiết kế của chuẩn hóa dựa trên phụ thuộc hàm là gì?",
    "Chuẩn hóa tổ chức lại lược đồ theo phụ thuộc. Khi phân rã, cần kiểm tra nối không mất thông tin và khả năng bảo toàn phụ thuộc.",
    {
      "1": "Giảm dư thừa và các dị thường chèn, sửa, xóa do cách gom thuộc tính."
    }
  ],
  "hutech356:52": [
    "UPDATE GiaHang SET Gia = Gia + 1000 WHERE MaHang = 5 thay đổi điều gì nếu mã hàng là khóa và mã 5 tồn tại?",
    "UPDATE sửa giá trị trên dòng thỏa WHERE. ALTER TABLE mới sửa định nghĩa cột.",
    [
      "Giá trị Gia của dòng có MaHang = 5.",
      "Kiểu dữ liệu của cột Gia.",
      "Tên bảng GiaHang.",
      "Khóa chính của mọi dòng."
    ]
  ],
  "hutech356:54": [
    "Trong SELECT * FROM T WHERE a + 1 > b AND c = 1, điều kiện lọc dùng những nhóm toán tử nào?",
    "Dấu + là số học, > và = là so sánh, AND là logic.",
    [
      "Chỉ có toán tử tập hợp.",
      "Số học, so sánh và logic.",
      "Chỉ phép chiếu và phép nối.",
      "Chỉ có toán tử so sánh."
    ]
  ],
  "hutech356:55": [
    "Mệnh đề SQL nào xác định các cột để gom nhóm trước khi tính tổng hoặc đếm cho mỗi nhóm?",
    "GROUP BY chọn thuộc tính gom nhóm. SELECT có thể chứa SUM hoặc COUNT, còn HAVING lọc kết quả theo nhóm.",
    null
  ]
})) {
    const [bank, rawId] = key.split(':');
    const id = /^\d+$/.test(rawId) ? Number(rawId) : rawId;
    const source = CSDL_DATA[bank] || CSDL_DATA.onthiSets[bank];
    const original = source.find(item => item.id === id);
    const options = original.options || original.answers;
    const choices = Array.isArray(changes) ? changes : options.map((choice, i) => changes?.[i] ?? choice);
    reviseById(bank, id, prompt ?? original.content ?? original.question, choices, note);
  }
  for (const [id, question, note, options] of [
  [
    57,
    "Nhóm lệnh nào thuộc DDL và dùng để thay đổi cấu trúc cơ sở dữ liệu?",
    "DDL định nghĩa đối tượng và cấu trúc. INSERT thay đổi dữ liệu, còn GRANT cấp quyền.",
    [
      "INSERT, UPDATE, DELETE",
      "SELECT, JOIN, WHERE",
      "GRANT, REVOKE",
      "CREATE TABLE, ALTER TABLE, DROP TABLE"
    ]
  ],
  [
    59,
    "Khi máy khách gửi truy vấn qua mạng đến DBMS, mục tiêu nào thuộc bảo vệ ở mức mạng?",
    "Mạng là đường truyền giữa hai đầu. Bảo vệ dữ liệu đi qua đường truyền khác với cấp quyền trên bảng.",
    [
      "Bảo vệ dữ liệu trên đường truyền.",
      "Kiểm tra khóa ngoại của bảng.",
      "Tạo chỉ mục trong DBMS.",
      "Định nghĩa kiểu cột."
    ]
  ],
  [
    60,
    "Trong SQL Server, câu nào cấp quyền UPDATE trên bảng dbo.Diem cho người dùng U1?",
    "Cú pháp chỉ rõ quyền, đối tượng và người nhận. UPDATE tại đây là tên quyền được cấp.",
    [
      "GRANT UPDATE ON dbo.Diem TO U1",
      "GRANT ON dbo.Diem UPDATE TO U1",
      "GRANT UPDATE ON dbo.Diem FROM U1",
      "REVOKE UPDATE ON dbo.Diem FROM U1"
    ]
  ],
  [
    76,
    "Bảng T có các giá trị Khoa lần lượt là CNTT, CNTT, VT. SELECT Khoa, COUNT(*) FROM T GROUP BY Khoa tạo các nhóm nào?",
    "Hai dòng CNTT vào cùng nhóm. Dòng VT tạo nhóm riêng. COUNT(*) đếm số dòng trong từng nhóm.",
    [
      "CNTT có 2 dòng, VT có 1 dòng.",
      "Một nhóm duy nhất có 3 dòng.",
      "Ba nhóm, mỗi nhóm có 1 dòng.",
      "Chỉ có nhóm CNTT vì VT có một dòng."
    ]
  ],
  [
    77,
    "DBMS thực thi PRIMARY KEY và CHECK để bảo vệ tính toàn vẹn. Điều đó đảm bảo gì cho dữ liệu được chấp nhận?",
    "Tính toàn vẹn ở đây là tuân thủ các quy tắc đã khai báo. Một giá trị hợp lệ về hình thức vẫn có thể sai với thực tế nếu quy tắc hoặc dữ liệu đối chiếu chưa đủ.",
    [
      "Mọi giá trị khớp sự thật ngoài đời.",
      "Dữ liệu thỏa các ràng buộc được thực thi.",
      "Mọi người dùng có thể xem dữ liệu bất kỳ lúc nào.",
      "Ứng dụng không cần kiểm tra dữ liệu đầu vào."
    ]
  ],
  [
    78,
    "Khi đăng nhập, hệ thống kiểm tra mật khẩu hoặc mã xác thực để phục vụ bước nào?",
    "Xác thực kiểm tra danh tính. Phân quyền quyết định người đã xác thực được làm gì.",
    [
      "Chuẩn hóa dữ liệu.",
      "Xác thực danh tính.",
      "Xác định các bảng tài khoản được sửa.",
      "Sao lưu bảng tài khoản."
    ]
  ],
  [
    79,
    "Cho THUE_BAO(MaTB, HoTen, SDT, DiaChi), mỗi dòng là một thuê bao. Truy vấn MySQL nào đếm số thuê bao mang tên Lê Ngọc Hà?",
    "WHERE lọc đúng tên, COUNT(*) đếm số dòng còn lại và trả 0 nếu không có dòng khớp.",
    [
      "SELECT COUNT(*) FROM THUE_BAO WHERE HoTen = 'Lê Ngọc Hà'",
      "SELECT HoTen, DiaChi FROM THUE_BAO WHERE HoTen = 'Lê Ngọc Hà'",
      "SELECT * FROM THUE_BAO WHERE HoTen = 'Lê Ngọc Hà'",
      "SELECT COUNT(*) FROM THUE_BAO"
    ]
  ],
  [
    80,
    "Cho THUE_BAO(MaTB, Duong), mỗi dòng là một thuê bao, Duong có thể NULL. Truy vấn MySQL nào đếm số dòng chưa có tên đường?",
    "IS NULL chọn các dòng thiếu đường. COUNT(*) vẫn đếm các dòng này, còn COUNT(Duong) bỏ qua NULL.",
    [
      "SELECT COUNT(Duong) FROM THUE_BAO WHERE Duong IS NULL",
      "SELECT COUNT(*) FROM THUE_BAO WHERE Duong = NULL",
      "SELECT COUNT(*) FROM THUE_BAO WHERE Duong IS NULL",
      "SELECT COUNT(*) FROM THUE_BAO"
    ]
  ],
  [
    82,
    "Nhóm dữ liệu nào đều có thể xuất hiện trong một cơ sở dữ liệu phù hợp với ứng dụng?",
    "Hệ quản trị có thể xử lý số, chuỗi và dữ liệu nhị phân. Ứng dụng có thể lưu tệp trong CSDL hoặc lưu tham chiếu đến nơi chứa tệp.",
    [
      "Chỉ các tệp số liệu.",
      "Số, văn bản, hình ảnh và âm thanh.",
      "Chỉ số nguyên và văn bản.",
      "Chỉ dữ liệu đã mã hóa."
    ]
  ],
  [
    83,
    "Nhiều phòng ban dùng chung một CSDL. Nhận định nào mô tả đúng việc chia sẻ dữ liệu trong tình huống này?",
    "Chia sẻ CSDL không đồng nghĩa mọi người có cùng quyền. Có thể cấp quyền khác nhau theo vai trò, bảng hoặc khung nhìn.",
    [
      "Mỗi phòng bắt buộc sao chép toàn bộ CSDL.",
      "Nhiều người dùng khai thác cùng dữ liệu theo quyền được cấp.",
      "Mọi người dùng luôn được sửa toàn bộ dữ liệu.",
      "Mọi người dùng phải ngồi tại nơi đặt máy chủ."
    ]
  ],
  [
    85,
    "Nhóm nào gồm cả truy vấn lẫn thay đổi dữ liệu trong một ứng dụng CSDL?",
    "SELECT đọc dữ liệu, INSERT thêm, UPDATE sửa và DELETE xóa các dòng.",
    [
      "Chỉ thêm và sửa dữ liệu.",
      "Chỉ khôi phục từ bản sao lưu.",
      "Chỉ tra cứu dữ liệu.",
      "Tìm, thêm, sửa và xóa dữ liệu."
    ]
  ],
  [
    88,
    "Hai bảng lưu cùng một địa chỉ hiện tại của sinh viên nhưng cho hai giá trị khác nhau. Đây là vấn đề gì?",
    "Hai bản sao của cùng một dữ kiện không đồng nhất. Thiết kế tránh lặp dữ kiện hoặc quy định nguồn chuẩn giúp giảm lỗi này.",
    [
      "Độc lập dữ liệu vật lý.",
      "Không nhất quán dữ liệu.",
      "Nối không mất thông tin.",
      "Phân quyền theo vai trò."
    ]
  ],
  [
    89,
    "Điều nào minh họa trực tiếp cho ràng buộc toàn vẹn miền?",
    "Toàn vẹn miền kiểm soát giá trị hợp lệ của một thuộc tính. Khóa chính và khóa ngoại thực thi các nhóm ràng buộc khác.",
    [
      "Diem phải nằm từ 0 đến 10.",
      "Hai dòng không trùng khóa chính.",
      "Mã khoa phải tồn tại ở bảng KHOA.",
      "Giảng viên chỉ được xem điểm lớp mình dạy."
    ]
  ],
  [
    91,
    "Xếp ba mức kiến trúc CSDL từ gần người dùng nhất đến gần lưu trữ vật lý nhất.",
    "Ngoài mô tả khung nhìn, quan niệm mô tả cấu trúc logic chung, trong mô tả cách lưu trữ.",
    null
  ],
  [
    97,
    "Ánh xạ quan niệm–trong liên hệ hai thành phần nào?",
    "Ánh xạ giữa cấu trúc logic chung và biểu diễn lưu trữ giúp giữ lược đồ logic khi tổ chức vật lý thay đổi.",
    [
      "Lược đồ quan niệm và lược đồ trong.",
      "Hai khung nhìn ngoài.",
      "Lược đồ ngoài và lược đồ quan niệm.",
      "Hai khung nhìn của ứng dụng."
    ]
  ],
  [
    103,
    "Trong một cây phân cấp, thao tác xóa nút gốc có quy tắc xóa kèm toàn bộ hậu duệ. Điều gì xảy ra với dữ liệu ở các nút con?",
    "Do đề quy định xóa kèm, tất cả nút trong cây bị xóa. Các hệ có thể dùng chính sách khác nếu không có giả thiết này.",
    [
      "Tất cả nút con trở thành gốc.",
      "Chỉ các nút lá được giữ lại.",
      "Các nút con chuyển sang cây khác.",
      "Toàn bộ nút con trong cây cũng bị xóa."
    ]
  ],
  [
    105,
    "Trong mô hình phân cấp, ứng dụng đã biết nút gốc và cần tìm một bản ghi con. Cách truy cập điều hướng nào phù hợp?",
    "Cấu trúc cây cung cấp liên kết cha–con để đi từ gốc xuống các bản ghi con.",
    [
      "Đi theo liên kết cha–con từ gốc.",
      "Ghép mọi bảng theo khóa ngoại.",
      "Đổi thứ tự hiển thị cột.",
      "Bỏ qua liên kết rồi nhảy đến bản ghi theo tên bất kỳ."
    ]
  ],
  [
    106,
    "Trong mô hình phân cấp cổ điển, khẳng định nào mô tả đúng một cây bản ghi?",
    "Một cây có đúng một nút gốc. Mỗi nút khác gốc có một cha trực tiếp, bất kể cách lưu các bản ghi trong tệp.",
    [
      "Bắt buộc chỉ dùng một tệp vật lý.",
      "Một bản ghi gốc và các bản ghi phụ thuộc theo liên kết cha–con.",
      "Mỗi bản ghi phụ thuộc có nhiều cha trực tiếp.",
      "Có nhiều gốc trong cùng một cây."
    ]
  ]
]) {
    reviseById('hutech356', id, question, options, note);
  }
  for (const [id, question, note, options] of [
  [
    110,
    "Trong một hệ CSDL mạng, khi thêm liên kết chủ–thành viên, điều gì phải được kiểm tra để tránh tham chiếu treo?",
    "Hai bản ghi ở hai đầu phải tồn tại và liên kết phải thỏa các ràng buộc đã khai báo.",
    [
      "Tên hệ điều hành của máy khách.",
      "Kích thước màn hình quản trị.",
      "Sự tồn tại của hai bản ghi và các ràng buộc của liên kết.",
      "Thứ tự hiển thị các bản ghi."
    ]
  ],
  [
    111,
    "Vai trò nào chịu trách nhiệm quản trị người dùng, sao lưu và phục hồi của một hệ CSDL?",
    "DBA phụ trách vận hành và quản trị CSDL. Các tác vụ có thể được phân công trong nhóm quản trị.",
    [
      "Người dùng chỉ đọc.",
      "Trình duyệt web.",
      "Bộ tối ưu hóa truy vấn.",
      "Quản trị viên cơ sở dữ liệu (DBA)."
    ]
  ],
  [
    112,
    "Ràng buộc dữ liệu trong một lược đồ được dùng để làm gì?",
    "Ràng buộc xác định điều kiện cho trạng thái dữ liệu hợp lệ, ví dụ UNIQUE, FOREIGN KEY hoặc CHECK.",
    [
      "Chỉ sắp xếp dữ liệu trên màn hình.",
      "Chỉ quyết định số tệp vật lý.",
      "Quy định điều kiện dữ liệu phải thỏa.",
      "Chỉ thay đổi tên thuộc tính."
    ]
  ],
  [
    113,
    "Khai báo kiểu INT cho thuộc tính SoLuong xác định điều gì?",
    "Kiểu dữ liệu xác định loại giá trị biểu diễn được. Muốn yêu cầu giá trị dương cần thêm CHECK thích hợp.",
    [
      "Tên của cơ sở dữ liệu.",
      "Miền các giá trị kiểu số nguyên mà cột có thể lưu.",
      "Quyền đọc của từng tài khoản.",
      "Liên kết đến một bảng khác."
    ]
  ],
  [
    116,
    "Trong kiến trúc CSDL khách–chủ, truy vấn từ ứng dụng khách được xử lý theo luồng nào?",
    "Máy khách gửi yêu cầu. Máy chủ chạy truy vấn trên CSDL và trả kết quả.",
    [
      "Máy khách luôn phải sao chép toàn bộ CSDL.",
      "Máy khách gửi yêu cầu, máy chủ xử lý và trả kết quả.",
      "Máy chủ không xử lý truy vấn dữ liệu.",
      "Mọi máy khách tự chia dữ liệu thành các mảnh."
    ]
  ],
  [
    119,
    "Phương án nào trực tiếp giảm việc sao chép tên khoa cho mỗi sinh viên trong mô hình quan hệ?",
    "Tên khoa được lưu một lần ở KHOA. SINHVIEN chỉ cần MaKhoa để tham chiếu. Đổi tên khoa chỉ cập nhật ở một nơi.",
    [
      "Tạo một bản sao bảng danh sách cho mỗi người dùng.",
      "Tách bảng KHOA và dùng MaKhoa làm khóa ngoại trong SINHVIEN.",
      "Lưu tên khoa thêm trong một cột khác của SINHVIEN.",
      "Đổi tên cột TenKhoa nhưng vẫn lưu lặp."
    ]
  ],
  [
    120,
    "Trong mô hình phân cấp thuần túy, điều gì cản việc biểu diễn trực tiếp một bản ghi con có nhiều bản ghi cha?",
    "Một nút không phải gốc chỉ có đúng một cha trực tiếp. Quan hệ nhiều–nhiều cần cách mô hình hóa bổ sung.",
    [
      "Mỗi nút con chỉ có một cha trực tiếp trong cây.",
      "CSDL mạng cũng luôn chỉ có một cha.",
      "Mọi mô hình dữ liệu đều cấm nhiều–nhiều.",
      "CSDL phân tán cấm có quan hệ giữa các bản ghi."
    ]
  ],
  [
    121,
    "Trong mô hình mạng, một bản ghi đang được bản ghi khác tham chiếu. Hệ thống có quy tắc từ chối xóa nếu còn liên kết đến. Thao tác xóa sẽ thế nào?",
    "Vì còn liên kết đến bản ghi, hệ thống từ chối thao tác theo quy tắc đã cho. Các chính sách khác có thể dùng xóa kèm nếu được khai báo.",
    [
      "Luôn xóa và giữ liên kết treo.",
      "Luôn tự động xóa cả bản ghi liên quan.",
      "Luôn chuyển liên kết sang bản ghi kế tiếp.",
      "Từ chối xóa khi vẫn còn liên kết đến."
    ]
  ],
  [
    122,
    "Cập nhật số lượng trong một bản ghi có quy tắc SoLuong ≥ 0. DBMS từ chối giá trị −3 để thực thi điều gì?",
    "Ràng buộc miền và điều kiện của thuộc tính giới hạn tập giá trị hợp lệ.",
    [
      "Ràng buộc toàn vẹn đối với giá trị thuộc tính.",
      "Độc lập dữ liệu logic.",
      "Phân quyền truy cập.",
      "Đồng bộ thứ tự sắp xếp."
    ]
  ],
  [
    124,
    "Đặc điểm nào có thể làm thao tác điều hướng trong mô hình CSDL mạng phức tạp hơn cây phân cấp?",
    "Đồ thị cho phép nhiều đường đi giữa các bản ghi. Ứng dụng điều hướng phải chọn đường phù hợp với yêu cầu.",
    [
      "Có nhiều loại liên kết và nhiều đường đi giữa các bản ghi.",
      "Chỉ có đúng hai thực thể.",
      "Mọi bản ghi đều gắn với một gốc duy nhất.",
      "Không có liên kết trực tiếp giữa bản ghi."
    ]
  ],
  [
    126,
    "Trong lược đồ quan hệ, một dòng SINHVIEN tham chiếu một dòng KHOA bằng cách nào?",
    "Giá trị khóa ngoại của SINHVIEN được đối chiếu với khóa được tham chiếu bên KHOA.",
    [
      "Thông qua giá trị MaKhoa trong cột khóa ngoại.",
      "Thông qua địa chỉ vật lý của dòng khoa.",
      "Thông qua số thứ tự dòng khoa khi in báo cáo.",
      "Thông qua việc hai bảng được tạo cùng lúc."
    ]
  ],
  [
    127,
    "Trong mô hình dữ liệu quan hệ, dữ liệu được tổ chức về mặt logic dưới dạng gì?",
    "Một quan hệ gồm tập bộ trên các thuộc tính. Bảng là cách trình bày quen thuộc của quan hệ.",
    [
      "Tập cây cha–con.",
      "Các quan hệ gồm thuộc tính và bộ.",
      "Đồ thị điều hướng vật lý.",
      "Danh sách địa chỉ trang đĩa."
    ]
  ],
  [
    129,
    "Một bảng chưa chuẩn hóa lưu lặp tên khoa ở từng sinh viên. Khi đổi tên khoa nhưng chỉ sửa một dòng, điều gì có thể xảy ra?",
    "Tên khoa tồn tại thành nhiều bản sao. Chỉ sửa một bản sao tạo dị thường cập nhật.",
    [
      "Mọi dòng tự cập nhật dù không có quy tắc đồng bộ.",
      "Xuất hiện nhiều tên khác nhau cho cùng một mã khoa.",
      "DBMS luôn tự tách thành bảng KHOA.",
      "Chỉ thay đổi thứ tự các dòng."
    ]
  ],
  [
    136,
    "Khi nào tập thuộc tính X là tập con của Ω, ký hiệu X ⊆ Ω?",
    "Mỗi phần tử của X phải thuộc Ω. X có thể bằng Ω.",
    null
  ],
  [
    143,
    "Quy tắc gia tăng của Armstrong cho phép suy ra trực tiếp phụ thuộc nào từ X → Y với mọi Z?",
    "Gia tăng thêm cùng tập Z ở cả hai vế. Từ các tiên đề, còn có thể suy ra những luật dẫn xuất khác.",
    [
      "Y → X",
      "X → YZ",
      "YZ → XZ",
      "XZ → YZ"
    ]
  ],
  [
    144,
    "Biểu thức nào viết đúng dạng trực tiếp của luật bắc cầu Armstrong?",
    "Nếu X xác định Y và Y xác định Z thì X xác định Z. Các luật gia tăng có thể suy ra thêm những phụ thuộc khác.",
    [
      "X→Y và Y→Z suy ra X→Z",
      "X→Y và Y→Z suy ra Z→X",
      "X→Y và Y→Z suy ra Y→X",
      "X→Y và Y→Z suy ra Z→Y"
    ]
  ],
  [
    146,
    "Áp dụng luật tách lên A → BC để nêu đầy đủ cả hai phụ thuộc với vế phải đơn thuộc tính. Chọn phương án đúng.",
    "Nếu hai bộ trùng A, chúng phải trùng cả B lẫn C. Vì vậy suy ra đồng thời A→B và A→C.",
    [
      "B → A và C → A",
      "B → C và C → B",
      "A → B và A → C",
      "B → AB và C → AC"
    ]
  ],
  [
    149,
    "Nhóm nào gồm các câu lệnh SQL dùng để truy xuất hoặc thao tác dữ liệu của bảng đã có?",
    "SELECT đọc, INSERT thêm, UPDATE sửa, DELETE xóa. Một số tài liệu tách SELECT vào DQL, nên đề nêu trực tiếp nhóm chức năng.",
    [
      "SELECT, INSERT, UPDATE, DELETE",
      "CREATE TABLE, ALTER TABLE, DROP TABLE",
      "GRANT, REVOKE",
      "COMMIT, ROLLBACK"
    ]
  ]
]) {
    reviseById('hutech356', id, question, options, note);
  }
  for (const [id, question, note, options] of [
  [
    152,
    "Trong lý thuyết chuẩn hóa, thuộc tính khóa là thuộc tính thuộc tập nào?",
    "Thuộc tính khóa xuất hiện trong ít nhất một khóa ứng viên, kể cả khi khóa đó không được chọn làm khóa chính.",
    [
      "Mọi tập con thực sự của R.",
      "Một thuộc tính chỉ đứng ở vế phải của F.",
      "Chỉ khóa chính được chọn.",
      "Ít nhất một khóa ứng viên."
    ]
  ],
  [
    157,
    "Trong chuẩn hóa CSDL, vì sao cần phân rã lược đồ có phụ thuộc gây lặp dữ kiện?",
    "Phân rã hợp lý giảm trùng lặp dữ kiện và dị thường. Cần kiểm tra nối không mất thông tin, và xét riêng việc bảo toàn phụ thuộc.",
    [
      "Luôn để truy vấn dùng ít bảng hơn.",
      "Để biến mọi thuộc tính thành khóa chính.",
      "Để giảm dư thừa và dị thường khi chèn, cập nhật, xóa.",
      "Để xóa các dòng bị lặp trong dữ liệu hiện có."
    ]
  ],
  [
    173,
    "Phép tổng hợp 3NF chuẩn từ một phủ tối thiểu có bước bổ sung quan hệ chứa khóa ứng viên khi cần. Hai tính chất bảo đảm là gì?",
    "Thuật toán tổng hợp 3NF bảo đảm nối không mất thông tin và bảo toàn phụ thuộc. Các lược đồ con đạt 3NF.",
    [
      "Nối không mất thông tin và bảo toàn phụ thuộc.",
      "Nối không mất thông tin và luôn đạt BCNF.",
      "Bảo toàn phụ thuộc nhưng có thể sinh bộ giả khi nối.",
      "Luôn sinh đúng hai lược đồ con."
    ]
  ],
  [
    174,
    "Khi nói về chức năng, ngôn ngữ thao tác dữ liệu của DBMS làm việc chủ yếu với đối tượng nào?",
    "Ngôn ngữ thao tác dữ liệu làm việc với dữ liệu đang có trong cơ sở dữ liệu. Khai báo cấu trúc và cấp quyền là chức năng khác.",
    [
      "Sơ đồ chân cắm của thiết bị.",
      "Định dạng vật lý của tệp nhật ký.",
      "Dữ liệu đang lưu, ví dụ thêm, sửa và xóa các dòng.",
      "Danh sách tài khoản và quyền đăng nhập."
    ]
  ],
  [
    177,
    "Lệnh INSERT INTO T(Ma,Ten) VALUES (1,'An') có tác dụng gì?",
    "INSERT với một bộ VALUES yêu cầu thêm một dòng. DBMS kiểm tra các ràng buộc của bảng khi thực thi.",
    [
      "Tạo thêm cột Ma và Ten.",
      "Đổi tên bảng thành An.",
      "Thay giá trị của dòng có Ma = 1.",
      "Thêm một dòng vào T nếu dữ liệu thỏa ràng buộc."
    ]
  ],
  [
    178,
    "DELETE FROM T WHERE Ma = 1 tác động đến đối tượng nào nếu câu lệnh chạy thành công?",
    "DELETE xóa các dòng thỏa WHERE. DROP TABLE mới loại bỏ bảng.",
    [
      "Các cột của T.",
      "Toàn bộ định nghĩa bảng T.",
      "Toàn bộ cơ sở dữ liệu.",
      "Các dòng của T có Ma = 1."
    ]
  ],
  [
    180,
    "Trong đại số quan hệ, phép chọn σ trả về gì?",
    "Phép chọn lọc ngang. Lược đồ cũng như tập thuộc tính của đầu vào được giữ.",
    [
      "Mọi bộ của nguồn mà không lọc.",
      "Các bộ thỏa vị từ, giữ nguyên tập thuộc tính.",
      "Chỉ các thuộc tính được yêu cầu.",
      "Các cặp bộ từ tích Đề-các."
    ]
  ],
  [
    191,
    "Để tương đương phép chiếu π_X theo ngữ nghĩa tập hợp, khi các dòng có thể trùng giá trị trên X cần dùng cách nào?",
    "Danh sách cột sau SELECT giữ thuộc tính cần chiếu. DISTINCT loại các dòng trùng trên toàn bộ danh sách đó.",
    [
      "SELECT X FROM T",
      "SELECT DISTINCT X FROM T",
      "SELECT * FROM T WHERE X IS NOT NULL",
      "SELECT X FROM T ORDER BY X"
    ]
  ],
  [
    192,
    "Trong cùng truy vấn, GROUP BY và HAVING đảm nhận hai bước nào?",
    "GROUP BY tạo nhóm từ các dòng đầu vào, HAVING lọc nhóm sau khi gom. Hàm tổng hợp có thể dùng trong điều kiện HAVING.",
    [
      "GROUP BY lọc dòng, HAVING chọn bảng.",
      "Cả hai chỉ sắp xếp dòng.",
      "GROUP BY tạo nhóm, HAVING lọc nhóm.",
      "GROUP BY và HAVING tách cấu trúc bảng thành các bảng mới."
    ]
  ],
  [
    202,
    "CSDL dùng chung lưu bảng điểm. Vì sao cần kiểm soát quyền truy cập trên bảng này?",
    "Quyền đọc và sửa có thể khác nhau theo vai trò. Việc dùng chung CSDL không cấp quyền sửa điểm cho mọi tài khoản.",
    [
      "Vì chỉ mục luôn cần mật khẩu riêng.",
      "Để mỗi tài khoản chỉ đọc hoặc sửa dữ liệu trong phạm vi được cấp quyền.",
      "Để mọi người dùng truy cập cùng quyền.",
      "Để tự động chuẩn hóa bảng điểm."
    ]
  ],
  [
    203,
    "Cách nào bảo vệ bảng lương mà vẫn cho phép người có nhiệm vụ xem dữ liệu?",
    "Giới hạn quyền theo vai trò giúp đáp ứng đúng nhu cầu đọc mà không trao quyền ghi rộng hơn.",
    [
      "Cấm toàn bộ người dùng đọc bảng.",
      "Cấp cả quyền ghi cho mọi người cần xem.",
      "Chỉ cấp SELECT cho vai trò được phép xem lương.",
      "Không cấp quyền và công khai bản sao đầy đủ."
    ]
  ],
  [
    204,
    "Trong quản trị CSDL, khi nào nên cấp quyền UPDATE trên một bảng cho tài khoản nghiệp vụ?",
    "Quyền nên gắn với công việc được giao, đối tượng cần cập nhật và phạm vi cần thiết.",
    [
      "Cấp cho mọi người dùng đã đăng nhập.",
      "Cấp khi đã có quyền SELECT.",
      "Cấp cho mọi tài khoản trong cùng mạng.",
      "Cấp khi nhiệm vụ cần cập nhật bảng và phạm vi đã được phê duyệt."
    ]
  ],
  [
    205,
    "Mục tiêu nào thuộc bảo mật dữ liệu ở lớp kiểm soát truy cập?",
    "Kiểm soát truy cập ngăn tài khoản thực hiện thao tác vượt phạm vi quyền được cấp.",
    [
      "Ngăn việc truy cập và thay đổi dữ liệu trái quyền.",
      "Tăng số cột của bảng.",
      "Thay đổi kiểu dữ liệu của khóa ngoại.",
      "Sắp xếp các dòng kết quả."
    ]
  ],
  [
    206,
    "Một ứng dụng CSDL cần bảo vệ cả tài khoản và dữ liệu khi đi qua mạng. Phương án nào bao phủ đủ hai yêu cầu?",
    "Kiểm soát danh tính và quyền xử lý phía người dùng. Bảo vệ kết nối xử lý dữ liệu khi truyền.",
    [
      "Chỉ cấp quyền đọc.",
      "Xác thực, phân quyền phù hợp và bảo vệ kết nối trên mạng.",
      "Chỉ thay đổi tên người dùng.",
      "Chỉ tăng tốc truy vấn."
    ]
  ],
  [
    207,
    "Nhóm nào gồm các biện pháp bảo vệ CSDL ở nhiều lớp khác nhau?",
    "Xác thực kiểm tra danh tính, kiểm soát quyền giới hạn thao tác và bảo vệ vật lý giới hạn tiếp cận thiết bị.",
    [
      "Chỉ đổi giao diện đăng nhập.",
      "Xác thực, kiểm soát quyền và hạn chế tiếp cận máy chủ.",
      "Chỉ tạo chỉ mục.",
      "Chỉ tăng số bản sao."
    ]
  ],
  [
    209,
    "Trong bảo mật CSDL, xác thực người dùng trả lời câu hỏi nào?",
    "Xác thực kiểm tra tài khoản hoặc danh tính. Kiểm tra thao tác được phép thuộc bước phân quyền.",
    [
      "Tài khoản được SELECT trên bảng nào?",
      "Bảng dùng khóa chính nào?",
      "Có cần đọc dữ liệu từ đĩa không?",
      "Người dùng có đúng là danh tính đã khai báo không?"
    ]
  ],
  [
    210,
    "Đâu là ví dụ bảo vệ CSDL ở mức vật lý?",
    "Kiểm soát người được tiếp cận máy chủ bảo vệ thiết bị và dữ liệu lưu trên đó.",
    [
      "Tạo khóa chính cho bảng.",
      "Khóa phòng máy chủ và kiểm soát ra vào.",
      "Cấp SELECT trên một view.",
      "Kiểm tra cú pháp truy vấn."
    ]
  ],
  [
    213,
    "Trong bước thiết kế khái niệm CSDL, cặp khái niệm nào lần lượt mô tả đối tượng nghiệp vụ và mối liên hệ giữa các đối tượng ấy?",
    "Thực thể đại diện cho đối tượng nghiệp vụ, mối kết hợp mô tả liên hệ giữa thực thể.",
    [
      "Chỉ thực thể.",
      "Thực thể và mối kết hợp.",
      "Chỉ các tệp dữ liệu.",
      "Chỉ các chỉ mục vật lý."
    ]
  ]
]) {
    reviseById('hutech356', id, question, options, note);
  }
  for (const [id, question, note, options] of [
  [
    214,
    "Thiết kế dùng bảng danh mục chung và khóa ngoại thay vì sao chép tên danh mục vào mỗi bảng nghiệp vụ có lợi ích nào?",
    "Danh mục có một nơi lưu chính. Các bảng khác chia sẻ dữ kiện qua khóa ngoại.",
    [
      "Tăng số bản sao của tên danh mục.",
      "Cho phép dùng chung danh mục và giảm lưu trữ lặp.",
      "Bắt buộc tạo bảng mới cho từng truy vấn.",
      "Loại bỏ nhu cầu có mã định danh."
    ]
  ],
  [
    215,
    "Lưu tên khoa một lần tại KHOA và cho SINHVIEN tham chiếu MaKhoa trực tiếp ngăn dị thường nào?",
    "Chỉ còn một nơi lưu tên khoa, nên đổi tên khoa không đòi hỏi cập nhật mọi dòng sinh viên.",
    [
      "Không thể đọc được tên khoa.",
      "Khóa ngoại tự động biến thành khóa chính.",
      "Mọi sinh viên phải có cùng mã khoa.",
      "Cùng một khoa còn nhiều tên lệch nhau do chỉ sửa một bản sao."
    ]
  ],
  [
    216,
    "Một sinh viên có mã khoa chưa tồn tại trong bảng KHOA. Nếu SINHVIEN.MaKhoa có khóa ngoại tới KHOA, dòng này vi phạm điều gì?",
    "Khóa ngoại yêu cầu khóa được tham chiếu tồn tại. Đây là toàn vẹn tham chiếu.",
    [
      "Toàn vẹn tham chiếu.",
      "Độc lập dữ liệu vật lý.",
      "Tính đóng của đại số quan hệ.",
      "Tính nguyên tử của một kiểu dữ liệu."
    ]
  ],
  [
    217,
    "Người dùng đã xác thực thành công nhưng không được phép SELECT trên bảng lương. Bước nào từ chối truy vấn?",
    "Xác thực xác minh danh tính. Kiểm tra quyền xác định tài khoản có được đọc đối tượng cụ thể.",
    [
      "Khôi phục bản sao lưu.",
      "Kiểm tra tính nguyên tử.",
      "Kiểm tra quyền truy cập.",
      "Chuẩn hóa bảng lương."
    ]
  ],
  [
    218,
    "Kiến trúc ba mức hỗ trợ mục tiêu nào bằng cách tách khung nhìn, cấu trúc logic và cách lưu trữ?",
    "Tách các mức hỗ trợ độc lập dữ liệu. Ví dụ thay đổi cách tổ chức lưu trữ mà vẫn giữ giao diện logic.",
    [
      "Mọi bảng tự đạt BCNF.",
      "Mọi tài khoản có cùng quyền.",
      "Mọi truy vấn tự có cùng kế hoạch chạy.",
      "Độc lập dữ liệu."
    ]
  ],
  [
    226,
    "Phát biểu nào mô tả đúng cả cấu trúc dữ liệu và nền tảng truy vấn của mô hình quan hệ?",
    "Mô hình quan hệ dùng quan hệ toán học để biểu diễn dữ liệu. Đại số quan hệ nêu những phép toán có thể tác động lên các quan hệ.",
    [
      "Dùng bảng nhưng chỉ có phép toán trên trang đĩa.",
      "Dùng các quan hệ và các phép toán trên quan hệ.",
      "Chỉ biểu diễn bằng cây điều hướng.",
      "Chỉ biểu diễn bằng đồ thị vật lý."
    ]
  ],
  [
    227,
    "Lệnh nào thay đổi giá trị của một cột cho các dòng thỏa điều kiện?",
    "UPDATE kết hợp SET và WHERE để thay giá trị tại các dòng đã tồn tại.",
    [
      "CREATE TABLE",
      "SELECT",
      "DROP TABLE",
      "UPDATE"
    ]
  ],
  [
    228,
    "Tính đóng của đại số quan hệ cho phép làm gì với kết quả của một phép toán?",
    "Vì đầu ra là một quan hệ, có thể dùng đầu ra đó làm đầu vào của phép toán tiếp theo.",
    [
      "Chỉ xuất kết quả thành tệp rồi mất lược đồ.",
      "Dùng kết quả làm đầu vào của phép toán quan hệ khác.",
      "Biến mọi quan hệ thành cây.",
      "Bỏ qua điều kiện tương thích của phép hợp."
    ]
  ],
  [
    232,
    "Phụ thuộc hàm X → Y đúng trên quan hệ r nếu điều kiện nào đúng với mọi cặp bộ t₁, t₂ của r?",
    "Điều kiện so sánh luôn áp dụng cho cùng cặp bộ. Trùng trên toàn bộ X thì phải trùng trên toàn bộ Y.",
    [
      "Trùng Y thì luôn trùng X.",
      "Khác X thì phải khác Y.",
      "Trùng một thuộc tính bất kỳ của X thì phải trùng một thuộc tính của Y.",
      "Nếu t₁[X] = t₂[X] thì t₁[Y] = t₂[Y]."
    ]
  ],
  [
    237,
    "Cho F = {A→B, BC→Z}. Theo luật giả bắc cầu, có thể suy ra phụ thuộc nào?",
    "Gia tăng A→B với C cho AC→BC. Kết hợp BC→Z bằng bắc cầu suy ra AC→Z.",
    [
      "A→Z",
      "AC→Z",
      "C→Z",
      "Z→AC"
    ]
  ],
  [
    238,
    "Giả sử F = {A→B, A→C}. Phụ thuộc nào chắc chắn suy ra được với vế trái là B?",
    "B⁺ chỉ gồm B vì không có phụ thuộc nào áp dụng từ B. B→B đúng theo phản xạ.",
    [
      "B→A",
      "B→B",
      "B→BC",
      "B→C"
    ]
  ],
  [
    243,
    "Hai tập phụ thuộc F và G tương đương khi nào?",
    "Kiểm tra theo cả hai chiều. Các phụ thuộc có thể viết khác nhau nhưng vẫn suy ra cùng một tập.",
    [
      "G là tập con thực sự của F.",
      "F có nhiều phụ thuộc hơn G.",
      "Mỗi phụ thuộc của F suy ra được từ G và mỗi phụ thuộc của G suy ra được từ F.",
      "F và G chỉ cần có cùng số phụ thuộc."
    ]
  ],
  [
    244,
    "Xét phụ thuộc A₁A₂ → B thuộc F. A₁ dư thừa ở vế trái khi và chỉ khi nào?",
    "Tính bao đóng của vế trái sau khi bỏ A₁ dưới F. Nếu B thuộc A₂⁺ thì vế trái nhỏ hơn vẫn đủ để suy ra B.",
    [
      "B thuộc A₂⁺ tính theo F.",
      "B thuộc A₁⁺ nhưng không thuộc A₂⁺.",
      "A₁ và A₂ luôn xuất hiện cùng nhau trong một khóa.",
      "B chỉ xuất hiện ở vế phải của chính phụ thuộc đang xét."
    ]
  ],
  [
    267,
    "Trong CREATE TABLE T(id INT PRIMARY KEY, Ten VARCHAR(50)), câu lệnh khai báo trực tiếp điều gì?",
    "Lệnh khai báo tên bảng, các cột, kiểu dữ liệu và khóa chính ngay trong định nghĩa bảng.",
    [
      "Chỉ khai báo tên cột.",
      "Khai báo bảng T, kiểu của hai cột và khóa chính id.",
      "Chỉ khai báo tên bảng.",
      "Chỉ khai báo các phụ thuộc hàm tùy ý."
    ]
  ],
  [
    268,
    "Cho R(A) = {1,2} và S(A) = {2,3}. Kết quả R UNION S trong SQL là gì?",
    "UNION mặc định loại bản ghi trùng. Không có ORDER BY nên thứ tự dòng không được bảo đảm.",
    [
      "{2}",
      "Bốn dòng 1,2,2,3",
      "{1,2,3}",
      "{1,3}"
    ]
  ],
  [
    272,
    "SQL có vai trò gì khi người dùng gửi SELECT đến DBMS?",
    "SQL mô tả dữ liệu muốn nhận. DBMS lựa chọn cách thực thi như quét bảng hoặc dùng chỉ mục.",
    [
      "Là ngôn ngữ khai báo để chỉ ra dữ liệu cần truy vấn.",
      "Bắt người dùng liệt kê từng địa chỉ trang đĩa.",
      "Chỉ định thứ tự vật lý mọi bản ghi.",
      "Chỉ chạy trong cơ sở dữ liệu phân cấp."
    ]
  ],
  [
    273,
    "Với SELECT DISTINCT R.A FROM R, S WHERE R.B = S.B, thứ tự phép toán đại số quan hệ nào tương ứng theo ngữ nghĩa tập hợp?",
    "FROM liệt kê R và S nên bắt đầu với tích. WHERE giữ cặp khớp B, sau đó chiếu R.A loại bộ trùng.",
    [
      "Tích R × S, chọn theo R.B = S.B, chiếu R.A.",
      "Hợp R ∪ S, rồi chọn theo R.B = S.B.",
      "Chiếu R.A trước, rồi chọn theo R.B = S.B.",
      "Nối tự nhiên theo mọi cột trùng tên và bỏ qua điều kiện WHERE."
    ]
  ],
  [
    274,
    "Mệnh đề FROM R NATURAL JOIN S ghép dòng theo điều kiện nào?",
    "Nối tự nhiên ghép theo tất cả cột trùng tên ở hai nguồn. FROM nói chung có thể dùng nhiều kiểu nối khác.",
    [
      "Giá trị bằng nhau ở tất cả các cột cùng tên.",
      "Luôn theo khóa chính ở cả hai bảng.",
      "Theo vị trí dòng trong bảng.",
      "Theo số cột ở hai bảng."
    ]
  ]
]) {
    reviseById('hutech356', id, question, options, note);
  }
  for (const [id, question, note, options] of [
  [
    275,
    "GROUP BY Khoa, KhoaTuyenSinh trong một truy vấn SQL tạo nhóm theo tiêu chí nào?",
    "Hai dòng cùng nhóm khi giá trị các cột nhóm tương ứng được xem là giống nhau. GROUP BY không bảo đảm thứ tự trình bày.",
    [
      "Chỉ theo Khoa.",
      "Chỉ theo KhoaTuyenSinh.",
      "Theo từng cặp giá trị (Khoa,KhoaTuyenSinh).",
      "Theo thứ tự dòng được chèn."
    ]
  ],
  [
    280,
    "Một DBMS ghi nhận thao tác truy cập bảng nhạy cảm để người quản trị tra cứu về sau. Biện pháp này phục vụ mục tiêu nào?",
    "Nhật ký kiểm toán hỗ trợ kiểm tra ai thực hiện thao tác nào và khi nào.",
    [
      "Tự chuẩn hóa lược đồ.",
      "Tính bao đóng phụ thuộc hàm.",
      "Kiểm toán và truy vết truy cập.",
      "Tự sao chép các dòng dữ liệu."
    ]
  ],
  [
    281,
    "Tình huống nào tạo rủi ro phân quyền trực tiếp dù người dùng đăng nhập bằng tài khoản hợp lệ?",
    "Cấp quyền vượt nhu cầu khiến tài khoản hợp lệ vẫn có khả năng thực hiện thao tác không thuộc nhiệm vụ.",
    [
      "Tài khoản chỉ cần đọc nhưng được cấp cả UPDATE.",
      "Tài khoản chỉ được đọc một khung nhìn đã lược bỏ trường nhạy cảm.",
      "Tài khoản đã nghỉ việc bị vô hiệu hóa.",
      "Tài khoản được thu hồi quyền đã hết nhu cầu."
    ]
  ],
  [
    283,
    "Trong SQL Server, chọn câu cấp quyền SELECT trên dbo.Account cho vai trò BaoCao.",
    "Cú pháp ghi GRANT, tên quyền, đối tượng và vai trò nhận quyền sau TO.",
    [
      "GRANT SELECT ON dbo.Account",
      "GRANT READ ON dbo.Account TO BaoCao",
      "GRANT SELECT ON dbo.Account TO BaoCao",
      "GRANT ON dbo.Account TO BaoCao"
    ]
  ],
  [
    284,
    "Trong SQL Server, U1 đang có SELECT trên dbo.Branch với WITH GRANT OPTION. Chọn lệnh thu hồi quyền cấp lại kèm xử lý các quyền đã cấp tiếp, giữ quyền SELECT của U1.",
    "GRANT OPTION FOR nhắm vào khả năng cấp tiếp. CASCADE xử lý các quyền phụ thuộc vào việc U1 đã cấp tiếp.",
    [
      "REVOKE GRANT OPTION FOR SELECT ON dbo.Branch FROM U1 CASCADE",
      "REVOKE SELECT ON dbo.Branch FROM U1 CASCADE",
      "DENY SELECT ON dbo.Branch TO U1",
      "GRANT SELECT ON dbo.Branch TO U1 WITH GRANT OPTION"
    ]
  ],
  [
    288,
    "Một người dùng chuyển bộ phận và không còn nhiệm vụ sửa bảng cũ. Thao tác quản trị phù hợp là gì?",
    "Thu hồi quyền đã hết nhu cầu, đồng thời giữ các quyền còn cần thiết cho công việc hiện tại.",
    [
      "Cấp thêm quyền quản trị.",
      "Sao chép bảng cho người dùng.",
      "Giữ mọi quyền vô thời hạn.",
      "Thu hồi quyền sửa bảng cũ."
    ]
  ],
  [
    295,
    "Khi chọn mô hình để lưu thông tin nghiệp vụ, cần dựa vào yếu tố nào?",
    "Mô hình phù hợp với thực thể, liên kết, quy tắc và các thao tác cần phục vụ, gồm cả đọc lẫn ghi.",
    [
      "Chỉ hãng máy chủ.",
      "Chỉ màu giao diện ứng dụng.",
      "Chỉ cách đặt tên bảng.",
      "Yêu cầu nghiệp vụ, truy vấn, cập nhật và các ràng buộc."
    ]
  ],
  [
    296,
    "Một cây trong mô hình phân cấp có bao nhiêu bản ghi gốc?",
    "Mỗi cây có đúng một gốc. Một CSDL phân cấp có thể có nhiều cây.",
    [
      "Đúng một.",
      "Ít nhất hai.",
      "Có thể có nhiều gốc trong cùng một cây.",
      "Không có gốc."
    ]
  ],
  [
    300,
    "Trong mô hình mạng kiểu CODASYL, một kiểu liên kết owner–member mô tả cấu trúc nào?",
    "Một tập có một bản ghi chủ và có thể có nhiều thành viên. Bản ghi có thể tham gia các tập thuộc các kiểu khác nhau.",
    [
      "Chỉ có đúng hai thành viên và không có chủ.",
      "Mọi thành viên là gốc của cùng một cây.",
      "Một bản ghi chủ có thể liên kết nhiều bản ghi thành viên.",
      "Mọi bản ghi được truy cập qua thứ tự lưu trên đĩa."
    ]
  ],
  [
    301,
    "Ứng dụng điều hướng dùng chuỗi liên kết cũ để đọc dữ liệu từ mô hình mạng. Thay đổi các liên kết có thể dẫn tới điều gì?",
    "Ứng dụng điều hướng phụ thuộc đường đi. Khi đường đi dữ liệu đổi, mã điều hướng có thể cần cập nhật.",
    [
      "Mọi ứng dụng luôn hoạt động không đổi.",
      "Mọi truy vấn sẽ trở thành truy vấn SQL.",
      "Mã điều hướng có thể phải thay đổi.",
      "Dữ liệu luôn bị xóa khi đổi liên kết."
    ]
  ],
  [
    304,
    "Trong đại số quan hệ, phép nào thường dùng nối tiếp phép chọn để chỉ lấy các cột cần thiết?",
    "Chọn σ lọc dòng. Chiếu π giữ các thuộc tính cần thiết.",
    [
      "Phép hợp",
      "Phép tích",
      "Phép chiếu",
      "Phép đổi tên"
    ]
  ],
  [
    307,
    "Khi DBMS đổi cách tổ chức tệp mà cấu trúc logic chung vẫn giữ nguyên, thay đổi xảy ra ở mức nào?",
    "Cách tổ chức tệp thuộc mức trong, còn cấu trúc logic chung thuộc mức quan niệm.",
    [
      "Chỉ ở mức ngoài.",
      "Ở mức trong.",
      "Ở tầng giao diện ứng dụng.",
      "Ở mức quan niệm."
    ]
  ],
  [
    308,
    "Trong đại số quan hệ, kết quả của phép giao hai quan hệ khả hợp là đối tượng gì?",
    "Kết quả là một quan hệ có các bộ xuất hiện ở cả hai quan hệ đầu vào.",
    [
      "Tệp dữ liệu",
      "Cây dữ liệu",
      "Đồ thị vô hướng",
      "Quan hệ"
    ]
  ],
  [
    309,
    "Phát biểu nào diễn tả đúng ý nghĩa F suy ra A → B?",
    "Một phụ thuộc được suy ra nếu nó đúng trong mọi thể hiện của lược đồ thỏa F. Các luật Armstrong là cách suy diễn tương ứng.",
    [
      "Chỉ cần đúng trong một tập dữ liệu mẫu.",
      "Hai bộ khác A thì phải khác B.",
      "A và B phải là hai khóa chính riêng.",
      "Mọi thể hiện thỏa F đều thỏa A → B."
    ]
  ],
  [
    313,
    "Hai bộ trong cùng quan hệ trùng giá trị trên toàn bộ một khóa ứng viên. Điều gì có thể kết luận?",
    "Khóa ứng viên xác định toàn bộ thuộc tính. Hai bộ trùng trên khóa phải trùng mọi thuộc tính.",
    [
      "Hai bộ phải khác ở một thuộc tính ngoài khóa.",
      "Hai bộ trùng trên toàn bộ thuộc tính.",
      "Chỉ các thuộc tính ngoài khóa trùng, giá trị khóa vẫn có thể khác.",
      "Không thể suy ra gì về các thuộc tính còn lại."
    ]
  ],
  [
    315,
    "Từ một siêu khóa X, cần làm gì để tìm một khóa ứng viên nằm trong X?",
    "Thử bỏ từng thuộc tính. Sau mỗi lần bỏ, kiểm tra lại bao đóng. Dừng khi bỏ bất kỳ thuộc tính nào cũng làm tập không còn là siêu khóa.",
    [
      "Lần lượt bỏ thuộc tính khi tập còn lại vẫn phủ toàn bộ R.",
      "Thêm mọi thuộc tính ở vế phải của F.",
      "Bỏ tất cả các thuộc tính xuất hiện ở vế trái.",
      "Chọn tùy ý một thuộc tính trong X."
    ]
  ],
  [
    324,
    "Tính chất nối không mất thông tin của phép phân rã được kiểm tra bằng điều kiện nào?",
    "Chiếu một thể hiện hợp lệ lên các lược đồ con rồi nối lại phải thu đúng thể hiện ban đầu. Đây là tính chất khác với bảo toàn phụ thuộc.",
    [
      "Nối các phép chiếu thu đúng quan hệ ban đầu, không sinh bộ giả.",
      "Các quan hệ con có số cột bằng nhau.",
      "Mọi phụ thuộc phải có mặt nguyên văn trong từng quan hệ con.",
      "Mỗi quan hệ con phải có cùng khóa chính với quan hệ ban đầu."
    ]
  ],
  [
    325,
    "Cho R đã ở 1NF. Phương án nào mô tả đúng điều kiện kiểm tra 3NF trên mọi FD không tầm thường X → A thuộc F⁺?",
    "Vế phải là một thuộc tính. Mỗi FD phải có vế trái là siêu khóa, hoặc A thuộc ít nhất một khóa ứng viên.",
    [
      "X bắt buộc là khóa chính đã chọn.",
      "X là siêu khóa hoặc A là thuộc tính khóa.",
      "A bắt buộc nằm ngoài mọi khóa ứng viên.",
      "X phải có nhiều hơn một thuộc tính."
    ]
  ]
]) {
    reviseById('hutech356', id, question, options, note);
  }
  for (const [id, question, note, options] of [
  [
    333,
    "Trong MySQL, SELECT COUNT(*) FROM T HAVING COUNT(*) > 5 có thể trả kết quả gì dù không viết GROUP BY?",
    "Một truy vấn tổng hợp không có GROUP BY xử lý toàn bộ đầu vào như một nhóm. HAVING kiểm tra nhóm đó.",
    [
      "Luôn lỗi vì HAVING bắt buộc đi cùng GROUP BY.",
      "Một dòng đếm nếu T có hơn 5 dòng, nếu không thì không có dòng kết quả.",
      "Một dòng duy nhất cho mỗi dòng trong T.",
      "Bắt buộc luôn trả một dòng, bất kể điều kiện HAVING."
    ]
  ],
  [
    341,
    "Một truy vấn được gửi bằng tài khoản chưa có quyền đọc bảng đích. Hành vi phù hợp của DBMS là gì?",
    "Nộp được câu SQL không đồng nghĩa có quyền chạy trên dữ liệu. DBMS kiểm tra quyền ở bước thực thi.",
    [
      "Luôn trả dữ liệu chỉ vì truy vấn đúng cú pháp.",
      "Từ chối đọc bảng do thiếu quyền.",
      "Tự cấp quyền cho người dùng.",
      "Tự đổi sở hữu bảng cho người dùng."
    ]
  ],
  [
    343,
    "Trong SQL Server, tùy chọn nào cho phép người được GRANT một quyền trên bảng cấp tiếp quyền đó cho người khác?",
    "WITH GRANT OPTION trao khả năng cấp tiếp đặc quyền tương ứng, ngoài khả năng thực hiện thao tác.",
    [
      "WITH GRANT OPTION",
      "WITH CHECK OPTION",
      "ON DELETE CASCADE",
      "ORDER BY"
    ]
  ],
  [
    344,
    "Một người dùng chỉ có quyền SELECT trên bảng R. Người dùng đó được thực hiện thao tác nào trực tiếp dựa vào quyền này?",
    "SELECT là quyền đọc. UPDATE, INSERT và DELETE là các quyền riêng.",
    [
      "Thêm dòng mới.",
      "Sửa dữ liệu.",
      "Xóa dòng.",
      "Truy vấn dữ liệu."
    ]
  ],
  [
    348,
    "Trong SQL Server, cấp đúng SELECT, INSERT, UPDATE và DELETE trên dbo.R cho vai trò NhanVien bằng câu nào?",
    "Liệt kê đúng bốn quyền cần cấp. GRANT ALL không diễn đạt chính xác tập quyền yêu cầu.",
    [
      "GRANT READ ON dbo.R TO NhanVien",
      "GRANT SELECT, INSERT, UPDATE, DELETE ON dbo.R TO NhanVien",
      "GRANT SELECT ON dbo.R TO NhanVien",
      "GRANT UPDATE ON dbo.R TO NhanVien"
    ]
  ],
  [
    349,
    "Trong SQL Server, cấp REFERENCES chỉ trên cột BranchName của dbo.Branch cho U1 bằng câu nào?",
    "REFERENCES có chữ S cuối. Danh sách cột nằm trong ngoặc sau tên quyền, rồi nêu đối tượng và người nhận.",
    [
      "GRANT REFERENCE (BranchName) TO U1",
      "GRANT SELECT ON dbo.Branch TO U1",
      "GRANT REFERENCES (BranchName) ON dbo.Branch TO U1",
      "GRANT REFERENCES ON dbo.Branch TO U1"
    ]
  ],
  [
    350,
    "Trong SQL Server, ba tài khoản U1, U2, U3 đã được cấp trực tiếp SELECT trên dbo.Branch, không có GRANT OPTION. Lệnh nào thu hồi các quyền cấp trực tiếp này?",
    "REVOKE ghi rõ đặc quyền, bảng và các tài khoản cần thu hồi. Quyền có được qua vai trò là một đường cấp riêng.",
    [
      "REVOKE SELECT ON dbo.Branch FROM U1, U2, U3",
      "GRANT SELECT ON dbo.Branch TO U1, U2, U3",
      "REVOKE REFERENCES ON dbo.Branch FROM U1",
      "REVOKE SELECT ON dbo.Branch FROM U1"
    ]
  ]
]) {
    reviseById('hutech356', id, question, options, note);
  }
  for (const [bank, id, question, note, changes] of [
  [
    "ptit250",
    68,
    "Cho Lop(MaLop, TenLop) và SinhVien(MaSV, MaLop), với MaSV là khóa chính. Truy vấn nào trả mã lớp, tên lớp và sĩ số, kể cả lớp chưa có sinh viên?",
    "LEFT JOIN giữ lớp trống. COUNT(s.MaSV) bỏ qua dòng ghép có NULL và trả 0.",
    null
  ],
  [
    "ptit250",
    69,
    "Cho SinhVien(MaSV, HoSV, TenSV) và KetQua(MaSV, MaMH, LanThi, Diem). Một sinh viên có thể thi cùng môn nhiều lần. Truy vấn MySQL nào liệt kê sinh viên có kết quả ở ít nhất ba môn khác nhau?",
    "COUNT(DISTINCT MaMH) chỉ đếm mỗi môn một lần. HAVING lọc từng nhóm sinh viên.",
    {
      "2": "SELECT s.MaSV, s.HoSV, s.TenSV FROM SinhVien s JOIN KetQua k ON k.MaSV=s.MaSV GROUP BY s.MaSV,s.HoSV,s.TenSV HAVING COUNT(DISTINCT k.MaMH)>=3"
    }
  ],
  [
    "ptit250",
    71,
    "Cho SanPham(MaSP, MoTa, KhoHang, GiaGoc). Truy vấn MySQL nào trả tất cả sản phẩm có GiaGoc cao nhất, kể cả đồng hạng?",
    "So GiaGoc với MAX(GiaGoc) của toàn bảng sẽ giữ mọi sản phẩm cùng đạt cực đại.",
    {
      "2": "SELECT * FROM SanPham ORDER BY GiaGoc DESC LIMIT 1",
      "3": "SELECT * FROM SanPham ORDER BY GiaGoc ASC LIMIT 1"
    }
  ],
  [
    "ptit250",
    101,
    "Cho R(F,Z,C,K,S) ở 3NF và có đúng hai khóa ứng viên FC và FZ. Phụ thuộc hàm nào dưới đây sẽ vi phạm điều kiện 3NF?",
    "FC và FZ là siêu khóa. CK không chứa khóa ứng viên nào nên không phải siêu khóa. S không thuộc khóa ứng viên nào, do đó CK→S vi phạm 3NF.",
    null
  ],
  [
    "ptit250",
    103,
    "Cho hai quan hệ A và B khả hợp. Phép toán đại số quan hệ nào lấy các bộ có mặt trong ít nhất một trong hai quan hệ?",
    "Phép hợp lấy các bộ có trong A hoặc B. Kết quả theo ngữ nghĩa tập hợp chỉ giữ một bản của mỗi bộ.",
    null
  ],
  [
    "ptit250",
    110,
    "Trong mô hình quan hệ, một dòng gồm các giá trị thuộc tính mô tả một đối tượng được gọi là gì?",
    "Một bộ chứa các giá trị thuộc tính của một dòng. Lược đồ mô tả cấu trúc chung cho mọi bộ.",
    {
      "1": "Bộ (tuple)"
    }
  ],
  [
    "ptit250",
    123,
    "Trong một khối SELECT của MySQL không chứa truy vấn con, tối đa có bao nhiêu mệnh đề WHERE khi nối nhiều bảng?",
    "Một khối SELECT có tối đa một WHERE. Các điều kiện lọc có thể kết hợp bằng AND hoặc OR. Mỗi phép JOIN có thể có ON riêng.",
    null
  ],
  [
    "ptit250",
    126,
    "Khai báo FOREIGN KEY (MaPB) REFERENCES PhongBan(MaPB) trên NhanVien thực thi quy tắc nào?",
    "Khóa ngoại kiểm tra giá trị tham chiếu khác NULL phải tồn tại ở bảng cha. Muốn cấm NULL cần khai báo tương ứng.",
    [
      "MaPB khác NULL trong NhanVien phải xuất hiện trong PhongBan.",
      "MaPB trong NhanVien phải duy nhất.",
      "MaPB trong NhanVien bắt buộc là khóa chính.",
      "Mỗi phòng chỉ được có đúng một nhân viên."
    ]
  ],
  [
    "ptit250",
    128,
    "Trong SQL, tên của ràng buộc dùng để chọn một khóa định danh chính cho mỗi dòng của bảng là gì?",
    "PRIMARY KEY chỉ định khóa chính. Khóa chính có thể gồm nhiều cột, tất cả đều khác NULL.",
    null
  ],
  [
    "ptit250",
    129,
    "Trong lý thuyết quan hệ, điều kiện nào xác định một tập thuộc tính là khóa ứng viên?",
    "Khóa ứng viên là siêu khóa tối thiểu theo bao hàm. Không cần là khóa có ít cột nhất trong tất cả các khóa.",
    {
      "2": "Bao đóng phủ toàn bộ lược đồ và không có tập con thực sự nào cũng phủ toàn bộ lược đồ."
    }
  ],
  [
    "ptit250",
    133,
    "Trong MySQL, NhanVien.MaPB đã được khai báo với kiểu tương thích, còn PhongBan.MaPB là khóa chính. Câu nào thêm ràng buộc tham chiếu từ NhanVien đến PhongBan?",
    "ALTER TABLE sửa cấu trúc bảng đang tồn tại. FOREIGN KEY khai báo cột nguồn, REFERENCES khai báo bảng và cột đích.",
    null
  ],
  [
    "ptit250",
    136,
    "Lược đồ quan hệ R(A₁, …, Aₙ) mô tả điều gì?",
    "Lược đồ cho biết tên quan hệ và các thuộc tính. Kiểu hoặc miền giá trị và ràng buộc có thể đi kèm định nghĩa.",
    {
      "1": "Tên quan hệ và tập thuộc tính của nó."
    }
  ],
  [
    "ptit250",
    139,
    "Trong SQL, mệnh đề nào giữ các nhóm có tổng lương SUM(Luong) vượt một ngưỡng cho trước?",
    "HAVING lọc theo tổng đã tính cho cả nhóm. WHERE lọc từng dòng trước khi gom.",
    null
  ],
  [
    "ptit250",
    141,
    "Cho publishers(PubID, PubName, Address, City, State) với các cột theo đúng thứ tự này. Câu nào chèn một dòng dữ liệu mới?",
    "INSERT INTO theo sau bởi bảng đích và VALUES. Ghi tường minh danh sách cột để truy vấn không phụ thuộc thứ tự khai báo của bảng.",
    {
      "2": "INSERT INTO publishers (PubID, PubName, Address, City, State) VALUES ('0010', 'Pragmatics', '4 4th ln.', 'Chicago', 'IL')"
    }
  ],
  [
    "ptit250",
    146,
    "Trong thiết kế CSDL ở mức khái niệm, mô hình nào thường dùng hình chữ nhật, hình thoi và hình elip để mô tả nghiệp vụ?",
    "ERD mô tả cấu trúc nghiệp vụ ở mức khái niệm. Mô hình quan hệ thường được dùng ở bước ánh xạ logic.",
    null
  ],
  [
    "ptit250",
    147,
    "Trong một hệ quản trị CSDL quan hệ, mô hình nào tổ chức dữ liệu logic thành các bảng có thuộc tính và bộ?",
    "Mô hình quan hệ biểu diễn dữ liệu bằng các quan hệ. ERD được dùng để nắm quy tắc nghiệp vụ trước khi xây lược đồ.",
    null
  ]
]) {
    const original = CSDL_DATA[bank].find(item => item.id === id);
    const choices = Array.isArray(changes) ? changes : original.options.map((choice, i) => changes?.[i] ?? choice);
    reviseById(bank, id, question, choices, note);
  }
  for (const [bank, id, question, note, changes] of [
  [
    "ptit250",
    157,
    "Ai thường chịu trách nhiệm quản lý tài khoản và cấp quyền truy cập trong hệ quản trị CSDL?",
    "Đây là nhiệm vụ của quản trị viên CSDL, hoặc vai trò quản trị được ủy quyền.",
    null
  ],
  [
    "ptit250",
    158,
    "Trong MySQL, bảng T có n dòng. K là cột UNIQUE, có đúng một dòng K = NULL. SELECT * FROM T a JOIN T b ON a.K = b.K trả bao nhiêu dòng?",
    "Mỗi giá trị K khác NULL tự ghép đúng một lần nhờ UNIQUE. NULL = NULL cho UNKNOWN, nên dòng NULL không ghép.",
    {
      "0": "n − 1 dòng"
    }
  ],
  [
    "ptit250",
    160,
    "Điều kiện nào mô tả dạng chuẩn 1 (1NF) theo cách hiểu dùng trong môn học?",
    "Mỗi ô mang một giá trị của miền đã chọn và không chứa nhóm lặp như danh sách nhiều số điện thoại. Quan hệ rỗng không vi phạm 1NF.",
    [
      "Mỗi ô chứa một giá trị nguyên tử theo miền đã chọn, không có nhóm lặp.",
      "Quan hệ luôn có ít nhất một bộ.",
      "Quan hệ phải có ít nhất hai khóa ứng viên.",
      "Mọi thuộc tính phải thuộc một khóa ứng viên."
    ]
  ],
  [
    "ptit250",
    166,
    "Cột SinhVien.MaKhoa có ràng buộc REFERENCES Khoa(MaKhoa). Trong SinhVien, MaKhoa đảm nhiệm vai trò nào?",
    "Vai trò khóa ngoại do ràng buộc tham chiếu xác định. Một cột có thể vừa thuộc khóa chính vừa là khóa ngoại.",
    null
  ],
  [
    "ptit250",
    169,
    "Giá trị NULL trong SQL biểu thị điều gì trong một cột?",
    "NULL là dấu chỉ giá trị chưa có hoặc không biết. Kiểm tra bằng IS NULL.",
    {
      "2": "Chưa có giá trị, không biết giá trị hoặc không áp dụng."
    }
  ],
  [
    "ptit250",
    170,
    "Điều nào mô tả đúng vai trò của hệ quản trị cơ sở dữ liệu?",
    "DBMS cung cấp công cụ quản lý lưu trữ, truy vấn, giao dịch và phục hồi dữ liệu.",
    [
      "Là tập hợp các bản ghi của một bảng.",
      "Là một bản sao lưu dữ liệu.",
      "Là phần mềm giúp tổ chức, truy vấn và quản trị cơ sở dữ liệu.",
      "Là thuật toán vẽ sơ đồ thực thể."
    ]
  ],
  [
    "ptit250",
    172,
    "Một khóa ứng viên không được chọn làm khóa chính thường được gọi là gì?",
    "Đó vẫn là khóa ứng viên. Vai trò thường gọi là khóa thay thế hoặc khóa dự tuyển chưa được chọn.",
    {
      "1": "Khóa thay thế (alternate key)"
    }
  ],
  [
    "ptit250",
    180,
    "Một quan hệ đã ở 2NF. Với mọi phụ thuộc hàm không tầm thường X→A, X là siêu khóa hoặc A thuộc một khóa ứng viên. Dạng chuẩn nào chắc chắn đạt theo chính điều kiện nêu trong đề, còn BCNF chưa được bảo đảm?",
    "Đây là điều kiện 3NF. BCNF yêu cầu mọi vế trái của phụ thuộc không tầm thường đều là siêu khóa.",
    [
      "Chỉ 1NF",
      "Chỉ 2NF",
      "3NF",
      "Luôn đạt BCNF"
    ]
  ],
  [
    "ptit250",
    181,
    "Một nhân viên quản lý một nhân viên khác. Nếu xét số kiểu đối tượng tham gia, đây là ví dụ của dạng quan hệ nào?",
    "Có hai vai trò nhưng chỉ một kiểu thực thể tham gia. Đây là liên kết một ngôi, còn gọi là liên kết đệ quy.",
    null
  ],
  [
    "ptit250",
    182,
    "So với ứng dụng chỉ ghi tệp đơn giản, việc triển khai một DBMS có thể phát sinh chi phí nào?",
    "Phần mềm quản trị có thể cần thêm tài nguyên vận hành cho chỉ mục, nhật ký giao dịch và bản sao lưu.",
    [
      "Tốn thêm dung lượng hoặc công sức vận hành chỉ mục, nhật ký và sao lưu.",
      "Bắt buộc làm giảm toàn vẹn dữ liệu.",
      "Bắt buộc không thể chia sẻ dữ liệu.",
      "Luôn làm mọi truy vấn chậm hơn."
    ]
  ],
  [
    "ptit250",
    183,
    "Phương án nào chỉ liệt kê các mô hình dữ liệu thường gặp?",
    "Quan hệ, phân cấp, mạng và hướng đối tượng đều là tên các mô hình dữ liệu.",
    [
      "Quan hệ, bộ tối ưu, bộ nhớ đệm.",
      "ER, khóa ngoại, chỉ mục.",
      "Chỉ mục, nhật ký, siêu khóa.",
      "Quan hệ, phân cấp, mạng, hướng đối tượng."
    ]
  ],
  [
    "ptit250",
    184,
    "Trong chuẩn hóa, một thuộc tính khóa (prime attribute) được định nghĩa thế nào?",
    "Một thuộc tính là prime nếu thuộc ít nhất một khóa ứng viên. Khóa ứng viên đó không nhất thiết được chọn làm khóa chính.",
    {
      "2": "Là thành phần của ít nhất một khóa ứng viên."
    }
  ],
  [
    "ptit250",
    195,
    "Nhóm khả năng nào mô tả đầy đủ hơn vai trò của DBMS so với một chương trình chỉ đọc và ghi tệp?",
    "DBMS quản lý dữ liệu và truy vấn, kèm cơ chế hỗ trợ giao dịch và phục hồi.",
    [
      "Chỉ ghi một tệp.",
      "Chỉ truy xuất nội dung một tệp.",
      "Chỉ sắp xếp các hàng để in.",
      "Quản lý dữ liệu, truy vấn và điều phối giao dịch."
    ]
  ],
  [
    "ptit250",
    197,
    "Giả sử dùng ký pháp R(A₁, …, Aₙ) với danh sách thuộc tính phẳng. Biểu thức nào chứa khai báo lồng nhau, cần chuyển về cấu trúc phẳng trước khi dùng trong mô hình quan hệ của môn học?",
    "Z(J,K(L,M)) mô tả K như thuộc tính phức hợp. Có thể tách thành các thuộc tính đơn theo thiết kế.",
    null
  ],
  [
    "ptit250",
    202,
    "Trong cách trình bày quan hệ dưới dạng bảng, quan hệ, bộ và thuộc tính lần lượt tương ứng với gì?",
    "Một quan hệ được trình bày bằng bảng. Mỗi bộ là một dòng và mỗi thuộc tính là một cột.",
    {
      "2": "Bảng (table), dòng (row), cột (column)."
    }
  ],
  [
    "ptit250",
    205,
    "Trong MySQL với InnoDB, việc khai báo ràng buộc nào xác định chỉ mục chính của bảng?",
    "PRIMARY KEY xác định chỉ mục chính của InnoDB. Riêng chỉ mục hỗ trợ khóa ngoại có thể được tạo khi cần, nên hỏi rõ loại chỉ mục.",
    {
      "2": "Ràng buộc khóa chính (PRIMARY KEY)"
    }
  ]
]) {
    const original = CSDL_DATA[bank].find(item => item.id === id);
    const choices = Array.isArray(changes) ? changes : original.options.map((choice, i) => changes?.[i] ?? choice);
    reviseById(bank, id, question, choices, note);
  }
  for (const [bank, id, question, note, changes] of [
  [
    "ptit250",
    206,
    "Cho SinhVien(MaSV, HoSV, TenSV). Truy vấn nào dùng LIKE đúng cách để lấy sinh viên có tên bắt đầu bằng N?",
    "Trong mẫu LIKE, % khớp với không hoặc nhiều ký tự. Đặt sau N để yêu cầu tên bắt đầu bằng N.",
    [
      "SELECT * FROM SinhVien WHERE TenSV LIKE '%N'",
      "SELECT * FROM SinhVien WHERE TenSV LIKE '%N%'",
      "SELECT * FROM SinhVien WHERE TenSV = 'N%'",
      "SELECT * FROM SinhVien WHERE TenSV LIKE 'N%'"
    ]
  ],
  [
    "ptit250",
    211,
    "Trong triển khai lược đồ bằng SQL, thao tác nào là bước tạo cấu trúc trước khi nạp dữ liệu?",
    "Tạo bảng và khai báo cột, kiểu, khóa, ràng buộc xác lập cấu trúc. Nạp dữ liệu thực hiện sau.",
    [
      "INSERT để nạp bản ghi đầu tiên.",
      "SELECT để tra cứu dữ liệu.",
      "CREATE TABLE và khai báo các ràng buộc.",
      "UPDATE để điều chỉnh dữ liệu."
    ]
  ],
  [
    "ptit250",
    215,
    "Trong R(A,B,C), A xác định mọi thuộc tính và tập rỗng không xác định được R. Nếu chưa biết khóa chính được chọn là gì, có thể kết luận gì về {A}?",
    "{A} là siêu khóa. Tập con thực sự duy nhất của nó là tập rỗng, nên {A} cũng tối thiểu và là khóa ứng viên.",
    [
      "A bắt buộc là khóa ngoại.",
      "{A} là một khóa ứng viên.",
      "A chắc chắn đã được khai báo PRIMARY KEY.",
      "{A} không phải siêu khóa."
    ]
  ],
  [
    "ptit250",
    230,
    "Quan hệ STUDENT(Sno, Sname, Cname, Cno) đã đạt 1NF. Hai tập (Sno,Cno) và (Sname,Cname) đều là khóa ứng viên, và có thể còn khóa ứng viên khác. Dạng chuẩn cao nhất có thể khẳng định từ dữ kiện này là gì?",
    "Mọi thuộc tính đều thuộc ít nhất một khóa ứng viên nên R đạt 3NF. Ví dụ với F gồm hai khóa trên xác định toàn bộ R và Sno→Sname, hai khóa đã nêu vẫn là khóa ứng viên nhưng Sno không phải siêu khóa. Khi đó R không đạt BCNF.",
    null
  ],
  [
    "ptit250",
    241,
    "Cho R(B,P,V,L,H) và F = {B→P, P→V, PV→B, B→L, H→B, L→H}. Phát biểu nào đúng khi xét ba tập {L}, {B}, {H} làm khóa ứng viên?",
    "B suy ra P,V,L,H. L suy ra H rồi B, còn H suy ra B. Do đó cả ba thuộc tính đều tự xác định toàn bộ R và riêng từng tập là khóa ứng viên.",
    [
      "Chỉ {L} là khóa ứng viên.",
      "Chỉ {B} là khóa ứng viên.",
      "Chỉ {H} là khóa ứng viên.",
      "Cả {L}, {B}, {H} đều là khóa ứng viên."
    ]
  ],
  [
    "bangocQA",
    1,
    "Đâu là tác vụ thường thuộc tầng giao diện của ứng dụng, thay vì chức năng lõi của DBMS?",
    "Ứng dụng có thể dựng biểu mẫu để người dùng nhập dữ liệu. DBMS xử lý lưu trữ, truy vấn và quản trị phía sau biểu mẫu.",
    {
      "0": "Thiết kế và hiển thị biểu mẫu nhập liệu cho người dùng."
    }
  ],
  [
    "bangocQA",
    11,
    "Nhóm nào gồm các chức năng mà các câu lệnh SQL có thể thực hiện?",
    "SQL có các nhóm lệnh để định nghĩa cấu trúc, truy xuất và thay đổi dữ liệu.",
    {
      "3": "Cả ba chức năng đã liệt kê."
    }
  ],
  [
    "bangocQA",
    18,
    "Bảng staffinfo(name, salary) dùng kiểu số cho salary. Câu nào lấy tên những nhân viên có lương đúng bằng 10.000.000 hoặc 25.000.000?",
    "IN kiểm tra hai giá trị riêng. BETWEEN còn chấp nhận mọi giá trị nằm giữa, ví dụ 15.000.000.",
    null
  ],
  [
    "bangocQA",
    19,
    "Giả sử marks là cột DECIMAL có đủ độ chính xác và mọi giá trị hiện tại đều khác NULL. UPDATE student SET marks = marks * 1.10 có tác dụng gì?",
    "Không có WHERE nên xét mọi dòng. Nhân với 1,10 tăng giá trị của mỗi dòng thêm 10%.",
    null
  ],
  [
    "bangocQA",
    20,
    "Bảng university có các giá trị dept_name là CNTT, CNTT, VT và NULL. Trong MySQL, SELECT DISTINCT dept_name FROM university trả về tập dòng nào?",
    "DISTINCT gộp các dòng trùng, kể cả các lần xuất hiện NULL. Không có ORDER BY nên thứ tự trình bày không được bảo đảm.",
    [
      "Một dòng CNTT, một dòng VT.",
      "Một dòng CNTT, một dòng VT và một dòng NULL.",
      "Hai dòng CNTT, một dòng VT và một dòng NULL.",
      "Chỉ một dòng NULL."
    ]
  ],
  [
    "bangocQA",
    21,
    "Câu nào trả duy nhất cột Name từ bảng Student?",
    "SELECT Name chọn đúng một cột. FROM Student xác định nguồn dữ liệu.",
    null
  ],
  [
    "bangocQA",
    22,
    "Trong SQL, mẫu LIKE nào lấy các dòng của Student có Name bắt đầu bằng H theo quy tắc đối chiếu của cột?",
    "H% nghĩa là H trước, sau đó là không hoặc nhiều ký tự. Mức phân biệt hoa thường phụ thuộc đối chiếu.",
    null
  ],
  [
    "bangocQA",
    23,
    "Truy vấn MySQL nào xóa mọi dòng của Student có Name bằng Vova?",
    "DELETE FROM xác định bảng đích. WHERE giới hạn dòng bị xóa. Chuỗi SQL dùng dấu nháy đơn thẳng.",
    {
      "0": "DELETE FROM Student WHERE Name = 'Vova'"
    }
  ],
  [
    "bangocQA",
    30,
    "Cho R(A,B,C,D,E) và F = {A→B, BC→E, ED→A}. Trong ba tập CDE, ACD, BCD, tập nào là khóa ứng viên?",
    "C và D không xuất hiện ở vế phải nên thuộc mọi khóa. Thêm A thì có B rồi E, thêm B thì có E rồi A, thêm E thì có A rồi B. Mỗi tập đều tối thiểu.",
    {
      "3": "Cả CDE, ACD và BCD."
    }
  ],
  [
    "ptit250",
    219,
    "Trong MySQL, UPDATE T SET TrangThai = 'MOI' thực thi thành công. Không có WHERE hay LIMIT. Những dòng nào thuộc phạm vi cập nhật?",
    "Mọi dòng thuộc phạm vi của UPDATE. Dòng đã có TrangThai = 'MOI' có thể không làm tăng số dòng thực sự thay đổi.",
    null
  ],
  [
    "ptit250",
    228,
    "Cho R(B,C,V,K,M) và F = {B→C, CV→M, MK→B}. Tập nào liệt kê đủ các khóa ứng viên?",
    "V và K phải có trong mọi khóa vì không xuất hiện ở vế phải. VK chưa suy ra thêm thuộc tính. Thêm B, C hoặc M lần lượt tạo BVK, CVK, MVK, đều phủ R và tối thiểu.",
    null
  ]
]) {
    const original = CSDL_DATA[bank].find(item => item.id === id);
    const choices = Array.isArray(changes) ? changes : original.options.map((choice, i) => changes?.[i] ?? choice);
    reviseById(bank, id, question, choices, note);
  }
  for (const [bank, id, question, note, changes] of [
  [
    "ptit250",
    233,
    "Cho R(E,J,C,Q,G) và F = {E→J, EQ→C, QJ→G, J→C}. Phụ thuộc nào dư thừa và có thể bỏ mà vẫn suy ra được toàn bộ F?",
    "Từ E→J và J→C suy ra E→C. Thêm Q vào vế trái, vẫn suy ra được EQ→C nên phụ thuộc này dư thừa.",
    null
  ],
  [
    "bangocQA",
    13,
    "Trong MySQL, lệnh nào thêm cột Email kiểu VARCHAR(100) vào bảng Student đang tồn tại?",
    "ALTER TABLE thay đổi lược đồ của bảng. ADD COLUMN thêm định nghĩa cột mới.",
    [
      "CREATE TABLE Student (Email VARCHAR(100))",
      "MODIFY TABLE Student ADD Email VARCHAR(100)",
      "ALTER TABLE Student ADD COLUMN Email VARCHAR(100)",
      "UPDATE Student SET Email = VARCHAR(100)"
    ]
  ]
]) {
    const original = CSDL_DATA[bank].find(item => item.id === id);
    const choices = Array.isArray(changes) ? changes : original.options.map((choice, i) => changes?.[i] ?? choice);
    reviseById(bank, id, question, choices, note);
  }
  const student = 'HOC_VIEN(MaHV [PK], TenHV, DiaChi, NgaySinh, SoDT)';
  const subject = 'MON_HOC(MaMH [PK], TenMon, ThoiLuong)';
  reviseById('ptit250', 118,
    'Cho ERD bên dưới. Phương án nào ánh xạ đúng mối kết hợp N–M PHIẾU GHI DANH sang lược đồ quan hệ? PK là khóa chính và FK là khóa ngoại. Với bảng GHI_DANH, ký hiệu PK ở hai cột biểu thị một khóa chính ghép.',
    [
      [student.replace('SoDT)', 'SoDT, MaMH [FK], NgayNhapHoc)'), subject].join('\n'),
      [student, subject, 'GHI_DANH(MaHV [PK, FK], MaMH [PK, FK], NgayNhapHoc)'].join('\n'),
      [student, subject, 'GHI_DANH(MaHV [PK, FK], MaMH [PK, FK])'].join('\n'),
      [student.replace('SoDT)', 'SoDT, NgayNhapHoc)'), subject, 'GHI_DANH(MaHV [PK, FK], MaMH [PK, FK])'].join('\n'),
    ],
    'Mối kết hợp N–M tạo bảng GHI_DANH. MaHV tham chiếu HOC_VIEN và MaMH tham chiếu MON_HOC. Cặp (MaHV, MaMH) là một khóa chính ghép. NgayNhapHoc mô tả lần ghi danh của cặp học viên–môn học nên nằm trong GHI_DANH. A chỉ chứa được một môn mỗi học viên, C bỏ mất ngày nhập học, còn D gán chung một ngày cho mọi môn của mỗi học viên.');

  reviseById('ptit250', 4,
    'Cho ERD bên dưới. Mối kết hợp HỌC giữa HỌC VIÊN và MÔN HỌC có lực lượng N–M và không có thuộc tính riêng. Phương án nào ánh xạ đúng? PK là khóa chính và FK là khóa ngoại.',
    [
      [student.replace('SoDT)', 'SoDT, MaMH [FK])'), subject].join('\n'),
      [student, subject, 'HOC(MaHV [PK, FK], MaMH [FK])'].join('\n'),
      [student, subject, 'HOC(MaHV [PK, FK], MaMH [PK, FK])'].join('\n'),
      [student, subject.replace('ThoiLuong)', 'ThoiLuong, MaHV [FK])')].join('\n'),
    ],
    'HỌC có quan hệ nhiều–nhiều nên cần bảng HOC với khóa chính ghép (MaHV, MaMH). Từng cột đồng thời là khóa ngoại về bảng tương ứng. A chỉ lưu được một môn cho mỗi học viên, B vẫn giới hạn một dòng HOC cho mỗi học viên, còn D chỉ lưu được một học viên cho mỗi môn.');

  reviseById('ptit250', 96,
    'Cho ERD bên dưới. Mỗi học viên đăng ký đúng một môn học, một môn học có thể có nhiều học viên. Ngày nhập học là thuộc tính của HỌC VIÊN. Khi ánh xạ bằng cách thêm khóa ngoại trực tiếp vào bên nhiều, phương án nào đúng? PK là khóa chính và FK là khóa ngoại.',
    [
      [student.replace('SoDT)', 'SoDT, NgayNhapHoc, MaMH [FK, NOT NULL])'), subject].join('\n'),
      [student.replace('SoDT)', 'SoDT, NgayNhapHoc, MaMH [FK, UNIQUE])'), subject].join('\n'),
      [student, subject.replace('ThoiLuong)', 'ThoiLuong, NgayNhapHoc, MaHV [FK])')].join('\n'),
      [student.replace('SoDT)', 'SoDT, NgayNhapHoc, MaMH [FK, NULL])'), subject].join('\n'),
    ],
    'HỌC VIÊN là bên N nên nhận MaMH làm khóa ngoại tham chiếu MÔN HỌC. NOT NULL bảo đảm mỗi học viên đăng ký một môn. UNIQUE ở B sẽ giới hạn một học viên mỗi môn. C đặt khóa ngoại sai phía và chuyển sai ngày nhập học. D cho phép học viên chưa đăng ký môn nào.');

  reviseById('ptit250', 36,
    'Cho SanPham(MaSP, MoTa, NhomHang, KhoHang, GiaGoc, SoLuongTon). KhoHang có thể là NULL khi chưa biết vị trí. Truy vấn nào chỉ lấy các sản phẩm đã biết kho và nằm ngoài kho số 3?',
    [
      'SELECT * FROM SanPham WHERE KhoHang = 3',
      'SELECT * FROM SanPham WHERE KhoHang <> 3 OR KhoHang IS NULL',
      'SELECT * FROM SanPham WHERE KhoHang <> 3',
      'SELECT * FROM SanPham WHERE KhoHang IS NULL',
    ],
    'Với KhoHang là NULL, phép so sánh KhoHang <> 3 trả UNKNOWN nên WHERE loại hàng đó. B đưa cả các hàng chưa biết kho vào kết quả. A chỉ lấy kho số 3 và D chỉ lấy hàng chưa biết kho.');

  reviseById('ptit250', 99,
    'Cho CungUng(MaNCC, MaHang, SoLuong). Truy vấn SQL nào tương đương với phép chiếu π_MaNCC(CungUng) theo ngữ nghĩa tập hợp?',
    null,
    'Phép chiếu trong đại số quan hệ trả mỗi giá trị MaNCC đúng một lần. SELECT DISTINCT loại các bản sao. ORDER BY chỉ sắp xếp kết quả, còn SELECT * giữ toàn bộ cột.');

  const bothCourses = CSDL_DATA.onthiSets.daisoquanhe.find(q => q.id === 12);
  bothCourses.note = "Lập tập SID đã đăng ký Database và tập SID đã đăng ký AI, rồi lấy giao để giữ sinh viên có mặt trong cả hai tập. Một dòng đăng ký chỉ gắn với một môn nên điều kiện Title = 'Database' ∧ Title = 'AI' trên cùng dòng sẽ không khớp.";

  reviseById('daisoquanhe', 10,
    "Quan hệ E có hai thuộc tính age và dept. Biểu thức nào tương đương với σ_{age>30}(σ_{dept='IT'}(E))?",
    null,
    "Lọc dept='IT' trước rồi lọc age > 30 trên kết quả. Vì mỗi dòng phải thỏa cả hai điều kiện nên có thể gộp thành σ_{age>30 ∧ dept='IT'}(E). A là phép chiếu cột. B ghép cặp các dòng qua tích Descartes. C dùng hợp nên giữ cả dòng chỉ thỏa một điều kiện.");

  reviseById('sqlMcq143', 11,
    "Trong MySQL, truy vấn nào lấy mọi cột của các dòng trong Persons có FirstName = 'Peter' và LastName = 'Jackson'?",
    [
      "SELECT *\nFROM Persons\nWHERE FirstName = 'Peter' OR LastName = 'Jackson';",
      "SELECT *\nFROM Persons\nWHERE FirstName = 'Peter' AND LastName = 'Jackson';",
      "SELECT FirstName = 'Peter' AS is_peter,\n       LastName = 'Jackson' AS is_jackson\nFROM Persons;",
    ],
    "B dùng WHERE để lọc dòng và AND để buộc cả hai điều kiện cùng đúng. A dùng OR nên nhận cả Peter Smith và Mary Jackson. C trả hai cột kết quả so sánh cho mỗi người, đồng thời vẫn đọc mọi dòng.");

  reviseById('sqlMcq143', 15,
    'Truy vấn nào trả mọi dòng và mọi cột của Persons, sắp xếp theo FirstName giảm dần?',
    [
      'SELECT *\nFROM Persons\nORDER BY FirstName ASC;',
      'SELECT *\nFROM Persons\nORDER BY FirstName DESC;',
      'SELECT FirstName\nFROM Persons\nORDER BY FirstName DESC;',
      'SELECT *\nFROM Persons\nORDER BY LastName DESC;',
    ],
    'B lấy mọi cột bằng SELECT * và sắp xếp FirstName giảm dần bằng DESC. ASC ở A cho thứ tự tăng dần. C chỉ lấy FirstName. D sắp xếp theo LastName.');

  reviseById('ptit250', 66,
    'Cho KhachHang(MaKH, TenKH, DiaChi, ThanhPho, SoDu, GioiHanTinDung). Truy vấn nào trả mọi cột của các khách hàng có GioiHanTinDung đúng bằng 7500?',
    [
      'SELECT *\nFROM KhachHang\nWHERE SoDu = 7500;',
      'SELECT *\nFROM KhachHang\nWHERE GioiHanTinDung >= 7500;',
      'SELECT *\nFROM KhachHang\nWHERE GioiHanTinDung = 7500;',
      'SELECT MaKH\nFROM KhachHang\nWHERE GioiHanTinDung = 7500;',
    ],
    'C lọc đúng cột GioiHanTinDung với dấu bằng và giữ mọi cột. A lọc SoDu, B lấy thêm hạn mức lớn hơn 7500, còn D chỉ trả mã khách hàng.');

  reviseById('bangocQA', 23,
    "Trong MySQL, truy vấn nào xóa mọi dòng trong Student có Name = 'Vova' và giữ lại các dòng còn lại?",
    [
      "DELETE FROM Student\nWHERE Name = 'Vova';",
      "DELETE FROM Student\nWHERE Name <> 'Vova';",
      "UPDATE Student\nSET Name = NULL\nWHERE Name = 'Vova';",
      "DELETE FROM Student\nWHERE Name = 'Vova'\nLIMIT 1;",
    ],
    'A xóa tất cả các dòng thỏa điều kiện. B xóa những tên khác Vova. C sửa tên của các dòng phù hợp thành NULL. D chỉ xóa tối đa một dòng, nên có thể để sót khi trùng tên.');

  reviseById('ptit250', 3,
    'Cho SanPham(MaSP, GiaGoc), một dòng cho mỗi sản phẩm. GiaGoc có thể là NULL. Truy vấn MySQL nào lấy mọi sản phẩm có giá cao hơn giá trung bình của các sản phẩm đã biết giá?',
    [
      'SELECT *\nFROM SanPham\nWHERE GiaGoc > (SELECT AVG(GiaGoc) FROM SanPham);',
      'SELECT *\nFROM SanPham\nWHERE GiaGoc > (SELECT AVG(COALESCE(GiaGoc, 0)) FROM SanPham);',
      'SELECT *\nFROM SanPham\nWHERE GiaGoc >= (SELECT AVG(GiaGoc) FROM SanPham);',
      'SELECT *\nFROM SanPham\nWHERE GiaGoc > (SELECT MIN(GiaGoc) FROM SanPham);',
    ],
    'A dùng AVG trên cả bảng và AVG bỏ qua NULL. B biến giá chưa biết thành 0 khi tính trung bình. C lấy thêm các sản phẩm đúng bằng mức trung bình. D dùng giá nhỏ nhất làm mốc.');

  reviseById('ptit250', 52,
    "Cho KhachHang(MaKH, TenKH) với MaKH là khóa chính và DatHang(MaDH, MaKH, MaSP, MaDL). Truy vấn nào trả TenKH đúng một dòng cho mỗi khách đã mua P02 hoặc đã đặt qua đại lý A04, kể cả khi khách có nhiều đơn hoặc các khách trùng tên?",
    [
      "SELECT k.TenKH\nFROM KhachHang k\nWHERE k.MaKH IN (SELECT MaKH FROM DatHang WHERE MaSP = 'P02' OR MaDL = 'A04');",
      "SELECT k.TenKH\nFROM KhachHang k\nWHERE k.MaKH IN (SELECT MaKH FROM DatHang WHERE MaSP = 'P02' AND MaDL = 'A04');",
      "SELECT k.TenKH\nFROM KhachHang k\nJOIN DatHang d ON d.MaKH = k.MaKH\nWHERE d.MaSP = 'P02' OR d.MaDL = 'A04';",
      "SELECT DISTINCT k.TenKH\nFROM KhachHang k\nJOIN DatHang d ON d.MaKH = k.MaKH\nWHERE d.MaSP = 'P02' OR d.MaDL = 'A04';",
    ],
    'A kiểm tra tư cách thành viên theo mã khách, nên một khách có nhiều đơn vẫn xuất hiện một lần và các khách trùng tên vẫn có dòng riêng. B bắt cả hai điều kiện cùng xảy ra trên một đơn. C có thể trả nhiều dòng cho cùng khách. D gộp nhầm các khách trùng tên.');

  reviseById('ptit250', 69,
    'Cho SinhVien(MaSV, HoSV, TenSV) với MaSV là khóa chính và KetQua(MaSV, MaMH, LanThi, Diem) với MaMH khác NULL. Một sinh viên có thể thi cùng môn nhiều lần. Truy vấn MySQL nào trả mã, họ và tên của sinh viên có kết quả ở ít nhất ba môn khác nhau?',
    [
      'SELECT s.MaSV, s.HoSV, s.TenSV\nFROM SinhVien s JOIN KetQua k ON k.MaSV = s.MaSV\nGROUP BY s.MaSV, s.HoSV, s.TenSV\nHAVING COUNT(*) >= 3;',
      'SELECT s.MaSV, s.HoSV, s.TenSV\nFROM SinhVien s JOIN KetQua k ON k.MaSV = s.MaSV\nGROUP BY s.MaSV, s.HoSV, s.TenSV\nHAVING COUNT(DISTINCT k.MaMH) = 3;',
      'SELECT s.MaSV, s.HoSV, s.TenSV\nFROM SinhVien s JOIN KetQua k ON k.MaSV = s.MaSV\nGROUP BY s.MaSV, s.HoSV, s.TenSV\nHAVING COUNT(DISTINCT k.MaMH) >= 3;',
      'SELECT s.MaSV, s.HoSV, s.TenSV\nFROM SinhVien s JOIN KetQua k ON k.MaSV = s.MaSV\nGROUP BY s.MaSV, s.HoSV, s.TenSV\nHAVING COUNT(DISTINCT k.LanThi) >= 3;',
    ],
    'C đếm mã môn khác nhau trong mỗi nhóm sinh viên và giữ mọi nhóm có ít nhất ba môn. A đếm số dòng thi, B bỏ người có hơn ba môn, D đếm số thứ tự lần thi thay cho số môn.');

  reviseById('ptit250', 73,
    "Cho NhaCungCap(MaNCC, ThanhPho), HangHoa(MaHang, TenHang) và CungUng(MaNCC, MaHang, SoLuong). Một nhà cung cấp có thể có nhiều dòng cung ứng cho cùng mặt hàng. Truy vấn nào trả mã hàng, tên hàng và số nhà cung cấp khác nhau ở Atlanta có ít nhất một dòng cung ứng trên 100 đơn vị cho mặt hàng đó? Chỉ lấy mặt hàng có nhà cung cấp thỏa điều kiện.",
    [
      "SELECT h.MaHang, h.TenHang, COUNT(*)\nFROM HangHoa h JOIN CungUng c ON c.MaHang = h.MaHang\nJOIN NhaCungCap n ON n.MaNCC = c.MaNCC\nWHERE n.ThanhPho = 'Atlanta' AND c.SoLuong > 100\nGROUP BY h.MaHang, h.TenHang;",
      "SELECT h.MaHang, h.TenHang, COUNT(DISTINCT n.MaNCC)\nFROM HangHoa h JOIN CungUng c ON c.MaHang = h.MaHang\nJOIN NhaCungCap n ON n.MaNCC = c.MaNCC\nWHERE n.ThanhPho = 'Atlanta'\nGROUP BY h.MaHang, h.TenHang\nHAVING SUM(c.SoLuong) > 100;",
      "SELECT h.MaHang, h.TenHang, COUNT(DISTINCT n.MaNCC)\nFROM HangHoa h JOIN CungUng c ON c.MaHang = h.MaHang\nJOIN NhaCungCap n ON n.MaNCC = c.MaNCC\nWHERE n.ThanhPho = 'Atlanta' AND c.SoLuong > 100\nGROUP BY h.MaHang, h.TenHang;",
      "SELECT h.MaHang, h.TenHang, COUNT(DISTINCT n.MaNCC)\nFROM HangHoa h JOIN CungUng c ON c.MaHang = h.MaHang\nJOIN NhaCungCap n ON n.MaNCC = c.MaNCC\nWHERE n.ThanhPho = 'Atlanta' AND c.SoLuong >= 100\nGROUP BY h.MaHang, h.TenHang;",
    ],
    'C lọc thành phố và số lượng trên từng dòng trước khi gom theo mặt hàng, rồi loại mã nhà cung cấp lặp khi đếm. A đếm dư khi một nhà cung cấp có nhiều dòng. B áp ngưỡng lên tổng của cả mặt hàng. D lấy thêm dòng đúng 100 đơn vị.');

  reviseById('ptit250', 207,
    'Cho SinhVien(MaSV, HoSV, TenSV, DiaChi, ThanhPho, MaVung), trong đó MaSV có kiểu INT. Truy vấn nào lấy mọi cột của những sinh viên có mã từ 1100 đến 1200, tính cả hai đầu mút?',
    [
      'SELECT *\nFROM SinhVien\nWHERE MaSV > 1100 AND MaSV < 1200;',
      'SELECT *\nFROM SinhVien\nWHERE MaSV BETWEEN 1100 AND 1200;',
      'SELECT *\nFROM SinhVien\nWHERE MaSV IN (1100, 1200);',
      'SELECT MaSV\nFROM SinhVien\nWHERE MaSV BETWEEN 1100 AND 1200;',
    ],
    'B giữ toàn bộ cột và lấy cả hai đầu mút vì BETWEEN tương đương với MaSV >= 1100 AND MaSV <= 1200. A loại hai đầu mút, C chỉ lấy hai đầu mút, D bỏ các cột khác.');

  reviseById('anhxa', 27,
    'Mỗi COURSE phải có đúng một SYLLABUS và mỗi SYLLABUS phải thuộc đúng một COURSE. COURSE có mã CID, SYLLABUS có mã SID. Được phép gộp hai thực thể. Lược đồ nào buộc cả hai phía tham gia toàn thể chỉ bằng PK, FK, UNIQUE và NOT NULL?',
    [
      'Gộp thành COURSE_SYLLABUS(CID PK, SID UNIQUE NOT NULL, …). Mỗi dòng lưu một môn và đề cương của nó.',
      'Tách COURSE(CID PK) và SYLLABUS(CID PK/FK → COURSE, SID UNIQUE NOT NULL, …).',
      'Tách COURSE(CID PK, SID UNIQUE FK → SYLLABUS, …) và SYLLABUS(SID PK, …). COURSE.SID được phép NULL.',
      'Dùng COURSE(CID PK), SYLLABUS(SID PK) và bảng ghép COURSE_SYLLABUS(CID FK, SID FK, PK(CID, SID)).',
    ],
    'A lưu mỗi cặp trong một dòng. CID là khóa chính nên luôn có giá trị và không lặp. SID vừa bắt buộc vừa duy nhất, nên mỗi đề cương đi cùng đúng một môn. B buộc mỗi đề cương có một môn và giới hạn tối đa một đề cương mỗi môn, nhưng vẫn cho phép một môn chưa có đề cương. C cho phép môn chưa có đề cương và đề cương chưa được dùng. D chỉ cấm trùng cặp, nên vẫn cho một môn ghép nhiều đề cương hoặc ngược lại.');

  const productPrice = CSDL_DATA.ptit250.find(q => q.id === 1);
  reviseById('ptit250', 1,
    productPrice.question.split('Dựa vào')[0] + 'Truy vấn nào lấy tất cả sản phẩm có giá gốc từ 50.000 đến 100.000, tính cả hai đầu mút?',
    [
      'SELECT * FROM SanPham WHERE GiaGoc >= 50000;',
      'SELECT * FROM SanPham WHERE GiaGoc <= 100000;',
      'SELECT * FROM SanPham WHERE GiaGoc BETWEEN 50000 AND 100000;',
      'SELECT * FROM SanPham WHERE GiaGoc IN (50000, 100000);',
    ],
    'BETWEEN lấy mọi giá trong khoảng và bao gồm cả hai đầu mút. A chỉ có cận dưới, B chỉ có cận trên. D chỉ lấy sản phẩm có đúng một trong hai mức giá.');


  reviseById('ptit250', 13,
    'Trong mô hình ER, SINHVIÊN và MÔN_HỌC được nối qua ĐĂNG_KÝ. Mã sinh viên mô tả từng sinh viên. Theo thứ tự, SINHVIÊN, mã sinh viên và ĐĂNG_KÝ là gì?',
    ['Thuộc tính, thực thể, mối kết hợp', 'Thực thể, mối kết hợp, thuộc tính', 'Mối kết hợp, thuộc tính, thực thể', 'Thực thể, thuộc tính, mối kết hợp'],
    'SINHVIÊN là kiểu thực thể. Mã sinh viên là thuộc tính định danh. ĐĂNG_KÝ biểu diễn sự liên kết giữa sinh viên và môn học.');

  reviseById('ptit250', 14,
    'Điểm thi được lưu ở cột Diem kiểu DECIMAL(4,2) và chỉ nhận giá trị từ 0 đến 10. Phần nào mô tả miền giá trị hợp lệ?',
    ['Tên cột Diem', 'Toàn bộ số mà DECIMAL(4,2) biểu diễn được', 'Các điểm đã xuất hiện trong bảng', 'Các số từ 0 đến 10 có tối đa hai chữ số sau dấu thập phân'],
    'Kiểu DECIMAL(4,2) biểu diễn được cả 12,50 nhưng quy định điểm thi loại giá trị đó. Một điểm hợp lệ vẫn thuộc miền dù chưa xuất hiện trong bảng.');

  reviseById('ptit250', 24,
    'Trong MySQL, lệnh nào xóa cả định nghĩa bảng KhachHang và dữ liệu trong bảng? Giả sử không có khóa ngoại tham chiếu đến bảng này.',
    ['DELETE FROM KhachHang;', 'DROP TABLE KhachHang;', 'TRUNCATE TABLE KhachHang;', 'DROP VIEW KhachHang;'],
    'DROP TABLE xóa cả bảng. DELETE và TRUNCATE vẫn giữ cấu trúc bảng. DROP VIEW dùng cho khung nhìn.');

  reviseById('ptit250', 131,
    'Phụ thuộc hàm X → Y yêu cầu điều gì với mọi cặp bộ trong một quan hệ hợp lệ?',
    ['Trùng giá trị Y thì phải trùng giá trị X', 'Trùng giá trị X thì phải khác giá trị Y', 'Trùng giá trị X thì phải trùng giá trị Y', 'Mỗi giá trị X chỉ được xuất hiện trong một bộ'],
    'X xác định Y. Hai sinh viên có cùng mã khoa phải có cùng tên khoa nếu MaKhoa → TenKhoa. Mã khoa vẫn có thể lặp, và chiều ngược lại cần được chứng minh riêng.');

  reviseById('ptit250', 193,
    'Bảng phân công lặp lại tên phòng ở từng dòng nhân viên. Khi một phòng đổi tên, chỉ một số dòng được sửa. Đây là hiện tượng gì?',
    ['Bất thường khi thêm', 'Bất thường khi xóa', 'Vi phạm tính nguyên tử của từng ô', 'Bất thường khi cập nhật'],
    'Cùng một mã phòng nay có hai tên khác nhau vì thông tin được lưu lặp. Tách tên phòng sang bảng PHONG và tham chiếu bằng mã phòng giúp chỉ cần sửa một dòng.');

  reviseById('ptit250', 204,
    'Trong MySQL 8.4, có thể khai báo CHECK (price >= 0) khi tạo bảng và bổ sung ràng buộc này cho bảng đã tồn tại bằng cặp lệnh nào, theo thứ tự?',
    ['CREATE TABLE và UPDATE', 'INSERT và ALTER TABLE', 'CREATE TABLE và ALTER TABLE', 'CREATE TABLE và DELETE'],
    'Có thể đặt CHECK ngay trong CREATE TABLE. Với bảng đã có, dùng ALTER TABLE Products ADD CHECK (price >= 0). Các dòng hiện có phải thỏa ràng buộc khi bật kiểm tra.');

  reviseById('hutech356', 12,
    'Cần xem hai cột MaSV và HoTen của mọi sinh viên mà vẫn giữ nguyên cấu trúc bảng SINHVIEN. Thao tác nào phù hợp?',
    ['Xóa các cột còn lại bằng ALTER TABLE', 'Lọc các dòng bằng WHERE', 'Gom các dòng theo HoTen', 'Chỉ liệt kê MaSV và HoTen trong danh sách SELECT'],
    'SELECT MaSV, HoTen FROM SINHVIEN trả về đúng hai cột. WHERE lọc dòng, còn ALTER TABLE thay đổi cấu trúc bảng.');

  reviseById('hutech356', 169,
    'Cho R ở 1NF. Để R đạt 3NF, mỗi phụ thuộc không tầm thường X → A trong F⁺ (A là một thuộc tính) phải thỏa điều kiện nào theo định nghĩa 3NF?',
    ['X luôn là khóa ứng viên', 'X là siêu khóa hoặc A thuộc ít nhất một khóa ứng viên', 'X luôn là khóa chính đã chọn', 'A không thuộc bất kỳ khóa ứng viên nào'],
    '3NF cho phép X không phải siêu khóa nếu A là thuộc tính khóa. BCNF đòi hỏi X là siêu khóa trong mọi phụ thuộc không tầm thường.');

  reviseById('sqlMcq143', 13,
    'Bảng SinhVien có nhiều sinh viên cùng khoa. Truy vấn MySQL nào trả về mỗi giá trị MaKhoa đúng một lần?',
    ['SELECT MaKhoa FROM SinhVien;', 'SELECT ALL MaKhoa FROM SinhVien;', 'SELECT MaKhoa FROM SinhVien ORDER BY MaKhoa;', 'SELECT DISTINCT MaKhoa FROM SinhVien;'],
    'DISTINCT loại các dòng trùng nhau trên toàn bộ danh sách cột được chọn. ORDER BY chỉ sắp xếp. SELECT ALL giữ cả các dòng trùng.');

  reviseById('sqlMcq143', 132,
    'Trong MySQL, lệnh nào tạo cơ sở dữ liệu students nếu chưa có và tránh lỗi do cơ sở dữ liệu đã tồn tại?',
    ['CREATE DATABASE students;', 'CREATE DATABASE IF EXISTS students;', 'IF NOT EXISTS CREATE DATABASE students;', 'CREATE DATABASE IF NOT EXISTS students;'],
    'IF NOT EXISTS đứng sau CREATE DATABASE và trước tên cơ sở dữ liệu. Khi students đã tồn tại, MySQL giữ nguyên cơ sở dữ liệu đó và đưa ra cảnh báo thay vì báo lỗi.');

  reviseById('hutech356', 234,
    'Phụ thuộc hàm nào luôn đúng theo luật phản xạ, không cần giả thiết về dữ liệu?',
    ['SoDienThoai → MaVung', 'SoDienThoai → HoTen', '{STT, MaLop} → MaLop', 'SoGiayTo → HoTen'],
    'Luật phản xạ cho X → Y khi Y là tập con của X. MaLop đã nằm trong {STT, MaLop}. Các phương án còn lại cần thêm quy tắc nghiệp vụ.');

  reviseById('hutech356', 257,
    'Bảng DANGKY(MaSV, MaMon, TenMon) có khóa chính (MaSV, MaMon). Mỗi mã môn xác định một tên môn. Cách nào cho phép lưu một môn mới khi chưa có sinh viên đăng ký mà vẫn giữ đúng ý nghĩa của dữ liệu?',
    ['Tách MONHOC(MaMon, TenMon) và DANGKY(MaSV, MaMon), với DANGKY.MaMon tham chiếu MONHOC', 'Nhập NULL vào MaSV trong khóa chính hiện tại', 'Tạo một sinh viên giả để đăng ký môn mới', 'Thêm UNIQUE cho TenMon và giữ nguyên khóa chính hiện tại'],
    'Khóa chính ghép buộc mỗi lượt đăng ký có cả mã sinh viên và mã môn. Khi tách bảng, có thể thêm môn vào MONHOC độc lập với lượt đăng ký. Cách này loại bỏ bất thường khi thêm.');

  reviseById('hutech356', 249,
    'Cho R(A, B, C, D, E, G) với F = {AB → C, D → EG, C → A, BE → C, BC → D, CG → BD, ACD → B, CE → AG}. Tập nào không phải là khóa ứng viên của R?',
    ['CG', 'CD', 'AG', 'CE'],
    'AG⁺ = {A, G} vì không áp dụng được phụ thuộc nào. CG suy ra B và D, sau đó D cho E và C cho A. CD và CE đều suy ra G nên cũng có đủ C và G. Không thuộc tính đơn nào trong các cặp này xác định được cả R, nên CG, CD và CE đều là khóa ứng viên.');

  reviseById('chuanhoa', 7,
    'Cho R(A, B, C) với F = {AB → C, C → B}. Phương án nào liệt kê đầy đủ các khóa ứng viên?',
    ['AB, AC', 'AB', 'AC', 'AB, BC'],
    'A không xuất hiện ở vế phải nên mọi khóa phải chứa A. Thêm B thì suy ra C, thêm C thì suy ra B. A riêng lẻ không đủ. Vì vậy có đúng hai khóa là AB và AC. Từ B riêng lẻ không thể suy ra C.');

  reviseById('chuanhoa', 6,
    'Cho R(A, B, C, D) với F = {A → B, B → A, C → D}. Phương án nào liệt kê đầy đủ các khóa ứng viên?',
    ['AC, BC', 'AC', 'BC', 'AB, CD'],
    'C bắt buộc có vì không xuất hiện ở vế phải. C chỉ sinh thêm D. Cần ghép C với A hoặc B để suy ra thuộc tính còn lại, nên hai khóa là AC và BC.');

  reviseById('chuanhoa', 32,
    'Cho R(A, B, C, D) ở 1NF với F = {A → B, B → A, C → D}. Dạng chuẩn cao nhất của R là gì?', null,
    'AC và BC là hai khóa ứng viên. D nằm ngoài mọi khóa nhưng phụ thuộc vào C, một phần thực sự của cả hai khóa. Vì vậy R vi phạm 2NF và chỉ đạt 1NF.');

  reviseById('chuanhoa', 13,
    'Cho R(A, B, C, D) ở 1NF với F = {A → B, B → C, A → D}. Dạng chuẩn cao nhất của R là gì?',
    ['3NF', 'BCNF', '1NF', '2NF'],
    'A là khóa duy nhất và chỉ có một thuộc tính nên R đạt 2NF. B → C vi phạm 3NF vì B⁺ = {B, C} không phủ R và C nằm ngoài khóa.');

  reviseById('ptit250', 227,
    'Cho R(A, B, C, D) ở 1NF với F = {A → BCD}. Trong các mức 1NF, 2NF, 3NF và BCNF, R đạt mức cao nhất nào?', null,
    'A xác định toàn bộ R. Tập không chứa A không thể suy ra thêm thuộc tính nào. Vì thế mọi phụ thuộc không tầm thường đều có vế trái là siêu khóa và R đạt BCNF.');

  reviseById('ptit250', 91,
    'Cho Q(N, W, R, B, C) với F = {N → W, W → R, N → B, C → N, B → C}. Tập nào không phải là khóa ứng viên?',
    ['B', 'WR', 'N', 'C'],
    'B, C và N xác định lẫn nhau theo chu trình B → C → N → B. Từ N suy ra W rồi R. Trong khi đó (WR)⁺ = {W, R} nên WR không phải siêu khóa.');

  reviseById('chuanhoa', 37,
    'Cho R(A, B, C, D) với F = {AB → C, C → D}. Tập nào là siêu khóa nhưng không phải khóa ứng viên?',
    ['AC', 'A', 'ABC', 'C'],
    'AB suy ra C rồi D. ABC cũng xác định toàn bộ R nhưng bỏ C vẫn còn siêu khóa AB. Các lựa chọn khác đều thiếu B và không thể sinh B.');

  reviseById('hutech356', 157,
    'Bảng SACH(MaSach, TenSach, MaNXB, TenNXB) có khóa chính MaSach. Mỗi mã nhà xuất bản xác định một tên (MaNXB → TenNXB). Nhiều sách có thể cùng nhà xuất bản. Vì sao nên chuyển TenNXB sang bảng riêng NXB(MaNXB, TenNXB) dù các dòng trong SACH đã khác nhau?',
    ['Để mỗi nhà xuất bản chỉ được liên kết với một cuốn sách.', 'Để loại bỏ những cuốn sách có cùng tên.', 'Để lưu tên nhà xuất bản một lần cho mỗi mã, tránh phải sửa nhiều dòng khi đổi tên.', 'Để tra tên nhà xuất bản từ mã sách mà không cần nối bảng.'],
    'Hai cuốn sách có mã khác nhau vẫn có thể lặp cùng cặp MaNXB và TenNXB. Nếu chỉ sửa tên ở một dòng, cùng một mã sẽ có hai tên. Sau khi tách, chỉ cần sửa một dòng trong NXB. Các sách vẫn giữ mã tham chiếu, nên không mất liên kết và không cần xóa cuốn nào.');

  reviseById('hutech356', 48,
    'Khi chuẩn hóa một lược đồ dựa trên phụ thuộc hàm, mục tiêu nào cần đạt được khi phân rã?',
    ['Giảm dư thừa và bất thường khi thêm, sửa, xóa dữ liệu, đồng thời bảo đảm nối không mất mát.', 'Giảm số bảng mà mọi truy vấn phải truy cập.', 'Loại bỏ mọi giá trị lặp, kể cả các khóa ngoại ở nhiều dòng.', 'Bảo đảm mỗi bảng con chỉ có một khóa ứng viên.'],
    'Phân rã hợp lý giúp lưu mỗi thông tin ở nơi phù hợp và khôi phục đúng quan hệ ban đầu khi nối. Khóa ngoại có thể lặp ở nhiều dòng để biểu diễn liên kết một–nhiều. Số bảng phải nối có thể tăng.');

  reviseById('hutech356', 63,
    'Cho R(A, B, C) với F = {B → C}. Tách R thành R₁(A, B) và R₂(B, C). Vì sao phép tách này nối không mất mát?',
    ['Thuộc tính chung B xác định toàn bộ R₂ vì B → C.', 'Chỉ cần R₁ và R₂ có một thuộc tính chung.', 'B xác định A theo F nên B là khóa của R₁.', 'Mỗi lược đồ con có đúng hai thuộc tính.'],
    'Với phép tách đôi, phần giao phải xác định toàn bộ ít nhất một lược đồ con theo F⁺. Ở đây phần giao là B và B⁺ = {B, C}, đủ để xác định R₂. Mỗi giá trị B chỉ ghép với một giá trị C nên phép nối không sinh bộ giả.');
  // Keep the correct option index stable for saved attempts.
  const reviewedTheory = [
    [34, 'Trong mô hình ER của thư viện, SÁCH là một kiểu thực thể. Ví dụ nào là một thực thể cụ thể thuộc kiểu này?',
      ['Cuốn sách mang mã S017', 'Thuộc tính tên sách', 'Mối kết hợp MƯỢN giữa độc giả và sách', 'Miền giá trị của mã sách'],
      'Một thực thể là một đối tượng có thể phân biệt với các đối tượng khác. Mã S017 định danh một cuốn sách cụ thể.'],
    [14, 'Khi chuyển từ một CSDL tập trung sang CSDL phân tán có sao chép dữ liệu, nhận định nào không đúng?',
      ['Có thể tăng tính sẵn sàng nhờ bản sao.', 'Các chi nhánh có thể quản lý dữ liệu tại chỗ.', 'Việc đồng bộ các bản sao luôn làm hệ thống đơn giản hơn.', 'Một số truy vấn có thể đọc dữ liệu ngay tại chi nhánh.'],
      'Hệ thống phải xử lý các bản cập nhật đồng thời và tình huống mất kết nối. Việc duy trì tính nhất quán giữa các bản sao làm tăng độ phức tạp.'],
    [51, 'Trong biểu thức R ∪ S, hai toán hạng R và S phải thỏa điều kiện nào?',
      ['Chỉ cần có cùng số bộ.', 'Có cùng số thuộc tính và các miền tương ứng tương thích theo vị trí.', 'Phải có cùng khóa chính.', 'Không được chứa bộ nào giống nhau.'],
      'Phép hợp yêu cầu hai quan hệ khả hợp. Có thể đổi tên thuộc tính để thống nhất lược đồ. Số bộ và việc hai quan hệ có bộ chung không quyết định tính khả hợp.'],
    [74, 'Quan hệ R(A, B) có hai bộ (3, 6) và (4, 4). Phép chọn σ_{A < B}(R) giữ lại những bộ nào?',
      ['Cả hai bộ', 'Chỉ (4, 4)', 'Không có bộ nào', 'Chỉ (3, 6)'],
      'Điều kiện 3 < 6 đúng. Điều kiện 4 < 4 sai vì phép so sánh là nhỏ hơn nghiêm ngặt.'],
    [75, 'Cho biểu thức π_{MaSV}(σ_{Diem ≥ 5}(KETQUA)). Nếu giữ nguyên thứ tự phép toán, cây biểu thức có cấu trúc nào khi đọc từ gốc xuống lá?',
      ['Chọn → chiếu → KETQUA', 'KETQUA → chọn → chiếu', 'Chiếu → KETQUA → chọn', 'Chiếu → chọn → KETQUA'],
      'Phép chiếu ở ngoài cùng nên nằm ở gốc. Khi tính từ lá lên, ta lọc các dòng đạt điểm trước rồi lấy mã sinh viên.'],
    [135, 'Cho E = (R − S) ∪ T với R, S, T khả hợp. Hai toán hạng trực tiếp của phép hợp trong E là gì?',
      ['R và S', 'S và T', 'R và (S ∪ T)', '(R − S) và T'],
      'Phép trừ trong ngoặc tạo một quan hệ trung gian. Phép hợp nhận chính kết quả đó và T.'],
    [163, 'R(A, B, C, D) ở 1NF có đúng hai khóa ứng viên A và BC. Biết B → D. Có thể kết luận gì về 2NF?',
      ['R đạt 2NF vì A là khóa đơn.', 'R đạt 2NF vì B là thuộc tính khóa.', 'R vi phạm 2NF vì D phụ thuộc vào một phần của khóa BC.', 'Chỉ kiểm tra được sau khi chọn khóa chính.'],
      'D nằm ngoài cả hai khóa. B là tập con thực sự của BC và xác định D. Chỉ một vi phạm này đã đủ loại 2NF dù A cũng là một khóa.'],
    [201, 'Xét hai biểu thức σ_{A > 5}(σ_{B = 1}(R)) và σ_{B = 1}(σ_{A > 5}(R)). Chúng tương đương vì sao?',
      ['Hai phép chọn luôn trả về toàn bộ R.', 'Mỗi biểu thức chỉ cần thỏa một trong hai điều kiện.', 'Cả hai giữ đúng các bộ đồng thời thỏa A > 5 và B = 1.', 'Đổi thứ tự hai phép chọn làm đổi tên thuộc tính.'],
      'Hai phép chọn liên tiếp tương ứng với phép AND giữa hai điều kiện. Đổi thứ tự lọc không thay đổi tập bộ cuối cùng.'],
    [294, 'Một mô hình dữ liệu mô tả ba thành phần cơ bản nào?',
      ['Tệp, thư mục và thiết bị lưu trữ', 'Người dùng, mật khẩu và quyền truy cập', 'Cấu trúc dữ liệu, phép thao tác và ràng buộc toàn vẹn', 'Bảng, chỉ mục và bộ nhớ đệm'],
      'Ví dụ trong mô hình quan hệ, bảng mô tả cấu trúc, phép chọn thao tác trên quan hệ và khóa ngoại thể hiện một ràng buộc toàn vẹn.'],
    [310, 'Cho tập phụ thuộc hàm F trên R. Bao đóng F⁺ gồm những gì?',
      ['Chỉ các phụ thuộc được viết trong F', 'Chỉ các phụ thuộc không tầm thường', 'Mọi phụ thuộc hàm suy ra được từ F, kể cả phụ thuộc tầm thường', 'Các thuộc tính xuất hiện ở vế phải của F'],
      'F⁺ là tập phụ thuộc hàm. Nếu F chứa A → B và B → C thì F⁺ có cả A → C và A → A. Còn A⁺ là tập thuộc tính do A xác định.'],
    [311, 'Cho F = {AB → C, A → D}. Vì sao C phụ thuộc hàm đầy đủ vào AB?',
      ['Vì A xác định D.', 'Vì AB xác định mọi thuộc tính nên mọi phụ thuộc từ AB đều đầy đủ.', 'Vì C không xuất hiện ở vế trái.', 'Vì AB xác định C nhưng cả A và B riêng lẻ đều không xác định C.'],
      'A⁺ = {A, D} và B⁺ = {B} đều thiếu C. Bỏ A hoặc B khỏi AB đều làm mất khả năng xác định C. Ngược lại, AB → D không đầy đủ vì A → D.'],
    [327, 'Trong đại số quan hệ theo ngữ nghĩa tập hợp, R(A, B) gồm (1, x), (1, y) và (2, y). Kết quả π_{A}(R) có bao nhiêu bộ và bao nhiêu thuộc tính?',
      ['3 bộ, 1 thuộc tính', '2 bộ, 2 thuộc tính', '2 bộ, 1 thuộc tính', '1 bộ, 2 thuộc tính'],
      'Chỉ giữ cột A, ta được các giá trị 1, 1, 2. Phép chiếu theo ngữ nghĩa tập hợp loại giá trị lặp nên còn hai bộ (1) và (2).'],
    [332, 'Trong SQL nhúng (embedded SQL), câu lệnh SQL được đặt ở đâu?',
      ['Trong mã nguồn của ngôn ngữ chủ như C', 'Trong định nghĩa khóa chính', 'Trong tên của bảng', 'Trong tệp chỉ mục của hệ quản trị'],
      'Chương trình chủ chứa câu lệnh SQL, chẳng hạn EXEC SQL SELECT trong mã C. Bộ tiền xử lý chuyển lệnh nhúng thành lời gọi thư viện.'],
    [337, 'Hai kế hoạch thực thi cho cùng một truy vấn luôn cho cùng kết quả. Theo mô hình chi phí, kế hoạch P cần đọc 800 trang, Q cần đọc 300 trang. Nếu chỉ xét số trang đọc, bộ tối ưu nên chọn gì?',
      ['P vì đọc nhiều trang hơn.', 'Q vì đọc ít hơn 500 trang.', 'Cả hai như nhau vì cùng kết quả.', 'Không thể so sánh nếu chưa biết số cột.'],
      'Tiêu chí đã cho là số trang đọc. Q cần 300 thay vì 800 trang. Trong thực tế, bộ tối ưu còn có thể xét CPU, bộ nhớ và chi phí truyền dữ liệu.'],
  ];
  for (const args of reviewedTheory) reviseById('hutech356', ...args);
  reviseById('ptit250', 23,
    'Hai phòng ban lưu địa chỉ của cùng một khách hàng trong hai tệp riêng. Khi khách chuyển nhà, chỉ một tệp được cập nhật. Hệ quả trực tiếp là gì?',
    ['Hai phòng ban có thể tra được hai địa chỉ khác nhau cho cùng một khách hàng.', 'Cả hai tệp tự động mất bản ghi của khách hàng.', 'Khách hàng bắt buộc có hai mã định danh khác nhau.', 'Một phòng ban mất quyền đọc tệp của mình.'],
    'Hai bản sao của cùng một dữ kiện đã không còn nhất quán. Cần cơ chế cập nhật đồng bộ hoặc một nguồn dữ liệu chung.');

  reviseById('ptit250', 114,
    'Một khoa có nhiều sinh viên, mỗi sinh viên thuộc đúng một khoa. Khi ánh xạ hai thực thể mạnh KHOA và SINHVIEN bằng cách đặt khóa ngoại ở phía nhiều, cần bao nhiêu bảng?',
    ['2', '3', '1', '4'],
    'Tạo KHOA và SINHVIEN. Đặt MaKhoa trong SINHVIEN làm khóa ngoại bắt buộc tham chiếu KHOA. Liên kết này không cần bảng riêng.');

  reviseById('ptit250', 115,
    'Mỗi sinh viên có thể học nhiều môn và mỗi môn có nhiều sinh viên. Cần lưu điểm riêng cho từng cặp sinh viên và môn học. Khi ánh xạ mỗi thực thể và liên kết nhiều–nhiều thành các bảng riêng, cần bao nhiêu bảng?',
    ['2', '3', '1', '4'],
    'Hai bảng SINHVIEN và MONHOC lưu thông tin từng thực thể. Bảng thứ ba KETQUA(MaSV, MaMon, Diem) lưu điểm của từng cặp.');

  reviseById('ptit250', 175,
    'Biết R đạt 2NF. Theo thứ bậc các dạng chuẩn, khẳng định nào luôn đúng?',
    ['R đã đạt 1NF.', 'R đã đạt 3NF.', 'R đã đạt BCNF.', 'R chỉ có một khóa ứng viên.'],
    '2NF bao gồm các điều kiện của 1NF. R vẫn có thể có phụ thuộc bắc cầu làm vi phạm 3NF.');

  reviseById('ptit250', 187,
    'R ở 1NF. Mọi thuộc tính không khóa phụ thuộc hàm đầy đủ vào từng khóa ứng viên. Dạng chuẩn cao nhất có thể bảo đảm chỉ từ các giả thiết này là gì?',
    ['1NF', '2NF', '3NF', 'BCNF'],
    'Giả thiết loại trừ phụ thuộc bộ phận nên đủ cho 2NF. Chẳng hạn R(A, B, C) với A → B và B → C thỏa giả thiết nhưng vi phạm 3NF do B → C.');

  reviseById('ptit250', 173,
    'Trong câu lệnh SELECT * FROM SanPham WHERE Gia > (SELECT AVG(Gia) FROM SanPham), phần SELECT nằm trong ngoặc được gọi là gì?',
    ['Truy vấn ngoài', 'Truy vấn con (subquery)', 'Phép nối tự nhiên', 'Mệnh đề sắp xếp'],
    'Truy vấn con tính giá trung bình. Truy vấn ngoài so sánh giá từng sản phẩm với giá trị đó.');

  reviseById('ptit250', 208,
    'Bảng SinhVien có hai cột văn bản ThanhPho và MaVung. Lệnh nào chỉ cập nhật MaVung thành \'08\' cho những dòng có ThanhPho = \'Tp.HCM\'?',
    ["UPDATE SinhVien SET MaVung = '08' WHERE ThanhPho = 'Tp.HCM';", "UPDATE SinhVien SET MaVung = '08';", "UPDATE SinhVien SET ThanhPho = 'Tp.HCM' WHERE MaVung = '08';", "UPDATE SinhVien SET MaVung = '08' WHERE ThanhPho <> 'Tp.HCM';"],
    'SET chỉ định cột và giá trị mới. WHERE giới hạn những dòng cần sửa. Chuỗi 08 giữ được số 0 ở đầu vì MaVung là cột văn bản.');

  reviseById('bangocQA', 29,
    'Khẳng định nào đúng với mọi lược đồ quan hệ đạt BCNF?',
    ['Mọi thuộc tính đều là thuộc tính khóa.', 'Mọi khóa ứng viên đều chỉ có một thuộc tính.', 'Lược đồ cũng đạt 3NF.', 'Lược đồ không thể có nhiều khóa ứng viên.'],
    'BCNF yêu cầu mỗi phụ thuộc không tầm thường có vế trái là siêu khóa. Điều kiện này luôn thỏa tiêu chuẩn của 3NF.');

  reviseById('sqlMcq143', 105,
    'Giả sử cả hai lệnh đều thực hiện thành công trong MySQL. TRUNCATE TABLE T và DELETE FROM T có điểm chung nào?',
    ['Cả hai đều hỗ trợ WHERE để chọn dòng.', 'Cả hai xóa toàn bộ dòng và vẫn giữ bảng T.', 'Cả hai đều xóa định nghĩa bảng T.'],
    'DELETE ở đây không có WHERE nên xóa toàn bộ dòng. TRUNCATE cũng làm rỗng bảng. Muốn xóa cả định nghĩa bảng thì dùng DROP TABLE.');

  const cleanText = text => text.replaceAll('cuả', 'của').replaceAll('chưá', 'chứa').replaceAll('lựơc', 'lược');
  for (const q of CSDL_DATA.ptit250) {
    q.question = cleanText(q.question);
    q.options = q.options.map(cleanText);
  }
  for (const id of [238, 243, 246, 248]) {
    const q = CSDL_DATA.ptit250.find(item => item.id === id);
    q.question = q.question.replace(/-\s*>/g, ' → ').replace('T={', 'F={')
      .replace('Xác định dạng chuẩn cao nhất của lược đồ quan hệ R.', 'Giả sử R ở 1NF. Dạng chuẩn cao nhất của R là gì?');
  }
  CSDL_DATA.onthiSets.anhxa.find(q => q.id === 58).question = 'Chọn lược đồ quan hệ phù hợp với sơ đồ ER bên dưới.';
})();
