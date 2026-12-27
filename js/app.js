(() => {
const { $, $$, esc, hl } = window.U;
const store = window.STORE;
const { COURSE, ALLOWED_DOMAIN, UNITS } = window.CFG;
const hero = $('#hero'), main = $('#main');
let TOPICS = [], user = null;

// Topics come from the <script src="js/topics/..."> tags in index.html.
function loadTopics() {
  TOPICS = (window.CPEN_TOPICS || []).slice();
  TOPICS.forEach(T => T.sections.forEach((s, si) => s.items.forEach((it, ii) => { it.num = (si + 1) + '.' + (ii + 1); it.lv = it.lv || 'f'; })));
}
const items = T => T.sections.flatMap(s => s.items);
function stats(T) {
  const P = store.lecture(T.id), its = items(T);
  const done = its.filter(i => (P.items[i.id] || {}).done).length, first = its.filter(i => (P.items[i.id] || {}).first).length;
  return { n: its.length, done, first, pct: its.length ? Math.round(100 * done / its.length) : 0 };
}
const meta = () => `${esc(COURSE.instructor)} · ${esc(COURSE.university)} · ${esc(COURSE.term)}`;
function ring(p, size) { return `<div class="ring" style="--p:${p};--s:${size || 84}px"><span>${p}%</span></div>`; }

// ---------------- sign-in screens ----------------
function authHero(title, text) {
  hero.innerHTML = `<section class="band"><div class="wrap hb1"><div><div class="kick">${meta()}</div><h1>${title}</h1><p class="lead">${text}</p></div>
    <div class="mark-art" aria-hidden="true">${chainArt()}</div></div></section>`;
}
function chainArt() {
  const n = (x, t) => `<g transform="translate(${x},40)"><rect width="74" height="44" rx="6" class="na"/><rect x="74" width="26" height="44" rx="6" class="nb"/><circle cx="87" cy="22" r="4" class="nd"/><text x="37" y="28" text-anchor="middle">${t}</text></g>`;
  const a = x => `<path d="M${x} 62 h22" class="nl"/><path d="M${x + 16} 56 l7 6 l-7 6" class="nl"/>`;
  return `<svg viewBox="0 0 470 130">${n(0, 'learn')}${a(100)}${n(124, 'try')}${a(224)}${n(248, 'fix')}${a(348)}<text x="374" y="68" class="nn">null</text></svg>`;
}
function renderLogin(msg) {
  authHero(`${esc(COURSE.name)} <span>practice</span>`, 'Visualizers and exercises for every topic of the course. Sign in with your HBKU email to keep your progress on any device.');
  if (store.LOGIN === 'link') {
    main.innerHTML = `<div class="wrap"><div class="panel"><h3>Sign in</h3><p>Enter your HBKU email. You'll get a sign-in link; no password needed.</p>
      <form id="fLogin"><label class="lbl">HBKU email<input class="in wide" id="eMail" type="email" autocomplete="email" placeholder="name@${esc(ALLOWED_DOMAIN)}" required></label>
      <button class="btn p" id="bSend">Send sign-in link</button></form><div class="msg" id="lMsg"></div></div></div>`;
    if (msg) $('#lMsg').textContent = msg;
    $('#fLogin').onsubmit = async e => {
      e.preventDefault(); const m = $('#lMsg'), b = $('#bSend'); m.className = 'msg'; b.disabled = true; m.textContent = 'Sending…';
      try { await store.sendLink($('#eMail').value); m.className = 'msg ok'; m.textContent = 'Done. Open the link in the email (check Junk too). You can close this tab.'; }
      catch (err) { m.className = 'msg err'; m.textContent = err.message.replace('Firebase: ', ''); b.disabled = false; }
    };
    return;
  }
  let mode = 'in';
  const draw = () => {
    main.innerHTML = `<div class="wrap"><div class="panel"><div class="seg2"><button class="${mode === 'in' ? 'on' : ''}" data-m="in">Sign in</button><button class="${mode === 'up' ? 'on' : ''}" data-m="up">Create account</button></div>
      <p>${mode === 'up' ? 'First time here? Use your HBKU email and choose a password. You will get an email to confirm the address.' : 'Use the HBKU email and password you registered with.'}</p>
      <form id="fLogin"><label class="lbl">HBKU email<input class="in wide" id="eMail" type="email" autocomplete="email" placeholder="name@${esc(ALLOWED_DOMAIN)}" required></label>
      <label class="lbl">Password${mode === 'up' ? ' <span class="muted">(at least 8 characters)</span>' : ''}<input class="in wide" id="ePw" type="password" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" required></label>
      <div class="row"><button class="btn p" id="bGo">${mode === 'up' ? 'Create account' : 'Sign in'}</button>${mode === 'in' ? '<button type="button" class="btn ghost" id="bForgot">Forgot password?</button>' : ''}</div></form><div class="msg" id="lMsg"></div></div></div>`;
    if (msg) { $('#lMsg').textContent = msg; msg = ''; }
    $$('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
    $('#fLogin').onsubmit = async e => {
      e.preventDefault(); const m = $('#lMsg'), b = $('#bGo'); m.className = 'msg'; m.textContent = mode === 'up' ? 'Creating your account…' : 'Signing in…'; b.disabled = true;
      try { if (mode === 'up') await store.signUp($('#eMail').value, $('#ePw').value); else await store.signIn($('#eMail').value, $('#ePw').value); }
      catch (err) { m.className = 'msg err'; m.textContent = err.message; b.disabled = false; }
    };
    if ($('#bForgot')) $('#bForgot').onclick = async () => {
      const m = $('#lMsg'), em = $('#eMail').value; m.className = 'msg';
      if (!em) { m.className = 'msg err'; m.textContent = 'Type your email first, then press Forgot password.'; return; }
      try { await store.resetPassword(em); m.className = 'msg ok'; m.textContent = 'If that account exists, a reset link is on its way. Check Junk too.'; }
      catch (err) { m.className = 'msg err'; m.textContent = err.message; }
    };
  };
  draw();
}
function askEmail() {
  return new Promise(res => {
    authHero('Almost <span>there</span>', 'You opened the sign-in link on a different device or browser.');
    main.innerHTML = `<div class="wrap"><div class="panel"><h3>Confirm your email</h3><p>Type the HBKU email you asked the link for.</p><form id="fC"><label class="lbl">HBKU email<input class="in wide" id="cMail" type="email" required></label><button class="btn p">Sign in</button></form></div></div>`;
    $('#fC').onsubmit = e => { e.preventDefault(); res($('#cMail').value); };
  });
}
function renderVerify(email) {
  authHero('Check your <span>inbox</span>', 'One last step before you start.');
  main.innerHTML = `<div class="wrap"><div class="panel"><h3>Confirm your email</h3><p>We sent a link to <b>${esc(email)}</b>. Open it (check Junk too), then come back and press the button.</p>
    <div class="row"><button class="btn p" id="bDone">I've confirmed it</button><button class="btn ghost" id="bRe">Send it again</button><button class="btn ghost" id="bOut2">Use another account</button></div><div class="msg" id="vMsg"></div></div></div>`;
  $('#bDone').onclick = async () => { const m = $('#vMsg'); m.className = 'msg'; m.textContent = 'Checking…'; if (!(await store.recheckVerified())) { m.className = 'msg err'; m.textContent = 'Not confirmed yet. Open the link in the email first.'; } };
  $('#bRe').onclick = async () => { const m = $('#vMsg'); try { await store.resendVerification(); m.className = 'msg ok'; m.textContent = 'Sent again.'; } catch (err) { m.className = 'msg err'; m.textContent = err.message; } };
  $('#bOut2').onclick = () => store.signOut();
}
function renderProfile() {
  authHero('Welcome to <span>' + esc(COURSE.code) + '</span>', 'One quick step so your instructor can match your work to the class list.');
  const p = store.profile();
  main.innerHTML = `<div class="wrap"><div class="panel"><h3>Your details</h3><p>Only your instructor sees these.</p>
    <form id="fP"><label class="lbl">First and last name, as on Canvas<input class="in wide" id="pName" required value="${esc(p.name)}"></label>
    <label class="lbl">Student ID<input class="in" id="pSid" required value="${esc(p.sid)}"></label>
    <button class="btn p">Continue</button></form></div></div>`;
  $('#fP').onsubmit = e => { e.preventDefault(); store.setProfile($('#pName').value.trim(), $('#pSid').value.trim()); route(); };
}

// ---------------- home: the learning path ----------------
const DEMO = [{ c: ['Node<E> newest = new Node<>(e);', 'newest.setNext(head);', 'head = newest;', 'size++;'], st: [[0, { newest: 'S' }, 'a new node, not in the list yet'], [1, { 'newest.next': 'T' }, 'link it to the old first node first'], [2, { head: 'S' }, 'then move head: TAR becomes STAR'], [3, { size: 4 }, 'two references changed: O(1)']] },
  { c: ['Node<E> curr = head;', 'while (curr != null) {', '  curr = curr.getNext();', '}'], st: [[0, { curr: 'C' }, 'start at the head'], [1, { hops: 0 }, 'curr is not null'], [2, { curr: 'A', hops: 1 }, 'one hop'], [2, { curr: 'T', hops: 2 }, 'another hop'], [2, { curr: 'null', hops: 3 }, 'walked off the end'], [1, {}, 'curr == null: stop. Θ(n)']] }];
let demoTimer = null;
function demo(el) {
  clearTimeout(demoTimer); let dI = 0, dK = 0, dV = {};
  el.innerHTML = '<div class="dots"><i></i><i></i><i></i></div><div class="cl"></div><div class="boxes"></div><div class="memnote"></div>';
  const step = () => {
    if (!document.body.contains(el)) return; const D = DEMO[dI];
    if (dK === 0) { dV = {}; el.querySelector('.cl').innerHTML = D.c.map(l => '<span class="ln">' + hl(l) + '</span>').join(''); el.querySelector('.boxes').innerHTML = ''; }
    const [ln, ch, nt] = D.st[dK]; el.querySelectorAll('.ln').forEach((e, i) => e.classList.toggle('on', i === ln));
    for (const k in ch) {
      if (!(k in dV)) el.querySelector('.boxes').insertAdjacentHTML('beforeend', `<div class="vb"><div class="n">${esc(k)}</div><div class="v"></div></div>`);
      dV[k] = ch[k]; const box = [...el.querySelectorAll('.vb')].find(b => b.firstChild.textContent === k).lastChild;
      box.textContent = ch[k]; box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit');
    }
    el.querySelector('.memnote').textContent = '→ ' + nt; dK++;
    if (dK >= D.st.length) { dK = 0; dI = (dI + 1) % DEMO.length; demoTimer = setTimeout(step, 3000); } else demoTimer = setTimeout(step, 1500);
  }; step();
}
const UNIT_COLORS = ['#1E40AF', '#6D4FC2', '#0F7C72', '#2F6FB0', '#8A3D6B'];
function buildUnits() {
  const byTitle = {}; TOPICS.forEach(T => byTitle[T.title.toLowerCase()] = T);
  const used = new Set();
  const units = (UNITS || []).map(u => ({ name: u.name, blurb: u.blurb || '', stops: u.topics.map(t => { const T = byTitle[t.toLowerCase()]; if (T) { used.add(T.id); return { T }; } return { soon: t }; }) }));
  const rest = TOPICS.filter(T => !used.has(T.id));
  if (rest.length) units.push({ name: 'More topics', blurb: '', stops: rest.map(T => ({ T })) });
  return units;
}
const LOCK = '<svg class="lock" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="2"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>';
function renderHome() {
  const S = TOPICS.map(stats), tot = S.reduce((a, s) => a + s.n, 0), done = S.reduce((a, s) => a + s.done, 0), first = S.reduce((a, s) => a + s.first, 0);
  const pct = tot ? Math.round(100 * done / tot) : 0, name = (store.profile().name || '').split(' ')[0];
  const next = TOPICS.find((T, i) => S[i].done < S[i].n);
  hero.innerHTML = `<section class="band"><div class="wrap hb1"><div>
    <div class="kick">${meta()}</div>
    <h1>${name ? 'Welcome back, <span>' + esc(name) + '</span>' : esc(COURSE.name) + ' <span>practice</span>'}</h1>
    <p class="lead">Watch each data structure work, then predict, trace, break and fix the code. Progress saves as you go.</p>
    <div class="stats">${ring(pct)}<div class="stat"><b>${done}<small>/${tot}</small></b><span>exercises done</span></div><div class="stat"><b>${first}</b><span>right first time</span></div></div>
    ${next ? `<a class="btn cta" href="#${next.id}/${firstTab(next)}">${done ? 'Continue' : 'Start'} with ${esc(next.title)} →</a>` : ''}</div>
    <div class="mem" aria-hidden="true"></div></div></section>`;
  demo($('.mem', hero));
  const units = buildUnits();
  const curId = (units.flatMap(u => u.stops).find(st => st.T && stats(st.T).done < stats(st.T).n) || {}).T;
  main.innerHTML = (store.DEMO ? '<div class="wrap"><div class="note-demo"><b>Demo mode.</b> Firebase is not set up yet, so there is no sign-in and progress stays in this browser. See README.md.</div></div>' : '') +
    `<div class="wrap"><div class="sh"><h2>Your learning path</h2><p>Each topic has two parts: visualize it, then practise it. Locked topics open as the course reaches them.</p></div>` +
    units.map((u, ui) => {
      const col = UNIT_COLORS[ui % UNIT_COLORS.length];
      const built = u.stops.filter(st => st.T), doneT = built.filter(st => { const s = stats(st.T); return s.n && s.done === s.n; }).length;
      const exT = built.reduce((a, st) => a + stats(st.T).n, 0), exD = built.reduce((a, st) => a + stats(st.T).done, 0);
      const upct = exT ? Math.round(100 * exD / exT) : 0;
      return `<section class="unit" style="--u:${col}"><div class="uhd"><span class="ubadge">${String(ui + 1).padStart(2, '0')}</span>
        <div class="ut"><h3>${esc(u.name)}</h3>${u.blurb ? `<p>${esc(u.blurb)}</p>` : ''}</div>
        <div class="uprog"><span>${built.length ? doneT + ' of ' + u.stops.length + (u.stops.length === 1 ? ' topic complete' : ' topics complete') : 'Opens later in the course'}</span><span class="pb"><i style="width:${upct}%"></i></span></div></div>
        <ol class="chain">${u.stops.map((st, si) => {
          const last = si === u.stops.length - 1, num = (ui + 1) + '.' + (si + 1);
          const tail = last ? '<span class="nul" aria-hidden="true">null</span>' : '<span class="arr" aria-hidden="true"></span>';
          if (st.soon) return `<li class="stop soon"><div class="tnode"><span class="nv"><span class="sn">${num}</span><b>${esc(st.soon)}</b><span class="sm">${LOCK} Opens later</span></span><span class="np"><i></i></span></div>${tail}</li>`;
          const s = stats(st.T), state = s.n && s.done === s.n ? 'done' : st.T === curId ? 'cur' : s.done ? 'started' : 'open';
          const href = '#' + st.T.id + '/' + firstTab(st.T);
          return `<li class="stop ${state}">${state === 'cur' ? '<span class="here">You are here</span>' : ''}<a class="tnode" href="${href}"><span class="nv"><span class="sn">${st.T.kicker ? esc(st.T.kicker) : num}</span><b>${esc(st.T.nodeTitle || st.T.title)}</b>
            <span class="sm">${state === 'done' ? '✓ Complete' : s.done ? s.done + ' of ' + s.n + ' done' : s.n + ' exercises'}</span><span class="pb"><i style="width:${s.pct}%"></i></span></span><span class="np"><i></i></span></a>${tail}</li>`;
        }).join('')}</ol></section>`;
    }).join('') + '</div>';
}

// ---------------- topic page ----------------
let obs = null;
// The tab a topic opens on: Visualize or Instructions until the topic is done, then Practice.
function firstTab(T) {
  const done = stats(T).done === stats(T).n;
  if (T.visualizer && !done) return 'visualize';
  if (T.guide && !done) return 'guide';
  return 'practice';
}
function renderTopic(T, tab) {
  let active = null;
  const P = store.lecture(T.id), R = id => P.items[id] || {};
  if (tab === 'visualize' && !T.visualizer) tab = null;
  if (tab === 'guide' && !T.guide) tab = null;
  tab = tab || (T.visualizer ? 'visualize' : T.guide ? 'guide' : 'practice');
  const pLabel = T.checkLabel || 'Practice';
  const head = () => { const s = stats(T); return `<div class="tp-prog"><span class="pb big"><i style="width:${s.pct}%"></i></span><span><b>${s.done}</b> of ${s.n} done · ${s.first} right first time</span></div>`; };
  const tabCount = () => { const s = stats(T); return s.done + '/' + s.n; };
  hero.innerHTML = `<section class="band slim tabbed"><div class="wrap"><a class="crumb" href="#home">← Learning path</a>
    <h1>${esc(T.title)}</h1><p class="lead">${esc(T.sub)}.</p><div id="tpHead">${head()}</div>
    <nav class="tabs" role="tablist">${T.guide ? `<a role="tab" href="#${T.id}/guide" class="${tab === 'guide' ? 'on' : ''}" aria-selected="${tab === 'guide'}">Instructions</a>` : ''}${T.visualizer ? `<a role="tab" href="#${T.id}/visualize" class="${tab === 'visualize' ? 'on' : ''}" aria-selected="${tab === 'visualize'}">Visualize</a>` : ''}<a role="tab" href="#${T.id}/practice" class="${tab === 'practice' ? 'on' : ''}" aria-selected="${tab === 'practice'}">${pLabel} <span class="tc" id="tabCount">${tabCount()}</span></a></nav></div></section>`;
  if (obs) { obs.disconnect(); obs = null; }

  if (tab === 'guide') {
    main.innerHTML = `<div class="wrap">${T.guide}<div class="endnote">Finished the steps? <a href="#${T.id}/practice">Go to the ${esc(pLabel)} tab →</a></div></div>`;
    scrollTo({ top: 0 });
    return;
  }

  if (tab === 'visualize') {
    const tries = T.explore || [];
    main.innerHTML = `<div class="wrap"><div class="vzwrap" id="vzFree"></div>
      ${tries.length ? `<div class="sh" style="margin-top:28px"><h2>Things to try</h2><p>Run each one, then step through it with Next. Notice which references change and how many hops it takes.</p></div>
      <ol class="tries">${tries.map((t, i) => `<li><span class="tn">${i + 1}</span><span>${t}</span></li>`).join('')}</ol>` : ''}
      <div class="endnote">Ready to test yourself? <a href="#${T.id}/practice">Go to Practice →</a></div></div>`;
    window.VIZ.mountViz($('#vzFree'), {});
    scrollTo({ top: 0 });
    return;
  }

  const secDone = s => s.items.filter(i => R(i.id).done).length;
  const idx = () => T.sections.map((s, si) => { const d = secDone(s), n = s.items.length; return `<a href="#" data-go="${s.id}" class="ix ${d === n ? 'full' : ''}"><span class="ixn">${si + 1}</span><span>${esc(s.nm)}</span><span class="ixc">${d === n ? '✓' : d + '/' + n}</span></a>`; }).join('');
  main.innerHTML = `<div class="wrap tp"><aside class="side"><div class="sidebox"><div class="sidet">Sections</div><nav id="tpIdx">${idx()}</nav>
      <button class="btn p sm wide" id="bResume">Resume where you left off</button></div></aside><div class="content">
    <div class="howto"><b>Unlimited tries.</b> Answer, check, and try again as often as you like. Hints are there when you're stuck, and the answer appears after two tries if you want it.</div>
    ${T.sections.map((s, si) => `<section class="sec" id="sec-${s.id}"><div class="sech"><span class="secn">${si + 1}</span><div><h2>${esc(s.nm)}</h2>${s.intro ? `<p>${esc(s.intro)}</p>` : ''}${s.src ? `<p class="src">${esc(s.src)}</p>` : ''}</div></div>
      <div class="exs">${s.items.map(it => `<article id="ex-${it.id}"></article>`).join('')}</div></section>`).join('')}
    <div class="endnote">That's all of ${esc(T.title)}. <a href="#home">Back to the learning path →</a></div></div></div>`;
  const changed = () => { $('#tpHead').innerHTML = head(); $('#tabCount').textContent = tabCount(); $('#tpIdx').innerHTML = idx(); bindIdx(); };
  T.sections.forEach(s => s.items.forEach(it => window.EX.mountExercise($('#ex-' + it.id), it, { P, save: () => store.touch(T.id), changed })));
  const go = id => { const e = $('#sec-' + id); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  function markActive() { $$('#tpIdx [data-go]').forEach(a => a.classList.toggle('act', a.dataset.go === active)); }
  function bindIdx() { $$('#tpIdx [data-go]').forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.go); }); markActive(); }
  bindIdx();
  $('#bResume').onclick = () => { const it = items(T).find(i => !R(i.id).done); const e = it ? $('#ex-' + it.id) : $('.endnote'); e.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  obs = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) active = e.target.id.replace('sec-', ''); }); markActive(); }, { rootMargin: '-30% 0px -60% 0px' });
  $$('.sec').forEach(x => obs.observe(x));
  scrollTo({ top: 0 });
}

// ---------------- routing ----------------
function route() {
  if (!user) return;
  if (!store.DEMO && !store.profile().name) { renderProfile(); return; }
  const id = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (id === 'dashboard' && user.instructor) { hero.innerHTML = ''; main.innerHTML = '<div class="wrap" id="dash"></div>'; window.DASH.render($('#dash'), TOPICS); return; }
  const [tid, tab] = id.split('/');
  const T = TOPICS.find(x => x.id === tid);
  if (T) renderTopic(T, tab); else renderHome();
}
addEventListener('hashchange', route);

// ---------------- start ----------------
(async () => {
  loadTopics();
  $('#foot').innerHTML = `${esc(COURSE.code)} ${esc(COURSE.name)} · ${meta()}`;
  store.onStatus(s => { const e = $('#save'); e.textContent = s === 'saved' ? 'Saved' : 'Not saved, retrying…'; e.classList.toggle('err', s !== 'saved'); if (s !== 'saved') setTimeout(store.flush, 5000); });
  try { await store.finishLinkIfPresent(askEmail); }
  catch (e) { renderLogin('That sign-in link did not work (it may have expired or been used). Ask for a new one.'); }
  await store.start(u => {
    if (u && u.unverified) { user = null; $('#bOut').hidden = false; $('#bDash').hidden = true; $('#who').textContent = u.email; renderVerify(u.email); return; }
    user = u;
    $('#bOut').hidden = !u || u.demo; $('#bDash').hidden = !(u && u.instructor);
    $('#who').textContent = u ? (u.demo ? 'Demo mode' : (store.profile().name || u.email)) : '';
    if (!u) { if (!main.querySelector('#lMsg')) renderLogin(); return; }
    route();
  });
  $('#bOut').onclick = () => store.signOut();
  $('#bDash').onclick = () => location.hash = 'dashboard';
})();
})();
