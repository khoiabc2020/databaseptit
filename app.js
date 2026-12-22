(() => {
  'use strict';

  const DATA = window.CSDL_DATA;
  const STORE_KEY = 'csdl_master_v2';

  const defaultState = () => ({
    theme: 'light',
    autoNext: false,
    theoryDone: {},
    quiz: {
      ptit250: {},
      hutech356: {},
      bangocQA: {},
      erd143: {},
      sqlMcq143: {},
      anhxa: {},
      phuthuocham: {},
      chuanhoa: {},
      daisoquanhe: {},
    },
    sql: { solved: {}, drafts: {} },
    fcKnown: {},
    mockHistory: [],
  });

  let state = loadState();
  function refreshMarks(){
    for(const [bank,pool] of Object.entries({...DATA.onthiSets,ptit250:DATA.ptit250,sqlMcq143:DATA.sqlMcq143,hutech356:DATA.hutech356,erd143:DATA.erd143})){
      for(const q of pool){
        const saved=state.quiz[bank]?.[q.id];
        if(q.corrected&&Number.isInteger(saved?.picked))saved.correct=saved.picked===q.answer;
      }
    }
  }
  function loadState() {
    try {
      // Migrate v1 progress seamlessly if present
      const raw = localStorage.getItem(STORE_KEY) || localStorage.getItem('csdl_master_v1');
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, {
        quiz: Object.assign(defaultState().quiz, parsed.quiz || {}),
        sql: Object.assign(defaultState().sql, parsed.sql || {}),
      });
    } catch { return defaultState(); }
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
    updateTopStat();
  }

  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function updateTopStat() {
    const pool=getUnifiedPool('all'),total=pool.length;
    const done=pool.filter(q=>getItemState(q).picked!==undefined).length;
    const ok=pool.filter(q=>getItemState(q).correct===true).length;
    $('.brand-sub').textContent=total+' câu đã lọc · '+DATA.theory.length+' mục lý thuyết · '+DATA.sqlChallenges.length+' bài chạy thử · 188 đề CT01';
    const el = $('#topStat');
    if (el) el.textContent = `Đã làm ${done}/${total} · Đúng ${ok}`;
  }

  // Theme
  document.documentElement.setAttribute('data-theme', state.theme || 'light');
  $('#themeBtn').textContent = state.theme === 'dark' ? '☀' : '☾';
  $('#themeBtn').onclick = () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    $('#themeBtn').textContent = state.theme === 'dark' ? '☀' : '☾';
    saveState();
  };

  // Lightbox (supports both <img> and inline <svg> ER/schema diagrams!)
  const imgModal = $('#imgModal');
  const zoomImage=$('#imgModalSrc');
  const controls=document.createElement('div');
  controls.className='zoomControls';
  controls.innerHTML='<button aria-label="Thu nhỏ">−</button><button>Vừa màn hình</button><button aria-label="Phóng lớn">+</button>';
  imgModal.append(controls);
  function zoomBy(factor){
    if(!factor){zoomImage.removeAttribute('style');return}
    const width=zoomImage.getBoundingClientRect().width;
    const next=Math.max(180,Math.min(4800,width*factor));
    zoomImage.style.cssText='width:'+next+'px;max-width:none;max-height:none;flex:none';
  }
  controls.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>zoomBy([1/1.5,0,1.5][i]));
  zoomImage.onclick=()=>zoomBy(zoomImage.style.width?0:2.5);
  const closeImage=()=>{imgModal.classList.remove('open');document.body.classList.remove('zooming')};
  $('#imgModalClose').onclick=closeImage;
  imgModal.onclick=e=>{if(e.target===imgModal)closeImage()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&imgModal.classList.contains('open'))closeImage()});
  document.addEventListener('click',e=>{
    const image=e.target.closest('.lessonFig img,.q-text img,.opt-txt img,.local-imgs img,#ct-body img,.gh-task img');
    const svg=e.target.closest('.svg-box svg,.prose svg');
    if(!image&&!svg)return;
    e.preventDefault();zoomBy(0);
    if(image)zoomImage.src=image.src;
    else{
      const clone=svg.cloneNode(true),box=svg.viewBox.baseVal;
      if(box.width&&box.height){
        clone.setAttribute('width',box.width);clone.setAttribute('height',box.height);
        clone.style.width=box.width+'px';clone.style.height=box.height+'px';
      }
      zoomImage.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone));
    }
    imgModal.classList.add('open');document.body.classList.add('zooming');
    imgModal.scrollTo(0,0);
  });

  // Navigation
  let currentView = 'quiz';
  const tabScrollPositions = new Map();
  const activePanes = () => [...document.querySelectorAll('.view.active .pane-body,.view.active .theoryNavBody,.view.active .studio')];
  function go(view, restorePosition = false) {
    if (restorePosition && currentView === view) return;
    if (restorePosition) tabScrollPositions.set(currentView, [scrollY, ...activePanes().map(pane => pane.scrollTop)]);
    if(currentView==='solver'&&view!=='solver'&&$('#fdR')){
      solverState={r:$('#fdR').value,f:$('#fdF').value,x:$('#fdX').value,parts:$('#fdParts').value};
    }
    if (currentView === 'sql' && view !== 'sql') unmountJudge();
    currentView = view;
    document.querySelectorAll('.nav-tab').forEach(b => {
      const active = b.dataset.nav === view;
      b.classList.toggle('active', active);
      if (active) b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    $('#mainContainer').classList.toggle('wide', view === 'sql');
    if (view === 'quiz') renderQuiz();
    if (view === 'theory') renderTheory();
    if (view === 'flashcards') renderFlashcards();
    if (view === 'solver') renderSolver();
    if (view === 'sql') renderSqlArena();
    const position = restorePosition ? tabScrollPositions.get(view) : null;
    if(position) activePanes().forEach((pane,i) => { pane.scrollTop = position[i+1] || 0; });
    window.scrollTo({ top: position?.[0] || 0, behavior: 'instant' });
    const nav = $('#navTabs'), active = nav.querySelector('[aria-current]');
    if(active){
      const tab = active.getBoundingClientRect(), strip = nav.getBoundingClientRect();
      if(tab.right > strip.right) nav.scrollLeft += tab.right - strip.right;
      else if(tab.left < strip.left) nav.scrollLeft -= strip.left - tab.left;
    }
  }
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => go(el.dataset.nav, true));
  });

  // ---------------- MARKDOWN + MATH RENDERER ----------------
  function prettifyLatex(tex) {
    return tex
      .replace(/\\text\{([^}]*)\}/g, '$1')
      .replace(/\\textbf\{([^}]*)\}/g, '$1')
      .replace(/\\underline\{([^}]*)\}/g, '<u>$1</u>')
      .replace(/\\big\(|\\Big\(|\\left\(/g, '(')
      .replace(/\\big\)|\\Big\)|\\right\)/g, ')')
      .replace(/\\big\{|\\Big\{|\\left\\\{|\\\{/g, '{')
      .replace(/\\big\}|\\Big\}|\\right\\\}|\\\}/g, '}')
      .replace(/\\;/g, ' ')
      .replace(/\\mathfrak\{F\}/g, '𝔉')
      .replace(/\\twoheadrightarrow/g, '↠')
      .replace(/\\forall/g, '∀')
      .replace(/\\exists/g, '∃')
      .replace(/\\xrightarrow\{([^}]*)\}/g, ' →[$1] ')
      .replace(/\\rightarrow|\\to/g, '→')
      .replace(/\\leftrightarrow/g, '↔')
      .replace(/\\Rightarrow/g, '⇒')
      .replace(/\\Leftrightarrow|\\iff/g, '⇔')
      .replace(/\\models/g, '⊨')
      .replace(/\\equiv/g, '≡')
      .replace(/\\subseteq/g, '⊆')
      .replace(/\\subsetneq|\\subset/g, '⊂')
      .replace(/\\supset/g, '⊃')
      .replace(/\\in\b/g, '∈')
      .replace(/\\notin\b/g, '∉')
      .replace(/\\ni\b/g, '∋')
      .replace(/\\not\\ni/g, '∌')
      .replace(/\\cup/g, '∪')
      .replace(/\\cap/g, '∩')
      .replace(/\\emptyset/g, '∅')
      .replace(/\\times/g, '×')
      .replace(/\\div/g, '÷')
      .replace(/\\neq/g, '≠')
      .replace(/\\le\b/g, '≤')
      .replace(/\\ge\b/g, '≥')
      .replace(/\\land/g, '∧')
      .replace(/\\lor/g, '∨')
      .replace(/\\neg/g, '¬')
      .replace(/\\bowtie/g, '⋈')
      .replace(/\\ltimes/g, '⋉')
      .replace(/\\sigma/g, 'σ')
      .replace(/\\pi/g, 'π')
      .replace(/\\rho/g, 'ρ')
      .replace(/\\theta/g, 'θ')
      .replace(/\\Omega/g, 'Ω')
      .replace(/\\dots|\\cdots/g, '…')
      .replace(/\\min\b/g, 'min')
      .replace(/\\max\b/g, 'max')
      .replace(/\\lceil/g, '⌈')
      .replace(/\\rceil/g, '⌉')
      .replace(/\\bmod\b/g, 'mod')
      .replace(/\\log\b/g, 'log')
      .replace(/\\#/g, '#')
      .replace(/\\_/g, '_')
      .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>')
      .replace(/\^\+/g, '⁺')
      .replace(/\_\{([^}]*)\}/g, '<sub>$1</sub>')
      .replace(/\\([a-zA-Z]+)/g, '$1')
      .trim();
  }

  function typeset(tex,displayMode=false){
    try{return katex.renderToString(tex,{displayMode,output:'mathml',throwOnError:true,trust:false,strict:'ignore'});}
    catch{return prettifyLatex(esc(tex));}
  }
  function renderInline(text) {
    const codes = [];
    let s = text.replace(/`([^`]+)`/g, (_, c) => {
      codes.push(`<code>${esc(c)}</code>`);
      return `\u0000C${codes.length - 1}\u0000`;
    });
    const maths = [];
    s = s.replace(/\$([^$]+)\$/g, (_, m) => {
      if(/^\\text\{[^{}]+\}(?:\s*[+=]\s*\\text\{[^{}]+\})+$/.test(m))return esc(m.replace(/\\text\{([^{}]+)\}/g,'$1'));
      maths.push(`<span class="math-inline">${typeset(m)}</span>`);
      return `\u0000M${maths.length - 1}\u0000`;
    });
    s = esc(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
      .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
      .replace(/\u0000M(\d+)\u0000/g, (_, i) => maths[+i])
      .replace(/\u0000C(\d+)\u0000/g, (_, i) => codes[+i]);
    return s;
  }

  function formatQuizAlgebra(text) {
    const source = String(text ?? '').replace(/\u200B/g, '');
    const indices = /([σπρ⋈γ])_(?:\{([^{}]+)\}|\(([^()]+)\)|([\p{L}][\p{L}\p{N}_]*(?:\s*(?:[<>]=?|[=≤≥≠])\s*(?:'[^']*'|′[^′]*′|[+-]?\d+(?:\.\d+)?))?))/gu;
    let html = '', offset = 0;
    for (const match of source.matchAll(indices)) {
      const [token, operator, braced, parenthesized, plain] = match;
      const index = (braced ?? parenthesized ?? plain).replace(/,\s*/g, ', ');
      html += esc(source.slice(offset, match.index)) + operator + '<sub class="algebra-index">' + esc(index) + '</sub>';
      offset = match.index + token.length;
    }
    return html + esc(source.slice(offset));
  }

  function splitQuizSchema(question) {
    const lines = question.trim().split(/\r?\n/);
    const heading = /^(?:(Dùng (?:MySQL|SQL Server)\.)\s*)?Cho(?:\s+(?:các|một|quan hệ|bảng|lược đồ|CSDL|cơ sở dữ liệu|sau|gồm))+\s*:\s*$/iu.exec(lines[0]);
    if (!heading) return null;
    const relation = /^\s*([\p{L}_][\p{L}\p{N}_]*)\s*\(\s*([\p{L}_][\p{L}\p{N}_]*(?:\s*,\s*[\p{L}_][\p{L}\p{N}_]*)*)\s*\)\s*\.?\s*$/u;
    const tables = [];
    let index = 1;
    while (index < lines.length) {
      const row = relation.exec(lines[index]);
      if (!row) break;
      tables.push({ name: row[1], columns: row[2].split(/\s*,\s*/) });
      index++;
    }
    const body = lines.slice(index).join('\n').trim();
    if (!tables.length || !body) return null;
    return { tables, text: heading[1] ? heading[1] + ' ' + body : body };
  }

  function renderQuizSchema(schema, open) {
    if (!schema) return '';
    return '<details class="quizSchema"' + (open ? ' open' : '') +
      '><summary>Lược đồ · ' + schema.tables.length + ' bảng</summary><dl>' +
      schema.tables.map(table => '<div><dt><code>' + esc(table.name) + '</code></dt><dd><code>' +
        table.columns.map(esc).join(', ') + '</code></dd></div>').join('') + '</dl></details>';
  }

  function formatQuizFdText(text, isPrompt = false) {
    const source = String(text ?? '');
    const attributes = value => value.trim().split(/[\s,]+/).join(', ');
    const inline = value => esc(value.replace(/[-=]+>/g, ' → ')
      .replace(/([A-Z])\s*→\s*([A-Z])/g, '$1 → $2')).replace(
        /(?:\{([A-Z](?:[\s,]+[A-Z])*)}|\b([A-Z]{1,6})\(([A-Z](?:[\s,]+[A-Z])*)\))/g,
        (_, set, relation, columns) => set
          ? `<span class="quizFormula">{${attributes(set)}}</span>`
          : `<span class="quizFormula">${relation}(${attributes(columns)})</span>`);
    if (!isPrompt) return inline(source);

    const assignment = /\b([A-Z])\s*=\s*\{([^{}]+)}/.exec(source);
    if (!assignment) return inline(source);
    const rules = assignment[2].trim().replace(/[;,]\s*$/, '').split(/\s*[;,]\s*/).map(rule => rule.replace(/\s+/g, ''));
    if (!rules.length || !rules.every(rule => /^[A-Z]+(?:[-=]+>|→)[A-Z]+$/.test(rule))) return inline(source);

    const prefix = source.slice(0, assignment.index).trimEnd();
    const suffix = source.slice(assignment.index + assignment[0].length).replace(/^\s*[.,]?\s*/, '');
    return inline(prefix) + `<div class="quizFdRules" aria-label="Tập phụ thuộc hàm">
      <span>${assignment[1]} = {</span>
      ${rules.map((rule, index) => `<span>${inline(rule)}${index === rules.length - 1 ? '' : ','}</span>`).join('')}
      <span>}</span>
    </div>` + inline(suffix);
  }

  function markdownTableCells(line) {
    const content = line.trim().replace(/^\|/, '');
    const cells = [];
    let cell = '';
    const tokens = /`[^`\n]+`|\$[^$\n]+\$|\\\||\||[^`$\\|]+|./g;
    for (const [token] of content.matchAll(tokens)) {
      if (token === '|') {
        cells.push(cell.trim());
        cell = '';
      } else {
        cell += token === '\\|' ? '|' : token;
      }
    }
    if (cell.trim() || !content.endsWith('|')) cells.push(cell.trim());
    return cells;
  }

  function renderMarkdown(md) {
    const blocks = [];
    let src = md.replace(/<!--[\s\S]*?-->/g, '').replace(/<svg[\s\S]*?<\/svg>/gi, m => {
      blocks.push(`<div class="svg-box" title="Bấm để phóng to">${m}</div>`);
      return `\n\u0000B${blocks.length - 1}\u0000\n`;
    });
    src = src.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
      blocks.push(`<div class="code-wrap"><button class="copy-code-btn" type="button">Copy</button><pre><code>${esc(code.trimEnd())}</code></pre></div>`);
      return `\n\u0000B${blocks.length - 1}\u0000\n`;
    });
    src = src.replace(/\$\$([\s\S]*?)\$\$/g, (_, m) => {
      blocks.push(`<div class="math-block">${typeset(m.trim(),true)}</div>`);
      return `\n\u0000B${blocks.length - 1}\u0000\n`;
    });

    const lines = src.split('\n');
    let out = '', i = 0;
    while (i < lines.length) {
      const tr = lines[i].trim();
      if (!tr) { i++; continue; }
      const fig=tr.match(/^\[\[(book|\d+)\/(\d+)\/(.+)\]\]$/);
      if(fig){
        const visual=lessonTable(fig[1]+'/'+fig[2]);if(visual){out+=visual;i++;continue;}
        const url=fig[1]==='book'?'assets/figures/book-'+fig[2]+'.jpg':'assets/readings/'+fig[1]+'-'+(Number(fig[2])-1)+'.jpg';
        out+='<figure class="lessonFig"><a href="'+url+'" target="_blank" rel="noopener"><img loading="lazy" src="'+url+'" alt="'+esc(fig[3])+'"></a><figcaption>'+esc(fig[3])+' · Bấm hình để xem lớn</figcaption></figure>';
        i++;continue;
      }
      const bm = tr.match(/^\u0000B(\d+)\u0000$/);
      if (bm) { out += blocks[+bm[1]]; i++; continue; }
      if (/^---+$/.test(tr)) { out += '<hr>'; i++; continue; }
      const hm = tr.match(/^(#{2,4})\s+(.+)$/);
      if (hm) {
        const lvl = hm[1].length;
        const hText = hm[2];
        const hid = 'sec-' + hText.toLowerCase().replace(/[^a-z0-9à-ỹ]+/gi, '-').replace(/^-|-$/g, '').slice(0, 42) + '-' + i;
        out += `<h${lvl} id="${hid}">${renderInline(hText)}</h${lvl}>`;
        i++; continue;
      }
      if (tr.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|') && /---/.test(lines[i + 1])) {
        const hs = markdownTableCells(tr); i += 2;
        out += '<table><thead><tr>' + hs.map(h => `<th>${renderInline(h)}</th>`).join('') + '</tr></thead><tbody>';
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          out += '<tr>' + markdownTableCells(lines[i]).map(c => `<td>${renderInline(c)}</td>`).join('') + '</tr>';
          i++;
        }
        out += '</tbody></table>';
        continue;
      }
      if (/^(\*|-|\d+\.)\s+/.test(tr)) {
        const marker = /^(\s*)(\d+\.|[-*])\s+(.+)$/;
        function list(first) {
          const depth=first[1].length, ordered=/^\d/.test(first[2]);
          const tag=ordered?'ol':'ul';
          let html=ordered?'<ol start="'+parseInt(first[2],10)+'">':'<ul>';
          while(i<lines.length){
            const m=lines[i].match(marker);
            if(!m||m[1].length!==depth||/^\d/.test(m[2])!==ordered)break;
            html+='<li>'+renderInline(m[3]);i++;
            while(i<lines.length){
              const child=lines[i].match(marker);
              if(child&&child[1].length>depth)html+=list(child);
              else if(!child&&lines[i].trim()&&lines[i].search(/\S/)>depth&&!/^(#|\||---|\u0000B)/.test(lines[i].trim())){
                html+='<div>'+renderInline(lines[i++].trim())+'</div>';
              }else break;
            }
            html+='</li>';
          }
          return html+'</'+tag+'>';
        }
        out+=list(lines[i].match(marker));
        continue;
      }
      if (/^\*?\*?(BẪY|CẢNH BÁO|CHÚ Ý|LƯU Ý|MẸO|KẾT LUẬN|ĐỊNH LÝ|CÔNG THỨC)/i.test(tr.replace(/^\*\s+/, ''))) {
        const cls = /BẪY|CẢNH BÁO/i.test(tr) ? 'danger' : /LƯU Ý|CHÚ Ý/i.test(tr) ? 'warn' : /KẾT LUẬN|ĐÁP ÁN/i.test(tr) ? 'ok' : '';
        out += `<div class="callout ${cls}">${renderInline(tr.replace(/^\*\s+/, ''))}</div>`;
        i++; continue;
      }
      out += `<p>${renderInline(tr)}</p>`;
      i++;
    }
    return out;
  }

  // ---------------- 1. QUIZ ENGINE (DEFAULT, CLEAN, MCQ-FIRST) ----------------
  let quizBank = 'all'; // all | ptit250 | hutech356 | erd143 | mock
  let quizFilter = { cat: 'all', q: '', mode: 'all' };
  let quizIdx = 0;
  let topicsOpen=localStorage.getItem('quizTopics')==='1';
  let quizFocus = localStorage.getItem('quizFocus') === '1';
  const quizIcon = path => '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  let quizSize=[17,19,21,23,25].includes(+localStorage.getItem('quizSize'))?+localStorage.getItem('quizSize'):17;
  let quizList = [];
  let quizShuffledOrder = null;
  let quizOrder = 'topic';
  let quizTools = '';
  let quizSchemaOpen = '';
  let autoNextTimer = null;
  let answeredInFilter=null;
  let mockData = null;

  function clearAutoNext() {
    if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = null; }
  }
  function stopMockTimer() {
    if (mockData && mockData.interval) { clearInterval(mockData.interval); mockData.interval = null; }
  }

  refreshMarks();
  // Reviewed pairs test the same proposition with the same inputs.
  const quizAliases = new Map();
  for (const [bank, pairs] of Object.entries({
    sqlMcq143: [[28,2],[29,3],[30,4],[31,5],[6,32],[8,34],[9,35],[36,10],
      [37,11],[12,38],[39,13],[40,14],[41,15],[16,42],[17,43],[44,18],[19,45],[46,20],[24,4]],
    ptit250: [[26,22],[117,116],[159,158],[144,142],[218,142]],
    hutech356: [[90,21],[92,43],[94,22],[96,23],[98,24],[99,25],[100,44],[101,28],
      [107,29],[108,30],[114,26],[115,27],[123,31],[125,32],[131,33],[134,34],
      [153,37],[158,48],[160,49],[171,50],[175,51],[176,40],[179,52],[185,149],
      [188,54],[189,55],[193,57],[200,142],[222,62],[251,63],[255,65],[292,62],
      [151,73],[314,73],[150,36],[168,38],[352,262],[353,263],[354,264],[190,56],[351,261],[326,180],[319,139],[339,135],[342,78],[346,77],[356,266]]
  })) {
    for (const [duplicate, retained] of pairs) quizAliases.set(bank+':'+duplicate,bank+':'+retained);
  }
  quizAliases.set('bangocQA:'+DATA.bangocQA[5].id,'sqlMcq143:1');
  for (const [bank, pairs] of Object.entries({
    ptit250: [[56,54],[97,230],[194,193],[237,78],[239,83],[179,124]],
    hutech356: [[37,25],[46,29],[39,174],[86,41],[87,42],[199,58],[208,59],[61,216],[254,64],[72,307],[329,269],[303,306],[155,253],[154,253],[355,265],[156,253],[70,297]],
    sqlMcq143: [[139,122]],
    phuthuocham: [[55,1],[56,2],[54,14],[58,3],[10,60],[48,12],[75,12],[61,18],[63,45],[62,40]],
    chuanhoa: [[47,7],[51,6],[52,7],[53,8],[39,27],[41,6],[42,7],[44,9],[45,20],[10,20],[24,19],[25,20],[22,18],[43,8],[18,8]],
    daisoquanhe: [[1,26],[2,27],[28,3],[29,4],[31,6],[25,20],[19,24],[32,7],[23,18]],
    anhxa: [[38,34],[54,3],[22,6],[16,6]],
  })) {
    for (const [duplicate, retained] of pairs) quizAliases.set(bank+':'+duplicate,bank+':'+retained);
  }
  for (const [duplicate, retained] of [
    ['anhxa:11','erd143:5ba40720-67e1-4d07-8e7f-2686b35673c5'],
    ['anhxa:32','erd143:5ba40720-67e1-4d07-8e7f-2686b35673c5'],
    ['erd143:ff4c98b1-d0f7-4c66-b989-4e182a1d0ff4','anhxa:34'],
    ['erd143:a854c3eb-cd23-4d13-9c92-5d874e12204b','anhxa:13'],
    ['erd143:279c9aa1-d9c4-4148-b31d-7184c2bb0713','anhxa:17'],
    ['erd143:c2c3f07b-a3ce-431f-ac78-67a783a81a3e','anhxa:30'],
    ['erd143:5bd0d608-3baa-4d86-8614-f2c46f7f1880','phuthuocham:24'],
    ['erd143:90e16548-ae38-4656-b79c-38dcd3d2c7f7','phuthuocham:25'],
    ['erd143:de2314c7-3f79-4946-8c44-8003eb8c201d','phuthuocham:26'],
    ['anhxa:37','anhxa:33'],
    ['daisoquanhe:35','daisoquanhe:10'],
    ['erd143:705baa08-088f-49d9-a0fe-aafed14a428f','phuthuocham:27'],
    ['erd143:68bde571-53a8-4c5f-85d0-9871203e7211','phuthuocham:27'],
    ['erd143:ac20c68b-d5a5-4e23-9863-6602ee185c38','phuthuocham:27'],
    ['erd143:d210fa9f-4c02-4770-ba9d-891a5af2d5f0','phuthuocham:27'],
    ['erd143:b10955fa-148d-48a0-befc-498b8e44e419','phuthuocham:34'],
    ['erd143:d1eb8de3-1ac6-4a18-8172-46a0c5b7106c','phuthuocham:35'],
    ['erd143:a9917487-fda7-46e3-9dad-ca78cb3dd3c3','phuthuocham:36'],
    ['erd143:61883c39-e28c-4fc2-9ded-e5a3b2146eab','phuthuocham:37'],
    ['erd143:8a43a62b-8cc1-446a-8724-e4e905b14ab6','chuanhoa:11'],
    ['erd143:262d3ac2-45d8-493a-9f88-f5d7bffc9342','chuanhoa:12'],
    ['erd143:2d7ee966-4803-40bf-8067-78a5b800629b','chuanhoa:16'],
    ['erd143:ecb8fc23-70e1-478d-abaf-6d88179129af','chuanhoa:17'],
    ['erd143:a7ce7e26-58cf-41cc-8a9f-58083a6af451','erd143:b88ab4e6-2fb5-44a8-90b9-73ee0abd2faa'],
    ['erd143:bc797236-1cc1-4fc5-9057-2f9cb57868c3','erd143:f5e8a7b6-8bd7-4745-88bb-c53c3a57b7b0'],
    ['erd143:dc01676b-5741-4860-952d-8989b36f263a','erd143:b23029dc-b37e-4cbc-9711-ab77ecf29946'],
    ['ptit250:132','sqlMcq143:7'],
    ['ptit250:138','sqlMcq143:142'],
    ['ptit250:143','sqlMcq143:143'],
    ['sqlMcq143:33','sqlMcq143:7'],
    ['sqlMcq143:136','sqlMcq143:13'],
    ['sqlMcq143:107','sqlMcq143:102'],
    ['sqlMcq143:121','sqlMcq143:48'],
    ['sqlMcq143:125','sqlMcq143:5'],
    ['sqlMcq143:209','sqlMcq143:103'],
    ['sqlMcq143:225','sqlMcq143:234'],
    ['sqlMcq143:233','sqlMcq143:202'],
    ['hutech356:252','ptit250:191'],
    ['hutech356:316','ptit250:191'],
    ['hutech356:323','hutech356:166'],
    ['ptit250:137','hutech356:169'],
    ['ptit250:145','hutech356:56'],
    ['ptit250:176','ptit250:175'],
    ['hutech356:49','hutech356:48'],
    ['hutech356:64','hutech356:48'],
    ['hutech356:216','hutech356:11'],
    ['hutech356:227','ptit250:185'],
    ['sqlMcq143:3','ptit250:185'],
    ['hutech356:231','hutech356:162'],
    ['hutech356:308','hutech356:40'],
    ['hutech356:325','hutech356:169'],
    ['bangocQA:12','ptit250:24'],
    ['sqlMcq143:207','ptit250:24'],
    ['ptit250:102','sqlMcq143:13'],
    ['sqlMcq143:112','sqlMcq143:7'],
    ['phuthuocham:78','phuthuocham:20'],
    ['phuthuocham:15','phuthuocham:20'],
    ['phuthuocham:45','phuthuocham:20'],
    ['phuthuocham:38','phuthuocham:50'],
    ['phuthuocham:51','phuthuocham:7'],
    ['phuthuocham:79','phuthuocham:16'],
    ['erd143:77a42df4-8874-4151-b5b0-896fe6ce13c8','anhxa:19'],
    ['hutech356:9','hutech356:6'],
    ['hutech356:20','sqlMcq143:1'],
    ['hutech356:62','hutech356:25'],
    ['hutech356:93','hutech356:22'],
    ['hutech356:117','hutech356:45'],
    ['hutech356:145','hutech356:35'],
    ['hutech356:184','hutech356:57'],
    ['hutech356:186','hutech356:53'],
    ['hutech356:224','hutech356:116'],
    ['hutech356:225','hutech356:45'],
    ['hutech356:236','hutech356:144'],
    ['hutech356:285','hutech356:44'],
    ['hutech356:287','hutech356:69'],
    ['hutech356:289','hutech356:218'],
    ['hutech356:347','hutech356:218'],
    ['hutech356:299','hutech356:109'],
    ['hutech356:345','hutech356:205'],
    ['ptit250:104','sqlMcq143:103'],
    ['ptit250:105','sqlMcq143:102'],
    ['ptit250:106','ptit250:185'],
    ['ptit250:140','ptit250:139'],
    ['ptit250:168','ptit250:128'],
    ['ptit250:177','ptit250:136'],
    ['ptit250:199','ptit250:200'],
    ['ptit250:212','ptit250:136'],
    ['bangocQA:3','hutech356:22'],
    ['bangocQA:14','sqlMcq143:102'],
    ['bangocQA:15','sqlMcq143:14'],
    ['bangocQA:16','sqlMcq143:5'],
    ['bangocQA:17','sqlMcq143:13'],
    // Reviewed equivalents keep the clearer prompt, including exercises that only rename attributes.
    ['ptit250:124','ptit250:187'],
    ['ptit250:81','ptit250:82'],
    ['ptit250:242','ptit250:41'],
    ['ptit250:42','ptit250:240'],
    ['ptit250:89','ptit250:43'],
    ['ptit250:94','ptit250:224'],
    ['phuthuocham:9','phuthuocham:44'],
    ['phuthuocham:72','phuthuocham:44'],
    ['phuthuocham:17','phuthuocham:36'],
    ['phuthuocham:80','phuthuocham:36'],
    ['phuthuocham:52','phuthuocham:13'],
    ['phuthuocham:57','phuthuocham:5'],
    ['phuthuocham:60','phuthuocham:73'],
    ['ptit250:225','ptit250:55'],
    ['chuanhoa:2','chuanhoa:7'],
    ['chuanhoa:31','chuanhoa:7'],
    ['chuanhoa:21','chuanhoa:7'],
    ['chuanhoa:14','chuanhoa:6'],
    ['chuanhoa:35','chuanhoa:19'],
    ['chuanhoa:8','ptit250:98'],
    ['chuanhoa:36','chuanhoa:30'],
    ['chuanhoa:20','ptit250:188'],
    ['chuanhoa:55','ptit250:188'],
    ['hutech356:58','hutech356:340'],
    ['hutech356:253','ptit250:191'],
    ['hutech356:317','ptit250:191'],
    ['hutech356:324','ptit250:191'],
    ['hutech356:44','ptit250:170'],
    ['hutech356:60','hutech356:211'],
    ['erd143:1e863c0e-3a89-47e7-8cfa-f5cb2085354d','anhxa:6'],
    ['daisoquanhe:17','daisoquanhe:11'],
    ['sqlMcq143:146','sqlMcq143:103'],
  ]) quizAliases.set(duplicate,retained);

  function uniqueQuiz(pool){
    const seen=new Map();
    return pool.filter(q=>{
      const id=q._bank+':'+q._key;
      if(q.variant||quizAliases.has(id))return false;
      if(q.svg||q.images?.length||q.localImgs?.length||q.optionImages?.flat().some(Boolean)||q.content?.includes('<img'))return true;
      const norm=x=>String(x).normalize('NFC').toLowerCase().replace(/<\/?p>|&nbsp;|^\s*[a-d][.)]\s+|[\s?]+$/gi,'').replace(/\s+/g,' ').trim();
      const opts=(q.options||q.answers).map(norm);
      const prompt=norm(q.question||q.content);
      // Use answer text to match repeated theory questions with different distractors.
      // Generic prompts still need the complete option set to establish equivalence.
      const generic=/^(chọn|hãy chọn|câu nào|câu lệnh nào|phát biểu nào|khẳng định nào)/.test(prompt);
      const theory=q._bank==='hutech356'&&!generic&&opts[q.answer]?.length>=10&&
        !/tất cả|cả hai|cả ba|cả 2|cả 3|các phương án/.test(opts[q.answer]);
      const key=JSON.stringify([prompt,opts[q.answer],theory?null:opts.sort()]);
      if(seen.has(key)){
        quizAliases.set(id,seen.get(key));
        return false;
      }
      seen.set(key,id);
      return true;
    });
  }
  function getUnifiedPool(bank) {
    const os = DATA.onthiSets || {};
    if (bank === 'review' || bank === 'missing') return getUnifiedPool('erd143').filter(q=>bank==='missing'?q.rebuilt&&!q.variant:!(q.answer>=0)&&!q.hasBrokenImg);
    if (bank === 'ptit250') return DATA.ptit250.map(q => ({ ...q, _bank: 'ptit250', _key: q.id, _label: 'PTIT' }));
    if (bank === 'hutech356') return DATA.hutech356.map(q => ({ ...q, _bank: 'hutech356', _key: q.id, _label: 'Hutech' }));
    if (bank === 'bangocQA') return (DATA.bangocQA || []).map(q => ({ ...q, _bank: 'bangocQA', _key: q.id, _label: 'GitHub QA' }));
    if (bank === 'sqlMcq143') return (DATA.sqlMcq143 || []).map((q, idx) => ({ ...q, _bank: 'sqlMcq143', _key: q.id, _num: idx + 1, _label: q.category }));
    if (bank === 'erd143') return DATA.erd143.map((q, idx) => ({ ...q, _bank: 'erd143', _key: q.id, _num: idx + 1, _label: 'ERD' }));
    if (bank === 'anhxa') return (os.anhxa || []).map(q => ({ ...q, _bank: 'anhxa', _key: q.id, _label: 'Ánh xạ' }));
    if (bank === 'phuthuocham') return (os.phuthuocham || []).map(q => ({ ...q, _bank: 'phuthuocham', _key: q.id, _label: 'PTH' }));
    if (bank === 'chuanhoa') return (os.chuanhoa || []).map(q => ({ ...q, _bank: 'chuanhoa', _key: q.id, _label: 'Chuẩn hóa' }));
    if (bank === 'daisoquanhe') return (os.daisoquanhe || []).map(q => ({ ...q, _bank: 'daisoquanhe', _key: q.id, _label: 'ĐSQH' }));
    // The combined question bank excludes reviewed duplicates.
    return uniqueQuiz([
      ...DATA.ptit250.map(q => ({ ...q, _bank: 'ptit250', _key: q.id, _label: 'PTIT' })),
      ...DATA.hutech356.map(q => ({ ...q, _bank: 'hutech356', _key: q.id, _label: 'Hutech' })),
      ...(DATA.bangocQA || []).map(q => ({ ...q, _bank: 'bangocQA', _key: q.id, _label: 'GitHub QA' })),
      ...(DATA.sqlMcq143 || []).filter(q => q.answer >= 0).map((q, idx) => ({ ...q, _bank: 'sqlMcq143', _key: q.id, _num: idx + 1, _label: q.category })),
      ...(os.anhxa || []).filter(q => q.answer >= 0).map(q => ({ ...q, _bank: 'anhxa', _key: q.id, _label: 'Ánh xạ' })),
      ...(os.phuthuocham || []).filter(q => q.answer >= 0).map(q => ({ ...q, _bank: 'phuthuocham', _key: q.id, _label: 'PTH' })),
      ...(os.chuanhoa || []).filter(q => q.answer >= 0).map(q => ({ ...q, _bank: 'chuanhoa', _key: q.id, _label: 'Chuẩn hóa' })),
      ...(os.daisoquanhe || []).filter(q => q.answer >= 0).map(q => ({ ...q, _bank: 'daisoquanhe', _key: q.id, _label: 'ĐSQH' })),
      ...DATA.erd143.map((q, idx) => ({ ...q, _bank: 'erd143', _key: q.id, _num: idx + 1, _label: 'ERD' })).filter(q => q.answer >= 0),
    ]);
  }

  function migrateMergedProgress() {
    const key = 'csdl-quiz-alias-audit-v17';
    if (state[key]) return;
    getUnifiedPool('all'); // Resolve exact duplicates before migrating their saved state.
    const byBank = new Map();
    function locate(id) {
      const bank = id.slice(0, id.indexOf(':'));
      if (!byBank.has(bank)) byBank.set(bank, new Map(getUnifiedPool(bank).map(q => [qid(q), q])));
      return byBank.get(bank).get(id);
    }
    const optionText = value => String(value ?? '').normalize('NFC').toLowerCase()
      .replace(/<\/?(?:p|span|strong|code)\b[^>]*>/g, '').replace(/\s+/g, ' ').replace(/[.?!]+$/, '').trim();
    for (const [id, first] of quizAliases) {
      const from = locate(id);
      if (!from) continue;
      const saved = state.quiz[from._bank]?.[from._key];
      if (!saved) continue;
      let target = first;
      const visited = new Set([id]);
      while (quizAliases.has(target) && !visited.has(target)) {
        visited.add(target);
        target = quizAliases.get(target);
      }
      if (visited.has(target)) continue;
      const to = locate(target);
      if (!to || !state.quiz[to._bank]) continue;
      const existing = state.quiz[to._bank][to._key] || {};
      const merged = { ...existing };
      if (saved.flag) merged.flag = true;
      if (merged.picked === undefined && Number.isInteger(saved.picked)) {
        const fromOptions = from.options || from.answers;
        const toOptions = to.options || to.answers;
        const selected = optionText(fromOptions[saved.picked]);
        const equivalent = toOptions.findIndex(value => optionText(value) === selected);
        const picked = saved.picked === from.answer ? to.answer : equivalent;
        if (picked >= 0) {
          merged.picked = picked;
          merged.correct = picked === to.answer;
          delete merged.mark;
        } else if (!merged.mark) merged.mark = 'wrong';
      } else if (!merged.mark && merged.picked === undefined && saved.mark) merged.mark = saved.mark;
      state.quiz[to._bank][to._key] = merged;
    }
    state[key] = true;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
  }

  function getItemState(item) {
    return (state.quiz[item._bank] || {})[item._key] || {};
  }
  function setItemState(item, patch) {
    state.quiz[item._bank][item._key] = Object.assign({}, getItemState(item), patch);
    saveState();
  }

  let courseExams;
  function examSets() {
    return courseExams ??= courseExam.build(getUnifiedPool('all'), window.ptitLocal || []);
  }

  function courseTitle(course) {
    return course === 'random' ? 'Đề ngẫu nhiên' : 'Đề ' + String(course + 1).padStart(2, '0');
  }

  function courseSql(attempt) {
    if (attempt.course !== 'random') return examSets()[attempt.course]?.sql;
    const byId = new Map(examSets().flatMap(set => set.sql.map(problem => [problem.id, problem])));
    return attempt.sqlIds?.map(id => byId.get(id));
  }

  function startCourseExam(course) {
    const set = course === 'random' ? courseExam.random(examSets()) : examSets()[course];
    if (set?.theory.length !== 30 || set.sql.length !== 8) {
      alert('Đề này chưa đủ câu hợp lệ.');
      return;
    }
    startMockExam(30, course, set);
  }

  function startMockExam(count = 40, course = null, set = null) {
    quizTools = '';
    clearAutoNext();
    stopMockTimer();
    const pool = set ? set.theory : getUnifiedPool('all').filter(q=>!q.variant&&Number.isInteger(q.answer)&&q.answer>=0);
    for (let i = set ? 0 : pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const mins = set ? 40 : Math.max(10, Math.round(count * 1.1));
    quizBank = 'mock';
    mockData = {
      questions: pool.slice(0, count),
      answers: {},
      flags: {},
      submitted: false,
      remaining: mins * 60,
      deadline: Date.now() + mins * 60_000,
      course,
      sqlIds: course === 'random' ? set.sql.map(problem => problem.id) : undefined,
      phase: 'theory',
      sqlDrafts: {},
      sqlIndex: 0,
      total: count,
      interval: null,
    };
    quizIdx = 0;
    startMockTimer();
    renderQuiz();
  }

  function startMockTimer() {
    stopMockTimer();
    mockData.interval = setInterval(() => {
      if (!mockData) return;
      mockData.remaining = Math.max(0, Math.ceil((mockData.deadline - Date.now()) / 1000));
      const timer = $('#mockTimer');
      if (timer) timer.textContent = fmtTime(mockData.remaining);
      if (mockData.remaining === 0) {
        if (mockData.phase === 'sql') submitCourseSql();
        else submitMock();
      }
    }, 250);
  }

  function showCourseSql() {
    if (mockData.phase === 'between') {
      mockData.phase = 'sql';
      mockData.deadline = Date.now() + 40 * 60_000;
      mockData.remaining = 40 * 60;
      startMockTimer();
    }
    renderQuiz();
  }

  async function submitCourseSql() {
    const attempt = mockData;
    if (!['sql', 'grade-error'].includes(attempt?.phase)) return;
    stopMockTimer();
    const problems = courseSql(attempt);
    if (mysqlSelfReview) {
      attempt.sqlResults = problems.map(() => ({ retry: false }));
      attempt.phase = 'result';
      renderQuiz();
      return;
    }
    attempt.phase = 'grading';
    renderQuiz();
    if (!attempt.sqlResults) attempt.sqlResults = Array(problems.length).fill(null);
    // Keep requests sequential so a mock does not exhaust the local database pool.
    for (let i = 0; i < problems.length; i++) {
      if (attempt.sqlResults[i] && !attempt.sqlResults[i].retry) continue;
      const q = problems[i], draft = attempt.sqlDrafts[q.id]?.trim();
      if (!draft) { attempt.sqlResults[i] = { ok: false, reason: 'Chưa làm' }; continue; }
      const result = await courseExam.check(q.pack, draft, true);
      const reason = result.error || result.reason || '';
      const retry = Boolean(result.retryable);
      attempt.sqlResults[i] = { ok: result.ok === true, retry, reason };
    }
    attempt.phase = attempt.sqlResults.some(r => r.retry) ? 'grade-error' : 'result';
    if (mockData === attempt && currentView === 'quiz' && quizBank === 'mock') renderQuiz();
  }

  function renderCourseSql() {
    const attempt = mockData;
    const root = $('#view-quiz');
    const sql = courseSql(attempt);
    const title = courseTitle(attempt.course);
    if (attempt.phase === 'grading') {
      root.innerHTML = '<div class="q-card" role="status">Đang chấm 8 bài MySQL…</div>';
      return;
    }
    if (attempt.phase === 'result' || attempt.phase === 'grade-error') {
      const theory = attempt.questions.filter((q, i) => attempt.answers[i] === q.answer).length;
      if (mysqlSelfReview) {
        root.innerHTML = `<div class="q-card">
          <h2>${title} · Kết quả lý thuyết ${theory}/30</h2>
          <p>MySQL · Kiểm tra theo lời giải mẫu. Mở từng bài để đối chiếu câu lệnh.</p>
          <ol>${sql.map(q => `<li><details>
            <summary>${esc(q.title)}</summary>
            <p>${esc(attempt.sqlDrafts[q.id]?.trim() ? checkSqlSample(attempt.sqlDrafts[q.id], q.pack.key).message : 'Chưa làm')}</p>
            <h3>Bài làm của bạn</h3>
            <pre>${esc(attempt.sqlDrafts[q.id]?.trim() || 'Chưa làm')}</pre>
            <h3>Lời giải mẫu</h3>
            <pre>${esc(q.pack.key ? formatStudySql(q.pack.key) : 'Chưa có lời giải mẫu.')}</pre>
          </details></li>`).join('')}</ol>
          <div class="seg-group">
            <button class="btn" id="reviewCourseTheory">Xem lại lý thuyết</button>
            <button class="btn" id="exitCourse">Về danh sách đề</button>
          </div></div>`;
        $('#reviewCourseTheory').onclick = () => { attempt.phase = 'review'; quizIdx = 0; renderQuiz(); };
        $('#exitCourse').onclick = () => { quizBank = 'all'; quizIdx = 0; renderQuiz(); };
        return;
      }
      const correct = attempt.sqlResults.filter(r => r.ok).length;
      const failed = attempt.phase === 'grade-error';
      const grade = (7 * theory / 30 + 3 * correct / 8).toFixed(2);
      root.innerHTML = `<div class="q-card">
        <h2>${title} · ${failed ? 'Chưa chấm xong SQL' : grade + '/10'}</h2>
        <p>Lý thuyết ${theory}/30 · SQL ${correct}/8</p>
        <ol>${sql.map((q, i) => {
          const r = attempt.sqlResults[i];
          return `<li><strong>${esc(q.title)}</strong> · ${r.ok ? 'Đúng' : esc(r.reason || 'Chưa khớp mẫu')}</li>`;
        }).join('')}</ol>
        <div class="seg-group">
          ${failed ? '<button class="btn primary" id="retryCourseSql">Chấm lại bài gặp lỗi</button>' : ''}
          <button class="btn" id="reviewCourseTheory">Xem lại lý thuyết</button>
          <button class="btn" id="exitCourse">Về danh sách đề</button>
        </div></div>`;
      $('#retryCourseSql')?.addEventListener('click', submitCourseSql);
      $('#reviewCourseTheory').onclick = () => { attempt.phase = 'review'; quizIdx = 0; renderQuiz(); };
      $('#exitCourse').onclick = () => { quizBank = 'all'; quizIdx = 0; renderQuiz(); };
      return;
    }
    const current = sql[attempt.sqlIndex];
    root.innerHTML = `
      <div class="seg-bar course-toolbar">
        <strong>${title} · SQL MySQL 8.4 · 30%</strong>
        <span class="timer-badge" id="mockTimer">${fmtTime(attempt.remaining)}</span>
        <button class="btn primary" id="submitCourseSql">Nộp phần SQL</button>
      </div>
      <div class="seg-group course-questions" aria-label="Chọn bài SQL">
        ${sql.map((q, i) => `<button class="btn ${i === attempt.sqlIndex ? 'primary' : ''}" data-course-sql="${i}" aria-pressed="${i === attempt.sqlIndex}">Bài ${i + 1}<span aria-hidden="true">${attempt.sqlDrafts[q.id]?.trim() ? ' · ✓' : ''}</span></button>`).join('')}
      </div>
      <div class="course-sql">
        <section class="sql-pane course-problem">
          <div class="pane-head"><strong>Đề bài</strong><button class="btn sm courseJumpEditor" type="button">Đến ô SQL ↓</button></div>
          <div class="pane-body" tabindex="0" role="region" aria-label="Nội dung đề bài"><article class="gh-task">
          <div class="labMeta">${esc(current.body.split('\n')[0])}</div>
          <h2>${esc(current.title)}</h2>${ptitView(current.body, esc)}
        </article></div></section>
        <section class="sql-pane course-work">
          <div class="pane-head"><strong>Bài làm</strong><div class="courseEditorActions"><button class="btn sm courseJumpProblem" type="button">↑ Đề bài</button>${mysqlSelfReview ? '' : '<button class="btn" id="runCourseSql">Chạy thử</button>'}</div></div>
          <textarea id="courseSqlEditor" class="sql-editor" spellcheck="false" wrap="off" aria-label="Bài làm SQL" placeholder="Viết câu lệnh SQL…"></textarea>
          <div class="course-editor-status">${mysqlSelfReview ? 'Xem lời giải sau khi nộp phần SQL' : 'Ctrl + Enter để chạy thử'}</div>
          <div class="pane-body" id="courseSqlOutput" aria-live="polite"></div>
        </section>
      </div>`;
    initSheet(root.querySelector('.gh-task'));
    const editor = $('#courseSqlEditor');
    editor.value = attempt.sqlDrafts[current.id] || '';
    root.querySelector('.courseJumpEditor').onclick = () => {
      root.querySelector('.course-work').scrollIntoView({ block: 'start' });
      editor.focus({ preventScroll: true });
    };
    root.querySelector('.courseJumpProblem').onclick = () => {
      const problem = root.querySelector('.course-problem');
      problem.scrollIntoView({ block: 'start' });
      problem.querySelector('.pane-body').focus({ preventScroll: true });
    };
    editor.oninput = () => {
      attempt.sqlDrafts[current.id] = editor.value;
      root.querySelector('[data-course-sql="' + attempt.sqlIndex + '"] span').textContent = editor.value.trim() ? ' · ✓' : '';
    };
    root.querySelectorAll('[data-course-sql]').forEach(b => b.onclick = () => {
      attempt.sqlIndex = +b.dataset.courseSql;
      renderQuiz();
    });
    const run = $('#runCourseSql'), output = $('#courseSqlOutput');
    if (run) run.onclick = async () => {
      if (!editor.value.trim()) { output.textContent = 'Nhập SQL trước khi chạy.'; return; }
      run.disabled = true;
      output.textContent = 'Đang chạy…';
      const response = await courseExam.check(current.pack, editor.value, false);
      run.disabled = false;
      if (response.error) output.textContent = response.error;
      else {
        output.replaceChildren();
        renderJudgeResult(output, response.got, 'Kết quả của bạn', current.pack.ddl);
      }
    };
    if (run) editor.onkeydown = e => { if (e.ctrlKey && e.key === 'Enter') { e.preventDefault(); run.click(); } };
    $('#submitCourseSql').onclick = () => { if (confirm('Nộp phần SQL ngay?')) submitCourseSql(); };
  }

  function fmtTime(sec) {
    const m = Math.floor(Math.max(0, sec) / 60);
    const s = Math.max(0, sec) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function submitMock() {
    if (!mockData || mockData.submitted) return;
    stopMockTimer();
    mockData.submitted = true;
    if (mockData.course !== null) {
      mockData.phase = 'between';
      renderQuiz();
      return;
    }
    let score = 0;
    mockData.questions.forEach((q, i) => {
      const picked = mockData.answers[i];
      const ok = picked === q.answer;
      if (ok) score++;
      if (picked !== undefined) setItemState(q, { picked, correct: ok });
    });
    const ten = Math.round(score / mockData.total * 100) / 10;
    state.mockHistory.push({ date: new Date().toLocaleString('vi-VN'), total: mockData.total, score, tenScale: ten });
    saveState();
    renderQuiz();
  }

  function renderQuiz() {
    if (quizBank === 'mock' && ['sql', 'grading', 'result', 'grade-error'].includes(mockData?.phase)) {
      renderCourseSql();
      return;
    }
    if (quizBank === 'mock' && mockData?.phase === 'between') {
      $('#view-quiz').innerHTML = '<div class="q-card"><h2>Đã nộp lý thuyết</h2><p>Phần SQL gồm 8 bài MySQL, chiếm 30% điểm. Đồng hồ 40 phút bắt đầu khi mở phần SQL.</p><button class="btn primary" id="startCourseSql">Bắt đầu SQL</button></div>';
      $('#startCourseSql').onclick = showCourseSql;
      return;
    }
    const isMock = quizBank === 'mock' && mockData;
    const rawPool = isMock ? mockData.questions : getUnifiedPool(quizBank);
    const category = x => quizBank === 'all' ? studyTopic(x) : x._bank === 'erd143' ? x.difficulty : x.category;
    const cats = isMock ? [] : [...new Set(rawPool.slice().sort((a,b)=>studyRank(a)-studyRank(b)).map(category))];

    quizList = isMock ? mockData.questions : rawPool.filter(item => {
      if (quizFilter.cat !== 'all') {
        const c = category(item);
        if (c !== quizFilter.cat) return false;
      }
      if (quizFilter.q) {
        const hay = (item.question || item.content || '') + ' ' + (item.options || item.answers || []).join(' ');
        if (!hay.toLowerCase().includes(quizFilter.q.toLowerCase())) return false;
      }
      const st = getItemState(item);
      if(answeredInFilter?.item===qid(item)&&answeredInFilter.filter===JSON.stringify(quizFilter))return true;
      if (quizFilter.mode === 'todo') return st.picked === undefined;
      if (quizFilter.mode === 'wrong') return st.correct === false || st.mark === 'wrong';
      if (quizFilter.mode === 'flag') return !!st.flag;
      if (quizFilter.mode === 'corrected') return !!item.corrected;
      if (quizFilter.mode === 'missing') return !!item.hasBrokenImg;
      if (quizFilter.mode === 'complete') return !item.hasBrokenImg;
      if (quizFilter.mode === 'hasSvg') return !!(item.svg || (item.images && item.images.length) || (item.localImgs && item.localImgs.length));
      return true;
    });

    if (quizShuffledOrder && !isMock) {
      const orderMap = new Map(quizShuffledOrder.map((k, i) => [k, i]));
      quizList = [...quizList].sort((a, b) => (orderMap.get(a._bank + ':' + a._key) ?? 99999) - (orderMap.get(b._bank + ':' + b._key) ?? 99999));
    }
    if (!isMock && !quizShuffledOrder && quizOrder === 'topic') {
      quizList = studyOrder(quizList);
    }
    if(pendingQuiz){
      let index=quizList.findIndex(item=>qid(item)===pendingQuiz);
      if(index<0){
        let retained=pendingQuiz;
        while(quizAliases.has(retained))retained=quizAliases.get(retained);
        index=quizList.findIndex(item=>qid(item)===retained);
      }
      quizIdx=Math.max(0,index);
      pendingQuiz='';
    }
    if (quizIdx >= quizList.length) quizIdx = Math.max(0, quizList.length - 1);
    const cur = quizList[quizIdx];

    const progressPool=!isMock&&quizFilter.cat!=='all'
      ? rawPool.filter(item=>category(item)===quizFilter.cat)
      : rawPool;
    // Progress is measured within the chapter even while reviewing only wrong answers.
    let cOk = 0, cBad = 0, cDone = 0;
    if (isMock) {
      mockData.questions.forEach((q, i) => {
        if (mockData.answers[i] !== undefined) cDone++;
        if (mockData.submitted) {
          if (mockData.answers[i] === q.answer) cOk++;
          else if(mockData.answers[i]!==undefined)cBad++;
        }
      });
    } else {
      progressPool.forEach(item => {
        const st = getItemState(item);
        if (st.picked !== undefined) cDone++;
        if (st.correct === true || st.mark === 'correct') cOk++;
        if (st.correct === false || st.mark === 'wrong') cBad++;
      });
    }
    const pct = progressPool.length ? Math.round(cDone / progressPool.length * 1000) / 10 : 0;

    let mockBanner = '';
    if (isMock && mockData.submitted) {
      const score = mockData.questions.reduce((a, q, i) => a + (mockData.answers[i] === q.answer ? 1 : 0), 0);
      const ten = Math.round(score / mockData.total * 100) / 10;
      mockBanner = `
        <div class="result-banner ${ten >= 5 ? 'pass' : 'fail'}">
          <span>Kết quả thi thử: ${score}/${mockData.total} đúng · Điểm ${ten}/10</span>
          <div style="display:flex;gap:8px">
            ${mockData.course === null ? '<button class="btn sm" id="mockNew40">Thi đề mới (40 câu)</button>' : '<button class="btn sm" id="backCourseResult">Về kết quả đề</button>'}
            <button class="btn sm" id="mockExit">Quay lại luyện tập</button>
          </div>
        </div>
      `;
    }

    const qCardHtml = cur ? (() => {
      const isErd = cur._bank === 'erd143';
      const st = isMock ? { picked: mockData.answers[quizIdx], flag: mockData.flags[quizIdx] } : getItemState(cur);
      const options = isErd ? cur.answers : cur.options;
      const hasAns = cur.answer >= 0;
      const revealed = isMock ? mockData.submitted : (hasAns && st.picked !== undefined);
      const letters = ['A', 'B', 'C', 'D'];
      const svgBlock = cur.svg ? `<div class="svg-box" title="Bấm để phóng to sơ đồ">${cur.svg}</div>` : '';
      const localImgList = cur.images?.length ? cur.images : cur.localImgs || [];
      const localImgBlock = localImgList.length ? `<div class="local-imgs">${localImgList.map((src, i) => `<img src="${esc(src)}" alt="Sơ đồ của câu hỏi${localImgList.length > 1 ? ` (${i + 1}/${localImgList.length})` : ''}" style="max-width:100%;height:auto;border-radius:9px;border:1px solid var(--line);background:#fff;padding:6px;margin:8px 0;cursor:zoom-in;display:block" />`).join('')}</div>` : '';
      const brokenNote = (!cur.svg && !localImgList.length && cur.hasBrokenImg) ? `<div class="note-box" style="margin:-8px 0 16px">Câu này đang thiếu hình và đã được tách khỏi phần thi thử.</div>` : '';
      const erdContent = !revealed ? cur.content?.replace(
        /<small>Chọn cấu trúc cho ISA\. Ký hiệu 1 — N thông thường chỉ quan hệ không định danh\.<\/small>/giu, '') : cur.content;
      const erdCleanContent = (isErd && (cur.hasBrokenImg || cur.svg || localImgList.length)) ? erdContent.replace(/<img[^>]*>/gi, '') : erdContent;
      const erdCleanOpt = o => isErd && cur.hasBrokenImg ? o.replace(/<img[^>]*>/gi, '(Thiếu ảnh gốc)') : (isErd && cur.svg) ? o.replace(/<img[^>]*>/gi, '(Xem sơ đồ ER ở trên)') : o;
      const canSelfCheck = !isMock && !hasAns && st.picked !== undefined;
      const topicRank = studyRank(cur);
      const usesFdNotation = !isErd && [2, 3].includes(topicRank);
      const schema = !isErd && topicRank >= 5 && cur.question ? splitQuizSchema(cur.question) : null;
      const prompt = schema?.text || cur.question;
      const parts = !isErd && !schema && prompt.length > 105 &&
        prompt.match(/^([^?]+[.])\s+((?:Vì sao|Tại sao|Dạng chuẩn|Tập nào|Phương án|Điều kiện|Có thể|Hãy|Truy vấn|Câu lệnh|Kết quả|Khẳng định|Phụ thuộc|Phép |Trong các|Chọn )[^?]+\?)$/u);
      const renderPrompt = text => usesFdNotation ? formatQuizFdText(text, true) : formatQuizAlgebra(text);

      return `
        <article class="q-card">
          <div class="q-head">
            <div class="q-meta">
              <span class="tag blue">${esc(cur._label)} · Câu ${cur._num || cur.id}</span>
              ${!isMock ? `<span class="tag">${esc(studySection(cur))}</span>` : ''}
              ${revealed && hasAns ? `<span role="status" class="tag ${cur.answer === st.picked ? 'easy' : 'hard'}">${cur.answer === st.picked ? 'Chính xác' : st.picked === undefined ? 'Chưa trả lời' : 'Chưa đúng'} · Đáp án ${letters[cur.answer] || cur.answer + 1}</span>` : cur.corrected ? '<span class="tag medium">Đã đính chính</span>' : ''}
              ${cur.examGroup ? `<span class="tag blue">${esc(cur.examGroup)}</span>` : ''}
              ${localImgList.length ? '<span class="tag easy">Ảnh gốc offline</span>' : ''}
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              ${isMock && !mockData.submitted ? `<span class="timer-badge" id="mockTimer">${fmtTime(mockData.remaining)}</span>` : ''}
              <button class="icon-btn ${st.flag ? 'flagged' : ''}" id="qFlagBtn" aria-pressed="${!!st.flag}" aria-label="Đánh dấu câu" title="Đánh dấu câu (F)">${st.flag ? '★' : '☆'}</button>
            </div>
          </div>

          <div class="q-text ${isErd ? 'html-mode' : ''}" tabindex="-1">${isErd ? erdCleanContent : parts ? `<span class="questionFacts">${renderPrompt(parts[1])}</span>${renderPrompt(parts[2])}` : renderPrompt(prompt)}</div>
          ${renderQuizSchema(schema, quizSchemaOpen === qid(cur))}
          ${cur.rebuilt ? '<div class="tag medium">Sơ đồ dựng lại' + (cur.variant ? ' · Biến thể câu ' + cur.variant : '') + '</div>' : ''}
          ${svgBlock}
          ${localImgBlock}
          ${cur.svgNote && (!isMock || mockData.submitted) ? `<div style="font-size:11.5px;color:var(--muted);margin:-4px 0 14px;text-align:center">${esc(cur.svgNote)}</div>` : ''}
          ${brokenNote}

          <div class="opts">
            ${options.map((opt, oi) => {
              let cls = 'opt';
              if (revealed && hasAns) {
                cls += ' locked';
                if (oi === cur.answer) cls += ' correct';
                else if (oi === st.picked) cls += ' wrong';
              } else if (st.picked === oi) {
                cls += ' selected';
              }
              return `
                <button class="${cls}" data-oi="${oi}" aria-pressed="${st.picked === oi}">
                  <span class="ltr">${letters[oi] || oi + 1}</span>
                  <span class="opt-txt${isErd ? ' html-mode' : ''}${/^(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|GRANT|REVOKE)\b/i.test(opt) ? ' sql-choice' : ''}">${isErd ? erdCleanOpt(opt) : usesFdNotation ? formatQuizFdText(opt) : formatQuizAlgebra(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${canSelfCheck ? `
            <div class="note-box">
              <b>Tự đánh giá</b> (file HTML đã lưu không kèm đáp án cho câu này):
              <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
                <button class="btn sm ${st.mark === 'correct' ? 'success' : ''}" data-mark="correct">Đúng</button>
                <button class="btn sm ${st.mark === 'wrong' ? 'danger' : ''}" data-mark="wrong">Sai</button>
                <button class="btn sm" data-mark="unsure">Xem lại</button>
              </div>
            </div>
          ` : ''}

          ${revealed && hasAns ? quizGuide(cur,formatQuizAlgebra,st.picked) : ''}

          <div class="q-foot">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${(!isMock || mockData.submitted) && !isErd && /[FG]\s*=\s*\{[^}]+\}/.test(cur.question) ? `<button class="btn sm" id="qOpenSolver" title="Mở Máy tính FD giải chi tiết câu này">Giải FD chi tiết</button>` : ''}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${revealed && hasAns && quizIdx < quizList.length - 1 ? '<button class="btn sm" id="qContinue">Câu tiếp theo →</button>' : ''}
              ${!isMock && st.picked !== undefined ? `<button class="btn ghost sm" id="qRedo">Làm lại</button>` : ''}
              ${isMock && !mockData.submitted ? `<button class="btn primary" id="submitMockBtn">Nộp bài</button>` : ''}
            </div>
          </div>
          <div class="kbd-hint">
            Phím tắt: <span class="kbd">1</span>–<span class="kbd">4</span> chọn đáp án · <span class="kbd">←</span>/<span class="kbd">→</span> chuyển câu · <span class="kbd">F</span> đánh dấu
          </div>
        </article>
      `;
    })() : `<div class="q-card" style="text-align:center;color:var(--muted);padding:60px 20px">Không có câu hỏi nào khớp bộ lọc.</div>`;

    const autoPool = isMock ? [] : quizBank === 'all' ? rawPool : getUnifiedPool('all');
    $('#view-quiz').innerHTML = `
      <div class="practiceHead">
        <strong class="${!isMock && quizFilter.cat==='all' ? 'defaultTitle' : ''}">${isMock?(mockData.course === null?'Thi thử':`${courseTitle(mockData.course)} · Lý thuyết 40 phút · 70%`):quizFilter.cat==='all'?'Luyện trắc nghiệm':esc(quizFilter.cat)}</strong>
        ${!isMock ? `<div class="quizTools">
          <button class="btn sm" id="topicsBtn" aria-expanded="${topicsOpen}">${quizIcon("M3 5h7l2 2h9v13H3zM3 10h18")}Chương</button>
          <button class="btn sm" id="quizFiltersBtn" aria-expanded="${quizTools === 'filters'}" aria-controls="quizFiltersPanel">
            ${quizIcon("M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z")}Bộ lọc${quizFilter.q || quizFilter.mode !== 'all' || quizFilter.cat !== 'all' ? ' •' : ''}
          </button>
          <button class="btn sm" id="quizExamBtn" aria-expanded="${quizTools === 'exam'}" aria-controls="quizExamPanel">${quizIcon("M9 3h6v4H9zM9 5H5v16h14V5h-4M9 14l2 2 4-5")}Thi thử</button>
        </div>` : ''}
        <div class="quizTextSize"><button class="btn sm" id="quizFocus" aria-pressed="${quizFocus}" title="Ẩn hoặc hiện bảng tiến độ">${quizIcon("M3 4h18v16H3zM15 4v16")}Tập trung</button><button class="btn sm" id="smallerQ" aria-label="Giảm cỡ chữ">A−</button><output id="sizeQ"></output><button class="btn sm" id="largerQ" aria-label="Tăng cỡ chữ">A+</button></div>
      </div>
      ${!isMock ? `<section class="course-picker" id="quizExamPanel" ${quizTools === 'exam' ? '' : 'hidden'}>
        <div><strong>Thi theo cấu trúc CSDL</strong><p>80 phút · 30 câu lý thuyết · 8 bài MySQL${mysqlSelfReview ? ' tự đối chiếu' : ''}</p></div>
        <label>Chọn đề <select class="select" id="courseNumber">${Array.from({length:10}, (_,i)=>`<option value="${i}">Đề ${String(i+1).padStart(2,'0')}</option>`).join('')}</select></label>
        <button class="btn primary" id="startCourseExam">Bắt đầu thi</button>
        <button class="btn" id="startRandomCourseExam">Tạo đề ngẫu nhiên</button>
        <div class="quizQuickExam" aria-label="Thi thử trắc nghiệm">
          <button class="btn sm" id="mock20Btn">Thi 20 câu</button>
          <button class="btn sm" id="mock40Btn">Thi 40 câu</button>
          <button class="btn sm" id="mock60Btn">Thi 60 câu</button>
        </div>
      </section>` : ''}
      ${isMock||!topicsOpen?'':topicCards(autoPool,quizBank==='all'?quizFilter.cat:'',getItemState)}
      ${!isMock ? `
        <section class="quizFiltersPanel" id="quizFiltersPanel" ${quizTools === 'filters' ? '' : 'hidden'}>
          <div class="seg-group">
            <button class="seg-btn ${quizBank==='all' && quizFilter.cat==='all'?'active':''}" data-bank="all">Tất cả · ${autoPool.length}</button>
            <button class="seg-btn ${quizBank==='missing'?'active':''}" data-bank="missing">ERD dựng lại · ${DATA.erd143.filter(q=>q.rebuilt&&!q.variant).length}</button>
          </div>
          <div class="filter-row">
          <input class="input" id="quizSearch" placeholder="Tìm nhanh câu hỏi hoặc đáp án..." value="${esc(quizFilter.q)}" />
          <select class="select" id="quizCat">
            <option value="all">Mọi chuyên đề</option>
            ${cats.map(c => `<option value="${esc(c)}" ${quizFilter.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
          <select class="select" id="quizMode">
            <option value="all" ${quizFilter.mode === 'all' ? 'selected' : ''}>Tất cả câu</option>
            <option value="todo" ${quizFilter.mode === 'todo' ? 'selected' : ''}>Chưa làm</option>
            <option value="wrong" ${quizFilter.mode === 'wrong' ? 'selected' : ''}>Làm sai</option>
            <option value="flag" ${quizFilter.mode === 'flag' ? 'selected' : ''}>Đánh dấu ★</option>
            <option value="hasSvg" ${quizFilter.mode === 'hasSvg' ? 'selected' : ''}>Có sơ đồ ER</option>
            ${quizBank === 'erd143' ? `<option value="complete" ${quizFilter.mode === 'complete' ? 'selected' : ''}>Chỉ câu đầy đủ (ẩn ảnh lỗi)</option><option value="missing" ${quizFilter.mode === 'missing' ? 'selected' : ''}>Thiếu hình gốc</option>` : ''}
            ${(quizBank === 'all' || quizBank === 'hutech356') ? `<option value="corrected" ${quizFilter.mode === 'corrected' ? 'selected' : ''}>Đã đính chính</option>` : ''}
          </select>
          <label class="chk-inline" title="Tự chuyển câu tiếp theo khi chọn đúng">
            <input type="checkbox" id="autoNextChk" ${state.autoNext ? 'checked' : ''} /> Tự qua câu đúng
          </label>
          <select class="select" id="quizOrder" aria-label="Sắp xếp câu hỏi">
            ${quizShuffledOrder ? '<option selected disabled>Đã trộn</option>' : ''}
            <option value="topic" ${!quizShuffledOrder && quizOrder==='topic'?'selected':''}>Theo lộ trình</option>
            <option value="source" ${!quizShuffledOrder && quizOrder==='source'?'selected':''}>Thứ tự gốc</option>
          </select>
          <button class="btn sm" id="shuffleQuizBtn" title="Trộn ngẫu nhiên thứ tự câu hỏi">Trộn</button>
          </div>
        </section>
      ` : mockBanner}

      <div class="quiz-grid${quizFocus ? ' focused' : ''}">
        <div class="quizQuestion">
          ${cur?`<nav class="quizPager" aria-label="Chuyển câu">
            <button class="btn" id="qPrev" ${quizIdx<=0?'disabled':''}>← Trước</button>
            <button class="btn quizJumpShortcut" id="qJumpShortcut" type="button" aria-label="Chọn câu, đang ở câu ${quizIdx+1} trên ${quizList.length}" title="Mở danh sách câu hỏi">${quizIcon("M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z")}Câu ${quizIdx+1} / ${quizList.length}</button>
            <button class="btn primary" id="qNext" ${quizIdx>=quizList.length-1?'disabled':''}>Tiếp →</button>
          </nav>`:''}
          ${qCardHtml}
        </div>
        <dialog id="questionDialog" aria-label="Danh sách câu hỏi"></dialog><aside class="q-side"><div class="progressTitle"><strong>Tiến độ</strong><b>${pct.toLocaleString('vi-VN')}%</b><button class="icon-btn" id="closeQuestions" aria-label="Đóng danh sách">×</button></div>
          <div class="side-stats">
            <div class="side-stat"><b style="color:var(--green)">${cOk}</b><span>Đúng</span></div>
            <div class="side-stat"><b style="color:var(--red)">${cBad}</b><span>Sai</span></div>
            <div class="side-stat"><b>${cDone}/${progressPool.length}</b><span>Đã làm</span></div>
          </div>
          <div class="progress"><i style="width:${pct}%"></i></div>
          ${quizList.length?`<form id="jumpQuiz" class="jumpQuiz"><label for="jumpNumber">Đến câu</label><input id="jumpNumber" class="input" type="number" min="1" max="${quizList.length}" value="${quizIdx+1}" required><button class="btn" type="submit">Đi</button></form>`:''}
          <div class="qgrid">
            ${quizList.map((item, i) => {
              let cls = 'qnum';
              if (i === quizIdx) cls += ' current';
              if (isMock) {
                if (mockData.submitted) cls += mockData.answers[i] === item.answer ? ' ok' : ' bad';
                else if (mockData.answers[i] !== undefined) cls += ' ans';
                if (mockData.flags[i]) cls += ' flag';
              } else {
                const st = getItemState(item);
                if (st.correct === true || st.mark === 'correct') cls += ' ok';
                else if (st.correct === false || st.mark === 'wrong') cls += ' bad';
                else if (st.picked !== undefined) cls += ' ans';
                if (st.flag) cls += ' flag';
              }
              return `<button class="${cls}" data-qi="${i}" title="${esc(item._label)} · Câu ${item._num || item.id}">${i + 1}</button>`;
            }).join('')}
          </div>
          ${!isMock ? `
            <div style="display:flex;gap:6px;margin-top:12px">
              <button class="btn sm" id="jumpWrongBtn" style="flex:1;justify-content:center">Ôn câu sai</button>
              <button class="btn sm ghost danger" id="resetBankBtn">Xóa tiến độ</button>
            </div>
          ` : ''}
        </aside>
      </div>
    `;

    function resizeQuiz(delta){
      quizSize=Math.min(25,Math.max(17,quizSize+delta));
      $('#view-quiz').style.setProperty('--question-size',quizSize+'px');
      $('#sizeQ').textContent=quizSize;
      $('#smallerQ').disabled=quizSize===17;
      $('#largerQ').disabled=quizSize===25;
      if(delta)localStorage.setItem('quizSize',quizSize);
    }
    resizeQuiz(0);
    const layout = $('.quizSchema');
    layout?.addEventListener('toggle', () => {
      if (layout.isConnected) quizSchemaOpen = layout.open ? qid(cur) : '';
    });
    $('#smallerQ').onclick=()=>resizeQuiz(-2);
    $('#largerQ').onclick=()=>resizeQuiz(2);
    if (!isMock) {
      const openTools = (panel, id) => {
        quizTools = quizTools === panel ? '' : panel;
        topicsOpen = false;
        localStorage.setItem('quizTopics', '0');
        renderQuiz();
        $(id).focus({ preventScroll: true });
      };
      $('#topicsBtn').onclick = () => {
        topicsOpen = !topicsOpen;
        quizTools = '';
        localStorage.setItem('quizTopics', Number(topicsOpen));
        renderQuiz();
        $('#topicsBtn').focus({ preventScroll: true });
      };
      $('#quizFiltersBtn').onclick = () => openTools('filters', '#quizFiltersBtn');
      $('#quizExamBtn').onclick = () => openTools('exam', '#quizExamBtn');
    }
    const dialog = $('#questionDialog');
    const side = $('#view-quiz .q-side');
    const frame = $('#view-quiz .quiz-grid');
    const centerNumber = () => {
      const number = side.querySelector('.qnum.current');
      if (!number) return;
      number.setAttribute('aria-current','step');
      const grid = number.parentElement;
      grid.scrollTop += number.getBoundingClientRect().top - grid.getBoundingClientRect().top
        - (grid.clientHeight - number.offsetHeight) / 2;
    };
    dialog.onclose = () => {
      frame.append(side);
      centerNumber();
    };
    dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
    $('#closeQuestions').onclick = () => dialog.close();
    $('#quizFocus').onclick = e => {
      quizFocus = !quizFocus;
      localStorage.setItem('quizFocus', quizFocus ? '1' : '0');
      frame.classList.toggle('focused', quizFocus);
      e.currentTarget.setAttribute('aria-pressed', String(quizFocus));
      centerNumber();
    };
    function moveQuestion(index){
      if (dialog.open) dialog.close();
      const item=quizList[index];
      if (!item) return;
      if (index !== quizIdx) {
        clearAutoNext();
        answeredInFilter = null;
        pendingQuiz = qid(item);
        renderQuiz();
      }
      const column = $('.quizQuestion');
      const header = $('.topbar');
      const top = window.scrollY + column.getBoundingClientRect().top - header.getBoundingClientRect().bottom - 8;
      if (window.scrollY > top || column.getBoundingClientRect().top > window.innerHeight / 3) {
        window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
      }
      $('.quizQuestion .q-text')?.focus({ preventScroll: true });
      persist(true);
    }
    const jumpShortcut = $('#qJumpShortcut');
    if (jumpShortcut) jumpShortcut.onclick = () => {
      const target = $('#jumpNumber');
      clearAutoNext();
      if (!side.getClientRects().length) {
        dialog.append(side);
        dialog.showModal();
      } else {
        $('#jumpQuiz').scrollIntoView({block:'nearest'});
      }
      centerNumber();
      if (dialog.open && matchMedia('(pointer:coarse)').matches) {
        side.querySelector('.current')?.focus({preventScroll:true});
        return;
      }
      target.focus({ preventScroll: true });
      target.select();
    };
    if($('#jumpQuiz'))$('#jumpQuiz').onsubmit=e=>{
      e.preventDefault();
      moveQuestion($('#jumpNumber').valueAsNumber - 1);
    };
    centerNumber();
    document.querySelectorAll('[data-topic]').forEach(b => b.onclick = () => {
      clearAutoNext(); quizBank='all'; quizShuffledOrder=null; quizIdx=0;
      topicsOpen=false;localStorage.setItem('quizTopics','0');quizFilter={cat:b.dataset.topic,q:'',mode:'all'};renderQuiz();
    });
    document.querySelectorAll('[data-bank]').forEach(b => b.onclick = () => {
      clearAutoNext(); stopMockTimer(); quizShuffledOrder = null; quizBank = b.dataset.bank; quizFilter.q=''; quizFilter.cat = 'all'; quizFilter.mode = quizBank === 'erd143' ? 'complete' : 'all'; quizIdx = 0; renderQuiz();
    });
    $('#startCourseExam')?.addEventListener('click', () => startCourseExam(Number($('#courseNumber').value)));
    $('#startRandomCourseExam')?.addEventListener('click', () => startCourseExam('random'));
    $('#backCourseResult')?.addEventListener('click', () => {
      mockData.phase = mockData.sqlResults.some(r => r.retry) ? 'grade-error' : 'result';
      renderQuiz();
    });
    $('#mock20Btn')?.addEventListener('click', () => startMockExam(20));
    $('#mock40Btn')?.addEventListener('click', () => startMockExam(40));
    $('#mock60Btn')?.addEventListener('click', () => startMockExam(60));
    const mn = $('#mockNew40'); if (mn) mn.onclick = () => startMockExam(40);
    const me = $('#mockExit'); if (me) me.onclick = () => { stopMockTimer(); quizBank = 'all'; quizIdx = 0; renderQuiz(); };
    const sb = $('#submitMockBtn'); if (sb) sb.onclick = () => { if (confirm('Nộp bài thi ngay?')) submitMock(); };

    if (!isMock) {
      $('#quizSearch').addEventListener('input', e => {
        quizFilter.q = e.target.value; quizIdx = 0;
        const pos = e.target.selectionStart;
        renderQuiz();
        const inp = $('#quizSearch'); inp.focus(); inp.setSelectionRange(pos, pos);
      });
      $('#quizOrder').onchange = e => { quizOrder = e.target.value; quizShuffledOrder = null; quizIdx = 0; renderQuiz(); };
      $('#quizCat').onchange = e => { quizFilter.cat = e.target.value; quizIdx = 0; renderQuiz(); };
      $('#quizMode').onchange = e => { quizFilter.mode = e.target.value; quizIdx = 0; renderQuiz(); };
      $('#autoNextChk').onchange = e => { state.autoNext = e.target.checked; saveState(); };
      $('#shuffleQuizBtn').onclick = () => {
        const keys = quizList.map(x => x._bank + ':' + x._key);
        for (let i = keys.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
        quizShuffledOrder = keys; quizIdx = 0; renderQuiz();
      };
      $('#jumpWrongBtn').onclick = () => { quizFilter.mode = 'wrong'; quizIdx = 0; renderQuiz(); };
      $('#resetBankBtn').onclick = () => {
        if (confirm('Xóa tiến độ của các câu trong danh sách đang lọc?')) {
          for (const item of quizList) delete state.quiz[item._bank][item._key];
          saveState(); renderQuiz();
        }
      };
    }

    document.querySelectorAll('[data-qi]').forEach(b => b.onclick = () => { moveQuestion(+b.dataset.qi); });
    const prev = $('#qPrev'); if (prev) prev.onclick = () => { moveQuestion(quizIdx-1); };
    const next = $('#qNext'); if (next) next.onclick = () => { moveQuestion(quizIdx+1); };
    const continueBtn = $('#qContinue');
    if (continueBtn) continueBtn.onclick = () => moveQuestion(quizIdx+1);
    const openSol = $('#qOpenSolver');
    if (openSol && cur) openSol.onclick = () => {
      const mr = cur.question.match(/R\s*\(([^)]+)\)/);
      const mf = cur.question.match(/[FG]\s*=\s*\{([^}]+)\}/);
      const mx = cur.question.match(/\(([^)]+)\)\s*\^?[⁺+]/);
      const fStr = mf ? mf[1].replace(/→/g, '->').replace(/,/g, '; ') : solverState.f;
      const rStr = mr ? mr[1] : [...new Set((fStr.match(/[A-Z]/g) || []))].sort().join(',');
      const xStr = mx ? mx[1] : (rStr.split(',')[0] || 'A');
      solverState = { r: rStr, f: fStr, x: xStr };
      go('solver');
    };
    const flag = $('#qFlagBtn'); if (flag && cur) flag.onclick = () => {
      if (isMock) mockData.flags[quizIdx] = !mockData.flags[quizIdx];
      else setItemState(cur, { flag: !getItemState(cur).flag });
      renderQuiz();
    };
    const redo = $('#qRedo'); if (redo && cur) redo.onclick = () => {
      clearAutoNext();
      const f = getItemState(cur).flag;
      state.quiz[cur._bank][cur._key] = f ? { flag: true } : {};
      saveState(); renderQuiz();
    };
    document.querySelectorAll('[data-oi]').forEach(btn => btn.onclick = () => {
      const oi = +btn.dataset.oi;
      if (isMock) {
        if (mockData.submitted) return;
        mockData.answers[quizIdx] = oi;
        renderQuiz();
        return;
      }
      const hasAns = cur.answer >= 0;
      const st = getItemState(cur);
      if (hasAns && st.picked !== undefined) return;
      if(['todo','wrong'].includes(quizFilter.mode))answeredInFilter={item:qid(cur),filter:JSON.stringify(quizFilter)};
      if (!hasAns) {
        setItemState(cur, { picked: oi });
        renderQuiz();
      } else {
        const ok = oi === cur.answer;
        setItemState(cur, { picked: oi, correct: ok });
        renderQuiz();
        if (ok && state.autoNext && quizIdx < quizList.length - 1) {
          clearAutoNext();
          autoNextTimer = setTimeout(() => { if(currentView==='quiz')moveQuestion(quizIdx+1); }, 420);
        }
      }
    });
    document.querySelectorAll('[data-mark]').forEach(btn => btn.onclick = () => {
      setItemState(cur, { mark: btn.dataset.mark }); renderQuiz();
    });
  }

  document.addEventListener('keydown', e => {
    if (currentView !== 'quiz' || $('#questionDialog')?.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'ArrowRight' && quizIdx < quizList.length - 1) { $('#qNext')?.click(); }
    else if (e.key === 'ArrowLeft' && quizIdx > 0) { $('#qPrev')?.click(); }
    else if (e.key.toLowerCase() === 'f') { const b = $('#qFlagBtn'); if (b) b.click(); }
    else if (['1', '2', '3', '4'].includes(e.key)) {
      const b = document.querySelector(`[data-oi="${+e.key - 1}"]`);
      if (b) b.click();
    }
  });

  // ---------------- 2. THEORY HUB (VISUAL, GROUPED, DIAGRAM GALLERY) ----------------
  let activeTheoryId = 'm_ch1';
  let theorySearch = '';
  let theoryContents;
  let theoryNavigation = 'outline';
  let theoryGallery = false;

  const THEORY_GROUPS = [
    { label: 'Ôn cấp tốc', ids: ['m_cheat'] },
    { label: 'Nội dung chính', ids: ['m_ch1', 'm_ch2', 'm_ch3', 'm_ch4', 'm_ch5', 'm_ch6'] },
    { label: 'Tài liệu bổ sung', ids: ['m_extended','m_ch7'] },
  ];

  function shortTitle(t) {
    return t
      .replace(/^CHƯƠNG\s+\d+[^:]*:\s*/i, '')
      .replace(/^PHẦN\s+[A-Z]:\s*/i, '')
      .replace(/^★\s*/, '');
  }

  function renderTheory() {
    const q = theorySearch.toLowerCase();
    const matches = s => !q || (s.title + ' ' + s.md).toLowerCase().includes(q);
    const filtered = DATA.theory.filter(matches);
    if (filtered.length && !filtered.some(x => x.id === activeTheoryId)) activeTheoryId = filtered[0].id;
    const curIdx = Math.max(0, DATA.theory.findIndex(x => x.id === activeTheoryId));
    const cur = DATA.theory[curIdx] || DATA.theory[0];
    const doneCnt = Object.values(state.theoryDone).filter(Boolean).length;
    const curGroup = (THEORY_GROUPS.find(g => g.ids.includes(cur.id)) || { label: 'Chuyên đề' }).label;
    const pct = Math.round(doneCnt / DATA.theory.length * 100);

    // Collect SVG diagrams across all theory chapters for the Visual Gallery
    const allSvgs = [];
    DATA.theory.forEach(ch => {
      const m = ch.md.match(/<svg[\s\S]*?<\/svg>/gi) || [];
      m.forEach((svg, si) => {
        if (!allSvgs.some(x => x.svg === svg)) {
          allSvgs.push({ chId: ch.id, title: shortTitle(ch.title), svg, n: si + 1 });
        }
      });
    });

    const renderedHtml = renderMarkdown(cur.md);
    const tocHtml = THEORY_GROUPS.map(g => {
      const items = g.ids.map(id => DATA.theory.find(x => x.id === id)).filter(x => x && matches(x));
      if (!items.length) return '';
      return `
        <div class="toc-group">
          <div class="toc-group-label">${esc(g.label)}</div>
          ${items.map(s => {
            const sc = (s.md.match(/<svg/gi) || []).length;
            return `
              <div class="toc-item ${!theoryGallery && s.id === cur.id ? 'active' : ''}" data-tid="${s.id}">
                <input type="checkbox" data-chk="${s.id}" ${state.theoryDone[s.id] ? 'checked' : ''} />
                <button type="button" class="theoryChapterLink">${esc(shortTitle(s.title))}</button>
                ${sc ? `<span class="svg-dot" title="${sc} sơ đồ trực quan">${sc} hình</span>` : ''}
              </div>`;
          }).join('')}
        </div>`;
    }).join('');

    const galleryHtml = `
      <div class="theory-head">
        <div>
          <div class="theory-kicker">Kho trực quan · Bấm bất kỳ hình nào để phóng to</div>
          <h2>Toàn bộ ${allSvgs.length} sơ đồ &amp; bảng hình CSDL</h2>
        </div>
        <button class="btn sm" id="closeGalleryBtn">← Quay lại chương</button>
      </div>
      <div class="gallery-grid">
        ${allSvgs.map(g => `
          <div class="gallery-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <span class="g-title">${esc(g.title)}</span>
              <button class="btn sm ghost" data-jump-ch="${g.chId}">Mở chương →</button>
            </div>
            <div class="svg-box" title="Bấm để phóng to">${g.svg}</div>
          </div>
        `).join('')}
      </div>
    `;

    const chapterHtml = `
      <div class="theory-head">
        <div>
          <div class="theory-kicker">${esc(curGroup)} · Mục ${curIdx + 1}/${DATA.theory.length}</div>
          <h2>${esc(cur.title)}</h2>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn sm ${state.theoryDone[cur.id] ? 'success' : ''}" id="toggleDoneBtn">
            ${state.theoryDone[cur.id] ? '✓ Đã ôn' : 'Đánh dấu đã ôn'}
          </button>
        </div>
      </div>
      <div class="filter-row">${Array.from(new Set(getUnifiedPool('all').filter(q => 'm_ch' + [1,2,3,3,4,5,5,6][studyRank(q)] === cur.id).map(studyTopic))).map(topic=>`<button class="btn sm" data-practice="${esc(topic)}">Luyện tập · ${esc(topic)}</button>`).join('')}</div>
      <div class="prose">${renderedHtml}</div>
      ${cur.id==='m_extended'?'':quickReview(cur.id)}
      <div class="theory-foot">
        <button class="btn" id="prevChBtn" ${curIdx <= 0 ? 'disabled' : ''}>← Chương trước</button>
        <button class="btn primary" id="nextChBtn" ${curIdx >= DATA.theory.length - 1 ? 'disabled' : ''}>Chương tiếp →</button>
      </div>
    `;

    $('#view-theory').innerHTML = `
      <div class="theory-layout">
        <button class="btn theoryChapterToggle" type="button" id="theoryChapterToggle" aria-expanded="false" aria-controls="theoryChapters">Mục lục</button>
        <aside class="theory-side" id="theoryChapters">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong style="font-size:16px">Lộ trình (${DATA.theory.length} mục)</strong>
            <span class="tag easy">${doneCnt}/${DATA.theory.length}</span>
          </div>
          <div class="progress" style="margin-bottom:10px"><i style="width:${pct}%"></i></div>
          <button class="btn sm ${theoryGallery ? 'primary' : ''}" id="openGalleryBtn" style="width:100%;justify-content:center;margin-bottom:8px">
            Kho ${allSvgs.length} sơ đồ trực quan
          </button>
          ${theoryGallery?'':`<div class="theoryNavSwitch"><button type="button" class="btn sm" id="theoryNavChapters">Các chương</button><button type="button" class="btn sm" id="theoryNavOutline">Trong chương</button></div>`}
          <div class="theoryNavBody">
            <div id="theoryChapterList">
              <input class="input" id="theorySearch" aria-label="Tìm trong các chương" placeholder="Tìm chương hoặc từ khóa…" value="${esc(theorySearch)}" />
              ${tocHtml || '<p class="theoryEmpty">Không tìm thấy chương phù hợp.</p>'}
            </div>
            ${theoryGallery?'':`<div id="theoryOutlinePanel"><p class="theoryOutlineTitle">${esc(shortTitle(cur.title))}</p><nav id="theoryContents" class="theoryContents" aria-label="Các mục trong chương" hidden></nav></div>`}
          </div>
        </aside>
        <article class="theory-main">
          ${theoryGallery ? galleryHtml : chapterHtml}
        </article>
      </div>
    `;

    if(!theoryGallery&&cur.id==='m_ch7')mountTheoryPractice($('.theory-main .prose'),esc);
    $('#theoryChapterToggle').onclick = event => {
      const open = $('.theory-layout').classList.toggle('chaptersOpen');
      event.currentTarget.setAttribute('aria-expanded', String(open));
      event.currentTarget.textContent = open ? 'Ẩn mục lục' : 'Mục lục';
      if(open)showTheoryNav('chapters');
    };
    function showTheoryNav(mode) {
      const panel = $('#theoryOutlinePanel');
      if(!panel)return;
      theoryNavigation = mode;
      const chapters = mode === 'chapters';
      $('#theoryChapterList').hidden = !chapters;
      panel.hidden = chapters;
      $('#theoryNavChapters').setAttribute('aria-pressed', String(chapters));
      $('#theoryNavOutline').setAttribute('aria-pressed', String(!chapters));
      $('.theoryNavBody').scrollTop = 0;
    }
    $('#theoryNavChapters')?.addEventListener('click',()=>showTheoryNav('chapters'));
    $('#theoryNavOutline')?.addEventListener('click',()=>showTheoryNav('outline'));
    showTheoryNav(theoryNavigation);
    theoryContents=setupReadingMode(cur.id,()=>persist(true));
    document.querySelectorAll('.theory-main .prose table').forEach(t=>{
      const wrap=document.createElement('div');wrap.className='scrolltable';t.before(wrap);wrap.append(t);
    });
    const sample=[...document.querySelectorAll('.prose pre code')].find(x=>x.textContent.startsWith('WITH SinhVien(MaSV, HoTen)'));
    if(sample){
      const lab=document.createElement('section');
      lab.className='joinLab';
      lab.innerHTML='<strong>Thử đổi điều kiện nối</strong><div class="filter-row"><button class="btn sm">Giữ mọi đăng ký</button><button class="btn sm">Lọc trong ON</button><button class="btn sm">Lọc trong WHERE</button></div><div aria-live="polite"></div>';
      sample.closest('.code-wrap').after(lab);
      const original=sample.textContent;
      const buttons=[...lab.querySelectorAll('button')];
      const notes=['Còn cả ba sinh viên. An có hai lượt đăng ký.','Còn ba sinh viên. Chỉ các lớp đạt được đem nối nên Bình và Chi đều có số lớp bằng 0.','Chỉ còn An. Điều kiện WHERE loại mọi dòng có điểm thấp hoặc NULL.'];
      buttons.forEach((button,i)=>button.onclick=async()=>{
        const query=original.replace('GROUP BY',['GROUP BY','  AND d.Diem >= 5\nGROUP BY','WHERE d.Diem >= 5\nGROUP BY'][i]);
        sample.textContent=query;
        buttons.forEach((b,j)=>{b.classList.toggle('primary',i===j);b.setAttribute('aria-pressed',String(i===j))});
        const dest=lab.lastElementChild;
        let db;
        try{
          const engine=await ensureSqlEngine();
          db=new engine.Database();
          const data=db.exec(query)[0];
          dest.innerHTML='<div class="scrolltable"><table><thead><tr>'+data.columns.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+data.values.map(row=>'<tr>'+row.map(v=>'<td>'+esc(String(v??'NULL'))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p>'+notes[i]+'</p>';
        }catch{dest.textContent='Không chạy được ví dụ SQLite. Dùng bảng kết quả gốc bên dưới để đối chiếu.'}
        finally{db?.close()}
      });
      buttons[0].click();
    }
    document.querySelectorAll('[data-practice]').forEach(btn=>btn.onclick=()=>{
      if(quizBank==='mock' && mockData && !mockData.submitted) {
        if(!confirm('Thoát bài thi đang làm để luyện theo chương?')) return;
      }
      stopMockTimer(); clearAutoNext(); quizBank='all'; quizIdx=0; quizShuffledOrder=null;
      quizFilter={cat:btn.dataset.practice,q:'',mode:'all'}; go('quiz');
    });
    $('#theorySearch').addEventListener('input', e => {
      theorySearch = e.target.value; theoryGallery = false;
      const pos = e.target.selectionStart;
      const chaptersOpen = $('.theory-layout').classList.contains('chaptersOpen');
      renderTheory();
      if (chaptersOpen) $('#theoryChapterToggle').click();
      const inp = $('#theorySearch'); inp.focus(); inp.setSelectionRange(pos, pos);
    });
    $('#openGalleryBtn').onclick = () => { theoryGallery = !theoryGallery; renderTheory(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    const cg = $('#closeGalleryBtn'); if (cg) cg.onclick = () => { theoryGallery = false; renderTheory(); };
    document.querySelectorAll('[data-jump-ch]').forEach(b => b.onclick = () => { theoryGallery = false; activeTheoryId = b.dataset.jumpCh; renderTheory(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.querySelectorAll('[data-tid]').forEach(el => el.onclick = e => {
      if (e.target.tagName === 'INPUT') return;
      theoryGallery = false; activeTheoryId = el.dataset.tid; theoryNavigation='outline'; renderTheory(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.querySelectorAll('[data-chk]').forEach(chk => chk.onchange = e => {
      state.theoryDone[chk.dataset.chk] = e.target.checked; saveState(); renderTheory();
    });
    const td = $('#toggleDoneBtn'); if (td) td.onclick = () => { state.theoryDone[cur.id] = !state.theoryDone[cur.id]; saveState(); renderTheory(); };
    const pc = $('#prevChBtn'); if (pc) pc.onclick = () => { if (curIdx > 0) { activeTheoryId = DATA.theory[curIdx - 1].id; renderTheory(); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
    const nc = $('#nextChBtn'); if (nc) nc.onclick = () => { if (curIdx < DATA.theory.length - 1) { activeTheoryId = DATA.theory[curIdx + 1].id; renderTheory(); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
    document.querySelectorAll('.copy-code-btn').forEach(btn => btn.onclick = () => {
      const code = btn.parentElement.querySelector('code')?.textContent || '';
      navigator.clipboard?.writeText(code);
      btn.textContent = '✓ Đã copy'; setTimeout(() => (btn.textContent = 'Copy'), 1200);
    });
  }

  // ---------------- 3. FLASHCARDS ----------------
  let fcCat = 'all', fcIdx = 0, fcFlipped = false;
  function renderFlashcards() {
    const cats = [...new Set(DATA.flashcards.map(c => c.cat))];
    const list = DATA.flashcards.map((c, origIdx) => ({ ...c, origIdx })).filter(c => fcCat === 'all' || c.cat === fcCat);
    if (fcIdx >= list.length) fcIdx = 0;
    const card = list[fcIdx];
    const knownCnt = Object.values(state.fcKnown).filter(Boolean).length;

    $('#view-flashcards').innerHTML = `
      <div class="seg-bar fc-toolbar">
        <select class="select" id="fcCategory" aria-label="Chuyên đề flashcard">
          <option value="all" ${fcCat === 'all' ? 'selected' : ''}>Mọi chuyên đề · ${DATA.flashcards.length} thẻ</option>
          ${cats.map(c => `<option value="${esc(c)}" ${fcCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
        <span class="tag easy">Đã thuộc ${knownCnt}/${DATA.flashcards.length}</span>
      </div>
      ${card ? `
        <div class="fc-stage">
          <button type="button" class="fc-card ${fcFlipped ? 'flipped' : ''}" id="fcCard" aria-pressed="${fcFlipped}">
            <span style="display:flex;justify-content:space-between;align-items:center">
              <span class="tag blue">${esc(card.cat)}</span>
              <span style="font-size:12px;color:var(--muted)">${fcIdx + 1}/${list.length} · ${fcFlipped ? 'Đáp án' : 'Câu hỏi'}</span>
            </span>
            <span class="fc-body">${esc(fcFlipped ? card.a : card.q)}</span>
            <span style="text-align:center;font-size:12px;color:var(--muted)">${state.fcKnown[card.origIdx] ? 'Đã thuộc' : 'Bấm vào thẻ để lật'}</span>
          </button>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:8px;flex-wrap:wrap">
            <button class="btn" id="fcPrev" ${fcIdx <= 0 ? 'disabled' : ''}>← Trước</button>
            <div style="display:flex;gap:8px">
              <button class="btn ${state.fcKnown[card.origIdx] ? 'success' : ''}" id="fcKnownBtn">${state.fcKnown[card.origIdx] ? '✓ Đã thuộc' : 'Đánh dấu thuộc'}</button>
              <button class="btn" id="fcShuffleBtn">Trộn</button>
            </div>
            <button class="btn" id="fcNext" ${fcIdx >= list.length - 1 ? 'disabled' : ''}>Tiếp →</button>
          </div>
        </div>
      ` : ''}
    `;

    $('#fcCategory').onchange = e => {
      fcCat = e.target.value; fcIdx = 0; fcFlipped = false; renderFlashcards();
      $('#fcCategory').focus({ preventScroll: true });
    };
    const fc = $('#fcCard'); if (fc) fc.onclick = () => { fcFlipped = !fcFlipped; renderFlashcards(); $('#fcCard').focus({preventScroll:true}); };
    const fp = $('#fcPrev'); if (fp) fp.onclick = () => { fcIdx--; fcFlipped = false; renderFlashcards(); };
    const fn = $('#fcNext'); if (fn) fn.onclick = () => { fcIdx++; fcFlipped = false; renderFlashcards(); };
    const fk = $('#fcKnownBtn'); if (fk) fk.onclick = () => { state.fcKnown[card.origIdx] = !state.fcKnown[card.origIdx]; saveState(); renderFlashcards(); };
    const fs = $('#fcShuffleBtn'); if (fs) fs.onclick = () => { fcIdx = Math.floor(Math.random() * list.length); fcFlipped = false; renderFlashcards(); };
  }

  // ---------------- 4. FD & NORMALIZATION SOLVER ----------------
  const PRESETS = [
    { name: 'Phủ tối thiểu', r: 'A,B,C,D,E,G,H', f: 'CD->AB; C->D; D->EH; AE->C; A->C; B->D', x: 'C' },
    { name: 'Tổng hợp 3NF', r: 'A,B,C,D,E', f: 'AB->C; C->B; A->D', x: 'AE' },
    { name: 'Bài toán bệnh nhân', r: 'A,B,C,D,E', f: 'A->B; AC->DE; D->C', x: 'AC' },
    { name: 'Tách BCNF', r: 'Q,D,C', f: 'Q->C; DC->Q', x: 'DC' },
    { name: 'Tìm khóa ứng viên', r: 'A,B,C,D,E,G,H', f: 'C->AB; D->E; B->G', x: 'CDH' },
  ];
  const presetTasks=[
    'Tách vế phải thành thuộc tính đơn, loại thuộc tính thừa ở vế trái và tìm một phủ tối thiểu của F. Kiểm tra thêm C⁺ và tìm tất cả khóa ứng viên.',
    'Tính (AE)⁺ và tìm tất cả khóa ứng viên. Xác định dạng chuẩn cao nhất rồi tổng hợp lược đồ 3NF, kiểm tra bảo toàn phụ thuộc và phép nối.',
    'Tính (AC)⁺ và tìm tất cả khóa ứng viên. Dùng một phụ thuộc cụ thể để giải thích dạng chuẩn cao nhất. Kiểm tra phép tách do bạn đề xuất.',
    'Tính (DC)⁺, tìm một phụ thuộc vi phạm BCNF và thực hiện phép tách. Kiểm tra phép nối và các phụ thuộc có được bảo toàn sau khi tách.',
    'Tìm tất cả khóa ứng viên. Chỉ rõ thuộc tính nào bắt buộc nằm trong khóa và kiểm tra vì sao CDH phủ đủ R.'
  ];
  let solverPractice=-1;
  let solverShowResult=true;
  let solverState = { r: PRESETS[1].r, f: PRESETS[1].f, x: PRESETS[1].x };

  function renderSolver() {
    $('#view-solver').innerHTML = `
      <div class="fd-grid">
        <div class="card">
          <h3 style="margin:0 0 6px;font-size:16px">Máy tính FD &amp; Chuẩn hóa</h3>
          <p style="font-size:12.5px;color:var(--muted);margin:0 0 12px">Dùng <code>-&gt;</code>, ngăn cách bằng <code>;</code> hoặc xuống dòng.</p>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px">
            ${PRESETS.map((p, i) => `<button class="btn sm" data-preset="${i}">${esc(p.name)}</button>`).join('')}
          </div>
          <label for="fdR">Tập thuộc tính R</label>
          <input class="input mono" id="fdR" style="width:100%;margin:4px 0 10px" value="${esc(solverState.r)}" />
          <label for="fdF">Tập phụ thuộc hàm F</label>
          <textarea class="input mono" id="fdF" rows="5" style="width:100%;margin:4px 0 10px;resize:vertical">${esc(solverState.f)}</textarea>
          <label for="fdX">Tập X cần tính X⁺</label>
          <input class="input mono" id="fdX" style="width:100%;margin:4px 0 12px" value="${esc(solverState.x)}" />
          <label for="fdParts">Kiểm tra phép tách của bạn (tùy chọn)</label>
          <input class="input mono" id="fdParts" value="${esc(solverState.parts||'')}" placeholder="AB; BC; ADE" style="width:100%;margin:4px 0 12px">
          <button class="btn primary" id="solveBtn"  style="width:100%;justify-content:center">Giải từng bước</button>
        </div>
        <div class="card">
          ${solverPractice<0?'':`<section class="fdExercise"><h3>${esc(PRESETS[solverPractice].name)}</h3>
            <p><b>Đề bài</b></p>
            <p>Cho R(${esc(PRESETS[solverPractice].r)}) với F = {${esc(PRESETS[solverPractice].f.replaceAll('->',' → '))}}.</p>
            <p>${presetTasks[solverPractice]}</p></section>`}
          <div id="solverOut" aria-label="Kết quả FD và chuẩn hóa" aria-live="polite" tabindex="0"></div>
        </div>
      </div>
    `;
    document.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => {
      solverPractice=Number(b.dataset.preset);
      solverShowResult=false;
      const p=PRESETS[solverPractice];
      solverState = { r: p.r, f: p.f, x: p.x }; renderSolver();
    });
    $('#solveBtn').onclick = () => {
      solverState = { r: $('#fdR').value, f: $('#fdF').value, x: $('#fdX').value, parts:$('#fdParts').value }; solverShowResult=true; runSolve();
    };
    if(solverShowResult)runSolve();
  }

  function runSolve() {
    const S = window.FDSolver;
    const R = S.parseAttrs(solverState.r);
    const F = S.parseFDs(solverState.f, R);
    const X = S.parseSide(solverState.x, R);
    const out = $('#solverOut');
    const unknown=[...X,...F.flatMap(fd=>fd.lhs.concat(fd.rhs))].filter(x=>!R.includes(x));
    if(!R.length||R.length>12||F.length>80||R.some(x=>!/^\p{L}[\p{L}\d_]*$/u.test(x))||unknown.length||F.length!==solverState.f.split(/[;\n]+/).filter(x=>x.trim()).length){
      out.textContent=unknown.length?'Thuộc tính ngoài R — '+unknown.join(', '):'Dùng 1–12 thuộc tính, tối đa 80 phụ thuộc dạng AB → C. Ngăn cách các tên dài bằng dấu phẩy.';
      return;
    }
    const cl = S.closure(X, F, true);
    const ki = S.findCandidateKeys(R, F);
    const mc = S.minimalCover(F);
    const nf = S.checkNormalForms(R, F, ki);
    const syn = S.synthesize3NF(R, mc.fds, ki.keys);
    const bcnf = S.decomposeBCNF(R, F);
    const parts=$('#fdParts').value.split(';').map(x=>x.trim()).filter(Boolean).map(x=>({attrs:S.parseSide(x,R)}));
    const audit=(tables,showTable=false)=>{
      if(tables.length>20||tables.some(t=>!t.attrs.length||t.attrs.some(a=>!R.includes(a)))||R.some(a=>!tables.some(t=>t.attrs.includes(a))))return 'Các lược đồ phải phủ đúng R, tối đa 20 lược đồ.';
      const rows=tables.map((t,i)=>R.map(a=>t.attrs.includes(a)?0:i+1));
      const initial=showTable?rows.map(row=>[...row]):null;
      let changed=true;
      while(changed){
        changed=false;
        for(const fd of F)for(let i=0;i<rows.length;i++)for(let j=0;j<i;j++){
          if(fd.lhs.some(x=>rows[i][R.indexOf(x)]!==rows[j][R.indexOf(x)]))continue;
          for(const y of fd.rhs){
            const k=R.indexOf(y),u=rows[i][k],v=rows[j][k];
            if(u===v)continue;
            changed=true;
            for(const row of rows)if(row[k]===Math.max(u,v))row[k]=Math.min(u,v);
          }
        }
      }
      const witness=rows.findIndex(r=>r.every(x=>x===0));

      const lost=S.preserved(tables,F);
      const renderRows=(data,previous)=>data.map((row,i)=>'<tr><th>R'+(i+1)+'</th>'+row.map((value,j)=>{
        const symbol=(value===0?'a':'b')+'<sub>'+(value===0?'':value+', ')+esc(R[j])+'</sub>';
        return '<td class="'+(previous&&previous[i][j]!==value?'chaseChanged':'')+'">'+symbol+'</td>';
      }).join('')+'</tr>').join('');
      const table=(title,data,previous)=>'<div class="scrolltable"><table><caption>'+title+'</caption><thead><tr><th>Lược đồ</th>'+R.map(a=>'<th>'+esc(a)+'</th>').join('')+'</tr></thead><tbody>'+renderRows(data,previous)+'</tbody></table></div>';
      const chase=initial?'<details class="fdKey"><summary>Xem bảng Chase trước và sau</summary>'+table('Ban đầu',initial)+table('Sau khi áp dụng F',rows,initial)+'</details>':'';
      return (witness<0?'<p class="tag hard">Nối mất thông tin</p> ':'<p class="tag easy">Nối không mất thông tin · Chase dòng '+(witness+1)+'</p> ')+(lost.length?'<p class="tag medium">Không bảo toàn '+lost.map(S.fmtFD).map(esc).join(', ')+'</p>':'<p class="tag easy">Bảo toàn mọi phụ thuộc</p>')+chase;
    };
    const formatSet = arr => '{'+esc(S.fmtSet(R.filter(a=>arr.includes(a))))+'}';
    const keyChecks=ki.keys.map(key=>{
      const removing=key.map(attribute=>{
        const reduced=key.filter(a=>a!==attribute);
        const reducedClosure=S.closure(reduced,F);
        const missing=R.filter(a=>!reducedClosure.includes(a));
        return `<li>Bỏ <b>${esc(attribute)}</b> được ${formatSet(reduced)}⁺ = ${formatSet(reducedClosure)}, thiếu ${esc(missing.join(', '))}.</li>`;
      }).join('');
      return `<details class="fdKey"><summary>${formatSet(key)}⁺ = ${formatSet(R)} · Kiểm tra tối thiểu</summary><ul>${removing}</ul></details>`;
    }).join('');
    const fmtR = (attrs, pks) => {
      const s = new Set(pks || []);
      return attrs.map(a => s.has(a) ? `<u><b>${esc(a)}</b></u>` : esc(a)).join(', ');
    };
    out.innerHTML = `
      <div class="step-card">
        <div class="fd-summary"><div>Khóa ứng viên<strong>${ki.keys.map(formatSet).join(' · ')}</strong></div><div>Dạng chuẩn<strong>${nf.highest}</strong></div><div>Bao đóng<strong>${esc(S.fmtSet(R.filter(a=>cl.value.includes(a))))}</strong></div></div>
        ${parts.length?'<h4>Phép tách của bạn</h4>'+audit(parts,true):''}
        <h4>1. Bao đóng (${esc(S.fmtSet(X))})⁺ = {${esc(S.fmtSet(R.filter(a=>cl.value.includes(a))))}}</h4>
        <div style="font-size:12px;color:var(--muted)">${cl.steps.map(s => `<div>• ${esc(s)}</div>`).join('') || 'Không suy thêm thuộc tính.'}</div>
      </div>
      <div class="step-card">
        <h4>2. Khóa ứng viên</h4><p>TN bắt buộc xuất hiện trong mọi khóa. Thử bổ sung từng tổ hợp TG nhỏ nhất cho đến khi bao đóng chứa toàn bộ R. TD chỉ xuất hiện ở vế phải.</p>
        <div class="mono">
          TN = {${esc(S.fmtSet(ki.TN))}} · TG = {${esc(S.fmtSet(ki.TG))}} · TD = {${esc(S.fmtSet(ki.TD))}}
          <div>Thuộc tính khóa · ${formatSet(ki.primeAttrs)}. Ngoài khóa · ${formatSet(ki.nonPrimeAttrs)}.</div>
        </div>
        ${keyChecks}
      </div>
      <div class="step-card">
        <h4>3. Phủ tối thiểu (MinCover)</h4>
        <div style="font-size:12.5px">
          <div><b>B1 · Tách vế phải</b> <span class="mono">{${mc.step1.map(esc).join('; ')}}</span></div>
          <div><b>B2 · Loại thuộc tính thừa</b> ${mc.leftLogs.length ? mc.leftLogs.map(l => `<div class="mono" style="margin-left:10px">• ${esc(l)}</div>`).join('') : '<span style="color:var(--muted)">Không rút gọn vế trái.</span>'}</div>
          <div><b>B3 · Kiểm tra phụ thuộc dư</b> ${mc.dropLogs.map(l => `<div class="mono" style="margin-left:10px">• ${esc(l)}</div>`).join('')}</div>
          <div style="margin-top:4px">⇒ <b>F<sub>min</sub> =</b> <span class="mono">{${mc.fds.map(S.fmtFD).map(esc).join('; ')}}</span></div>
        </div>
      </div>
      <div class="step-card">
        <h4>4. Dạng chuẩn cao nhất: <span class="tag ${nf.highest === 'BCNF' ? 'easy' : nf.highest === '3NF' ? 'blue' : 'hard'}">${nf.highest}</span></h4>
        <div style="font-size:12.5px">
          ${nf.v2.length ? `<div style="color:var(--red)">Vi phạm 2NF: ${nf.v2.map(esc).join(' | ')}</div>` : '<div style="color:var(--green)">✓ Đạt 2NF</div>'}
          ${nf.v3.length ? `<div style="color:var(--red)">Vi phạm 3NF: ${nf.v3.map(esc).join(' | ')}</div>` : '<div style="color:var(--green)">✓ Đạt 3NF</div>'}
          ${nf.vb.length ? `<div style="color:var(--amber)">Vi phạm BCNF: ${nf.vb.map(esc).join(' | ')}</div>` : '<div style="color:var(--green)">✓ Đạt BCNF</div>'}
        </div>
      </div>
      <div class="step-card">
        <h4>5. Tổng hợp 3NF</h4>
        ${audit(syn)}
        <div class="mono">${syn.map((t, i) => `<div>R${i + 1}(${fmtR(t.attrs, t.pk)})</div>`).join('')}</div>
      </div>
      <div class="step-card" style="margin-bottom:0">
        <h4>6. Phân tách BCNF</h4>
        ${audit(bcnf.tables)}
        ${bcnf.logs.map(l => `<div style="font-size:12px;color:var(--muted)">• ${esc(l)}</div>`).join('')}
        <div class="mono">${bcnf.tables.map((t, i) => `<div>B${i + 1}(${fmtR(t.attrs, t.keys[0] || [])})</div>`).join('')}</div>
      </div>
    `;
  }

  // ---------------- 5. SQL ARENA (REAL SQLITE WASM + PTIT GITHUB ARCHIVE) ----------------
  let sqlMode = 'arena'; // arena | ptitgh
  let sqlEngine = null, sqlInitPromise = null;
  let sqlFilter = { q: '', diff: 'all', domain: 'all', status: 'all' };
  let activeSqlId = DATA.sqlChallenges[0]?.id;
  let sqlLastOutput = null, sqlShowSol = false, sqlShowHint = false;
  let ghFilter = { q: '', tag: 'all', diff: 'all' };
  let activeGhIdx = 0;

  const ghDifficultyLabels = { easy: 'Dễ', medium: 'Trung bình', hard: 'Khó', unknown: 'Chưa xếp mức' };
  const ghTypes = [
    ['all','Tất cả dạng'], ['SELECT','SELECT'], ['CREATE','CREATE'], ['INSERT','INSERT'],
    ['UPDATE','UPDATE'], ['DELETE','DELETE'], ['DDL','DDL'], ['DML','DML'],
    ['JOIN','Có JOIN'], ['JOIN2','Từ 2 phép JOIN'], ['JOIN3','Từ 3 phép JOIN'],
    ['LEFT JOIN','LEFT JOIN'], ['GROUP BY','GROUP BY'], ['HAVING','HAVING'],
    ['CTE','CTE (WITH)'], ['WINDOW','Hàm cửa sổ'], ['UNION','UNION'],
    ['EXISTS','EXISTS'], ['CASE WHEN','CASE WHEN'], ['Ôn thi','Đề đã nhập']
  ];
  function ghClassify(item) {
    const header = item.body?.split('\n')[0] || '';
    const [, id, declaredType, declaredLevel] = header.match(/^(SQL\d+)\s*·\s*(\w+)\s*·\s*(.+)$/) || [];
    const sql = (ptitKeys[id] || item.sql || '').replace(
      /--[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:''|\\.|[^'\\])*'|"(?:""|\\.|[^"\\])*"|`(?:``|[^`])*`/g, ' '
    ).trim();
    const starter = sql.match(/^(SELECT|CREATE|ALTER|DROP|INSERT|UPDATE|DELETE|REPLACE|TRUNCATE)\b/i)?.[1]?.toUpperCase();
    const type = declaredType || starter || (/^WITH\b/i.test(sql) ? 'SELECT' : '');
    const tags = new Set(item.tags || []);
    const joins = sql ? (sql.match(/\bJOIN\b/gi) || []).length : (item.joins || 0);
    if (type) tags.add(type);
    if (['CREATE','ALTER','DROP','TRUNCATE'].includes(type)) tags.add('DDL');
    if (['INSERT','UPDATE','DELETE','REPLACE'].includes(type)) tags.add('DML');
    if (joins) tags.add('JOIN');
    if (joins >= 2) tags.add('JOIN2');
    if (joins >= 3) tags.add('JOIN3');
    for (const [tag,pattern] of [
      ['LEFT JOIN',/\bLEFT\s+(?:OUTER\s+)?JOIN\b/i], ['GROUP BY',/\bGROUP\s+BY\b/i],
      ['HAVING',/\bHAVING\b/i], ['CTE',/^WITH\b/i], ['WINDOW',/\bOVER\s*\(/i],
      ['UNION',/\bUNION\b/i], ['EXISTS',/\bEXISTS\s*\(/i], ['CASE WHEN',/\bCASE\b/i],
    ]) if (pattern.test(sql)) tags.add(tag);
    const declared = Object.keys(ghDifficultyLabels).find(key=>ghDifficultyLabels[key]===declaredLevel);
    const nestedSelect = (sql.match(/\bSELECT\b/gi) || []).length > 1;
    const estimated = joins >= 3 || tags.has('WINDOW') ||
      tags.has('CTE') && (nestedSelect || joins >= 2) ? 'hard'
      : joins || nestedSelect || ['GROUP BY','HAVING','UNION','CTE'].some(tag=>tags.has(tag)) ? 'medium' : 'easy';
    const difficulty = declared || (sql ? estimated : 'unknown');
    const chips = [...tags].filter(tag=>['LEFT JOIN','GROUP BY','HAVING','CTE','WINDOW','UNION','EXISTS','CASE WHEN'].includes(tag));
    return {item, type, tags, joins, difficulty, declared, chips};
  }
  async function ensureSqlEngine() {
    if (sqlEngine) return sqlEngine;
    if (!sqlInitPromise) sqlInitPromise = window.initSqlJs().then(SQL => (sqlEngine = SQL));
    return sqlInitPromise;
  }

  function normCell(v) {
    if (v === null || v === undefined) return null;
    const s = String(v).trim();
    if (s !== '' && !isNaN(Number(s))) {
      const f = Number(s);
      return Number.isInteger(f) ? String(f) : f.toFixed(4).replace(/\.?0+$/, '');
    }
    return s;
  }
  function renderSqlTable(cols, rows) {
    if (!cols || !cols.length) return '<p style="color:var(--muted);font-size:12px">(0 cột)</p>';
    return `<div class="sql-table-wrap"><table class="sql-tbl"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>` +
      (rows.length ? rows.map(r => `<tr>${r.map(v => v === null || v === undefined ? '<td class="null-cell">NULL</td>' : `<td>${esc(v)}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${cols.length}" style="text-align:center;color:var(--muted)">(0 dòng)</td></tr>`) +
      '</tbody></table></div>';
  }
  function compareResults(gotCols, gotRows, expCols, expRows, ordered) {
    if (gotCols.length !== expCols.length) return { ok: false, reason: `Sai số cột: ${gotCols.length} ≠ ${expCols.length}` };
    const g = gotRows.map(r => r.map(normCell)), e = expRows.map(r => r.map(normCell));
    if (g.length !== e.length) return { ok: false, reason: `Sai số dòng: ${g.length} ≠ ${e.length}` };
    const a = ordered ? g : [...g].sort((x, y) => JSON.stringify(x).localeCompare(JSON.stringify(y)));
    const b = ordered ? e : [...e].sort((x, y) => JSON.stringify(x).localeCompare(JSON.stringify(y)));
    for (let i = 0; i < a.length; i++) {
      if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) return { ok: false, reason: `Sai tại dòng ${i + 1}: ${JSON.stringify(a[i])} ≠ ${JSON.stringify(b[i])}` };
    }
    return { ok: true };
  }

  async function runSqlQuery(mode) {
    const prob = DATA.sqlChallenges.find(x => x.id === activeSqlId);
    const code = $('#sqlEditor')?.value || '';
    state.sql.drafts[prob.id] = code; saveState();
    const outEl = $('#sqlResultBox');
    outEl.innerHTML = '<div class="verdict info">Đang thực thi...</div>';
    try {
      const SQL = await ensureSqlEngine();
      const t0 = performance.now();
      const db = new SQL.Database();
      db.run(prob.inputSchemaSql + '\n' + prob.seedDataSql);
      const res = db.exec(code);
      const ms = (performance.now() - t0).toFixed(1);
      db.close();
      if (!res.length) {
        sqlLastOutput = `<div class="verdict wa">Không có kết quả trả về (${ms} ms)</div>`;
        outEl.innerHTML = sqlLastOutput; return;
      }
      const last = res[res.length - 1];
      const cmp = compareResults(last.columns, last.values, prob.expectedOutput.columns, prob.expectedOutput.rows, !!(prob.requireOrder || prob.ordered));
      if (mode === 'run') {
        sqlLastOutput = `<div class="verdict ${cmp.ok ? 'ac' : 'info'}"><span>${cmp.ok ? '✓ Khớp Sample Test' : 'Đã chạy (chưa khớp Sample)'}</span><span class="mono">${ms} ms</span></div>` +
          (!cmp.ok ? `<div style="font-size:12px;color:var(--red);margin-bottom:6px">${esc(cmp.reason)}</div>` : '') +
          renderSqlTable(last.columns, last.values);
      } else if (!cmp.ok) {
        sqlLastOutput = `<div class="verdict wa"><span>✕ Wrong Answer</span><span class="mono">${ms} ms</span></div><div style="font-size:12px;color:var(--red);margin-bottom:6px">${esc(cmp.reason)}</div>` +
          renderSqlTable(last.columns, last.values) +
          `<div style="font-size:12px;font-weight:600;margin-top:6px">Expected:</div>` + renderSqlTable(prob.expectedOutput.columns, prob.expectedOutput.rows);
      } else {
        let hOk = true, hMsg = '';
        for (const h of (prob.hiddenTestCases || [])) {
          const hdb = new SQL.Database();
          hdb.run(prob.inputSchemaSql + '\n' + h.seedDataSql);
          const hres = hdb.exec(code); hdb.close();
          const hlast = hres.length ? hres[hres.length - 1] : { columns: [], values: [] };
          const hcmp = compareResults(hlast.columns, hlast.values, h.expectedOutput.columns, h.expectedOutput.rows, !!(prob.requireOrder || prob.ordered));
          if (!hcmp.ok) { hOk = false; hMsg = `Hidden Test fail (${h.name}): ${hcmp.reason}`; break; }
        }
        if (hOk) {
          state.sql.solved[prob.id] = true; saveState();
          sqlLastOutput = `<div class="verdict ac"><span>✓ Khớp mẫu</span><span class="mono">${ms} ms</span></div>` + renderSqlTable(last.columns, last.values);
          const t = document.querySelector(`[data-prob="${prob.id}"] .prob-title`);
          if (t && !t.textContent.startsWith('✓ ')) t.textContent = '✓ ' + t.textContent;
        } else {
          sqlLastOutput = `<div class="verdict wa"><span>✕ ${esc(hMsg)}</span></div>`;
        }
      }
      outEl.innerHTML = sqlLastOutput;
    } catch (err) {
      sqlLastOutput = `<div class="verdict wa">Lỗi SQL</div><pre style="margin:0;font-size:12px;color:var(--red);white-space:pre-wrap">${esc(err.message || err)}</pre>`;
      outEl.innerHTML = sqlLastOutput;
    }
  }

  function renderSqlArena() {
    unmountJudge();
    const existing=[...studySaved().map(cleanPTIT), ...DATA.ptitGithubSql];
    const normalizeTitle=x=>x.toLowerCase().normalize('NFC').replace(/^(sql|demo)[- ]?\d+\s*/,'').replace(/\s+/g,' ').trim();
    const known=new Set([...existing,...CT01,...DATA.sqlChallenges].map(x=>normalizeTitle(x.title)));
    const bodies=new Set(existing.map(x=>x.body?.trim()).filter(Boolean));
    const fresh=(window.ptitLocal||[]).map(cleanPTIT).filter(x=>{
      const t=normalizeTitle(x.title);
      const prior=existing.find(y=>y.body===x.body&&y.title===x.title);
      if(prior&&x.images?.length)prior.images=x.images;
      if(known.has(t)||bodies.has(x.body))return false;
      known.add(t);bodies.add(x.body);return true;
    });
    const ghList = [...fresh,...existing];
    const acCnt = Object.values(state.sql.solved).filter(Boolean).length;
    const modeBar = `
      <div class="seg-bar sqlModeBar">
        <div class="sqlModeStart">
          <button class="btn sm sqlCatalogToggle" id="sqlCatalogToggle" type="button">☰ Danh sách</button>
          <div class="seg-group">
          <button class="seg-btn ${sqlMode === 'arena' ? 'active' : ''}" id="sqlModeArena">SQLite <span class="cnt">${DATA.sqlChallenges.length}</span></button>
          <button class="seg-btn ${sqlMode === 'ptitgh' ? 'active' : ''}" id="sqlModeGh">Đề luyện SQL <span class="cnt">${ghList.length}</span></button>
          <button class="seg-btn ${sqlMode === 'ct01' ? 'active' : ''}" id="sqlModeCt">CT01 <span class="cnt">${window.CT01.length}</span></button>
        </div>
        </div>
        ${sqlMode==='ct01'?'<span class="tag easy" id="ct-progress"></span>':sqlMode==='arena'?'<a href="https://leetcode.com/studyplan/top-sql-50/" target="_blank" rel="noopener">SQL 50 ↗</a>':''}
      </div>
    `;

    if (sqlMode === 'ct01') {
      const root = $('#view-sql');
      root.innerHTML = modeBar;
      $('#sqlModeArena').onclick = () => { sqlMode = 'arena'; renderSqlArena(); };
      $('#sqlModeGh').onclick = () => { sqlMode = 'ptitgh'; renderSqlArena(); };
      window.renderCT01(root);
      bindSqlCatalogToggle(root);
      return;
    }

    if (sqlMode === 'ptitgh') {
      const matches = entry => (ghFilter.tag === 'all' || entry.tags.has(ghFilter.tag))
        && (ghFilter.diff === 'all' || entry.difficulty === ghFilter.diff)
        && (!ghFilter.q.trim() || [entry.item.title, gid(entry.item), entry.item.id, entry.type, ...entry.tags, entry.item.body, entry.item.sql]
          .join(' ').toLowerCase().includes(ghFilter.q.trim().toLowerCase()));
      let ghFiltered = ghList.map(ghClassify).filter(matches);
      if(pendingGh && !ghFiltered.some(entry => gid(entry.item) === pendingGh) && ghList.some(item=>gid(item)===pendingGh)){
        ghFilter = {q:'',tag:'all',diff:'all'};
        ghFiltered = ghList.map(ghClassify).filter(matches);
      }
      if(pendingGh){activeGhIdx=Math.max(0,ghFiltered.findIndex(x=>gid(x.item)===pendingGh));pendingGh=''}
      if (activeGhIdx >= ghFiltered.length) activeGhIdx = 0;
      const entry = ghFiltered[activeGhIdx]?.item;ghId=gid(entry);
      const pack=entry?.body?ptPack(entry):entry&&labTrials[entry.id]?{...labTrials[entry.id],origin:'Dữ liệu mô phỏng · đối chiếu truy vấn mẫu',simulated:true}:null;
      const cur=pack?.key?{...entry,sql:pack.key}:entry;
      $('#view-sql').innerHTML = `
        ${modeBar}
        <div class="sql-layout labGrid">
          <aside class="sql-pane">
            ${sqlCatalogHeader({
              searchId: 'ghSearch', query: ghFilter.q, count: ghFiltered.length + '/' + ghList.length,
              filters: [
                { id: 'ghDiff', label: 'Độ khó', value: ghFilter.diff, options: [['all','Mọi độ khó'], ...Object.entries(ghDifficultyLabels)] },
                { id: 'ghTag', label: 'Dạng bài', value: ghFilter.tag, options: ghTypes },
              ],
              resetId: 'ghReset', filtered: Boolean(ghFilter.q || ghFilter.tag !== 'all' || ghFilter.diff !== 'all'),
              action: '<button class="btn sm" id="studyImport">Nhập đề</button>',
            })}
            <div class="pane-body sqlCatalogList">
              ${ghFiltered.map(({item,type,joins,difficulty,declared,chips}, idx) => `
                <button type="button" class="prob-item ${idx === activeGhIdx ? 'active' : ''}" data-ghi="${idx}" ${idx===activeGhIdx?'aria-current="true"':''}>
                  <span class="prob-title">${esc(item.title)}</span>
                  <span class="prob-meta">
                    <span class="gh-code">${esc(gid(item))}</span>
                    ${type?`<span class="tag blue">${esc(type)}</span>`:''}
                    <span class="tag ${difficulty}" ${declared?'':'title="Mức độ dựa trên truy vấn mẫu"'}>${ghDifficultyLabels[difficulty]}${!declared&&difficulty!=='unknown'?' *':''}</span>
                    ${joins?`<span class="tag gh-join">JOIN ×${joins}</span>`:''}
                    ${chips.slice(0,2).map(tag=>`<span class="tag">${esc(tag)}</span>`).join('')}
                  </span>
                </button>
              `).join('') || '<p class="gh-empty">Không có bài phù hợp với bộ lọc.</p>'}
            </div>
          </aside>
          <section class="sql-pane exercise">
            <div class="pane-head"><strong>Đề bài</strong></div>
            ${cur ? `<div class="pane-body">
              <article class="gh-task">
                <div class="labMeta">${esc(cur.body?cur.body.split('\n')[0]:cur.tags.join(' · '))}</div>
                <h2>${esc(cur.title)}</h2>
                ${cur.body ? ptitView(cur.body,esc):practicePrompts[cur.id]}
              </article></div>`:'<p>Không tìm thấy bài phù hợp.</p>'}
          </section>
          <section class="sql-pane studio" ${cur?'':'hidden'}>
            <div class="pane-head"><strong>Trình soạn thảo</strong><span class="labMeta">${pack?'MySQL 8.4':'Tự luyện'}</span></div>
            ${cur?`<div class="editArea"><textarea id="ghDraft" aria-label="SQL" spellcheck="false" placeholder="Viết câu lệnh SQL…"></textarea>
            <div class="labStatus"><span>Tự lưu trên máy</span><span>Ctrl + Enter · Chạy</span></div></div>
            <details class="gh-key"><summary>Xem lời giải</summary><button class="btn sm" id="ghCopyBtn">Chép đáp án</button><pre><code>${esc(formatStudySql(cur.sql))}</code></pre></details>`:''}
          </section>
        </div>
      `;
      $('#sqlModeArena').onclick = () => { sqlMode = 'arena'; renderSqlArena(); };
      $('#sqlModeGh').onclick = () => { sqlMode = 'ptitgh'; renderSqlArena(); };
      $('#sqlModeCt').onclick = () => { sqlMode = 'ct01'; renderSqlArena(); };
      $('#ghSearch').addEventListener('input', e => { ghFilter.q = e.target.value; activeGhIdx = 0; const p = e.target.selectionStart; renderSqlArena(); const i = $('#ghSearch'); i.focus(); i.setSelectionRange(p, p); });
      $('#ghTag').onchange = e => { ghFilter.tag = e.target.value; activeGhIdx = 0; renderSqlArena(); };
      $('#ghDiff').onchange = e => {
        ghFilter.diff = e.target.value;
        activeGhIdx = 0;
        renderSqlArena();
        $('#ghDiff').focus({preventScroll:true});
      };
      $('#ghReset')?.addEventListener('click', () => {
        ghFilter={q:'',tag:'all',diff:'all'};activeGhIdx=0;renderSqlArena();
        $('#ghSearch').focus({preventScroll:true});
      });
      document.querySelectorAll('[data-ghi]').forEach(el => el.onclick = () => { activeGhIdx = +el.dataset.ghi; renderSqlArena(); });
      if(cur){
        ctTools.tables($('.gh-task'));
        initSheet();
        for(const [i,url] of (cur.images||[]).entries()){
          if(typeof url!=='string'||!url.startsWith('https://'))continue;
          const a=document.createElement('a');a.href=url;a.rel='noopener noreferrer';a.target='_blank';a.className='btn';a.textContent='Mở hình '+(i+1)+' ↗';$('.gh-task').append(a);
        }
        const draft=$('#ghDraft'), key='gh-sql-'+cur.id;
        draft.value=localStorage.getItem(key)||'';
        draft.oninput=()=>localStorage.setItem(key,draft.value);
      }
      $('#studyImport').onclick=()=>startStudyImport(()=>{ghFilter={q:'',tag:'all',diff:'all'};activeGhIdx=0;renderSqlArena()});
      const cp = $('#ghCopyBtn');
      if(pack)mountJudge($('#ghDraft'),pack);
      if(cur){initStudio();unifySQL('ptitgh')}
      bindSqlCatalogToggle($('#view-sql'));
      $('.labGrid .prob-item.active')?.scrollIntoView({block:'nearest'});
      if(cur?.body&&!pack?.key){cp.remove();$('.gh-key').remove()}
      if (cp && cur) cp.onclick = () => { navigator.clipboard?.writeText(formatStudySql(cur.sql)); cp.textContent = '✓ Đã copy'; setTimeout(() => (cp.textContent = 'Chép đáp án'), 1200); };
      return;
    }

    const domains = ['SQL 50','JOIN 7–8 bảng',...new Set(DATA.sqlChallenges.map(x => x.domain))];
    const filtered = DATA.sqlChallenges.filter(c => {
      if (sqlFilter.diff !== 'all' && c.difficulty !== sqlFilter.diff) return false;
      if(sqlFilter.domain==='SQL 50'){ if(!sql50.includes(c.id))return false; }
      else if(sqlFilter.domain==='JOIN 7–8 bảng'){if(![9101,9102,9118].includes(c.id))return false;}
      else if (sqlFilter.domain !== 'all' && c.domain !== sqlFilter.domain) return false;
      if (sqlFilter.status === 'ac' && !state.sql.solved[c.id]) return false;
      if (sqlFilter.status === 'todo' && state.sql.solved[c.id]) return false;
      if (sqlFilter.q && !(c.id+' '+c.title + ' ' + c.description).toLowerCase().includes(sqlFilter.q.toLowerCase())) return false;
      return true;
    });
    if(sqlFilter.domain==='SQL 50')filtered.sort((a,b)=>sql50.indexOf(a.id)-sql50.indexOf(b.id));
    if (filtered.length && !filtered.some(x => x.id === activeSqlId)) {
      activeSqlId = filtered[0].id;
      sqlLastOutput = null; sqlShowHint = false; sqlShowSol = false;
    }
    const prob = DATA.sqlChallenges.find(x => x.id === activeSqlId) || DATA.sqlChallenges[0];
    const draft = state.sql.drafts[prob.id] !== undefined ? state.sql.drafts[prob.id] : (prob.starterSql || '');

    $('#view-sql').innerHTML = `
      ${modeBar}
      <div class="sql-layout">
        <aside class="sql-pane">
          ${sqlCatalogHeader({
            searchId: 'sqlSearch', query: sqlFilter.q, count: filtered.length + '/' + DATA.sqlChallenges.length,
            filters: [
              { id: 'sqlDiff', label: 'Độ khó', value: sqlFilter.diff, options: [['all','Mọi độ khó'], ['Easy','Dễ'], ['Medium','Trung bình'], ['Hard','Khó']] },
              { id: 'sqlDomain', label: 'Chủ đề', value: sqlFilter.domain, options: [['all','Mọi chủ đề'], ...domains.map(domain => [domain, domain])] },
              { id: 'sqlStatus', label: 'Tiến độ', value: sqlFilter.status, options: [['all','Mọi trạng thái'], ['todo','Chưa giải'], ['ac','Đã giải']] },
            ],
            resetId: 'sqlResetFilters', filtered: Boolean(sqlFilter.q || sqlFilter.diff !== 'all' || sqlFilter.domain !== 'all' || sqlFilter.status !== 'all'),
            action: '<span class="tag easy">' + acCnt + ' đã giải</span>',
          })}
          <div class="pane-body sqlCatalogList">
            ${filtered.map(c => `
              <button type="button" class="prob-item ${c.id === prob.id ? 'active' : ''}" data-prob="${c.id}" aria-current="${c.id === prob.id}">
                <div class="prob-title">${state.sql.solved[c.id] ? '✓ ' : ''}${esc(c.title)}</div>
                <div class="prob-meta"><span class="gh-code">${c.id}</span><span class="tag ${c.difficulty.toLowerCase()}">${{Easy:'Dễ',Medium:'Trung bình',Hard:'Khó'}[c.difficulty] || esc(c.difficulty)}</span></div>
              </button>
            `).join('') || '<p class="gh-empty">Không có bài phù hợp với bộ lọc.</p>'}
          </div>
        </aside>
        <section class="sql-pane">
          <div class="pane-head"><strong style="font-size:13px">${esc(prob.title)}</strong><span class="tag ${prob.difficulty.toLowerCase()}">${prob.difficulty}</span></div>
          <div class="pane-body">
            <p style="margin:0 0 12px;white-space:pre-wrap">${formatQuizAlgebra(prob.description)}</p>
            ${(prob.inputTables || []).map(t => `<div style="font-size:12px;font-weight:600;margin-top:6px">${esc(t.tableName)}</div>${renderSqlTable(t.columns.map(c => c.name), t.rows)}`).join('')}
            <h3 class="sqlStatementSection">Kết quả mong đợi</h3>
            ${renderSqlTable(prob.expectedOutput.columns, prob.expectedOutput.rows)}
            <div style="display:flex;gap:6px;margin-top:10px">
              <button class="btn sm" id="toggleHintBtn">${sqlShowHint ? 'Ẩn gợi ý' : 'Gợi ý'}</button>
              <button class="btn sm" id="toggleSolBtn">${sqlShowSol ? 'Ẩn đáp án' : 'Đáp án mẫu'}</button>
            </div>
            ${sqlShowHint ? `<div class="note-box">${(prob.hints || []).map(formatQuizAlgebra).join('<br>')}</div>` : ''}
            ${sqlShowSol ? `<pre class="arenaFormattedSql" style="background:var(--code-bg);color:var(--code-ink);padding:10px;border-radius:8px;overflow-x:auto;font-size:12px;margin-top:8px"><code>${esc(formatStudySql(prob.solutionSql,'sqlite'))}</code></pre><button class="btn sm" id="loadSolBtn">Nạp vào editor</button>` : ''}
          </div>
        </section>
        <section class="sql-pane">
          <div class="pane-head">
            <strong style="font-size:13px">Trình soạn thảo</strong>
            <div style="display:flex;gap:6px">
              <button class="btn sm" id="sqlResetBtn">Đặt lại</button>
              <button class="btn sm primary" id="sqlRunBtn">Chạy SQL</button>
              <button class="btn sm success" id="sqlSubmitBtn">Chấm bài</button>
            </div>
          </div>
          <textarea class="sql-editor" id="sqlEditor" spellcheck="false">${esc(draft)}</textarea>
          <div class="sql-result-box" id="sqlResultBox">${sqlLastOutput || '<span style="font-size:12px;color:var(--muted)">Ctrl+Enter để chạy thử · Ctrl+Shift+Enter để chấm bài.</span>'}</div>
        </section>
      </div>
    `;

    $('#sqlModeArena').onclick = () => { sqlMode = 'arena'; renderSqlArena(); };
    $('#sqlModeGh').onclick = () => { sqlMode = 'ptitgh'; renderSqlArena(); };
      $('#sqlModeCt').onclick = () => { sqlMode = 'ct01'; renderSqlArena(); };
    $('#sqlSearch').addEventListener('input', e => { sqlFilter.q = e.target.value; const p = e.target.selectionStart; renderSqlArena(); const i = $('#sqlSearch'); i.focus(); i.setSelectionRange(p, p); });
    $('#sqlDiff').onchange = e => { sqlFilter.diff = e.target.value; renderSqlArena(); };
    $('#sqlDomain').onchange = e => { sqlFilter.domain = e.target.value; renderSqlArena(); };
    $('#sqlStatus').onchange = e => { sqlFilter.status = e.target.value; renderSqlArena(); };
    $('#sqlResetFilters').onclick = () => {
      sqlFilter = { q: '', diff: 'all', domain: 'all', status: 'all' };
      renderSqlArena();
      $('#sqlSearch').focus({preventScroll:true});
    };
    document.querySelectorAll('[data-prob]').forEach(el => el.onclick = () => { activeSqlId = +el.dataset.prob; sqlLastOutput = null; sqlShowHint = false; sqlShowSol = false; renderSqlArena(); });
    $('#toggleHintBtn').onclick = () => { sqlShowHint = !sqlShowHint; renderSqlArena(); };
    $('#toggleSolBtn').onclick = () => { sqlShowSol = !sqlShowSol; renderSqlArena(); };
    const ls = $('#loadSolBtn'); if (ls) ls.onclick = () => {
      const editor = $('#sqlEditor');
      editor.value = formatStudySql(prob.solutionSql,'sqlite');
      editor.dispatchEvent(new Event('input'));
    };
    $('#sqlResetBtn').onclick = () => { $('#sqlEditor').value = prob.starterSql || ''; delete state.sql.drafts[prob.id]; saveState(); };
    $('#sqlRunBtn').onclick = () => runSqlQuery('run');
    $('#sqlSubmitBtn').onclick = () => runSqlQuery('submit');
    initStudio('arena');unifySQL('arena');
    bindSqlCatalogToggle($('#view-sql'));
    const ed = $('#sqlEditor');
    ed.addEventListener('input', () => { state.sql.drafts[prob.id] = ed.value; saveState(); });
    ed.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ed.selectionStart, end = ed.selectionEnd; ed.value = ed.value.slice(0, s) + '  ' + ed.value.slice(end); ed.selectionStart = ed.selectionEnd = s + 2; }
      else if (e.ctrlKey && e.key === 'Enter') { e.preventDefault(); runSqlQuery(e.shiftKey ? 'submit' : 'run'); }
    });
  }

  const examSessionKey = 'csdl-course-exam-v1';
  function saveCourseAttempt() {
    try {
      if (quizBank !== 'mock' || mockData?.course == null) {
        sessionStorage.removeItem(examSessionKey);
        return;
      }
      const { questions, interval, ...attempt } = mockData;
      const theory = questions.map(q => ({ id: qid(q), group: q.examGroup }));
      sessionStorage.setItem(examSessionKey, JSON.stringify({ attempt, quizIdx, theory }));
    } catch {}
  }

  function restoreCourseAttempt() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(examSessionKey));
      if (!saved) return;
      const sql = courseSql(saved.attempt);
      if (sql?.length !== 8 || sql.some(problem => !problem)) return;
      const set = examSets()[saved.attempt.course];
      const legacy = window.previousCourseTheory?.[saved.attempt.course];
      const theory = saved.theory ?? legacy?.map((id, index) => ({
        id,
        group: courseExam.parts[index < 5 ? 0 : index < 15 ? 1 : index < 20 ? 2 : index < 25 ? 3 : 4][0]
      }));
      const banks = new Map();
      const questions = theory?.map(({ id, group }) => {
        const bank = id.slice(0, id.indexOf(':'));
        if (!banks.has(bank)) banks.set(bank, new Map(getUnifiedPool(bank).map(q => [qid(q), q])));
        const q = banks.get(bank).get(id);
        return q && { ...q, examGroup: group };
      }) || set?.theory;
      if (questions?.length !== 30 || questions.some(q => !q)) return;
      mockData = { ...saved.attempt, questions, interval: null };
      quizBank = 'mock';
      quizIdx = Math.min(29, Math.max(0, saved.quizIdx));
      go('quiz');
      if (mockData.phase === 'grading') {
        mockData.phase = 'grade-error';
        submitCourseSql();
      } else if (['theory','sql'].includes(mockData.phase)) startMockTimer();
    } catch {}
  }

  let pendingQuiz='',pendingGh='',ghId='',syncing=false;
  const qid=x=>x?x._bank+':'+x._key:'';
  const gid=x=>x?.body?.match(/^SQL\d{4}/)?.[0]||x?.id||'';
  const keyRoute='study-location-v2';
  history.scrollRestoration='manual';
  function snapshot(){
    const ct=window.ctPosition?.()||{};
    const solver=currentView==='solver'?{r:$('#fdR').value,f:$('#fdF').value,x:$('#fdX').value,parts:$('#fdParts').value}:solverState;
    const tabs={quiz:{id:qid(quizList[quizIdx]),quizBank,quizFilter,quizOrder,answeredInFilter,quizShuffledOrder},theory:{id:activeTheoryId,theorySearch,theoryGallery},flashcards:{id:String(fcIdx+1),fcCat,fcFlipped},solver,solverPractice,solverShowResult,sql:{mode:sqlMode,id:sqlMode==='ct01'?ct.selected:sqlMode==='ptitgh'?ghId:activeSqlId,ct,ghFilter,sqlFilter,sheet:$('.sheet nav [aria-pressed=true]')?.textContent}};
    const t=tabs[currentView],params=new URLSearchParams();
    if(currentView==='sql'&&sqlMode==='ptitgh'&&t.sheet==='Lược đồ')params.set('sheet','schema');
    if(currentView==='flashcards'&&fcCat!=='all')params.set('cat',fcCat);
    if(currentView==='solver')for(const [k,v] of Object.entries(solver))if(v)params.set(k,v);
    if(currentView==='theory'&&theoryGallery)params.set('gallery','1');
    if(currentView==='theory'&&!theoryGallery){
      const section=theoryContents?.active();
      if(section)params.set('muc',section);
    }
    const hash='#/'+[currentView,t.mode,t.id].filter(Boolean).map(encodeURIComponent).join('/')+(params.size?'?'+params:'');
    return {hash,tabs,scroll:[scrollY,...[...document.querySelectorAll('.view.active .pane-body,.view.active .theoryNavBody,.view.active .studio')].map(e=>e.scrollTop)]};
  }
  function persist(push=false){
    if(syncing||quizBank==='mock'&&currentView==='quiz')return;
    const v=snapshot();
    if(push&&location.hash!==v.hash)history.pushState(v,'',v.hash);
    else history.replaceState(v,'',v.hash);
    try{localStorage.setItem(keyRoute,JSON.stringify(v))}catch{}
  }
  function resume(){
    syncing=true;
    let saved={};
    try{saved=history.state?.tabs?history.state:JSON.parse(localStorage.getItem(keyRoute)||'{}')}catch{}
    const hash=location.hash||saved.hash||'#/quiz',same=hash===saved.hash;
    const [path,args]=hash.slice(2).split('?'),params=new URLSearchParams(args);
    const [view,id,num]=path.split('/').map(v=>{try{return decodeURIComponent(v)}catch{return ''}});
    const t=same?saved.tabs||{}:{},s=t.sql;
    clearAutoNext();
    if(t.quiz&&t.quiz.quizBank!=='mock'){
     quizFilter=t.quiz.quizFilter;quizBank=t.quiz.quizBank;quizOrder=t.quiz.quizOrder;
    }else{quizBank='all';quizFilter={cat:'all',mode:'all',q:''}}
    answeredInFilter=t.quiz?.answeredInFilter||null;
    quizShuffledOrder=t.quiz?.quizShuffledOrder||null;pendingQuiz=view==='quiz'?id:t.quiz?.id;
    if(view==='quiz'&&pendingQuiz&&quizBank==='all'&&quizFilter.cat!=='all'&&quizFilter.mode==='all'&&!quizFilter.q){
      let retained=pendingQuiz;
      while(quizAliases.has(retained))retained=quizAliases.get(retained);
      const question=getUnifiedPool('all').find(item=>qid(item)===retained);
      if(question)quizFilter={...quizFilter,cat:studyTopic(question)};
    }
    activeTheoryId=view==='theory'?DATA.theory.find(x=>x.id===id)?.id||'m_ch1':t.theory?.id||'m_ch1';
    theoryGallery=view==='theory'?params.has('gallery'):!!t.theory?.theoryGallery;theorySearch=t.theory?.theorySearch||'';
    fcIdx=Math.max(0,(Number(view==='flashcards'?id:t.flashcards?.id)||1)-1);
    fcCat=DATA.flashcards.find(c=>c.cat===(view==='flashcards'?params.get('cat'):t.flashcards?.fcCat))?.cat||'all';
    fcFlipped=!!t.flashcards?.fcFlipped;
    solverPractice=t.solverPractice ?? -1;
    solverShowResult=t.solverShowResult ?? true;
    if(t.solver)solverState=t.solver;
    if(view==='solver')for(const k of ['r','f','x','parts'])if(params.has(k))solverState[k]=params.get(k).slice(0,1200);
    sqlMode=view==='sql'?(['ct01','ptitgh'].includes(id)?id:'arena'):s?.mode||'arena';
    sqlFilter=s?.sqlFilter||{q:'',diff:'all',domain:'all',status:'all'};
    ghFilter={q:'',tag:'all',diff:'all',...s?.ghFilter};
    const item=view==='sql'?num:s?.id;
    if(sqlMode==='arena'&&Number(item))activeSqlId=Number(item);
    pendingGh=sqlMode==='ptitgh'?item:'';
    if(sqlMode==='ct01')window.ctResume?.({...s?.ct,selected:Number(item)||1});
    sqlLastOutput=null;sqlShowSol=false;sqlShowHint=false;
    go(['quiz','theory','flashcards','solver','sql'].includes(view)?view:'quiz');
    const sheetName=params.get('sheet')==='schema'?'Lược đồ':s?.sheet;
    if(sheetName&&view==='sql'&&sqlMode==='ptitgh')Array.from(document.querySelectorAll('.sheet nav button')).find(e=>e.textContent===sheetName)?.click();
    requestAnimationFrame(()=>{
     if(same&&saved.scroll){
      scrollTo(0,saved.scroll[0]);document.querySelectorAll('.view.active .pane-body,.view.active .theoryNavBody,.view.active .studio').forEach((e,i)=>e.scrollTop=saved.scroll[i+1]||0);
     }
     if(view==='theory'&&theoryContents){
      const section=params.get('muc');
      if(same&&saved.scroll)theoryContents.update(section);
      else if(section)theoryContents.goTo(section,false);
     }
     syncing=false;persist();
    });
  }
  window.addEventListener('popstate',resume);
  let scrollTimer;
  document.addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>persist(),180)},true);
  window.addEventListener('pagehide',()=>{ saveCourseAttempt(); persist(); });
  for(const type of ['click','change','input','keyup'])document.addEventListener(type,e=>{
    if(syncing)return;
    if(type==='click'&&e.target.closest('a[href^="#/"]'))return;
    if(type==='input'&&e.target.matches('#ghDraft,#ct-editor,#sqlEditor'))return;
    setTimeout(()=>persist(type==='click'),0);
  },true);
  $('#copyLocation').onclick=async e=>{
    persist();const b=e.currentTarget;
    try{await navigator.clipboard.writeText(location.href);b.textContent='Đã chép'}catch{prompt('Liên kết bài học',location.href)}
    setTimeout(()=>b.textContent='Chép link',1400);
  };
  new ResizeObserver(([entry])=>{
    document.documentElement.style.setProperty('--study-header-height',entry.target.offsetHeight+'px');
  }).observe($('.topbar'));
  migrateMergedProgress();updateTopStat();resume();restoreCourseAttempt();
})();