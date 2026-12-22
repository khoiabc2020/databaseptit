const northSeed = `CREATE TABLE Employee(employeeId int,firstname text,lastname text,title text,birthDate date,position text);
INSERT INTO Employee VALUES(1,'Nancy','Davis','Manager','1975-04-12','Manager'),(2,'Sara','Harani','Sales','1987-12-01','Sales'),(3,'Thao','Canes','Sales','1990-01-12','Sales');
CREATE TABLE Customer(custId int,companyName text,contactName text,city text,country text,phone text,fax text);
INSERT INTO Customer VALUES(1,'ABC','Charlotte','Berlin','Germany','123',NULL),(2,'Blue','Chris','London','UK','888','111'),(3,'Beta','David','Berlin','Germany','456','222'),(4,'Paris','Anna','Paris','France','345',NULL),(5,'Delta','Sarah','Dallas','USA','090',NULL);
CREATE TABLE Product(productId int,productName text,categoryId int,unitPrice real);
INSERT INTO Product VALUES(1,'Chai',1,20),(2,'Coffee',1,30),(3,'Rice',2,15);
CREATE TABLE SalesOrder(orderId int,custId int,employeeId int,orderDate date,freight real);
INSERT INTO SalesOrder VALUES(1,1,1,'2007-05-12',100),(2,1,2,'2007-06-20',35),(3,2,2,'2007-06-23',150),(4,4,1,'2008-03-01',25),(5,1,1,'2008-03-01',95);
CREATE TABLE OrderDetail(orderId int,productId int,unitPrice real,quantity int,discount real);
INSERT INTO OrderDetail VALUES(1,1,20,10,0.1),(1,2,30,20,0),(2,2,30,4,0),(3,1,20,8,0),(4,2,30,12,0.2),(5,1,20,50,0);`;
const basicSeed=`CREATE TABLE MEMBER(MemberID int,MemberName text);INSERT INTO MEMBER VALUES(1,'An'),(2,'Bình'),(3,'Chi');
CREATE TABLE GENRE(GenreID int,GenreName text);INSERT INTO GENRE VALUES(1,'Tiểu thuyết');
CREATE TABLE BOOK(BookID int,Title text,GenreID int);INSERT INTO BOOK VALUES(1,'A',1),(2,'B',1);
CREATE TABLE BOOKCOPY(CopyID int,BookID int);INSERT INTO BOOKCOPY VALUES(1,1);
CREATE TABLE LOAN(LoanID int,MemberID int,LoanDate text,DueDate text);INSERT INTO LOAN VALUES(1,1,'20251209','20251215'),(2,2,'20251010','20251015');
CREATE TABLE LOANITEM(LoanID int,CopyID int,ReturnDate text);INSERT INTO LOANITEM VALUES(1,1,NULL),(2,1,'20251012');
CREATE TABLE KHACHHANG(MAKH text,TENKH text,DIACHI text);INSERT INTO KHACHHANG VALUES('KH03','An','Hà Nội'),('KH05','Bình','Hà Nội');
CREATE TABLE HOADON(MAHD text,NGAY text,MAKH text,TONGTG int);INSERT INTO HOADON VALUES('HD01','20250110','KH03',900000),('HD02','20250710','KH05',450000);
CREATE TABLE VATTU(MAVT text,TENVT text,SLTON int);INSERT INTO VATTU VALUES('VT01','Bút',100),('VT02','Vở',60);
CREATE TABLE CHITIETHOADON(MAHD text,MAVT text,SL int,KHUYENMAI int,GIABAN int);INSERT INTO CHITIETHOADON VALUES('HD01','VT01',4,0,5000),('HD02','VT01',3,0,6000);`;
function ctPack(q){
 if (q.practice) return q.practice;
 const {sql:key,ref}=keyFor(q),n=q.n;
 if(!key)return null;
 if (n === 18) {
  return {
   key, tables: ctSamples[n], origin: 'Ví dụ trong đề', ordered: true, strict: true,
   want: { columns: ['America', 'Asia', 'Europe'], values: [['Jack', 'Xi', 'Pascal'], ['Jane', null, null]] },
  };
 }
 if(ref)return {seed:ref.inputSchemaSql.replace(/\bTEXT\b/gi,"VARCHAR(190)")+'\n'+ref.seedDataSql,key,want:{columns:ref.expectedOutput.columns,values:ref.expectedOutput.rows},strict:n===134,origin:'Dữ liệu bài tương ứng'};
 const ddl=key.match(/^create table (\w+)/i)?.[1];
 const seed=n===12?'CREATE TABLE HOADON(MAHD NVARCHAR(10) PRIMARY KEY);CREATE TABLE VATTU(MAVT NVARCHAR(5) PRIMARY KEY);':n===3?'CREATE TABLE AUTHOR(AuthorID INT PRIMARY KEY);CREATE TABLE GENRE(GenreID INT PRIMARY KEY);':ddl?'':n<=12?basicSeed:n===169?"CREATE TABLE Salary(id int,name text,sex text,salary int);INSERT INTO Salary VALUES(1,'An','f',20),(2,'Ha','m',40);":n===188?"CREATE TABLE employees(id int,salary real,department_id int);INSERT INTO employees VALUES(1,100,2),(2,200,1);":ctSamples[n]?'':northSeed;
 return {key,ddl,seed,tables:ctSamples[n],target:({4:'HOADON',11:'HOADON',169:'Salary',188:'employees'})[n],ordered:!ddl&&/order by[^)]*$/i.test(key),origin:ctSamples[n]?'Ví dụ trong đề':'Dữ liệu luyện tập'};
}
function ptPack(x){
 const [head,tail]=x.body.split('Xem câu lệnh tạo bảng và dữ liệu');
 if(!tail)return null;
 const [seed,out]=tail.split(/\n(?:Kết quả mong đợi|Dữ liệu sau khi chạy)\n/);
 if(!out)return null;
 const key=ptitKeys[head.slice(0,7)],ddl=key?.match(/^create table (\w+)/i)?.[1];
 const [columns,...values]=out.trim().split('\n').map(l=>l.replace(/\t$/,'').split('\t').map(v=>v==='NULL'?null:v));
 const target=/ · (INSERT|UPDATE) · /.test(head)?seed.split('CREATE TABLE ').slice(1).find(s=>columns.every((k,i)=>s.split('\n')[i+1]?.trim().split(/\s/)[0]===k))?.split(/\s/)[0]:null;
 return {seed,key,ddl,target,ordered:head.includes('Kết quả phải đúng thứ tự'),strict:true,want:ddl?null:{columns,values},origin:'Mẫu Ôn thi PTIT'};
}

