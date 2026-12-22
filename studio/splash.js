/* loading screen: cube slides left, its C and S fly out to spell CapyScript */
(async()=>{
  const d=document.createElement('div');d.id='splash';
  d.innerHTML=`<style>#splash{position:fixed;inset:0;z-index:100;background:#d2d2d2;display:flex;align-items:center;justify-content:center;transition:opacity .4s;cursor:pointer}
  #splash .row{display:flex;align-items:center;gap:2vw;font:400 min(9vw,88px)/1 Graduate,serif;color:#c8101a;white-space:nowrap}
  #splash img{width:min(22vw,230px);position:relative}#splash .w{position:relative;visibility:hidden}#splash span{display:inline-block}
  #splash small{position:absolute;left:0;right:0;top:100%;margin-top:8px;text-align:center;font-size:max(11px,.17em);letter-spacing:.25em;color:#55555c;opacity:0}</style>
  <div class="row"><img src="icon.png" alt="CS"><div class="w"><span class="C">C</span><span class="apy">apy</span><span class="S">S</span><span class="cript">cript</span><small>coding language</small></div></div>`;
  document.body.append(d);
  const q=s=>d.querySelector(s),img=q('img'),word=q('.w'),C=q('.C'),S=q('.S');
  let shown=false;
  const done=()=>{
    if(!window.NO_NODE){d.style.opacity=0;setTimeout(()=>d.remove(),400);return}
    if(shown)return;shown=true;const row=q('.row');
    row.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'}).onfinish=()=>{
      row.remove();const m=document.createElement('div');
      m.style.cssText='font:400 clamp(20px,3.5vw,36px)/1.6 Graduate,serif;color:#c8101a;text-align:center;padding:24px;cursor:auto';
      m.innerHTML='You don’t have Node.js! Install it and try again.<br><a href="https://nodejs.org" style="color:#c8101a;font-size:.6em">nodejs.org</a>';
      d.append(m);m.animate([{opacity:0},{opacity:1}],500)}};
  d.onclick=done;
  await Promise.all([document.fonts.load('80px Graduate'),img.decode()]).catch(()=>{});
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){word.style.visibility='visible';q('small').style.opacity=1;return setTimeout(done,1200)}
  const run=(el,frames,delay,duration=600)=>el.animate(frames,{delay,duration,fill:'both',easing:'cubic-bezier(.7,0,.2,1)'});
  const r=img.getBoundingClientRect();
  /* cube starts in the middle, then moves left */
  run(img,[{transform:`translateX(${innerWidth/2-(r.left+r.width/2)}px)`},{transform:'none'}],600,700);
  word.style.visibility='visible';
  /* each big letter starts on top of the same letter on the cube (measured after the cube has moved) */
  const fly=(el,fx,delay)=>{const b=el.getBoundingClientRect();
    run(el,[{opacity:0,color:'#fff',transform:`translate(${r.left+r.width*fx-(b.left+b.width/2)}px,${r.top+r.height*.6-(b.top+b.height/2)}px) scale(1.2)`},{opacity:1,color:'#fff',offset:.15},{opacity:1,color:'#c8101a',transform:'none'}],delay,700)};
  const wipe=(el,delay)=>run(el,[{clipPath:'inset(0 100% 0 0)',opacity:0},{clipPath:'inset(0 0 0 0)',opacity:1}],delay,400);
  fly(C,.27,1400);wipe(q('.apy'),2000);fly(S,.73,2400);wipe(q('.cript'),3000);
  run(q('small'),[{opacity:0},{opacity:1}],3400,400);
  setTimeout(done,5200);
})();
