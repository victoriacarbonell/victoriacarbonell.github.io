/* "Who would you give it to?": six tasks to hand out between models. The right answers are the rules in
   model-router/SKILL.md, sections 1 (activation) and 2 (split and assign); the tasks are examples of ours. */
(function(){
  var root=document.getElementById('deal'); if(!root) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var M=[['Haiku','rápido y barato','fast and cheap'],['Sonnet','equilibrado','balanced'],['Opus','el que reparte','the one in charge']];
  var Q=[
    ['Sacar la fecha y el importe de 50 facturas','Pull the date and amount from 50 invoices',0,'Extraer datos es mecánico y está bien definido. No hace falta más.','Extracting data is mechanical and well defined. Nothing bigger is needed.'],
    ['Escribir el primer borrador de un informe','Write the first draft of a report',1,'Los borradores y la mayor parte del código van a Sonnet.','Drafts and most of the code go to Sonnet.'],
    ['Decidir cómo se organiza el proyecto','Decide how the project is organised',2,'El diseño y las decisiones no se delegan: se quedan con quien ve el conjunto.','Design and decisions aren’t delegated: they stay with whoever sees the whole picture.'],
    ['Cambiar el nombre a 200 archivos con la misma regla','Rename 200 files with the same rule',0,'Mucho volumen, cero dudas. Para Haiku.','Lots of volume, no doubts. One for Haiku.'],
    ['Contestar una duda rápida','Answer a quick question',2,'Trampa: explicárselo a otro modelo cuesta más que contestar. En tareas pequeñas la skill ni se activa.','A trick one: explaining it to another model costs more than answering. On small tasks the skill doesn’t even activate.'],
    ['Escribir las pruebas automáticas','Write the automated tests',1,'Trabajo con criterio claro y bastante código: Sonnet.','Clear criteria and a fair amount of code: Sonnet.'] ];
  var card=root.querySelector('.cardz'), piles=root.querySelector('.piles'), i=0, hits=0, busy=false;
  function bi(a,b){ return '<span lang="es">'+a+'</span><span lang="en">'+b+'</span>'; }
  M.forEach(function(m,k){ var b=document.createElement('button'); b.type='button'; b.innerHTML='<b>'+m[0]+'</b><span>'+bi(m[1],m[2])+'</span><div class="got" aria-hidden="true"></div>'; b.addEventListener('click',function(){ pick(k); }); piles.appendChild(b); });
  function lock(v){ busy=v; [].forEach.call(piles.children,function(b){ b.disabled=v; }); }
  function show(){ [].forEach.call(piles.children,function(b){ b.classList.remove('right'); }); lock(false); var q=Q[i];
    card.innerHTML='<div class="c"><small>'+bi('Tarea '+(i+1)+' de '+Q.length,'Task '+(i+1)+' of '+Q.length)+'</small><strong>'+bi(q[0],q[1])+'</strong><small>'+bi('Elige abajo quién la hace','Choose below who does it')+'</small></div>'; }
  function pick(k){ if(busy) return; lock(true); var q=Q[i], ok=k===q[2]; if(ok) hits++;
    var c=card.firstChild; c.classList.add('fly'); c.style.transform='translate('+(k-1)*33+'%,150px) scale(.25)';
    setTimeout(function(){ var g=document.createElement('i'); g.textContent=ok?'✓':'✗'; if(!ok) g.className='x'; piles.children[k].lastChild.appendChild(g); piles.children[q[2]].classList.add('right');
      card.innerHTML='<div class="c v '+(ok?'ok':'')+'"><b>'+(ok?bi('Igual que la skill','Same as the skill'):bi('La skill elegiría '+M[q[2]][0],'The skill would pick '+M[q[2]][0]))+'</b><p>'+bi(q[3],q[4])+'</p><button type="button">'+(i<Q.length-1?bi('Siguiente tarea','Next task'):bi('Ver el resultado','See the result'))+'</button></div>';
      var n=card.querySelector('button'); n.addEventListener('click',function(){ i++; if(i<Q.length) show(); else end(); }); n.focus({preventScroll:true}); },reduce?0:330); }
  function end(){ [].forEach.call(piles.children,function(b){ b.classList.remove('right'); }); gc('skills-deal-'+hits);
    card.innerHTML='<div class="c v ok"><b>'+bi('Coincides en '+hits+' de '+Q.length,'You match on '+hits+' of '+Q.length)+'</b><p>'+bi('Lo mecánico, al modelo barato. Lo que exige criterio, al que ve el conjunto. ¿Y ahorra de verdad? Baja y lo ves.','Mechanical work goes to the cheap model. Judgment stays with the one that sees everything. Does it really save money? Scroll down and see.')+'</p><button type="button">'+bi('Repartir otra vez','Deal again')+'</button></div>';
    card.querySelector('button').addEventListener('click',function(){ i=0; hits=0; [].forEach.call(piles.children,function(b){ b.lastChild.innerHTML=''; }); show(); }); }
  function gc(p){ try{ if(window.goatcounter&&window.goatcounter.count) window.goatcounter.count({path:p,event:true}); }catch(e){} }
  show();
})();
