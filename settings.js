/* XScripts appearance settings: Sharp is the default; Smooth is opt-in. */
(()=>{
 const root=document.documentElement,style=document.createElement('style');
 style.textContent=`
 :root{--bg:#080808!important;--pn:#141414!important;--tx:#f5f5f5!important;--mu:#a0a0a0!important;--ac:#fff!important;--bd:#363636!important;--er:#fff!important;--bt:#080808!important;color-scheme:dark!important}
 body,header,aside,section,button,input,select,textarea{border-color:var(--bd)}
 #xsSettings{position:fixed;z-index:10020;right:12px;top:12px;color:#fff;background:#101010;border:1px solid #555;padding:12px;min-width:210px;box-shadow:0 8px 28px #0008;font:13px system-ui}
 #xsSettings[hidden]{display:none}#xsSettings label{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:10px 0}
 #xsSettings select{background:#080808;color:#fff;border:1px solid #666;padding:7px;min-height:34px}
 #xsGear{position:fixed;z-index:10021;right:12px;top:12px;width:38px;height:38px;background:#080808;color:#fff;border:1px solid #777;font-size:18px}
 html.xs-smooth :is(button,input,select,textarea,.panel,.card,#xsSettings){border-radius:10px!important;transition:background-color .2s,color .2s,border-color .2s,transform .2s}
 html.xs-sharp :is(button,input,select,textarea,.panel,.card,#xsSettings){border-radius:0!important}
 @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
 `;document.head.append(style);
 let mode='sharp';try{mode=localStorage.getItem('xs-ui-style')||'sharp'}catch(e){}
 const apply=v=>{mode=v;root.classList.toggle('xs-smooth',v==='smooth');root.classList.toggle('xs-sharp',v!=='smooth');try{localStorage.setItem('xs-ui-style',v)}catch(e){}};
 apply(mode);
 const gear=document.createElement('button');gear.id='xsGear';gear.type='button';gear.textContent='⚙';gear.setAttribute('aria-label','Settings');
 const panel=document.createElement('section');panel.id='xsSettings';panel.hidden=true;panel.innerHTML='<b>XScripts Settings</b><label for="xsStyle">UI style</label><select id="xsStyle"><option value="sharp">Sharp UI (default)</option><option value="smooth">Smooth UI</option></select><p style="color:#aaa;font-size:11px;margin:8px 0 0">Sharp keeps square corners. Smooth adds rounded controls and softer transitions.</p>';
 const select=panel.querySelector('select');select.value=mode;select.onchange=()=>apply(select.value);gear.onclick=()=>{panel.hidden=!panel.hidden;select.value=mode};
 document.body.append(gear,panel);
})();
