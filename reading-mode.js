function theoryMenuTitle(heading,chapterId){
 const plain=heading.cloneNode(true);
 plain.querySelectorAll('annotation,annotation-xml').forEach(node=>node.remove());
 const label=plain.textContent.replace(/\s+/g,' ').trim();
 if(chapterId==='m_ch3'&&label.startsWith('Sơ đồ minh họa trực quan')){
  const diagram=heading.nextElementSibling?.querySelector('svg');
  if(diagram)return diagram.textContent.includes('Chase')?'Minh họa bảng Chase':'Sơ đồ các dạng chuẩn từ 1NF đến 5NF';
 }
 const exercise=label.match(/^Bài\s+(\d+)(?:\s+\(([^)]+)\))?(?:[:.]|\s*$)/i);
 if(exercise){
  const [,number,topic]=exercise;
  const fdTopics=['Tính bao đóng','Suy diễn và tìm khóa','Phủ không dư thừa','Bảng Chase','Tổng hợp 3NF','3NF và nối không mất thông tin','Bảng Chase'];
  const shortTopic=topic||(chapterId==='m_ch3'&&fdTopics[Number(number)-1]);
  return 'Bài '+number+(shortTopic?' · '+shortTopic:'');
 }
 if(chapterId==='m_ch3'&&label.includes('TOÀN BỘ 7 bài tập'))return 'Lời giải 7 bài tập';
 return label.replace(/\s+\(bấm vào hình để phóng to\)$/i,'');
}

function mountTheoryContents(prose, toolbar, jump, chapterId, onJump){
 const outline=document.getElementById('theoryContents');
 const headings=[...prose.querySelectorAll('h2[id],h3[id],h4[id],.vTheory > h4:first-child')].map(heading=>{
  const target=heading.id?heading:heading.parentElement;
  return {target,level:Number(heading.tagName[1]),label:theoryMenuTitle(heading,chapterId)};
 }).filter(({target,label})=>target.id&&label);
 if(!headings.length){jump.disabled=true;return}

 const list=document.createElement('ul');
 const parents=[{level:1,list}];
 const links=new Map();
 const expandGroup=new Map();
 let group;
 for(const entry of headings){
  const {level,target,label}=entry;
  while(parents.length>1&&parents.at(-1).level>=level)parents.pop();
  const parent=parents.at(-1);
  const item=document.createElement('li');
  const link=document.createElement('a');
  link.textContent=label;
  link.href='#/theory/'+encodeURIComponent(chapterId)+'?'+new URLSearchParams({muc:target.id});
  link.onclick=event=>{
   if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   goTo(target.id,true);
  };
  item.append(link);parent.list.append(item);
  const children=document.createElement('ul');item.append(children);
  parents.push({level,list:children});
  links.set(target.id,link);

  if(level<=3||!group){
   group=document.createElement('optgroup');group.label=label;jump.append(group);
  }
  group.append(new Option(level>=4?'↳ '+label:label,target.id));
 }
 for(const children of list.querySelectorAll('li > ul')){
  if(!children.childElementCount){children.remove();continue;}
  const link=children.previousElementSibling;
  const row=document.createElement('div');
  row.className='theoryContentsRow';link.before(row);row.append(link);
  const toggle=document.createElement('button');
  toggle.type='button';toggle.className='theoryContentsToggle';
  toggle.setAttribute('aria-label','Mục con của '+link.textContent);
  children.id='toc-'+link.hash.split('muc=')[1];
  toggle.setAttribute('aria-controls',children.id);
  function setExpanded(open){
   children.hidden=!open;
   toggle.setAttribute('aria-expanded',String(open));
   toggle.textContent=open?'▾':'▸';
  }
  setExpanded(false);
  toggle.onclick=()=>setExpanded(children.hidden);
  expandGroup.set(children,()=>setExpanded(true));
  row.prepend(toggle);
 }
 if(outline){outline.hidden=false;outline.append(list);}
 function goTo(id,save){
  const target=prose.querySelector('#'+CSS.escape(id));
  if(!target)return false;
  document.querySelector('.theory-layout')?.classList.remove('chaptersOpen');
  const button=document.getElementById('theoryChapterToggle');
  button.setAttribute('aria-expanded','false');button.textContent='Mục lục';
  target.scrollIntoView({block:'start',behavior:'instant'});
  update(id);
  if(save)onJump();
  return true;
 }
 let activeId='';
 function update(selected){
  if(!selected){
   const bottom=Math.max(toolbar.getBoundingClientRect().bottom,0)+30;
   selected=headings.findLast(({target})=>target.getBoundingClientRect().top<=bottom)?.target.id||'';
  }
  if(selected===activeId)return;
  links.get(activeId)?.removeAttribute('aria-current');
  activeId=selected;
  const active=links.get(activeId);
  active?.setAttribute('aria-current','location');
  for(let group=active?.closest('ul');group&&group!==list;group=group.parentElement.closest('ul'))expandGroup.get(group)?.();
  jump.value=activeId;
 }
 let frame;
 window.addEventListener('scroll',()=>{
  if(!prose.isConnected)return;
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>update());
 },{passive:true,signal:theoryScroll.signal});
 jump.onchange=()=>{if(jump.value)goTo(jump.value,true)};
 update();
 return {goTo,update,active:()=>activeId};
}
let theoryScroll;

window.setupReadingMode=function(chapterId,onJump){
 theoryScroll?.abort();
 theoryScroll=new AbortController();
 const layout=document.querySelector('.theory-layout'),prose=layout.querySelector('.prose');
 if(!prose)return;
 const toolbar=document.createElement('div');
 toolbar.className='readTools';
 toolbar.innerHTML='<select aria-label="Chuyển đến mục trong chương"><option value="">Đi tới mục trong bài…</option></select><button aria-label="Giảm cỡ chữ">A−</button><output></output><button aria-label="Tăng cỡ chữ">A+</button><button aria-label="Ẩn hoặc hiện mục lục" title="Ẩn hoặc hiện mục lục">Đọc rộng</button>';
 prose.before(toolbar);
 const jump=toolbar.querySelector('select'),[less,more,wide]=toolbar.querySelectorAll('button');
 let size=Number(localStorage.getItem('readingSize'))||(innerWidth<=600?17:19);
 function resize(n){
  size=Math.max(16,Math.min(26,n));
  layout.style.setProperty('--read-size',size+'px');
  toolbar.querySelector('output').textContent=size;
  less.disabled=size===16;more.disabled=size===26;
 }
 resize(size);
 for(const [b,n] of [[less,-1],[more,1]])b.onclick=()=>{
  const target=[...prose.querySelectorAll('p,li,h3,h4,tr')].find(x=>x.getBoundingClientRect().top>=145);
  const top=target?.getBoundingClientRect().top;
  resize(size+n);localStorage.setItem('readingSize',size);
  if(target)scrollBy(0,target.getBoundingClientRect().top-top);
 };
 wide.onclick=()=>{
  const on=layout.classList.toggle('focusRead');
  wide.textContent=on?'Mục lục':'Đọc rộng';
  wide.setAttribute('aria-pressed',String(on));
 };
 illustrateER(prose);
 const part=[...prose.querySelectorAll('li>strong')].find(e=>e.textContent.startsWith('Cụ thể hóa (Specialization)'));
 if(part){
  const box=document.createElement('section');box.className='eerMap';
  box.innerHTML='<div class="eerParent">NGƯỜI <small>Mã người · Họ tên</small></div><div class="eerFork"></div><div class="eerPair"><div>SINH VIÊN<small>Ngành học</small></div><div>NHÂN VIÊN<small>Chức vụ</small></div></div><p>Đọc từ trên xuống để <b>cụ thể hóa</b>. Đọc từ dưới lên để <b>tổng quát hóa</b>. Cả hai lớp con đều kế thừa mã người và họ tên.</p><div class="eerCompare"><div><strong>Có thể thuộc cả hai lớp?</strong><p><b>Chồng lấp</b> · Có. An vừa đi học vừa làm việc.</p><p><b>Rời nhau</b> · Không. Mỗi người thuộc tối đa một lớp con.</p></div><div><strong>Có thể đứng ngoài cả hai?</strong><p><b>Bộ phận</b> · Có. Khách đến trường có thể chỉ là người.</p><p><b>Toàn phần</b> · Không. Mỗi người thuộc ít nhất một lớp con.</p></div></div>';
  part.after(box);
 }
 return mountTheoryContents(prose,toolbar,jump,chapterId,onJump);
};
