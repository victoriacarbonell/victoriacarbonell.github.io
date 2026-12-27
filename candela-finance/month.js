/* The month in the hero: every tap spends a few days, and the line turns red as soon as it is above last month.
   Same comparison as the app: what has been spent up to a day against the same days of the month before. */
(function(){
  var box=document.getElementById('month'); if(!box) return;
  var svg=box.querySelector('svg'), mkt=box.querySelector('.mkt'), say=box.querySelector('.say'), again=box.querySelector('.again'), buys=[].slice.call(box.querySelectorAll('.buy button'));
  var W=600, H=230, STEP=3, DAYS=30, BUDGET=1200;
  // Last month, in euros spent up to each point (made up)
  var last=[560,584,622,641,688,722,761,802,871,905,948];
  var spent;
  function reset(){ spent=[560,590]; draw(); }
  function en(){ return document.documentElement.lang==='en'; }
  function eur(n){ var s=Math.abs(n).toLocaleString(en()?'en-GB':'es-ES',{useGrouping:'always'}); return (n<0?'−':'')+(en()?'€'+s:s+' €'); }
  function draw(){
    var i=spent.length-1, now=spent[i], day=Math.max(1,i*STEP), pct=Math.round((now/last[i]-1)*100), over=now>last[i], end=day>=DAYS;
    var max=Math.max(last[last.length-1],now)*1.06, min=420;
    function pt(v,k){ return (k*STEP/DAYS*W).toFixed(1)+' '+(H-(v-min)/(max-min)*H).toFixed(1); }
    var line='M'+spent.map(pt).join(' L'), x=i*STEP/DAYS*W, xy=pt(now,i).split(' ');
    svg.innerHTML='<path class="area" d="'+line+' L'+x+' '+H+' L0 '+H+'Z"/><path class="last" d="M'+last.map(pt).join(' L')+'"/><path class="now" d="'+line+'"/><circle class="end" cx="'+xy[0]+'" cy="'+xy[1]+'" r="7"/>';
    mkt.classList.toggle('up',over);
    box.querySelector('.left').textContent=eur(BUDGET-now);
    box.querySelector('.diff').textContent=(pct>0?'▲ ':pct<0?'▼ ':'')+Math.abs(pct)+(en()?'%':' %')+(en()?' vs last month':' frente al mes pasado');
    var gap=eur(Math.abs(now-last[i]));
    say.textContent = end
      ? (over ? (en()?'End of the month: '+gap+' more than last month. The market closes in the red.':'Fin de mes: '+gap+' más que el mes pasado. La bolsa cierra en rojo.')
              : now===last[i] ? (en()?'End of the month: exactly the same as last month.':'Fin de mes: exactamente lo mismo que el mes pasado.')
              : (en()?'End of the month: '+gap+' less than last month. Here, going down is winning.':'Fin de mes: '+gap+' menos que el mes pasado. Aquí, bajar es ganar.'))
      : (en()?'Day '+day+'. You have spent '+eur(now)+', '+gap+(over?' more':' less')+' than by this day last month.':'Día '+day+'. Llevas '+eur(now)+', '+gap+(over?' más':' menos')+' que a estas alturas del mes pasado.');
    buys.forEach(function(b){ b.disabled=end; b.querySelector('small').textContent=eur(+b.dataset.eur); });
    again.hidden=!end;
  }
  buys.forEach(function(b){ b.addEventListener('click',function(){ if(spent.length>=last.length) return; spent.push(spent[spent.length-1]+ +b.dataset.eur); draw(); if(!again.hidden) again.focus({preventScroll:true}); }); });
  again.addEventListener('click',function(){ reset(); buys[0].focus({preventScroll:true}); });
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  reset();
})();
