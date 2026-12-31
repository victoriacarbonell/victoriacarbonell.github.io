/* Demos of the code section: they run the same rules as the module (models/logistics_dashboard.py and
   models/stock_picking.py, in its private repository), rewritten in JavaScript. */
(function(){
  var C=window.codeBox; if(!C) return;
  var box=C.box, en=C.en;
  function out(id){ return box.querySelector('#cv-'+id+' output'); }
  function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;'); }

  /* One rule: the domain behind each figure */
  var OPEN='("state", "in", ("confirmed", "waiting", "assigned"))', RECEIPT='("lgd_logistic_kind", "=", "receipt")';
  var D={late:[RECEIPT,OPEN,'("scheduled_date", "<", now)'],week:[RECEIPT,OPEN,'("scheduled_date", ">=", week_start)','("scheduled_date", "<", week_end)']};
  C.pick('#cv-source .pick',function(b){
    out('source').innerHTML='<b>'+(en()?'Counts and opens with':'Cuenta y abre con')+'</b>'+D[b.dataset.v].map(function(d){ return '<code>'+esc(d)+'</code>'; }).join('<br>');
  });

  /* Sorting: classify_transfer(), without the return_id case */
  var STOCK=['internal','transit'], src, dst;
  function classify(s,d){
    var inS=STOCK.indexOf(s)>=0, inD=STOCK.indexOf(d)>=0;
    if((s==='customer'&&inD)||(inS&&d==='supplier')||(s==='customer'&&d==='supplier')) return 'return';
    if(s==='supplier'&&d==='customer') return 'dropship';
    if(s==='supplier'&&inD) return 'receipt';
    if(inS&&d==='customer') return 'delivery';
    return 'internal';
  }
  var K={
    'return':[['Devolución','Va aparte: ni suma ni resta entregas.'],['Return','Kept apart: it neither adds to nor subtracts from deliveries.']],
    dropship:[['Envío directo del proveedor','No pasa por el almacén, pero al cliente le llega: cuenta como entrega.'],['Dropship','It never touches the warehouse, but the customer gets it: it counts as a delivery.']],
    receipt:[['Recepción','Entra mercancía en el almacén.'],['Receipt','Goods come into the warehouse.']],
    delivery:[['Entrega','Sale del almacén hacia el cliente.'],['Delivery','It leaves the warehouse for the customer.']],
    internal:[['Movimiento interno','No cuenta como recepción ni como entrega.'],['Internal move','It counts as neither a receipt nor a delivery.']]};
  function kind(){ if(!src||!dst) return; var t=K[classify(src,dst)][en()?1:0]; out('kind').innerHTML='<b>'+t[0]+'</b>'+t[1]; }
  C.pick('#cv-kind .src',function(b){ src=b.dataset.v; kind(); });
  C.pick('#cv-kind .dst',function(b){ dst=b.dataset.v; kind(); });

  /* Time zone: local_day() on both dates, then the difference in days */
  var DUE=new Date('2026-11-10T17:00:00Z'), DONE=new Date('2026-11-11T04:30:00Z');
  function localDay(d,tz){ var p={}; new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(d).forEach(function(x){ p[x.type]=+x.value; }); return Date.UTC(p.year,p.month-1,p.day); }
  C.pick('#cv-zone .pick',function(b){
    var tz=b.dataset.v, delay=(localDay(DONE,tz)-localDay(DUE,tz))/864e5, when=new Intl.DateTimeFormat(en()?'en-GB':'es-ES',{timeZone:tz,day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(DONE);
    out('zone').innerHTML='<b>'+(delay<=0?(en()?'On time':'A tiempo'):(en()?delay+' day late':delay+' día tarde'))+'</b>'+(en()?'There, it was delivered on ':'Allí se entregó el ')+when+'.';
  });
})();
