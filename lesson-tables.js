window.lessonTable=(key)=>{
 const table=(header,...rows)=>'<div class="vtScroll"><table><thead><tr>'+header.split('|').map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.split('|').map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const box=(title,lead,body,end)=>'<section class="vTheory" id="visual-'+key.replace("/","-")+'"><h4>'+title+'</h4><p>'+lead+'</p>'+body+'<div class="vtEnd">'+end+'</div></section>';
 const route=(...steps)=>'<div class="vtPath">'+steps.map(s=>'<strong>'+s+'</strong>').join('<span>↓</span>')+'</div>';
 const schema=(label,cols)=>'<div class="vtRel"><b>'+label+'</b><div>'+cols.split('|').map(s=>'<span class="'+(s.startsWith('*')?'pk ':'')+(s.includes('~')?'fk':'')+'">'+s.replace(/[*~]/g,'')+'</span>').join('')+'</div></div>';
 switch(key){
 case 'book/323':return box('Từ thực thể đến bảng quan hệ','Các thuộc tính gạch chân tạo thành khóa chính. Mũi tên ↗ chỉ khóa ngoại. Khi nhiều cột cùng gạch chân, chúng hợp thành một khóa.',
 '<h5>1 · Thực thể mạnh</h5>'+
 schema('NHÂN VIÊN','Họ|Tên đệm|Tên|*Mã nhân viên|Ngày sinh|Địa chỉ|Giới tính|Lương')+
 schema('PHÒNG BAN','Tên phòng|*Mã phòng')+
 schema('DỰ ÁN','Tên dự án|*Mã dự án|Địa điểm')+
 '<h5>2 · Thực thể yếu</h5>'+schema('THÂN NHÂN','*~Mã nhân viên|*Tên thân nhân|Giới tính|Ngày sinh|Quan hệ')+
 '<p>Hai nhân viên có thể đều có con tên An. Cần ghép mã nhân viên với tên thân nhân để phân biệt hai người.</p>'+
 '<h5>3 · Liên kết nhiều – nhiều</h5>'+schema('PHÂN CÔNG','*~Mã nhân viên|*Mã dự án|Số giờ')+
 table('Mã nhân viên|Mã dự án|Số giờ','NV01|DA01|12','NV01|DA02|8','NV02|DA01|15')+
 '<p>NV01 làm hai dự án. DA01 có hai nhân viên. Số giờ thuộc từng cặp nhân viên và dự án.</p>'+
 '<h5>4 · Thuộc tính đa trị</h5>'+schema('ĐỊA ĐIỂM PHÒNG BAN','*~Mã phòng|*Địa điểm')+
 table('Mã phòng|Địa điểm','P05|Hà Nội','P05|Đà Nẵng'),
 'Khi phòng P05 mở thêm văn phòng, thêm một dòng vào bảng địa điểm. Không cần thêm cột vào PHÒNG BAN.');
 case 'book/67':return box('Ba mức lược đồ','Hai người dùng cùng truy cập một cơ sở dữ liệu nhưng cần thấy những phần khác nhau.',
 table('Mức ngoài|Dữ liệu nhìn thấy','Sinh viên|Môn học và điểm của mình','Giảng viên|Danh sách lớp và điểm từng sinh viên')+
 route('Mức khái niệm · Sinh viên, lớp học phần, đăng ký','Mức trong · Tệp, trang dữ liệu, chỉ mục','Các bản ghi trên đĩa'),
 'Thêm chỉ mục cho mã sinh viên chỉ thay đổi cách truy xuất vật lý. Hai khung nhìn vẫn dùng cùng tên cột.');
 case 'book/520':return box('Đạt 3NF nhưng chưa đạt BCNF','Giả sử mỗi cặp sinh viên và môn học xác định một giảng viên. Mỗi giảng viên chỉ dạy một môn.',
 table('Sinh viên|Môn học|Giảng viên','An|Cơ sở dữ liệu|Hà','Bình|Cơ sở dữ liệu|Hà','An|Mạng máy tính|Lan')+
 table('Phụ thuộc hàm|Vế trái là siêu khóa?|Kết luận','Sinh viên, Môn học → Giảng viên|Có|Đạt BCNF','Giảng viên → Môn học|Không|Đạt 3NF vì Môn học thuộc một khóa dự bị')+
 schema('GIẢNG DẠY','*Giảng viên|Môn học')+schema('ĐĂNG KÝ','*Sinh viên|*~Giảng viên'),
 'Hai khóa dự bị là {Sinh viên, Môn học} và {Sinh viên, Giảng viên}. Tách theo Giảng viên → Môn học cho phép nối không mất mát, nhưng phải kiểm tra liên bảng để đảm bảo mỗi sinh viên chỉ có một giảng viên cho một môn.');
 case 'book/516':return box('Chuẩn hóa hồ sơ thửa đất','Giả sử mã thửa là duy nhất toàn hệ thống, còn số lô chỉ duy nhất trong từng huyện. Giá được xác định theo diện tích.',
 table('Phụ thuộc|Ý nghĩa','Mã thửa → Huyện, Số lô, Diện tích, Giá, Thuế suất|Khóa dự bị thứ nhất','Huyện, Số lô → Mã thửa|Khóa dự bị thứ hai','Huyện → Thuế suất|Phụ thuộc bộ phận','Diện tích → Giá|Phụ thuộc bắc cầu từ Mã thửa')+
 '<h5>Tách để đạt 2NF</h5>'+schema('THUẾ','*Huyện|Thuế suất')+schema('THỬA ĐẤT','*Mã thửa|~Huyện|Số lô|Diện tích|Giá')+
 '<h5>Tách tiếp để đạt 3NF</h5>'+schema('BẢNG GIÁ','*Diện tích|Giá')+schema('THỬA ĐẤT','*Mã thửa|~Huyện|Số lô|~Diện tích'),
 'Giữ ràng buộc duy nhất trên cặp Huyện và Số lô. Bảng THUẾ vẫn được giữ sau bước thứ hai.');
 case 'book/549':return box('Kiểm tra phép tách bằng thuật toán Chase','Xét R(A,B,C), tách thành AB và BC với B → C. Ký hiệu a thuộc cột có mặt trong lược đồ con, mỗi vị trí thiếu nhận một b riêng.',
 table('Trước khi áp dụng|A|B|C','AB|a₁|a₂|b₁₃','BC|b₂₁|a₂|a₃')+
 route('Hai dòng có cùng B = a₂','Áp dụng B → C, thay b₁₃ bằng a₃')+
 table('Sau khi đồng nhất|A|B|C','AB|a₁|a₂|a₃','BC|b₂₁|a₂|a₃'),
 'Dòng AB đã có đủ ký hiệu a của mọi cột nên phép tách không mất mát. Chỉ cần một dòng như vậy.');

 case 'book/728':return box('Đọc cây truy vấn từ dưới lên','Tìm tên sinh viên lớp A đã đạt môn CSDL. Mỗi mã sinh viên chỉ có một dòng điểm cho môn đó trong ví dụ này.',
 route('Kết quả · Chiếu cột Họ tên','Nối hai nhánh theo Mã sinh viên')+
 table('Nhánh trái · Sinh viên|Nhánh phải · Kết quả','Chọn Lớp = A|Chọn Môn = CSDL và Điểm ≥ 5','Giữ Mã sinh viên, Họ tên|Giữ Mã sinh viên','SV01 · An, SV02 · Bình|SV02, SV03'),
 'Đọc từ hai nhánh lên trên. Chỉ SV02 khớp nên kết quả là Bình. Đẩy phép chọn xuống làm giảm số dòng, đẩy phép chiếu xuống làm giảm số cột. Phải giữ cột nối đến khi nối xong.');
 case 'book/285':return box('Nối tự nhiên theo mã phòng','DỰ ÁN và PHÒNG BAN chỉ có một cột cùng tên là Mã phòng.',
 table('Mã dự án|Tên dự án|Mã phòng','DA1|Thư viện|P5','DA2|Tuyển sinh|P5','DA3|Học phí|P1')+
 table('Mã phòng|Tên phòng','P1|Tài chính','P5|Phát triển','P7|Nhân sự')+
 '<h5>DỰ ÁN ⋈ PHÒNG BAN</h5>'+table('Mã dự án|Tên dự án|Mã phòng|Tên phòng','DA1|Thư viện|P5|Phát triển','DA2|Tuyển sinh|P5|Phát triển','DA3|Học phí|P1|Tài chính'),
 'P5 khớp hai lần, P7 không có dự án nên không xuất hiện. Phép nối tự nhiên chỉ giữ một cột Mã phòng. Nếu có nhiều cột trùng tên, tất cả đều tham gia điều kiện nối.');
 case 'book/661':return box('Xóa khóa trong cây B+','Ví dụ mỗi lá không phải gốc chứa từ 2 đến 3 khóa. Khóa phân cách bằng khóa nhỏ nhất của nhánh bên phải.',
 table('Thao tác|Nút gốc|Chuỗi lá','Ban đầu|7|[2, 4] → [7, 9, 12]','Xóa 4|7|[2] → [7, 9, 12]','Mượn 7 từ lá phải|9|[2, 7] → [9, 12]','Xóa 2|9|[7] → [9, 12]','Gộp hai lá|Gốc mới là lá|[7, 9, 12]'),
 'Lần đầu lá phải có thể cho mượn. Lần sau nếu cho mượn, nó cũng thiếu khóa nên phải gộp. Khi gốc chỉ còn một con, chiều cao cây giảm một mức.');
 case 'book/800':return box('Từ lịch thao tác đến đồ thị ưu tiên','Chỉ tạo cạnh giữa hai giao dịch khác nhau khi cùng truy cập một mục và ít nhất một thao tác là ghi.',
 table('Thứ tự|Giao dịch T₁|Giao dịch T₂|Cạnh mới','1|Đọc X|—|—','2|—|Ghi X|T₁ → T₂','3|—|Đọc Y|—','4|Ghi Y|—|T₂ → T₁')+
 route('T₁ → T₂ → T₁','Có chu trình'),
 'Lịch này không khả tuần tự theo xung đột. Nếu bỏ thao tác thứ 4, cạnh T₂ → T₁ mất đi và có thể sắp T₁ trước T₂.');
 case 'book/1138':return box('Phân tích doanh thu theo nhiều chiều','Chọn một sản phẩm và xem doanh thu theo khu vực, thời gian. Đơn vị tính là triệu đồng.',
 table('Khu vực|Quý I|Quý II|Quý III|Quý IV|Cả năm','Miền Bắc|12|18|15|25|70','Miền Nam|20|22|18|30|90','Toàn quốc|32|40|33|55|160')+
 table('Thao tác|Kết quả minh họa','Cắt lát|Chỉ giữ quý I, còn 12 và 20','Tổng hợp|Cộng bốn quý của miền Bắc được 70','Đi sâu|Tách quý I miền Bắc thành ba tháng 3, 4, 5 nếu có dữ liệu tháng','Xoay trục|Đưa quý lên hàng và khu vực lên cột'),
 'Doanh thu cộng được theo thời gian. Với số dư cuối kỳ, lấy số dư tại thời điểm kết thúc thay vì cộng các tháng.');
 case '25/41':return box('Lược đồ và thể hiện','Cấu trúc SINH_VIEN(Mã SV, Họ tên) giữ nguyên qua ba thời điểm.',table('Thời điểm|Thao tác|Các dòng hiện có','T₀|Ban đầu|01 · An','T₁|Thêm Bình|01 · An, 02 · Bình','T₂|Xóa An|02 · Bình'),'Tập các dòng tại một thời điểm là thể hiện. Thêm cột ngày sinh mới là thay đổi lược đồ.');
 case '26/83':return box('Một liên kết có ba vai trò','Một nhà cung cấp giao một vật tư cho một dự án.',table('Nhà cung cấp|Vật tư|Dự án|Đơn giá','N1|Thép|A|18.000','N1|Thép|B|19.000','N2|Thép|A|17.500'),'Chỉ biết N1 bán thép chưa đủ để suy ra đơn giá. Phải biết cả dự án nhận hàng.');
 case '27/36':return box('Ánh xạ liên kết ba ngôi','Giả sử mỗi bộ ba xác định duy nhất một đơn giá.',schema('CUNG ỨNG','*~Mã nhà cung cấp|*~Mã vật tư|*~Mã dự án|Đơn giá'),'Ba cột đầu cùng tạo khóa chính. Nếu mỗi bộ ba có nhiều lần giao thì cần phân biệt từng lần giao.');
 case '30/45':return box('Phép chia quan hệ','Tìm sinh viên đã đạt cả CSDL và Mạng.',table('Sinh viên|CSDL|Mạng|Kết quả','An|Đạt|Đạt|Chọn','Bình|Đạt|Chưa đạt|Loại','Chi|Chưa đạt|Đạt|Loại'),'Học thêm môn khác không làm An bị loại. Điều kiện là không thiếu bất kỳ môn bắt buộc nào.');
 case '21/7':return box('Trigger xử lý nhiều dòng','Một lệnh thêm ba dòng chi tiết. Trong SQL Server, cả ba cùng nằm trong bảng inserted.',table('Mã hàng|Số lượng','A|2','A|3','B|1')+table('Mã hàng|Tồn cũ|Tổng xuất|Tồn mới','A|12|5|7','B|6|1|5'),'Gom theo mã hàng trước khi cập nhật. Trong MySQL, trigger FOR EACH ROW xử lý riêng từng dòng qua NEW và OLD.');
 case '23/6':return box('Mất cập nhật','Số dư ban đầu là 100. T₁ cộng 20, T₂ trừ 10.',table('Bước|T₁|T₂|Số dư lưu','1|Đọc 100|—|100','2|—|Đọc 100|100','3|Ghi 120|—|120','4|—|Ghi 90|90'),'Nếu thực hiện tuần tự, kết quả phải là 110. T₂ tính từ giá trị cũ nên đã ghi đè phần tăng của T₁.');
 default:return '';
 }
};
