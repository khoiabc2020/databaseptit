(() => {
  const network=location.protocol==='http:' && location.host==='127.0.0.1:4317';
  const notes=new Map(), pending=new Map();
  const loaded=network?fetch('/api/notes').then(r=>r.json()).then(rows=>{
    for(const n of rows) if(!notes.has(n.id)) notes.set(n.id,n);
  }).catch(()=>{}):Promise.resolve();
  function get(q){
    const id='CT'+q.n;
    if(!notes.has(id)) notes.set(id,JSON.parse(localStorage.getItem('note-'+id)||'null')||{id,draft:'',done:false,marked:false});
    return notes.get(id);
  }
  function save(note,status){
    try{localStorage.setItem('note-'+note.id,JSON.stringify(note));status.textContent='Đã lưu trên trình duyệt'}
    catch{status.textContent='Không lưu được vào trình duyệt'}
    if(!network)return;
    clearTimeout(pending.get(note.id));
    pending.set(note.id,setTimeout(async()=>{
      try{
        const r=await fetch('/api/notes',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(note),keepalive:true});
        if(r.ok)status.textContent='Đã lưu trên máy';
      }catch{}
    },250));
  }
  function tables(root){
    for(const pre of root.querySelectorAll('pre')){
      if(pre.querySelector('img'))continue;
      const lines=pre.innerText.split('\n'),frag=document.createDocumentFragment();
      if(!lines.some(x=>/^\s*\+[-+]+\+\s*$/.test(x)))continue;
      for(let i=0;i<lines.length;){
        const j=i, data=[];
        while(i<lines.length&&/^\s*(\+[-+]+\+|\|.*\|)\s*$/.test(lines[i])){
          const line=lines[i++].trim();
          if(line.startsWith('|'))data.push(line.slice(1,-1).split('|').map(x=>x.trim()));
        }
        if(data.length>1&&data.every(r=>r.length===data[0].length)){
          const wrap=document.createElement('div'), table=document.createElement('table');
          wrap.className='ct-table';
          data.forEach((row,n)=>{const tr=table.insertRow();for(const cell of row){
            const td=document.createElement(n?'td':'th');td.textContent=cell;tr.append(td);
          }});
          wrap.append(table);frag.append(wrap);
        }else{
          if(i===j)i++;
          const text = lines.slice(j,i).join('\n');
          const headings = { Input: 'Dữ liệu mẫu', Output: 'Kết quả mong đợi', 'Dữ liệu vào': 'Dữ liệu mẫu', 'Kết quả': 'Kết quả mong đợi' };
          const label = text.trim().replace(/:\s*$/, '');
          const heading = headings[label] || (/^(Ví dụ(?: \d+)?|Dữ liệu mẫu|Kết quả mong đợi)$/i.test(label) ? label : '');
          const line = document.createElement(heading ? 'h3' : 'div');
          line.className = heading ? 'sqlStatementSection' : 'ct-line';
          line.textContent = heading || text;
          frag.append(line);
        }
      }
      pre.replaceWith(frag);
    }
  }
  window.ctTools={get,save,loaded,tables};
})();
