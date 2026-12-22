async function execute(p,sql){
 const r=await fetch('/api/mysql',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sql,seed:p.seed,tables:p.tables,ddl:p.ddl,target:p.target,procedure:p.procedure})});
 const data=await r.json().catch(()=>null);
 if (!r.ok || !data) {
   const error = Error(data?.error || 'Không chạy được MySQL.');
   error.retryable = !data || r.status === 429 || r.status >= 500;
   throw error;
 }
 return data;
}
onmessage=async({data:p})=>{
 try{
 const got=await execute(p,p.sql);
 if(!p.grade)return postMessage({got});
 const want=p.ddl?await execute(p,p.key):p.want||await execute(p,p.key);
 const norm=v=>v==null?null:typeof v==='number'||/^-?(0|[1-9]\d*)\.\d+$/.test(v)?String(+Number(v).toFixed(6)):String(v);
 const ordered=p.ordered||p.ddl;
 function canon(result){
   const keys=[], checks=[];
   for(const row of result.values){
     if(p.ddl&&row[0]==='CHECK'){
       const expr=row[1].replace(/^\((`\w+`) between (-?[\d.]+) and (-?[\d.]+)\)$/i,'(($1 >= $2) and ($1 <= $3))');
       checks.push(JSON.stringify(['CHECK',expr]));
     }else keys.push(JSON.stringify(row.map(norm)));
   }
   return ordered?keys.concat(checks.sort()):keys.sort();
 }
 const a=canon(got),b=canon(want);
 const cols=got.columns.length===want.columns.length&&(!p.strict||got.columns.every((v,i)=>v.toLowerCase()===want.columns[i].toLowerCase()));
 const index=a.findIndex((v,i)=>v!==b[i]);
 const ok=cols&&index===-1&&a.length===b.length;
 let reason='';
 let extraPassed = true;
 if (ok && p.tests?.length) {
  for (const test of p.tests) {
   const actual = await execute({ ...p, ...test }, p.sql);
   const expected = test.want;
   const gotRows = canon(actual);
   const wantRows = canon(expected);
   const sameColumns = actual.columns.length === expected.columns.length &&
    (!p.strict || actual.columns.every((name, i) => name.toLowerCase() === expected.columns[i].toLowerCase()));
   if (!sameColumns || gotRows.length !== wantRows.length || gotRows.some((row, i) => row !== wantRows[i])) {
    extraPassed = false;
    reason = 'Khớp mẫu hiển thị nhưng chưa khớp dữ liệu kiểm thử bổ sung.';
    break;
   }
  }
 }
 if(!cols)reason='Cột cần trả về — '+want.columns.join(', ');
 else if(!ok){
   if(p.ddl){
    const rules=new Set(['PRIMARY KEY','FOREIGN KEY','UNIQUE','CHECK']);
    const gotFields=got.values.filter(row=>!rules.has(row[0]));
    const wantFields=want.values.filter(row=>!rules.has(row[0]));
    const gotNames=gotFields.map(row=>row[0]),wantNames=wantFields.map(row=>row[0]);
    const missingCol=wantNames.find(name=>!gotNames.includes(name));
    const extraCol=gotNames.find(name=>!wantNames.includes(name));
    const changed=wantFields.find(([name,definition])=>gotFields.some(row=>row[0]===name&&row[1]!==definition));
    const missing=b.find(v=>!a.includes(v)),extra=a.find(v=>!b.includes(v));
    if(missingCol)reason='Thiếu cột '+missingCol+'.';
    else if(extraCol)reason='Có thêm cột '+extraCol+'.';
    else if(changed)reason='Định nghĩa cột '+changed[0]+' chưa khớp. Cần '+changed[1]+'.';
    else if(wantNames.some((name,i)=>name!==gotNames[i]))reason='Thứ tự cột cần là '+wantNames.join(', ')+'.';
    else if(missing)reason='Ràng buộc cần có · '+JSON.parse(missing).join(' · ');
    else if(extra)reason='Có thêm ràng buộc · '+JSON.parse(extra).join(' · ');
    else reason='Kiểm tra các ràng buộc lặp hoặc khác thứ tự.';
   }else if(a.length!==b.length)reason='Bạn trả về '+a.length+' dòng, mẫu cần '+b.length+' dòng.';
   else if(ordered)reason='Khác mẫu từ dòng '+(index+1)+'. Kiểm tra giá trị và thứ tự sắp xếp.';
   else reason='Dòng chưa khớp — '+a[index];
 }
 postMessage({got,want:extraPassed ? want : undefined,ok:ok && extraPassed,cols,reason});
 }catch(e){postMessage({error:e.message,retryable:e.retryable===true||e instanceof TypeError})}
}
