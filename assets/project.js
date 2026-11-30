/* Project pages: language switch (shared with the home page) and image viewer. */
(function(){
  var root=document.documentElement;

  /* Language: same preference as the home page (localStorage "cv-lang", ?lang=, browser language).
     Title and description for each language come from data-title-es/en and data-desc-es/en on <html>. */
  function setLang(l){
    root.lang=l;
    var t=root.getAttribute('data-title-'+l); if(t) document.title=t;
    var dsc=root.getAttribute('data-desc-'+l), m=document.querySelector('meta[name="description"]'); if(dsc&&m) m.setAttribute('content',dsc);
    document.querySelectorAll('[data-alt-en]').forEach(function(e){
      if(e.dataset.altEs===undefined) e.dataset.altEs=e.getAttribute('alt');
      e.setAttribute('alt', l==='en'?e.dataset.altEn:e.dataset.altEs);
    });
    document.querySelectorAll('[data-label-en]').forEach(function(e){
      if(e.dataset.labelEs===undefined) e.dataset.labelEs=e.getAttribute('aria-label');
      e.setAttribute('aria-label', l==='en'?e.dataset.labelEn:e.dataset.labelEs);
    });
    document.querySelectorAll('.lang-switch button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.lang===l)); });
    try{ localStorage.setItem('cv-lang',l); }catch(e){}
  }
  document.querySelectorAll('.lang-switch button').forEach(function(b){ b.addEventListener('click',function(){ setLang(b.dataset.lang); }); });
  var start='es', q=new URLSearchParams(location.search).get('lang');
  if(q==='en'||q==='es'){ start=q; }
  else{ var saved=null; try{ saved=localStorage.getItem('cv-lang'); }catch(e){}
    if(saved==='en'||saved==='es'){ start=saved; } else if(!/^es\b/i.test(navigator.language||'es')){ start='en'; } }
  setLang(start);

  /* Image viewer: any <button class="zoom"> wrapping an <img> opens it large.
     Browse every image on the page without closing it: arrows, keyboard and swipe. */
  var dlg=document.getElementById('viewer');
  if(!dlg) return;
  var img=dlg.querySelector('img'), cap=dlg.querySelector('.caption'), form=dlg.querySelector('form');
  var zooms=[].slice.call(document.querySelectorAll('.zoom')), idx=0;
  var arrow=function(d){ return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'; };
  var stage=document.createElement('div'); stage.className='v-stage';
  img.parentNode.insertBefore(stage,img); stage.appendChild(img);
  function navBtn(cls,es,en,d){
    var b=document.createElement('button'); b.type='button'; b.className='v-nav '+cls;
    b.setAttribute('aria-label', root.lang==='en'?en:es); b.dataset.labelEs=es; b.dataset.labelEn=en;
    b.innerHTML=arrow(d); stage.appendChild(b); return b;
  }
  var prev=navBtn('prev','Imagen anterior','Previous image','m15 18-6-6 6-6'), next=navBtn('next','Imagen siguiente','Next image','m9 18 6-6-6-6');
  var count=document.createElement('span'); count.className='v-count'; count.setAttribute('aria-hidden','true');
  form.insertBefore(count, form.querySelector('button'));
  prev.hidden=next.hidden=zooms.length<2;

  function show(n){
    idx=(n+zooms.length)%zooms.length;
    var i=zooms[idx].querySelector('img');
    img.src=i.currentSrc||i.src; img.alt=i.alt; cap.textContent=i.alt;
    count.textContent=zooms.length>1?(idx+1)+' / '+zooms.length:'';
  }
  zooms.forEach(function(b,n){
    b.addEventListener('click',function(){
      show(n);
      if(!dlg.showModal){ window.open(img.src,'_blank'); return; }
      prev.setAttribute('aria-label', root.lang==='en'?prev.dataset.labelEn:prev.dataset.labelEs);
      next.setAttribute('aria-label', root.lang==='en'?next.dataset.labelEn:next.dataset.labelEs);
      root.style.setProperty('--sbw',(innerWidth-root.clientWidth)+'px');
      dlg.showModal(); root.classList.add('viewer-open');
    });
  });
  prev.addEventListener('click',function(){ show(idx-1); });
  next.addEventListener('click',function(){ show(idx+1); });
  dlg.addEventListener('keydown',function(e){
    if(zooms.length<2) return;
    if(e.key==='ArrowLeft'){ show(idx-1); e.preventDefault(); }
    if(e.key==='ArrowRight'){ show(idx+1); e.preventDefault(); }
  });
  var tx=null, ty=null;
  stage.addEventListener('touchstart',function(e){ if(e.touches.length===1){ tx=e.touches[0].clientX; ty=e.touches[0].clientY; } },{passive:true});
  stage.addEventListener('touchend',function(e){
    if(tx===null) return; var dx=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty; tx=null;
    if(zooms.length>1 && Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)) show(idx+(dx<0?1:-1));
  },{passive:true});
  dlg.addEventListener('click',function(e){ if(e.target===dlg) dlg.close(); });
  dlg.addEventListener('close',function(){ root.classList.remove('viewer-open'); });
})();
