/* The ticket that splits. Same rules as the app: splitEvenly() in js/calculations.js (work in cents, leftover cents go
   to the first participants) and the sentences of js/describe.js. Who takes part is shared with draw.js. */
(function(){
  var root=document.getElementById('share'); if(!root) return;
  var P=[['Yo','Me','#E84C88'],['Lucía','Lucía','#F2C6A0'],['Carmen','Carmen','#B9C7E0'],['Pablo','Pablo','#BFD8B8'],['Nuria','Nuria','#F0D67A'],['Javier','Javier','#C9BFB2'],['Marta','Marta','#9FD0CC'],['Luis','Luis','#F1AFA4']];
  var on=[0,1,2], gift=false, CENTS=2000, GLYPH={2:'½',3:'⅓',4:'¼',5:'⅕',6:'⅙',8:'⅛'};
  var tk=root.querySelector('.ticket'), who=root.querySelector('.who'), say=root.querySelector('.say'), how=[].slice.call(root.querySelectorAll('.how button'));
  function en(){ return document.documentElement.lang==='en'; }
  function eur(c){ return new Intl.NumberFormat(en()?'en-GB':'es-ES',{style:'currency',currency:'EUR'}).format(c/100); }
  function split(n){ var b=Math.floor(CENTS/n), r=CENTS-b*n; return on.map(function(_,i){ return b+(i<r?1:0); }); }
  function list(a){ return a.length<2?a.join(''):a.slice(0,-1).join(', ')+(en()?' and ':' y ')+a[a.length-1]; }
  P.forEach(function(p,i){ var b=document.createElement('button'); b.type='button'; b.style.setProperty('--c',p[2]); if(!i) b.className='me';
    b.innerHTML='<i aria-hidden="true">'+p[0][0]+'</i><span></span><b></b>'; who.appendChild(b);
    b.addEventListener('click',function(){ if(!i) return; var k=on.indexOf(i); if(k<0){ on.push(i); on.sort(function(a,c){ return a-c; }); } else on.splice(k,1); render(); }); });
  how.forEach(function(b){ b.addEventListener('click',function(){ gift=b.dataset.gift==='1'; render(); }); });
  /* The artwork is our own: a plain ticket, not a copy of the official one */
  function art(){ var g=''; for(var i=0;i<9;i++) g+='<circle cx="318" cy="98" r="'+(14+i*11)+'"/>';
    return '<svg viewBox="0 0 410 200" preserveAspectRatio="none"><rect width="410" height="200" fill="#F5F6F8"/><g fill="none" stroke="#E84C88" stroke-width="1.6" opacity=".55">'+g+'</g><rect x="9" y="9" width="392" height="182" rx="6" fill="none" stroke="#1B2433" stroke-width="1.6"/>'+
      '<g fill="#1B2433" font-family="Space Grotesk, sans-serif"><text x="26" y="40" font-size="17" font-weight="500">'+(en()?'Christmas draw':'Sorteo de Navidad')+'</text><text x="24" y="108" font-size="66" font-weight="700" letter-spacing="4">22106</text><text x="384" y="42" font-size="24" font-weight="700" text-anchor="end">'+(en()?'€20':'20 €')+'</text></g></svg>'; }
  function fit(){ var w=tk.clientWidth; [].forEach.call(tk.children,function(s,i){ var v=s.firstChild; v.style.width=w+'px'; v.style.left=(-i*w/tk.children.length)+'px'; }); }
  function sentences(a){
    var n=on.length, E=en(), oth=on.slice(1).map(function(i){ return P[i][0]; }), o=[];
    o.push(E?'It costs '+eur(CENTS)+' and you pay for it.':'Cuesta '+eur(CENTS)+' y lo pagas tú.');
    if(n===1){ o.push(E?'It’s all yours.':'Es entero para ti.'); return o.join(' '); }
    var part=GLYPH[n]||'1/'+n;
    if(n<=4) o.push(E?'You, '+list(oth)+' play it: each person has '+part+' of the ticket.':'Lo jugáis '+list(['tú'].concat(oth))+': cada persona lleva '+part+' de décimo.');
    else o.push(E?n+' people play it (you and '+(n-1)+' more): each person has '+part+' of the ticket.':'Lo jugáis '+n+' personas (tú y '+(n-1)+' más): cada persona lleva '+part+' de décimo.');
    if(gift){ o.push(n===2?(E?'It’s a gift from you: '+oth[0]+' doesn’t have to pay you back.':'Es un regalo tuyo: '+oth[0]+' no te tiene que devolver nada.'):(E?'It’s a gift from you: nobody has to pay you back.':'Es un regalo tuyo: nadie te tiene que devolver nada.')); o.push(E?'In the end, it costs you '+eur(CENTS)+'.':'Al final, a ti te cuesta '+eur(CENTS)+'.'); return o.join(' '); }
    var r=a.slice(1), lo=Math.min.apply(0,r), hi=Math.max.apply(0,r), sum=r.reduce(function(x,y){ return x+y; },0);
    if(n===2) o.push(E?oth[0]+' has to pay you back '+eur(r[0])+'.':oth[0]+' te tiene que devolver '+eur(r[0])+'.');
    else { var w=oth.length<=4?list(oth):(E?'The other '+oth.length:'Los otros '+oth.length), am=lo===hi?eur(lo):(E?'between '+eur(lo)+' and '+eur(hi):'entre '+eur(lo)+' y '+eur(hi));
      o.push(E?w+' have to pay you back '+am+' each ('+eur(sum)+' in total).':w+' te tienen que devolver '+am+' cada uno ('+eur(sum)+' en total).'); }
    o.push(E?'In the end, it costs you '+eur(a[0])+'.':'Al final, a ti te cuesta '+eur(a[0])+'.');
    return o.join(' ');
  }
  function render(){
    var n=on.length, a=split(n);
    tk.innerHTML=on.map(function(i){ return '<div class="sl">'+art()+(n>1?'<span class="av" style="background:'+P[i][2]+'">'+P[i][en()?1:0][0]+'</span>':'')+'</div>'; }).join(''); fit();
    tk.style.setProperty('--gap','0px'); tk.offsetWidth; requestAnimationFrame(function(){ tk.style.setProperty('--gap',n>1?(n>5?'2px':'4px'):'0px'); [].forEach.call(tk.children,function(s,i){ s.style.transform=n>1?'rotate('+((i-(n-1)/2)*(n>5?.5:1.1)).toFixed(2)+'deg) translateY('+(Math.abs(i-(n-1)/2)*(n>5?1:2)).toFixed(1)+'px)':'none'; }); });
    [].forEach.call(who.children,function(b,i){ var k=on.indexOf(i); b.setAttribute('aria-pressed',k>=0); b.children[0].textContent=P[i][en()?1:0][0]; b.children[1].textContent=P[i][en()?1:0]; b.children[2].textContent=k<0?'–':eur(gift?(i?0:CENTS):a[k]); });
    how.forEach(function(b){ b.setAttribute('aria-pressed',String((b.dataset.gift==='1')===gift)); });
    say.textContent=sentences(a);
    window.lotterySplit={q:1,n:n,names:{es:on.map(function(i){ return P[i][0]; }),en:on.map(function(i){ return P[i][1]; })}}; document.dispatchEvent(new Event('split:change'));
  }
  addEventListener('resize',fit);
  document.querySelectorAll('.lang-switch button').forEach(function(b){ b.addEventListener('click',function(){ setTimeout(render,0); }); });
  render();
})();
