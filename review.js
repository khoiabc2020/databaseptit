window.sql50=[1757,584,595,1148,1683,1378,1068,1581,197,1661,577,1280,570,1934,620,1251,1075,1633,1211,1193,1174,550,2356,1141,1070,596,1729,619,1045,1731,1789,610,180,1164,1204,1907,1978,626,1341,1321,602,585,185,1667,1527,196,176,1484,1327,1517];
const challenges=window.CSDL_DATA.sqlChallenges;
if(!challenges.some(q=>q.id===1174)){
 const base=challenges.find(q=>q.id===1173);
 const samples=[[1,4,'2026-03-11','2026-03-13'],[2,8,'2026-03-10','2026-03-10'],[3,4,'2026-03-09','2026-03-09'],[4,9,'2026-03-02','2026-03-05'],[5,8,'2026-03-12','2026-03-15']];
 challenges.push({...base,id:1174,title:'Tỷ lệ giao ngay ở đơn đầu tiên (LeetCode #1174)',difficulty:'Medium',
 description:'Mỗi khách hàng có duy nhất một đơn sớm nhất. Chỉ xét đơn này của từng khách. Tính phần trăm khách muốn nhận hàng ngay ngày đặt, làm tròn hai chữ số thập phân và đặt tên cột immediate_percentage.',
 inputTables:[{...base.inputTables[0],rows:samples}],
 seedDataSql:'INSERT INTO Delivery VALUES '+samples.map(([a,b,c,d])=>"("+a+","+b+",'"+c+"','"+d+"')").join(',')+';',
 expectedOutput:{columns:['immediate_percentage'],rows:[[66.67]]},
 hints:['Tìm MIN(order_date) theo từng khách. Đơn có mã nhỏ nhất chưa chắc là đơn đầu tiên.'],
 starterSql:'-- Chỉ tính một đơn cho mỗi khách hàng\n',
 solutionSql:'WITH first_order AS (SELECT customer_id, MIN(order_date) AS day FROM Delivery GROUP BY customer_id)\nSELECT ROUND(100.0 * AVG(CASE WHEN d.order_date=d.customer_pref_delivery_date THEN 1 ELSE 0 END),2) AS immediate_percentage\nFROM Delivery d JOIN first_order f ON f.customer_id=d.customer_id AND f.day=d.order_date;'});
}
const reviews=[
 ['Kiến trúc ba mức','Ngoài → Khái niệm → Trong','Mỗi người dùng thấy một khung nhìn. Lược đồ khái niệm mô tả toàn bộ dữ liệu. Mức trong mô tả cách lưu.','Thêm chỉ mục nhưng truy vấn cũ vẫn chạy. Đây là độc lập gì?','Độc lập dữ liệu vật lý. Thay đổi cách lưu mà không buộc thay đổi lược đồ khái niệm.'],
 ['Từ ERD sang bảng','Sinh viên  N ─── Đăng ký ─── N  Học phần','Quan hệ nhiều – nhiều cần bảng liên kết. Nếu sinh viên học lại qua nhiều kỳ, khóa có thể là (Mã SV, Mã HP, Học kỳ).','Vì sao chỉ dùng cặp (Mã SV, Mã HP) có thể sai?','Cặp này không phân biệt hai lần học cùng học phần ở hai học kỳ. Nếu được học nhiều lần trong một kỳ, còn cần thêm mã lớp hoặc lần đăng ký.'],
 ['Bao đóng và khóa','A → B     B → C     A⁺ = {A, B, C}','Với R(A,B,C) và đúng hai phụ thuộc trên, A xác định mọi thuộc tính. A là khóa ứng viên vì không thể bỏ thêm thuộc tính.','R có đạt 3NF không?','Không. B → C có vế trái không phải siêu khóa và C không thuộc khóa ứng viên nào. Tách AB và BC bảo toàn hai phụ thuộc, nối không mất mát vì B xác định BC.'],
 ['Đại số quan hệ','σ lọc dòng    →    π chọn cột','π MãSV (σ Điểm ≥ 8 (KếtQuả)) lấy mã sinh viên có ít nhất một điểm từ 8. Đại số quan hệ cổ điển loại các bộ trùng.','Muốn SQL cũng trả mỗi mã một lần thì viết thế nào?','SELECT DISTINCT MaSV FROM KetQua WHERE Diem >= 8; Nếu đề yêu cầu tất cả môn đều đạt 8, truy vấn này chưa đủ.'],
 ['Thứ tự logic của SELECT','FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY','WHERE lọc từng dòng trước khi gom nhóm. HAVING lọc các nhóm sau khi tính tổng hợp.','Tìm mã lớp có ít nhất 3 sinh viên đạt từ 8 điểm, mỗi sinh viên chỉ đếm một lần.','SELECT MaLop FROM KetQua WHERE Diem >= 8 GROUP BY MaLop HAVING COUNT(DISTINCT MaSV) >= 3;'],
 ['Giao dịch và phục hồi','BEGIN → thao tác → COMMIT hoặc ROLLBACK','Chuyển tiền cần trừ và cộng trong cùng một giao dịch. Tính nguyên tử yêu cầu thực hiện cả hai hoặc không thực hiện bước nào.','Đọc số dư vừa cập nhật khi bên ghi chưa COMMIT là hiện tượng gì?','Đọc bẩn. Nếu giao dịch ghi bị hủy, giao dịch đọc đã dùng số dư chưa từng được xác nhận. READ COMMITTED ngăn đọc bẩn.']
];
window.quickReview=id=>{
 const r=reviews[Number(id.replace('m_ch',''))-1];
 return r?`<section class="review-card"><small>ÔN NHANH</small><h3>${r[0]}</h3><div>${r[1]}</div><p>${r[2]}</p><details><summary>${r[3]}</summary><p>${r[4]}</p></details></section>`:'';
};
