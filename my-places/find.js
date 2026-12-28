/* The surprise place in the hero: walk around a made-up map and find it knowing only how far it is and which way.
   Same rules as the app: distance to 10 m, direction to 45 degrees, and it is revealed within 120 m. */
(function(){
  var box=document.getElementById('find'); if(!box) return;
  var svg=box.querySelector('.plan'), srch=box.querySelector('.srch'), say=box.querySelector('.say'), again=box.querySelector('.again'), pads=[].slice.call(box.querySelectorAll('.pad button'));
  var W=600, H=380, M=6, STEP=60, REACH=120; // one unit of the drawing is 6 m
  var HEAT=[[300,'burning','¡Te quemas!','Burning hot!'],[800,'hot','Caliente','Hot'],[2500,'warm','Templado','Warm'],[1e9,'cold','Frío','Cold']];
  var WAYS=[['norte','north'],['noreste','north-east'],['este','east'],['sureste','south-east'],['sur','south'],['suroeste','south-west'],['oeste','west'],['noroeste','north-west']];
  // Made-up places: position, name and the clue that comes with it
  var SPOTS=[
    {x:520,y:70,es:['Café Lumbre','Pide la tarta y siéntate junto a la ventana.'],en:['Café Lumbre','Order the cake and sit by the window.']},
    {x:478,y:318,es:['Vinilo y Café','Aquí se entra a mirar y se sale con un disco.'],en:['Vinilo y Café','You go in to look around and leave with a record.']},
    {x:300,y:48,es:['Mirador del Parque','Ve a última hora y mira hacia el oeste.'],en:['Mirador del Parque','Go late in the day and look west.']}];
  var turn=-1, spot, walk, found, trend;
  function en(){ return document.documentElement.lang==='en'; }
  function far(p){ return Math.round(Math.hypot(spot.x-p[0],spot.y-p[1])*M/10)*10; }
  function dist(m){ return m<1000 ? m+' m' : (m/1000).toLocaleString(en()?'en-GB':'es-ES',{minimumFractionDigits:1,maximumFractionDigits:1})+' km'; }
  function reset(){ turn=(turn+1)%SPOTS.length; spot=SPOTS[turn]; walk=[[60,330]]; found=false; trend=0; draw(); }
  function go(x,y){
    if(found) return;
    var last=walk[walk.length-1], p=[Math.max(12,Math.min(W-12,x)),Math.max(12,Math.min(H-12,y))];
    if(p[0]===last[0] && p[1]===last[1]) return;
    trend=far(p)-far(last); walk.push(p);
    if(far(p)<=REACH) found=true;
    draw(); if(found) again.focus({preventScroll:true});
  }
  function draw(){
    var i=en()?1:0, me=walk[walk.length-1], m=far(me), heat=HEAT.filter(function(h){ return m<h[0]; })[0];
    var way=(Math.round(Math.atan2(spot.x-me[0],me[1]-spot.y)*4/Math.PI)+8)%8, text=en()?spot.en:spot.es;
    srch.className='srch '+(found?'burning':heat[1]);
    box.querySelector('.heat').textContent=found ? text[0] : heat[2+i]+' · '+dist(m);
    box.querySelector('.way').textContent=found ? (en()?'You found it':'Lo has encontrado') : (en()?'To the ':'Hacia el ')+WAYS[way][i]+(trend<0?(en()?' · getting closer':' · vas bien'):trend>0?(en()?' · getting further':' · te alejas'):'');
    box.querySelector('.arrow').hidden=found; box.querySelector('.arrow svg').style.rotate=way*45+'deg';
    svg.querySelector('.walk').setAttribute('points',walk.map(function(p){ return p.join(','); }).join(' '));
    var you=svg.querySelector('.you'); you.setAttribute('cx',me[0]); you.setAttribute('cy',me[1]);
    var x=svg.querySelector('.x'); x.style.display=found?'':'none'; x.setAttribute('cx',spot.x); x.setAttribute('cy',spot.y);
    say.textContent=found ? (en()?'It took you '+(walk.length-1)+(walk.length===2?' move.':' moves.')+' Until now, this page showed only the distance and the direction.':'Has tardado '+(walk.length-1)+(walk.length===2?' movimiento.':' movimientos.')+' Hasta ahora solo se veían la distancia y la dirección.')
                          : (en()?'The clue: “'+text[1]+'”':'La pista: «'+text[1]+'»');
    pads.forEach(function(b){ b.disabled=found; }); again.hidden=!found;
  }
  svg.addEventListener('click',function(e){ var r=svg.getBoundingClientRect(); go(Math.round((e.clientX-r.left)/r.width*W),Math.round((e.clientY-r.top)/r.height*H)); });
  pads.forEach(function(b){ b.addEventListener('click',function(){ var me=walk[walk.length-1]; go(me[0]+ +b.dataset.x*STEP,me[1]+ +b.dataset.y*STEP); }); });
  again.addEventListener('click',function(){ reset(); pads[0].focus({preventScroll:true}); });
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  reset();
})();
