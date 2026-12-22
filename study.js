(function () {
  const topics = ['Nhập môn CSDL','ERD và ánh xạ','Phụ thuộc hàm','Chuẩn hóa','Đại số quan hệ','SQL cơ bản','SQL nâng cao','Giao dịch và an toàn'];
  const icons = [
    'M3 5C3 1 21 1 21 5S3 9 3 5V19C3 23 21 23 21 19V5M3 12C3 16 21 16 21 12',
    'M2 3H10V9H2ZM14 15H22V21H14ZM6 9V18H14M14 6H18V15',
    'M2 6H19L16 3M19 6L16 9M22 18H5L8 15M5 18L8 21',
    'M3 3H21V21H3ZM3 9H21M3 15H21M10 3V21',
    'M11 12A5 5 0 1 1 1 12A5 5 0 1 1 11 12M23 12A5 5 0 1 1 13 12A5 5 0 1 1 23 12M9 3H15M9 21H15',
    'M7 6L1 12L7 18M17 6L23 12L17 18M14 4L10 20',
    'M2 20H22M5 16V12M12 16V4M19 16V8',
    'M12 2L21 6V12Q20 19 12 22Q4 19 3 12V6ZM8 12L11 15L16 9'
  ];
  function rank(q) {
    const c = q.category || '', text = stem(q);
    if (q._bank === 'ptit250' && q.id === 158) return 6;
    // Reviewed prompts whose imported category does not match the tested concept.
    if (q._bank === 'ptit250' && q.id === 131) return 2;
    if (q._bank === 'ptit250' && q.id === 55) return 3;
    if (q._bank === 'hutech356') {
      if ([26,118,294,302].includes(q.id)) return 0;
      if ([35,143,146,232,234,237,241].includes(q.id)) return 2;
      if ([63,67,157,159,165,170,256,312].includes(q.id)) return 3;
      if ([135,148,328,330].includes(q.id)) return 4;
      if (q.id === 187) return 6;
    }
    if (q._bank === 'hutech356' && q.id === 16) return 0;
    if (/^SQL|^Ngôn ngữ SQL/i.test(c)) {
      if (/\bGRANT\b|\bREVOKE\b|\bDCL\b|cấp (?:lại )?quyền|thu hồi quyền/i.test(text)) return 7;
      if (/đại số quan hệ|phép chiếu π|phép chọn σ/i.test(text) && !/mệnh đề SQL|truy vấn SQL/i.test(text)) return 4;
      if (/gom nhóm|ghép dòng|đếm (?:số )?(?:dòng|thuê bao)|\bCOUNT\s*\(/i.test(text)) return 6;
    }
    if(q._bank==='erd143'){
      if(/đại số quan hệ|relational algebra/i.test(text))return 4;
      if(/\b[123]NF\b|BCNF|dạng chuẩn|normal form|phân rã|decomposition|kh[oó][áa] ứng viên|candidate key|superkey|siêu khóa/i.test(text))return 3;
      if(/phụ thuộc hàm|functional dependenc|bao đóng|attribute closure|\bFDs?\b|\bF\d?\s*=\s*\{/i.test(text))return 2;
      return 1;
    }
    if(/ERD|^ER |Mô hình|Ánh xạ/i.test(c))return 1;
    if(/Tổng quan|DBMS|Kiến trúc/i.test(c))return 0;
    if(/Phụ thuộc|Chuẩn hóa/i.test(c))return q._bank==='chuanhoa'||/chuẩn|[12345]NF|BCNF|phân rã|tách lược đồ/i.test(text)?3:2;
    if(/Đại số/i.test(c))return 4;
    if(/SQL|truy vấn/i.test(c))return /JOIN|GROUP BY|HAVING|EXISTS|UNION|INTERSECT|EXCEPT|TRIGGER|PROCEDURE|lồng|truy vấn con|hàm tổng|OVER\s*\(/i.test(text)||c==='SQL P4'?6:5;
    return 7;
  }
  function stem(q) {
    return (q.question || q.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  }

  const sections = [
    [
      ['Khái niệm CSDL và DBMS', /quản trị|DBMS|cơ sở dữ liệu là|hệ CSDL|phần mềm|tập tin/i],
      ['Kiến trúc và độc lập dữ liệu', /kiến trúc|lược đồ ngoài|mức ngoài|mức trong|mô hình trong|mức quan niệm|độc lập/i],
    ],
    [
      ['Thực thể và thuộc tính', /thuộc tính|thực thể|entity/i],
      ['Mối kết hợp và lực lượng', /kết hợp|liên kết|lực lượng|cardinality|bậc|ngôi/i],
      ['Thực thể yếu và EER', /thực thể yếu|weak entity|phân cấp|kế thừa|chuyên biệt|tổng quát|\bISA\b/i],
      ['Ánh xạ sang bảng', /ánh xạ|lược đồ quan hệ|chuyển.{0,45}quan hệ|khóa ngoại|CREATE TABLE/i],
    ],
    [
      ['Định nghĩa và tiên đề Armstrong', /luật|tiên đề|Armstrong|phản xạ|tăng trưởng|bắc cầu|định nghĩa|mọi cặp bộ/i],
      ['Tính bao đóng', /bao đóng|closure|[⁺]/i],
      ['Suy diễn và tương đương', /suy ra|suy diễn|suy được|tương đương|thuộc F|phụ thuộc hàm nào/i],
      ['Phủ tối thiểu và thuộc tính thừa', /phủ|dư thừa|thuộc tính thừa|tối thiểu/i],
      ['Khóa ứng viên và siêu khóa', /tìm (?:các |tất cả )?kh[oó][aá]|kh[oó][aá] (?:ứng viên|của R|của B)|siêu khóa|candidate key|superkey/i],
    ],
    [
      ['Khóa ứng viên và siêu khóa', /kh[oó][aá]|superkey|candidate key/i],
      ['Dạng chuẩn 1NF đến BCNF', /dạng chuẩn|\b[12345]NF\b|BCNF|normal form|bộ phận|bắc cầu/i],
      ['Phân rã và kiểm tra Chase', /phân rã|phân tách|tách|bảo toàn|mất mát|Chase|lossless/i],
    ],
    [
      ['Phép chọn, chiếu, đổi tên', /phép chọn|phép chiếu|đổi tên|\bselect\b|[σπρ]/i],
      ['Phép tập hợp và tích Descartes', /hợp|giao|hiệu|Descartes|tích đề|[∪∩×]/i],
      ['Phép kết và phép chia', /phép (?:kết|nối|chia)|\bJOIN\b|[⋈÷]/i],
      ['Biểu thức và tối ưu truy vấn', /cây|tương đương|biến đổi|tối ưu|thứ tự phép toán/i],
    ],
    [
      ['Định nghĩa bảng và ràng buộc', /\b(?:CREATE|ALTER|DROP|DDL|PRIMARY KEY|FOREIGN KEY)\b|ràng buộc|khai báo/i],
      ['Thêm, sửa, xóa dữ liệu', /\b(?:INSERT|UPDATE|DELETE|DML)\b|thêm|cập nhật|xóa/i],
      ['SELECT và biểu thức', /\bSELECT\b|truy xuất/i],
      ['Lọc, NULL, DISTINCT và sắp xếp', /\b(?:WHERE|DISTINCT|LIKE|BETWEEN|ORDER BY|NULL)\b|lọc|sắp xếp/i],
    ],
    [
      ['Kết bảng', /\bJOIN\b|kết bảng|nối bảng|ghép dòng/i],
      ['Gom nhóm và tổng hợp', /\b(?:GROUP BY|HAVING|COUNT|SUM|AVG|MAX|MIN)\b|gom nhóm|đếm|tổng hợp/i],
      ['Truy vấn con và phép tập hợp', /\b(?:EXISTS|IN|UNION|INTERSECT|EXCEPT)\b|lồng|truy vấn con/i],
      ['CTE, hàm cửa sổ, view và thủ tục', /\b(?:CTE|OVER|WITH|VIEW|TRIGGER|PROCEDURE)\b|thủ tục|cửa sổ/i],
    ],
    [
      ['Toàn vẹn và chỉ mục', /toàn vẹn|chỉ mục|index/i],
      ['Giao dịch, khóa và khôi phục', /giao dịch|ACID|COMMIT|ROLLBACK|deadlock|khóa đọc|khóa ghi|khôi phục/i],
      ['Phân quyền và bảo mật', /GRANT|REVOKE|DCL|quyền|bảo mật|truy cập/i],
    ],
  ];

  function sectionIndex(q, topic) {
    if (topic === 1 && q._bank === 'anhxa') return 3;
    const text = stem(q);
    const group = sections[topic];
    // Prefer the most specific matching section when a prompt uses several concepts.
    const index = group.findLastIndex(([, pattern]) => pattern.test(text));
    return index < 0 ? group.length : index;
  }

  window.studyOrder = items => items.map(question => {
    const topic = rank(question);
    const section = sectionIndex(question, topic);
    const difficulty = { Easy: 0, Medium: 1, Hard: 2 }[question.difficulty] ?? 1;
    return { question, topic, section, difficulty };
  }).sort((a, b) => a.topic - b.topic || a.section - b.section || a.difficulty - b.difficulty)
    .map(item => item.question);
  window.studySection = q => {
    const topic = rank(q);
    return sections[topic][sectionIndex(q, topic)]?.[0] || topics[topic];
  };
  window.studyRank=rank;
  window.studyTopic=q=>topics[rank(q)];
  window.topicCards=(pool,active,getState)=>{
    const total=topics.map(()=>0), correct=topics.map(()=>0);
    for(const q of pool){
      const i=rank(q);total[i]++;
      if(getState(q).correct===true)correct[i]++;
    }
    return '<div class="study-path">'+topics.map((name,i)=>`
      <button data-topic="${name}" aria-pressed="${active===name}" style="--tone:${[216,173,264,327,29,202,238,151][i]}">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>
        <span><b>${name}</b><small>${correct[i]}/${total[i]} câu đúng</small></span>
        <progress max="${total[i]||1}" value="${correct[i]}"></progress>
      </button>`).join('')+'</div>';
  };
})();
