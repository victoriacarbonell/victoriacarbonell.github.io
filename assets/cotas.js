/* Dimension lines (cotas): resting the pointer on a card, screenshot or figure draws its width and height in
   millimetres, like the dimensions on a technical drawing. Desktop only; purely decorative (aria-hidden). */
(function(){
  if(!(window.matchMedia && matchMedia('(pointer: fine)').matches)) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SEL = '.card, .stat, .shot, .test, .feature, .md-card, .projects a';
  var MM = 25.4/96;                 // CSS pixels to millimetres
  var css = document.createElement('style');
  css.textContent =
    '.cota{position:fixed; left:0; top:0; width:100vw; height:100vh; pointer-events:none; z-index:35; opacity:0; transition:opacity .25s}' +
    '.cota.on{opacity:1}' +
    '.cota svg{position:absolute; inset:0; width:100%; height:100%; overflow:visible}' +
    '.cota line{stroke:var(--muted); stroke-width:1}' +
    '.cota line.ext{stroke-dasharray:2 3; opacity:.7}' +
    '.cota path{fill:var(--muted)}' +
    '.cota span{position:absolute; transform:translate(-50%,-50%); font:500 .66rem var(--mono, monospace); letter-spacing:.06em; color:var(--ink); background:var(--sheet); border:1px solid var(--line); padding:1px 6px; border-radius:2px; white-space:nowrap}' +
    '.cota span.v{transform:translate(-50%,-50%) rotate(-90deg)}' +
    (reduce ? '.cota{transition:none}' : '');
  document.head.appendChild(css);

  var box = document.createElement('div'); box.className = 'cota'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<svg></svg><span class="h"></span><span class="v"></span>';
  document.body.appendChild(box);
  var svg = box.querySelector('svg'), lh = box.querySelector('.h'), lv = box.querySelector('.v');
  var target = null, timer = 0, raf = 0;

  function arrow(x, y, dir){            // small filled arrowhead pointing along dir (in degrees)
    return '<path transform="translate(' + x + ' ' + y + ') rotate(' + dir + ')" d="M0 0 L-7 -2.6 L-7 2.6 Z"/>';
  }
  function draw(){
    if(!target) return;
    var r = target.getBoundingClientRect();
    if(r.bottom < 0 || r.top > innerHeight){ hide(); return; }
    var off = 12, y = Math.max(10, r.top - off), x = Math.max(10, r.left - off);
    var s = '';
    // horizontal dimension above the element
    s += '<line class="ext" x1="' + r.left + '" y1="' + r.top + '" x2="' + r.left + '" y2="' + (y - 4) + '"/>';
    s += '<line class="ext" x1="' + r.right + '" y1="' + r.top + '" x2="' + r.right + '" y2="' + (y - 4) + '"/>';
    s += '<line x1="' + r.left + '" y1="' + y + '" x2="' + r.right + '" y2="' + y + '"/>' + arrow(r.left, y, 180) + arrow(r.right, y, 0);
    // vertical dimension on the left
    s += '<line class="ext" x1="' + r.left + '" y1="' + r.top + '" x2="' + (x - 4) + '" y2="' + r.top + '"/>';
    s += '<line class="ext" x1="' + r.left + '" y1="' + r.bottom + '" x2="' + (x - 4) + '" y2="' + r.bottom + '"/>';
    s += '<line x1="' + x + '" y1="' + r.top + '" x2="' + x + '" y2="' + r.bottom + '"/>' + arrow(x, r.top, -90) + arrow(x, r.bottom, 90);
    svg.innerHTML = s;
    lh.textContent = Math.round(r.width * MM) + ' mm'; lh.style.left = (r.left + r.width / 2) + 'px'; lh.style.top = y + 'px';
    lv.textContent = Math.round(r.height * MM) + ' mm'; lv.style.left = x + 'px'; lv.style.top = (r.top + r.height / 2) + 'px';
  }
  function loop(){ draw(); raf = target ? requestAnimationFrame(loop) : 0; }
  function show(el){ target = el; box.classList.add('on'); if(!raf) loop(); }
  function hide(){ target = null; box.classList.remove('on'); }

  document.addEventListener('pointerover', function(e){
    var el = e.target.closest && e.target.closest(SEL);
    if(!el || el === target) return;
    clearTimeout(timer);
    timer = setTimeout(function(){ show(el); }, 280);     // only when the pointer rests, not while passing by
  });
  document.addEventListener('pointerout', function(e){
    var el = e.target.closest && e.target.closest(SEL);
    if(!el) return;
    if(e.relatedTarget && el.contains(e.relatedTarget)) return;
    clearTimeout(timer); if(el === target) hide();
  });
  addEventListener('blur', hide);
})();
