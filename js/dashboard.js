(() => {
const { $, $$, esc, today } = window.U;
const store = window.STORE;
const { INSTRUCTORS } = window.CFG;
// Instructor dashboard: progress of every student, hardest items, CSV export.

let ROWS = [], LECS = [], sel = 'all', sortK = 'name', sortDir = 1;

async function render(main, lecs) {
  LECS = lecs;
  main.innerHTML = `<button class="back" onclick="location.hash='home'">← Course home</button>
  <div class="h2"><h2>Class progress</h2><span id="dSub">loading…</span></div>
  <div class="dtools"><select class="in" id="dLec" style="width:auto;font-family:var(--sans)"><option value="all">All topics</option>${LECS.map(L => `<option value="${L.id}">${esc(L.title)}</option>`).join('')}</select>
    <button class="btn" id="dRef">Refresh</button><button class="btn p" id="dCanvas">Download Canvas CSV</button><button class="btn" id="dFull">Download full CSV</button></div>
  <div class="kpis" id="dKpi"></div>
  <div class="scroll"><table class="res" id="dTab"></table></div>
  <div class="h2" style="margin-top:30px"><h2>Activity 1 code lookup</h2><span>the completion code a name produces; use it when a student's code is not accepted</span></div>
  <div class="lookup"><input class="in" id="dName" placeholder="Student name, as typed in NameInfoTest"><span class="mono" id="dCode">–</span></div>
  <div class="h2" style="margin-top:30px"><h2>Where the class struggles</h2><span>items sorted by how few students got them right on the first attempt</span></div>
  <div class="qbars" id="dQ"></div>`;
  $('#dLec').value = sel;
  $('#dLec').onchange = () => { sel = $('#dLec').value; draw(); };
  $('#dRef').onclick = load;
  $('#dName').oninput = e => { const v = e.target.value.trim(); $('#dCode').textContent = v && window.A1CODE ? window.A1CODE(v) : '–'; };
  $('#dCanvas').onclick = canvasCsv; $('#dFull').onclick = fullCsv;
  await load();
}
async function load() {
  $('#dSub').textContent = 'loading…';
  try { ROWS = await store.allStudents(); }
  catch (e) { $('#dSub').textContent = 'Could not load. Is your email listed as instructor in firestore.rules?'; return; }
  const staff = INSTRUCTORS.map(x => x.toLowerCase());
  if (!store.DEMO) ROWS = ROWS.filter(r => !staff.includes(String(r.email).toLowerCase()));
  ROWS.forEach(r => { r.name = r.name || r.email; r.lec = r.lec || {}; });
  $('#dSub').textContent = ROWS.length + ' student' + (ROWS.length === 1 ? '' : 's') + ' signed in so far';
  draw();
}
const items = L => L.sections.flatMap(s => s.items);
const st = (r, L, id) => ((r.lec[L.id] || {}).items || {})[id] || {};
function lecStats(r, L) {
  const its = items(L); let done = 0, first = 0, shown = 0;
  its.forEach(i => { const s = st(r, L, i.id); if (s.done) done++; if (s.first) first++; if (s.shown) shown++; });
  return { n: its.length, done, first, shown, pct: Math.round(100 * done / its.length), at: (r.lec[L.id] || {}).at || 0 };
}
const when = t => t ? new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + new Date(t).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '—';
const bar = p => `<span class="cellbar"><i style="width:${p}%"></i></span>${p}%`;

function draw() {
  const Ls = sel === 'all' ? LECS : LECS.filter(L => L.id === sel);
  // KPIs
  const pcts = ROWS.map(r => { const t = Ls.reduce((a, L) => a + items(L).length, 0), d = Ls.reduce((a, L) => a + lecStats(r, L).done, 0); return t ? 100 * d / t : 0; });
  const avg = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0;
  $('#dKpi').innerHTML = `<div><b>${ROWS.length}</b><span>students</span></div><div><b>${avg}%</b><span>average completion</span></div><div><b>${pcts.filter(p => p >= 100).length}</b><span>finished everything</span></div><div><b>${pcts.filter(p => p === 0).length}</b><span>not started</span></div>`;
  // table
  let cols;
  if (sel === 'all') cols = LECS.map(L => ({ k: L.id, t: L.title, v: r => lecStats(r, L).pct, f: v => bar(v) }));
  else { const L = Ls[0]; cols = L.sections.map((s, si) => ({ k: s.id, t: 'S' + (si + 1), v: r => s.items.filter(i => st(r, L, i.id).done).length, f: v => v + '/' + s.items.length }))
    .concat([{ k: 'pct', t: 'Done', v: r => lecStats(r, L).pct, f: bar }, { k: 'first', t: 'First try', v: r => lecStats(r, L).first, f: v => String(v) }, { k: 'shown', t: 'Shown', v: r => lecStats(r, L).shown, f: v => String(v) }, { k: 'at', t: 'Last active', v: r => lecStats(r, L).at, f: when }]); }
  const base = [{ k: 'name', t: 'Student', v: r => r.name.toLowerCase(), f: (v, r) => esc(r.name) }, { k: 'sid', t: 'ID', v: r => r.sid || '', f: (v, r) => esc(r.sid || '') }, { k: 'email', t: 'Email', v: r => r.email, f: (v, r) => esc(r.email) }];
  const all = base.concat(cols);
  const sc = all.find(c => c.k === sortK) || all[0];
  const rows = ROWS.slice().sort((a, b) => { const x = sc.v(a), y = sc.v(b); return (x > y ? 1 : x < y ? -1 : 0) * sortDir; });
  $('#dTab').innerHTML = '<thead><tr>' + all.map(c => `<th data-k="${c.k}">${esc(c.t)}${c.k === sortK ? (sortDir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('') + '</tr></thead><tbody>' +
    (rows.length ? rows.map(r => '<tr>' + all.map((c, i) => `<td class="${i > 2 ? 'n' : ''}">${c.f(c.v(r), r)}</td>`).join('') + '</tr>').join('') : `<tr><td colspan="${all.length}" class="muted">No students yet. They appear here after they sign in.</td></tr>`) + '</tbody>';
  $$('#dTab th').forEach(th => th.onclick = () => { if (sortK === th.dataset.k) sortDir *= -1; else { sortK = th.dataset.k; sortDir = th.dataset.k === 'name' ? 1 : -1; } draw(); });
  // hardest items
  const q = [];
  Ls.forEach(L => L.sections.forEach(s => s.items.forEach(i => {
    const tried = ROWS.filter(r => st(r, L, i.id).done); if (!tried.length) return;
    const f = tried.filter(r => st(r, L, i.id).first).length, sh = tried.filter(r => st(r, L, i.id).shown).length;
    q.push({ num: (LECS.length > 1 && sel === 'all' ? (L.short || L.title) + ' · ' : '') + i.num, q: i.q, rate: f / tried.length, n: tried.length, sh });
  })));
  q.sort((a, b) => a.rate - b.rate);
  $('#dQ').innerHTML = q.length ? q.slice(0, 15).map(x => `<div class="qb"><span class="mono">${esc(x.num)}</span><span>${esc(x.q)}</span><span><span class="bar" style="display:inline-block;width:100%"><i style="width:${Math.round(x.rate * 100)}%;background:${x.rate < .5 ? 'var(--red)' : 'var(--acc)'}"></i></span></span><span class="mono" title="${x.n} completed, ${x.sh} needed the answer shown">${Math.round(x.rate * 100)}% · ${x.sh} shown</span></div>`).join('')
    : '<p class="muted">Nothing to show until students complete some exercises.</p>';
}

// ---- CSV ----
const cell = v => { v = String(v ?? ''); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
function download(name, rows) {
  const blob = new Blob(['﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
// One row per student, one column per topic (percent completed).
// Columns named like Canvas's own export so it can be imported into the gradebook.
function canvasCsv() {
  const head = ['Student', 'SIS User ID', 'SIS Login ID'].concat(LECS.map(L => L.title));
  const body = ROWS.slice().sort((a, b) => a.name.localeCompare(b.name)).map(r => [r.name, r.sid || '', r.email].concat(LECS.map(L => lecStats(r, L).pct)));
  download('cpen330-practice-canvas-' + today() + '.csv', [head].concat(body));
}
// Everything: one column per exercise (first / help / shown / blank).
function fullCsv() {
  const Ls = sel === 'all' ? LECS : LECS.filter(L => L.id === sel);
  const its = Ls.flatMap(L => items(L).map(i => [L, i]));
  const head = ['Student', 'Student ID', 'Email'].concat(Ls.flatMap(L => [L.title + ' done', L.title + ' first try', L.title + ' last active'])).concat(its.map(([L, i]) => (L.short || L.title) + ' ' + i.num));
  const body = ROWS.map(r => [r.name, r.sid || '', r.email].concat(Ls.flatMap(L => { const s = lecStats(r, L); return [s.done + '/' + s.n, s.first, s.at ? new Date(s.at).toISOString().slice(0, 16).replace('T', ' ') : '']; }))
    .concat(its.map(([L, i]) => { const s = st(r, L, i.id); return !s.done ? '' : s.shown ? 'shown' : s.first ? 'first' : 'help'; })));
  download('cpen330-practice-detail-' + today() + '.csv', [head].concat(body));
}

window.DASH = { render };
})();
