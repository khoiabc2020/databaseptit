window.explainFD=q=>{
 if(!['ptit250','chuanhoa','phuthuocham'].includes(q._bank))return;
 const s=q.question.replace(/\s/g,'').replace(/-+>/g,'→').replace(/([A-Z])↔([A-Z])(\([A-Z→,]+\))?/g,'$1→$2,$2→$1');
 const f=s.match(/[A-Z]=\{([A-Z→,;]+)\}/)?.[1]||s.match(/sau:([A-Z→,;]+)Baođóng/)?.[1];
 if(!f)return;
 const rules=f.replace(/;$/,'').split(f.includes(';')?';':',').map(pair=>pair.replaceAll(',','').match(/^([A-Z]+)→([A-Z]+)$/));
 if(!rules.every(Boolean))return;
 const has=(a,b)=>[...b].every(c=>a.includes(c));
 const uniq=a=>[...new Set(a)].sort().join('');
 function close(x,steps){
   let last;
   do{
     last=x;
     for(const [,a,b] of rules){
       if(!has(x,a)||has(x,b))continue;
       const extra=[...b].filter(c=>!x.includes(c)).join('');
       x=uniq(x+b);
       steps?.push('Dùng '+a+' → '+b+', thêm '+extra+'. Tập hiện tại là {'+x+'}.');
     }
   }while(last!==x);
   return uniq(x);
 }
 const x=s.match(/(?:Tính|Baođóngcủa|baođóngcuảtậpthuộctính|baođóngcủatậpthuộctính)[({]?([A-Z]+)[)}]?[⁺+]/)?.[1]||s.match(/[Bb]aođóng[^{}]*\{([A-Z,]+)\}/)?.[1].replaceAll(',','');
 if(x){
   const steps=['Bắt đầu với {'+x+'}. Chỉ dùng quy tắc khi đủ mọi thuộc tính vế trái.'];
   const value=close(x,steps);
   steps.push('Quét lại không thêm được gì nên ('+x+')⁺ = {'+value+'}.');
   return {steps,value,kind:'closure'};
 }
 if(/suyra|suydiễn|dẫnxuất|mệnhđề|phátbiểu|kếtluận|phụthuộc(?:hàm)?nào/i.test(s)&&
    !/dưthừa|phủtốithiểu|vếtráitốithiểu|cóthểbỏ/i.test(s)){
   const steps=[],checks=[];
   q.options.forEach((v,i)=>{
     const neg=/không suy ra|là sai/i.test(v);
     const m=v.replace(/không suy ra/i,'→').replace(/là sai/i,'').replace(/[\s,]/g,'').match(/^([A-Z]+)(?:→|-+>)([A-Z]+)$/);
     if(!m)return;
     const z=close(m[1]);
     const holds=has(z,m[2]);
     const trivial=has(m[1],m[2]);
     const excluded=(s.includes('khôngtầmthường')&&trivial)||(s.includes('chỉgồmmộtthuộctính')&&m[1].length!==1);
     const negativeQuestion=/không(?:được|thể)?(?:suy|dẫnxuất)/.test(s);
     const fits=!excluded&&((holds!==neg)!==negativeQuestion);
     checks.push({i,fits});
     steps.push(String.fromCharCode(65+i)+'. '+v+' · '+m[1]+'⁺ = {'+z+'}. '+(has(z,m[2])?'Chứa đủ '+m[2]+', suy ra được.':'Thiếu '+[...m[2]].filter(c=>!z.includes(c)).join(', ')+', không suy ra được.')+(neg?' Phát biểu đã phủ định kết quả này.':'')+(excluded?(trivial?' Đây là phụ thuộc tầm thường.':' Vế trái có nhiều thuộc tính.'):'')+(fits?' Phù hợp với yêu cầu.':''));
   });
   const valid=checks.filter(check=>check.fits);
   if(steps.length>=2&&valid.length===1&&valid[0].i===q.answer)return {kind:'inference',steps,checks};
 }
 const r=s.match(/[BRQZ]=?[({]([A-Z,]+)[)}]/)?.[1].replaceAll(',','');
 if(!r||r.length>9||!has(r,f.replace(/[^A-Z]/g,''))||!/chuẩn|kh[oó][áa]|BCNF/i.test(s)||/phânrã|khôngphải|tối thiểu/i.test(s))return;
 const all=[''];
 for(const c of r)all.push(...all.map(a=>a+c));
 const keys=[],partial=[],third=[],bc=[];
 for(const a of all.sort((a,b)=>a.length-b.length)){
   if(keys.some(k=>has(a,k)))continue;
   const z=close(a);
   if(has(z,r))keys.push(uniq(a));
   else for(const b of z)if(!a.includes(b))bc.push([a,b]);
 }
 const prime=uniq(keys.join(''));
 for(const [a,b] of bc)if(!prime.includes(b)){
   third.push([a,b]);
   if(keys.some(k=>has(k,a)))partial.push([a,b]);
 }
 const value=partial.length?'1NF':third.length?'2NF':bc.length?'3NF':'BCNF';
 const steps=['Xét tập thuộc tính từ nhỏ đến lớn. Giữ tập có bao đóng bằng R và bỏ các tập chứa khóa đã tìm.'];
 for(const k of keys.slice(0,5)){
   const trace=[];
   close(k,trace);
   steps.push(k+'⁺ = {'+uniq(r)+'}. '+trace.join(' ')+' Kiểm tra tối thiểu bằng cách bỏ từng thuộc tính: '+[...k].map(c=>{const t=k.replace(c,'');return (t||'∅')+'⁺ = '+(close(t)||'∅')}).join(', ')+'.');
 }
 steps.push('Các khóa ứng viên gồm '+keys.join(', ')+'. Thuộc tính thuộc ít nhất một khóa là '+prime+'.');
 if(/khóa/i.test(s)&&!s.includes('chuẩn')&&q.options.every(v=>/^[A-Z,{} ]+(?:\(các khóa đơn\))?$/.test(v))){
   const full=/đầyđủ|tấtcả|tậpkhóa/i.test(s)||q.options.some(v=>v.includes(','));
   const superOnly=/siêukhóa/i.test(s);
   const checks=q.options.map((v,i)=>{
     const sets=v.split('(')[0].replace(/[{} ]/g,'').split(',').map(uniq);
     const reasons=sets.map(t=>{
       const z=close(t),missing=[...r].filter(c=>!z.includes(c)).join('');
       if(missing)return t+'⁺ = {'+z+'}, thiếu '+missing;
       if(keys.includes(t))return t+' là khóa ứng viên';
       return t+' là siêu khóa nhưng chứa khóa nhỏ hơn '+keys.find(k=>has(t,k));
     });
     const absent=full?keys.filter(k=>!sets.includes(k)):[];
     if(absent.length)reasons.push('Còn thiếu khóa '+absent.join(', '));
     return {i,fits:!absent.length&&sets.every(t=>superOnly?has(close(t),r):keys.includes(t)),why:reasons.join('. ')+'.'};
   });
   return {kind:'keys',steps,keys,checks};
 }
 const [a,b]=partial[0]||third[0]||bc[0]||[];
 steps.push('Giả sử giá trị nguyên tử. '+(a?a+' → '+b+' với '+a+'⁺ = {'+close(a)+'} chưa phủ R. ':'')+(
 partial.length?a+' là phần thực sự của khóa '+keys.find(k=>has(k,a))+' và '+b+' ngoài khóa, vi phạm 2NF.':
 third.length?'Không có phụ thuộc bộ phận vào khóa, nhưng '+b+' ngoài khóa nên vi phạm 3NF.':
 bc.length?'Mọi vi phạm BCNF đều có vế phải thuộc khóa nên vẫn đạt 3NF.':
 'Mọi phụ thuộc không tầm thường đều có vế trái là siêu khóa.')+' Dạng chuẩn cao nhất trong bốn mức là '+value+'.');
 return {steps,value,kind:'normal',keys};
};
