(()=>{
const e=CSDL_DATA.erd143;
const specs=[
[3,3,'COURSE / 1 / có / 0..1 / SYLLABUS','Mỗi giáo trình thuộc đúng một môn. Đặt khóa ngoại duy nhất ở phía giáo trình, không tạo cột trống cho môn chưa có giáo trình.'],
[111,2,'COMPANY / 1 / định danh / N / EMPLOYEE;EMPLOYEE / 1 / định danh / N / DEPENDENT;DEPENDENT / 1 / định danh / N / INSURANCE','EmpID, DepName, InsuranceType lần lượt chỉ duy nhất trong phạm vi chủ sở hữu. Mỗi cấp phải tham chiếu trọn khóa ghép cấp trên.'],
[112,2,'BUILDING / 1 / có / N / FacilityName','Địa chỉ gồm Street, City, Zip. FacilityName đa trị nên mỗi giá trị đi cùng khóa tòa nhà.'],
[113,3,'ORDERS / 1 / định danh / N / LINE;PRODUCT / 1 / bắt buộc / N / LINE','LineNo chỉ duy nhất trong đơn. Mỗi dòng có Qty, UnitPrice và bắt buộc chọn một sản phẩm.'],
[114,1,'DRIVER / 1 / AssignedDate / 0..1 / VEHICLE','Mỗi xe có đúng một tài xế. Mỗi tài xế nhận tối đa một xe. Khóa ngoại phía xe vừa bắt buộc vừa duy nhất.'],
[115,2,'CITIZEN / 1 / sở hữu / 0..1 / PASSPORT','Mỗi hộ chiếu phải có chủ, mỗi người tối đa một hộ chiếu. Lưu IssueDate trên hộ chiếu.'],
[116,0,'STUDENT / 1 / theo Term / N / TRANSCRIPT;TRANSCRIPT / 1 / theo NoteNo / N / TRANSCRIPT_NOTE','Term riêng theo sinh viên, NoteNo riêng theo bảng điểm. Cặp SID và Term cùng tham chiếu một bảng điểm.'],
[117,1,'INSURANCE_COMPANY / 1 / bảo hiểm / N / ASSET;ASSET / cha / ISA / con / VEHICLE, BUILDING','Tài sản bắt buộc có một công ty bảo hiểm. Hai kiểu con kế thừa AssetID làm khóa chính và khóa ngoại.'],
[118,0,'CITY / 1 / định danh / N / DISTRICT;DISTRICT / 1 / thuộc địa bàn / N / ADDRESS','DistrictNo chỉ duy nhất trong thành phố. Địa chỉ phải tham chiếu cặp CityID và DistrictNo.'],
[119,3,'PROJECT / 1 / đa trị / N / ItemName','Duration tính từ hai ngày. Tên hạng mục có thể lặp giữa các dự án nên khóa ghép phải chứa ProjectID.'],
[120,0,'FLIGHT / 1 / định danh / N / SEAT;SEAT / 1 / cấp cho / 0..1 / TICKET','Số ghế riêng theo chuyến. Mỗi vé cần đúng một ghế và cặp chuyến, ghế không được bán hai lần.'],
[122,3,'STUDENT / M / ENROLL / N / COURSE;STUDENT / 1 / đa trị / N / Email','Một sinh viên được học lại môn vào kỳ khác. Semester tham gia khóa đăng ký, Grade phụ thuộc lần đăng ký. Email phải tách riêng.'],
[124,2,'VENDOR / M / ký · SignDate / N / CONTRACT;COUNTRY / 1 / bắt buộc / N / CONTRACT','Ngày ký phụ thuộc cặp nhà cung cấp và hợp đồng. Quốc gia do hợp đồng xác định.'],
[125,2,'PROFESSOR / 1 / chủ nhiệm / 0..1 / DEPARTMENT','Mỗi khoa có đúng một chủ nhiệm. Một giáo sư phụ trách tối đa một khoa.'],
[126,2,'BOOK / 1 / theo ChapNo / N / CHAPTER;CHAPTER / 1 / đa trị / N / Keywords','Một chương được nhận diện bằng BookID và ChapNo. Từ khóa tham chiếu cả hai thuộc tính.'],
[128,3,'HOSPITAL / 1 / bắt buộc / N / PATIENT;PATIENT / M / chẩn đoán / N / DISEASE','Mỗi bệnh nhân thuộc một bệnh viện và có thể mắc nhiều bệnh. Bảng chẩn đoán chỉ cần cặp bệnh nhân và bệnh.'],
[129,3,'AIRLINE / 1 / khai thác / N / FLIGHT;AIRPORT / 1 / đi / N / FLIGHT;AIRPORT / 1 / đến / N / FLIGHT','Mỗi chuyến có một hãng, một sân bay đi và một sân bay đến. Hai vai trò cần hai khóa ngoại riêng.'],
[130,0,'PERSON / cha / ISA / con / CUSTOMER, EMPLOYEE;CUSTOMER / M / PurchaseDate / N / PRODUCT','Các kiểu con giữ khóa PID và thuộc tính riêng Job, Position. Khách có thể mua lại cùng sản phẩm vào ngày khác.'],
[131,3,'PUBLISHER / 1 / xuất bản / N / BOOK;BOOK / 1 / đa trị / N / Keywords','Mỗi sách có một nhà xuất bản bắt buộc. Từ khóa được xác định theo từng sách.'],
[132,2,'WORKSHOP / 1 / bắt buộc / N / MACHINE;EMPLOYEE / M / ASSIGN · Hours / N / MACHINE × SHIFT','Mỗi máy thuộc một xưởng. Số giờ phụ thuộc cả ba đối tượng nhân viên, máy và ca.'],
[133,0,'MARKET / 1 / đa trị / N / PhoneNumber;FARMER / M / SUPPLY · Price / N / CROP × MARKET','Giá phụ thuộc bộ ba nông dân, cây trồng và chợ. Cả ba mã phải tham chiếu các thực thể tương ứng.'],
[135,3,'OFFICE / 1 / bắt buộc / N / PROJECT;EMPLOYEE / M / WORKS_ON / N / PROJECT','Mỗi cặp nhân viên và dự án có một đợt làm việc gồm ngày đầu, ngày cuối và vai trò.'],
[136,1,'STUDENT / M / ATTENDS / N / EVENT','Mỗi cặp sinh viên và sự kiện có một AttendanceRecord đơn trị, nên khóa của quan hệ là SID và EID.'],
[138,1,'CUSTOMER / 1 / giới thiệu / N / CUSTOMER','Giả sử mọi khách hàng đều có một người giới thiệu và một người giới thiệu được nhiều khách. ReferrerID bắt buộc, không duy nhất.'],
[139,3,'WAREHOUSE / 1 / bắt buộc / N / SHIPMENT;DRIVER / M / DELIVERS / N / SHIPMENT','Mỗi cặp tài xế và lô hàng có một bộ StartDate, EndDate, VehicleType. Kho phụ thuộc lô hàng.'],
[140,0,'COURSE / 1 / đa trị / N / Topic;COURSE / M / MinGrade / N / COURSE','Môn có nhiều chủ đề và nhiều môn tiên quyết. Điểm tối thiểu thuộc từng cặp môn có thứ tự.'],
[141,1,'COURSE / M / OFFERING / N / SEMESTER;INSTRUCTOR / 1 / bắt buộc / N / OFFERING','Mỗi môn chỉ mở một lớp mỗi kỳ, có một phòng và một giảng viên. Mã giảng viên không cần trong khóa.'],
[142,0,'DOCTOR / M / WORKS_AT · Role / N / CLINIC;WORKS_AT / 1 / đa trị / N / Schedule','Vai trò cố định theo cặp bác sĩ và phòng khám. Nhiều lịch cho cùng cặp phải tách thành bảng riêng.'],
[143,2,'NHANVIEN / M / THAMGIA / N / DUAN','VaiTro phụ thuộc cặp nhân viên và dự án. Bảng liên kết cần hai khóa ngoại cùng tạo thành khóa chính.']
];
for(const [i,j,k] of [[123,111,2],[121,113,1],[127,115,3],[137,124,3]]){
 const s=specs.find(x=>x[0]===j);specs.push([i,k,s[2],s[3]]);e[i-1].variant=j;
}
e[117].answers[0]=e[117].answers[0].replace('DistricID','DistrictNo');
e[125].answers[2]=e[125].answers[2].replace('BooID','BookID');
e[118].answers[3]='PROJECT(ProjectID PK, Title, Cost, EndDate, StartDate); PROJECT_ITEM(ProjectID FK, ItemName, PK(ProjectID,ItemName))';
e[135].answers[2]='STUDENT(SID PK, Name); EVENT(EID PK, Name); ATTENDS(SID FK, EID FK, AttendanceRecord, PK(SID))';
e[129].answers[0]=e[129].answers[0].replace('ProductID FK, PID FK','ProdID FK, PID FK→CUSTOMER').replace('PID,ProductID','PID,ProdID');
for(const [i,a,b,relation,correct,note] of [
 [25,'Employee','Project','Role, Hours',2,'Vai trò và giờ làm thuộc cặp nhân viên và dự án.'],
 [26,'Employee','Dependent','DepName',3,'Tên người phụ thuộc chỉ phân biệt trong phạm vi một nhân viên.'],
 [28,'Hotel','Room','RoomNo',3,'Số phòng chỉ duy nhất trong khách sạn.'],
 [29,'User','Profile','sở hữu',0,'Mỗi hồ sơ có một chủ. Chủ có thể có nhiều hồ sơ.'],
 [36,'Actor','Film','Role',2,'Vai trò thay đổi theo từng cặp diễn viên và phim.'],
 [37,'Person','Student, Employee','ISA',4,'Hai kiểu con kế thừa PID của Person.'],
 [41,'Vehicle','Car, Truck','ISA',4,'Hai kiểu xe kế thừa VID và có thuộc tính riêng.'],
 [44,'Order','OrderDetail','LineNo',3,'Số dòng chỉ duy nhất trong đơn hàng.'],
 [46,'Student','Course','Grade',2,'Điểm thuộc cặp sinh viên và học phần.'],
 [47,'User','User','thời gian',2,'Quan hệ kết bạn là nhiều nhiều tự tham chiếu.'],
 [48,'Role','Admin, User','ISA',4,'Hai kiểu con loại trừ nhau và kế thừa RID.']
]){
 const q=e[i-1],choices=['1 — N','N — 1','M — N','1 — N · định danh','cha — con'];
 const ids=[correct,...[0,1,2,3,4].filter(n=>n!==correct).slice(0,3)];
 const answer=(i*3+1)%4;
 ids.unshift(...ids.splice(4-answer));
 q.answers=ids.map(k=>'<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b class="tag blue">'+a+'</b><span>── '+choices[k]+' ──</span><b class="tag blue">'+b+'</b></div>');
 q.content=q.content.replace(/<img[^>]*>/gi,'')+'<small>Chọn cấu trúc cho '+relation+'. Ký hiệu 1 — N thông thường chỉ quan hệ không định danh.</small>';
 Object.assign(q,{rebuilt:true,note,answer,images:[],localImgs:[]});
}
for(const [i,answer,graph,note] of specs){
 const q=e[i-1], rows=graph.split(';');
 q.svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 '+rows.length*82+'" width="660" style="max-width:100%;height:auto;background:white" role="img" aria-label="'+graph+'">'+rows.map((s,j)=>{
 const [a,l,r,h,b]=s.split(' / ');
 return '<g transform="translate(0 '+(j*82+41)+')" text-anchor="middle" font-family="Segoe UI,sans-serif" font-weight="600" font-size="14" fill="#163f79"><path d="M180 0H480" stroke="#64748b" stroke-width="2"/><path d="M232 0L330 -32L428 0L330 32Z" fill="#e1f8ef" stroke="#159875"/><text x="330" y="5" fill="#06644a">'+r+'</text><text x="206" y="-9">'+l+'</text><text x="454" y="-9">'+h+'</text>'+[a,b].map((t,k)=>'<rect x="'+(4+k*476)+'" y="-24" width="176" height="48" rx="7" fill="#eef5ff" stroke="#4677dc"/><text x="'+(92+k*476)+'" y="5">'+t+'</text>').join('')+'</g>'
 }).join('')+'</svg>';
 Object.assign(q,{answer,note,rebuilt:true,hasBrokenImg:false,content:'<p>Chọn ánh xạ phù hợp nhất với sơ đồ sau.</p><p style="font-size:14px;font-weight:400">'+note.split('.')[0]+'.</p>'});
}
})();
