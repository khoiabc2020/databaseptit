window.quizTopics = `p1,37,207 s48,56,71
BETWEEN a AND b lấy cả hai đầu mút. Thay lần lượt a, b và một giá trị ngoài khoảng vào điều kiện. Viết tương đương bằng x >= a AND x <= b.
p2,71
Lọc đúng tập cần so sánh trước khi tìm MAX. So sánh từng giá trị với kết quả MAX để giữ cả các dòng đồng hạng. Nếu điểm cao nhất là 9 và hai người cùng đạt 9 thì cả hai phải xuất hiện.
p3 s59
AVG tính tổng các giá trị khác NULL chia cho số giá trị đó. Muốn so từng dòng với trung bình toàn bảng, dùng WHERE gia > (SELECT AVG(gia) FROM T). Với 2, 4, 9 thì chỉ 9 vượt 5.
p4,96,118,114,115,120,121,122,203 h126,133,138,223
Đếm từng tập thực thể trước. Với 1:N, đặt khóa của bên 1 vào bên N. Với N:M, tạo bảng nối mang khóa hai phía. Thuộc tính đa trị cần bảng riêng, thuộc tính đơn chỉ thêm cột. Kiểm tra mỗi bảng có khóa nhận diện được một hàng.
p5,119,220 h3,34,134,139,286
Thực thể là đối tượng cần quản lý, thuộc tính mô tả một đặc điểm của đối tượng. Ví dụ SINH_VIEN là tập thực thể, HoTen là cột, còn “An” là giá trị tại một dòng.
p6,157 h4,21,59,90,202,203,204,205,206,207,208,209,210,217,282,288,342,343,344,345
Xác thực trả lời ai đang đăng nhập. Phân quyền quyết định người đó được làm gì trên đối tượng nào. Ví dụ DBA cấp SELECT trên bảng điểm cho giáo viên nhưng không cấp DELETE, nên giáo viên đọc được mà không xóa được.
p16 h212,284,350
REVOKE thu hồi quyền đã cấp. Ví dụ REVOKE SELECT ON T FROM u thu quyền đọc T của u. Nếu chỉ thu quyền cấp lại, dùng REVOKE GRANT OPTION FOR theo hệ quản trị hỗ trợ. Dữ liệu bảng vẫn còn.
h60,211,283,348,349
GRANT đi theo thứ tự quyền, ON đối tượng, TO người nhận. GRANT SELECT ON T TO u chỉ cấp quyền đọc. REFERENCES cho phép khai báo tham chiếu, ALL cấp tập quyền áp dụng được trên đối tượng đó.
p17,46,47,66,35,36,145 s7,8,9,10,11,12,33,34,35,36,37,38,61,62,63,70,73,76,89,91,92,94,109 b14,17,18
Đọc FROM để xác định nguồn, WHERE để giữ những dòng có điều kiện đúng, rồi SELECT để xác định cột trả về. Dấu * lấy mọi cột. AND yêu cầu đồng thời, OR chỉ cần một điều kiện đúng. Khi có cả hai, AND được xét trước OR nếu thiếu ngoặc.
p18,102 s13,21,39,86 b13
SELECT thông thường giữ cả dòng lặp. DISTINCT so sánh toàn bộ các cột đã chọn trước khi loại trùng. Ví dụ chiếu mã hàng từ ba dòng P1, P1, P2 sẽ còn hai mã khi thêm DISTINCT.
p19,52
IN kiểm tra một giá trị có nằm trong danh sách hay tập kết quả con. x IN (10,11,42) tương đương ba phép so sánh bằng nối bằng OR. Nếu điều kiện nằm trên các dòng đơn hàng khác nhau, lấy tập mã khách thỏa ít nhất một nhánh.
p20,32,48
MIN bỏ qua NULL và trả về giá trị nhỏ nhất của biểu thức. Với chuỗi, thứ tự do quy tắc đối chiếu ký tự quyết định. MIN không tự lấy các cột khác của dòng chứa giá trị nhỏ nhất.
p21,22,26,123
Một khối SELECT có tối đa một WHERE. Khi truy vấn cột của bảng, đặt FROM tên_bảng trước WHERE và nối các điều kiện bằng AND hoặc OR. Dấu phẩy tách cột trong SELECT, không nối hai điều kiện lọc.
p23,182,183,195 h8,12,15,18,29,46,83,107,214,215,281
Nếu từng ứng dụng giữ tệp riêng thì một địa chỉ có thể phải sửa ở nhiều nơi. Quản lý tập trung giúp chia sẻ, kiểm soát truy cập và hạn chế sai lệch. Đổi lại cần tài nguyên lưu trữ, phần mềm, nhân lực quản trị và sao lưu.
p24,127 s103 b8
DROP TABLE xóa định nghĩa bảng cùng dữ liệu nếu thao tác được phép. DELETE chỉ xóa dòng. TRUNCATE làm rỗng bảng nhưng giữ cấu trúc để tiếp tục chèn.
p25,136,177,197,212 h66,119,120,132,300
Lược đồ mô tả cấu trúc, miền giá trị và các ràng buộc. Ví dụ R(MaSV, Ten) mô tả hai thuộc tính. Thêm một sinh viên làm đổi thể hiện hiện tại nhưng không đổi lược đồ. Trong mô hình phẳng, không lồng bảng vào một ô.
p27,54,56,85,87,93,95,112,113,131,232,234,244,245,247 h35,141,143,144,145,146,147,236,237,238,309,310,313 b21
Kiểm tra X → Y bằng cách bắt đầu với X, sau đó chỉ thêm vế phải khi đã có đủ vế trái. Dừng khi tập không tăng. Y phải nằm trọn trong kết quả. Chẳng hạn HI → D và D → P cho HI → P, nhưng riêng H chưa đủ để lấy D.
p28,134,143 s14,15,40,41,65,81,93,104 b11
ORDER BY chỉ định thứ tự. ASC tăng dần và là mặc định, DESC giảm dần. Muốn lấy dòng có lương cao nhất, sắp lương DESC rồi lấy dòng đầu bằng TOP 1 trong SQL Server hoặc LIMIT 1 trong MySQL. Cách này có thể bỏ người đồng hạng.
p29
YEAR(NgayVaoLam) = 2005 kiểm tra phần năm. Cũng có thể dùng khoảng từ 2005-01-01 đến trước 2006-01-01 để bao gồm cả giờ cuối ngày 31/12 và thuận lợi cho chỉ mục trên ngày.
p30,206 s51,107,108
Trong LIKE, % khớp chuỗi dài bất kỳ kể cả rỗng, còn _ khớp đúng một ký tự. LIKE 'S%' giữ Sơn và Sa, nhưng loại An. Đặt % trước S sẽ thay đổi vị trí cần khớp.
p31,58,99,109 s25,47,128
Ghép các dòng bằng thuộc tính liên quan, ví dụ ON nv.MaPB = pb.MaPB. INNER JOIN chỉ giữ cặp khớp. Với phép nối trong, đặt điều kiện tương đương ở WHERE sau danh sách bảng cũng được. Thiếu điều kiện sẽ tạo mọi cặp.
p33,104,133 s132,141 b9
ALTER TABLE sửa cấu trúc bảng đã có. ADD PRIMARY KEY (MaDH, MaSP) buộc cả cặp duy nhất nhưng từng mã vẫn được lặp. ADD FOREIGN KEY cần chỉ rõ cột tại bảng con và REFERENCES tới khóa được tham chiếu.
p34 s20,22,46,50,78,110 b20 h79,80
COUNT(*) đếm số dòng sau khi lọc. COUNT(cột) bỏ dòng có cột đó NULL, COUNT(DISTINCT cột) còn loại trùng. Với 5, 5, NULL, ba kết quả lần lượt là 3, 2 và 1.
p38,53,59,62,76,173 s113
EXISTS đúng ngay khi truy vấn con trả về ít nhất một dòng. NOT EXISTS đảo kết quả này. Kiểm tra điều kiện nối với dòng ngoài vì nếu thiếu, mọi dòng ngoài nhận cùng một kết quả kiểm tra. NOT IN còn cần chú ý NULL trong tập con.
p39,57,61,63,67,68,69,70,73,74,139,140 s66,79,106,111 h55,189,192,275,276,333
WHERE lọc từng dòng trước khi GROUP BY gom nhóm. HAVING kiểm tra từng nhóm sau khi tính tổng hợp. Ví dụ GROUP BY MaSV HAVING COUNT(DISTINCT MaMH) >= 3 giữ sinh viên học ít nhất ba môn khác nhau. Cột ngoài hàm tổng hợp phải có giá trị xác định trong nhóm.
p40,72,77,78,80,81,82,83,84,97,98,108,124,137,156,160,161,162,163,164,174,175,176,178,179,180,187,226,227,229,230,235,236,237,238,239,243,246,248 h50,67,163,164,166,171,259,260,261,262,263,264,319,321,351,352,353,354 s84 b26
Tìm tất cả khóa ứng viên và đánh dấu thuộc tính thuộc ít nhất một khóa. 1NF yêu cầu giá trị nguyên tử. 2NF loại phụ thuộc của thuộc tính ngoài khóa vào một phần khóa. Với mỗi X → A không tầm thường, 3NF yêu cầu X là siêu khóa hoặc A thuộc một khóa. BCNF luôn yêu cầu X là siêu khóa.
p41,42,43,89,90,94,224,240,242 h250 b27
Khởi tạo bao đóng bằng chính tập đã cho. Quét F nhiều lượt vì một thuộc tính mới có thể kích hoạt quy tắc đã đi qua. Ví dụ với B → C, A → B thì lượt đầu từ A thêm B, lượt sau mới thêm C. Không suy ngược từ phải sang trái.
p44,55,91,92,129,172,188,189,215,225,228,241,249 h5,140,241,247,248,249,266,311,315,356
Khóa ứng viên phải suy ra toàn bộ lược đồ và mất tính đó khi bỏ bất kỳ thuộc tính nào. Thuộc tính không xuất hiện ở vế phải bắt buộc có trong mọi khóa. Mỗi tập chứa khóa đều là siêu khóa, nên nếu còn hai thuộc tính tùy chọn thì có 2² = 4 tập chứa khóa đã cho.
p45
Không có ORDER BY thì SQL không đảm bảo thứ tự. Đọc qua chỉ mục và quét toàn bảng có thể cho cùng các dòng theo hai thứ tự khác nhau. Muốn cố định thứ tự, viết ORDER BY MaNV.
p49,75,107,116,117,213,250 h54,188
SUM cộng các giá trị khác NULL, AVG tính trung bình, COUNT đếm, MIN và MAX tìm biên. GROUP BY MaHang tạo một kết quả cho mỗi mặt hàng. Tên hàm chuẩn là AVG và SUM, không phải AVERAGE hay TOTAL.
p51,106,185,208,219 s3,18,29,44,142 b15
UPDATE T SET gia = gia * 1.1 WHERE ... thay giá trị hiện có và tăng giá 10% trên dòng được chọn. SET chỉ rõ cột cần sửa, WHERE giới hạn dòng. Bỏ WHERE sẽ tác động mọi dòng.
p60,169 s26,49,124
NULL chỉ giá trị chưa biết hoặc không có. Số 0 và chuỗi rỗng vẫn là giá trị xác định trong MySQL. Dùng IS NULL để tìm giá trị thiếu vì so sánh = NULL trả về UNKNOWN. NOT NULL cấm để thiếu.
p65,101,190 h233,313
Muốn bác bỏ X → Y, tìm hai dòng trùng toàn bộ X nhưng khác ít nhất một giá trị Y. Nếu X khác nhau, hai dòng ấy không chứng minh được vi phạm. Nếu X xác định mọi cột còn lại thì hai bộ khác nhau không thể trùng X.
p79,86,88,231,233 h243,244,245,246
Tách vế phải thành từng thuộc tính. Để kiểm tra X → A dư thừa, tạm bỏ chính phụ thuộc đó rồi tính X⁺. Nếu vẫn sinh được A thì bỏ được. Muốn rút vế trái, thử bỏ từng thuộc tính của X và kiểm tra lại khả năng suy ra A.
p100,199,200,223 h180,181,278,331
Phép chiếu π giữ các cột được nêu và loại bộ trùng theo ngữ nghĩa tập hợp. Ví dụ π_Lớp trên hai sinh viên cùng lớp chỉ cho một dòng lớp. Trong SQL dùng SELECT DISTINCT để có cùng hiệu ứng.
p103,198,214,216 s77 h268,269,270,330
Hai toán hạng cần cùng số cột và miền tương thích theo vị trí. Với R = {1,2}, S = {2,3}, hợp cho {1,2,3}, giao chỉ còn {2}, hiệu R − S còn {1}. UNION loại trùng, UNION ALL giữ lần lặp.
p105 s52,57,99,100,138 h19,267 b10
CREATE DATABASE tạo cơ sở dữ liệu. CREATE TABLE T (id INT PRIMARY KEY, ten VARCHAR(50)) tạo bảng với tên cột, kiểu và ràng buộc. Phải khai báo cấu trúc trước khi INSERT dữ liệu.
p110,125,202,210 h32,125,127,130,135,137,152,174,175,176,226,296,308,327
Quan hệ là tập các bộ. Mỗi dòng là một bộ và mỗi cột ứng với một thuộc tính. Bảng 20 dòng, 3 cột có lực lượng 20 và bậc 3. Hoán vị dòng không tạo quan hệ mới. Trong cách lưu tệp, bộ tương ứng bản ghi, thuộc tính tương ứng trường.
p111,201 h183,187,273
Tích Descartes ghép mỗi dòng bên trái với mọi dòng bên phải. Có m và n dòng thì thu được m × n cặp. Tự ghép bảng n dòng không kèm điều kiện cho n² dòng, lớn hơn n khi n > 1.
p126,166 s64,129 h293
Khóa ngoại liên kết cột ở bảng con với khóa được tham chiếu. Nếu giá trị khác NULL thì phải tìm được dòng cha tương ứng. ON UPDATE quy định cách xử lý khi khóa cha đổi, chẳng hạn CASCADE cập nhật cả phía con.
p128,167,168,184,205 h1,7,10,36,74,150,234,291 s98,101,139
Khóa chính là khóa ứng viên được chọn để nhận diện dòng. Nó duy nhất và không nhận NULL. Một bảng chỉ có một PRIMARY KEY nhưng khóa ấy có thể gồm nhiều cột. Các khóa ứng viên còn lại có thể được khai báo UNIQUE NOT NULL.
p130 s4,19,24,30,45,55,74,97 b19
DELETE FROM T WHERE id = 5 chỉ xóa dòng thỏa điều kiện. Bỏ WHERE xóa mọi dòng nhưng giữ bảng. TRUNCATE TABLE T cũng làm rỗng bảng, song không cho chọn dòng bằng WHERE.
p132,138,142,144,218 s2,6,28,32,54,60 h53,56,186,190,191
Danh sách ngay sau SELECT quyết định cột hoặc biểu thức hiển thị. FROM chỉ nguồn. SELECT Ten FROM SV trả về một cột, SELECT * FROM SV lấy mọi cột. Biểu thức hằng như SELECT 'Success' không cần đọc bảng trong MySQL.
p141 s5,16,17,31,42,43,53,75,88,140 b12
INSERT INTO T (id, ten) VALUES (1, 'An') thêm một hàng. Ghép cột và giá trị theo vị trí, kiểm tra số lượng cùng kiểu. Khi bỏ danh sách cột, cần tuân thủ thứ tự cột theo quy tắc của hệ quản trị.
p146,147,171,192 h23,40,96,105,119,120,290
Mô hình E-R diễn tả thực thể, thuộc tính và liên kết ở mức khái niệm. Mô hình quan hệ biểu diễn bằng bảng. Mô hình phân cấp tổ chức thành cây, mô hình mạng cho phép bản ghi có nhiều đường liên kết.
p148,149,150,151,152,153,154,155,181 h24,26,27,98,112,114,115
Xét hai chiều độc lập. Nếu mỗi phía tối đa một thì là 1:1. Nếu chỉ một phía cho phép nhiều thì là 1:N. Nếu cả hai đều cho phép nhiều thì là N:M. Liên kết đệ quy có cùng tập thực thể đóng các vai trò khác nhau, ví dụ nhân viên quản lý nhân viên.
p165 h11,25,47,61,97,99,110,121,122,216,252,289,347
Ràng buộc toàn vẹn giới hạn những trạng thái hợp lệ. Ví dụ điểm phải thuộc [0,10], mã sinh viên không được trùng và mã lớp phải tồn tại. Một thao tác thêm, sửa hoặc xóa vi phạm điều kiện phải bị từ chối hoặc xử lý theo quy tắc đã định.
p170,196 h6,9,16,44,81,82,84,85,100,213,285 b1,4
CSDL là tập dữ liệu liên quan được tổ chức để khai thác. Hệ quản trị là phần mềm tạo cấu trúc, cập nhật, truy vấn và kiểm soát truy cập. Ví dụ bảng sinh viên là dữ liệu, còn MySQL là phần mềm quản lý bảng.
p186,191 h103,156,161,251,254,256,258,265,316,324,355 b22,23
Tách R thành R₁, R₂ không mất thông tin khi nối tự nhiên các hình chiếu thu lại đúng R, không sinh bộ giả. Với phụ thuộc hàm, tính bao đóng phần giao. Nó phải chứa trọn R₁ hoặc R₂. Bảo toàn phụ thuộc là điều kiện riêng.
p193,194,211 h41,42,49,63,64,86,87,88,129,157,159,160,172,173,231,305,318,325
Nếu tên khoa lặp ở mọi hàng sinh viên, đổi tên khoa phải sửa nhiều hàng và xóa sinh viên cuối có thể làm mất thông tin khoa. Tách KHOA(MaKhoa, TenKhoa) và SINH_VIEN(MaSV, MaKhoa) giúp mỗi sự kiện được lưu một nơi.
p217 s67,96,133
AS gán bí danh trong truy vấn. SELECT HoTen AS Ten FROM SV chỉ đổi tiêu đề cột kết quả. Tên cột lưu trong bảng vẫn là HoTen.
p221
DECIMAL(p,s) có p chữ số tổng cộng, trong đó s chữ số sau dấu thập phân. DECIMAL(7,4) dành 3 chữ số cho phần nguyên và 4 cho phần lẻ, ví dụ 123.4567. Dấu và dấu chấm không tính vào p.
p222
Tên bảng phải phân biệt trong cùng không gian tên. Trong MySQL, hai cơ sở dữ liệu khác nhau có thể cùng có bảng SV. Viết db1.SV và db2.SV để chỉ rõ đối tượng. Trong SQL Server còn cần xét schema.
p50
Tách hai mức tính toán. AVG trong từng nhóm sinh viên cho một điểm trung bình mỗi người. Điều kiện sau HAVING so sánh số đó với ngưỡng của truy vấn con. So từng điểm riêng lẻ trong WHERE sẽ cho kết quả khác.
p64
Giả sử C có một dòng (An,1) và A có (1,7), (1,9). P nối được hai cặp nên xuất An hai lần. T chỉ kiểm tra 1 có trong tập W hay không nên xuất An một lần. Mọi dòng thỏa IN đều có ít nhất một cặp nối.
p135 h17,229,230
Bắt đầu bằng yêu cầu nghiệp vụ. Xác định đối tượng cần lưu, đặc điểm và số lượng tham gia từng liên kết rồi vẽ E-R. Sau đó mới chuyển thành bảng, chọn khóa và kiểm tra ràng buộc.
p204
CHECK (diem BETWEEN 0 AND 10) có thể khai báo khi CREATE TABLE hoặc bổ sung bằng ALTER TABLE ... ADD CONSTRAINT. Muốn cấm cả giá trị thiếu cần khai báo thêm NOT NULL.
p209 h242
Dữ liệu là các giá trị ghi nhận ban đầu. Chẳng hạn 7, 8, 9 là ba điểm. Khi xử lý và đặt trong ngữ cảnh, “điểm trung bình lớp là 8” trở thành thông tin dùng để ra quyết định.
h2,13,14,116,224
Kiến trúc khách–chủ phân công máy khách gửi yêu cầu và máy chủ xử lý truy vấn. Tập trung hay phân tán lại nói về việc dữ liệu đặt tại một hay nhiều nút. Nhiều máy khách không tự động biến một CSDL tập trung thành phân tán.
h20 s1,58 b6
SQL viết đầy đủ là Structured Query Language, ngôn ngữ truy vấn có cấu trúc. RDBMS là Relational Database Management System, hệ quản trị cơ sở dữ liệu quan hệ. Một bên là ngôn ngữ, bên kia là phần mềm thực thi.
h22,43,69,91,92,93,94,95,218,219,220,221,292,306 b3
Ba mức từ ngoài vào trong là khung nhìn riêng của từng nhóm người dùng, lược đồ quan niệm chung và cách lưu vật lý. Ví dụ sinh viên chỉ thấy điểm của mình, phòng đào tạo thấy cả lớp, còn chỉ mục trên đĩa thuộc mức trong.
h28,30,71,101,102,104,106,108,109,124,298,299,301
Phân cấp tổ chức bản ghi theo cây. Mỗi nút con có một cha, nên xóa cha phải xử lý các con phụ thuộc. Mạng biểu diễn bằng đồ thị có hướng, cho phép nhiều đường truy cập nhưng tăng độ phức tạp khi thay đổi liên kết.
h31,123,302,303,329
Một quan hệ là tập con của tích các miền giá trị. Mỗi bộ gồm một giá trị tương ứng với mỗi thuộc tính. Khi tìm kiếm, điều kiện xác định bộ được lấy và danh sách cột quyết định hình dạng kết quả.
h33,39,128,131,149,185,227,228,272,294,295,304,332 s83 b7
DML là Data Manipulation Language. Nhóm thao tác dữ liệu gồm chèn, sửa, xóa và theo cách phân loại rộng còn gồm truy vấn. SQL có thể chạy tương tác hoặc nhúng vào chương trình. Thay đổi cấu trúc bảng lại thuộc DDL.
h37,62,72,153,222,287,307
Độc lập vật lý cho phép thay đổi cách lưu hoặc thêm chỉ mục mà ứng dụng vẫn truy vấn như cũ. Độc lập logic cho phép thay đổi lược đồ quan niệm mà vẫn giữ giao diện dữ liệu bên ngoài, chẳng hạn nhờ khung nhìn.
h38,48,158,165,167,168,170,257,320,322
Thử chèn thông tin của một đối tượng khi chưa có đối tượng liên quan. Nếu bảng gộp bắt buộc điền cả hai mã thì không thể lưu sự kiện riêng, đây là dị thường chèn. Tách danh mục riêng sẽ cho phép lưu trước rồi tạo liên kết sau.
h45,117,118,225
Đánh giá mô hình theo khả năng mô tả đúng nghiệp vụ, tính ổn định, dễ thao tác và khả năng mở rộng. Mô hình tốt cho một bài toán còn tùy cấu trúc dữ liệu và kiểu truy cập cần hỗ trợ.
h51,75,201,271,339,340
Đại số quan hệ có tính đóng. Các toán hạng là quan hệ và kết quả cũng là một quan hệ. Vì thế có thể dùng kết quả chọn làm đầu vào cho phép chiếu, chẳng hạn π_Ten(σ_Diem≥5(SV)).
h52,177,178,179
Chèn thêm bộ mới, xóa loại bộ đã có, sửa thay giá trị thuộc tính của bộ. Ví dụ đổi tên sinh viên giữ nguyên mã là sửa. Cả ba thao tác đều phải kiểm tra lại khóa và ràng buộc liên quan.
h57,184,193 b2
DDL là Data Definition Language, dùng để khai báo cấu trúc và ràng buộc. CREATE tạo đối tượng, ALTER sửa định nghĩa, DROP xóa đối tượng. Phân biệt ALTER TABLE thêm cột với INSERT thêm dòng.
h58,68,148,194,195,196,197,198,199,277,279,334,335,336,337,338
Hai biểu thức tương đương phải trả cùng kết quả với mọi dữ liệu hợp lệ. Đẩy điều kiện chọn chỉ liên quan một bảng xuống trước phép nối để giảm số dòng. Chiếu sớm giảm số cột nhưng phải giữ cột nối. Sau đó so chi phí đọc, thời gian và bộ nhớ.
h65,154,155,253,255,317
Chiếu R(A,B,C) thành AB và BC rồi nối lại trên B. Nếu hai dòng có cùng B nhưng khác A và C, phép nối có thể tạo thêm các cặp A,C chưa từng có. Muốn tách không mất thông tin cần bảo đảm phép nối khôi phục đúng quan hệ ban đầu.
h70,77,89,113,297,346
Dữ liệu phải thỏa quy tắc miền, khóa và tham chiếu. Ví dụ hai bản sao cùng một mã khách nhưng khác địa chỉ sau cập nhật là mất nhất quán. Kiểm tra kiểu dữ liệu riêng lẻ chưa phát hiện được mâu thuẫn này.
h73,151,314,312
Mỗi giá trị khóa chính phải xác định đúng một bộ. Nếu khóa gồm nhiều cột, chỉ cần trùng cả tổ hợp mới vi phạm duy nhất, nhưng không thành phần nào được NULL. Ví dụ (SV1,M1) và (SV1,M2) được phép cùng tồn tại.
h76
Gom dòng có cùng giá trị thuộc tính nhóm rồi tính một kết quả cho mỗi nhóm. Nếu ba dòng thuộc lớp A, A, B thì GROUP BY Lop với COUNT(*) trả hai nhóm A có 2 và B có 1.
h78,111,280,341 s123
Tách quản trị quyền khỏi sử dụng dữ liệu. DBA thiết lập chính sách, hệ thống xác thực và kiểm tra quyền trước thao tác. Mật khẩu phải được giữ bí mật, hệ thống chỉ cần kiểm chứng được mật khẩu.
h136,232,239,240
X → Y có nghĩa là xét mọi cặp bộ, nếu chúng trùng trên X thì cũng trùng trên Y. Với một thuộc tính thuộc X, điều này luôn đúng do phản xạ. Chỉ một cặp trùng X nhưng khác Y là đủ bác bỏ phụ thuộc.
h142,200
Xác định phạm vi ngoặc trước. Các phép một ngôi như σ và π thường được áp dụng trước phép hai ngôi. Chẳng hạn σ_θ(R) × S lọc riêng R, còn σ_θ(R × S) lọc kết quả tích.
h162,169,323
Phân loại thuộc tính theo khóa ứng viên. Phụ thuộc một phần của thuộc tính ngoài khóa vào khóa ghép vi phạm 2NF. Với 3NF, xét thêm phụ thuộc X → A mà X không phải siêu khóa và A không thuộc khóa nào.
h180,326
Phép chọn σ giữ các bộ thỏa vị từ, không đổi danh sách thuộc tính. Ví dụ σ_Diem≥5 trên các điểm 4, 5, 9 giữ hai dòng 5 và 9. Phép chiếu mới thay đổi tập cột.
h182,274
Phép nối trong có thể hiểu là tạo các cặp rồi giữ cặp thỏa điều kiện nối. Nối tự nhiên so sánh các cột trùng tên và giữ một bản của từng cột chung. Chỉ liệt kê bảng sau FROM mà không đặt điều kiện có thể tạo tích Descartes.
h235
Tiên đề tăng trưởng cho X → Y suy ra XZ → YZ. Tách vế phải được XZ → Y. Không thể tùy ý thêm Z vào riêng vế phải vì hai dòng trùng X vẫn có thể khác Z.
h328 b16
Chỉ giữ một bản đại diện của mỗi bộ giống nhau trong kết quả. Với SELECT DISTINCT dept_name, hai nhân viên cùng khoa cho một tên khoa. Nếu thêm mã nhân viên thì hai bộ lại khác nhau.
s23
Khóa chia sẻ cho phép nhiều giao dịch cùng đọc. Khóa độc quyền xung đột với cả yêu cầu khóa chia sẻ và độc quyền trên cùng tài nguyên. Lưu ý cơ chế đọc phiên bản có thể vẫn cho phép đọc bản cũ.
s27
LEFT JOIN giữ cả dòng không khớp ở bên trái, RIGHT JOIN làm tương tự ở bên phải, FULL OUTER JOIN giữ cả hai bên. Chỗ thiếu được điền NULL. MySQL không hỗ trợ trực tiếp FULL OUTER JOIN.
s68
IN kiểm tra thành viên của một tập, NOT đảo điều kiện và ORDER BY ... DESC đảo chiều sắp xếp. INVERT không phải từ khóa SQL chuẩn cho những thao tác này.
s69
ABS trả khoảng cách đến 0 trên trục số. ABS(-4) và ABS(4) đều bằng 4, còn ABS(0) bằng 0. Hàm này không làm tròn phần thập phân.
s72,80,87,90
Đối chiếu theo trật tự SELECT cột FROM bảng WHERE điều_kiện GROUP BY cột HAVING điều_kiện_nhóm ORDER BY cột. Có thể bỏ mệnh đề không dùng. Dấu phẩy tách cột và dấu so sánh như >= phải nằm trong biểu thức điều kiện.
s82
Trong MySQL, IF NOT EXISTS đứng sau loại đối tượng. Cú pháp đúng là CREATE DATABASE IF NOT EXISTS STUDENTS. Đặt IF NOT EXISTS trước CREATE không tạo thành câu lệnh MySQL hợp lệ.
s85
VIEW thông thường lưu định nghĩa truy vấn và trình bày kết quả như bảng. Ví dụ CREATE VIEW Dat AS SELECT * FROM SV WHERE Diem >= 5. Khi dữ liệu gốc thay đổi, truy vấn lại view sẽ phản ánh thay đổi đó.
s95,102
ACID gồm nguyên tử, nhất quán, cô lập và bền vững. Ví dụ chuyển tiền phải vừa trừ vừa cộng hoặc hủy cả hai. BEGIN TRAN bắt đầu giao dịch trong SQL Server, COMMIT xác nhận thay đổi và ROLLBACK hủy giao dịch chưa xác nhận.
s105
ALTER TABLE thay đổi cấu trúc bảng hiện có bằng cách thêm, sửa hoặc bỏ cột và ràng buộc. Đổi kiểu cột dùng ALTER TABLE, còn sửa giá trị một hàng dùng UPDATE.
s112
RIGHT lấy số ký tự yêu cầu từ cuối chuỗi. Ba ký tự cuối của Hà Nội là N, ộ, i nên kết quả là Nội. Tiền tố N trong SQL Server biểu thị chuỗi Unicode.
s114,115,116,117,118
Trong SQL Server, CREATE TRIGGER khai báo bộ kích hoạt, ON chỉ đối tượng gắn trigger. Khi cập nhật, deleted chứa ảnh cũ và inserted chứa ảnh mới. DISABLE tạm ngưng trigger, DROP xóa định nghĩa. Một lần kích hoạt có thể liên quan nhiều dòng.
s119,120,131,135
Trong T-SQL, DECLARE @n INT tạo biến, SET @n = 5 gán giá trị. Khi ghép với văn bản, đổi số thành chuỗi bằng CAST(@n AS varchar(12)) để tránh chuyển kiểu ngầm sang số.
s121,122,127,130,137,143
Thủ tục SQL Server có tên định danh thường dài tối đa 128 ký tự. CREATE PROCEDURE tạo, ALTER PROCEDURE sửa, EXEC gọi và DROP PROCEDURE xóa. Tham số đặt sau tên, thân thủ tục sau AS.
s125,126,134,136
Data Type quy định loại giá trị cột nhận được. CHAR có độ dài cố định, VARCHAR dài biến đổi, NVARCHAR lưu chuỗi Unicode trong SQL Server. DATETIME lưu ngày và giờ, cách hiển thị tùy định dạng phiên.
b5
Nối tự nhiên trên A. Hai tập giá trị A là {1,3} và {1,4}, chỉ giao tại 1. Ghép B = 5 với C = 7 được (1,5,7). Không sinh dòng có NULL vì đây là nối trong.
b24
Với mỗi phụ thuộc không tầm thường X → A, BCNF yêu cầu X là siêu khóa. Điều đó đã thỏa điều kiện thứ nhất của 3NF. Chiều ngược lại không chắc vì 3NF còn cho phép A là thuộc tính khóa.
b25
Tính bao đóng của từng tập được liệt kê, không dừng ở tập đầu tiên phủ toàn bộ R. Với từng tập phủ đủ, thử bỏ lần lượt từng thuộc tính. Chỉ tập nào không thể rút gọn thêm mới là khóa ứng viên.
p158,159
Khi tự nối bằng phép =, dòng chứa NULL không khớp cả với chính nó vì NULL = NULL cho UNKNOWN. Nếu các giá trị còn lại đều duy nhất thì mỗi dòng còn lại ghép được đúng một lần, kết quả n − 1 dòng. Đây phải là khóa cho phép NULL, không thể là PRIMARY KEY.`.split("\n");