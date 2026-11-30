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

  /* Image viewer: any <button class="zoom"> wrapping an <img> opens it large. */
  var dlg=document.getElementById('viewer');
  if(!dlg) return;
  var img=dlg.querySelector('img'), cap=dlg.querySelector('.caption');
  document.querySelectorAll('.zoom').forEach(function(b){
    b.addEventListener('click',function(){
      var i=b.querySelector('img'); img.src=i.currentSrc||i.src; img.alt=i.alt; cap.textContent=i.alt;
      if(!dlg.showModal){ window.open(img.src,'_blank'); return; }
      root.style.setProperty('--sbw',(innerWidth-root.clientWidth)+'px');
      dlg.showModal(); root.classList.add('viewer-open');
    });
  });
  dlg.addEventListener('click',function(e){ if(e.target===dlg) dlg.close(); });
  dlg.addEventListener('close',function(){ root.classList.remove('viewer-open'); });
})();
