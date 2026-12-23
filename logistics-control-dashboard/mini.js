/* Mini dashboard (Try it). Example transfers; "today" is 25 Nov 2026. Pending figures follow the warehouse filter;
   done figures (on-time rate) follow the period too. Every figure is a filter over the same list. */
(function(){
  var md=document.getElementById('md'); if(!md) return;
  var reduce=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TODAY='2026-11-25', WEEK=['2026-11-23','2026-11-29'], PERIOD={month:['2026-11-01','2026-11-30'], quarter:['2026-10-01','2026-12-31']};
  var P=['Wood Corner','Gemini Furniture','The Jackson Group','Azure Interior','Deco Addict','Ready Mat','Lumber Inc'];
  var R=[];
  function add(ref,partner,type,wh,sched,deadline,done){ R.push({ref:ref,partner:partner,type:type,wh:wh,sched:sched,deadline:deadline,done:done||null}); }
  // Pending receipts: 8 (6 late), 5 scheduled this week
  add('WH/IN/00010','Wood Corner','in','WH','2026-11-18','2026-11-20');
  add('WH/IN/00012','Ready Mat','in','WH','2026-11-19','2026-11-21');
  add('WH/IN/00014','Azure Interior','in','WH','2026-11-23','2026-11-24');
  add('WH/IN/00015','Deco Addict','in','WH','2026-11-24','2026-11-24');
  add('WH/IN/00017','Wood Corner','in','WH','2026-11-26','2026-11-28');
  add('HUB/IN/00003','Gemini Furniture','in','HUB','2026-11-17','2026-11-19');
  add('HUB/IN/00004','Lumber Inc','in','HUB','2026-11-24','2026-11-24');
  add('HUB/IN/00005','The Jackson Group','in','HUB','2026-11-28','2026-12-01');
  // Pending deliveries: 15 (8 late): WH 10 (5 late), HUB 5 (3 late)
  function seq(prefix,start,n,wh,type,lateN,mk){ for(var i=0;i<n;i++){ var late=i<lateN; var d1=late? '2026-11-'+String(12+i).padStart(2,'0') : '2026-11-'+String(25+(i%5)).padStart(2,'0');
    var dl=late? '2026-11-'+String(14+i).padStart(2,'0') : '2026-11-'+String(27+(i%4)).padStart(2,'0'); add(prefix+String(start+i).padStart(5,'0'),P[(start+i)%P.length],type,wh,d1,dl, mk?mk(i):null); } }
  seq('WH/OUT/',31,10,'WH','out',5); seq('HUB/OUT/',12,5,'HUB','out',3);
  // Done in the period: day of completion vs deadline decides on-time
  function done(prefix,start,n,wh,type,onTime,month){ for(var i=0;i<n;i++){ var day=String(3+i*2).padStart(2,'0'), mm=month; var dl=mm+'-'+day, dn=i<onTime? dl : mm+'-'+String(4+i*2).padStart(2,'0');
    add(prefix+String(start+i).padStart(5,'0'),P[(start+i+3)%P.length],type,wh,dl,dl,dn); } }
  done('WH/OUT/',11,7,'WH','out',6,'2026-11'); done('HUB/OUT/',2,3,'HUB','out',2,'2026-11');
  done('WH/IN/',6,3,'WH','in',2,'2026-11');    done('HUB/IN/',1,1,'HUB','in',1,'2026-11');
  done('WH/OUT/',1,9,'WH','out',7,'2026-10');  done('HUB/OUT/',101,5,'HUB','out',4,'2026-10');
  done('WH/IN/',1,5,'WH','in',4,'2026-10');    done('HUB/IN/',101,3,'HUB','in',2,'2026-10');
  var STOCK={WH:4000, HUB:1653};
  var state={period:'month', wh:'all'}, open=null;
  var en=function(){ return document.documentElement.lang==='en'; };
  function inWh(r){ return state.wh==='all' || r.wh===state.wh; }
  function inPeriod(r){ var p=PERIOD[state.period]; return r.done && r.done>=p[0] && r.done<=p[1]; }
  var Q={
    rec_pending:function(r){ return r.type==='in' && !r.done; },
    rec_late:function(r){ return r.type==='in' && !r.done && r.deadline<TODAY; },
    del_pending:function(r){ return r.type==='out' && !r.done; },
    del_late:function(r){ return r.type==='out' && !r.done && r.deadline<TODAY; },
    arrivals:function(r){ return r.type==='in' && !r.done && r.sched>=WEEK[0] && r.sched<=WEEK[1]; },
    del_done:function(r){ return r.type==='out' && inPeriod(r); },
    rec_done:function(r){ return r.type==='in' && inPeriod(r); }
  };
  var TITLE={rec_pending:['Recepciones pendientes','Pending receipts'], rec_late:['Recepciones con retraso','Late receipts'], del_pending:['Entregas pendientes','Pending deliveries'],
    del_late:['Entregas con retraso','Late deliveries'], arrivals:['Llegadas esta semana','Arrivals this week'], del_done:['Entregas realizadas en el periodo','Deliveries done in the period'], rec_done:['Recepciones realizadas en el periodo','Receipts done in the period']};
  function rows(q){ return R.filter(function(r){ return inWh(r) && Q[q](r); }); }
  function fmtDate(d){ var m=+d.slice(5,7), day=+d.slice(8,10); var es=['ene','feb','mar','abr','may','jun','jul','ago','sept','oct','nov','dic'], e=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return en()? e[m-1]+' '+day : day+' '+es[m-1]; }
  function num(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, en()? ',' : '.'); }
  function tween(el, to, suffix){
    var from=parseFloat(el.dataset.n||to); el.dataset.n=to; if(reduce || from===to){ el.textContent=num(to)+(suffix||''); return; }
    var t0=performance.now(), d=600; (function st(t){ var p=Math.min(1,(t-t0)/d), v=Math.round(from+(to-from)*(1-Math.pow(1-p,3))); el.textContent=num(v)+(suffix||''); if(p<1) requestAnimationFrame(st); })(t0);
  }
  function set(key, val, suffix){ [].forEach.call(md.querySelectorAll('[data-v="'+key+'"]'), function(el){ if(typeof val==='number') tween(el,val,suffix); else el.textContent=val; }); }
  function update(){
    ['rec_pending','rec_late','del_pending','del_late','arrivals'].forEach(function(k){ set(k, rows(k).length); });
    var next=rows('arrivals').filter(function(r){ return r.sched>=TODAY; }).sort(function(a,b){ return a.sched<b.sched?-1:1; })[0];
    set('next', next? fmtDate(next.sched) : '—');
    ['del','rec'].forEach(function(k){
      var all=rows(k+'_done'), ok=all.filter(function(r){ return r.done<=r.deadline; }).length, pct=all.length? Math.round(ok/all.length*100) : 0;
      set(k+'_pct', pct, ' %'); set(k+'_frac', ok+' / '+all.length);
      md.querySelector('[data-arc="'+k+'"]').style.strokeDashoffset=(163.4*(1-pct/100)).toFixed(1);
    });
    var whs=state.wh==='all'? ['WH','HUB'] : [state.wh], max=Math.max(STOCK.WH,STOCK.HUB), bars=document.getElementById('md-bars');
    bars.innerHTML=whs.map(function(w){ return '<div><span>'+w+'</span><i style="transform:scaleX('+(STOCK[w]/max).toFixed(3)+')"></i><em>'+num(STOCK[w])+'</em></div>'; }).join('');
    set('stock_total', whs.reduce(function(s,w){ return s+STOCK[w]; },0));
    if(open) show(open);
  }
  function show(q){
    open=q; var list=rows(q), isDone=q.indexOf('_done')>-1;
    document.getElementById('md-list-title').textContent=TITLE[q][en()?1:0]+' · '+list.length;
    document.getElementById('md-rows').innerHTML=list.map(function(r){
      var tag;
      if(isDone){ var ok=r.done<=r.deadline; tag='<span class="md-tag '+(ok?'ok':'late')+'">'+(ok?(en()?'On time':'A tiempo'):(en()?'Late':'Con retraso'))+'</span>'; }
      else { var late=r.deadline<TODAY; tag='<span class="md-tag'+(late?' late':'')+'">'+(late?(en()?'Late':'Con retraso'):(en()?'Ready':'Preparado'))+'</span>'; }
      return '<tr><td>'+r.ref+'</td><td>'+r.partner+'</td><td>'+fmtDate(isDone?r.done:r.sched)+'</td><td>'+fmtDate(r.deadline)+'</td><td>'+tag+'</td></tr>';
    }).join('');
    [].forEach.call(md.querySelectorAll('.md-card, .md-ring'),function(c){ c.classList.toggle('on', c.dataset.q===q); });
    var box=document.getElementById('md-list'); var wasHidden=box.hidden; box.hidden=false;
    if(wasHidden && box.getBoundingClientRect().top>innerHeight-80) box.scrollIntoView({behavior:reduce?'auto':'smooth', block:'nearest'});
  }
  md.addEventListener('click',function(e){
    var sub=e.target.closest('.md-sub[data-q]'); if(sub){ e.stopPropagation(); show(sub.dataset.q); return; }
    var c=e.target.closest('[data-q]'); if(c && md.contains(c)) show(c.dataset.q);
  });
  document.getElementById('md-close').addEventListener('click',function(){ open=null; document.getElementById('md-list').hidden=true; [].forEach.call(md.querySelectorAll('.on'),function(c){ c.classList.remove('on'); }); });
  [].forEach.call(md.querySelectorAll('.md-seg button'),function(b){ b.addEventListener('click',function(){
    var grp=b.parentNode; [].forEach.call(grp.querySelectorAll('button'),function(x){ x.setAttribute('aria-pressed',String(x===b)); });
    if(b.dataset.period) state.period=b.dataset.period; if(b.dataset.wh) state.wh=b.dataset.wh; update();
  }); });
  [].forEach.call(document.querySelectorAll('.lang-switch button'),function(b){ b.addEventListener('click',function(){ setTimeout(update,0); }); });
  // Fill the rings when the dashboard comes into view (they show their values at rest without JS too).
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ io.disconnect(); update(); } }); },{threshold:.3}); io.observe(md);
  } else update();
})();
