// One exercise card, answered in place on the topic page.
// Kinds: mcq, input, fill, bug, parsons, trace, match, viz.
(() => {
const { esc, hl, code } = window.U;
const KIND = { fill: 'Complete the code', mcq: 'Choose', input: 'Predict', bug: 'Find the bug', parsons: 'Order the lines', trace: 'Trace table', match: 'Classify', viz: 'Visualizer challenge' };
const LVN = { f: 'Foundational', i: 'Intermediate', a: 'Advanced' };
const L = 'ABCD';
const norm = s => s.trim().replace(/\s+/g, ' ');
const loose = s => s.trim().toLowerCase().replace(/["']/g, '').replace(/\s+/g, '');
const CHECK_SVG = '<svg class="ck" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7 12.5 L10.5 16 L17 8.5"/></svg>';

// ctx: {P (progress object for the topic), save(), changed()}
function mountExercise(el, it, ctx) {
  const q = s => el.querySelector(s), qa = s => [...el.querySelectorAll(s)];
  const rec = () => ctx.P.items[it.id] || {};
  let cur;

  function status() {
    const r = rec();
    if (!r.done) return '<span class="stt">Not done</span>';
    if (r.shown) return '<span class="stt sh">Answer shown</span>';
    if (r.first) return '<span class="stt ok">✓ First try</span>';
    return '<span class="stt help">✓ Done</span>';
  }
  function render() {
    cur = { tries: 0, hints: 0, solved: false, revealed: false };
    const r = rec();
    el.className = 'exc' + (r.done ? ' done' : '');
    el.innerHTML = `<header><span class="exn">${esc(it.num)}</span><span class="tag">${KIND[it.k]}</span><span class="lv ${it.lv}">${LVN[it.lv]}</span>${status()}</header>
      <p class="q">${esc(it.q)}</p>${it.c && it.k !== 'bug' ? code(it.c) : ''}${it.pre ? code(it.pre) : ''}
      <div class="work"></div>
      <div class="ctl"><button class="btn p" data-a="check">Check</button><button class="btn ghost" data-a="hint">Hint</button><button class="btn ghost" data-a="show" hidden>Show answer</button><button class="btn ghost" data-a="again" hidden>Practise again</button></div>
      <div class="co"><div class="lab"></div><div class="tx"></div></div><div class="watch"></div>`;
    BUILD[it.k]();
    q('[data-a=check]').onclick = () => CHECK[it.k]();
    q('[data-a=hint]').onclick = hint;
    q('[data-a=show]').onclick = reveal;
    q('[data-a=again]').onclick = render;
    if (['mcq', 'bug', 'viz'].includes(it.k)) q('[data-a=check]').hidden = true;
    if (!it.h || !it.h.length) { q('[data-a=hint]').hidden = true; }
  }
  function fb(cls, lab, html, tick) { const f = q('.co'); f.className = 'co on ' + cls; f.querySelector('.lab').innerHTML = (tick ? CHECK_SVG : '') + esc(lab); f.querySelector('.tx').innerHTML = html; }
  function hint() {
    if (cur.hints < it.h.length) { fb('hint', 'Hint ' + (cur.hints + 1) + ' of ' + it.h.length, it.h[cur.hints]); cur.hints++; }
    if (cur.hints >= it.h.length) { q('[data-a=hint]').hidden = true; if (!it.noReveal) q('[data-a=show]').hidden = false; }
  }
  function wrong(msg) {
    cur.tries++;
    fb('no', 'Not yet', (msg || 'Check your answer again.') + (cur.tries >= 2 ? ' <span class="muted">A hint or the answer is one click away.</span>' : ''));
    if (cur.tries >= 2 && !it.noReveal) q('[data-a=show]').hidden = false;
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  }
  function right() {
    if (cur.solved) return; cur.solved = true;
    const first = !cur.revealed && cur.tries === 0 && cur.hints === 0, prev = rec();
    if (!prev.done || (first && !prev.first) || (prev.shown && !cur.revealed))
      ctx.P.items[it.id] = { done: true, first, help: !first && !cur.revealed, shown: cur.revealed, tries: cur.tries, hints: cur.hints, at: Date.now() };
    if (cur.revealed || !first) ctx.P.streak = 0; else { ctx.P.streak = (ctx.P.streak || 0) + 1; ctx.P.best = Math.max(ctx.P.best || 0, ctx.P.streak); }
    ctx.save();
    fb(cur.revealed ? 'rev' : 'yes', cur.revealed ? 'Answer' : (first ? 'Correct' : 'Correct, after ' + (cur.hints ? 'a hint' : 'a retry')), it.e, !cur.revealed);
    ['check', 'hint', 'show'].forEach(a => q('[data-a=' + a + ']').hidden = true);
    q('[data-a=again]').hidden = false;
    el.querySelector('header').innerHTML = el.querySelector('header').innerHTML.replace(/<span class="stt[^"]*">[^<]*<\/span>/, status());
    el.classList.add('done');
    if (!cur.revealed) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    if (it.watch) watch();
    ctx.changed();
  }
  function reveal() { cur.revealed = true; SHOW[it.k](); right(); }
  function watch() {
    const lines = (it.c || it.pre).split('\n'), w = q('.watch'); w.className = 'watch on';
    w.innerHTML = '<button class="btn ghost sm" data-w>Step through the code</button><div class="wbox">' + lines.map(l => '<div class="wl">' + hl(l) + '</div>').join('') + '<div class="wn">Press the button to run it one step at a time.</div></div>';
    let k = 0; const b = w.querySelector('[data-w]');
    b.onclick = () => {
      w.querySelectorAll('.wl').forEach(x => x.classList.remove('cur'));
      if (k >= it.watch.length) { w.querySelector('.wn').textContent = 'End of program.'; b.textContent = 'Replay'; k = 0; return; }
      const [ln, nt] = it.watch[k++]; w.querySelectorAll('.wl')[ln].classList.add('cur'); w.querySelector('.wn').textContent = '→ ' + nt; b.textContent = 'Next step (' + k + '/' + it.watch.length + ')';
    };
  }

  const BUILD = {
    fill() {
      let n = 0;
      const line = l => l.split(/(\{\{\d+\}\})/).map(part => {
        const m = part.match(/^\{\{(\d+)\}\}$/);
        if (!m) return hl(part);
        const k = +m[1], w = Math.max(...it.blanks[k].map(a => a.length)) + 2; n++;
        return `<input class="blank" data-b="${k}" style="width:${w}ch" autocomplete="off" spellcheck="false" aria-label="blank ${k + 1}">`;
      }).join('');
      q('.work').innerHTML = '<pre class="code fillc">' + it.code.split('\n').map(line).join('\n') + '</pre>';
      qa('.blank').forEach(x => x.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!cur.solved) CHECK.fill(); } }));
    },
    mcq() {
      q('.work').innerHTML = '<div class="opts">' + it.o.map((o, i) => `<button class="opt ${it.mono ? 'mono' : ''}" data-i="${i}"><span class="L">${L[i]}</span><span>${esc(o[0])}</span></button>`).join('') + '</div>';
      qa('.opt').forEach(b => b.onclick = () => { if (cur.solved) return; const i = +b.dataset.i; if (i === it.a) { b.classList.add('right'); right(); } else { b.classList.add('wrong'); wrong(it.o[i][1]); } });
    },
    input() {
      q('.work').innerHTML = '<div class="fields">' + it.f.map((f, i) => `<label class="field"><span>${esc(f[0])}</span><input class="in" data-f="${i}" autocomplete="off" spellcheck="false"></label>`).join('') + '</div>';
      qa('[data-f]').forEach(x => x.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); if (!cur.solved) CHECK.input(); } }));
    },
    bug() {
      q('.work').innerHTML = '<div class="lines">' + it.c.split('\n').map((l, i) => `<button data-i="${i}"><span class="no">${i + 1}</span><span>${hl(l) || ' '}</span></button>`).join('') + '</div>';
      qa('.lines button').forEach(b => b.onclick = () => { if (cur.solved) return; const i = +b.dataset.i; if (i === it.a) { b.classList.add('right'); right(); } else { b.classList.add('wrong'); wrong((it.w && it.w[i]) || 'That line is correct.'); } });
    },
    parsons() {
      const o = it.ln.map((_, i) => i); let sh; do { sh = o.slice().sort(() => Math.random() - .5); } while (sh.every((v, i) => v === i) && o.length > 1);
      cur.pool = sh; cur.built = [];
      q('.work').innerHTML = '<div class="pz"><div><h4>Available lines</h4><div class="pool"></div></div><div><h4>Your program</h4><div class="built"></div></div></div>';
      cur.draw = () => {
        q('.pool').innerHTML = cur.pool.map(i => `<button data-i="${i}">${hl(it.ln[i])}</button>`).join('') || '<span class="empty">All lines placed.</span>';
        q('.built').innerHTML = cur.built.map(i => `<button data-i="${i}">${hl(it.ln[i])}</button>`).join('') || '<span class="empty">Click lines on the left to build the program. Click a line here to send it back.</span>';
        qa('.pool button').forEach(b => b.onclick = () => { const i = +b.dataset.i; cur.pool = cur.pool.filter(x => x !== i); cur.built.push(i); cur.draw(); });
        qa('.built button').forEach(b => b.onclick = () => { if (cur.solved) return; const i = +b.dataset.i; cur.built = cur.built.filter(x => x !== i); cur.pool.push(i); cur.draw(); });
      };
      cur.draw();
    },
    trace() {
      q('.work').innerHTML = '<div class="tw"><table class="tr"><tr><th>' + (it.pre ? 'point' : 'statement') + '</th>' + it.cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr>' + it.rows.map((r, ri) => '<tr><td class="cd">' + (it.pre ? esc(r[0]) : hl(r[0])) + '</td>' + it.cols.map(c => c in r[1] ? `<td><input class="in" data-r="${ri}" data-c="${c}" autocomplete="off" aria-label="${esc(c)}, row ${ri + 1}"></td>` : '<td class="na">—</td>').join('') + '</tr>').join('') + '</table></div>';
      qa('.tr input').forEach(x => x.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!cur.solved) CHECK.trace(); } }));
    },
    match() {
      cur.sel = {};
      q('.work').innerHTML = '<div class="mt">' + it.it.map((x, i) => `<div class="mrow" data-i="${i}"><code>${esc(x[0])}</code><span class="chs">${it.ch.map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</span></div>`).join('') + '</div>';
      qa('.mrow').forEach(r => r.querySelectorAll('button').forEach(b => b.onclick = () => { if (cur.solved) return; r.querySelectorAll('button').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); cur.sel[r.dataset.i] = b.dataset.c; r.classList.remove('ok', 'no'); }));
    },
    viz() {
      cur.viz = window.VIZ.mountViz(q('.work'), {
        start: it.start, challenge: { target: it.target, allow: it.allow, max: it.max, value: it.value, index: it.index },
        onSolved: right, onFailed: wrong
      });
    }
  };
  const CHECK = {
    fill() {
      const n = s => s.trim().replace(/\s+/g, '').replace(/;$/, '');
      let ok = true, empty = false;
      qa('.blank').forEach(x => { const v = n(x.value); if (!v) empty = true; const g = it.blanks[+x.dataset.b].some(a => n(a) === v); x.classList.toggle('ok', g); x.classList.toggle('no', !g && !!v); if (!g) ok = false; });
      if (empty && !ok) { fb('hint', 'Note', 'Fill every blank. Correct ones turn green.'); return; }
      ok ? right() : wrong('The blanks marked in red are not right yet.');
    },
    input() {
      let ok = true, any = false;
      it.f.forEach((f, i) => { const x = q(`[data-f="${i}"]`), n = it.loose ? loose : norm, v = n(x.value); if (v) any = true; const g = (typeof f[1] === 'function' ? f[1]() : f[1]).some(a => n(a) === v); x.classList.toggle('ok', g); x.classList.toggle('no', !g && !!v); if (!g) ok = false; });
      if (!any) { fb('hint', 'Note', 'Enter an answer first.'); return; } ok ? right() : wrong();
    },
    parsons() {
      if (cur.built.length < it.ln.length) { fb('hint', 'Note', 'Place all ' + it.ln.length + ' lines first.'); return; }
      const bs = qa('.built button'); let ok = true;
      cur.built.forEach((v, i) => { const g = v === i || it.ln[v] === it.ln[i]; bs[i].classList.toggle('good', g); bs[i].classList.toggle('bad', !g); if (!g) ok = false; });
      ok ? right() : wrong('Lines marked in red are in the wrong position. Click one to send it back.');
    },
    trace() {
      let ok = true, empty = false;
      qa('.tr input').forEach(x => { const r = it.rows[+x.dataset.r][1][x.dataset.c], v = norm(x.value); if (!v) empty = true; const g = v === r; x.classList.toggle('ok', g); x.classList.toggle('no', !g && !!v); if (!g) ok = false; });
      if (empty && !ok) { fb('hint', 'Note', 'Fill every cell. Correct cells turn green.'); return; } ok ? right() : wrong('The cells marked in red are not correct.');
    },
    match() {
      if (Object.keys(cur.sel).length < it.it.length) { fb('hint', 'Note', 'Choose an answer for every row.'); return; } let ok = true;
      qa('.mrow').forEach(r => { const g = cur.sel[r.dataset.i] === it.it[+r.dataset.i][1]; r.classList.toggle('ok', g); r.classList.toggle('no', !g); if (!g) ok = false; });
      ok ? right() : wrong('The rows marked in red are not right.');
    }
  };
  const SHOW = {
    fill() { qa('.blank').forEach(x => { x.value = it.blanks[+x.dataset.b][0]; x.classList.add('ok'); x.classList.remove('no'); }); },
    mcq() { qa('.opt')[it.a].classList.add('right'); },
    bug() { qa('.lines button')[it.a].classList.add('right'); },
    input() { it.f.forEach((f, i) => { const x = q(`[data-f="${i}"]`); x.value = f[1][0]; x.classList.add('ok'); x.classList.remove('no'); }); },
    parsons() { cur.built = it.ln.map((_, i) => i); cur.pool = []; cur.draw(); qa('.built button').forEach(b => b.classList.add('good')); },
    trace() { qa('.tr input').forEach(x => { x.value = it.rows[+x.dataset.r][1][x.dataset.c]; x.classList.add('ok'); x.classList.remove('no'); }); },
    match() { qa('.mrow').forEach(r => { const a = it.it[+r.dataset.i][1]; cur.sel[r.dataset.i] = a; r.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.c === a)); r.classList.add('ok'); r.classList.remove('no'); }); },
    viz() { if (cur.viz) cur.viz.lock(); }
  };
  render();
}
window.EX = { mountExercise };
})();
