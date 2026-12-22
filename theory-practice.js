(()=>{
  const bank=CSDL_DATA.hutech356;
  const questionFor=id=>bank.find(q=>q.id===id);
  function revise(id,question,options,answer,note){
    const q=questionFor(id);
    Object.assign(q,{question,options,answer,note,corrected:true});
  }

  // Clarify questions whose source options overlap or contain transcription errors.
  for(const id of [56,190]){
    const q=questionFor(id);
    revise(id,'Trong SQL, mệnh đề nào thực hiện phép chọn σ để lọc các dòng đầu vào?',q.options,q.options.indexOf('WHERE'),
      'WHERE giữ những dòng thỏa vị từ trước khi gom nhóm. Ví dụ WHERE Diem >= 5 giữ các dòng có điểm đạt. SELECT quyết định các cột và biểu thức trả về.');
  }
  for(const id of [180,326]){
    const q=questionFor(id);
    const options=q.options.map(x=>x.trim());
    if(id===180)options[2]='Chỉ giữ các cột được chỉ định từ quan hệ nguồn.';
    revise(id,'Trong đại số quan hệ, phép chọn σ trả về kết quả nào?',options,q.answer,
      'Phép chọn giữ các bộ thỏa một vị từ và giữ nguyên lược đồ. Ví dụ σ₍Điểm ≥ 5₎ giữ các dòng có điểm từ 5 trở lên. Phép chiếu mới thay đổi tập cột.');
  }
  revise(147,'Cho F = {A → B, C → X, BX → Z}. Phụ thuộc hàm nào suy ra được từ F?',
    ['AB → C','A → Z','B → Z','AC → Z'],3,
    'Từ AC, dùng A → B và C → X để có BX, rồi dùng BX → Z. Vậy (AC)⁺ = {A, B, C, X, Z}. (AB)⁺ = {A, B} thiếu C, A⁺ = {A, B} và B⁺ = {B} đều thiếu Z. Bản nguồn có CB → Z cũng đúng vì C cho X, nên phương án C đã được thay để đề có đúng một đáp án.');

  revise(184,'Trong SQL, ngôn ngữ định nghĩa dữ liệu (DDL) dùng để làm gì?',
    questionFor(184).options,2,
    'CREATE, ALTER và DROP tạo, sửa và xóa cấu trúc. Ví dụ ALTER TABLE thêm hoặc bỏ cột. GRANT và REVOKE thuộc nhóm điều khiển quyền. INSERT, UPDATE và DELETE thay đổi các dòng.');
  revise(245,'Cho F = {X → Z, XY → WP, XY → ZWQ, XZ → R}. Phụ thuộc nào có thuộc tính dư thừa ở vế trái?',
    ['X → Z','XY → WP','XZ → R','XY → ZWQ'],2,
    'Bỏ Z khỏi vế trái XZ. Từ X dùng X → Z rồi XZ → R, vậy X⁺ = {X, Z, R} và vẫn thu được R. Với XY, bỏ Y thì X chỉ cho Z và R, bỏ X thì Y không mở rộng được. Vì vậy không rút được vế trái của hai phụ thuộc bắt đầu bằng XY.');
  revise(249,'Cho R(A, B, C, D, E, G) và F = {AB → C, D → EG, C → A, BE → C, BC → D, CG → BD, ACD → B, CE → AG}. Tập nào không phải là khóa ứng viên?',
    ['CG','CD','AB','CE'],2,
    '(AB)⁺ = {A, B, C}, thiếu D, E, G. Từ CG suy ra BD, rồi D cho EG và C cho A. CD có G nhờ D → EG nên tiếp tục áp dụng CG → BD. CE có G nhờ CE → AG nên cũng dùng được CG → BD. Ba tập CG, CD, CE đều phủ R và không thể bỏ một thuộc tính.');
  revise(250,'Cho Ω = {A, B, C, D, E, G} và F = {B → C, C → B, A → GD}. Tập nào dưới đây là một khóa ứng viên?',
    questionFor(250).options,0,
    'A và E vắng ở mọi vế phải nên bắt buộc có. (AE)⁺ = {A, D, E, G}. Thêm C sinh B, thêm B sinh C. Hai khóa ứng viên là ACE và ABE. Trong bốn phương án chỉ ACE là khóa.');
  revise(256,'Cho Ω = {A, B, C, D, E, F}, Ω₁ = {A, B, D, E}, Ω₂ = {A, C, D, F}, Ω₃ = {B, C, E, F} và tập phụ thuộc {A → B, F → E}. Kết luận nào đúng về tính không mất thông tin của phép tách?',
    ['Không thể kết luận dù đã chạy Chase đến điểm dừng.','Phải có mọi hàng toàn ký hiệu a mới là phép tách không mất thông tin.','Phép tách không mất thông tin.','Phép tách mất thông tin.'],2,
    'Hàng Ω₂ ban đầu có a ở A, C, D, F. Hai hàng Ω₁ và Ω₂ trùng a ở cột A, nên đồng nhất cột B thành a. Hai hàng Ω₂ và Ω₃ trùng a ở F, nên đồng nhất cột E thành a. Hàng Ω₂ giờ toàn a, đủ kết luận phép tách không mất thông tin.');
  for(const id of [266,356]){
    const q=questionFor(id);
    revise(id,'Cho Ω = {A, B, C, D, E, G, H} và F = {C → AB, D → E, B → G}. Tập nào là khóa ứng viên của Ω?',q.options,q.answer,
      'C, D, H không xuất hiện ở vế phải nên nằm trong mọi khóa. Từ CDH, C cho A và B, D cho E, rồi B cho G. CDH phủ Ω và là khóa ứng viên duy nhất.');
  }

  for(const id of [23,96]){
    const q=questionFor(id);
    const options=q.options.slice();
    options[0]='Tập các khung nhìn dành riêng cho từng nhóm người dùng.';
    revise(id,'Trong kiến trúc ba mức của DBMS, mức trong mô tả gì?',options,q.answer,
      'Mức trong mô tả cách DBMS lưu và truy cập dữ liệu ở mức vật lý, ví dụ tổ chức tệp, trang và chỉ mục. Khung nhìn người dùng thuộc mức ngoài, còn cấu trúc logic chung nằm ở mức quan niệm.');
  }
  const chapter=CSDL_DATA.theory.find(t=>t.id==='m_ch7');
  chapter.md=chapter.md.split('\n### 2. Hướng dẫn giải')[0]
    .replace(/Trong file PDF 356 câu trắc nghiệm[^\n]*/,'Phần này tập hợp kiến thức và các câu luyện từ bộ đề 356 câu. Một số câu được chỉnh lại cách diễn đạt hoặc phương án để có thể tự chấm.')
    .replace('**KHÔNG chấp nhận liên kết nhiều-nhiều (N:N)**','liên kết N:N có thể biểu diễn qua kiểu bản ghi trung gian và hai liên kết 1:N')
    .replace('**mật khẩu** (chỉ hệ thống và người dùng biết)','**mật khẩu** (hệ thống dùng giá trị băm có muối để kiểm chứng)')
    +'\n### 2. Luyện câu tính toán\n\n### 3. Luyện câu lý thuyết đã đính chính\n';

  const chaseTable='<div class="scrolltable"><table aria-label="Bảng Chase của câu 256">'+
    '<thead><tr><th>Hàng</th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th><th>F</th></tr></thead>'+
    '<tbody><tr><th>Ω₁</th><td>aₐ</td><td>aᵦ</td><td>b₁C</td><td>aᴅ</td><td>aₑ</td><td>b₁F</td></tr>'+
    '<tr><th>Ω₂ ban đầu</th><td>aₐ</td><td>b₂B</td><td>a꜀</td><td>aᴅ</td><td>b₂E</td><td>aꜰ</td></tr>'+
    '<tr><th>Ω₃</th><td>b₃A</td><td>aᵦ</td><td>a꜀</td><td>b₃D</td><td>aₑ</td><td>aꜰ</td></tr>'+
    '<tr><th>Ω₂ sau Chase</th><td>aₐ</td><td><b>aᵦ</b></td><td>a꜀</td><td>aᴅ</td><td><b>aₑ</b></td><td>aꜰ</td></tr></tbody></table></div>';

  window.mountTheoryPractice=(prose, esc)=>{
    const groups=[
      [[147],[245],[249],[250],[256],[266,356]],
      [[4],[10],[14],[56,190],[82],[131],[149],[180],[184],[191],[261,351],[166]]
    ];
    const headings=[...prose.querySelectorAll('h3')].filter(h=>/^([23])\. Luyện câu/.test(h.textContent));
    headings.forEach((heading,index)=>{
      const section=document.createElement('section');
      section.className='theoryExercises';
      section.innerHTML=groups[index].map(ids=>{
        const q=questionFor(ids[0]);

        return '<article class="theoryExercise"><h4>Câu '+ids.join(' và ')+'</h4><p>'+esc(q.question)+'</p>'+
          '<ol type="A">'+q.options.map(option=>'<li>'+esc(option)+'</li>').join('')+'</ol>'+
          '<div class="exerciseSolution">'+quizGuide({...q,_bank:'hutech356'},esc).replace('<details open','<details').replace('</details>',(q.id===256?chaseTable:'')+'</details>')+'</div>'+
          '<a href="#/quiz/hutech356%3A'+q.id+'">Làm câu này trong Trắc nghiệm →</a></article>';
      }).join('');
      heading.after(section);
    });
  };
})();
