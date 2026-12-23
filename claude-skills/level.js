/* A taste of interactive-study-guide: a level that opens when the checkpoint question is answered. */
(function(){
  var box=document.getElementById('level'); if(!box) return;
  function bi(a,b){ return '<span lang="es">'+a+'</span><span lang="en">'+b+'</span>'; }
  var O=[['Siempre que falla, hasta que salga','Whenever it fails, until it works',0],['Solo si falló por el límite de uso','Only if it failed because of the usage limit',1],['Una vez al día, falle o no','Once a day, whether it fails or not',0]];
  function map(n){ return '<div class="map">'+[1,2,3].map(function(k){ return '<span class="'+(k<=n?'on':'')+'">'+bi('Nivel '+k,'Level '+k)+(k<=n?'':' 🔒')+'</span>'; }).join('')+'</div>'; }
  box.innerHTML='<div class="mp">'+map(1)+'</div><p>'+bi('¿Cuándo relanza una tarea el vigía?','When does the watchdog re-run a task?')+'</p><div class="op"></div>';
  O.forEach(function(o){ var b=document.createElement('button'); b.type='button'; b.innerHTML=bi(o[0],o[1]); b.addEventListener('click',function(){
    if(!o[2]){ b.className='no'; b.disabled=true; return; }
    b.className='si'; [].forEach.call(box.querySelectorAll('.op button'),function(x){ x.disabled=true; }); box.querySelector('.mp').innerHTML=map(2); box.querySelector('p').innerHTML=bi('¡Nivel 2 abierto!','Level 2 unlocked!'); }); box.querySelector('.op').appendChild(b); });
  box.querySelector('p').setAttribute('aria-live','polite');
})();
