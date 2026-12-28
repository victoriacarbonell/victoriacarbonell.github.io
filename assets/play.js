/* Play layer for the project pages: a large "next project" card, a toast when the page has been read to the end
   and an achievement once every project page has been read. Adds its own elements. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  /* Drawing order (PL-01 … PL-10), the same as each page's pager */
  var P = [
    {dir:'logistics-control-dashboard', id:'logistics', es:'Logistics Control Dashboard', en:'Logistics Control Dashboard', og:'pl-01'},
    {dir:'mcp-connectors', id:'mcp', es:'Conectores MCP para Claude', en:'MCP connectors for Claude', og:'pl-02'},
    {dir:'claude-skills', id:'skills', es:'Skills para Claude', en:'Skills for Claude', og:'pl-03'},
    {dir:'nutri-app', id:'nutri', es:'NutriApp', en:'NutriApp', og:'pl-04'},
    {dir:'inspection-app', id:'tfg', es:'Inspecciones en un laboratorio ISO 17025', en:'Inspections in an ISO 17025 laboratory', og:'pl-05'},
    {dir:'machine-vision', id:'vision', es:'Inspección de piezas con visión artificial', en:'Machine vision part inspection', og:'pl-06'},
    {dir:'llm-comparison', id:'llm', es:'Modelos base, instruct y de razonamiento', en:'Base, instruct and reasoning models', og:'pl-07'},
    {dir:'lottery-tracker', id:'loterias', es:'Loterías compartidas, todo el año', en:'Shared lottery tickets, all year round', og:'pl-08'},
    {dir:'candela-finance', id:'candela', es:'Candela, tus gastos como la bolsa', en:'Candela, your spending as a stock market', og:'pl-09'},
    {dir:'my-places', id:'places', es:'Los sitios que te recomiendan, en un mapa', en:'The places people recommend, on a map', og:'pl-10'}
  ];
  var parts = location.pathname.split('/').filter(Boolean), dir = parts[parts.length-1];
  var idx = -1; P.forEach(function(p,i){ if(p.dir===dir) idx=i; });
  if(idx<0) return;
  var me = P[idx], next = P[idx+1];

  var store = { get:function(k,d){ try{ var v=localStorage.getItem('reels.'+k); return v?JSON.parse(v):d; }catch(e){ return d; } },
                set:function(k,v){ try{ localStorage.setItem('reels.'+k, JSON.stringify(v)); }catch(e){} } };
  function gc(path){ try{ if(window.goatcounter && window.goatcounter.count) window.goatcounter.count({path:path, event:true}); }catch(e){} }
  function en(){ return root.lang==='en'; }
  function bi(es, enText){ return '<span lang="es">'+es+'</span><span lang="en">'+enText+'</span>'; }
  function q(){ return en() ? '?lang=en' : ''; }

  /* Toast and confetti */
  var toastEl=document.createElement('div'); toastEl.className='pl-toast'; toastEl.setAttribute('role','status'); document.body.appendChild(toastEl);
  var tT; function toast(html, medal){ toastEl.innerHTML=(medal?'<span class="medal">'+medal+'</span>':'')+'<span>'+html+'</span>'; toastEl.classList.add('show'); clearTimeout(tT); tT=setTimeout(function(){ toastEl.classList.remove('show'); },2800); }
  function confetti(n){
    if(reduce) return;
    var cv=document.createElement('canvas'); cv.className='pl-confetti'; document.body.appendChild(cv);
    var cx=cv.getContext('2d'), dpr=devicePixelRatio||1; cv.width=innerWidth*dpr; cv.height=innerHeight*dpr; cx.setTransform(dpr,0,0,dpr,0,0);
    var cols=['#E84C88','#1B2433','#5B6475','#F5F6F8'], ps=[];
    for(var i=0;i<n;i++) ps.push({x:innerWidth/2+(Math.random()-.5)*140, y:innerHeight*.4, vx:(Math.random()-.5)*14, vy:-Math.random()*14-4, r:Math.random()*6.3, vr:(Math.random()-.5)*.4, w:4+Math.random()*5, h:8+Math.random()*6, c:cols[i%4], l:0});
    (function tick(){ cx.clearRect(0,0,innerWidth,innerHeight);
      ps=ps.filter(function(p){ p.l++; p.vy+=.35; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; cx.save(); cx.translate(p.x,p.y); cx.rotate(p.r); cx.fillStyle=p.c; cx.fillRect(-p.w/2,-p.h/2,p.w,p.h); cx.restore(); return p.y<innerHeight+40 && p.l<240; });
      if(ps.length) requestAnimationFrame(tick); else cv.remove(); })();
  }

  /* Pages read (kept in this browser only) */
  var done=store.get('read',{});
  function readCount(){ return Object.keys(done).filter(function(k){ return P.some(function(p){ return p.id===k; }); }).length; }
  /* Next project card, before the pager */
  var pager=document.querySelector('.pager');
  if(pager){
    var target = next || {id:'fin', es:'Resumen y contacto', en:'Summary and contact', og:'reels'};
    var href = next ? '../'+next.dir+'/' : '../#fin';
    var card=document.createElement('a'); card.className='pl-next'; card.href=href;
    var bars=''; for(var i=0;i<P.length;i++) bars+='<i class="'+(i<=idx?'s':'')+(i===idx+1?' c':'')+'"></i>';
    card.innerHTML='<span class="tx"><span class="bars" aria-hidden="true">'+bars+'</span>'+
      '<span class="k">'+bi('siguiente proyecto · <b>'+target.og.toUpperCase()+'</b>', 'next project · <b>'+target.og.toUpperCase()+'</b>')+'</span>'+
      '<strong>'+bi(target.es, target.en)+'</strong>'+
      '<span class="go">'+bi('Siguiente','Next')+' <i>→</i></span></span>'+
      (next ? '<span class="im"><img src="../img/og/'+next.og+'.png?v=3" alt="" loading="lazy" decoding="async"></span>' : '<span class="im"><img src="../img/og/reels.png" alt="" loading="lazy" decoding="async"></span>');
    if(!next) card.querySelector('.k').innerHTML=bi('fin del recorrido','end of the tour');
    card.addEventListener('click', function(){ gc('project-next-'+me.id); });
    card.addEventListener('click', function(){ if(!next) card.href='../'+q()+'#fin'; else card.href='../'+next.dir+'/'+q(); });
    pager.parentNode.insertBefore(card, pager);
  }

  /* Read to the end: toast with progress, achievement when every project has been read */
  var fired=false;
  function check(){
    if(fired) return;
    var max=document.documentElement.scrollHeight-innerHeight;
    var nx=document.body.classList.contains('case') && document.querySelector('.pl-next');
    if(nx ? nx.getBoundingClientRect().top>innerHeight*.75 : max>0 && scrollY/max<0.85) return;
    fired=true; var first=!done[me.id]; done[me.id]=true; store.set('read',done);
    if(!first) return;
    var n=readCount(); gc('project-read-'+me.id);
    if(n>=P.length){ confetti(150); toast(en()?'Achievement unlocked<small>You read every project</small>':'Logro desbloqueado<small>Has leído todos los proyectos</small>','100%'); gc('project-read-all'); }
    else toast(en()?'Project read<small>'+n+' of '+P.length+' · the next one is just below</small>':'Proyecto leído<small>'+n+' de '+P.length+' · el siguiente, justo debajo</small>', n+'/'+P.length);
  }
  addEventListener('scroll', check, {passive:true});
  setTimeout(check, 1200);

  /* Keyboard: N opens the next project */
  document.addEventListener('keydown', function(e){
    if(e.altKey||e.ctrlKey||e.metaKey) return;
    if(e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
    if((e.key==='n'||e.key==='N') && pager){ var c=document.querySelector('.pl-next'); if(c) c.click(); }
  });
})();
