/* "Try it": threshold binarisation and blob detection on a real photo of the parts, in the browser.
   Same steps as the app (threshold, then shapes and the holes inside them), simplified: connected components
   instead of OpenCV contours. The photo is front-lit, unlike the backlight the app used, which is the point. */
(function(){
  var box=document.getElementById('try-threshold'); if(!box) return;
  var cv=box.querySelector('canvas'), cx=cv.getContext('2d', {willReadFrequently:true});
  var sT=box.querySelector('#thr'), sA=box.querySelector('#minarea'), vT=box.querySelector('#thrv'), vA=box.querySelector('#minareav');
  var mode='overlay', adaptive=false, gray=null, W=0, H=0, integ=null;
  var out={parts:box.querySelector('#o-parts'), holes:box.querySelector('#o-holes')};
  var img=new Image();
  img.onload=function(){
    W=420; H=Math.round(img.height*W/img.width); cv.width=W; cv.height=H;
    cx.drawImage(img,0,0,W,H);
    var d=cx.getImageData(0,0,W,H).data; gray=new Uint8Array(W*H);
    for(var i=0;i<W*H;i++) gray[i]=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;
    integ=new Float64Array((W+1)*(H+1));
    for(var y=1;y<=H;y++){ var row=0; for(var x=1;x<=W;x++){ row+=gray[(y-1)*W+x-1]; integ[y*(W+1)+x]=integ[(y-1)*(W+1)+x]+row; } }
    run();
  };
  img.src=box.dataset.src;

  function mean(x,y,r){ var x0=Math.max(0,x-r), y0=Math.max(0,y-r), x1=Math.min(W,x+r+1), y1=Math.min(H,y+r+1);
    var s=integ[y1*(W+1)+x1]-integ[y0*(W+1)+x1]-integ[y1*(W+1)+x0]+integ[y0*(W+1)+x0]; return s/((x1-x0)*(y1-y0)); }

  function run(){
    if(!gray) return;
    var t=+sT.value, minA=+sA.value; vT.textContent=adaptive ? '−'+t : t; vA.textContent=minA+' px';
    /* 1. Binarise: a pixel is "part" when darker than the threshold (global) or than its neighbourhood minus t (adaptive) */
    var bin=new Uint8Array(W*H);
    for(var y=0;y<H;y++) for(var x=0;x<W;x++){ var i=y*W+x;
      bin[i] = adaptive ? (gray[i] < mean(x,y,18)-t ? 1:0) : (gray[i] < t ? 1:0); }
    /* 2. Label connected regions of both values (4-neighbourhood) */
    var lab=new Int32Array(W*H).fill(-1), comps=[], stack=new Int32Array(W*H);
    for(var s=0;s<W*H;s++){ if(lab[s]>=0) continue;
      var v=bin[s], id=comps.length, c={v:v, n:0, x0:W, y0:H, x1:0, y1:0, edge:false}, sp=0; stack[sp++]=s; lab[s]=id;
      while(sp){ var p=stack[--sp], px=p%W, py=(p-px)/W; c.n++;
        if(px<c.x0)c.x0=px; if(px>c.x1)c.x1=px; if(py<c.y0)c.y0=py; if(py>c.y1)c.y1=py;
        if(px===0||py===0||px===W-1||py===H-1) c.edge=true;
        if(px>0 && lab[p-1]<0 && bin[p-1]===v){ lab[p-1]=id; stack[sp++]=p-1; }
        if(px<W-1 && lab[p+1]<0 && bin[p+1]===v){ lab[p+1]=id; stack[sp++]=p+1; }
        if(py>0 && lab[p-W]<0 && bin[p-W]===v){ lab[p-W]=id; stack[sp++]=p-W; }
        if(py<H-1 && lab[p+W]<0 && bin[p+W]===v){ lab[p+W]=id; stack[sp++]=p+W; } }
      comps.push(c); }
    /* 3. Parts = dark regions above the minimum area. Holes = small light regions enclosed by a part */
    var parts=[]; comps.forEach(function(c,i){ if(c.v===1 && c.n>=minA){ c.holes=0; c.id=i; parts.push(c); } });
    var holes=0;
    comps.forEach(function(c,i){ if(c.v!==0 || c.edge || c.n<6) return;
      var s0=-1; for(var y=c.y0;y<=c.y1 && s0<0;y++) for(var x=c.x0;x<=c.x1;x++){ if(lab[y*W+x]===i){ s0=y*W+x; break; } }
      var outer = s0%W>0 ? comps[lab[s0-1]] : null;
      if(outer && outer.v===1 && outer.n>=minA){ outer.holes++; holes++; } });
    /* 4. Draw */
    var o=cx.createImageData(W,H), od=o.data;
    cx.drawImage(img,0,0,W,H); var src=cx.getImageData(0,0,W,H).data;
    for(var k=0;k<W*H;k++){ var j=k*4, isPart=bin[k] && comps[lab[k]].n>=minA;
      if(mode==='binary'){ if(isPart){ od[j]=27; od[j+1]=36; od[j+2]=51; } else { od[j]=245; od[j+1]=246; od[j+2]=248; } }
      else { od[j]=src[j]; od[j+1]=src[j+1]; od[j+2]=src[j+2]; if(isPart){ od[j]=(src[j]+232*2)/3; od[j+1]=(src[j+1]+76*2)/3; od[j+2]=(src[j+2]+136*2)/3; } }
      od[j+3]=255; }
    cx.putImageData(o,0,0);
    cx.lineWidth=1.5; cx.strokeStyle='#1B2433'; cx.font='600 11px "JetBrains Mono", monospace';
    parts.forEach(function(c,n){ cx.strokeRect(c.x0-2.5, c.y0-2.5, c.x1-c.x0+5, c.y1-c.y0+5);
      var tag='#'+(n+1)+(c.holes?' · ⌀'+c.holes:''), tw=cx.measureText(tag).width+8, ty=Math.max(0,c.y0-17);
      cx.fillStyle='#1B2433'; cx.fillRect(c.x0-3, ty, tw, 14); cx.fillStyle='#F5F6F8'; cx.fillText(tag, c.x0+1, ty+11); });
    out.parts.textContent=parts.length; out.holes.textContent=holes;
    var hit=parts.length===10; box.classList.toggle('hit',hit);
    if(hit && !box.dataset.won){ box.dataset.won='1'; try{ if(window.goatcounter&&goatcounter.count) goatcounter.count({path:'vision-threshold-10', event:true}); }catch(e){} }
  }
  var raf=0; function later(){ if(!raf) raf=requestAnimationFrame(function(){ raf=0; run(); }); }
  sT.addEventListener('input', later); sA.addEventListener('input', later);
  box.querySelectorAll('[data-mode]').forEach(function(b){ b.addEventListener('click', function(){ mode=b.dataset.mode;
    box.querySelectorAll('[data-mode]').forEach(function(x){ x.setAttribute('aria-pressed', x===b); }); run(); }); });
  box.querySelectorAll('[data-adapt]').forEach(function(b){ b.addEventListener('click', function(){ adaptive=b.dataset.adapt==='1';
    box.querySelectorAll('[data-adapt]').forEach(function(x){ x.setAttribute('aria-pressed', x===b); });
    sT.min=adaptive?2:40; sT.max=adaptive?40:220; sT.value=adaptive?14:120; run(); }); });
})();
