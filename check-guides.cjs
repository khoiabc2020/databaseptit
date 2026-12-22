global.window=global;
const fs=require('fs');
const assert=require('node:assert/strict');
for(const file of ['data/bundle','practice','quiz-guide','guide-topics','guide-fd','quiz-review','theory-practice','quiz-cleanup'])require('./'+file);
const DATA=CSDL_DATA;
const src=fs.readFileSync('app.js','utf8');
eval(src.slice(src.indexOf('  const quizAliases ='),src.indexOf('  function getItemState')).replace('refreshMarks();','')+'\nglobal.items=getUnifiedPool("all");global.aliases=quizAliases;');
let stats={},bad=[];
for(const q of items){
 const choices=q.options||q.answers;
 const id=q._bank+':'+q._key;
 assert.ok((q.question||q.content)?.trim(),id);
 assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<choices.length,id);
 const normalized=choices.map(option=>option.normalize('NFC').trim().replace(/[.\s]+$/g,'').replace(/\s+/g,' '));
 assert.ok(normalized.every(Boolean),id+' empty option');
 if(!q.optionImages?.flat().some(Boolean)){
   assert.equal(new Set(normalized).size,choices.length,id+' duplicate option');
 }
 const html=quizGuide(q,String,q.answer),k=q.guideId||q._bank+q.id;
 if(!html.includes('<li>'))bad.push(k);
 let fd=explainFD(q);
 if(fd?.checks){
   assert.equal(fd.checks.length,q.options.length,k);
   assert.deepEqual(fd.checks.filter(c=>c.fits).map(c=>c.i),[q.answer],k);
 }
 if(fd?.kind==='closure'&&fd.value!==[...q.options[q.answer]].filter(c=>/[A-Z]/.test(c)).sort().join(''))assert.fail('Bao đóng sai '+k);
 if(fd?.kind==='normal'&&/chuẩn cao nhất|đạt dạng chuẩn nào/i.test(q.question)){
   assert.ok(q.options[q.answer].includes(fd.value),k+' '+fd.value);
 }
 for(let pick=0;pick<(q.options||q.answers).length;pick++) assert.ok(quizGuide(q,String,pick).includes('<li>'),k);
 stats[q._bank]=(stats[q._bank]||0)+1;
}
assert.deepEqual(bad,[]);
assert.ok(items.length > 0);
const visibleIds=new Set(items.map(q=>q._bank+':'+q._key));
for(const [duplicate, retained] of aliases){
 assert.ok(!visibleIds.has(duplicate),duplicate);
 let target=retained;
 const visited=new Set([duplicate]);
 while(aliases.has(target)){
   assert.ok(!visited.has(target),target+' alias cycle');
   visited.add(target);
   target=aliases.get(target);
 }
 assert.ok(visibleIds.has(target),target);
}
require('./data/course-theory-v1');
require('./study');
require('./course-exam');
const questionsById=new Map(items.map(q=>[q._bank+':'+q._key,q]));
const expectedGroups=courseExam.parts.flatMap(([,n],i)=>Array(n).fill(i));
assert.equal(courseTheory.length,10);
assert.equal(new Set(courseTheory.flat()).size,300,'repeated or missing exam question');
for(const exam of courseTheory){
 assert.equal(exam.length,30);
 exam.forEach((id,i)=>{
   assert.ok(visibleIds.has(id),'exam points to retired question '+id);
   assert.equal(courseExam.group(questionsById.get(id)),expectedGroups[i],'wrong exam section '+id);
 });
}
for(const q of items){
 assert.doesNotMatch(q.question||q.content,/\(biến thể \d+\)/i,q._bank+':'+q._key);
}
require('./fd_solver');
const solver=FDSolver;
const schema=solver.parseAttrs('STT,Lop,HoTen,MaSV,Khoa');
const dependencies=solver.parseFDs('STT,Lop -> HoTen; MaSV -> HoTen; Lop -> Khoa',schema);
const fullyDetermines=(lhs,rhs)=>{
 const determines=attrs=>solver.closure(attrs,dependencies).includes(rhs);
 return determines(lhs)&&lhs.every((_,index)=>!determines(lhs.filter((_,i)=>i!==index)));
};
const alternatives=[[['STT','Lop'],'HoTen'],[['STT','Lop'],'Khoa'],[['MaSV','Lop'],'HoTen'],[['MaSV','Lop'],'Khoa']];
assert.deepEqual(alternatives.map(([lhs,rhs])=>fullyDetermines(lhs,rhs)),[true,false,false,false]);
console.log(items.length,stats);

function auditKeys(items) {
  let checked = 0;
  for (const q of items) {
    const plain = (s) =>
      s
        .replace(/<[^>]+>/g, '')
        .replace(/\s/g, '')
        .replace(/-+>/g, '→')
        .replace(/([A-Z])↔([A-Z])(\([A-Z→,]+\))?/g, '$1→$2,$2→$1');
    const p = plain(q.question || q.content);
    const f = p.match(/F=\{([A-Z,;→]+)\}/)?.[1];
    if (!f) continue;
    const seed =
      p.match(/(?:Tính|[Bb]aođóng(?:của)?(?:tậpthuộctính)?|^.*\}\.)(?:\()?([A-Z]+)\)?\^?[⁺+]/)?.[1] ||
      p.match(/[Bb]aođóng[^{}]*\{([A-Z,]+)\}/)?.[1]?.replaceAll(',', '');
    const attrs = p.match(/(?:[QRB]|Ω)=?[({]([A-Z,]+)[)}]/)?.[1]?.replaceAll(',', '');
    const universe = [...new Set((f + (seed || '')).replace(/[^A-Z]/g, ''))].join('');
    const schema = attrs || universe;
    if (!schema || schema.length > 10 || /Táchthành|phânrã|táchthành/.test(p)) continue;
    if ([...universe].some((a) => !schema.includes(a))) continue;
    // Each bit represents one attribute in the schema.
    const bits = (s) => [...s].reduce((n, a) => n | (1 << schema.indexOf(a)), 0);
    const rules = f
      .split(f.includes(';') ? ';' : ',')
      .filter(Boolean)
      .map((x) => x.replaceAll(',', '').split('→').map(bits));
    const all = (1 << schema.length) - 1;
    function close(n) {
      let old;
      do {
        old = n;
        for (const [x, y] of rules) if ((x & n) === x) n |= y;
      } while (old !== n);
      return n;
    }
    const sets = Array.from({ length: all + 1 }, (_, i) => i);
    const keys = sets.filter(
      (x) => close(x) === all && ![...schema].some((a) => x & bits(a) && close(x ^ bits(a)) === all),
    );
    const prime = keys.reduce((x, y) => x | y, 0);
    // Enumerate all determinants, including dependencies implied by F.
    let nf = 4;
    for (const x of sets) {
      const z = close(x);
      if (z === all || z === x) continue;
      nf = Math.min(nf, 3);
      if (z & ~(x | prime)) nf = Math.min(nf, keys.some((k) => (k & x) === x) ? 1 : 2);
    }
    const options = (q.options || q.answers).map(plain);
    let valid;
    if (seed && options.every((s) => /^[A-Z{},]+$/.test(s))) {
      valid = options.map((s) => {
        const a = s.replace(/[{},]/g, '');
        return [...a].every((x) => schema.includes(x)) && bits(a) === close(bits(seed));
      });
    } else if (/chuẩn/i.test(p) && options.every((s) => /BCNF|[123]NF/.test(s))) {
      const target = p.includes('đầutiên') ? nf + 1 : nf;
      valid = options.map((s) => s.match(/BCNF|[123]NF/)[0] === (target === 4 ? 'BCNF' : target + 'NF'));
    } else if (/đầyđủ|tậpkhóa/i.test(p) && options.every((s) => /^[A-Z{},]+$/.test(s))) {
      valid = options.map((s) => {
        const choices = s.replace(/[{}]/g, '').split(',').map(bits);
        return choices.length === keys.length && keys.every((k) => choices.includes(k));
      });
    } else if (/khóa|khoá/i.test(p) && options.every((s) => /^[A-Z{}]+$/.test(s))) {
      valid = options.map((s) => {
        const n = bits(s.replace(/[{}]/g, ''));
        return p.includes('siêukhóa')
          ? close(n) === all && (!p.includes('khôngphải') || !keys.includes(n))
          : keys.includes(n) !== p.includes('khôngphải');
      });
    } else continue;
    checked++;
    assert.deepEqual(
      valid.flatMap((v, i) => (v ? [i] : [])),
      [q.answer],
      q._bank + ':' + q._key + ' must have exactly one mathematically correct option',
    );
  }
  console.log('Verified closures, keys and normal forms:', checked);
}
auditKeys(items);
