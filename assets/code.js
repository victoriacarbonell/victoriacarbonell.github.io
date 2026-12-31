/* Code section of the projects whose repository is private: the tabs, and what the demos of each page need. Without
   JavaScript all the fragments show one below the other. */
(function(){
  var box=document.getElementById('code'); if(!box) return;
  var list=box.querySelector('.cv-tabs'), tabs=[].slice.call(list.children), panels=[].slice.call(box.querySelectorAll('.cv'));
  function show(i,focus){ tabs.forEach(function(t,k){ t.setAttribute('aria-selected',String(k===i)); t.tabIndex=k===i?0:-1; panels[k].hidden=k!==i; }); if(focus) tabs[i].focus(); }
  tabs.forEach(function(t,i){ t.addEventListener('click',function(){ show(i); }); });
  list.addEventListener('keydown',function(e){ var i=tabs.indexOf(document.activeElement), n=tabs.length, to={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key]; if(i<0||to===undefined) return; e.preventDefault(); show(to,true); });
  list.hidden=false; show(0);
  box.querySelectorAll('.try output').forEach(function(o){ o.setAttribute('aria-live','polite'); });

  /* draw(fn): runs fn now and again when the language changes. pick(group, fn): a row of buttons with one pressed;
     fn gets the pressed one. */
  function draw(fn){ fn(); document.querySelectorAll('.lang-switch button').forEach(function(b){ b.addEventListener('click',function(){ setTimeout(fn,0); }); }); }
  function pick(group,fn){
    var bs=[].slice.call(box.querySelectorAll(group+' button'));
    function run(){ fn(bs.filter(function(b){ return b.getAttribute('aria-pressed')==='true'; })[0]); }
    bs.forEach(function(b){ b.addEventListener('click',function(){ bs.forEach(function(x){ x.setAttribute('aria-pressed',String(x===b)); }); run(); }); });
    draw(run);
  }
  window.codeBox={box:box,en:function(){ return document.documentElement.lang==='en'; },draw:draw,pick:pick};
})();
