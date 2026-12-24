/* XOS Browser. Desktop: real Chromium <webview>. Android: full-screen native WebView. Plain web page: new tab. */
(()=>{
if(!window.capyOS)return;const{E,win,icon}=window.capyOS;
const desktop=/Electron/.test(navigator.userAgent),android=window.CapyAndroid;
const toUrl=t=>{t=t.trim();if(!t)return'https://www.google.com';if(/^https?:\/\//i.test(t))return t;
  return/^[^\s]+\.[a-z]{2,}(\/\S*)?$/i.test(t)?'https://'+t:'https://www.google.com/search?q='+encodeURIComponent(t)};
const open=()=>win('Browser',900,600,b=>{
  const row=E('div','br-bar',b);let view;
  const nav=(t,tip,f)=>{const x=E('button','',row,t);x.title=tip;x.onclick=f};
  if(desktop){nav('←','Back',()=>view.canGoBack()&&view.goBack());nav('→','Forward',()=>view.canGoForward()&&view.goForward());
    nav('⟳','Reload',()=>view.reload());nav('⌂','Google',()=>view.loadURL(toUrl('')))}
  const i=E('input','',row);i.placeholder='Search Google or type a web address';
  const go=()=>{const u=toUrl(i.value);if(desktop){home.hidden=true;view.style.display='flex'}if(desktop)view.loadURL(u).catch(()=>{});else if(android)android.browse(u);else window.open(u,'_blank','noopener')};
  i.onkeydown=e=>{if(e.key==='Enter')go()};nav('Go','Open',go);
  const home=E('iframe','br-home');home.src=location.pathname.includes('/studio/')?'../index.html':'site.html';
  addEventListener('message',e=>{if(e.source===home.contentWindow&&e.data&&/^https:/.test(e.data.capyOpen)){i.value=e.data.capyOpen;go()}});
  b.append(home);
  const xr=E('button','',row,'');xr.title='Recommended: XFiles';xr.innerHTML='<img src="xf.png" alt="" style="width:18px;vertical-align:middle"> Get XFiles';xr.onclick=()=>{if(desktop){view.style.display='none';home.hidden=false}home.src=(location.pathname.includes('/studio/')?'../index.html':'site.html')+'#xfiles'};
  if(desktop){view=E('webview','br-view');view.setAttribute('partition','persist:browser');view.src=toUrl('');
    const sync=()=>{if(document.activeElement!==i)i.value=view.getURL()};
    view.addEventListener('did-navigate',sync);view.addEventListener('did-navigate-in-page',sync);b.append(view);view.style.display='none';
    nav('XS','XScript home',()=>{view.style.display='none';home.hidden=false})}
});
icon('Browser','M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',open);
})();
