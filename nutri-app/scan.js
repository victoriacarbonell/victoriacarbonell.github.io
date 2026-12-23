/* "Scan the plate": a prepared example of the app's photo flow, with no AI call. As in the app, each food comes with
   grams and values per 100 g, and the page only multiplies (scaleMacros and sumMacros in lib/shared/src/nutrition.ts).
   The day it is added to is the one in the "Hoy" screenshot: 1356 kcal eaten, 831 left. */
(function(){
  var root=document.getElementById('scan'); if(!root) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EATEN=1356, LEFT=831;
  var F=[ {k:'chicken', es:'Pollo a la plancha', en:'Grilled chicken', g0:150, max:250, v:[165,31,0,3.6], x:31, y:70},
          {k:'rice', es:'Arroz blanco', en:'White rice', g0:120, max:200, v:[130,2.7,28.2,.3], x:68, y:21},
          {k:'broccoli', es:'Brócoli', en:'Broccoli', g0:80, max:200, v:[34,2.8,7,.4], x:64, y:83} ];
  function $(s){ return root.querySelector(s); }
  var cam=$('.cam'), shoot=$('.shoot'), tags=$('.tags3'), res=$('.res'), rows=$('.rows'), ring=$('.ring'), busy=false, run=0;
  function en(){ return document.documentElement.lang==='en'; }
  function bi(a,b){ return '<span lang="es">'+a+'</span><span lang="en">'+b+'</span>'; }
  function total(i){ return F.reduce(function(a,f){ return a+f.v[i]*f.g/100; },0); }
  F.forEach(function(f){ f.el=$('[data-food="'+f.k+'"]'); f.g=f.g0;
    var r=document.createElement('div'); r.className='row';
    r.innerHTML='<label for="g-'+f.k+'">'+bi(f.es,f.en)+'</label><output for="g-'+f.k+'"></output><input id="g-'+f.k+'" type="range" min="0" max="'+f.max+'" step="5" value="'+f.g0+'">';
    f.out=r.querySelector('output'); f.inp=r.querySelector('input'); rows.appendChild(r);
    f.inp.addEventListener('input',function(){ f.g=+f.inp.value; draw(); }); });
  function draw(){
    F.forEach(function(f){ f.el.style.transform='scale('+Math.sqrt(f.g/f.g0)+')'; f.out.textContent=f.g+' g · '+Math.round(f.v[0]*f.g/100)+' kcal'; f.inp.setAttribute('aria-valuetext',f.out.textContent); if(f.tag) f.tag.textContent=f.g+' g'; });
    ['kcal','prot','carb','fat'].forEach(function(k,i){ $('[data-'+k+']').textContent=Math.round(total(i)); });
  }
  function count(el,a,b,ms){ if(reduce){ el.textContent=b; return; } var t0=performance.now(), me=run; (function f(t){ if(me!==run) return; var p=Math.min(1,Math.max(0,(t-t0)/ms)), e=1-Math.pow(1-p,3); el.textContent=Math.round(a+(b-a)*e); if(p<1) requestAnimationFrame(f); })(t0); }
  shoot.addEventListener('click',function(){
    if(busy) return; busy=true; shoot.hidden=true; cam.classList.add('on'); var wait=reduce?0:1700;
    F.forEach(function(f,i){ setTimeout(function(){ var s=document.createElement('span'); s.style.left=f.x+'%'; s.style.top=f.y+'%'; s.innerHTML=bi(f.es,f.en)+'<b>'+f.g+' g</b>'; f.tag=s.querySelector('b'); tags.appendChild(s); }, wait*(.45+i*.25)); });
    setTimeout(function(){ cam.classList.remove('on'); res.hidden=false; draw(); count($('[data-kcal]'),0,Math.round(total(0)),800); busy=false; gc('nutri-scan'); }, wait*1.05);
  });
  $('.add').addEventListener('click',function(){
    run++; draw(); var k=Math.round(total(0)), v=$('.ring .v'), day=EATEN+LEFT;
    ring.hidden=false; v.style.strokeDashoffset=100-EATEN/day*100; v.getBoundingClientRect();
    v.style.strokeDashoffset=100-(EATEN+k)/day*100; count($('[data-left]'),LEFT,LEFT-k,1000);
    res.hidden=true; tags.innerHTML=''; F.forEach(function(f){ f.tag=null; });
    var r=cam.getBoundingClientRect(); if(r.top<0) cam.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
    $('.again').focus({preventScroll:true});
  });
  $('.again').addEventListener('click',function(){ run++; F.forEach(function(f){ f.g=f.g0; f.inp.value=f.g0; }); draw(); ring.hidden=true; shoot.hidden=false; shoot.focus({preventScroll:true}); });
  function gc(p){ try{ if(window.goatcounter&&window.goatcounter.count) window.goatcounter.count({path:p,event:true}); }catch(e){} }
  draw();
})();
