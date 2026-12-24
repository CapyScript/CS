/* Organize tab: counts, file types and pinned files from the library */
function organize(){
 const names=IO.list(),pins=JSON.parse(localStorage.xffav||'[]').filter(n=>names.includes(n));
 const card=(box,big,small,fn)=>{const b=document.createElement('button');b.className='card';const x=document.createElement('strong'),y=document.createElement('div');x.textContent=big;y.textContent=small;b.append(x,y);if(fn)b.onclick=fn;box.append(b)};
 const stats=$('orgstats'),types=$('orgtypes'),list=$('orgpins');stats.textContent=types.textContent=list.textContent='';
 card(stats,names.length,'Saved files');card(stats,pins.length,'Pinned');
 const by={};names.forEach(n=>{const e=n.includes('.')?n.split('.').pop().toLowerCase():'other';by[e]=(by[e]||0)+1});
 Object.keys(by).sort().forEach(e=>card(types,e.toUpperCase(),by[e]+' file'+(by[e]>1?'s':''),()=>{$('q').value=e==='other'?'':'.'+e;tab(1)}));
 if(!names.length)types.textContent='Save a file to see it here.';
 pins.forEach(n=>{const r=document.createElement('div'),b=document.createElement('button');b.textContent=n;b.onclick=()=>loaded(n,IO.get(n));r.append(b);list.append(r)});
 if(!pins.length)list.textContent='Tap ☆ in Library to pin a file.';
}
