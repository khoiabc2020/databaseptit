(() => {
  const parts = [
    ['ERD', 5],
    ['Phụ thuộc hàm và bao đóng', 10],
    ['Đại số quan hệ', 5],
    ['Khóa và chuẩn hóa', 5],
    ['Ánh xạ sang lược đồ quan hệ', 5],
  ];

  function group(q) {
    if (q._bank === 'hutech356' && q.id === 245) return 1;
    const prompt = (q.question || q.content || '').replace(/<[^>]+>/g, ' ');
    if (q._bank === 'anhxa') return 4;
    if (studyRank(q) === 1) {
      if (/phụ thuộc hàm|bao đóng|functional dependenc|\bF\s*=\s*\{/i.test(prompt))
        return /tìm khóa|khóa ứng viên|siêu khóa|chuẩn hóa|BCNF/i.test(prompt) ? 3 : 1;

      const erContext = q.svg || q.diagramRows?.length || /\bERD?\b|thực thể|mối kết hợp|quan hệ ba ngôi|ISA|(?:mỗi |có nhiều |tối đa ).*(?:mỗi |có nhiều |tối đa )/i.test(prompt);
      if (!erContext) return -1;
      if (q.diagramRows?.length || /ánh xạ|chuyển sang|chuyển từ|triển khai|khóa ngoại|foreign key|CREATE TABLE|biểu diễn bằng bảng/i.test(prompt) ||
          /(?:lược đồ|mô hình) quan hệ/i.test(prompt) && /(?:PK|FK|PRIMARY KEY)/i.test((q.options || q.answers).join(' '))) return 4;
      return 0;
    }
    if (studyRank(q) === 4) return 2;
    if (studyRank(q) === 3 || studyRank(q) === 2 && /khóa|khoá|phủ tối thiểu|dư thừa/i.test(prompt)) return 3;
    if (studyRank(q) === 2) return 1;
    return -1;
  }

  function ordered(pool, seed) {
    const result = [...pool];
    let x = seed;
    for (let i = result.length - 1; i > 0; i--) {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
      const j = x % (i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function build(pool, local) {
    const buckets = parts.map(() => []);
    for (const q of pool) {
      const options = q.options || q.answers;
      const hasLocalDiagram = q.svg || q.diagramRows?.length || q.images?.length || q.localImgs?.length;
      const prompt = (q.question || q.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const refersToFigure = /\bhình\s+(?:bên\b|ở\s+trên|bên\s+trên|trên\b|dưới\b|sau\s+đây)|\b(?:sơ đồ|erd|lược đồ)\s+(?:ở\s+trên|bên\s+trên|phía\s+trên)|\bcâu\s+(?:trước|trên)\b/iu.test(prompt);
      if (refersToFigure && !hasLocalDiagram) continue;
      if (q.variant || q.unverified || q.hasBrokenImg && !hasLocalDiagram || /\b(?:src|href)=["']https?:/i.test(q.content || '') && !hasLocalDiagram ||
        !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= options?.length || !options?.every(v => String(v).trim())) continue;
      const part = group(q);
      if (part >= 0) buckets[part].push(q);
    }
    const bank = buckets.map((items, i) => ordered(items, 64277 + i));
    const sql = new Map();
    for (const item of local.map(cleanPTIT)) {
      const [label] = item.body.split('\n');
      const match = label.match(/^(SQL(\d\d)\d\d) · (CREATE|INSERT|UPDATE|SELECT) · (.+)$/);
      const pack = match && ptPack(item);
      if (!pack || !pack.seed || (match[3] === 'CREATE' ? !pack.ddl || !pack.key :
        !pack.want || match[3] !== 'SELECT' && !pack.target)) continue;
      const [, id, domain, type, difficulty] = match;
      if (!sql.has(domain)) sql.set(domain, []);
      sql.get(domain).push({ ...item, id, pack, type, difficulty });
    }
    const domains = [...sql.keys()].sort();
    const schedules = domains.map((domain, i) => {
      const set = ordered(sql.get(domain), 93519 + i);
      return [
        ...set.filter(x => x.type === 'CREATE').slice(0, 1),
        ...set.filter(x => x.type === 'INSERT').slice(0, 1),
        ...set.filter(x => x.type === 'UPDATE').slice(0, 1),
        ...set.filter(x => x.type === 'SELECT' && x.difficulty !== 'Khó').slice(0, 4),
        ...set.filter(x => x.type === 'SELECT' && x.difficulty === 'Khó').slice(0, 1),
      ];
    });
    const published = window.courseTheory;
    const reserved = new Set(published?.flat());
    const id = q => q._bank + ':' + q._key;
    const byId = new Map(bank.flat().map(q => [id(q), q]));
    const spare = bank.map(items => items.filter(q => !reserved.has(id(q))));
    if (published?.length === 10) {
      return published.map((ids, i) => {
        let start = 0;
        const theory = parts.flatMap(([examGroup, count], group) => {
          const questions = ids.slice(start, start + count);
          start += count;
          return questions.flatMap(key => {
            const q = byId.get(key) || spare[group].shift();
            return q ? [{ ...q, examGroup }] : [];
          });
        });
        return { theory, sql: schedules[i] || [] };
      });
    }
    return Array.from({ length: 10 }, (_, i) => ({
      theory: bank.flatMap((items, k) => {
        const [name, count] = parts[k];
        return items.slice(i * count, (i + 1) * count).map(q => ({ ...q, examGroup: name }));
      }),
      sql: schedules[i] || [],
    }));
  }

  function draw(items, count = items.length) {
    const picked = [...items];
    for (let i = 0; i < count; i++) {
      const j = i + Math.floor(Math.random() * (picked.length - i));
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    return picked.slice(0, count);
  }

  function random(sets) {
    const complete = sets.filter(set => set.theory.length === 30 && set.sql.length === 8);
    const groups = parts.map(([name]) => complete.flatMap(set => set.theory.filter(q => q.examGroup === name)));
    if (!complete.length || groups.some((items, i) => items.length < parts[i][1])) return null;
    const [source] = draw(complete, 1);
    // Keep one coherent SQL schema and keep the progression to the advanced SELECT.
    const sql = [...source.sql.slice(0, 3), ...draw(source.sql.slice(3, 7)), source.sql[7]];
    return { theory: groups.flatMap((items, i) => draw(items, parts[i][1])), sql };
  }

  function check(pack, sql, grade) {
    return new Promise(resolve => {
      const worker = new Worker('offline-worker.js?v=4');
      let timer;
      const finish = result => {
        clearTimeout(timer);
        worker.terminate();
        resolve(result);
      };
      timer = setTimeout(() => finish({ error: 'MySQL quá thời gian xử lý.', retryable: true }), 15000);
      worker.onmessage = e => finish(e.data);
      worker.onerror = () => finish({ error: 'Không kết nối được trình chấm MySQL.', retryable: true });
      worker.postMessage({ ...pack, sql, grade });
    });
  }
  window.courseExam = { group, build, check, parts, random };
})();

