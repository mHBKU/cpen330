(() => {
const { esc, hl } = window.U;
// Linked-list visualizer: every operation runs one line of Java at a time.
// mountViz(container, {start, challenge, onSolved, onFailed}) → {lock()}

const CODE={
addFirst:['public void addFirst(E e) {','    Node<E> newest = new Node<>(e);','    newest.setNext(head);','    head = newest;','    if (size == 0) tail = newest;','    size++;','}'],
removeFirst:['public E removeFirst() {','    if (isEmpty()) return null;','    E answer = head.getElement();','    head = head.getNext();','    size--;','    if (size == 0) tail = null;','    return answer;','}'],
addLast:['public void addLast(E e) {','    Node<E> newest = new Node<>(e);','    if (isEmpty())','        head = newest;','    else','        tail.setNext(newest);','    tail = newest;','    size++;','}'],
removeLast:['public E removeLast() {','    if (size <= 1) return removeFirst();','    Node<E> prev = head;','    while (prev.getNext() != tail)','        prev = prev.getNext();','    E answer = tail.getElement();','    prev.setNext(null);','    tail = prev;','    size--;','    return answer;','}'],
get:['public E get(int i) {','    if (i < 0 || i >= size) throw new IndexOutOfBoundsException();','    Node<E> curr = head;','    for (int k = 0; k < i; k++)','        curr = curr.getNext();','    return curr.getElement();','}'],
add:['public void add(int i, E e) {','    if (i < 0 || i > size) throw new IndexOutOfBoundsException();','    if (i == 0) { addFirst(e); return; }','    if (i == size) { addLast(e); return; }','    Node<E> prev = head;','    for (int k = 0; k < i - 1; k++)','        prev = prev.getNext();','    Node<E> newest = new Node<>(e);','    newest.setNext(prev.getNext());','    prev.setNext(newest);','    size++;','}'],
remove:['public boolean remove(E target) {','    if (isEmpty()) return false;','    if (head.getElement().equals(target)) {','        removeFirst(); return true; }','    Node<E> prev = head, curr = head.getNext();','    while (curr != null && !curr.getElement().equals(target)) {','        prev = curr;','        curr = curr.getNext();','    }','    if (curr == null) return false;','    prev.setNext(curr.getNext());   // bypass curr','    if (curr == tail) tail = prev;','    size--;','    return true;','}'],
reverse:['public void reverse() {','    Node<E> prev = null, curr = head;','    tail = head;','    while (curr != null) {','        Node<E> next = curr.getNext();','        curr.setNext(prev);   // flip','        prev = curr;','        curr = next;','    }','    head = prev;','}']};


const codeHTML=lines=>lines.map((l,i)=>'<span class="ln" data-n="'+(i+1)+'"><i>'+(i+1)+'</i>'+(hl(l)||' ')+'</span>').join('');
const COST={addFirst:'O(1)',removeFirst:'O(1)',addLast:'O(1) with tail',removeLast:'Θ(n): walk to the node before the tail',get:'O(i) hops, O(n) worst case',add:'O(i) to find prev, O(1) to link',remove:'O(n) to find, O(1) to bypass',reverse:'Θ(n), one pass'};
const OPNAMES=[['at the head',[['addFirst','addFirst(e)'],['removeFirst','removeFirst()']]],['at the tail',[['addLast','addLast(e)'],['removeLast','removeLast()']]],['by position',[['get','get(i)'],['add','add(i, e)'],['remove','remove(e)'],['reverse','reverse()']]]];
const G=122,NW=88,NH=42,PADX=56,ROW=[88,190];

function mountViz(root,opts={}){
let M={nodes:{},head:null,tail:null,size:0,seq:0};
let F=[],V={},CK='addFirst',hops=0;
const N=id=>M.nodes[id];
function mk(v){const id='n'+(++M.seq);M.nodes[id]={id,v,next:null,c:0,r:0,gone:false};return id}
function layout(){let i=0,c=M.head,g=0;while(c&&g++<60){const n=N(c);n.c=i++;n.r=0;c=n.next}}
function vals(){const a=[];let c=M.head,g=0;while(c&&g++<60){a.push(N(c).v);c=N(c).next}return a}
function setList(arr){const s=M.seq;M={nodes:{},head:null,tail:null,size:0,seq:s};let p=null;arr.forEach(v=>{const id=mk(v);if(p)N(p).next=id;else M.head=id;p=id});M.tail=p;M.size=arr.length;layout()}
function snap(line,note,o={}){
  const ns=Object.values(M.nodes);
  F.push({code:CK,line,note,ret:o.ret,hl:o.hl||[],nw:o.nw||[],hops,
    nodes:ns.map(n=>({id:n.id,v:n.v,next:n.next,c:n.c,r:n.r,gone:n.gone})),
    head:M.head,tail:M.tail,size:M.size,vars:JSON.parse(JSON.stringify(V))});}
const nv=id=>id?N(id).v:'null';
function finishGone(){for(const n of Object.values(M.nodes))if(n.gone)delete M.nodes[n.id]}

const OPS={
addFirst(v){CK='addFirst';
  const id=mk(v),h=M.head;N(id).c=(h?N(h).c:0)-0.55;N(id).r=1;V.newest={n:id};
  snap(2,'A new node holding <b>'+esc(v)+'</b> is created. Nothing in the list refers to it yet.',{nw:[id]});
  N(id).next=h;snap(3,h?'<code>newest.setNext(head)</code>: the new node now points at the old first node, <b>'+esc(nv(h))+'</b>. Do this first, before head moves.':'<code>newest.setNext(head)</code>: head is null, so the new node\'s next stays null.',{nw:[id]});
  M.head=id;snap(4,'<code>head = newest</code>: the head moves to the new node.',{nw:[id]});
  if(M.size===0){M.tail=id;snap(5,'The list was empty, so the new node is also the last node: <code>tail = newest</code>.',{nw:[id]})}
  else snap(5,'size is not 0, so tail does not move.',{nw:[id]});
  M.size++;layout();snap(6,'<code>size++</code>. Two references changed and nothing moved, however long the list is: <b>O(1)</b>.');},
removeFirst(){CK='removeFirst';
  if(M.size===0){snap(2,'The list is empty, so <code>removeFirst</code> returns <b>null</b> instead of crashing.',{ret:'null'});return}
  const h=M.head;V.answer={v:'"'+N(h).v+'"'};snap(3,'Remember the element that is about to leave: <b>'+esc(N(h).v)+'</b>.',{hl:[h]});
  M.head=N(h).next;snap(4,'<code>head = head.getNext()</code>: the head skips over '+esc(N(h).v)+'.',{hl:[h]});
  M.size--;snap(5,'<code>size--</code>.');
  if(M.size===0){M.tail=null;snap(6,'The list is now empty, so tail must be cleared too. Forgetting this line is a classic bug.')}else snap(6,'size is not 0, so tail stays where it is.');
  N(h).gone=true;layout();N(h).c=-1;N(h).r=0;snap(7,'Nothing refers to the '+esc(N(h).v)+' node any more, so the garbage collector reclaims it. Return <b class="ret">"'+esc(N(h).v)+'"</b>: <b>O(1)</b>.',{ret:'"'+N(h).v+'"'});finishGone();},
addLast(v){CK='addLast';
  const id=mk(v),t=M.tail;N(id).c=t?N(t).c+0.6:0;N(id).r=1;V.newest={n:id};
  snap(2,'A new node holding <b>'+esc(v)+'</b>. Its next is already null, which is right for a last node.',{nw:[id]});
  if(M.size===0){snap(3,'The list is empty…',{nw:[id]});M.head=id;snap(4,'…so <code>head = newest</code>.',{nw:[id]})}
  else{snap(3,'The list is not empty, so we take the else branch.',{nw:[id]});N(t).next=id;snap(6,'<code>tail.setNext(newest)</code>: the old last node, '+esc(N(t).v)+', links to the new one. No walking needed: we already have <code>tail</code>.',{nw:[id],hl:[t]})}
  M.tail=id;snap(7,'<code>tail = newest</code>.',{nw:[id]});
  M.size++;layout();snap(8,'<code>size++</code>. A fixed number of steps: <b>O(1)</b>, thanks to the tail reference.');},
removeLast(){CK='removeLast';
  if(M.size<=1){snap(2,'size &lt;= 1, so this is the same as removing the first node.');OPS.removeFirst();return}
  let p=M.head;V.prev={n:p};snap(3,'<code>prev</code> starts at the head. We need the node <em>before</em> the tail, and links only go forward.',{hl:[p]});
  while(N(p).next!==M.tail){snap(4,'<code>prev.getNext()</code> is not the tail: keep walking.',{hl:[p]});p=N(p).next;hops++;V.prev={n:p};snap(5,'<code>prev</code> hops one node right. Hops so far: '+hops+'.',{hl:[p]})}
  snap(4,'<code>prev.getNext() == tail</code>: stop. prev is the second-to-last node.',{hl:[p]});
  const t=M.tail;V.answer={v:'"'+N(t).v+'"'};snap(6,'Remember the last element: <b>'+esc(N(t).v)+'</b>.',{hl:[t]});
  N(p).next=null;snap(7,'<code>prev.setNext(null)</code>: cut the last node off.',{hl:[t]});
  M.tail=p;snap(8,'<code>tail = prev</code>.');
  M.size--;N(t).gone=true;layout();snap(9,'<code>size--</code>. Return <b class="ret">"'+esc(N(t).v)+'"</b>. We walked '+hops+' hops to find prev: <b>Θ(n)</b>, even with a tail reference.',{ret:'"'+N(t).v+'"'});finishGone();},
get(i){CK='get';V.i={v:i};
  if(i<0||i>=M.size){snap(2,'Index '+i+' is out of range for size '+M.size+': <b>IndexOutOfBoundsException</b>. Checking first avoids a confusing NullPointerException.',{ret:'exception'});return}
  let c=M.head;V.curr={n:c};snap(3,'<code>curr</code> starts at the head.',{hl:[c]});
  for(let k=0;k<i;k++){V.k={v:k};snap(4,'k = '+k+' &lt; '+i+': hop again.',{hl:[c]});c=N(c).next;hops++;V.curr={n:c};snap(5,'<code>curr = curr.getNext()</code>. Hops: '+hops+'.',{hl:[c]})}
  V.k={v:i};snap(4,'k = '+i+', so the loop ends.',{hl:[c]});
  snap(6,'Return <b class="ret">"'+esc(N(c).v)+'"</b>. Index '+i+' took '+i+' hops: <b>O(n)</b> in the worst case. An array computes the address directly.',{hl:[c],ret:'"'+N(c).v+'"'});},
add(i,v){CK='add';V.i={v:i};
  if(i<0||i>M.size){snap(2,'Index '+i+' is out of range: valid positions are 0 to '+M.size+'.',{ret:'exception'});return}
  if(i===0){snap(3,'i == 0: this is just <code>addFirst</code>.');V={};OPS.addFirst(v);return}
  if(i===M.size){snap(4,'i == size: this is just <code>addLast</code>.');V={};OPS.addLast(v);return}
  let p=M.head;V.prev={n:p};snap(5,'We need the node <em>before</em> position '+i+', so prev walks i − 1 = '+(i-1)+' hops.',{hl:[p]});
  for(let k=0;k<i-1;k++){V.k={v:k};snap(6,'k = '+k+' &lt; '+(i-1)+': hop.',{hl:[p]});p=N(p).next;hops++;V.prev={n:p};snap(7,'prev moves to '+esc(N(p).v)+'.',{hl:[p]})}
  snap(6,'The loop ends with prev at index '+(i-1)+'.',{hl:[p]});
  const id=mk(v);N(id).c=N(p).c+0.5;N(id).r=1;V.newest={n:id};snap(8,'Create the node for <b>'+esc(v)+'</b>.',{nw:[id],hl:[p]});
  N(id).next=N(p).next;snap(9,'<code>newest.setNext(prev.getNext())</code>: link the new node to the rest of the list <em>before</em> unlinking anything.',{nw:[id],hl:[p]});
  N(p).next=id;snap(10,'<code>prev.setNext(newest)</code>: the new node is now in the chain.',{nw:[id],hl:[p]});
  M.size++;layout();snap(11,'<code>size++</code>. Finding prev cost '+hops+' hops (O(i)); relinking was O(1). Nothing was copied.');},
remove(v){CK='remove';V.target={v:'"'+v+'"'};
  if(M.size===0){snap(2,'The list is empty: return <b>false</b>.',{ret:'false'});return}
  if(N(M.head).v===v){snap(3,'The head holds "'+esc(v)+'". The head has no node before it, so it is a special case: call <code>removeFirst()</code>.',{hl:[M.head]});V={};OPS.removeFirst();return}
  let p=M.head,c=N(p).next;V.prev={n:p};V.curr={n:c};snap(5,'<code>prev</code> and <code>curr</code> walk side by side, one node apart.',{hl:[c]});
  while(c&&N(c).v!==v){snap(6,'curr holds "'+esc(N(c).v)+'", not the target: keep walking.',{hl:[c]});p=c;V.prev={n:p};snap(7,'<code>prev = curr</code>.',{hl:[c]});c=N(c).next;hops++;V.curr={n:c};snap(8,'<code>curr = curr.getNext()</code>.',c?{hl:[c]}:{})}
  if(!c){snap(6,'curr is null: we walked off the end.');snap(10,'"'+esc(v)+'" is not in the list: return <b>false</b>.',{ret:'false'});return}
  snap(6,'<code>curr.getElement().equals(target)</code>: found it. Note <code>equals</code>, not <code>==</code>.',{hl:[c]});
  N(c).r=1;N(p).next=N(c).next;snap(11,'<code>prev.setNext(curr.getNext())</code>: '+esc(N(p).v)+' now skips straight past '+esc(v)+'.',{hl:[c]});
  if(c===M.tail){M.tail=p;snap(12,'curr was the tail, so the tail moves back to prev.')}else snap(12,'curr was not the tail, so tail stays.');
  M.size--;N(c).gone=true;layout();snap(13,'<code>size--</code>. The removed node is unreachable and will be garbage collected. We needed prev because a node cannot reach the node before it.',{ret:'true'});finishGone();},
reverse(){CK='reverse';
  let p=null,c=M.head;V.prev={n:null};V.curr={n:c};snap(2,'prev starts at null, curr at the head.');
  M.tail=M.head;snap(3,'<code>tail = head</code>: the first node will end up last.');
  while(c){snap(4,'curr is not null: one more node to flip.',{hl:[c]});const nx=N(c).next;V.next={n:nx};snap(5,'Save the rest of the list in <code>next</code> before the link is overwritten.',{hl:[c]});
    N(c).next=p;snap(6,'<code>curr.setNext(prev)</code>: '+esc(N(c).v)+' now points back'+(p?' to '+esc(N(p).v):' to null')+'.',{hl:[c]});
    p=c;V.prev={n:p};snap(7,'<code>prev = curr</code>.');c=nx;V.curr={n:c};hops++;snap(8,'<code>curr = next</code>.')}
  snap(4,'curr is null: every link is flipped.');M.head=p;layout();snap(10,'<code>head = prev</code>. One pass: <b>Θ(n)</b> time and <b>O(1)</b> extra space.');}};


  const ch=opts.challenge||null;
  const q=s=>root.querySelector(s), qa=s=>[...root.querySelectorAll(s)];
  root.innerHTML=`<div class="viz${ch?' chal':''}"><div class="vstage">
    <div class="vars"></div>
    <div class="canvas"><div class="inner"><svg class="arrows"><defs><marker id="ah" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9z" fill="currentColor"/></marker></defs><g class="paths" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#ah)"></g></svg></div></div>
    <div class="note">${ch?'Reach the target list using only the operations allowed.':'Pick an operation below. Each one runs one line of Java at a time, so you can watch what every reference does.'}</div>
    <div class="vctl"><button class="btn" data-k="back">◀ Back</button><button class="btn p" data-k="next">Next ▶</button><button class="btn" data-k="play">Play</button><button class="btn" data-k="end">Skip to end</button><span class="cnt"></span></div>
  </div>
  <div class="vside"><div class="vcode"><div class="t"><span class="ctitle">SinglyLinkedList.java</span><span>JAVA</span></div><pre></pre></div><div class="cost">Every <code>getNext()</code> inside a loop is one <b>hop</b>. Front operations need none.</div></div>
  <div class="vops">
    ${ch?`<div class="target">Target: <b class="mono">[${esc(ch.target.join(', '))}]</b> · moves <b class="moves">0</b> / ${ch.max} · allowed: <span class="mono">${esc(ch.allow.join(', '))}</span> <button class="btn sm" data-k="restart">Start over</button></div>`:''}
    <div class="oprow"><span class="lab">value</span><input class="in mono vin" value="${esc(ch&&ch.value||'S')}" maxlength="6" aria-label="Value"><span class="lab">index</span><input class="in mono iin" value="${ch&&ch.index!=null?ch.index:1}" type="number" min="0" max="9" aria-label="Index"></div>
    ${OPNAMES.map(([lab,ops])=>{const vis=ops.filter(([o])=>!ch||ch.allow.includes(o));return vis.length?`<div class="oprow"><span class="lab">${lab}</span>${vis.map(([o,t])=>`<button class="btn opb" data-op="${o}">${t}</button>`).join('')}</div>`:''}).join('')}
    ${ch?'':`<div class="oprow"><span class="lab">initial list</span><button class="btn" data-preset="C,A,T">[C, A, T]</button><button class="btn" data-preset="S,T,A,R">[S, T, A, R]</button><button class="btn" data-preset="">empty list</button></div>`}
  </div></div>`;
  q('.arrows').style.color='var(--ink)';
  let fi=-1,timer=null,minC=0,moves=0,locked=false;
  const els={};
  const xy=(c,r)=>[PADX+(c-minC)*G,ROW[r]];
  const nameOf=(f,id)=>{const n=f.nodes.find(x=>x.id===id);return n?n.v:'?'};
  function render(){
    const f=F[fi];
    if(!f){idle();return}
    draw(f);
    q('.note').innerHTML=f.note;
    q('.cnt').textContent='step '+(fi+1)+' / '+F.length+' · hops '+f.hops;
    const ct=q('.ctitle');
    if(ct.dataset.k!==f.code){q('.vcode pre').innerHTML=codeHTML(CODE[f.code]);ct.dataset.k=f.code;ct.textContent='SinglyLinkedList.java · '+f.code+'()'}
    qa('.vcode .ln').forEach(l=>l.classList.toggle('cur',+l.dataset.n===f.line));
    const prev=F[fi-1],val=(g,x)=>'n' in x?(x.n?nameOf(g,x.n):'null'):x.v;
    const row=g=>{const o={head:g.head?nameOf(g,g.head):'null',tail:g.tail?nameOf(g,g.tail):'null',size:String(g.size)};for(const k in g.vars)o[k]=String(val(g,g.vars[k]));return o};
    const now=row(f),was=prev?row(prev):null;
    q('.vars').innerHTML=Object.keys(now).map(k=>{const isRef=k==='head'||k==='tail'||(f.vars[k]&&'n' in f.vars[k]);return '<span class="vchip'+(was&&was[k]!==now[k]?' ch':'')+'">'+esc(k)+(isRef?' → ':' = ')+'<b>'+esc(now[k])+'</b></span>'}).join('')+(f.ret!==undefined?'<span class="vchip ch">returns <b>'+esc(f.ret)+'</b></span>':'');
    q('[data-k=back]').disabled=fi<=0;q('[data-k=next]').disabled=fi>=F.length-1;q('[data-k=end]').disabled=fi>=F.length-1;
  }
  function idle(){
    const ns=Object.values(M.nodes);
    draw({nodes:ns.map(n=>({id:n.id,v:n.v,next:n.next,c:n.c,r:n.r,gone:false})),head:M.head,tail:M.tail,vars:{},hl:[],nw:[]});
    q('.vars').innerHTML='<span class="vchip">head → <b>'+esc(M.head?N(M.head).v:'null')+'</b></span><span class="vchip">tail → <b>'+esc(M.tail?N(M.tail).v:'null')+'</b></span><span class="vchip">size = <b>'+M.size+'</b></span>';
    q('.cnt').textContent='';['back','next','end'].forEach(k=>q('[data-k='+k+']').disabled=true);
    if(!q('.ctitle').dataset.k){q('.vcode pre').innerHTML=codeHTML(CODE.addFirst);q('.ctitle').dataset.k='addFirst';q('.ctitle').textContent='SinglyLinkedList.java · addFirst()'}
  }
  function draw(f){
    const inner=q('.inner'),seen=new Set();
    const maxC=Math.max(1,...f.nodes.map(n=>n.c));
    inner.style.width=(PADX*2+(maxC-minC+1)*G+40)+'px';
    const byId={};f.nodes.forEach(n=>byId[n.id]=n);
    f.nodes.forEach(n=>{
      let e=els[n.id];const [x,y]=xy(n.c,n.r);
      if(!e){e=document.createElement('div');e.className='node';e.innerHTML='<div class="v"></div><div class="p"></div>';e.style.left=x+'px';e.style.top=(y+(n.r?30:0))+'px';e.style.opacity=0;inner.appendChild(e);els[n.id]=e;void e.offsetWidth}
      e.style.left=x+'px';e.style.top=y+'px';e.style.opacity='';
      e.querySelector('.v').textContent=n.v;
      e.className='node'+(f.nw.includes(n.id)?' nw':'')+(f.hl.includes(n.id)?' hl':'')+(n.gone?' gone':'');
      seen.add(n.id)});
    for(const id in els)if(!seen.has(id)){els[id].remove();delete els[id]}
    inner.querySelectorAll('.chip,.nulltxt').forEach(c=>c.remove());
    const at={};const add=(id,name,loc)=>{(at[id]=at[id]||[]).push([name,loc])};
    if(f.head)add(f.head,'head',0);if(f.tail)add(f.tail,'tail',0);
    for(const k in f.vars){const x=f.vars[k];if(x.n)add(x.n,k,1)}
    for(const id in at){const n=byId[id];if(!n)continue;const [x,y]=xy(n.c,n.r);let up=0,dn=0;
      at[id].forEach(([name,loc])=>{const c=document.createElement('div');c.className='chip'+(loc?' loc':'');c.textContent=name;
        if(loc&&n.r===0||!loc&&n.r===1){c.style.left=(x+4)+'px';c.style.top=(y+NH+6+dn*22)+'px';dn++}
        else{c.style.left=(x+4)+'px';c.style.top=(y-24-up*22)+'px';up++}
        inner.appendChild(c)})}
    let p='';
    f.nodes.forEach(n=>{const [x,y]=xy(n.c,n.r);const sx=x+62+13,sy=y+NH/2;const op=n.gone?' opacity="0.35" stroke-dasharray="4 3"':'';
      if(n.next&&byId[n.next]){const t=byId[n.next];const [tx,ty]=xy(t.c,t.r);const ex=tx-2,ey=ty+NH/2;
        if(t.r===n.r&&tx>x)p+='<path d="M'+sx+' '+sy+' L'+ex+' '+ey+'"'+op+'/>';
        else if(t.r===n.r){const yy=n.r===0?sy+NH/2+24:sy-(NH/2+24);p+='<path d="M'+sx+' '+sy+' C'+(sx+30)+' '+(sy+(yy-sy)*1.6)+' '+(ex-40)+' '+(ey+(yy-ey)*1.6)+' '+ex+' '+ey+'"'+op+'/>'}
        else p+='<path d="M'+sx+' '+sy+' C'+(sx+40)+' '+sy+' '+(ex-40)+' '+ey+' '+ex+' '+ey+'"'+op+'/>'}
      else if(!n.next&&!n.gone){const t=document.createElement('div');t.className='nulltxt';t.textContent='null';
        const busy=f.nodes.some(m=>m!==n&&!m.gone&&m.r===n.r&&m.c>n.c&&m.c-n.c<1.2);
        if(busy){t.style.left=(sx-14)+'px';t.style.top=(y+NH+34)+'px';p+='<path d="M'+sx+' '+sy+' L'+sx+' '+(y+NH+32)+'"/>'}
        else{t.style.left=(x+NW+22)+'px';t.style.top=(y+11)+'px';p+='<path d="M'+sx+' '+sy+' L'+(x+NW+18)+' '+sy+'"/>'}
        inner.appendChild(t)}});
    q('.paths').innerHTML=p;
  }
  function stop(){if(timer){clearInterval(timer);timer=null;q('[data-k=play]').textContent='Play'}}
  function run(op){
    if(locked)return;stop();
    const v=(q('.vin').value||'').trim().slice(0,6)||'X',i=parseInt(q('.iin').value,10);
    if((op==='addFirst'||op==='addLast'||op==='add')&&M.size>=8){q('.note').textContent='The picture holds at most 8 nodes. Remove one first.';return}
    F=[];V={};hops=0;
    if(op==='get'||op==='add')OPS[op](isNaN(i)?0:i,v);else OPS[op](v);
    minC=Math.min(0,...F.flatMap(f=>f.nodes.map(n=>n.c)));
    fi=0;render();
    q('.cost').innerHTML='<b>'+esc(op)+'</b>: '+hops+' hop'+(hops===1?'':'s')+' this time. Cost: '+esc(COST[op])+'.';
    if(ch)afterMove();
  }
  function afterMove(){
    moves++;q('.moves').textContent=moves;
    const ok=JSON.stringify(vals())===JSON.stringify(ch.target);
    if(ok&&moves<=ch.max){locked=true;qa('.opb').forEach(b=>b.disabled=true);opts.onSolved&&opts.onSolved();return}
    if(moves>=ch.max){opts.onFailed&&opts.onFailed('The list is ['+esc(vals().join(', '))+'] after '+moves+' move'+(moves>1?'s':'')+', not the target. Step through what happened, then press <b>Start over</b>.');qa('.opb').forEach(b=>b.disabled=true)}
  }
  function reset(arr){stop();F=[];fi=-1;minC=0;moves=0;for(const id in els){els[id].remove();delete els[id]}setList(arr);render();
    if(ch){q('.moves').textContent=0;qa('.opb').forEach(b=>b.disabled=false)}}
  q('[data-k=next]').onclick=()=>{stop();if(fi<F.length-1){fi++;render()}};
  q('[data-k=back]').onclick=()=>{stop();if(fi>0){fi--;render()}};
  q('[data-k=end]').onclick=()=>{stop();fi=F.length-1;render()};
  q('[data-k=play]').onclick=()=>{if(timer){stop();return}if(!F.length)return;if(fi>=F.length-1)fi=0;q('[data-k=play]').textContent='Pause';timer=setInterval(()=>{if(fi>=F.length-1){stop();return}fi++;render()},1100)};
  qa('[data-op]').forEach(b=>b.onclick=()=>run(b.dataset.op));
  qa('[data-preset]').forEach(b=>b.onclick=()=>reset(b.dataset.preset?b.dataset.preset.split(','):[]));
  if(ch)q('[data-k=restart]').onclick=()=>{if(!locked)reset(ch.start)};
  reset(opts.start||['C','A','T']);
  return {lock(){locked=true;stop();qa('.opb').forEach(b=>b.disabled=true);for(const id in els){els[id].remove();delete els[id]}F=[];fi=-1;setList(ch.target);render();q('.note').innerHTML='The target list. See the explanation below for one way to get there.'}};
}

window.VIZ = { CODE, mountViz };
})();
