(()=>{
 const d=window.CSDL_DATA,topics=new Map();
 for(let i=0;i<quizTopics.length;i+=2){
   for(const group of quizTopics[i].split(' ')){
     for(const n of group.slice(1).split(','))topics.set(group[0]+n,quizTopics[i+1]);
   }
 }
 for(const [prefix,bank] of Object.entries({p:'ptit250',h:'hutech356',s:'sqlMcq143',b:'bangocQA'})){
   d[bank].forEach((q,i)=>q.guideId=prefix+(i+1));
 }
 function correct(q,answer,question,option){
   q.corrected=true;
   q.answer=answer;
   if(question)q.question=question;
   if(option)q.options[answer]=option;
 }
 correct(d.ptit250[44],0);
 correct(d.ptit250[79],1);
 correct(d.ptit250[226],3,d.ptit250[226].question.replace('thấp nhất','cao nhất trong bốn mức'));
 correct(d.onthiSets.chuanhoa[32],3,'Cho R(A,B,C), F={A→B, B→C}. Giả sử 1NF, mức đầu tiên bị vi phạm khi xét lần lượt 2NF, 3NF, BCNF là gì?');
 correct(d.onthiSets.chuanhoa[38],3);
 d.onthiSets.chuanhoa[38].note='A ↔ B cho hai phụ thuộc A → B và B → A. Cả A lẫn B đều xác định C nên mỗi thuộc tính là một khóa đơn.';
 // Reconstructed practice variant. The old dependencies referenced U,X,B,N outside R.
 correct(d.ptit250[92],1,'Bài dựng lại · R(V,Z,W,Y,F), F={ZW→Y, Z→F}. Phụ thuộc nào không suy ra được từ F?');
 d.ptit250[92].note='VZ → V đúng do phản xạ. ZW suy ra Y và cũng chứa Z nên suy ra F. Riêng VY không có Z để áp dụng quy tắc nào.';
 const sets=d.onthiSets;
 const revise=(bank,id,question,note)=>{
   const q=sets[bank].find(item=>item.id===id);
   const original=q.question;
   for(const other of sets[bank])if(other.question===original&&other!==q&&other.options.slice().sort().join('|')===q.options.slice().sort().join('|'))correct(other,other.answer,question);
   correct(q,q.answer,question);
   if(note)q.note=note;
 };
 revise('phuthuocham',11,'F={A→B, B→D, D→E}. Phụ thuộc nào có vế trái chỉ gồm một thuộc tính và suy ra được từ F?', 'AB → D cũng suy ra được nhưng có hai thuộc tính bên trái. Từ A lần lượt nhận B, D rồi E.');
 revise('phuthuocham',20,'F={A→B, B→C}. Phụ thuộc không tầm thường nào suy ra được từ F bằng tính bắc cầu?', 'AB → A đúng theo phản xạ vì A đã nằm trong AB. Đề yêu cầu phụ thuộc không tầm thường nên chọn A → C.');
 for(const id of [26,29,31]){
   const q=sets.chuanhoa.find(item=>item.id===id);
   revise('chuanhoa',id,q.question.replace('Khóa là?', 'Phương án nào liệt kê đầy đủ tất cả khóa ứng viên?'));
 }
 const sql=d.sqlMcq143;
 correct(sql[22],2,'Trong cơ chế khóa đọc/ghi thông thường, khóa nào xung đột với cả khóa chia sẻ và khóa độc quyền của giao dịch khác trên cùng tài nguyên?');
 correct(sql[10],1,"Chọn mọi cột của các dòng trong Persons có FirstName là Peter và LastName là Jackson.","SELECT * FROM Persons WHERE FirstName='Peter' AND LastName='Jackson'");
 sql[10].note='Hai điều kiện phải cùng đúng. Đưa so sánh vào SELECT chỉ tính biểu thức trên từng dòng, không lọc các dòng.';
 correct(sql[96],1,null,'DELETE FROM T WHERE id = 1');
 correct(sql[137],3,null,'CREATE TABLE T (id INT PRIMARY KEY)');
 correct(sql[141],2,null,'UPDATE T SET gia = 100 WHERE id = 1');

 const method=[
 [/đa trị|multivalued/i,'Một dòng chủ có thể có nhiều giá trị cùng loại. Tách mỗi giá trị thành một hàng ở bảng con và ghép khóa chủ với giá trị đó để tránh trùng.'],
 [/thực thể yếu|khóa bộ phận|định danh|weak entity/i,'Kiểm tra xem mã cục bộ có thể lặp dưới hai chủ khác nhau không. Nếu có, khóa của con phải mang cả khóa chủ và phần phân biệt cục bộ.'],
 [/1:1|1–1|\(1\).*\(1\)/i,'Khóa ngoại thông thường vẫn cho nhiều hàng cùng tham chiếu một chủ. Thêm UNIQUE để giới hạn tối đa một. NOT NULL buộc phía chứa khóa ngoại phải tham gia.'],
 [/N:M|M:N|N–N|nhiều.nhiều|bảng nối|bảng trung gian/i,'Thử cho một đối tượng bên trái ghép hai đối tượng bên phải và ngược lại. Nếu cả hai đều hợp lệ thì cần lưu từng cặp trong bảng nối. Thuộc tính mô tả riêng cặp đi cùng bảng này.'],
 [/1:N|1–N|một.nhiều/i,'Từ một dòng phía N, chỉ cần tra một khóa bên 1. Đặt khóa ngoại ở phía N cho phép nhiều dòng tham chiếu cùng một chủ mà không cần danh sách trong một ô.'],
 [/3NF|BCNF|2NF/i,topics.get('p77')],
 [/bao đóng|khóa (dự|ứng)|phụ thuộc hàm/i,topics.get('p44')],
 [/ISA|lớp con|kế thừa/i,'Xét một đối tượng thuộc lớp con. Nó phải có định danh của lớp cha. Khi dùng bảng riêng cho từng lớp, khóa chính lớp con đồng thời tham chiếu khóa lớp cha.']
 ];
 window.quizGuide=(q,esc,pick)=>{

   const fd=explainFD(q);
   const plain=v=>{
     const text=String(v??'');
     if (q._bank !== 'erd143') return text.replace(/&nbsp;/g,' ').trim();
     const formula = text.match(/^\s*<p>\s*<span class="ql-formula" data-value="([^"]+)"/)?.[1];
     if (formula) return formula.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\\_/g,'_');
     return text.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').trim();
   };
   const opts=q.options||q.answers;
   const answer=plain(opts[q.answer]),choice=plain(opts[pick]);
   const steps=fd?.steps||(q._bank==='ptit250'&&introSteps(q))||[];
   const note=q.note?.trim();
   if(note&&(!fd||!note.startsWith('Tự giải')))steps.push(note);
   const concept=topics.get(q.guideId)||method.find(([re])=>re.test([q.question,q.content,note].join(' ')))?.[1];
   if(concept&&!fd&&!q.verifiedNote)steps.push(concept);
   if(!/sai|lỗi|không đúng|ngoại trừ/i.test(q.question||'')&&/^SELECT\s/i.test(answer)&&!/[();].*SELECT/i.test(answer)){
     const sql=answer.replace(/\s+/g,' ').replace(/;$/,'');
     const parts=[...sql.matchAll(/\b(SELECT|FROM|WHERE|GROUP BY|HAVING|ORDER BY)\s+(.+?)(?=\s+(?:FROM|WHERE|GROUP BY|HAVING|ORDER BY)\s+|$)/gi)];
     if(parts.length>=2&&!/\b(?:UNION|LIMIT|EXCEPT|INTERSECT)\b/i.test(sql)){
       const labels={'FROM':'Nguồn dữ liệu','WHERE':'Điều kiện giữ dòng','GROUP BY':'Gom các dòng theo','HAVING':'Điều kiện giữ nhóm','SELECT':'Kết quả cần lấy','ORDER BY':'Thứ tự trả về'};
       const trace=[];
       for(const [tag,label] of Object.entries(labels)){
         const part=parts.find(m=>m[1].toUpperCase()===tag);
         if(part)trace.push(label+' → '+(part[2]==='*'?'tất cả các cột':part[2]));
       }
       steps.unshift(...trace);
     }
   }
   if(fd?.kind==='closure'&&pick!==q.answer&&/^[{A-Z, }\s]+$/.test(choice)){
     const missing=[...fd.value].filter(c=>!choice.includes(c)),extra=[...choice].filter(c=>/[A-Z]/.test(c)&&!fd.value.includes(c));
     if(missing.length)steps.push('Phương án bạn chọn còn thiếu '+missing.join(', ')+'.');
     if(extra.length)steps.push('Chưa có căn cứ để thêm '+extra.join(', ')+'.');
   }
   const letter=i=>String.fromCharCode(65+i);
   const line=(title,i,v)=>'<div class="answerLine"><b>'+title+' '+letter(i)+'</b> '+esc(v)+'</div>';
   return '<details open class="quizGuide"><summary>Lời giải · '+letter(q.answer)+'</summary>'+
    line('Đáp án',q.answer,answer)+(Number.isInteger(pick)&&pick!==q.answer?line('Bạn chọn',pick,choice):'')+
    '<ol>'+steps.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>'+
    (fd?.kind==='keys'?'<div class="keyChecks">'+fd.checks.map(({i,fits,why})=>'<div class="'+(fits?'fits':'')+'"><b>'+letter(i)+' · '+esc(opts[i])+'</b><span>'+esc(why)+'</span></div>').join('')+'</div>':'')+'</details>';
 };
})();
