/* Demos of the code section: they follow the server's own functions (routes/ai.ts, routes/logs.ts, lib/auth.ts and
   lib/dates.ts, in its private repository). Nothing is sent and no AI is called. */
(function(){
  var C=window.codeBox; if(!C) return;
  var box=C.box, en=C.en;
  function out(id){ return box.querySelector('#cv-'+id+' output'); }
  function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;'); }

  /* AI reply: parseAiJson(), with a hand-written check of one food instead of the full Zod schema */
  var R={ok:'{"name": "Arroz", "estimatedGrams": 150, "caloriesPer100g": 130}',part:'{"name": "Arroz", "caloriesPer100g": 130}',text:'¡Qué buena pinta! Parece arroz.'};
  function parse(content){
    var d; try{ d=JSON.parse(content); }catch(e){ return 'json'; }
    return typeof d.name==='string'&&typeof d.estimatedGrams==='number'&&typeof d.caloriesPer100g==='number'?'ok':'schema';
  }
  C.pick('#cv-ai .pick',function(b){
    var c=R[b.dataset.v], r=parse(c), t={
      ok:[['200: pasa','Llega a la pantalla y puedes corregir los gramos.'],['200: accepted','It reaches the screen and you can correct the grams.']],
      schema:[['502: respuesta incompleta','Falta <code>estimatedGrams</code>. No se guarda nada.'],['502: incomplete reply','<code>estimatedGrams</code> is missing. Nothing is saved.']],
      json:[['502: no se puede leer','No es una ficha, es una frase. No se guarda nada.'],['502: can’t be read','It’s a sentence, not a form. Nothing is saved.']]}[r][en()?1:0];
    out('ai').innerHTML='<code>'+esc(c)+'</code><b>'+t[0]+'</b>'+t[1];
  });

  /* Sessions: createSession(), with the browser's own cryptography */
  var btn=box.querySelector('#cv-session .try button'), session=null;
  function drawSession(){
    if(!session) return;
    out('session').innerHTML='<b>'+(en()?'In the browser’s cookie':'En la cookie del navegador')+'</b><code>'+session.token+'</code><b>'+(en()?'In the database':'En la base de datos')+'</b><code>'+session.hash+'</code>';
  }
  if(!(window.crypto&&crypto.subtle)) btn.parentNode.hidden=true;
  btn.addEventListener('click',async function(){
    var token=btoa(String.fromCharCode.apply(null,crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    var h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)));
    session={token:token,hash:[].map.call(h,function(x){ return x.toString(16).padStart(2,'0'); }).join('')}; drawSession();
  });
  C.draw(drawSession);

  /* Midnight: the date in UTC against the date in Spain */
  C.pick('#cv-date .pick',function(b){
    var d=new Date(b.dataset.v), utc=d.toISOString().slice(0,10), local=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
    out('date').innerHTML='<b>'+(utc===local?(en()?'Both agree':'Coinciden'):(en()?'Before, it went to the day before':'Antes se iba al día anterior'))+'</b>toISOString(): <code>'+utc+'</code><br>'+(en()?'The phone’s date: ':'La fecha del móvil: ')+'<code>'+local+'</code>';
  });

  /* Two queries: one per kind (foods and recipes), however many entries there are */
  var range=box.querySelector('#cv-n');
  function queries(){
    var n=+range.value; box.querySelectorAll('#cv-query label b').forEach(function(b){ b.textContent=n; });
    out('query').innerHTML='<b>'+(en()?'2 queries at most':'2 consultas como mucho')+'</b>'+(en()?'One by one, it would take '+n+'.':'Una a una, harían falta '+n+'.');
  }
  range.addEventListener('input',queries); C.draw(queries);
})();
