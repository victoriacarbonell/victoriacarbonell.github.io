/* "Find the bugs": the four cross-file bugs from the model-router benchmark review (BENCHMARK-REVIEW.md, section 7),
   as simplified two-file excerpts. The visitor taps the piece that doesn't fit; then sees which runs found it. */
(function(){
  var box=document.getElementById('find-bugs'); if(!box) return;
  var root=document.documentElement;
  function L(){ return root.lang==='en' ? 'en' : 'es'; }
  function bi(es,en){ return '<span lang="es">'+es+'</span><span lang="en">'+en+'</span>'; }
  /* Code lines: plain text, with [[token]] for a tappable piece and [[!token]] for the piece that is wrong */
  var R=[
    { t:['Borrar una comida del día','Deleting a meal from today'],
      a:['pages/Home.tsx', ['deleteEntry.mutate({ [[date]]: [[today]], [[!id]] })']],
      b:['generated/api.ts', ['// hook variables', 'variables: { [[date]]: string; [[!entryId]]: number }']],
      why:['Home envía <code>id</code>, pero el cliente generado espera <code>entryId</code>. La petición acaba en <code>/entries/undefined</code> y falla con un 500.',
           'Home sends <code>id</code>, but the generated client expects <code>entryId</code>. The request ends up at <code>/entries/undefined</code> and fails with a 500.'],
      opus:'y', router:'n' },
    { t:['Crear una receta','Creating a recipe'],
      a:['CreateRecipeModal.tsx', ['createRecipe.mutate({', '  name, servings,', '  ingredients: [[![]]],', '})']],
      b:['routes/recipes.ts', ['// simplified, no transaction', 'await db.insert([[recipes]]).values(recipe)', 'await db.insert([[recipeIngredients]])', '  .values([[!ingredients]])']],
      why:['El formulario siempre manda la lista de ingredientes vacía. El servidor guarda la receta y luego falla al insertar cero ingredientes, sin transacción: queda una receta huérfana y la petición devuelve un 500.',
           'The form always sends an empty ingredient list. The server saves the recipe and then fails to insert zero ingredients, with no transaction: an orphan recipe is left behind and the request returns a 500.'],
      opus:'y', router:'p' },
    { t:['Borrar una porción','Deleting a portion'],
      a:['generated/api.ts', ['fetch(`[[!/api/portions/]]${id}`,', '  { method: "[[DELETE]]" })']],
      b:['routes/foods.ts', ['// mounted at /api/foods', 'router.[[delete]]("[[!/portions/:id]]", …)']],
      why:['El cliente llama a <code>/api/portions/…</code>, pero el servidor sirve esa ruta en <code>/api/foods/portions/…</code>. La petición no llega a ningún sitio.',
           'The client calls <code>/api/portions/…</code>, but the server serves that route at <code>/api/foods/portions/…</code>. The request never reaches it.'],
      opus:'y', router:'y' },
    { t:['¿Qué día es hoy?','What day is today?'],
      a:['routes/dashboard.ts · servidor', ['const today = new Date()', '  .[[!toISOString]]().[[slice]](0, 10)']],
      b:['pages/Home.tsx · cliente', ['const today = [[format]](', '  new Date(), "[[yyyy-MM-dd]]")']],
      why:['El servidor calcula «hoy» en UTC y el cliente en hora local. En España, justo después de medianoche, para el servidor todavía es ayer.',
           'The server works out “today” in UTC and the client in local time. In Spain, just after midnight, it is still yesterday for the server.'],
      opus:'y', router:'y' }
  ];
  var i=0, score=0;

  function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function code(lines){ return lines.map(function(l){
    var out='', re=/\[\[(!?)(.+?)\]\]/g, last=0, m;
    while((m=re.exec(l))){ out+=esc(l.slice(last,m.index)); out+='<button type="button" class="tk"'+(m[1]?' data-bug="1"':'')+'>'+esc(m[2])+'</button>'; last=re.lastIndex; }
    return out+esc(l.slice(last)); }).join('\n'); }
  function verdict(v){ return v==='y'?bi('lo encontró','found it'):(v==='p'?bi('a medias','halfway'):bi('no lo encontró','missed it')); }

  function show(){
    var r=R[i];
    box.querySelector('.fb-stage').innerHTML=
      '<div class="fb-top"><span class="label">'+bi('fallo '+(i+1)+' de 4','bug '+(i+1)+' of 4')+'</span><b>'+bi(r.t[0],r.t[1])+'</b></div>'+
      '<p class="fb-ask">'+bi('Toca la pieza que no encaja entre los dos archivos.','Tap the piece that doesn’t match between the two files.')+'</p>'+
      '<div class="fb-files"><figure><figcaption>'+r.a[0]+'</figcaption><pre>'+code(r.a[1])+'</pre></figure><figure><figcaption>'+r.b[0]+'</figcaption><pre>'+code(r.b[1])+'</pre></figure></div>'+
      '<div class="fb-out" aria-live="polite"></div>';
    box.querySelectorAll('.tk').forEach(function(t){ t.addEventListener('click', function(){ pick(t); }); });
    box.querySelector('.fb-dots').innerHTML=R.map(function(_,k){ return '<i class="'+(k<i?'d':'')+(k===i?' c':'')+'"></i>'; }).join('');
  }
  function pick(t){
    if(box.dataset.lock==='1') return; box.dataset.lock='1';
    var r=R[i], ok=!!t.dataset.bug; if(ok) score++;
    box.querySelectorAll('.tk').forEach(function(x){ x.disabled=true; if(x.dataset.bug) x.classList.add('bug'); else if(x===t) x.classList.add('miss'); });
    box.querySelector('.fb-out').innerHTML=
      '<p class="fb-res '+(ok?'ok':'ko')+'">'+(ok?bi('¡Bien visto!','Well spotted!'):bi('Casi.','Close.'))+'</p><p>'+bi(r.why[0],r.why[1])+'</p>'+
      '<div class="fb-who"><span><b>Opus solo</b> '+verdict(r.opus)+'</span><span class="'+(r.router==='y'?'':'k')+'"><b>model-router</b> '+verdict(r.router)+'</span></div>'+
      '<button type="button" class="fb-next">'+(i<R.length-1?bi('Siguiente fallo →','Next bug →'):bi('Ver el resultado →','See the result →'))+'</button>';
    try{ if(window.goatcounter&&goatcounter.count) goatcounter.count({path:'skills-bug-'+(i+1)+(ok?'-found':'-missed'), event:true}); }catch(e){}
    box.querySelector('.fb-next').addEventListener('click', function(){ box.dataset.lock='0'; i++; if(i<R.length) show(); else end(); box.scrollIntoView({block:'nearest'}); });
  }
  function end(){
    box.querySelector('.fb-dots').innerHTML=R.map(function(){ return '<i class="d"></i>'; }).join('');
    box.querySelector('.fb-stage').innerHTML=
      '<div class="fb-score"><div><b>'+score+'/4</b><span>'+bi('tú','you')+'</span></div><div><b>4/4</b><span>Opus solo</span></div><div class="k"><b>2/4</b><span>model-router '+bi('(+1 a medias)','(+1 halfway)')+'</span></div></div>'+
      '<p>'+bi('Por eso el benchmark no dice «misma calidad por menos dinero». Repartir la tarea entre subagentes la hizo más barata, pero cada uno veía solo su parte, y estos fallos solo aparecen al mirar dos archivos a la vez.',
                'That’s why the benchmark doesn’t say “same quality for less”. Splitting the task across subagents made it cheaper, but each one only saw its own part, and these bugs only show up when you look at two files at once.')+'</p>'+
      '<button type="button" class="fb-next">'+bi('Jugar otra vez ↻','Play again ↻')+'</button>';
    try{ if(window.goatcounter&&goatcounter.count) goatcounter.count({path:'skills-bugs-score-'+score, event:true}); }catch(e){}
    box.querySelector('.fb-next').addEventListener('click', function(){ i=0; score=0; show(); });
  }
  show();
})();
