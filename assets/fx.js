/* Motion layer for the project pages (see fx.css). Adds its own elements, so the pages need no extra markup. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(pointer: fine)').matches;
  var $ = function(s,c){ return (c||document).querySelector(s); };
  var $$ = function(s,c){ return [].slice.call((c||document).querySelectorAll(s)); };
  function add(cls, html){ var d=document.createElement('div'); d.className=cls; d.setAttribute('aria-hidden','true'); if(html) d.innerHTML=html; document.body.insertBefore(d, document.body.firstChild); return d; }

  /* Reading progress bar */
  var bar = add('fx-progress','<i></i>').firstChild;
  function onScroll(){
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max>0 ? (scrollY/max).toFixed(4) : 0);
  }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
  if(reduce) return;

  /* Title block traced on load, then the key phrase is underlined */
  if(window.CSS && CSS.registerProperty){ try{ CSS.registerProperty({name:'--u', syntax:'<percentage>', inherits:false, initialValue:'100%'}); }catch(e){} }
  var caj = $('.cajetin');
  if(caj && caj.animate){
    var ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'), rect=document.createElementNS(ns,'rect');
    svg.setAttribute('class','fx-trace'); svg.setAttribute('aria-hidden','true');
    rect.setAttribute('x','0'); rect.setAttribute('y','0'); rect.setAttribute('width','100%'); rect.setAttribute('height','100%');
    svg.appendChild(rect); caj.appendChild(svg);
    var per = 2*(caj.offsetWidth + caj.offsetHeight);
    rect.style.strokeDasharray = per; rect.style.opacity = 1;
    rect.animate([{strokeDashoffset:per},{strokeDashoffset:0}], {duration:2200, delay:150, easing:'cubic-bezier(.55,0,.25,1)', fill:'both'})
      .finished.then(function(){ rect.animate([{opacity:1},{opacity:0}], {duration:1000, delay:500, fill:'forwards'}); });
    $$('.thesis em').forEach(function(em){
      em.animate([{'--u':'0%'},{'--u':'100%'}], {duration:1200, delay:1400, easing:'cubic-bezier(.55,0,.25,1)', fill:'both'});
    });
  }

  /* Live grid and CAD readout, only over the empty background (never over text, panels or images) */
  if(fine){
    var EMPTY = 'html, body, main.sheet, .topbar, .pager';
    var hot = add('fx-hotgrid'), ro = add('fx-readout');
    addEventListener('pointermove', function(e){
      hot.style.setProperty('--cx', e.clientX+'px'); hot.style.setProperty('--cy', e.clientY+'px');
      var bare = e.target.matches && e.target.matches(EMPTY);
      hot.classList.toggle('on', bare); ro.classList.toggle('on', bare);
      if(!bare) return;
      ro.textContent = 'X '+String(Math.round(e.pageX/4)).padStart(4,'0')+' · Y '+String(Math.round(e.pageY/4)).padStart(4,'0')+' mm';
      var ox = e.clientX > innerWidth-170 ? -150 : 14;
      ro.style.transform = 'translate('+(e.clientX+ox)+'px,'+(e.clientY+16)+'px)';
    }, {passive:true});
    document.addEventListener('pointerleave', function(){ hot.classList.remove('on'); ro.classList.remove('on'); });
  }

  /* Panels lift into view as you scroll */
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){
      if(e.isIntersecting){ io.unobserve(e.target); e.target.classList.add('fx-lift'); }
    }); }, {threshold:.15});
    $$('section.panel, .hero, .demo, .shots .shot, .feature').forEach(function(el){
      if(el.getBoundingClientRect().top > innerHeight) io.observe(el);
    });
  }
})();
