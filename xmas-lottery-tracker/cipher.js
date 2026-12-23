/* What the server would store: real AES-GCM in the browser, with the key derived as in the app (js/cloud.js: PBKDF2,
   200,000 iterations). The password is random, lives in this tab only and nothing is sent. */
(function(){
  var box=document.getElementById('cipher'); if(!box) return;
  var ta=box.querySelector('textarea'), out=box.querySelector('output'), touched=false, turn=0, key=null, E=new TextEncoder();
  function sample(){ return document.documentElement.lang==='en'?'Ticket 22106. Lucía owes me €6.67':'Décimo 22106. Lucía me debe 6,67 €'; }
  function b64(u){ var s=''; u.forEach(function(c){ s+=String.fromCharCode(c); }); return btoa(s); }
  function getKey(){ if(!key) key=crypto.subtle.importKey('raw',crypto.getRandomValues(new Uint8Array(16)),'PBKDF2',false,['deriveKey']).then(function(m){
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:E.encode('mis-loterias:demo'),iterations:200000},m,{name:'AES-GCM',length:256},false,['encrypt']); }); return key; }
  function run(){ var me=++turn, iv=crypto.getRandomValues(new Uint8Array(12));
    getKey().then(function(k){ return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,E.encode(ta.value)); }).then(function(c){ if(me!==turn) return; var u=new Uint8Array(12+c.byteLength); u.set(iv); u.set(new Uint8Array(c),12); out.textContent=b64(u); }); }
  if(!(window.crypto&&crypto.subtle)){ box.hidden=true; return; }
  ta.value=sample(); ta.addEventListener('input',function(){ touched=true; run(); });
  document.querySelectorAll('.lang-switch button').forEach(function(b){ b.addEventListener('click',function(){ setTimeout(function(){ if(!touched){ ta.value=sample(); run(); } },0); }); });
  new IntersectionObserver(function(e,o){ if(e[0].isIntersecting){ o.disconnect(); run(); } },{rootMargin:'400px'}).observe(box);
})();
