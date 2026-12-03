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
      if(e.isIntersecting){ io.unobserve(e.target); e.target.classList.add('fx-lift'); e.target.addEventListener('animationend',function(){ e.target.classList.remove('fx-lift'); },{once:true}); }
    }); }, {threshold:.15});
    $$('section.panel, .hero, .demo, .shots .shot, .feature').forEach(function(el){
      if(el.getBoundingClientRect().top > innerHeight) io.observe(el);
    });
  }
})();

/* Second motion layer: title decode, section underlines, staggered entrances, tilt, magnetic buttons,
   and one moment per page (typed file tree, benchmark bars, process flow, scan line, typed answers).
   Content is complete at rest; only elements that start below the fold are hidden until they come in. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(pointer: fine)').matches;
  if(reduce) return;
  var $$ = function(s,c){ return [].slice.call((c||document).querySelectorAll(s)); };
  var IO = 'IntersectionObserver' in window;
  function seen(el, fn, margin){
    if(!IO){ fn(); return; }
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ io.disconnect(); fn(); } }); },{rootMargin:margin||'0px 0px -12% 0px'});
    io.observe(el);
  }
  function below(el){ return el.getBoundingClientRect().top > innerHeight*0.92; }
  function visible(el){ return el.offsetParent!==null || getComputedStyle(el).display!=='none'; }

  /* Title decode: the visible text settles character by character. Each character keeps the width of its final
     glyph and words never break, so the scrambled title takes exactly the same space (no layout shift). */
  var h1=document.querySelector('h1');
  if(h1){
    var nodes=[]; (function walk(n){ [].forEach.call(n.childNodes,function(c){
      if(c.nodeType===3 && c.nodeValue.trim()) nodes.push(c);
      else if(c.nodeType===1 && getComputedStyle(c).display!=='none') walk(c);
    }); })(h1);
    var cells=[];
    nodes.forEach(function(n){
      var frag=document.createDocumentFragment(), wrap=document.createElement('span'); wrap.setAttribute('aria-hidden','true');
      n.nodeValue.split(/(\s+)/).forEach(function(part){
        if(!part) return;
        if(/^\s+$/.test(part)){ wrap.appendChild(document.createTextNode(part)); return; }
        var w=document.createElement('span'); w.style.whiteSpace='nowrap';
        part.split('').forEach(function(ch){ var c=document.createElement('span'); c.textContent=ch; c.style.display='inline-block'; w.appendChild(c); cells.push(c); });
        wrap.appendChild(w);
      });
      var label=document.createElement('span'); label.className='fx-sr'; label.textContent=n.nodeValue;
      frag.appendChild(label); frag.appendChild(wrap); n.parentNode.replaceChild(frag,n); n.fxWrap=wrap; n.fxLabel=label;
    });
    cells.forEach(function(c){ c.fx=c.textContent; c.style.width=c.getBoundingClientRect().width+'px'; c.style.textAlign='center'; c.style.overflow='hidden'; c.style.verticalAlign='bottom'; });
    var G='ABCDEFGHJKLMNPRSTVXZ#/<>=+0123456789', t0=performance.now()+250, D=1500, N=cells.length||1;
    (function tick(t){
      var p=Math.max(0,Math.min(1,(t-t0)/D));
      cells.forEach(function(c,i){ c.textContent = p>=i/N+.1 ? c.fx : G[(Math.random()*G.length)|0]; });
      if(p<1) requestAnimationFrame(tick);
      else nodes.forEach(function(n){ var t=document.createTextNode(n.fxLabel.textContent); n.fxWrap.parentNode.insertBefore(t,n.fxWrap); n.fxWrap.remove(); n.fxLabel.remove(); });
    })(t0);
  }

  /* Section headings: a short accent underline is drawn when the section comes in. */
  $$('.panel-head h2').forEach(function(h){ seen(h,function(){ h.classList.add('fx-on'); }); });

  /* Staggered entrances for the items of lists, grids and cards. */
  ['ul.list','.checks','.steps','.shots','.tests','.summary','.zones','.features','.facts','.md-grid'].forEach(function(sel){
    $$(sel).forEach(function(box){
      if(!visible(box) || !below(box)) return;
      var items=[].slice.call(box.children).filter(function(c){ return c.nodeType===1; });
      items.forEach(function(c){ c.classList.add('fx-pre'); });
      seen(box,function(){
        items.forEach(function(c,i){
          c.style.setProperty('--d', Math.min(i,10)*70+'ms');
          c.classList.remove('fx-pre'); c.classList.add('fx-in');
          c.addEventListener('animationend',function(){ c.classList.remove('fx-in'); },{once:true});
        });
      });
    });
  });

  /* Tilt on hover for screenshots and cards; magnetic main buttons. */
  if(fine){
    $$('.shot, .test, .feature').forEach(function(c){
      c.classList.add('fx-tilt');
      c.addEventListener('pointermove',function(e){
        var r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
        c.style.transform='perspective(900px) rotateX('+(-y*4).toFixed(2)+'deg) rotateY('+(x*5).toFixed(2)+'deg) translateY(-3px)';
        c.classList.add('fx-hover');
      });
      c.addEventListener('pointerleave',function(){ c.style.transform=''; c.classList.remove('fx-hover'); });
    });
    $$('.btn-main:not([aria-disabled="true"]), .links a').forEach(function(b){
      b.classList.add('fx-mag');
      b.addEventListener('pointermove',function(e){ var r=b.getBoundingClientRect(); b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.3).toFixed(1)+'px)'; });
      b.addEventListener('pointerleave',function(){ b.style.transform=''; });
    });
  }

  /* Skills: the file tree types itself line by line. */
  $$('.hero .tree').forEach(function(tr){
    tr.innerHTML = tr.innerHTML.split('\n').map(function(l,i){ return '<span class="fx-line" style="--d:'+(300+i*170)+'ms">'+l+'</span>'; }).join('\n');
    tr.classList.add('fx-typing');
  });

  /* Skills: benchmark bars grow when they come in. */
  $$('.fx-bench').forEach(function(b){ if(!below(b)) return; b.classList.add('fx-pre-bars'); seen(b,function(){ requestAnimationFrame(function(){ b.classList.remove('fx-pre-bars'); }); }); });

  /* Machine vision: a scan line sweeps the images once they are on screen. */
  $$('.fx-scan').forEach(function(s){
    $$('.zoom',s).forEach(function(z,i){ z.style.setProperty('--d', (i*450)+'ms'); });
    seen(s,function(){ s.classList.add('fx-live'); },'0px');
  });

  /* TFG: the process lights up step by step, then starts again. */
  $$('.fx-flow').forEach(function(f){
    var st=[].slice.call(f.children);
    seen(f,function(){
      var i=0;
      (function next(){
        st.forEach(function(s,k){ s.classList.toggle('on', k<=i); });
        f.style.setProperty('--f', (i/(st.length-1)).toFixed(3));
        i++;
        if(i<st.length) setTimeout(next, 800);
        else setTimeout(function(){ i=0; st.forEach(function(s){ s.classList.remove('on'); }); f.style.setProperty('--f',0); setTimeout(next,700); }, 3200);
      })();
    });
  });

  /* LLM comparison: each model's answer is typed when the tests come in. */
  $$('.tests').forEach(function(box){
    var typers=[];
    seen(box,function(){
      $$('.test',box).forEach(function(card,ci){
        $$('p',card).forEach(function(p){
          if(getComputedStyle(p).display==='none') return;
          var html=p.innerHTML, text=p.textContent, k=0, done=false;
          p.style.minHeight=p.offsetHeight+'px'; p.textContent=''; p.classList.add('fx-typed');
          var caret=document.createElement('span'); caret.className='fx-caret';
          function finish(){ if(done) return; done=true; p.innerHTML=html; p.style.minHeight=''; }
          typers.push(finish);
          setTimeout(function step(){
            if(done) return;
            k+=2; p.textContent=text.slice(0,k); p.appendChild(caret);
            if(k<text.length) setTimeout(step, 24); else finish();
          }, 400+ci*700);
        });
      });
    }, '0px 0px -20% 0px');
    $$('.lang-switch button').forEach(function(b){ b.addEventListener('click',function(){ typers.forEach(function(f){ f(); }); }); });
  });
})();
