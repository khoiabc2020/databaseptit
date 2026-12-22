(() => {
  let selected = Number(localStorage.getItem("ct-current"))||1, query = '', level = '', order = 'original';
  let statusFilter='';
  window.ctPosition=()=>({selected,query,level,order,statusFilter});
  window.ctResume=s=>{selected=s.selected;query=s.query||'';level=s.level||'';order=s.order||'original';statusFilter=s.statusFilter||''};
  const fold = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  window.renderCT01 = root => {
    const rows = window.CT01;
    root.insertAdjacentHTML('beforeend', `
      <div class="sql-layout ct-layout">
        <aside class="sql-pane">
          ${sqlCatalogHeader({
            searchId: 'ct-search', query, count: rows.length + '/' + rows.length, countId: 'ct-count',
            filters: [
              { id: 'ct-level', label: 'Độ khó', value: level, options: [['','Mọi độ khó'], ['Dễ','Dễ'], ['TB','Trung bình'], ['Khó','Khó']] },
              { id: 'ct-order', label: 'Thứ tự đề', value: order, options: [['original','Theo số đề'], ['easy','Dễ đến khó'], ['hard','Khó đến dễ']] },
              { id: 'ct-status', label: 'Tiến độ', value: statusFilter, options: [['','Mọi trạng thái'], ['todo','Chưa ôn'], ['marked','Cần ôn lại'], ['done','Đã ôn']] },
            ],
            resetId: 'ct-reset',
          })}
          <div class="pane-body sqlCatalogList" id="ct-list"></div>
        </aside>
        <section class="sql-pane">
          <div class="pane-head">
            <button class="btn" id="ct-prev">← Bài trước</button>

            <button class="btn" id="ct-next">Bài sau →</button>
          </div>
          <div class="pane-body" id="ct-body"></div>
        </section>
        <section class="sql-pane" id="ct-work">
          <div class="pane-head"><strong>Thực hành SQL</strong><span id="ct-saved"></span></div>
          <textarea id="ct-editor" maxlength="60000" aria-label="Thực hành SQL" spellcheck="false" placeholder="-- Viết truy vấn của bạn ở đây"></textarea>
          <div class="ctReviewActions" role="group" aria-label="Nháp và trạng thái ôn tập">
            <button class="btn" type="button" id="ct-copy">Chép nháp</button>
            <button class="btn" type="button" id="ct-mark"></button>
            <button class="btn" type="button" id="ct-done"></button>
          </div>
        </section>
      </div>`);
    const el = id => root.querySelector('#ct-' + id);
    const search = el('search'), filter = el('level'), list = el('list'), body = el('body');
    search.value = query;el('status').value=statusFilter;
    filter.value = level;
    el('order').value = order;
    el('order').onchange = () => { order = el('order').value; selected = 0; update(); };
    let filtered;
    function show(i) {
      const q = filtered[i];
      el('prev').disabled = i <= 0;
      el('next').disabled = i < 0 || i === filtered.length - 1;

      body.replaceChildren();
      el('work').hidden=!q;
      el('work').style.display=q?'flex':'none';
      if (!q) { body.textContent = 'Không có bài phù hợp. Thử đổi từ khóa hoặc mức độ.'; return; }
      selected = q.n;
      localStorage.setItem('ct-current',q.n);
      const note=ctTools.get(q), editor=el('editor'), status=el('saved');
      el('work').querySelector('.judge')?.remove();mountJudge(editor,ctPack(q));
      editor.value=note.draft;initStudio('ct01');editor.dispatchEvent(new Event('studio-refresh'));unifySQL('ct01',keyFor(q).sql); status.textContent='';
      el('copy').textContent='Chép nháp';
      el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(editor.value);el('copy').textContent='Đã sao chép'}catch{editor.select()}};
      editor.oninput=()=>{note.draft=editor.value;ctTools.save(note,status)};
      function refresh(){
        el('mark').textContent=note.marked?'★ Cần ôn lại':'☆ Đánh dấu';
        el('done').textContent=note.done?'✓ Đã ôn':'Đánh dấu đã ôn';
        el('mark').setAttribute('aria-pressed', String(Boolean(note.marked)));
        el('done').setAttribute('aria-pressed', String(Boolean(note.done)));
        el('done').classList.toggle('success',!!note.done);
        const badge=document.getElementById('ct-progress');
        if(badge)badge.textContent=rows.filter(r=>ctTools.get(r).done).length+'/'+rows.length+' đã ôn';
      }
      for(const [button,key] of [['mark','marked'],['done','done']])el(button).onclick=()=>{
        note[key]=!note[key];ctTools.save(note,status);refresh();
        if(el('status').value)update();else label(list.children[i],q);
      };
      refresh();

      const title = document.createElement('h2');
      title.textContent = q.n + '. ' + (ctVi[q.n]?.[0]||q.title);
      const meta = document.createElement('small');
      meta.textContent = 'CT01 · ' + (q.level === 'TB' ? 'Trung bình' : q.level) + ' · MySQL 8.4' + (q.rebuilt ? ' · Đề dựng lại' : '');
      body.append(meta, title);
      const task=ctVi[q.n]?.[1];
      if(task){
        const p=document.createElement('p');p.textContent=task;body.append(p);
        const lines=q.html.split(/<br>|<\/?pre>/).map(l=>l.trim());
        const selected=lines.filter(l=>/^(Table:|[+|]|Example 1:|Input:|Output:|\w+ table:)/.test(l))
          .map(l=>l.replace(/^Table:/,'Bảng').replace(/^(\w+) table:/,'Bảng $1').replace(/^Example 1:/,'Ví dụ 1').replace(/^Input:/,'Dữ liệu vào').replace(/^Output:/,'Kết quả').replace('Column Name','Tên cột').replace(' Type ',' Kiểu '));
        body.insertAdjacentHTML('beforeend','<pre>'+selected.join('<br>')+'</pre><details><summary>Đề gốc và giải thích tiếng Anh</summary>'+q.html+'</details>');
      }else{
        const problem = q.html
          .replace(/(^|<br\s*\/?>)\s*Input:\s*/gi, '$1Dữ liệu mẫu ')
          .replace(/(^|<br\s*\/?>)\s*Output:\s*/gi, '$1Kết quả mong đợi ')
          .replace(/(^|<br\s*\/?>)\s*([\p{L}\w]+) table:\s*/giu, '$1Bảng $2 ')
          .replace(/(^|<br\s*\/?>)\s*Follow up:\s*/gi, '$1Câu hỏi mở rộng ');
        body.insertAdjacentHTML('beforeend', problem);
      }
      ctTools.tables(body);
      body.scrollTop = 0;
      const previous = list.querySelector('.active');
      previous?.classList.remove('active');
      previous?.removeAttribute('aria-current');
      const btn = list.children[i];
      btn.classList.add('active');
      btn.setAttribute('aria-current','true');
      if (btn.offsetTop < list.scrollTop || btn.offsetTop + btn.offsetHeight > list.scrollTop + list.clientHeight)
        list.scrollTop = btn.offsetTop - list.clientHeight / 3;
      el('prev').onclick = () => show(i - 1);
      el('next').onclick = () => show(i + 1);
    }
    function label(b,q){
      const st=ctTools.get(q);
      const title = document.createElement('span');
      title.className = 'prob-title';
      title.textContent = (st.done?'✓ ':'') + (st.marked?'★ ':'') + (ctVi[q.n]?.[0] || q.title);
      const meta = document.createElement('span');
      meta.className = 'prob-meta';
      const code = document.createElement('span');
      code.className = 'gh-code';
      code.textContent = 'CT01 · ' + q.n;
      const chip = document.createElement('span');
      chip.className = 'tag ' + ({'Dễ':'easy','TB':'medium','Khó':'hard'}[q.level]);
      chip.textContent = q.level === 'TB' ? 'Trung bình' : q.level;
      meta.append(code, chip);
      b.replaceChildren(title, meta);
      if (q.rebuilt || !keyFor(q).sql) {
        const missing = document.createElement('small');
        missing.className = 'tag medium';
        missing.textContent = q.rebuilt ? 'Đề dựng lại' : 'Thiếu đề';
        meta.append(missing);
      }
    }
    function update() {statusFilter=el('status').value;
      query = search.value; level = filter.value;
      const key = fold(query.trim());
      const mode=el('status').value;
      filtered = rows.filter(q => (!mode || (mode==='todo'?!ctTools.get(q).done:ctTools.get(q)[mode])) && (!level || q.level === level) &&
        (/^\d+$/.test(key) ? q.n === Number(key) || q.title.startsWith(key+".") : fold(q.title+' '+(ctVi[q.n]?.[0]||'')).includes(key)));
      if(order !== 'original'){
        const rank={'Dễ':1,'TB':2,'Khó':3};
        filtered.sort((a,b)=>(rank[a.level]-rank[b.level])*(order==='easy'?1:-1)||a.n-b.n);
      }
      el('count').textContent = filtered.length + '/' + rows.length;
      el('reset').hidden = !query && !level && !statusFilter && order === 'original';
      list.replaceChildren();
      filtered.forEach((q, i) => {
        const b = document.createElement('button');
        b.className = 'prob-item';
        label(b,q);
        b.onclick = () => show(i);
        list.append(b);
      });
      show(filtered.length ? Math.max(0, filtered.findIndex(q => q.n === selected)) : -1);
    }
    el('reset').onclick = () => {
      search.value = '';
      filter.value = '';
      el('status').value = '';
      order = el('order').value = 'original';
      update();
      search.focus({preventScroll:true});
    };
    search.oninput = filter.onchange = el('status').onchange = update;
    ctTools.loaded.then(()=>{if(list.isConnected)update()});
  };
})();
