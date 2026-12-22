window.renderSchema=(schema,seed,esc)=>{
 const tables=[...seed.matchAll(/CREATE TABLE\s+(\w+)\s*\(([\s\S]*?)\)\s*;/gi)];
 if(!tables.length)return '';
 const lines=schema.split('\n').slice(1);
 const cards=tables.map(([,name,ddl])=>{
   const desc=lines.find(l=>l.trim().startsWith(name+'('))?.split(/^\s*\w+\([^)]*\)\s*:?\s*/)[1]||'';
   const pk=(ddl.match(/PRIMARY KEY\s*\(([^)]+)\)/i)?.[1]||'').split(',').map(c=>c.trim());
   const links=[...ddl.matchAll(/FOREIGN KEY\s*\((\w+)\)\s*REFERENCES\s+(\w+)\s*\((\w+)\)/gi)];
   const rows=ddl.split(/,\s*(?![^()]*\))/).map(s=>{
     const m=s.trim().match(/^(\w+)\s+(\w+(?:\([^)]*\))?)/);
     if(!m||/^(PRIMARY|FOREIGN|CHECK|UNIQUE|CONSTRAINT)$/i.test(m[1]))return '';
     const [,col,type]=m,f=links.find(x=>x[1]===col);
     return '<div class="dbRow"><b>'+col+'</b>'+(pk.includes(col)||/PRIMARY KEY/i.test(s)?'<span class="dbPk">PK</span>':'')+
       '<small>'+esc(type)+'</small>'+(f?'<button class="dbLink" data-target="'+f[2]+'" data-join="'+name+'.'+col+' = '+f[2]+'.'+f[3]+'">FK → '+f[2]+'</button>':'')+'</div>';
   }).join('');
   return '<div class="dbCard" tabindex="-1" data-table="'+name+'"><div class="dbTitle">'+name+'<small>'+esc(desc)+'</small></div>'+rows+'</div>';
 });
 return '<div class="dbMap"><div class="dbIntro"><b>'+tables.length+' bảng</b> · <span class="dbPk">PK</span> Khóa chính · <span class="dbLink">FK</span> Khóa ngoại<br>Bấm vào khóa ngoại để xem điều kiện nối và đến bảng liên quan.</div><input class="input" type="search" aria-label="Tìm bảng hoặc cột" placeholder="Tìm bảng hoặc cột…"><div class="dbJoin" role="status"></div><div class="dbCards">'+cards.join('')+'</div><div class="dbEmpty" hidden>Không tìm thấy bảng hoặc cột.</div></div>';
};
window.bindSchema=article=>{
 const map=article.querySelector('.dbMap');
 if(!map)return;
 const input=map.querySelector('input'),cards=[...map.querySelectorAll('.dbCard')];
 input.oninput=()=>{
   for(const card of cards)card.hidden=!card.textContent.toLowerCase().includes(input.value.trim().toLowerCase());
   map.querySelector('.dbEmpty').hidden=cards.some(c=>!c.hidden);
 };
 map.onclick=e=>{
   const link=e.target.closest('[data-target]');
   if(!link)return;
   const card=cards.find(c=>c.dataset.table===link.dataset.target);
   if(!card)return;
   input.value='';input.oninput();
   const join=map.querySelector('.dbJoin');
   join.textContent='ON '+link.dataset.join;
   card.querySelector('.dbTitle').after(join);
   card.focus({preventScroll:true});card.scrollIntoView({block:'nearest'});
 };
};
