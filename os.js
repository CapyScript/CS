/* CapyOS: desktop, windows, taskbar and apps */
(()=>{
const $=i=>document.getElementById(i),E=(tag,cls,parent,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;parent&&parent.append(n);return n};
const store=(k,v)=>{try{return v===undefined?localStorage.getItem('os_'+k):localStorage.setItem('os_'+k,v)}catch(e){}};
const os=E('div','',document.body);os.id='os';os.hidden=true;
const desk=E('div','os-desk',os),bar=E('div','os-bar',os),tasks=E('div','os-tasks'),clock=E('span','os-clock');
/* typing inside the OS must not move things in the game */
['keydown','keyup'].forEach(t=>os.addEventListener(t,e=>e.stopPropagation()));
let z=1;const open={};
function win(name,w,h,build){
  if(open[name]){const o=open[name];o.el.hidden=false;o.el.style.zIndex=++z;return}
  const el=E('section','os-win',desk),n=Object.keys(open).length;
  Object.assign(el.style,{width:w+'px',height:h+'px',left:140+n*34+'px',top:30+n*30+'px',zIndex:++z});
  const head=E('header','',el);E('b','',head,name);
  const task=E('button','',tasks,name);task.onclick=()=>{el.hidden=!el.hidden&&+el.style.zIndex===z;el.style.zIndex=++z};
  let stop=()=>{};
  E('button','',head,'–').onclick=()=>el.hidden=true;
  E('button','',head,'✕').onclick=()=>{stop();el.remove();task.remove();delete open[name]};
  el.onpointerdown=()=>el.style.zIndex=++z;
  head.onpointerdown=e=>{if(e.target.tagName==='BUTTON')return;const x=e.clientX-el.offsetLeft,y=e.clientY-el.offsetTop;head.setPointerCapture(e.pointerId);
    head.onpointermove=m=>{el.style.left=Math.max(0,Math.min(desk.clientWidth-80,m.clientX-x))+'px';el.style.top=Math.max(0,Math.min(desk.clientHeight-40,m.clientY-y))+'px'};head.onpointerup=()=>head.onpointermove=null};
  open[name]={el};stop=build(E('div','os-body',el))||stop;
}
const APPS={
Studio:['S',()=>os.hidden=true],
Terminal:['>_',()=>window.open('terminal.html')],
Notes:['N',()=>win('Notes',420,320,b=>{const t=E('textarea','',b);t.value=store('notes')||'';t.placeholder='Notes save as you type';t.oninput=()=>store('notes',t.value)})],
Calculator:['=',()=>win('Calculator',280,360,b=>{const i=E('input','',b),g=E('div','os-keys',b);i.placeholder='0';
  const eq=()=>{try{i.value=+expr(i.value).toFixed(8)}catch(e){i.value='Error'}};i.onkeydown=e=>{if(e.key==='Enter')eq()};
  for(const k of '789/456*123-0.=+()C⌫'){const x=E('button','',g,k);x.onclick=()=>{if(k==='=')eq();else if(k==='C')i.value='';else if(k==='⌫')i.value=i.value.slice(0,-1);else i.value+=k}}})],
Paint:['P',()=>win('Paint',520,400,b=>{const t=E('div','os-row',b),c=E('canvas','os-paint',b),g=c.getContext('2d');c.width=800;c.height=500;
  g.fillStyle='#fff';g.fillRect(0,0,800,500);let col='#c8101a',last;
  for(const[n,v]of[['Red','#c8101a'],['Black','#1a1a1d'],['Eraser','#ffffff']])E('button','',t,n).onclick=()=>col=v;
  E('button','',t,'Clear').onclick=()=>{g.fillStyle='#fff';g.fillRect(0,0,800,500)};
  E('button','',t,'Save picture').onclick=()=>{const a=E('a');a.href=c.toDataURL();a.download='paint.png';a.click()};
  const pt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*500/r.height]};
  c.onpointerdown=e=>{last=pt(e);c.setPointerCapture(e.pointerId)};c.onpointerup=()=>last=null;
  c.onpointermove=e=>{if(!last)return;const p=pt(e);g.strokeStyle=col;g.lineWidth=col==='#ffffff'?28:6;g.lineCap='round';g.beginPath();g.moveTo(...last);g.lineTo(...p);g.stroke();last=p}})],
Snake:['~',()=>win('Snake',360,420,b=>{const info=E('div','os-row',b),c=E('canvas','os-snake',b),g=c.getContext('2d');c.width=c.height=320;c.tabIndex=0;
  let s,d,food,dead,turned;const rnd=()=>[Math.random()*16|0,Math.random()*16|0],same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  const place=()=>{do food=rnd();while(s.some(p=>same(p,food)))},reset=()=>{s=[[8,8]];d=[1,0];dead=false;place()};
  c.onkeydown=e=>{const n={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(e.key==='Enter'&&dead)reset();if(!n)return;e.preventDefault();if(!turned&&(n[0]!==-d[0]||n[1]!==-d[1])){d=n;turned=true}};
  reset();setTimeout(()=>c.focus());
  const id=setInterval(()=>{if(os.hidden||c.closest('section').hidden||document.activeElement!==c){info.textContent='Click the board to play (arrow keys)';return}
    turned=false;if(!dead){const h=[s[0][0]+d[0],s[0][1]+d[1]];if(h.some(v=>v<0||v>15)||s.some(p=>same(p,h)))dead=true;else{s.unshift(h);same(h,food)?place():s.pop()}}
    info.textContent=dead?'Game over. Press Enter.':'Score: '+(s.length-1);
    g.fillStyle='#2a0406';g.fillRect(0,0,320,320);g.fillStyle='#fff';s.forEach(p=>g.fillRect(p[0]*20+1,p[1]*20+1,18,18));g.fillStyle='#e8323c';g.fillRect(food[0]*20+3,food[1]*20+3,14,14)},120);
  return()=>clearInterval(id)})],
Clock:['C',()=>win('Clock',320,220,b=>{const t=E('div','os-big',b),s=E('div','os-row',b),go=E('button','',s,'Start stopwatch');let from=0;
  go.onclick=()=>{from=from?0:Date.now();go.textContent=from?'Stop stopwatch':'Start stopwatch'};
  const id=setInterval(()=>{t.textContent=from?((Date.now()-from)/1000).toFixed(1)+' s':new Date().toLocaleTimeString()},100);return()=>clearInterval(id)})]
};
const icon=(name,d,run)=>{const b=E('button','os-icon',desk);E('i','',b).innerHTML='<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>';E('span','',b,name);b.onclick=run;return b};
const PATHS={Studio:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',Terminal:'M4 6l6 6-6 6M12 19h8',Notes:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',Calculator:'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',Paint:'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',Snake:'M4 18h6v-6h6V6h4',Clock:'M12 3a9 9 0 1 0 .01 0zM12 7v5l3 2'};
for(const[name,[,run]]of Object.entries(APPS))icon(name,PATHS[name],run);
window.capyOS={E,store,win,icon,os};
const home=E('button','os-home',bar,'Back to Studio');home.onclick=()=>os.hidden=true;bar.append(tasks,clock);
setInterval(()=>clock.textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),1000);
const h=E('button','g',null,'CapyOS');h.id='osBtn';h.onclick=()=>os.hidden=false;$('help').after(h);
})();
