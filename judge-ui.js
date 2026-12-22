function renderJudgeResult(target,result,title,ddl){
 const kinds=new Set(['PRIMARY KEY','FOREIGN KEY','UNIQUE','CHECK']);
 const table=(label,columns,rows)=>{
  const heading=document.createElement('h4');heading.textContent=label;
  target.append(heading);
  if(!rows.length){
   const empty=document.createElement('p');
   empty.className='judge-empty';empty.textContent=columns.length?'Không có dòng kết quả.':'Câu lệnh không trả về bảng dữ liệu.';
   target.append(empty);return;
  }
  const wrap=document.createElement('div'),tb=document.createElement('table');
  wrap.className='judge-table';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',label);
  const head=tb.createTHead().insertRow(),body=tb.createTBody();
  for(const column of columns){
   const th=document.createElement('th');th.scope='col';th.textContent=column;head.append(th);
  }
  for(const row of rows.slice(0,100)){
   const tr=body.insertRow();
   for(const value of row){
    const td=tr.insertCell();
    td.textContent=value??'NULL';
    if(value==null)td.className='judge-null';
   }
  }
  wrap.append(tb);target.append(wrap);
 };
 if(!ddl){
  const count=result.values.length;
  table(title+' · '+count+' dòng'+(count>100?' · Hiện 100 dòng đầu':''),result.columns,result.values);
  return;
 }
 const columns=result.values.filter(row=>!kinds.has(row[0])).map(([name,definition],index)=>[index+1,name,definition]);
 const constraints=result.values.filter(row=>kinds.has(row[0]));
 table('Cấu trúc cột',['STT','Tên cột','Định nghĩa'],columns);
 table('Ràng buộc',['Loại','Định nghĩa'],constraints);
}


const mysqlSelfReview = document.documentElement.dataset.mysql === 'self-review';

function checkSqlSample(draft, key) {
 if (!key?.trim()) return { message: 'Chưa có lời giải mẫu.' };
 if (!draft?.trim()) return { message: 'Nhập SQL để kiểm tra với mẫu.' };
 const normalize = text => formatStudySql(text.trim().replace(/;$/, '').trimEnd());
 const matches = normalize(draft) === normalize(key);
 return matches
  ? { matches, message: 'Khớp với lời giải mẫu.' }
  : { matches, message: 'Khác lời giải mẫu. Cách viết khác vẫn có thể đúng.' };
}
let disposeJudge = null;
function unmountJudge() {
 disposeJudge?.();
 disposeJudge = null;
}
function mountJudge(editor,p){
 unmountJudge();
 const node=document.createElement('div');node.className='judge';(editor.closest('.editArea')||editor).after(node);
 if (mysqlSelfReview) {
  node.innerHTML = '<div></div><small>MySQL 8.4 · So câu lệnh với mẫu</small><section aria-live="polite"></section>';
  const result = node.querySelector('section');
  if (!p?.key?.trim()) {
   result.textContent = 'Chưa có lời giải mẫu.';
   disposeJudge = () => node.remove();
   return;
  }
  const button = document.createElement('button');
  button.className = 'btn primary';
  button.type = 'button';
  button.textContent = 'Kiểm tra với mẫu';
  node.firstElementChild.append(button);
  const controller = new AbortController();
  button.onclick = () => {
   const check = checkSqlSample(editor.value, p.key);
   result.textContent = check.message;
   result.dataset.state = check.matches ? 'ok' : '';
  };
  editor.addEventListener('input', () => {
   result.textContent = '';
   delete result.dataset.state;
  }, { signal: controller.signal });
  disposeJudge = () => {
   controller.abort();
   button.remove();
   node.remove();
  };
  return;
 }
 if(!p){
  node.textContent='Bài này chưa có đủ đề hoặc đáp án để chạy và chấm.';
  disposeJudge=()=>node.remove();
  return;
 }
 node.innerHTML='<div><button class="btn primary">Chạy SQL</button> <button class="btn">Chấm bài</button></div><small></small><details><summary>Xem dữ liệu kiểm thử</summary><pre></pre></details><section aria-live="polite"><strong>Kết quả</strong><p>Chạy truy vấn để xem dữ liệu hoặc chấm bài để đối chiếu với mẫu.</p></section>';
 const engine = location.host === '127.0.0.1:4317' ? 'MySQL 8.4 · cục bộ' : 'MySQL 8.4 · máy chủ';
 node.querySelector('small').textContent=engine+' · '+p.origin+(p.ddl?' · Đối chiếu cột, khóa và biểu thức CHECK':'');
 if(editor.id==='ghDraft'&&!p.simulated)node.querySelector('details').hidden=true;
 node.querySelector('pre').textContent=p.seed||JSON.stringify(p.tables,null,2)||'Tạo bảng trong CSDL trống';
 const view=node.querySelector('section');
 let w,timer;
 const buttons = [...node.querySelectorAll('button')];
 const controller = new AbortController();
 const stop = () => {
  w?.terminate();
  w = null;
  clearTimeout(timer);
  buttons.forEach(button => { button.disabled = false; });
 };
 disposeJudge = () => {
  stop();
  controller.abort();
  editor.onkeydown = null;
  buttons.forEach(button => button.remove());
  node.remove();
 };
 editor.addEventListener('input',()=>{stop();view.replaceChildren();delete view.dataset.state},
  { signal: controller.signal });
 function go(grade){
 if (w) return;
 stop();delete view.dataset.state;const sql=editor.value.trim();
 if(!sql){view.textContent='Nhập SQL trước khi chạy.';return}
 view.textContent='Đang chạy…';
 buttons.forEach(button => { button.disabled = true; });
 w=new Worker('offline-worker.js?v=4');
 timer=setTimeout(()=>{stop();view.textContent='Đã dừng sau 15 giây.'},15000);
 w.onerror=e=>{stop();view.textContent=e.message||'Không kết nối được trình chấm MySQL.'};
 w.onmessage=({data:r})=>{
 stop();
 const message=document.createElement('strong');
 message.className='judge-verdict';
 message.textContent=r.error||(!grade?'Đã chạy':r.ok?'✓ Khớp mẫu':!r.cols?'Khác cột kết quả':'Chưa khớp mẫu');
 view.replaceChildren(message);
 view.dataset.state=r.error||r.ok===false?'bad':'ok';
 if(r.reason){const hint=document.createElement('p');hint.className='judge-reason';hint.textContent=r.reason;view.append(hint)}
 if(r.got)renderJudgeResult(view,r.got,'Kết quả của bạn',p.ddl);
 if(r.want&&!r.ok){
  const expected=document.createElement('details'),summary=document.createElement('summary'),comparison=document.createElement('div');
  expected.className='judge-comparison';summary.textContent='Kết quả mong đợi';
  expected.open=true;expected.append(summary,comparison);view.append(expected);
  renderJudgeResult(comparison,r.want,'Cần đạt',p.ddl);
 }
 };
 w.postMessage({...p,sql,grade})
 }
 buttons.forEach((b,i)=>b.onclick=()=>go(i===1));
 editor.onkeydown=e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();go(e.shiftKey)}};
}
