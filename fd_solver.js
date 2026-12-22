/**
 * fd_solver.js — Step-by-step Functional Dependency & Normalization Solver
 * Supports: Closure X+, All Candidate Keys (TN/TG method), MinCover (3 steps),
 * Normal Form check (1NF/2NF/3NF/BCNF), 3NF Synthesis, BCNF Decomposition.
 */
(function () {
  function parseAttrs(str) {
    const clean = (str || '').trim();
    if (!clean) return [];
    if (clean.includes(',')) {
      return [...new Set(clean.split(/[\s,;]+/).map(x => x.trim()).filter(Boolean))];
    }
    return [...new Set(clean.replace(/\s+/g, '').split('').filter(Boolean))];
  }

  function parseSide(side, universe) {
    const s = (side || '').trim();
    if (!s) return [];
    if (s.includes(',')) {
      return [...new Set(s.split(/[\s,]+/).map(x => x.trim()).filter(Boolean))];
    }
    // Check if universe has multi-char attributes
    const multi = universe.some(a => a.length > 1);
    if (!multi) {
      return [...new Set(s.replace(/\s+/g, '').split('').filter(Boolean))];
    }
    // Greedy longest-match split
    const sorted = [...universe].sort((a, b) => b.length - a.length);
    const out = [];
    let rest = s.replace(/\s+/g, '');
    while (rest.length > 0) {
      const m = sorted.find(a => rest.startsWith(a));
      if (m) {
        out.push(m);
        rest = rest.slice(m.length);
      } else {
        out.push(rest[0]);
        rest = rest.slice(1);
      }
    }
    return [...new Set(out)];
  }

  function parseFDs(str, universe) {
    const parts = (str || '').split(/[;\n]+/).map(x => x.trim()).filter(Boolean);
    const fds = [];
    for (const p of parts) {
      const m = p.split(/->|→|=>/);
      if (m.length !== 2) continue;
      const lhs = parseSide(m[0], universe);
      const rhs = parseSide(m[1], universe);
      if (lhs.length && rhs.length) fds.push({ lhs, rhs });
    }
    return fds;
  }

  const setKey = arr => [...new Set(arr)].sort().join(',');
  const fmtSet = arr => {
    const u = [...new Set(arr)];
    const multi = u.some(a => a.length > 1);
    return multi ? u.join(', ') : u.join('');
  };
  const fmtFD = fd => `${fmtSet(fd.lhs)} → ${fmtSet(fd.rhs)}`;
  const isSubset = (sub, sup) => sub.every(x => sup.includes(x));
  const equalSet = (a, b) => a.length === b.length && isSubset(a, b);

  function closure(X, fds, trace) {
    let res = [...new Set(X)];
    const steps = [];
    let changed = true;
    while (changed) {
      changed = false;
      for (const fd of fds) {
        if (isSubset(fd.lhs, res)) {
          const added = fd.rhs.filter(a => !res.includes(a));
          if (added.length) {
            res = [...res, ...added];
            changed = true;
            if (trace) steps.push(`Áp dụng ${fmtFD(fd)} ⇒ thêm {${fmtSet(added)}} → {${fmtSet(res)}}`);
          }
        }
      }
    }
    return trace ? { value: res, steps } : res;
  }

  function findCandidateKeys(universe, fds) {
    const inL = new Set();
    const inR = new Set();
    for (const fd of fds) {
      fd.lhs.forEach(a => inL.add(a));
      fd.rhs.forEach(a => inR.add(a));
    }
    const TN = universe.filter(a => !inR.has(a)); // only LHS or nowhere
    const TG = universe.filter(a => inL.has(a) && inR.has(a));
    const TD = universe.filter(a => !inL.has(a) && inR.has(a));

    const keys = [];
    if (equalSet(closure(TN, fds), universe)) {
      keys.push(TN);
    } else {
      // BFS subsets of TG by increasing size
      const n = TG.length;
      const limit = n;
      for (let size = 1; size <= limit; size++) {
        const comb = (start, chosen) => {
          if (chosen.length === size) {
            const cand = [...TN, ...chosen];
            if (keys.some(k => isSubset(k, cand))) return;
            if (equalSet(closure(cand, fds), universe)) {
              keys.push(cand);
            }
            return;
          }
          for (let i = start; i < n; i++) {
            comb(i + 1, [...chosen, TG[i]]);
          }
        };
        comb(0, []);
      }
    }
    const primeAttrs = [...new Set(keys.flat())];
    const nonPrimeAttrs = universe.filter(a => !primeAttrs.includes(a));
    return { TN, TG, TD, keys, primeAttrs, nonPrimeAttrs };
  }

  function minimalCover(fds) {
    // Step 1: Split RHS
    let G = [];
    for (const fd of fds) {
      for (const a of fd.rhs) {
        if (!fd.lhs.includes(a)) G.push({ lhs: [...fd.lhs], rhs: [a] });
      }
    }
    // Deduplicate
    const dedup = arr => {
      const seen = new Set();
      return arr.filter(fd => {
        const k = setKey(fd.lhs) + '->' + setKey(fd.rhs);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    };
    G = dedup(G);
    const step1 = G.map(fmtFD);

    // Step 2: Left-reduce
    const leftLogs = [];
    G = G.map(fd => {
      let lhs = [...fd.lhs];
      if (lhs.length > 1) {
        for (const a of [...lhs]) {
          if (lhs.length <= 1) break;
          const trial = lhs.filter(x => x !== a);
          if (closure(trial, G).includes(fd.rhs[0])) {
            leftLogs.push(`Trong ${fmtSet(lhs)} → ${fd.rhs[0]}: bỏ ${a} vì ${fd.rhs[0]} ∈ (${fmtSet(trial)})⁺`);
            lhs = trial;
          }
        }
      }
      return { lhs, rhs: fd.rhs };
    });
    G = dedup(G);
    const step2 = G.map(fmtFD);

    // Step 3: Remove redundant FDs
    const dropLogs = [];
    const kept = [];
    let current = [...G];
    for (let i = 0; i < current.length; i++) {
      const target = current[i];
      if (!target) continue;
      const others = current.filter((x, j) => x && j !== i);
      const cl = closure(target.lhs, others);
      if (cl.includes(target.rhs[0])) {
        dropLogs.push(`LOẠI ${fmtFD(target)} vì ${target.rhs[0]} ∈ (${fmtSet(target.lhs)})⁺ = {${fmtSet(cl)}} trên phần còn lại`);
        current[i] = null;
      } else {
        dropLogs.push(`GIỮ ${fmtFD(target)}`);
        kept.push(target);
      }
    }
    return { fds: kept, step1, step2, leftLogs, dropLogs };
  }

  function isSuperkey(X, keys, fds, universe) {
    return keys.some(k => isSubset(k, X)) || equalSet(closure(X, fds), universe);
  }

  function checkNormalForms(universe, fds, keyInfo) {
    const { keys, primeAttrs } = keyInfo;
    const atomic = [];
    for (const fd of fds) {
      for (const a of fd.rhs) {
        if (!fd.lhs.includes(a)) atomic.push({ lhs: fd.lhs, rhs: [a] });
      }
    }
    const v2 = [], v3 = [], vb = [];
    for (const fd of atomic) {
      const X = fd.lhs;
      const A = fd.rhs[0];
      const sk = isSuperkey(X, keys, fds, universe);
      const prime = primeAttrs.includes(A);
      // 2NF violation: A non-prime and X is a proper subset of some candidate key
      if (!prime && keys.some(k => X.length < k.length && isSubset(X, k))) {
        v2.push(`${fmtFD(fd)} (${fmtSet(X)} là tập con thực sự của khóa, ${A} không phải thuộc tính khóa)`);
      }
      // 3NF violation: not superkey AND not prime
      if (!sk && !prime) {
        v3.push(`${fmtFD(fd)} (${fmtSet(X)} không là siêu khóa VÀ ${A} không phải thuộc tính khóa)`);
      }
      // BCNF violation: not superkey
      if (!sk) {
        vb.push(`${fmtFD(fd)} (${fmtSet(X)} không là siêu khóa)`);
      }
    }
    for(const key of keys) for(const x of key){
      const subset=key.filter(a=>a!==x);
      for(const attr of closure(subset,fds)){
        if(!primeAttrs.includes(attr)&&!v2.some(v=>v.startsWith(fmtFD({lhs:subset,rhs:[attr]})+' ')))
          v2.push(fmtFD({lhs:subset,rhs:[attr]})+' (suy ra từ bao đóng sau khi bỏ '+x+' khỏi khóa '+fmtSet(key)+')');
      }
    }
    let highest = 'BCNF';
    if (vb.length) highest = '3NF';
    if (v3.length) highest = '2NF';
    if (v2.length) highest = '1NF';
    return { highest, v2, v3, vb };
  }

  function synthesize3NF(universe, minFds, keys) {
    // Group by identical LHS
    const groups = new Map();
    for (const fd of minFds) {
      const k = setKey(fd.lhs);
      if (!groups.has(k)) groups.set(k, { pk: fd.lhs, attrs: [...fd.lhs] });
      const g = groups.get(k);
      fd.rhs.forEach(a => { if (!g.attrs.includes(a)) g.attrs.push(a); });
    }
    let rels = [...groups.values()];
    // Drop subsets
    rels = rels.filter((r, i) => !rels.some((o, j) => j !== i && r.attrs.length <= o.attrs.length && isSubset(r.attrs, o.attrs) && (r.attrs.length < o.attrs.length || i > j)));
    // Ensure a candidate key is contained
    if (keys.length && !rels.some(r => keys.some(k => isSubset(k, r.attrs)))) {
      rels.push({ pk: keys[0], attrs: [...keys[0]], addedKey: true });
    }
    return rels;
  }

  function preserved(tables,fds){
    return fds.filter(fd=>{
      const z=new Set(fd.lhs);
      let old;
      do{
        old=z.size;
        for(const {attrs} of tables){
          const c=closure(attrs.filter(a=>z.has(a)),fds);
          for(const a of attrs)if(c.includes(a))z.add(a);
        }
      }while(old!==z.size);
      return !fd.rhs.every(a=>z.has(a));
    });
  }
  function decomposeBCNF(universe, allFds) {
    const result=[],logs=[],queue=[universe],seen=new Set();
    while(queue.length){
      const R=queue.shift();
      if(seen.has(setKey(R)))continue;
      seen.add(setKey(R));
      const ki={keys:[]};
      let viol=null;
      for(let mask=0;mask<2**R.length;mask++){
        const lhs=R.filter((_,i)=>mask&(1<<i));
        const c=closure(lhs,allFds);
        if(R.every(a=>c.includes(a))){
          if(!ki.keys.some(k=>isSubset(k,lhs)))ki.keys.push(lhs);
        }else{
          const rhs=R.filter(a=>!lhs.includes(a)&&c.includes(a));
          if(rhs.length){viol={lhs,rhs};break;}
        }
      }
      if (!viol) {
        result.push({ attrs: R, keys: ki.keys });
      } else {
        const Y = viol.rhs.filter(a => !viol.lhs.includes(a));
        const R1 = [...new Set([...viol.lhs, ...Y])];
        const R2 = R.filter(a => !Y.includes(a));
        logs.push(`Tách R(${fmtSet(R)}) theo vi phạm ${fmtFD({ lhs: viol.lhs, rhs: Y })} ⇒ R1(${fmtSet(R1)}) & R2(${fmtSet(R2)})`);
        if (R1.length > 0 && R1.length < R.length) queue.push(R1);
        else { result.push({ attrs: R, keys: ki.keys }); continue; }
        if (R2.length > 0 && R2.length < R.length) queue.push(R2);
      }
    }
    return { tables: result, logs };
  }

  window.FDSolver = {
    parseAttrs, parseSide, parseFDs, fmtSet, fmtFD, closure,
    findCandidateKeys, minimalCover, checkNormalForms, synthesize3NF, decomposeBCNF, preserved
  };
})();
