/* CapyStore (apps are bundled, so installing works offline) and extra script commands */
(()=>{
const {E,store,win,icon,os}=window.capyOS,$=i=>document.getElementById(i);
const saved=(k,d)=>{try{return JSON.parse(store(k))??d}catch(e){return d}},keep=(k,v)=>store(k,JSON.stringify(v));
const APPS={
 'To-do':['A simple checklist that saves itself','M4 7l2 2 3-4M12 7h8M4 16l2 2 3-4M12 16h8',b=>{const i=E('input','',b),l=E('div','os-list',b);i.placeholder='Add a task and press Enter';let d=saved('todo',[]);
   const draw=()=>{keep('todo',d);l.textContent='';d.forEach((t,n)=>{const r=E('label','',l),c=E('input','',r);c.type='checkbox';c.checked=t.done;c.onchange=()=>{t.done=c.checked;draw()};E('span',t.done?'done':'',r,t.text);E('button','',r,'Remove').onclick=()=>{d.splice(n,1);draw()}})};
   i.onkeydown=e=>{if(e.key==='Enter'&&i.value.trim()){d.push({text:i.value.trim()});i.value='';draw()}};draw()}],
 'Tic-tac-toe':['Two players, one board','M9 3v18M15 3v18M3 9h18M3 15h18',b=>{const s=E('div','os-row',b),g=E('div','os-ttt',b);let t,v;const cells=[...Array(9)].map((_,i)=>E('button','',g));
   const reset=()=>{t='X';v=Array(9).fill('');cells.forEach(c=>c.textContent='');s.textContent='X to move'};
   cells.forEach((c,i)=>c.onclick=()=>{if(v[i]||/wins|Draw/.test(s.textContent))return;v[i]=c.textContent=t;const won=['012','345','678','036','147','258','048','246'].some(l=>[...l].every(k=>v[k]===t));t=won||v.every(Boolean)?t:t==='X'?'O':'X';s.textContent=won?t+' wins':v.every(Boolean)?'Draw':t+' to move'});
   E('button','',b,'New game').onclick=reset;reset()}],
 'Dice':['Roll one to six dice','M4 4h16v16H4zM8 8h.01M16 16h.01M12 12h.01',b=>{const n=E('input','',b),o=E('div','os-big',b,'–');n.type='number';n.min=1;n.max=6;n.value=2;
   E('button','',b,'Roll').onclick=()=>{const r=[...Array(Math.max(1,Math.min(6,n.value|0)))].map(()=>1+Math.random()*6|0);o.textContent=r.join('  ')}}],
 'Color picker':['Get hex codes for your scripts','M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',b=>{const i=E('input','',b),o=E('div','os-big',b);i.type='color';i.value='#c8101a';const u=()=>{o.textContent=i.value;o.style.color=i.value};i.oninput=u;u()}]
};
let have=saved('apps',[]),mine=saved('mine',[]);const icons={};
const add=name=>{const a=APPS[name];icons[name]=icon(name,a[1],()=>win(name,360,400,a[2]))};
const addMine=m=>{icons['m:'+m.name]=icon(m.name,'M8 6l-5 6 5 6M16 6l5 6-5 6',()=>{os.hidden=true;if($('lang').value!=='cs'){$('lang').value='cs';$('lang').onchange()}$('code').value=m.code;$('run').click()})};
have.filter(n=>APPS[n]).forEach(add);mine.forEach(addMine);
icon('CapyStore','M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',()=>win('CapyStore',460,440,b=>{const list=E('div','os-list',b);
 const draw=()=>{list.textContent='';
  const row=(title,desc,label,fn)=>{const r=E('div','os-item',list),t=E('div','',r);E('b','',t,title);E('small','',t,desc);E('button','',r,label).onclick=()=>{fn();draw()}};
  for(const[name,a]of Object.entries(APPS)){const on=have.includes(name);row(name,a[0],on?'Remove':'Install',()=>{if(on){have=have.filter(x=>x!==name);icons[name].remove()}else{have.push(name);add(name)}keep('apps',have)})}
  E('h4','',list,'Your games');
  mine.forEach(m=>row(m.name,'Made from your script','Remove',()=>{mine=mine.filter(x=>x!==m);icons['m:'+m.name].remove();keep('mine',mine)}));
  const f=E('div','os-row',list),i=E('input','',f);i.placeholder='Name your game';
  E('button','',f,'Add current script').onclick=()=>{const name=i.value.trim();if($('lang').value!=='cs'){i.value='';i.placeholder='Switch Studio to CapyScript first';return}if(!name||mine.some(m=>m.name===name)){i.value='';i.placeholder='Enter a new name';return}const m={name,code:$('code').value};mine.push(m);addMine(m);keep('mine',mine);draw()}};
 draw()}));
/* ===== new commands: build, launch, notify, openapp ===== */
const toast=t=>{const n=E('div','toast',document.body,t);setTimeout(()=>n.remove(),3000)};
EXT.notify=w=>toast(w.slice(1).join(' ').replace(/\{(\w+)\}/g,(x,v)=>v in vars?vars[v]:x));
EXT.openapp=w=>{const name=w.slice(1).join(' ').toLowerCase(),b=[...os.querySelectorAll('.os-icon')].find(x=>x.textContent.toLowerCase()===name);if(b){os.hidden=false;b.click()}else log('No installed app called "'+w.slice(1).join(' ')+'"')};
/* build tower|wall|stairs|ring NAME COUNT [color] */
EXT.build=w=>{const[,kind,name,count,col='red']=w,n=Math.max(1,Math.min(1000,val(count??'5')|0));
 if(!['tower','wall','stairs','ring'].includes(kind)||!name){log('Use: build tower|wall|stairs|ring NAME COUNT color');return}
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2,p={tower:[0,.5+i,0],wall:[(i%5)*1.05-2,.5+Math.floor(i/5),0],stairs:[i,.25+i*.25,0],ring:[+(Math.cos(a)*6).toFixed(2),.5,+(Math.sin(a)*6).toFixed(2)]}[kind],
  size=kind==='stairs'?`1x${(i+1)*.5}x2`:'1x1x1';
  exec({cmd:`spawn box ${name}${i+1} at ${p.join(' ')} size ${size} color ${col}${kind==='stairs'||kind==='ring'?' anchored':''}`,line:curLine})}};
CMDS.push('notify','openapp','build');
const ref=document.querySelector('details');ref&&ref.insertAdjacentHTML('beforeend','<p><b>More commands:</b> <code>build tower|wall|stairs|ring NAME 8 red</code>, <code>notify You win!</code>, <code>openapp Dice</code></p>');
})();
