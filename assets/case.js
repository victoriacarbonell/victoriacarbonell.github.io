/* Case-study pages: draggable live comparison, scroll story and a back link that remembers which portfolio
   (reels or classic) the visitor came from. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Back link: the reels by default, the classic view when the visit started there */
  var from=null;
  try{
    var r=document.referrer && new URL(document.referrer);
    if(r && r.origin===location.origin){ var p=r.pathname; if(/\/classic\/(index\.html)?$/.test(p)) from='classic'; else if(p==='/'||p==='/index.html') from='reels'; }
    if(from) sessionStorage.setItem('from',from); else from=sessionStorage.getItem('from');
  }catch(e){}
  if(from==='classic') document.querySelectorAll('a[data-back]').forEach(function(a){ a.href='../classic/#proyectos'; });

  /* A photo that fails on a weak connection is asked for again, twice at most */
  document.querySelectorAll('.layers img, .setup img, .rail img').forEach(function(i){
    var n=0, src=i.getAttribute('src'); if(/^data:/.test(src)) return;
    function again(){ if(n++<2) setTimeout(function(){ i.src=src+'?r='+n; },1200*n); }
    i.addEventListener('error',again); if(i.loading!=='lazy' && i.complete && !i.naturalWidth) again();
  });

  /* Recordings: they play only while they are on screen; a tap pauses them */
  document.querySelectorAll('video[data-auto]').forEach(function(v){
    var held=false; if(reduce){ v.controls=true; return; }
    v.addEventListener('click',function(){ held=!v.paused; if(held) v.pause(); else v.play().catch(function(){}); });
    new IntersectionObserver(function(e){ if(e[0].isIntersecting){ if(!held) v.play().catch(function(){ v.controls=true; }); } else v.pause(); },{threshold:.35}).observe(v);
  });

  /* Live comparison */
  document.querySelectorAll('.live').forEach(function(box){
    var v=box.querySelector('video'), c=box.querySelector('canvas'), x=c.getContext('2d'), bar=box.querySelector('.bar'), l=box.querySelector('.l'), rr=box.querySelector('.r');
    var s=.5, touched=false, vis=false, ready=false, t0=performance.now();
    var poster=new Image(); poster.onload=function(){ if(!ready) draw(poster, poster.naturalWidth, poster.naturalHeight); }; poster.src=v.dataset.poster;
    function draw(src,w,h){ var H=h/2, W=c.width, K=c.height, k=Math.round(W*s);
      x.drawImage(src,0,0,w,H,0,0,W,K);
      if(k>0) x.drawImage(src,0,H,w*k/W,H,0,0,k,K); }
    function place(){ bar.style.left=s*100+'%'; l.style.opacity=s>.3?1:0; rr.style.opacity=s<.72?1:0; box.setAttribute('aria-valuenow',Math.round(s*100)); }
    function paint(){ if(v.readyState>1){ ready=true; draw(v,v.videoWidth,v.videoHeight); } else if(poster.complete&&poster.naturalWidth) draw(poster,poster.naturalWidth,poster.naturalHeight); }
    function loop(now){ if(!vis) return; if(!touched && !reduce){ s=.5+.34*Math.sin((now-t0)/1500); place(); } paint(); requestAnimationFrame(loop); }
    new IntersectionObserver(function(e){ var was=vis; vis=e[0].isIntersecting; if(vis){ if(!reduce) v.play().catch(function(){}); if(!was) requestAnimationFrame(loop); } else v.pause(); }).observe(box);
    function set(e){ var r=box.getBoundingClientRect(); s=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)); touched=true; place(); paint(); }
    var down=false;
    box.addEventListener('pointerdown',function(e){ down=true; try{ box.setPointerCapture(e.pointerId); }catch(_){} set(e); });
    box.addEventListener('pointermove',function(e){ if(down) set(e); });
    ['pointerup','pointercancel'].forEach(function(n){ box.addEventListener(n,function(){ down=false; }); });
    box.addEventListener('keydown',function(e){ var d={ArrowLeft:-.05,ArrowRight:.05}[e.key]; if(!d) return; e.preventDefault(); touched=true; s=Math.max(0,Math.min(1,s+d)); place(); paint(); });
    place();
  });

  /* Scroll story: each step after the first reveals its layer from left to right as the page scrolls */
  document.querySelectorAll('.story').forEach(function(st){
    var arts=[].slice.call(st.querySelectorAll('.steps2 article')), lay=[].slice.call(st.querySelectorAll('.layers [data-step]')), scan=st.querySelector('.scan2'), ticks=st.querySelector('.ticks'), n=arts.length, q=false;
    st.style.setProperty('--n',n); ticks.innerHTML=arts.map(function(){ return '<i><b></b></i>'; }).join('');
    function upd(){ q=false; var r=st.getBoundingClientRect(), span=r.height-innerHeight, p=Math.max(0,Math.min(1,-r.top/span))*n, i=Math.min(n-1,Math.floor(p)), sx=-1;
      arts.forEach(function(a,k){ a.classList.toggle('on',k===i); a.classList.toggle('past',k<i); a.setAttribute('aria-hidden',k!==i); ticks.children[k].firstChild.style.transform='scaleX('+Math.max(0,Math.min(1,p-k))+')'; });
      lay.forEach(function(e){ var k=+e.dataset.step, w=Math.max(0,Math.min(1,(p-k)/.55)); e.style.clipPath='inset(0 '+(100-w*100)+'% 0 0)'; if(w>0&&w<1) sx=w; });
      scan.style.opacity=sx<0?0:1; if(sx>=0) scan.style.left=sx*100+'%'; }
    function ask(){ if(!q){ q=true; requestAnimationFrame(upd); } }
    addEventListener('scroll',ask,{passive:true}); addEventListener('resize',ask); upd();
  });
})();
