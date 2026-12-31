/* Code fragments: a small demo for three of them that runs the app's own functions (copied from its private
   repository: js/core/calculations.js, js/cloud/secrets.js and js/core/merge.js). Nothing is sent. The tabs are in
   assets/code.js. */
(function(){
  var C=window.codeBox; if(!C) return;
  var box=C.box, en=C.en;
  function eur(n){ return new Intl.NumberFormat(en()?'en-GB':'es-ES',{style:'currency',currency:'EUR'}).format(n); }

  /* Cents */
  var sum=function(a){ return a.reduce(function(t,n){ return t+n; },0); };
  function splitByWeights(total,weights){
    var cents=Math.round((Number(total)||0)*100), weightSum=sum(weights), exact=weights.map(function(w){ return cents*w/weightSum; }), result=exact.map(Math.floor), left=cents-sum(result);
    var order=exact.map(function(x,i){ return [x-Math.floor(x),i]; }).sort(function(a,b){ return b[0]-a[0]||a[1]-b[1]; });
    for(var k=0;k<order.length&&left>0;k++,left--) result[order[k][1]]+=1;
    return result.map(function(c){ return c/100; });
  }
  var range=box.querySelector('#cv-n'), centsOut=box.querySelector('#cv-cents output');
  function cents(){
    var n=+range.value, parts=splitByWeights(20,Array(n).fill(1)), hi=parts[0], lo=parts[n-1], many=parts.filter(function(p){ return p===hi; }).length, plain=Math.round(2000/n)*n/100;
    box.querySelectorAll('#cv-cents label b').forEach(function(b){ b.textContent=n; });
    var who=hi===lo?(en()?'Everyone pays '+eur(hi):'Todos pagan '+eur(hi)):(en()?many+' pay '+eur(hi)+' and '+(n-many)+(n-many===1?' pays ':' pay ')+eur(lo):many+(many===1?' paga ':' pagan ')+eur(hi)+' y '+(n-many)+(n-many===1?' paga ':' pagan ')+eur(lo));
    var end=plain===20?(en()?'Here rounding would have worked too.':'Aquí también habría cuadrado redondeando.'):(en()?'It adds up to €20.00. Rounding each part would give '+eur(plain)+'.':'Suma 20,00 €. Redondeando cada parte saldrían '+eur(plain)+'.');
    centsOut.innerHTML='<b>'+who+'</b>'+end;
  }
  range.addEventListener('input',cents);

  /* Two secrets */
  var secretBtn=box.querySelector('#cv-secrets .try button'), secretOut=box.querySelector('#cv-secrets output'), secret=null, E=new TextEncoder();
  async function deriveSecrets(username,password){
    var c=crypto.subtle, AES={name:'AES-GCM',length:256}, material=await c.importKey('raw',E.encode(password),'PBKDF2',false,['deriveBits']);
    var master=await c.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:E.encode('mis-loterias:v2:'+username),iterations:600000},material,256);
    var root=await c.importKey('raw',master,'HKDF',false,['deriveBits','deriveKey']);
    var branch=function(use){ return {name:'HKDF',hash:'SHA-256',salt:new Uint8Array(),info:E.encode('mis-loterias:'+use)}; };
    var key=await c.deriveKey(branch('encrypt'),root,AES,false,['encrypt','decrypt']);
    return {key:key, login:btoa(String.fromCharCode.apply(null,new Uint8Array(await c.deriveBits(branch('login'),root,256))))};
  }
  function secrets(){
    if(!secret) return;
    secretOut.innerHTML=(en()?'<b>Sent to Supabase</b>':'<b>Se envía a Supabase</b>')+'<code>'+secret.login.slice(0,24)+'…</code>'+
      (en()?'<b>Stays on the phone</b>Ask the browser to reveal the key and it refuses: ':'<b>Se queda en el móvil</b>Si le pides al navegador que enseñe la clave, se niega: ')+'<code>'+secret.refusal+'</code>';
  }
  if(!(window.crypto&&crypto.subtle)) secretBtn.parentNode.hidden=true;
  secretBtn.addEventListener('click',async function(){
    secretBtn.disabled=true;
    try{ var s=await deriveSecrets('demo','gato-sol-lunes'), refusal='';
      try{ await crypto.subtle.exportKey('raw',s.key); }catch(e){ refusal=e.name; }
      secret={login:s.login,refusal:refusal}; secrets();
    }catch(e){ secretOut.textContent=en()?'This browser can’t do it.':'Este navegador no puede hacerlo.'; }
    secretBtn.disabled=false;
  });

  /* Two phones: the same decision as mergeKind(), with one ticket */
  var mergeOut=box.querySelector('#cv-merge output');
  C.pick('#cv-merge .pick',function(b){
    var item={updatedAt:1005}, deletedAt=+b.dataset.t, stays=!deletedAt||item.updatedAt>deletedAt;
    mergeOut.innerHTML=stays?(en()?'<b>The ticket stays</b>Your change came later, so it’s kept on both phones.':'<b>El boleto se queda</b>Tu cambio es posterior, así que se conserva en los dos móviles.')
      :(en()?'<b>The ticket is deleted</b>The deletion came later, so it disappears from both phones.':'<b>El boleto se borra</b>El borrado es posterior, así que desaparece de los dos móviles.');
  });

  C.draw(cents); C.draw(secrets);
})();
