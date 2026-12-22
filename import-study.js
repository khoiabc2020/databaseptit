(()=>{
const key='study-local-questions-v1';
window.studySaved=()=>JSON.parse(localStorage.getItem(key)||'[]');
const norm=s=>s.normalize('NFC').toLowerCase().replace(/^(sql|demo)[- ]?\d+\s*/,'').replace(/\s+/g,' ').trim();
function readHtml(html){
 const t=document.createElement('template');
 t.innerHTML=html;
 t.content.querySelectorAll('script,style,link,iframe,form,nav,footer,header,aside,button,svg,template,noscript,[hidden]').forEach(n=>n.remove());
 const root=t.content.querySelector('article,[class~="prose"],main')||t.content;
 const title=(t.content.querySelector('h1')||t.content.querySelector('title'))?.textContent.trim();
 root.querySelectorAll('br,p,div,li,tr,td,th,h1,h2,h3,pre').forEach(n=>n.append(['TD','TH'].includes(n.tagName)?'\t':'\n'));
 return {title,body:root.textContent.replace(/\n\s*\n/g,'\n').trim()};
}
window.startStudyImport=refresh=>{
 const d=document.createElement('dialog');d.id='ctKey';
 d.innerHTML='<button class="btn" style="float:right">Đóng</button><h3>Nhập đề từ Chrome</h3><p>Chọn nhiều tệp HTML, TXT hoặc một file PTIT-SQL.json đã lưu bằng Ctrl + S, hoặc dán riêng phần đề. Kiểm tra nội dung trước khi lưu. Chỉ văn bản được giữ trên trình duyệt này.</p><input type="file" multiple accept=".html,.htm,.txt,.json"><p role="status"></p><div></div><button class="btn primary">Lưu đề đã chọn</button>';
 const rows=d.querySelector('div'),status=d.querySelector('[role=status]');
 const add=(title='',body='',images=[])=>{
 const box=document.createElement('fieldset');
 box.style='border:1px solid var(--line);border-radius:12px;margin:12px 0;min-width:0';
 box.innerHTML='<label><input type="checkbox" checked> Nhập bài này</label><input class="input" style="width:100%" placeholder="Tên bài"><textarea class="input" style="width:100%;height:180px" placeholder="Dán nội dung đề"></textarea>';
 box.children[1].value=title;box.children[2].value=body;box.images=Array.isArray(images)?images.filter(u=>typeof u==='string'&&u.startsWith('https://')&&u.length<4096):[];rows.append(box);
 };
 add();d.querySelector('button').onclick=()=>d.close();
 d.querySelector('[type=file]').onchange=async ev=>{
 rows.replaceChildren();let skipped=0;
 for(const f of ev.target.files){
 if(/\.json$/i.test(f.name)&&f.size<16000000){
   try{
    const data=JSON.parse(await f.text());
    if(data.format!=='ptit-sql-1'||!Array.isArray(data.items)||data.items.length>160)throw Error();
    for(const row of data.items){
      if(!row||typeof row.body!=='string'||!row.body.trim()||row.body.length>80000||!Object.hasOwn(sqlCatalog,row.url)){skipped++;continue}
      add(sqlCatalog[row.url],row.body,row.images);
    }
   }catch{skipped++}
   continue;
 }
 if(f.size>8000000||!/\.(html?|txt)$/i.test(f.name)){skipped++;continue}
 const raw=await f.text(),x=/\.txt$/i.test(f.name)?{body:raw}:readHtml(raw);
 if(!x.body||/^(Đăng nhập|Sign in)/i.test(x.title||x.body)){skipped++;continue}
 add(x.title||f.name.replace(/\.[^.]+$/,''),x.body);
 }
 status.textContent=rows.children.length+' bài xem trước · '+skipped+' tệp bỏ qua';
 };
 d.lastElementChild.onclick=()=>{
 const saved=studySaved(),known=[...saved,...CSDL_DATA.ptitGithubSql,...CT01,...CSDL_DATA.sqlChallenges];
 const titles=new Set(known.map(x=>norm(x.title))),texts=new Set(saved.map(x=>norm(x.body)));
 let count=0,dups=0;
 for(const box of rows.children){
 if(!box.querySelector('input').checked)continue;
 const title=box.children[1].value.trim(),body=box.children[2].value.trim();
 if(!title||!body){status.textContent='Điền tên và đề hoặc bỏ chọn bài còn trống.';return}
 const prior=saved.find(x=>x.title===title&&x.body===body);if(prior&&box.images.length)prior.images=box.images;
 if(titles.has(norm(title))||texts.has(norm(body))){dups++;continue}
 saved.unshift({title,body,images:box.images,id:'local-'+crypto.randomUUID(),source:'Đề tự nhập',tags:['Ôn thi'],sql:'',joins:0});
 titles.add(norm(title));texts.add(norm(body));count++;
 }
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{status.textContent='Không đủ dung lượng lưu. Hãy chọn ít bài hơn.';return}
 status.textContent='Đã lưu '+count+' bài · Bỏ qua '+dups+' bài trùng';
 if(count||dups){d.lastElementChild.disabled=true;d.onclose=()=>{d.remove();refresh()}}
 };
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();
};
})();
