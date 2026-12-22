/* Studio 2.0: block mode, new commands, model workshop, shape-true collision, update button */
(()=>{
const VERSION='2.2';
const UPDATE_URL=''; /* packaged apps: put your website here, e.g. https://you.github.io/capyscript/ */
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const el=(tag,cls,parent,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;parent&&parent.append(n);return n};
const btn=(p,t,f,cls='g')=>{const b=el('button',cls,p,t);b.onclick=f;return b};
el('style','',document.head,`
#modes{display:flex;gap:4px;padding:6px 8px}#modes button.on{background:var(--ac);color:var(--bt)}
body.easy :is(#codeWrap,#pal,details){display:none!important}body:not(.easy) #blocks{display:none}
#blocks{flex:1;display:flex;flex-direction:column;min-height:240px;overflow:hidden}
#bpal{display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px;max-height:35%;overflow:auto;border-bottom:1px solid var(--bd)}#bpal b{width:100%;font-size:12px}
#bpal button,.blk{border:0;color:#fff;font-weight:600;font-size:12px}
#bscript{flex:1;overflow:auto;padding:8px 8px 60px}.blk{padding:4px 6px;margin:3px 0;border-left:6px solid #0004}
.brow{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.brow input,.brow select{width:5em;font:12px ui-monospace,monospace;background:#fff;color:#111;border:0;padding:2px 4px}
.brow input.wide{width:14em;max-width:100%}.grip{cursor:grab;touch-action:none;padding:0 4px}.brow button{margin-left:auto;background:#0003;color:#fff;padding:1px 7px}
.slot{min-height:20px;margin:4px 0 2px 14px;background:#0002;padding:1px 4px}.blk.sel{outline:3px solid var(--tx)}.drop{box-shadow:0 -4px 0 var(--tx)}
.ghost{position:fixed;z-index:200;pointer-events:none;opacity:.8}
#ws{position:fixed;inset:0;z-index:60;background:var(--pn);display:flex;flex-direction:column}
#ws .bar{display:flex;flex-wrap:wrap;gap:5px;padding:6px 8px;align-items:center;border-bottom:1px solid var(--bd)}#ws button.on{background:var(--ac);color:var(--bt)}
#wsView{flex:1;min-height:0;position:relative;overflow:hidden}#wsView canvas{position:absolute;touch-action:none}#ws input[type=range]{width:90px}`);

/* ---------- blocks ---------- */
const DEFS=[
['Make','#2563a8','spawn {box|ball|cylinder|cone|pyramid|torus} {thing} at {0} {3} {0} size {2} color {red}'],
['Make','#2563a8','spawn part {ground} at {0} {-0.5} {0} size {30x1x30} anchored color {gray}'],
['Make','#2563a8','spawn model {MyModel} at {0} {3} {0}'],
['Make','#2563a8','terrain {hills} {40} {4} {green}'],['Make','#2563a8','clone {thing} {copy} {3} {3} {0}'],
['Events','#a86412','when start then'],['Events','#a86412','when key {space} then'],['Events','#a86412','while key {up} then'],['Events','#a86412','when {player} touches {thing} then'],['Events','#a86412','every {2} seconds then'],
['Control','#8a3fb0','repeat {5} times then'],['Control','#8a3fb0','if {score > 5} then'],['Control','#8a3fb0','else'],['Control','#8a3fb0','when {score >= 10} then'],['Control','#8a3fb0','wait {1}'],
['Move','#1f7a4d','push {thing} {0} {5} {0}'],['Move','#1f7a4d','move {thing} {0} {3} {0}'],['Move','#1f7a4d','control {player} {wasd|arrows}'],['Move','#1f7a4d','camera follow {player}'],['Move','#1f7a4d','spin {thing} {0} {2} {0}'],['Move','#1f7a4d','resize {thing} {2}'],
['Looks','#b0305c','color {thing} {blue}'],['Looks','#b0305c','say {Hello!}'],['Looks','#b0305c','sound file {MySound}'],['Looks','#b0305c','sound {coin|jump|hit|win|laser}'],['Looks','#b0305c','emit {confetti|fire|smoke|sparkle|explosion} on {thing}'],['Looks','#b0305c','remove {thing}'],
['Numbers','#4b5563','set {score} {0}'],['Numbers','#4b5563','add {score} {1}'],['Numbers','#4b5563','distance {player} {thing} {far}']
].map(([cat,col,t])=>{const slots=[],re=t.split(/(\{[^}]*\})/).map((s,i,a)=>{if(s[0]!=='{')return s.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
  const d=s.slice(1,-1),last=i===a.length-2&&!a[i+1];const wide=!d.includes('|')&&(last||a.length===3);slots.push({d,opts:d.includes('|')?d.split('|'):null,wide});return wide?'(.+)':'(\\S+)'}).join('');
  return{cat,col,parts:t.split(/\{[^}]*\}/),slots,re:new RegExp('^'+re+'$','i')}});
const RAW={cat:'',col:'#374151',parts:['',''],slots:[{d:'',wide:true}]};
const opens=t=>(/\sthen$/i.test(t)&&!/^else\b/i.test(t))||MODELHEAD.test(t);
const fromText=src=>{const root=[],st=[root];for(const line of src.split('\n')){const t=line.trim();if(!t)continue;
  if(/^end$/i.test(t)&&st.length>1){st.pop();continue}
  let n=null;for(const d of DEFS){const m=t.match(d.re);if(m){n={d,v:m.slice(1)};break}}n=n||{d:RAW,v:[t]};
  st[st.length-1].push(n);if(opens(t)){n.body=[];st.push(n.body)}}return root};
const lineOf=n=>n.d.parts.reduce((s,p,i)=>s+p+(n.v[i]??''),'');
const toText=(list,pad='')=>list.map(n=>pad+lineOf(n)+(n.body?'\n'+(n.body.length?toText(n.body,pad+'  ')+'\n':'')+pad+'end':'')).join('\n');
const fresh=d=>{const n={d,v:d.slots.map(s=>s.opts?s.opts[0]:s.d)};if(opens(lineOf(n)))n.body=[];return n};

const ed=$('ed'),code_=$('code'),modes=el('div','',null);modes.id='modes';ed.prepend(modes);
const blocks=el('div','',null);blocks.id='blocks';$('log').before(blocks);
const pal=el('div','',blocks),view=el('div','',blocks);pal.id='bpal';view.id='bscript';
let tree=[],shown=null,sel=null;
const keep=()=>{shown=code_.value=toText(tree);try{localStorage.setItem('capy',shown)}catch(e){}};
const where=(n,list=tree)=>{for(const x of list){if(x===n)return list;if(x.body){const r=where(n,x.body);if(r)return r}}return null};
const contains=(a,list)=>a.body&&(a.body===list||a.body.some(x=>contains(x,list)));
function draw(){view.textContent='';const put=(list,box)=>{box.list=list;for(const n of list){const b=el('div','blk'+(n===sel?' sel':''),box);b.node=n;b.style.background=n.d.col;
    const row=el('div','brow',b),grip=el('span','grip',row,'⠿');grip.onpointerdown=e=>drag(e,n,b);
    n.d.parts.forEach((p,i)=>{if(p.trim())el('span','',row,p.trim());const s=n.d.slots[i];if(!s)return;
      const f=el(s.opts?'select':'input',s.wide?'wide':'',row);if(s.opts)for(const o of new Set([...s.opts,n.v[i]]))el('option','',f,o);f.value=n.v[i];f.setAttribute('aria-label',s.d||'code');
      f.oninput=f.onchange=()=>{n.v[i]=f.value;keep()}});
    btn(row,'✕',()=>{const l=where(n);l.splice(l.indexOf(n),1);keep();draw()},'');
    row.onclick=e=>{if(e.target===row||e.target.tagName==='SPAN'){sel=sel===n?null:n;draw()}};
    if(n.body)put(n.body,el('div','slot',b))}};
  put(tree,view);if(!tree.length)el('p','',view,'Tap a block above, or drag it here.')}
function drag(e,node,source){e.preventDefault();const x0=e.clientX,y0=e.clientY;let ghost=null,target=null,mark=null;
  const move=ev=>{if(!ghost){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<6)return;ghost=el('div','blk ghost',document.body,lineOf(node));ghost.style.background=node.d.col}
    ghost.style.left=ev.clientX+8+'px';ghost.style.top=ev.clientY+8+'px';mark&&mark.classList.remove('drop');target=mark=null;
    const h=document.elementFromPoint(ev.clientX,ev.clientY);if(!h||!view.contains(h))return;
    const slot=h.closest('.slot'),blk=h.closest('.blk');
    if(slot&&(!blk||blk.contains(slot)))target={list:slot.list,before:null},mark=slot;
    else if(blk){const list=blk.parentNode.list,r=blk.getBoundingClientRect(),after=ev.clientY>r.top+r.height/2;target={list,before:after?list[list.indexOf(blk.node)+1]||null:blk.node};mark=after?blk.nextElementSibling:blk}
    else target={list:tree,before:null};
    mark&&mark.classList.add('drop')};
  const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
    if(!ghost){if(!source){const into=sel&&sel.body?sel.body:tree;into.push(node);keep();draw()}return}
    ghost.remove();const t=target;if(t&&t.before!==node&&node!==t.list&&!contains(node,t.list)){
      const old=where(node);if(old)old.splice(old.indexOf(node),1);const i=t.before?t.list.indexOf(t.before):-1;t.list.splice(i<0?t.list.length:i,0,node);keep()}draw()};
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
let cat='';for(const d of DEFS){if(d.cat!==cat)el('b','',pal,cat=d.cat);const b=el('button','',pal,d.parts.join(' … ').replace(/( … )$/,' …').trim());b.style.background=d.col;b.style.touchAction='none';b.onpointerdown=e=>drag(e,fresh(d),null)}
const sync=()=>{if(code_.value!==shown){shown=code_.value;tree=fromText(shown);sel=null;draw()}};
function mode(easy){const L=$('lang');if(easy&&L&&L.value!=='cs'){L.value='cs';L.onchange()}
  document.body.classList.toggle('easy',easy);be.classList.toggle('on',easy);bn.classList.toggle('on',!easy);shown=null;if(easy)sync();else paint(true);
  try{localStorage.setItem('capyMode',easy?'easy':'normal')}catch(e){}}
const be=btn(modes,'Easy (blocks)',()=>mode(true)),bn=btn(modes,'Normal (type)',()=>mode(false));
setInterval(()=>{if(document.body.classList.contains('easy')){if($('lang')?.value!=='cs')mode(false);else sync()}},300);

/* ---------- shape-true collision ---------- */
function bvh(tris){const box=new T.Box3();for(const t of tris)box.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c);
  if(tris.length<=8)return{box,tris};const s=box.getSize(V()),k=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z';
  tris.sort((p,q)=>p.a[k]+p.b[k]+p.c[k]-q.a[k]-q.b[k]-q.c[k]);const h=tris.length>>1;return{box,kids:[bvh(tris.slice(0,h)),bvh(tris.slice(h))]}}
const tmp=V();
function closest(n,p,best){if(n.box.distanceToPoint(p)>=best.d)return best;
  if(n.tris){for(const t of n.tris){t.closestPointToPoint(p,tmp);const d=tmp.distanceTo(p);if(d<best.d){best.d=d;best.p.copy(tmp);best.t=t}}}
  else for(const c of n.kids)closest(c,p,best);return best}
function cast(n,ray,fn){if(!ray.intersectsBox(n.box))return;if(n.tris){for(const t of n.tris)if(ray.intersectTriangle(t.a,t.b,t.c,false,tmp))fn(t,tmp)}else for(const c of n.kids)cast(c,ray,fn)}
const PROBE=new T.Ray(V(),V(.5377,.6189,.5720).normalize());
function meshShape(pos,index,scale){const P=[],tris=[],edges=new Map();for(let i=0;i<pos.length;i+=3)P.push(V(pos[i]*scale.x,pos[i+1]*scale.y,pos[i+2]*scale.z));
  for(let i=0;i<index.length;i+=3){const[a,b,c]=[index[i],index[i+1],index[i+2]];tris.push(new T.Triangle(P[a],P[b],P[c]));for(const[x,y]of[[a,b],[b,c],[c,a]])edges.set(x<y?x+'_'+y:y+'_'+x,[P[x],P[y]])}
  const extra=tris.map(t=>t.getMidpoint(V())),all=[...P,...extra,...[...edges.values()].map(([a,b])=>a.clone().lerp(b,.5))],step=Math.max(1,all.length/260),pts=[];
  for(let i=0;i<all.length;i+=step)pts.push(all[i|0]);
  const E=[...edges.values()],es=Math.max(1,Math.ceil(E.length/240)),root=bvh(tris),bound=root.box.clone().expandByScalar(.03);
  return{pts,edges:E.filter((e,i)=>i%es===0),tree:root,probe(p,max=.02){if(bound.distanceToPoint(p)>max)return null;
    const best=closest(root,p,{d:1e9,p:V(),t:null});PROBE.origin.copy(p);let hits=0;cast(root,PROBE,()=>hits++);const inside=hits%2===1;
    if(!inside&&best.d>max)return null;const n=inside?best.p.clone().sub(p):p.clone().sub(best.p);
    if(n.lengthSq()<1e-10)best.t.getNormal(n);return{d:inside?best.d:-best.d,n:n.normalize()}}}}
function boxShape(h){const pts=[],N=4;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)for(let k=0;k<=N;k++)if([i,j,k].some(v=>v===0||v===N))pts.push(V((i/N*2-1)*h.x,(j/N*2-1)*h.y,(k/N*2-1)*h.z));
  const c=[];for(let i=0;i<8;i++)c.push(V(i&1?h.x:-h.x,i&2?h.y:-h.y,i&4?h.z:-h.z));const edges=[];for(let i=0;i<8;i++)for(const bit of[1,2,4])if(!(i&bit))edges.push([c[i],c[i|bit]]);
  return{pts,edges,probe(p,max=.02){const q=[h.x-Math.abs(p.x),h.y-Math.abs(p.y),h.z-Math.abs(p.z)],m=Math.min(...q);
    if(m>=0){const k='xyz'[q.indexOf(m)],n=V();n[k]=Math.sign(p[k])||1;return{d:m,n}}
    const cl=p.clone().clamp(h.clone().negate(),h),n=p.clone().sub(cl),d=n.length();return d>max?null:{d:-d,n:n.normalize()}}}}
function fieldShape(f,half){const at=(x,z)=>{const u=Math.max(0,Math.min(f.n-1e-4,(x+f.size/2)/f.size*f.n)),w=Math.max(0,Math.min(f.n-1e-4,(z+f.size/2)/f.size*f.n)),i=u|0,j=w|0,a=u-i,b=w-j,H=(i,j)=>f.h[j*(f.n+1)+i];
    return(H(i,j)*(1-a)+H(i+1,j)*a)*(1-b)+(H(i,j+1)*(1-a)+H(i+1,j+1)*a)*b-half};
  return{pts:[],edges:[],probe(p,max=.02){if(Math.abs(p.x)>f.size/2||Math.abs(p.z)>f.size/2||p.y<-half-1.5)return null;const y=at(p.x,p.z),d=y-p.y;if(d<-max)return null;
    const e=f.size/f.n/2,n=V(at(p.x-e,p.z)-at(p.x+e,p.z),2*e,at(p.x,p.z-e)-at(p.x,p.z+e)).normalize();return{d:d*n.y,n}}}}
const odd=b=>['x','y','z'].some(k=>Math.abs(b.m.rotation[k]/(Math.PI/2)-Math.round(b.m.rotation[k]/(Math.PI/2)))>.01);
const exact=b=>!b.parts&&(b.cap||b.field||/^(cylinder|cone|pyramid|torus|disc)$/.test(b.sh)||(b.sh==='box'&&(b.ex||odd(b))&&(b.ex=true)));
function shapes(b){const s=b.m.scale,key=[s.x,s.y,s.z].map(v=>v.toFixed(2)).join();if(b.ck===key)return b.cs;b.ck=key;const g=b.m.geometry;
  if(!g.boundingBox)g.computeBoundingBox();const half=g.boundingBox.getSize(V()).multiply(s).multiplyScalar(.5);
  if(b.field)return b.cs=[fieldShape(b.field,half.y)];
  if(b.cap)return b.cs=b.cap.map(p=>meshShape(p.p,p.i,s));
  if(b.sh==='box')return b.cs=[boxShape(half)];
  const w=weld(g);return b.cs=[meshShape(w.p,w.i,s)]}
const simple=b=>b.parts?pieces(b).map(x=>({off:x.off,sh:x.sh,shape:x.sh==='sphere'?null:boxShape(x.h),r:x.h.x})):[{off:null,sh:b.sh,shape:b.sh==='sphere'?null:boxShape(b.h),r:b.h.x}];
function side(b){const ex=exact(b),list=ex?shapes(b).map(s=>({shape:s})):simple(b);
  for(const x of list){x.q=ex||(!b.parts&&b.sh==='box')?b.m.quaternion:new T.Quaternion();x.c=x.off?b.p.clone().add(x.off):b.p}return list}
const local=(x,w)=>w.sub(x.c).applyQuaternion(x.q.clone().invert()),world=(x,p)=>p.clone().applyQuaternion(x.q).add(x.c);
function contact(a,b){let best=null;const see=(pen,n)=>{if(pen>-.02&&(!best||pen>best.pen))best={pen,n}};
  for(const A of side(a))for(const B_ of side(b)){const B1=B_;
    if(!A.shape&&!B1.shape){const n=A.c.clone().sub(B1.c),d=n.length();see(A.r+B1.r-d,d?n.divideScalar(d):V(0,1,0));continue}
    if(!A.shape||!B1.shape){const S=A.shape?B1:A,X=A.shape?A:B1,hr=X.shape.probe(local(X,S.c.clone()),S.r+.02);
      if(hr){const n=hr.n.applyQuaternion(X.q);if(A.shape)n.negate();see(S.r+hr.d,n)}continue}
    let found=false;
    for(const p of A.shape.pts){const r=B1.shape.probe(local(B1,world(A,p)));if(r){found=true;see(r.d,r.n.applyQuaternion(B1.q))}}
    for(const p of B1.shape.pts){const r=A.shape.probe(local(A,world(B1,p)));if(r){found=true;see(r.d,r.n.applyQuaternion(A.q).negate())}}
    if(!found)for(const[X,Y,sign]of[[A,B1,1],[B1,A,-1]]){if(!Y.shape.tree)continue;for(const[u,v]of X.shape.edges){
      const s=local(Y,world(X,u)),e=local(Y,world(X,v)),dir=e.sub(s),len=dir.length();if(!len)continue;const ray=new T.Ray(s,dir.divideScalar(len));
      cast(Y.shape.tree,ray,(t,h)=>{if(h.distanceTo(s)<=len){const n=t.getNormal(V()).applyQuaternion(Y.q).multiplyScalar(sign);if(n.dot(a.p.clone().sub(b.p))<0)n.negate();see(.01,n)}})}}}
  return best}
const collide0=collide;
collide=(a,b)=>{if(!exact(a)&&!exact(b))return collide0(a,b);
  const c=contact(a,b);if(!c)return false;if(c.pen>0&&!((a.st&&b.st)||a.g||b.g))resN(a,b,c.n,c.pen);return true};
const preStep0=preStep;
preStep=dt=>{preStep0(dt);for(const b of bodies)if(exact(b)){const g=b.m.geometry;if(!g.boundingBox)g.computeBoundingBox();
  const h=g.boundingBox.getSize(V()).multiply(b.m.scale).multiplyScalar(.5),e=new T.Matrix4().makeRotationFromQuaternion(b.m.quaternion).elements;
  b.h.set(...[0,1,2].map(r=>Math.abs(e[r])*h.x+Math.abs(e[4+r])*h.y+Math.abs(e[8+r])*h.z))}};

/* ---------- models and new commands ---------- */
function weld(g){const P=g.attributes.position,I=g.index?g.index.array:[...Array(P.count).keys()],map=new Map(),p=[],to=[],i=[];
  for(let k=0;k<P.count;k++){const v=[P.getX(k),P.getY(k),P.getZ(k)],key=v.map(x=>Math.round(x*1000)).join();let n=map.get(key);if(n==null){n=p.length/3;map.set(key,n);p.push(...v)}to[k]=n}
  for(let k=0;k<I.length;k+=3){const[a,b,c]=[to[I[k]],to[I[k+1]],to[I[k+2]]];if(a!==b&&b!==c&&a!==c)i.push(a,b,c)}return{p,i}}
function geoOf(parts){const pos=[],nor=[],col=[];for(const m of parts){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.p,3));g.setAttribute('color',new T.Float32BufferAttribute(m.c,3));g.setIndex(m.i);
    if(!m.f)g.computeVertexNormals();const n=g.toNonIndexed();if(m.f)n.computeVertexNormals();
    for(const v of n.attributes.position.array)pos.push(v);for(const v of n.attributes.normal.array)nor.push(v);for(const v of n.attributes.color.array)col.push(v);g.dispose();n.dispose()}
  const g=new T.BufferGeometry();for(const[k,a]of[['position',pos],['normal',nor],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));return g}
const lib=()=>{try{return JSON.parse(localStorage.getItem('capyModels'))||{}}catch(e){return{}}};
const store=m=>localStorage.setItem('capyModels',JSON.stringify(m));
const findModel=n=>{const L=lib(),k=Object.keys(L).find(k=>k.toLowerCase()===String(n).toLowerCase());return k&&{name:k,...L[k]}};
function body(name,shape,geo,pos,col,anchored){spawn({shape:'box',name,p:pos,size:[1,1,1],col,e:.2,st:anchored});const b=bodies[bodies.length-1];
  b.m.geometry=geo;b.sh=shape;geo.computeBoundingBox();b.h.copy(geo.boundingBox.getSize(V()).multiplyScalar(.5));b.baseH=b.h.clone();return b}
const MODEL=/^\s*(?:spawn|make|create|put)\s+model\s*\(?\s*([A-Za-z_]\w*)\s*\)?(.*)$/i;
function spawnModel(m,line){const found=findModel(m[1]);if(!found){log('Line '+line+': you have no published model called "'+m[1]+'"');return}
  const r=m[2],at=r.match(/\bat\s+(\S+)\s+(\S+)\s+(\S+)/i),sz=r.match(/\bsize\s+(\S+)/i),as=r.match(/\bas\s+([A-Za-z_]\w*)/i),s=sz?Math.max(.05,Math.min(50,val(sz[1])||1)):1;
  const parts=found.parts.map(p=>({...p,p:p.p.map(v=>v*s)})),g=geoOf(parts);g.computeBoundingBox();const c=g.boundingBox.getCenter(V());g.translate(-c.x,-c.y,-c.z);
  for(const p of parts)p.p=p.p.map((v,i)=>v-c.getComponent(i%3));
  const b=body(as?as[1]:found.name,'model',g,at?at.slice(1,4).map(val):[0,3,0],'white',/\b(anchored|static)\b/i.test(r));
  b.m.material.vertexColors=true;b.cap=parts;b.g=/\bghost\b/i.test(r);
  const rot=r.match(/\brotated\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)/i);if(rot)rot.slice(1).forEach((v,i)=>setRot(b,i,+v));
  b.src={line,p:b.p.clone()}}
const exec1=exec;exec=n=>{const m=n.cmd.match(MODEL);if(!m)return exec1(n);curLine=n.line;try{spawnModel(m,n.line)}catch(e){log('Line '+n.line+': '+e.message)}};
EXT.terrain=w=>{const[,name='hills',size='40',height='4',col='green']=w,s=Math.max(4,Math.min(400,val(size))),H=val(height),n=40,g=new T.PlaneGeometry(s,s,n,n);g.rotateX(-Math.PI/2);
  const P=g.attributes.position,f=[R()*9,R()*9],h=[];for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),y=H*(.5+.25*Math.sin(x*.21+f[0])*Math.cos(z*.17+f[1])+.25*Math.sin((x+z)*.11+f[0]));P.setY(i,y);h.push(y)}
  g.computeBoundingBox();const mid=(g.boundingBox.min.y+g.boundingBox.max.y)/2;g.translate(0,-mid,0);g.computeVertexNormals();
  body(name,'terrain',g,[0,mid,0],col,true).field={n,size:s,h:h.map(y=>y-mid+(g.boundingBox.max.y-g.boundingBox.min.y)/2)}};
EXT.clone=w=>{const o=B(w[1])[0];if(!o||!w[2]){log('Use: clone NAME NEWNAME x y z');return}const m=o.m.clone(false);m.material=o.m.material.clone();scene.add(m);
  bodies.push({...o,id:++uid,name:w[2],aka:[],m,p:w.length>5?V(val(w[3]),val(w[4]),val(w[5])):o.p.clone().add(V(2,0,0)),v:V(),w:V(),h:o.h.clone(),sp:o.sp.clone(),an:[],tw:null,ctl:null,ck:null,cs:null,wg:0})};
EXT.resize=w=>EXT.scale(['scale',w[1],w[2]]);
EXT.distance=w=>{const a=B(w[1])[0],b=B(w[2])[0];if(a&&b)setV(w[3]||'distance',+a.p.distanceTo(b.p).toFixed(2))};
CMDS.push('terrain','clone','resize','distance');
const known0=knownThings;knownThings=L=>{const k=known0(L);for(const t of L){const m=t.match(MODEL),n=t.match(/^\s*(?:terrain|clone\s+\w+)\s+(\w+)/i);
  if(m)k.names.add((m[2].match(/\bas\s+(\w+)/i)?.[1]||m[1]).toLowerCase());if(n)k.names.add(n[1].toLowerCase())}return k};
const analyze0=analyze;analyze=src=>{const L=src.split('\n');return analyze0(src).filter(x=>!MODEL.test(L[x.line-1]||''))};

/* ---------- model workshop ---------- */
let ws=null;
function workshop(){if(ws){ws.hidden=false;return}ws=el('div','',document.body);ws.id='ws';
  ['keydown','keyup'].forEach(t=>ws.addEventListener(t,e=>e.stopPropagation()));
  const bar=el('div','bar',ws),bar2=el('div','bar',ws),box=el('div','',ws),bar3=el('div','bar',ws);box.id='wsView';
  const r=new T.WebGLRenderer({antialias:true}),sc=new T.Scene(),cm=new T.PerspectiveCamera(50,1,.1,500),ray=new T.Raycaster();box.append(r.domElement);
  sc.background=new T.Color('#3b3d42');sc.add(new T.HemisphereLight(0xffffff,0x555560,1.6),new T.GridHelper(20,20,'#888','#666'));
  const sun_=new T.DirectionalLight(0xffffff,1.2);sun_.position.set(4,8,6);sc.add(sun_);
  let parts=[],cur=null,tool='orbit',yaw=.7,pitch=.5,far=9,undo=[],mirror=false;
  const render=()=>{if(ws.hidden)return;const w=box.clientWidth,h=box.clientHeight;r.setSize(w,h);cm.aspect=w/h;cm.updateProjectionMatrix();
    cm.position.set(far*Math.sin(yaw)*Math.cos(pitch),far*Math.sin(pitch)+1,far*Math.cos(yaw)*Math.cos(pitch));cm.lookAt(0,1,0);r.render(sc,cm)};
  new ResizeObserver(render).observe(box);
  const refresh=m=>{const g=m.mesh.geometry;g.dispose();m.mesh.geometry=geoOf([m])};
  const addPart=d=>{const mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({vertexColors:true,roughness:.7}));sc.add(mesh);const m={...d,mesh};refresh(m);parts.push(m);return m};
  const data=()=>parts.map(m=>({p:m.p.map(v=>+v.toFixed(3)),i:[...m.i],c:m.c.map(v=>+v.toFixed(3)),f:m.f}));
  const load=list=>{parts.forEach(m=>sc.remove(m.mesh));parts=[];list.forEach(d=>addPart(JSON.parse(JSON.stringify(d))));cur=parts[parts.length-1]||null;render()};
  const snap=()=>{undo.push(data());if(undo.length>30)undo.shift()};
  const add=(geo,flat)=>{snap();const w=weld(geo);for(let i=1;i<w.p.length;i+=3)w.p[i]+=1;cur=addPart({p:w.p,i:w.i,c:Array(w.p.length).fill(.75),f:flat});render()};
  const say=t=>msg.textContent=t;
  btn(bar,'Add cube',()=>add(new T.BoxGeometry(2,2,2,4,4,4),1));
  btn(bar,'Add sphere',()=>add(new T.SphereGeometry(1,24,16),0));
  btn(bar,'Add cylinder',()=>add(new T.CylinderGeometry(1,1,2,24,4),1));
  btn(bar,'Divide',()=>{if(!cur)return;if(cur.i.length>12000)return say('That part is already very detailed.');snap();const mid=new Map(),i=[];
    const half=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;let n=mid.get(k);if(n==null){n=cur.p.length/3;for(const arr of[cur.p,cur.c])for(let j=0;j<3;j++)arr.push((arr[a*3+j]+arr[b*3+j])/2);mid.set(k,n)}return n};
    for(let t=0;t<cur.i.length;t+=3){const[a,b,c]=cur.i.slice(t,t+3),d=half(a,b),e=half(b,c),f=half(c,a);i.push(a,d,f,d,b,e,f,e,c,d,e,f)}cur.i=i;refresh(cur);render();say('Divided: '+cur.p.length/3+' points')});
  const smoothBtn=btn(bar,'Flat / smooth',()=>{if(cur){snap();cur.f=cur.f?0:1;refresh(cur);render()}});
  btn(bar,'Delete part',()=>{if(cur){snap();load(data().filter((d,i)=>parts[i]!==cur))}});
  btn(bar,'Undo',()=>{if(undo.length)load(undo.pop())});
  const tools={};for(const[id,label]of[['orbit','Look around'],['move','Move part'],['grab','Grab'],['pull','Pull out'],['push','Push in'],['smooth','Smooth'],['paint','Spray paint']])
    tools[id]=btn(bar2,label,()=>{tool=id;for(const k in tools)tools[k].classList.toggle('on',k===id)});tools.orbit.classList.add('on');
  const color=el('input','',bar2);color.type='color';color.value='#c8101a';color.title='Spray color';
  const slider=(t,min,max,v)=>{const l=el('label','',bar2,t+' '),i=el('input','',l);i.type='range';i.min=min;i.max=max;i.step=.05;i.value=v;return i};
  const size=slider('Brush',.1,2,.5),power=slider('Strength',.05,1,.4);
  const mb_=btn(bar2,'Mirror: off',()=>{mirror=!mirror;mb_.textContent='Mirror: '+(mirror?'on':'off')});
  const each=fn=>{if(!cur)return;snap();const c=[0,0,0],n=cur.p.length/3;cur.p.forEach((v,i)=>c[i%3]+=v/n);cur.p=cur.p.map((v,i)=>c[i%3]+fn(v-c[i%3],i,c));refresh(cur);render()};
  for(const[t,s]of[['Bigger',[1.1,1.1,1.1]],['Smaller',[.9,.9,.9]],['Wider',[1.15,1,1]],['Taller',[1,1.15,1]],['Deeper',[1,1,1.15]],['Thinner',[.87,1,.87]]])btn(bar3,t,()=>each((v,i)=>v*s[i%3]));
  btn(bar3,'Turn 15°',()=>{if(!cur)return;snap();const n=cur.p.length/3;let cx=0,cz=0;for(let i=0;i<cur.p.length;i+=3){cx+=cur.p[i]/n;cz+=cur.p[i+2]/n}const a=Math.PI/12;
    for(let i=0;i<cur.p.length;i+=3){const x=cur.p[i]-cx,z=cur.p[i+2]-cz;cur.p[i]=cx+x*Math.cos(a)+z*Math.sin(a);cur.p[i+2]=cz-x*Math.sin(a)+z*Math.cos(a)}refresh(cur);render()});
  btn(bar3,'Zoom +',()=>{far=Math.max(3,far*.85);render()});btn(bar3,'Zoom −',()=>{far=Math.min(40,far*1.18);render()});
  const name=el('input','',bar3);name.placeholder='Model name';name.maxLength=30;let sure='';
  btn(bar3,'Publish',()=>{const n=name.value.trim();if(!/^[A-Za-z_]\w*$/.test(n))return say('Use one word: letters, numbers or _, starting with a letter.');if(!parts.length)return say('Add a shape first.');
    const old=findModel(n),L=lib();if(old&&sure!==n){sure=n;return say('You already have "'+old.name+'". Press Publish again to replace it.')}
    if(old)delete L[old.name];L[n]={parts:data()};try{store(L)}catch(e){return say('Your model storage is full. Delete a model or divide less.')}sure='';fill();say('Published. In a script: spawn model '+n)},'');
  const mine=el('select','',bar3),fill=()=>{mine.textContent='';el('option','',mine,'My models').value='';for(const k in lib())el('option','',mine,k)};fill();
  mine.onchange=()=>{const m=findModel(mine.value);if(m){snap();name.value=m.name;load(m.parts)}};
  btn(bar3,'Delete model',()=>{const L=lib(),n=mine.value;if(!n)return say('Pick a model in My models first.');if(sure!=='del'+n){sure='del'+n;return say('Press Delete model again to remove "'+n+'".')}delete L[n];store(L);fill();say('Deleted '+n)});
  const file=el('input','',bar3);file.type='file';file.accept='.capymodel,.json';file.hidden=true;
  btn(bar3,'Export',()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({parts:data()})]));a.download=(name.value||'model')+'.capymodel';a.click()});
  btn(bar3,'Import',()=>file.click());file.onchange=()=>file.files[0]?.text().then(t=>{try{snap();load(JSON.parse(t).parts);say('Imported. Name it and press Publish.')}catch(e){say('That file is not a CapyScript model.')}});
  btn(bar,'Close',()=>{ws.hidden=true},'');const msg=el('span','',bar,'Drag empty space to look around.');
  /* brushes */
  let down=null;
  const cast_=e=>{const q=r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-q.left)/q.width*2-1,1-(e.clientY-q.top)/q.height*2),cm);return ray.intersectObjects(parts.map(m=>m.mesh))[0]};
  const near=(c,R_)=>{const out=[];for(const flip of mirror?[1,-1]:[1])for(let i=0;i<cur.p.length;i+=3){const d=Math.hypot(cur.p[i]-c.x*flip,cur.p[i+1]-c.y,cur.p[i+2]-c.z);if(d<R_)out.push({i,flip,w:(1-(d/R_)**2)**2})}return out};
  function dab(hit){const R_=+size.value,s=+power.value,list=near(hit.point,R_);
    if(tool==='paint'){const c=new T.Color(color.value);for(const{i,w}of list)if(Math.random()<.35+w*.6){const k=Math.min(1,s*(w+.3)*(Math.random()+.5));cur.c[i]+=(c.r-cur.c[i])*k;cur.c[i+1]+=(c.g-cur.c[i+1])*k;cur.c[i+2]+=(c.b-cur.c[i+2])*k}}
    else if(tool==='smooth'){const adj=new Map(list.map(x=>[x.i/3,[0,0,0,0]]));for(let t=0;t<cur.i.length;t+=3)for(let j=0;j<3;j++){const a=adj.get(cur.i[t+j]);if(a)for(const o of[1,2]){const v=cur.i[t+(j+o)%3]*3;a[0]+=cur.p[v];a[1]+=cur.p[v+1];a[2]+=cur.p[v+2];a[3]++}}
      for(const{i,w}of list){const a=adj.get(i/3);if(a[3])for(let j=0;j<3;j++)cur.p[i+j]+=(a[j]/a[3]-cur.p[i+j])*w*s}}
    else{const n=hit.face.normal,k=(tool==='pull'?1:-1)*s*R_*.15;for(const{i,flip,w}of list){cur.p[i]+=n.x*k*w*flip;cur.p[i+1]+=n.y*k*w;cur.p[i+2]+=n.z*k*w}}
    refresh(cur)}
  r.domElement.onpointerdown=e=>{r.domElement.setPointerCapture(e.pointerId);const hit=e.button===0&&cast_(e);down={x:e.clientX,y:e.clientY,mode:'orbit'};if(!hit)return;
    cur=parts.find(m=>m.mesh===hit.object);if(tool==='orbit')return;snap();down.mode=tool;down.depth=hit.distance;down.point=hit.point.clone();if(tool==='grab')down.list=near(hit.point,+size.value);
    if(!['grab','move'].includes(tool)){dab(hit);render()}};
  r.domElement.onpointermove=e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down.x=e.clientX;down.y=e.clientY;
    if(down.mode==='orbit'){yaw-=dx*.008;pitch=Math.max(-1.4,Math.min(1.4,pitch+dy*.008))}
    else if(down.mode==='move'||down.mode==='grab'){const k=2*down.depth*Math.tan(25*Math.PI/180)/box.clientHeight,d=V().setFromMatrixColumn(cm.matrixWorld,0).multiplyScalar(dx*k).addScaledVector(V().setFromMatrixColumn(cm.matrixWorld,1),-dy*k);
      if(down.mode==='move')cur.p=cur.p.map((v,i)=>v+d.getComponent(i%3));else for(const{i,flip,w}of down.list){cur.p[i]+=d.x*w*flip;cur.p[i+1]+=d.y*w;cur.p[i+2]+=d.z*w}refresh(cur)}
    else{const hit=cast_(e);if(hit&&hit.object===cur.mesh)dab(hit)}render()};
  r.domElement.onpointerup=r.domElement.onpointercancel=()=>down=null;
  r.domElement.addEventListener('wheel',e=>{e.preventDefault();far=Math.max(3,Math.min(40,far+e.deltaY*.01));render()},{passive:false});
  add(new T.BoxGeometry(2,2,2,4,4,4),1);undo=[]}
$('mb').onclick=workshop;

/* ---------- update button ---------- */
const newer=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})>0;
const up=btn(null,'Update',null,'');up.hidden=true;$('run').before(up);
const check=()=>{const base=UPDATE_URL?UPDATE_URL.replace(/\/?$/,'/'):'../';
  fetch(base+'version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(j=>{if(!newer(j.version,VERSION))return;up.hidden=false;up.textContent='Update to '+j.version;
    up.onclick=()=>{if(UPDATE_URL)window.open(base+'index.html#download');else{const u=new URL(location.href);u.searchParams.set('v',j.version);location.replace(u)}}}).catch(()=>{})};
check();setInterval(check,600000);

let m='easy';try{m=localStorage.getItem('capyMode')||'easy'}catch(e){}
mode(m==='easy');
})();
