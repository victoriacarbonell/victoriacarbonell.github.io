/* The trip a question makes: you, Claude, the connector, the service and back. Made-up data; the tools, their arguments
   and the response shape are those of garmin-mcp-connector and mendeley-mcp-connector. */
(function(){
  var root=document.getElementById('trip'); if(!root) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var I={you:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',ai:'<path d="M4 5h16v11h-9l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',plug:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',watch:'<circle cx="12" cy="12" r="6"/><path d="M9 6l1-4h4l1 4M9 18l1 4h4l1-4M12 9v3l2 2"/>',book:'<path d="M5 4h6a2 2 0 0 1 1 2v14a2 2 0 0 0-2-1H5zM19 4h-6a2 2 0 0 0-1 2v14a2 2 0 0 1 2-1h5z"/>'};
  function bi(a,b){ return '<span lang="es">'+a+'</span><span lang="en">'+b+'</span>'; }
  function js(s){ return '<pre>'+s.replace(/"([A-Za-z_]+)":/g,'<span class="k">"$1":</span>')+'</pre>'; }
  var KEYG=['La clave de Garmin está guardada en el servidor. No pasa por la conversación.','The Garmin key is stored on the server. It never goes through the conversation.'],
      KEYM=['La clave está en el llavero de tu ordenador y solo se envía a Mendeley.','The key is in your computer’s keyring and is only ever sent to Mendeley.'];
  var S=[
   {svc:'Garmin',ic:'watch',q:['¿Qué tal he dormido esta semana?','How have I slept this week?'],tool:'get_health_range',why:['De las doce herramientas, elige la que mira varios días.','Out of the twelve tools, it picks the one that covers several days.'],
    args:'{ "start_date": "2026-11-23",\n  "end_date": "2026-11-29",\n  "metrics": ["sleep"] }',key:KEYG,
    data:'{ "garmin_data": { "sleep": [\n    { "calendarDate": "2026-11-23",\n      "sleepTimeSeconds": 26100, … },\n    … ] },\n  "own_calculations": null }',back:['Siete noches, tal como las da Garmin: en segundos.','Seven nights, exactly as Garmin gives them: in seconds.'],
    a:['Has dormido una media de <b>7 horas</b>. La mejor noche fue la del martes (7,5 h) y la peor, la del miércoles (5,5 h).','You slept <b>7 hours</b> a night on average. Your best night was Tuesday (7.5 h) and your worst, Wednesday (5.5 h).']},
   {svc:'Garmin',ic:'watch',q:['¿Cuánto corrí el domingo?','How far did I run on Sunday?'],tool:'list_activities',why:['Pide solo las carreras de ese día.','It asks only for that day’s runs.'],
    args:'{ "start_date": "2026-11-29",\n  "end_date": "2026-11-29",\n  "activity_type": "running" }',key:KEYG,
    data:'{ "garmin_data": { "activities": [\n    { "distance": 6240.0,\n      "duration": 2246.4,\n      "averageHR": 148, … } ] },\n  "own_calculations": null }',back:['Metros y segundos. Pasarlo a algo legible es cosa de Claude.','Metres and seconds. Turning that into something readable is Claude’s job.'],
    a:['Corriste <b>6,24 km</b> en 37 min 26 s, a unos 6 min por kilómetro.','You ran <b>6.24 km</b> in 37 min 26 s, about 6 min per kilometre.']},
   {svc:'Mendeley',ic:'book',chip:['Guarda un artículo en Mendeley','Save a paper to Mendeley'],q:['Guarda 10.1038/nature14539 en mi Mendeley','Save 10.1038/nature14539 to my Mendeley'],tool:'add_document_by_doi',why:['Reconoce el código del artículo (el DOI) y elige la herramienta para añadirlo.','It recognises the paper’s code (the DOI) and picks the tool that adds it.'],
    args:'{ "doi": "10.1038/nature14539" }',key:KEYM,
    data:'{ "status": "added",\n  "document": {\n    "title": "Deep learning",\n    "year": 2015,\n    "source": "Nature", … } }',back:['El conector comprueba antes que no esté repetido.','The connector first checks it isn’t a duplicate.'],
    a:['Hecho. He añadido <b>Deep learning</b> (LeCun, Bengio y Hinton, 2015) a tu biblioteca.','Done. I’ve added <b>Deep learning</b> (LeCun, Bengio and Hinton, 2015) to your library.']},
   {svc:'Garmin',ic:'watch',no:1,q:['Borra mi entreno de ayer','Delete yesterday’s workout'],
    a:['No puedo: este conector solo puede leer. Tendrías que borrarlo tú en Garmin Connect.','I can’t: this connector can only read. You’d have to delete it yourself in Garmin Connect.']},
   {svc:'Garmin',ic:'watch',own:1,q:['¿He corrido más que la semana pasada?','Did I run more than last week?'],tool:'get_training_summary',why:['Es la que suma los entrenos y compara dos periodos.','It’s the one that adds up workouts and compares two periods.'],
    args:'{ "start_date": "2026-11-23",\n  "end_date": "2026-11-29",\n  "activity_type": "running",\n  "compare_from": "2026-11-16" }',key:KEYG,
    data:'{ "garmin_data": null,\n  "own_calculations": { …,\n    "change": {\n      "distance_meters": {\n        "difference": 3200.0,\n        "percent": 21.1 }, … } } }',raw:'[ { "distance": 6240.0, … },\n  … ]',got:['Las carreras de las dos semanas, una a una. Garmin no da el total.','The runs from both weeks, one by one. Garmin doesn’t give the total.'],back:['La suma no es de Garmin. Por eso va en su propio apartado.','The sum isn’t Garmin’s. That’s why it goes in its own section.'],
    a:['Sí: <b>18,4 km</b> frente a 15,2 km. Son 3,2 km más, un 21 %.','Yes: <b>18.4 km</b> against 15.2 km. That’s 3.2 km more, or 21%.']} ];
  var qs=root.querySelector('.qs'), route=root.querySelector('.route'), stop=root.querySelector('.stop'), dots=root.querySelector('.dots'), cur=0, step=0, T=0;
  function list(s){
    var me='<div class="say2 me">'+bi(s.q[0],s.q[1])+'</div>', an='<div class="say2">'+bi(s.a[0],s.a[1])+'</div>';
    if(s.no) return [ [0,bi('Tú preguntas','You ask'),me], [1,bi('Claude mira el menú','Claude checks the menu'),'<p>'+bi('Hay doce herramientas y todas son de lectura. Ninguna borra.','There are twelve tools and all of them only read. None deletes.')+'</p><pre>list_activities\nget_activity_laps\nget_training_summary\nget_health_range\n'+bi('… y 8 más','… and 8 more')+'</pre>',1], [0,bi('Y te lo dice','And tells you so'),an] ];
    var L=[ [0,bi('Tú preguntas','You ask'),me],
      [1,bi('Claude elige herramienta','Claude picks a tool'),'<p>'+bi(s.why[0],s.why[1])+'</p><pre>'+s.tool+'</pre>'],
      [2,bi('El conector recibe la petición','The connector gets the request'),js(s.args)+'<p>'+bi(s.key[0],s.key[1])+'</p>'],
      [s.own?2:3,s.own?bi('El conector hace la suma','The connector does the sum'):bi(s.svc+' responde',s.svc+' answers'),js(s.data)+'<p>'+bi(s.back[0],s.back[1])+'</p>'],
      [0,bi('Claude te lo cuenta','Claude tells you'),me+an] ];
    if(s.raw) L.splice(3,0,[3,bi(s.svc+' responde',s.svc+' answers'),js(s.raw)+'<p>'+bi(s.got[0],s.got[1])+'</p>']);
    return L; }
  function go(k,auto){ clearTimeout(T); step=k; var s=S[cur], L=list(s), l=L[k];
    [].forEach.call(route.querySelectorAll('.nd'),function(n,i){ n.classList.toggle('on',i===l[0]); });
    var pk=route.querySelector('.pk'); pk.style.left=(12.5+l[0]*25)+'%'; route.classList.toggle('nope',!!l[3]);
    stop.innerHTML='<h2>'+l[1]+'</h2>'+l[2];
    [].forEach.call(dots.children,function(d,i){ d.className=i<k?'d':''; if(i===k) d.setAttribute('aria-current','step'); else d.removeAttribute('aria-current'); });
    if(auto && k<L.length-1) T=setTimeout(function(){ go(k+1,true); },k?2900:1500); }
  function start(q,user){ cur=q; var s=S[q];
    [].forEach.call(qs.children,function(b,i){ b.setAttribute('aria-pressed',String(i===q)); });
    route.innerHTML='<b class="pk"></b>'+[['you',bi('Tú','You')],['ai','Claude'],['plug',bi('Conector','Connector')],[s.ic,s.svc]].map(function(n){ return '<span class="nd"><i><svg viewBox="0 0 24 24">'+I[n[0]]+'</svg></i>'+n[1]+'</span>'; }).join('');
    dots.innerHTML=''; list(s).forEach(function(l,i){ var d=document.createElement('button'); d.type='button'; d.innerHTML=''; d.setAttribute('aria-label',(i+1)+'/'+list(s).length); d.addEventListener('click',function(){ go(i,false); }); dots.appendChild(d); });
    stop.setAttribute('aria-live',user?'polite':'off'); go(0,!reduce);
    if(user){ gc('mcp-trip-'+q); var r=root.querySelector('.ride').getBoundingClientRect(); if(r.top>innerHeight*.45) root.querySelector('.ride').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'}); } }
  S.forEach(function(s,i){ var b=document.createElement('button'); b.type='button'; var c=s.chip||s.q; b.innerHTML=bi(c[0],c[1]); b.addEventListener('click',function(){ start(i,true); }); qs.appendChild(b); });
  function gc(p){ try{ if(window.goatcounter&&window.goatcounter.count) window.goatcounter.count({path:p,event:true}); }catch(e){} }
  start(0,false);
})();
