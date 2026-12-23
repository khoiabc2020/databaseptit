function compactStudyExpressions(sql) {
 // Protect strings, identifiers and comments while measuring each expression.
 const lex = /--[^\r\n]*|#[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:''|\\[\s\S]|[^'\\])*'|"(?:""|\\[\s\S]|[^"\\])*"|\x60(?:\x60\x60|[^\x60])*\x60|\[(?:\]\]|[^\]])*\]|\s+|[A-Za-z_][\w$]*|./g;
 const tokens = [...sql.matchAll(lex)];
 const groups = [];
 const edits = [];
 for (let i = 0; i < tokens.length; i++) {
  const [token] = tokens[i];
  if (token === '(') {
   groups.push({ i, safe: true });
   continue;
  }
  if (/^(?:--|#|\/\*)/.test(token) || /^(?:SELECT|VALUES|WITH|UNION|INTERSECT|EXCEPT)$/i.test(token) ||
      (!/^\s+$/.test(token) && token.includes('\n'))) {
   for (const group of groups) group.safe = false;
  }
  if (token !== ')' || !groups.length) continue;
  const group = groups.pop();
  const open = tokens[group.i].index;
  const end = tokens[i].index + 1;
  const head = sql.slice(sql.lastIndexOf('\n', open) + 1, open);
  if (!group.safe || !/[\w$]$/.test(head) || !sql.slice(open, end).includes('\n')) continue;
  const compact = tokens.slice(group.i, i + 1).map(([part], index, parts) => {
   if (!/^\s+$/.test(part)) return part;
   return parts[index - 1]?.[0] === '(' || parts[index + 1]?.[0] === ')' ? '' : ' ';
  }).join('');
  const tail = /^[^\n]*/.exec(sql.slice(end))[0];
  if (head.length + compact.length + tail.length > 96) continue;
  while (edits.length && edits.at(-1).start > open) edits.pop();
  edits.push({ start: open, end, compact });
 }
 for (let i = edits.length - 1; i >= 0; i--) {
  const { start, end, compact } = edits[i];
  sql = sql.slice(0, start) + compact + sql.slice(end);
 }
 return sql;
}

function layOutStudySql(sql) {
 // Keep multiline literals and comments exactly as the formatter emitted them.
 const tokens = /--[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|\\[\s\S]|[^'\\])*'|"(?:\"\"|\\[\s\S]|[^"\\])*"|\x60(?:\x60\x60|[^\x60])*\x60|\[(?:\]\]|[^\]])*\]/g;
 if ([...sql.matchAll(tokens)].some(([token]) => token.includes('\n'))) return sql;

 const lines = sql.split('\n');
 const output = [];
 for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const clause = /^( *)(SELECT(?: DISTINCT| ALL)?|FROM|WHERE|HAVING|GROUP BY|ORDER BY|LIMIT|OFFSET)$/.exec(line);
  if (!clause) {
   output.push(line);
   continue;
  }
  const [, indent, keyword] = clause;
  const nestedIndent = indent + '  ';
  const matchesIndent = value => value?.startsWith(nestedIndent) && !/\s/.test(value[nestedIndent.length] || ' ');
  const items = [];
  const isList = /^(?:SELECT|GROUP BY|ORDER BY)/.test(keyword);
  let j = i + 1;
  while (matchesIndent(lines[j])) {
   const part = lines[j].trim();
   if (/^(?:\(|--|#|\/\*)/.test(part)) break;
   items.push(part);
   j++;
   if (!isList || !part.endsWith(',')) break;
  }
  const lineWithItems = line + ' ' + items.join(' ');
  const complete = items.length && !items.at(-1).endsWith(',') &&
      (isList ? !matchesIndent(lines[j]) : true);
  if (complete && lineWithItems.length <= 88) {
   output.push(lineWithItems);
   i = j - 1;
  } else {
   output.push(line);
  }
 }
 return output.join('\n');
}

function formatStudySql(sql, language = 'mysql') {
 if (!sql || !window.sqlFormatter) return sql || '';
 const options = {
  language, keywordCase: 'upper', functionCase: 'upper', indentStyle: 'standard',
  tabWidth: 2, linesBetweenQueries: 1
 };
 try {
  return layOutStudySql(compactStudyExpressions(window.sqlFormatter.format(sql, options)));
 } catch {
  if (language === 'sqlite' || language === 'transactsql') return sql;
  try {
   return layOutStudySql(compactStudyExpressions(window.sqlFormatter.format(sql, { ...options, language: 'transactsql' })));
  } catch {
   return sql;
  }
 }
}

window.cleanPTIT=x=>{
 if(!x.body?.startsWith('Chọn câu hỏi'))return x;
 const i=x.body.indexOf('\nSQL');
 if(i<0||!/^SQL\d{4}(CREATE|UPDATE|INSERT|SELECT)/.test(x.body.slice(i+1)))return x;
 return {...x,body:x.body.slice(i+1).replace(/^(SQL\d{4})(CREATE|INSERT|UPDATE|SELECT)(.+)\nNhiệm vụ\n/,'$1 · $2 · $3\n')};
};
window.ptitView=(body,esc)=>{
 const [intro,rest]=body.split('\nDữ liệu mẫu\n');
 if(!rest)return '<pre>'+esc(body)+'</pre>';
 const [samples,tail]=rest.split('Xem câu lệnh tạo bảng và dữ liệu');
 const [seed,label,out]=tail?.split(/\n(Kết quả mong đợi|Dữ liệu sau khi chạy)\n/)||[];
 if(!out)return '<pre>'+esc(body)+'</pre>';
 function tables(text){
  const lines=text.trimStart().split('\n');let html='';
  for(let i=0;i<lines.length;){
   if(!lines[i].includes('\t')){html+='<p>'+esc(lines[i++])+'</p>';continue}
   const cols=lines[i].replace(/\t$/,'').split('\t').length;
   let n=0;html+='<div class="ct-table" style="overflow:auto;max-height:380px"><table>';
   while(i<lines.length&&(lines[i].includes('\t')||(cols===1&&lines[i]))){
    const tag=n++?'td':'th',row=lines[i++].replace(/\t$/,'').split('\t');
    html+='<tr>'+row.map(v=>'<'+tag+'>'+esc(v)+'</'+tag+'>').join('')+'</tr>';
   }
   html+='</table></div>';
  }
  return html;
 }
 function ddlResult(text){
  const [header,...lines]=text.trim().split(/\r?\n/);
  if(header.trim()!=='thong_tin')return null;

  const columns=[],data=[],constraints=[];
  for(const line of lines){
   if(!line.trim())continue;
   const [kind,...fields]=line.replace(/\t+$/,'').split('|');
   if(kind==='COT'&&fields.length===5)columns.push(fields);
   else if(kind==='DU_LIEU')data.push(fields);
   else if(kind==='RANG_BUOC'&&fields.length===5)constraints.push(fields);
   else return null;
  }
  if(!columns.length||data.some(row=>row.length!==columns.length))return null;

  const cell=value=>value==='NULL'
   ?'<code class="ddl-null">NULL</code>'
   :value===''?"<code>''</code>":esc(value);
  const code=value=>value==='NULL'?cell(value):'<code>'+esc(value)+'</code>';
  const names=value=>value.split(',').map(name=>code(name.trim())).join(', ');
  const table=(title,headings,rows)=>rows.length
   ?'<section><h4>'+esc(title)+'</h4><div class="ct-table"><table aria-label="'+esc(title)+'"><thead><tr>'+
      headings.map(title=>'<th scope="col">'+esc(title)+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(row=>'<tr>'+row.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('')+
      '</tbody></table></div></section>' : '';
  const definition=columns.map(([pos,name,type,nullable,originalDefault])=>[
   cell(pos), code(name), code(type), nullable==='YES'?'Có':nullable==='NO'?'Không':cell(nullable), cell(originalDefault)
  ]);
  const rules=constraints.map(([kind,keys,parent,refs,onDelete])=>[
   code(kind), names(keys), parent==='-'?'—':code(parent)+' ('+names(refs)+')',
   onDelete==='-'?'—':code(onDelete)
  ]);
  return '<div class="ddl-result">'+
   table('Cấu trúc cột',['STT','Tên cột','Kiểu dữ liệu','Cho phép NULL','Mặc định'],definition)+
   table('Dữ liệu mẫu sau khi chạy',columns.map(([,name])=>name),data.map(row=>row.map(cell)))+
   table('Ràng buộc khóa',['Loại','Cột','Tham chiếu','ON DELETE'],rules)+'</div>';
 }
 const [schema,task]=intro.split('CÂU HỎI:');
 const root=document.createElement('div');root.className='sheet';
 const menu=document.createElement('nav');root.append(menu);
 const panels=[];
 function add(title,html){
  const btn=document.createElement('button'),panel=document.createElement('div');
  btn.textContent=title;btn.type='button';menu.append(btn);
  panel.innerHTML=html;panels.push(panel);root.append(panel);
  panel.hidden=panels.length>1;btn.setAttribute('aria-pressed',!panel.hidden);
 }
 const format=line=>esc(line).replace(/\b[a-z]+(?:_[a-z]+)+\b/g,s=>'<code>'+s+'</code>');
 const lines=(task||intro).trim().split('\n');
 const defs=[],notes=[],instructions=[];
 for(const line of lines){
  const match=line.match(/^(\w+):\s*([A-Z]+(?:\([\d, ]+\))?)(?:, |[.;]$)(.*)/);
  if(match&&headType())defs.push('<tr><td><code>'+esc(match[1])+'</code></td><td>'+esc(match[2])+'</td><td>'+ (format(match[3].replace(/[.;]$/,'').replace('không được để trống','NOT NULL').replace('không được trùng nhau','UNIQUE').replace('khóa chính','PRIMARY KEY').replace('được phép để trống','NULL').replace('khóa ngoại tham chiếu','FK →'))||'—')+'</td></tr>');
  else if(/^(Lưu ý|Khóa chính|Ràng buộc|Sắp xếp|Thứ tự|Kết quả phải|Kết quả gồm|Kết quả không)/i.test(line)||defs.length)notes.push(line);
  else instructions.push(line);
 }
 function headType(){return intro.split('\n')[0].includes('CREATE')}
 const grid=defs.length?'<div class="ct-table schemaTable"><table><thead><tr><th>Tên cột</th><th>Kiểu dữ liệu</th><th>Ràng buộc</th></tr></thead><tbody>'+defs.join('')+'</tbody></table></div>':'';
 const result=out.trimStart().startsWith('thong_tin')
  ? ddlResult(out) ?? '<pre>'+esc(out)+'</pre>'
  : tables(out);
 add('Yêu cầu',instructions.map(l=>'<p>'+format(l)+'</p>').join('')+grid+(notes.length?'<aside class="rules"><b>Điều kiện cần nhớ</b>'+notes.map(l=>'<p>'+format(l)+'</p>').join('')+'</aside>':'')+'<h3>'+label+'</h3>'+result);
 add('Lược đồ',renderSchema(schema,seed,esc)+schema.split('\n').slice(1).filter(l=>!/^\s*\w+\([^)]*\)/.test(l)||!seed.includes('CREATE TABLE '+l.trim().split('(')[0]+' ')).map(l=>'<p>'+format(l)+'</p>').join(''));
 add('Dữ liệu mẫu',tables(samples));
 add('SQL khởi tạo','<pre>'+esc(seed)+'</pre>');
 return root.outerHTML;
};
function initSheet(article=document.querySelector('.gh-task')){
 const menu=article?.querySelector('.sheet nav');
 if(!menu)return;
 bindSchema(article);
 const label=article.querySelector('.labMeta');
 label.innerHTML=label.textContent.split(' · ').map(t=>{let s=document.createElement('span');s.textContent=t;return s.outerHTML}).join('');
 const title=article.querySelector('h2'),chunks=title.textContent.split(' - ');
 if(chunks.length>1){
 const tag=document.createElement('span');tag.textContent=chunks.shift();label.prepend(tag);title.textContent=chunks.join(' - ');
 }
 menu.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
 [...menu.children].forEach((item,j)=>{item.setAttribute('aria-pressed',i===j);menu.parentElement.children[j+1].hidden=i!==j});
 article.closest('.pane-body').scrollTop=0;
 });
}
function initStudio(mode='ptitgh'){
 const grid=document.querySelector('#view-sql .sql-layout');
 const [list,problem,studio]=grid.children;
 grid.classList.add('labGrid');
 problem.classList.add('exercise');studio.classList.add('studio');
 if(mode!=='ptitgh'){
 const sqlite=mode==='arena';
 const field=studio.querySelector('textarea');
 if(!studio.querySelector('.editArea')){
 const header=studio.querySelector('.pane-head');
 const menu=problem.querySelector('.pane-head');
 if(sqlite){
 const body=problem.querySelector('.pane-body');
 const h=document.createElement('h2');h.textContent=menu.querySelector('strong').textContent;
 body.prepend(h);menu.querySelector('strong').textContent='Đề bài';
 const actions=header.querySelector('div');
 const run=document.createElement('div');run.className='judge';run.append(actions);
 field.after(run);
 const result=document.querySelector('#sqlResultBox');run.append(result);
 const sol=document.querySelector('#toggleSolBtn');sol.textContent='Xem lời giải';
 const detail=document.createElement('details');detail.className='gh-key';detail.innerHTML='<summary>Xem lời giải</summary>';
 const code=document.createElement('pre');code.textContent=window.CSDL_DATA.sqlChallenges.find(x=>x.id===Number(list.querySelector('.active')?.dataset.prob))?.solutionSql||'';
 code.textContent=formatStudySql(code.textContent,'sqlite');
 detail.append(code);studio.append(detail);sol.hidden=true;
 }else{
 header.querySelector('strong').textContent='Trình soạn thảo';
 }
 const chip=document.createElement('span');chip.className='labMeta';chip.textContent=sqlite?'SQLite':'MySQL 8.4';header.append(chip);
 const wrap=document.createElement('div');wrap.className='editArea';field.before(wrap);
 wrap.innerHTML='<div class="labStatus"><span>Tự lưu trên máy</span><span></span></div>';wrap.prepend(field);
 }else{
 field.dispatchEvent(new Event('keyup'));field.scrollTop=0;
 return;
 }
 }

 const editor=studio.querySelector('textarea'),status=studio.querySelector('.labStatus'),lines=document.createElement('div');
 lines.className='lineNumbers';lines.setAttribute('aria-hidden','true');editor.before(lines);editor.wrap='off';
 const pos=status.lastElementChild;
 const sync=()=>{
 const txt=editor.value.slice(0,editor.selectionStart);
 pos.textContent='Dòng '+txt.split('\n').length+'   ·   Cột '+(txt.length-txt.lastIndexOf('\n'));
 };
 const refresh=()=>{
 lines.textContent=Array.from({length:editor.value.split('\n').length},(_,i)=>i+1).join('\n');
 lines.scrollTop=editor.scrollTop;sync()
 };
 editor.addEventListener('input',refresh);editor.addEventListener('studio-refresh',refresh);editor.addEventListener('keyup',sync);editor.addEventListener('click',sync);
 editor.onscroll=()=>lines.scrollTop=editor.scrollTop;refresh();
 const nav=list.querySelector('.pane-body'),active=nav.querySelector('.active');
 for(const it of nav.querySelectorAll('[data-ghi]')){
 const title=it.querySelector('.prob-title'),parts=title.textContent.split(' - ');
 if(parts.length<2||!it.querySelector('.prob-meta').textContent.trim().startsWith('SQL'))continue;
 const topic=parts.shift();
 title.textContent=parts.join(' - ');
 if(it.previousElementSibling?.dataset.topic!==topic){
 const head=document.createElement('div');head.className='labTopic';head.textContent=topic;it.before(head)
 }
 it.dataset.topic=topic;
 }
 active?.scrollIntoView({block:'nearest'});

}

function mountSqlSplit(grid,problem,studio){
 if(grid.querySelector('.sqlSplitHandle'))return;
 const handle=document.createElement('div');
 handle.className='sqlSplitHandle';
 handle.tabIndex=0;
 handle.setAttribute('role','separator');
 handle.setAttribute('aria-orientation','vertical');
 handle.setAttribute('aria-label','Đổi chiều rộng đề bài và trình soạn thảo');
 problem.id=problem.id||'arena-problem-pane';
 studio.id=studio.id||'arena-editor-pane';
 handle.setAttribute('aria-controls',problem.id+' '+studio.id);
 grid.append(handle);
 const key='sql-pane-split';
 function set(percent,save=false){
  const leftWidth=problem.getBoundingClientRect().width;
  const rightWidth=studio.getBoundingClientRect().width;
  const available=leftWidth+rightWidth;
  const edge=available>0 ? Math.min(44,Math.ceil(280/available*100)) : 25;
  const value=Math.min(100-edge,Math.max(edge,Math.round(percent)));
  grid.style.setProperty('--sql-left-weight',value+'fr');
  grid.style.setProperty('--sql-right-weight',(100-value)+'fr');
  handle.setAttribute('aria-valuemin',String(edge));
  handle.setAttribute('aria-valuemax',String(100-edge));
  handle.setAttribute('aria-valuenow',String(value));
  handle.setAttribute('aria-valuetext','Đề bài '+value+'%, trình soạn thảo '+(100-value)+'%');
  if(save)sessionStorage.setItem(key,String(value));
 }
 const stored=Number(sessionStorage.getItem(key))||54;
 set(stored);
 handle.onpointerdown=event=>{
  if(event.button!==0)return;
  const left=problem.getBoundingClientRect(),right=studio.getBoundingClientRect();
  const width=left.width+right.width;
  if(!width)return;
  const start=event.clientX;
  const percent=left.width/width*100;
  handle.setPointerCapture(event.pointerId);
  grid.classList.add('resizingSql');
  handle.onpointermove=e=>set(percent+(e.clientX-start)/width*100,true);
  handle.onlostpointercapture=()=>{
   grid.classList.remove('resizingSql');
   handle.onpointermove=null;
  };
  event.preventDefault();
 };
 handle.onkeydown=event=>{
  const value=Number(handle.getAttribute('aria-valuenow'));
  const directions={ArrowLeft:value-4,ArrowRight:value+4,Home:0,End:100};
  if(!(event.key in directions))return;
  set(directions[event.key],true);event.preventDefault();
 };
 handle.ondblclick=()=>set(54,true);
}

const sqlScrollTimers=new WeakMap();
document.addEventListener('scroll',event=>{
 const pane=event.target===document?document.documentElement:event.target;
 if(!(pane instanceof HTMLElement))return;
 if(pane===document.documentElement ? !document.querySelector('#view-sql.active') : !pane.closest('#view-sql .labGrid'))return;
 pane.classList.add('sqlScrolling');
 clearTimeout(sqlScrollTimers.get(pane));
 sqlScrollTimers.set(pane,setTimeout(()=>pane.classList.remove('sqlScrolling'),650));
},true);

function sqlCatalogHeader({ searchId, query = '', count = '', countId = '', filters, resetId, filtered = false, action = '' }) {
 const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
 const dropdowns = filters.map(({ id, label, value, options }) =>
  '<select class="select" id="' + id + '" aria-label="' + escape(label) + '">' +
  options.map(([key, text]) => '<option value="' + escape(key) + '"' +
   (key === value ? ' selected' : '') + '>' + escape(text) + '</option>').join('') +
  '</select>'
 ).join('');
 return '<div class="sqlCatalogHead"><div class="sqlCatalogTitle"><strong>Chọn bài</strong>' +
  '<output' + (countId ? ' id="' + countId + '"' : '') + '>' + escape(count) + '</output>' + action + '</div>' +
  '<input class="input" type="search" id="' + searchId + '" aria-label="Tìm bài SQL" placeholder="Tìm mã hoặc tên bài…" value="' + escape(query) + '">' +
  '<div class="sqlCatalogFilters">' + dropdowns +
  '<button class="btn sm sqlCatalogReset" type="button" id="' + resetId + '"' +
   (filtered ? '' : ' hidden') + '>Xóa lọc</button></div></div>';
}

function mountSqlWorkspace(studio) {
 const editor = studio.querySelector('.editArea');
 if (!editor) return;
 let feedback = studio.querySelector(':scope > .sqlFeedback');
 if (!feedback) {
  feedback = document.createElement('div');
  feedback.className = 'sqlFeedback';
  feedback.setAttribute('role', 'region');
  feedback.setAttribute('aria-label', 'Kết quả và lời giải');
  feedback.tabIndex = 0;
  studio.append(feedback);
 }
 const judge = studio.querySelector(':scope > .judge');
 if (judge) {
  const review = studio.querySelector('.ctReviewActions');
  studio.querySelector(':scope > .sqlActions')?.remove();
  let actions = judge.firstElementChild;
  if (!actions?.querySelector('button')) actions = review ? document.createElement('div') : null;
  if (actions) {
   actions.classList.add('sqlActions');
   actions.setAttribute('role', 'group');
   actions.setAttribute('aria-label', 'Thao tác SQL');
   if (review) actions.append(review);
   editor.after(actions);
  }
  feedback.prepend(judge);
  feedback.scrollTop = 0;
 }
 for (const child of studio.querySelectorAll(':scope > .gh-key, :scope > .pane-body')) {
  feedback.append(child);
 }
}

function bindSqlCatalogToggle(root) {
 const grid = root.querySelector('.sql-layout');
 const panel = grid.querySelector(':scope > aside');
 const toggle = root.querySelector('#sqlCatalogToggle');
 panel.id = 'sql-catalog-panel';
 toggle.setAttribute('aria-controls', panel.id);
 function reflect() {
  const compact = sessionStorage.getItem('sql-compact') !== '0';
  grid.classList.toggle('compactLab', compact);
  toggle.setAttribute('aria-expanded', String(!compact));
  toggle.title = compact ? 'Hiện danh sách bài' : 'Ẩn danh sách bài';
 }
 toggle.onclick = () => {
  sessionStorage.setItem('sql-compact', grid.classList.contains('compactLab') ? '0' : '1');
  reflect();
 };
 reflect();
}

function unifySQL(mode,solution){
 const grid=document.querySelector('#view-sql .labGrid');
 const [list,problem,studio]=grid.children;
 mountSqlSplit(grid,problem,studio);
 const menu=problem.querySelector('.pane-head');
 const nav=document.createElement('div');nav.className='questionNav';
 if(mode==='ct01'){
  if(!menu.querySelector('.questionNav')){
   const title=document.createElement('strong');title.textContent='Đề bài';menu.prepend(title);
   nav.append(document.getElementById('ct-prev'),document.getElementById('ct-next'));
   title.after(nav);
  }
 }else{
  const rows=Array.from(list.querySelectorAll('.prob-item')),at=rows.findIndex(el=>el.classList.contains('active'));
  for(const offset of [-1,1]){
   const btn=document.createElement('button');btn.className='btn sm';btn.textContent=offset<0?'← Bài trước':'Bài sau →';
   btn.disabled=at<0||!rows[at+offset];btn.onclick=()=>rows[at+offset].click();nav.append(btn);
  }
  menu.querySelector('strong').after(nav);
 }
 const addMobileJump=(parent,label,action)=>{
  const button=document.createElement('button');
  button.type='button';button.className='btn sm sqlMobileJump';
  button.textContent=label;button.onclick=action;
  parent.append(button);
 };
 if(!menu.querySelector('.sqlMobileJump')){
  const editor=studio.querySelector('textarea');
  if(editor){
   addMobileJump(menu,'Đến ô SQL ↓',()=>{
    studio.scrollIntoView({block:'start'});
    editor.focus({preventScroll:true});
   });
   addMobileJump(studio.querySelector('.pane-head'),'↑ Đề bài',()=>{
    problem.scrollIntoView({block:'start'});
   });
  }
 }
 if(mode==='ct01'){
  studio.querySelector('.gh-key')?.remove();
  if(solution){
   const info=document.createElement('details');info.className='gh-key';info.innerHTML='<summary>Xem lời giải</summary><pre></pre>';
   info.querySelector('pre').textContent=formatStudySql(solution);studio.querySelector('.judge').after(info);
  }
 }
 const key=studio.querySelector('.gh-key');
 if(key&&!key.querySelector('button')){
  const copy=document.createElement('button');copy.textContent='Chép đáp án';copy.className='btn sm';
  copy.onclick=async()=>{await navigator.clipboard.writeText(key.querySelector('pre').textContent);copy.textContent='Đã chép'};
  key.querySelector('summary').after(copy);
 }
 mountSqlWorkspace(studio);
 if(mode==='arena'){
  const result=document.getElementById('sqlResultBox');
  if(!result.querySelector('table,.verdict'))result.innerHTML='<strong>Kết quả</strong><p>Chạy truy vấn để xem dữ liệu hoặc chấm bài để đối chiếu với mẫu.</p>';
  const tag=menu.querySelector('.tag');if(tag)problem.querySelector('h2').before(tag);
  const body=problem.querySelector('.pane-body');
  const tables=Array.from(body.querySelectorAll('.sql-table-wrap'));
  if(tables.length>1){
    const holder=document.createElement('details');holder.className='dbSample';
    holder.innerHTML='<summary>Bảng dữ liệu mẫu</summary>';
    tables[0].previousElementSibling.before(holder);
    for(const t of tables.slice(0,-1))holder.append(t.previousElementSibling,t);
  }
 }
}
