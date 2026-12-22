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
assert.equal(courseTheory.length,10);
assert.equal(new Set(courseTheory.flat()).size,300,'repeated or missing exam question');
for(const exam of courseTheory){
 assert.equal(exam.length,30);
 for(const id of exam)assert.ok(visibleIds.has(id),'exam points to retired question '+id);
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
