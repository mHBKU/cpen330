(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const JK = new Set('public private protected class static void int double float long short byte char boolean new return if else while do for true false null this extends implements interface abstract import super throw'.split(' '));
const TY = new Set(['String', 'Scanner', 'System', 'Contact', 'Vehicle', 'Car', 'Truck', 'Searchable', 'Animal', 'Dog', 'Student', 'Shape', 'Square', 'Math',
  'Node', 'E', 'SinglyLinkedList', 'Integer', 'IndexOutOfBoundsException', 'Course', 'Tile', 'Object']);
function hl(line) {
  const re = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?[LFDf]?\b)|([A-Za-z_]\w*)|([\s\S])/g;
  let o = '', m;
  while ((m = re.exec(line))) {
    if (m[1]) o += '<span class="cm">' + esc(m[1]) + '</span>';
    else if (m[2]) o += '<span class="st">' + esc(m[2]) + '</span>';
    else if (m[3]) o += '<span class="nu">' + m[3] + '</span>';
    else if (m[4]) { const w = m[4]; o += JK.has(w) ? '<span class="kw">' + w + '</span>' : TY.has(w) ? '<span class="ty">' + w + '</span>' : w; }
    else o += esc(m[5]);
  }
  return o;
}
const code = t => '<pre class="code">' + t.split('\n').map(hl).join('\n') + '</pre>';
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

window.U = { $, $$, esc, hl, code, today };
})();
