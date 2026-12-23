/* A taste of interactive-study-guide: three levels, each one opened by answering the question of the previous one.
   The answers are on this same page (the rules of the watchdog and model-router, and the benchmark). */
(function(){
  var box=document.getElementById('level'); if(!box) return;
  function bi(a,b){ return '<span lang="es">'+a+'</span><span lang="en">'+b+'</span>'; }
  var Q=[
    {q:['¿Cuándo relanza una tarea el vigía?','When does the watchdog re-run a task?'],r:1,o:[['Siempre que falla, hasta que salga','Whenever it fails, until it works'],['Solo si falló por el límite de uso','Only if it failed because of the usage limit'],['Una vez al día, falle o no','Once a day, whether it fails or not']]},
    {q:['Al repartir, ¿qué no se delega?','When splitting work, what isn’t delegated?'],r:2,o:[['Sacar datos de facturas','Pulling data from invoices'],['Escribir un borrador','Writing a draft'],['Decidir cómo se organiza el proyecto','Deciding how the project is organised']]},
    {q:['¿Qué precio tuvo repartir el trabajo en la prueba?','What was the price of splitting the work in the test?'],r:0,o:[['Se dejó dos fallos','It missed two bugs'],['Tardó más','It took longer'],['Costó más dinero','It cost more money']]} ];
  var lv=0;
  function map(open){ return '<div class="map">'+Q.map(function(_,k){ return '<span class="'+(k<open?'on':'')+'">'+bi('Nivel '+(k+1),'Level '+(k+1))+(k<open?'':' 🔒')+'</span>'; }).join('')+'</div>'; }
  function show(focus){ var q=Q[lv];
    box.innerHTML=map(lv+1)+'<p tabindex="-1">'+bi(q.q[0],q.q[1])+'</p><div class="op"></div>';
    q.o.forEach(function(o,k){ var b=document.createElement('button'); b.type='button'; b.innerHTML=bi(o[0],o[1]); b.addEventListener('click',function(){
      if(k!==q.r){ b.className='no'; b.disabled=true; return; }
      b.className='si'; [].forEach.call(box.querySelectorAll('.op button'),function(x){ x.disabled=true; if(x!==b) x.classList.add('off'); });
      var last=lv===Q.length-1; if(!last) box.querySelector('.map').outerHTML=map(lv+2);
      var d=document.createElement('div'); d.className='nxt'; d.setAttribute('role','status');
      d.innerHTML='<b>'+(last?bi('¡Los tres niveles, superados!','All three levels cleared!'):bi('¡Nivel '+(lv+2)+' abierto!','Level '+(lv+2)+' unlocked!'))+'</b><button type="button">'+(last?bi('Volver a empezar','Start again'):bi('Ir al nivel '+(lv+2),'Go to level '+(lv+2)))+'</button>';
      d.querySelector('button').addEventListener('click',function(){ lv=last?0:lv+1; show(true); }); box.appendChild(d);
    }); box.querySelector('.op').appendChild(b); });
    if(focus) box.querySelector('p').focus({preventScroll:true}); }
  show(false);
})();
