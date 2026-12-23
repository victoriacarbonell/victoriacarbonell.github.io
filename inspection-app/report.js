/* A miniature of the inspection form: three of its fields, the check on the file number (XXXX/yy, as in the real form)
   and a sample report that fills itself in. Made-up data; the document is an example, not a laboratory report. */
(function(){
  var root=document.getElementById('rep'); if(!root) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var O={type:[['Ruleta','Roulette'],['Monopuesto','Single-player'],['Multipuesto','Multi-player']],reg:[['Región de Murcia','Región de Murcia'],['Castilla-La Mancha','Castilla-La Mancha'],['Comunitat Valenciana','Comunitat Valenciana']]};
  var st={type:null,reg:null,exp:''}, last={}, paper=root.querySelector('.paper2'), send=root.querySelector('.send'), inp=root.querySelector('#exp'), hint=root.querySelector('#exph');
  function bi(a,b){ return '<span lang="es">'+a+'</span><span lang="en">'+b+'</span>'; }
  var step=0, form=root.querySelector('form');
  function go(k){ step=k; [].forEach.call(form.querySelectorAll('[data-s]'),function(e){ e.classList.toggle('now',+e.dataset.s===k); }); form.querySelector('.st').innerHTML=bi('Pregunta '+(k+1)+' de 3','Question '+(k+1)+' of 3'); form.querySelector('.bk').hidden=!k; }
  form.querySelector('.bk').addEventListener('click',function(){ go(step-1); });
  function good(){ return /^\d{4}\/\d{2}$/.test(st.exp); }
  Object.keys(O).forEach(function(k){ var w=root.querySelector('[data-f="'+k+'"]'); O[k].forEach(function(o,i){ var b=document.createElement('button'); b.type='button'; b.setAttribute('aria-pressed','false'); b.innerHTML=bi(o[0],o[1]); b.addEventListener('click',function(){ st[k]=i; [].forEach.call(w.children,function(x,j){ x.setAttribute('aria-pressed',String(j===i)); }); draw(); setTimeout(function(){ go(k==='type'?1:2); },reduce?0:650); }); w.appendChild(b); }); });
  function row(k,es,en,v){ var fresh=v&&last[k]!==v; last[k]=v; return '<div><dt>'+bi(es,en)+'</dt><dd class="'+(v?(fresh?'new':''):'e')+'">'+(v||'')+'</dd></div>'; }
  function draw(){ var t=st.type===null?'':bi(O.type[st.type][0],O.type[st.type][1]), r=st.reg===null?'':bi(O.reg[st.reg][0],O.reg[st.reg][1]), ok=t&&r&&good();
    paper.className='paper2'; paper.innerHTML='<span class="ej">'+bi('Ejemplo','Sample')+'</span><h2>'+bi('Informe de ensayo','Test report')+'</h2><dl>'+row('t','Tipo de máquina','Type of machine',t)+row('r','Comunidad autónoma','Region',r)+row('e','Expediente','File',good()?st.exp:'')+'</dl>'+(ok?'<p>'+bi('Datos comprobados. Listo para enviar.','Data checked. Ready to send.')+'</p>':'');
    send.disabled=!ok; send.hidden=false; }
  function typed(){ st.exp=inp.value.trim(); var g=good(), n=st.exp.length; inp.classList.remove('bad','ok');
    if(!n) hint.innerHTML=bi('Cuatro cifras, barra y año. Prueba también a escribirlo mal.','Four digits, a slash and the year. Try getting it wrong too.');
    else if(g){ inp.classList.add('ok'); hint.innerHTML=bi('Correcto.','Correct.'); }
    else if(n>=6){ inp.offsetWidth; inp.classList.add('bad'); hint.innerHTML=bi('Así no pasa: tiene que ser como 0123/25.','That won’t do: it has to look like 0123/25.'); }
    else hint.innerHTML=bi('Sigue: 0123/25','Keep going: 0123/25');
    inp.setAttribute('aria-invalid',String(n>=6&&!g)); draw(); }
  inp.addEventListener('input',typed); [].forEach.call(root.querySelectorAll('.try button'),function(b){ b.addEventListener('click',function(){ inp.value=b.dataset.v; typed(); }); });
  root.querySelector('form').addEventListener('submit',function(e){ e.preventDefault(); });
  send.addEventListener('click',function(){ send.disabled=true; paper.classList.add('go'); try{ if(window.goatcounter&&goatcounter.count) goatcounter.count({path:'tfg-report-sent',event:true}); }catch(e){}
    setTimeout(function(){ send.hidden=true; paper.className='paper2 sent'; paper.innerHTML='<b>'+bi('Enviado','Sent')+'</b><p>'+bi('En la aplicación, el PDF ya estaría en el correo del cliente. Nadie ha tenido que redactarlo.','In the app, the PDF would already be in the client’s inbox. Nobody had to write it.')+'</p><button type="button">'+bi('Hacer otro','Do another')+'</button>';
      paper.querySelector('button').addEventListener('click',function(){ st={type:null,reg:null,exp:''}; last={}; inp.value=''; [].forEach.call(root.querySelectorAll('.opts button'),function(b){ b.setAttribute('aria-pressed','false'); }); typed(); go(0); }); },reduce?0:750); });
  typed(); go(0);
  var n=document.querySelector('[data-count]'); if(n&&!reduce) new IntersectionObserver(function(e,o){ if(!e[0].isIntersecting) return; o.disconnect(); var t0=performance.now(); (function f(t){ var q=Math.min(1,Math.max(0,(t-t0)/1100)); n.textContent=Math.round(10*(1-Math.pow(1-q,3))); if(q<1) requestAnimationFrame(f); })(t0); },{threshold:.5}).observe(n);
})();
