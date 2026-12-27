/* "What if it wins?": a draw at home. Prizes per décimo and the tax rule are the app's own
   (js/model.js PRIZES, js/calculations.js TAX_FREE_AMOUNT and PRIZE_TAX_RATE). */
(function(){
  var root=document.getElementById('draw'); if(!root) return;
  var reduce=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){ return document.getElementById(id); }
  var num=$('dr-num'), go=$('dr-go'), msg=$('dr-msg'), stamp=$('dr-stamp'), out=$('dr-out'), total=$('dr-total'), people=$('dr-people'),
      tally=$('dr-tally'), who=$('dr-who'), bombos=$('dr-bombos'), stage=$('dr-stage'), sound=$('dr-sound'), mineEl=$('dr-mine'), modeNote=$('dr-mode-note');
  var TAX_FREE=40000, RATE=0.2, PRICE=20;
  /* key, ES, EN, prize per décimo (€), weight in the wishful drum, numbers out of 100,000 (simplified real odds), confetti */
  var TIERS=[
    ['gordo','El Gordo','El Gordo',400000,14,1,170],
    ['segundo','Segundo premio','Second prize',125000,14,1,140],
    ['tercero','Tercer premio','Third prize',50000,16,1,110],
    ['cuarto','Cuarto premio','Fourth prize',20000,18,2,80],
    ['quinto','Quinto premio','Fifth prize',6000,18,8,60],
    ['pedrea','Pedrea','Pedrea',100,14,1794,30],
    ['reintegro','Reintegro','Money back',20,6,9819,0],
    ['nada','Sin premio','No prize',0,0,88374,0]
  ];
  /* Expected prize per 20 € décimo in this simplified model, before tax. */
  var EV=TIERS.reduce(function(a,t){ return a+t[3]*t[5]; },0)/100000;
  var st={mode:'ilusion', sound:false, busy:false, plays:0, spent:0, won:0, last:null};
  function lang(){ return document.documentElement.lang==='en' ? 'en' : 'es'; }
  function T(es,en){ return lang()==='en' ? en : es; }
  function eur(c,dec){ return new Intl.NumberFormat(lang()==='en'?'en-GB':'es-ES',{style:'currency',currency:'EUR',minimumFractionDigits:dec?2:0,maximumFractionDigits:dec?2:0}).format(c/100); }
  function split(){ return window.lotterySplit || {q:1, n:3, names:{es:['Yo','Lucía','Carmen'], en:['Me','Lucía','Carmen']}}; }
  function clean(v){ v=String(v).replace(/\D/g,'').slice(0,5); return ('00000'+v).slice(-5); }
  function rnd5(){ return ('0000'+Math.floor(Math.random()*100000)).slice(-5); }

  /* Drums: the numbers drum is bigger than the prizes drum, as in the real draw. */
  function drum(r, cls, es, en){
    var g='', b='', pts=[[-.35,.42],[.1,.5],[.42,.3],[-.5,.1],[0,.2],[.28,.05],[-.2,-.05],[.45,-.15]];
    for(var a=0;a<180;a+=30){ var rad=a*Math.PI/180; g+='<line x1="'+(60-Math.cos(rad)*r)+'" y1="'+(60-Math.sin(rad)*r)+'" x2="'+(60+Math.cos(rad)*r)+'" y2="'+(60+Math.sin(rad)*r)+'"/>'; }
    pts.forEach(function(p){ b+='<circle cx="'+(60+p[0]*r)+'" cy="'+(60+p[1]*r)+'" r="'+(r>40?4.5:3.8)+'"/>'; });
    var w=Math.round((r+12)*2);
    return '<figure class="'+cls+'"><svg width="'+w+'" height="'+(w+14)+'" viewBox="'+(60-r-12)+' '+(60-r-12)+' '+w+' '+(w+14)+'">'+
      '<path d="M'+(60-r*.55)+' '+(60+r+14)+' L60 60 L'+(60+r*.55)+' '+(60+r+14)+' M'+(60-r*.8)+' '+(60+r+14)+' H'+(60+r*.8)+'" fill="none" stroke="currentColor" stroke-width="1.5"/>'+
      '<g class="tumble" fill="var(--sheet)" stroke="currentColor" stroke-width="1.2">'+b+'</g>'+
      '<g class="cage" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".85"><circle cx="60" cy="60" r="'+r+'" stroke-width="1.8"/>'+g+'</g>'+
      '<circle cx="60" cy="60" r="4" fill="var(--accent)"/></svg><figcaption><span lang="es">'+es+'</span><span lang="en">'+en+'</span></figcaption></figure>';
  }
  bombos.innerHTML=drum(46,'bombo-lg','Números · 100.000','Numbers · 100,000')+drum(32,'bombo-sm','Premios · 1.807','Prizes · 1,807')+'<div class="ball" id="dr-ball"></div>';
  var ball=$('dr-ball');

  /* Reels: a strip of 0–9 four times over; each spin lands on the target digit in the last round. */
  var reels=[].slice.call(root.querySelectorAll('.reel'));
  reels.forEach(function(r){ var s=''; for(var k=0;k<40;k++) s+='<span>'+(k%10)+'</span>'; r.innerHTML='<div class="strip">'+s+'</div>'; r.cur=0; });
  function setReel(r, idx, ms){ var s=r.firstChild; s.style.transition=ms ? 'transform '+ms+'ms cubic-bezier(.12,.8,.22,1.06)' : 'none'; s.style.transform='translateY('+(-1.15*idx)+'em)'; }

  /* Sound (off by default) and haptics. */
  var ac=null;
  function beep(f,d,type,when){ if(!st.sound) return; try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    var t=ac.currentTime+(when||0), o=ac.createOscillator(), g=ac.createGain();
    o.type=type||'triangle'; o.frequency.value=f; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.16,t+.012); g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t+d+.03); }catch(e){} }
  function buzz(p){ try{ if(navigator.vibrate) navigator.vibrate(p); }catch(e){} }
  function fanfare(tier){
    if(tier[0]==='nada'){ beep(220,.18,'sine'); return; }
    var notes=[523,659,784,1047], reps=tier[3]>=50000?2:1;
    for(var k=0;k<reps;k++) notes.forEach(function(f,i){ beep(f*(k?2:1),.22,'triangle',k*.42+i*.08); });
  }

  /* Confetti on a canvas over the page; the bigger the prize, the more of it. */
  function confetti(count, from){
    if(reduce || !count) return;
    var cs=getComputedStyle(document.documentElement), cols=[cs.getPropertyValue('--accent').trim()||'#E84C88', cs.getPropertyValue('--ink').trim()||'#1B2433', '#E8B21C', '#F5D06A', '#5B6475'];
    var c=document.createElement('canvas'), x=c.getContext('2d'), dpr=Math.min(2, window.devicePixelRatio||1), W=innerWidth, H=innerHeight;
    c.className='confetti'; c.width=W*dpr; c.height=H*dpr; x.scale(dpr,dpr); document.body.appendChild(c);
    var b=from.getBoundingClientRect(), ps=[];
    function burst(ox,oy,n,spread,dir){ for(var i=0;i<n;i++){ var a=dir+(Math.random()-.5)*spread, v=7+Math.random()*10;
      ps.push({x:ox,y:oy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:5+Math.random()*6,h:3+Math.random()*5,r:Math.random()*6,vr:(Math.random()-.5)*.45,c:cols[i%cols.length]}); } }
    burst(b.left+b.width/2, b.top+b.height/2, count, Math.PI*1.2, -Math.PI/2);
    if(count>=140){ setTimeout(function(){ burst(0,H*.7,count/2,.9,-Math.PI/3); burst(W,H*.7,count/2,.9,-Math.PI*2/3); },350); }
    var t0=performance.now();
    (function f(t){ x.clearRect(0,0,W,H); var alive=false;
      ps.forEach(function(p){ p.vy+=.3; p.vx*=.985; p.vy*=.985; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; if(p.y<H+30) alive=true;
        x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.fillStyle=p.c; x.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*1.7))+1); x.restore(); });
      if((alive || t-t0<600) && t-t0<6000) requestAnimationFrame(f); else c.remove(); })(t0);
  }

  function countUp(el, cents, ms, dec, anim){
    if(!anim || reduce){ el.textContent=eur(cents,dec); return; }
    var t0=performance.now();
    (function f(t){ var p=Math.min(1,(t-t0)/ms), e=p>=1?1:1-Math.pow(2,-10*p); el.textContent=eur(Math.round(cents*e),dec); if(p<1) requestAnimationFrame(f); })(t0);
  }

  function pick(){
    var col=st.mode==='ilusion'?4:5, sum=0, i;
    for(i=0;i<TIERS.length;i++) sum+=TIERS[i][col];
    var r=Math.random()*sum;
    for(i=0;i<TIERS.length;i++){ r-=TIERS[i][col]; if(r<0) return TIERS[i]; }
    return TIERS[TIERS.length-1];
  }
  /* The number that comes out: yours when it wins, one with your last digit for money back, any other for no luck. */
  function drawnFor(mine, tier){
    var n;
    if(tier[0]==='reintegro'){ do{ n=rnd5().slice(0,4)+mine[4]; }while(n===mine); return n; }
    if(tier[0]==='nada'){ do{ n=rnd5(); }while(n[4]===mine[4]); return n; }
    return mine;
  }
  function money(tier,q){
    var P=tier[3], gross=P*q*100, tax=Math.round(RATE*Math.max(0,P-TAX_FREE)*100)*q;
    return {gross:gross, tax:tax, net:gross-tax};
  }

  function staticTexts(){
    var sp=split();
    who.textContent=T('Juegas '+sp.q+(sp.q===1?' décimo':' décimos')+' entre '+sp.n+(sp.n===1?' persona':' personas')+' (se cambia en el reparto del principio).',
                      'You play '+sp.q+(sp.q===1?' ticket':' tickets')+' among '+sp.n+(sp.n===1?' person':' people')+' (change it in the split at the top).');
    modeNote.textContent=st.mode==='ilusion'
      ? T('Cada sorteo da un premio, para ver el reparto y los impuestos con cualquier importe.','Every draw wins a prize, to see the split and the tax at any amount.')
      : T('1 entre 100.000 para El Gordo. Modelo simplificado: sin aproximaciones, centenas ni terminaciones.','1 in 100,000 for El Gordo. Simplified model: no near-miss, hundreds or last-digit prizes.');
    sound.textContent=st.sound ? T('🔊 Sonido','🔊 Sound') : T('🔇 Sonido','🔇 Sound');
    sound.setAttribute('aria-pressed', st.sound?'true':'false');
    renderTally();
  }
  function renderTally(){
    if(!st.plays){ tally.hidden=true; return; }
    var avg=Math.round(st.won/st.plays/split().q), ev=Math.round(EV*100);
    tally.hidden=false;
    tally.innerHTML=T('Probabilidades reales · <b>'+st.plays+'</b> '+(st.plays===1?'sorteo':'sorteos')+' · jugado <b>'+eur(st.spent)+'</b> · premios (bruto) <b>'+eur(st.won,true)+'</b> · media por décimo <b>'+eur(avg,true)+'</b> frente a un valor esperado de <b>'+eur(ev,true)+'</b> por cada 20 € (modelo simplificado, antes de impuestos)',
                      'Real odds · <b>'+st.plays+'</b> '+(st.plays===1?'draw':'draws')+' · played <b>'+eur(st.spent)+'</b> · prizes (gross) <b>'+eur(st.won,true)+'</b> · average per ticket <b>'+eur(avg,true)+'</b> against an expected value of <b>'+eur(ev,true)+'</b> per 20 € (simplified model, before tax)');
  }

  function render(res, anim){
    var t=res.tier, k=t[0], m=money(t,res.q), name=T(t[1],t[2]);
    if(k==='nada') msg.textContent=T('Ha salido el '+res.drawn+'. No coincide con tu décimo: sin premio.','Out comes '+res.drawn+'. It does not match your ticket: no prize.');
    else if(k==='reintegro') msg.textContent=T('Ha salido el '+res.drawn+'. Acaba en '+res.drawn[4]+', como el tuyo: recuperas los 20 € de cada décimo.','Out comes '+res.drawn+'. It ends in '+res.drawn[4]+', like yours: you get the 20 € of each ticket back.');
    else msg.textContent=T('Ha salido el '+res.drawn+', tu número. '+name+': '+eur(t[3]*100)+' al décimo.','Out comes '+res.drawn+', your number. '+name+': '+eur(t[3]*100)+' per ticket.');
    stamp.textContent=name;
    stamp.className='stamp on'+(t[3]>=50000?' big':'')+(k==='nada'?' sad':'');
    if(k==='nada'){ ball.className='ball'; ball.innerHTML=''; }
    else { ball.innerHTML='<small>'+T('Premio','Prize')+'</small><b>'+eur(t[3]*100)+'</b>'; ball.className='ball on'+(t[3]>=6000?' win':''); }
    if(!m.gross){ out.hidden=true; return; }
    out.hidden=false;
    var big=t[3]>=50000, ms=big?2200:1300;
    countUp(total, m.gross, ms, false, anim);
    var netW=(m.net/m.gross*100).toFixed(2)+'%', taxW=(m.tax/m.gross*100).toFixed(2)+'%';
    var bn=$('dr-bar-net'), bt=$('dr-bar-tax');
    if(anim && !reduce){ bn.style.width='0'; bt.style.width='0'; bn.offsetWidth; }
    bn.style.width=netW; bt.style.width=taxW;
    $('dr-legend').innerHTML=T('Para vosotros <b>'+eur(m.net)+'</b> · Hacienda <b>'+eur(m.tax)+'</b>'+(m.tax?'':' (exento)'),'For you all <b>'+eur(m.net)+'</b> · Tax office <b>'+eur(m.tax)+'</b>'+(m.tax?'':' (tax-free)'));
    var n=res.n, names=split().names[lang()], base=Math.floor(m.net/n), rem=m.net-base*n, html='';
    for(var i=0;i<n;i++) html+='<li><span>'+names[i]+'</span><b data-c="'+(base+(i<rem?1:0))+'">'+eur(0,true)+'</b></li>';
    people.innerHTML=html;
    [].forEach.call(people.querySelectorAll('b'),function(b,i){
      if(anim && !reduce) setTimeout(function(){ countUp(b,+b.dataset.c,ms*.8,true,true); }, 250+i*110);
      else b.textContent=eur(+b.dataset.c,true);
    });
  }

  function finish(res){
    bombos.classList.remove('spinning'); stage.classList.remove('tense');
    var t=res.tier, m=money(t,res.q);
    if(st.mode==='real'){ st.won+=m.gross; renderTally(); }
    render(res, true);
    fanfare(t);
    if(t[3]>=6000) buzz([60,40,60,40,180]); else if(t[3]) buzz(60);
    confetti(t[6], total.offsetParent ? total : stage);
    if(t[3]>=125000 && !reduce){ root.classList.remove('shake'); root.offsetWidth; root.classList.add('shake'); }
    st.busy=false; go.disabled=false;
  }

  function spin(){
    if(st.busy) return;
    var mine=clean(num.value); num.value=mine; mineEl.textContent=mine;
    var sp=split(), tier=pick(), drawn=drawnFor(mine,tier), res={tier:tier, drawn:drawn, mine:mine, q:sp.q, n:sp.n};
    st.last=res; st.busy=true; go.disabled=true;
    if(st.mode==='real'){ st.plays++; st.spent+=PRICE*sp.q*100; }
    out.hidden=true; stamp.className='stamp'; ball.className='ball'; root.classList.remove('shake');
    msg.textContent=T('Girando los bombos…','Spinning the drums…');
    var sr=stage.getBoundingClientRect(); if(sr.bottom>innerHeight || sr.top<0) stage.scrollIntoView({behavior:reduce?'auto':'smooth', block:'center'});
    reels.forEach(function(r){ r.classList.remove('hit','miss'); });
    function mark(r,i){ var hit=drawn[i]===mine[i]; r.classList.add(hit?'hit':'miss');
      if(hit){ beep(440*Math.pow(1.19,i),.12,'square'); buzz(20); } else beep(150,.1,'sine'); }
    if(reduce){ reels.forEach(function(r,i){ var d=+drawn[i]; r.cur=d; setReel(r,d,0); mark(r,i); }); finish(res); return; }
    bombos.classList.add('spinning');
    var tense=drawn.slice(0,4)===mine.slice(0,4), end=0;
    var ticker=setInterval(function(){ beep(1100+Math.random()*300,.025,'square'); },110);
    reels.forEach(function(r,i){
      var d=+drawn[i], ms=1000+i*480+(i===4 && tense ? 1100 : 0);
      end=Math.max(end,ms);
      setReel(r, r.cur, 0); r.offsetHeight;
      setReel(r, 30+d, ms);
      if(i===4 && tense) setTimeout(function(){ stage.classList.add('tense'); msg.textContent=T('Cuatro de cinco cifras…','Four out of five digits…'); }, 1000+3*480+80);
      setTimeout(function(){ r.cur=d; setReel(r,d,0); mark(r,i); }, ms+30);
    });
    setTimeout(function(){ clearInterval(ticker); }, end);
    setTimeout(function(){ finish(res); }, end+420);
  }

  go.addEventListener('click', spin);
  num.addEventListener('input', function(){ var v=num.value.replace(/\D/g,'').slice(0,5); if(v!==num.value) num.value=v; });
  num.addEventListener('keydown', function(e){ if(e.key==='Enter'){ e.preventDefault(); spin(); } });
  num.addEventListener('blur', function(){ num.value=clean(num.value); mineEl.textContent=num.value; });
  $('dr-rand').addEventListener('click', function(){ if(st.busy) return; num.value=rnd5(); mineEl.textContent=num.value; });
  sound.addEventListener('click', function(){ st.sound=!st.sound; staticTexts(); beep(880,.1); });
  [].forEach.call(root.querySelectorAll('.seg button'), function(b){ b.addEventListener('click', function(){
    if(st.busy) return; st.mode=b.dataset.mode;
    [].forEach.call(root.querySelectorAll('.seg button'), function(x){ x.setAttribute('aria-pressed', x===b?'true':'false'); });
    staticTexts(); }); });
  document.addEventListener('split:change', staticTexts);
  document.querySelectorAll('.lang-switch button').forEach(function(b){ b.addEventListener('click',function(){ setTimeout(function(){ staticTexts(); if(st.last && !st.busy) render(st.last,false); },0); }); });
  staticTexts();
  msg.textContent=T('Elige un número y pulsa el botón para sortear.','Pick a number and press the button to draw.');
})();
