/* Hero illustration: layered scene (sky, vortex, cloud banks, figure) plus a light layer drawn on canvas.
   Idle: breathing, slow vortex, drifting clouds, sparks gliding on the rings, motes, water sway and glints.
   Pointer: a soft light follows it and gathers the motes; the dog wags when you come near.
   Click: a few sparks where you tap and ripples on the water below it.
   Pointer position tilts the scene and shifts the layers by depth. Off with reduced motion or "Pause animations". */
(function(){
  var el=document.getElementById('med'); if(!el) return;
  var root=document.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sky=el.closest('.sky'), bar=document.getElementById('topbar');
  /* Nav sits clear over the sky until the hero has scrolled under it; the scene drifts by depth as it leaves */
  if(sky){var sq=0;function onScroll(){sq=0;var r=sky.getBoundingClientRect();if(bar)bar.classList.toggle('over',r.bottom>72);
      if(!reduce&&!root.classList.contains('still')){var y=Math.max(0,Math.min(-r.top,r.height));sky.style.setProperty('--sy',y.toFixed(1));}}
    addEventListener('scroll',function(){if(!sq)sq=requestAnimationFrame(onScroll);},{passive:true});addEventListener('resize',onScroll);onScroll();}
  if(reduce) return;
  var cv=el.querySelector('.m-fx'), cx=cv.getContext('2d');
  var rb=el.querySelector('.m-rb'), rbx=rb&&rb.getContext('2d');
  var fr=el.querySelector('.m-front'), frx=fr&&fr.getContext('2d'), FW=0, FH=0, front=[];
  var wt=el.querySelector('.m-wt'), wx=wt&&wt.getContext('2d'), bgs={night:el.querySelector('.cb-night'),day:el.querySelector('.cb-day')},bgi=bgs.night;
  var W=840, H=756;
  var RINGS=[{x:416,y:394,rx:172,ry:32,a:[0,Math.PI]},{x:414,y:447,rx:162,ry:16,a:[1.6,1.6+Math.PI]}];
  var fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
  var k=1, dpr=1;
  function size(){var r={width:cv.offsetWidth,height:cv.offsetHeight};dpr=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);k=cv.width/W;if(wt){wt.width=cv.width;wt.height=cv.height;}if(rb){rb.width=cv.width;rb.height=cv.height;}
    if(fr){FW=fr.offsetWidth;FH=fr.offsetHeight;fr.width=Math.round(FW*dpr);fr.height=Math.round(FH*dpr);front=[];for(var j=0;j<6;j++)front.push({x:Math.random()*FW,y:Math.random()*FH,r:3+Math.random()*6,v:6+Math.random()*12,p:Math.random()*6.3,w:.6+Math.random()*1.2});}}
  size(); addEventListener('resize',size);
  function rnd(a,b){return a+Math.random()*(b-a)}
  var motes=[];for(var i=0;i<44;i++)motes.push({x:rnd(0,W),y:rnd(0,560),v:rnd(4,11),s:rnd(.5,1.4),p:rnd(0,6.28),w:rnd(1,2.2),vx:0,vy:0});
  var glints=[];for(i=0;i<26;i++){glints.push({x:rnd(0,W),y:rnd(562,752),l:rnd(5,16),p:rnd(0,6.28),w:rnd(.6,1.6)});}
  var burst=[],ripples=[],boost=0,hover=0,hv=0;
  var nx=0,ny=0,tx=0,ty=0;
  /* a soft light that follows the pointer through the scene, and the motes it gathers */
  var fly={x:W*.7,y:220,tx:W*.7,ty:220,on:0,a:0};
  function dark(){return root.getAttribute('data-mode')==='dark';}
  function dot(x,y,r,a,c){var g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+c+','+a+')');g.addColorStop(1,'rgba('+c+',0)');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,6.2832);cx.fill();}
  function frame(t,dt){
    cx.setTransform(k,0,0,k,0,0);cx.clearRect(0,0,W,H);cx.globalCompositeOperation='lighter';
    var s=t/1000, dk=dark(); bgi=dk?bgs.night:bgs.day;
    var C={spark:dk?'255,214,150':'255,196,130',mote:dk?'255,226,190':'255,214,170',fly:dk?'255,200,150':'245,160,90',rip:dk?'255,214,170':'255,255,255'};
    // water: the reflection sways row by row, more toward the viewer
    if(wx&&bgi.complete&&bgi.naturalWidth){var sx=bgi.naturalWidth/W;wx.setTransform(k,0,0,k,0,0);wx.clearRect(0,0,W,H);
      for(var y=556;y<H;y+=2){var d=(y-556)/(H-556),amp=.3+d*2.2,o=amp*Math.sin(y*.2-s*1.3)+amp*.45*Math.sin(y*.057+s*.7);
        wx.drawImage(bgi,0,y*sx,bgi.naturalWidth,2*sx,o-3,y,W+6,2);}
      wx.lineCap='round';
      // fade the swaying rows into the still sky at both sides, so there is no seam
      wx.globalCompositeOperation='destination-in';var fg=wx.createLinearGradient(0,0,W,0);fg.addColorStop(0,'rgba(0,0,0,0)');fg.addColorStop(.32,'#000');fg.addColorStop(.68,'#000');fg.addColorStop(1,'rgba(0,0,0,0)');wx.fillStyle=fg;wx.fillRect(0,0,W,H);wx.globalCompositeOperation='source-over';
      ripples=ripples.filter(function(r){r.t+=dt;var p=r.t/2.4;if(p>=1)return false;if(p<0)return true;var e=1-Math.pow(1-p,3),rx=14+e*230;wx.strokeStyle='rgba('+C.rip+','+(.55*(1-p))+')';wx.lineWidth=1.4;wx.beginPath();wx.ellipse(r.x,r.y,rx,rx*.1,0,0,6.2832);wx.stroke();return true;});
      glints.forEach(function(g){var a=Math.max(0,Math.sin(s*g.w+g.p))*.45;if(a<.02)return;wx.strokeStyle='rgba(255,232,200,'+a+')';wx.lineWidth=1.2;wx.beginPath();wx.moveTo(g.x-g.l/2,g.y);wx.lineTo(g.x+g.l/2,g.y);wx.stroke();});
    }
    // the rings: back half behind the figure, front half in front, drawn crisp
    if(rbx){rbx.setTransform(k,0,0,k,0,0);rbx.clearRect(0,0,W,H);}
    var pulse=.85+.15*Math.sin(s*1.6);
    function ringArc(g,R,a0,a1,op){[[14,.10],[7,.22],[3.2,.55],[1.6,1]].forEach(function(w,i){g.strokeStyle=i<3?'rgba(255,170,90,'+(w[1]*op*pulse).toFixed(3)+')':'rgba(255,240,220,'+(op*pulse).toFixed(3)+')';g.lineWidth=w[0];g.lineCap='round';g.beginPath();g.ellipse(R.x,R.y,R.rx,R.ry,0,a0,a1);g.stroke();});}
    cx.globalCompositeOperation='lighter';
    RINGS.forEach(function(R){if(rbx){rbx.globalCompositeOperation='lighter';ringArc(rbx,R,Math.PI,2*Math.PI,.75);}ringArc(cx,R,0,Math.PI,1);});
    // sparks gliding along the two rings
    var sp=(.32+hv*.35+boost*1.6);
    RINGS.forEach(function(R,ri){R.a=R.a.map(function(a){return a+sp*dt*(ri?-1:1)});
      R.a.forEach(function(a){for(var j=0;j<9;j++){var b=a-(ri?-1:1)*j*.045,sn=Math.sin(b),cs=Math.cos(b);
        var f=(1-j/9);if(sn>0){dot(R.x+R.rx*cs,R.y+R.ry*sn,(j?3.6:8)*(.7+hv*.4),f*(j?.3:.85),C.spark);}else if(rbx){var g2=rbx.createRadialGradient(R.x+R.rx*cs,R.y+R.ry*sn,0,R.x+R.rx*cs,R.y+R.ry*sn,(j?3.6:8));g2.addColorStop(0,'rgba('+C.spark+','+(f*(j?.25:.7))+')');g2.addColorStop(1,'rgba('+C.spark+',0)');rbx.fillStyle=g2;rbx.beginPath();rbx.arc(R.x+R.rx*cs,R.y+R.ry*sn,(j?3.6:8),0,6.2832);rbx.fill();}}});});
    // the pointer's light
    fly.x+=(fly.tx-fly.x)*Math.min(1,dt*7);fly.y+=(fly.ty-fly.y)*Math.min(1,dt*7);fly.a+=(fly.on-fly.a)*Math.min(1,dt*4);
    if(fly.a>.02){dot(fly.x,fly.y,70,.1*fly.a,C.fly);}
    // motes rise; near the light they drift toward it and brighten
    for(var i=0;i<motes.length;i++){var m=motes[i];
      var dx=fly.x-m.x,dy=fly.y-m.y,dd=Math.hypot(dx,dy)||1,pull=fly.a*Math.max(0,1-dd/220);
      m.vx+=(dx/dd*pull*38-m.vx)*Math.min(1,dt*2);m.vy+=(dy/dd*pull*38-m.vy)*Math.min(1,dt*2);
      m.y+=(-m.v*(1-pull*.8))*dt+m.vy*dt;m.x+=Math.sin(s*.35+m.p)*.07+m.vx*dt;
      if(m.y<-4){m.y=560;m.x=rnd(0,W);m.vx=m.vy=0;}
      var a=(.3+.3*Math.sin(s*m.w+m.p)+pull*.5)*Math.min(1,(560-m.y)/60);dot(m.x,m.y,m.s*3.2*(1+pull*.6),Math.max(0,a),C.mote);}
    // ripples and the little burst from a tap
    trail=trail.filter(function(b){b.t+=dt;if(b.t>b.l)return false;b.x+=b.vx*dt;b.y+=b.vy*dt;var p=b.t/b.l;dot(b.x,b.y,b.s*(1-p*.6),.9*(1-p),C.fly);return true;});
    burst=burst.filter(function(b){b.t+=dt;if(b.t>b.l)return false;b.vx*=.94;b.vy=b.vy*.94-8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;var p=b.t/b.l;dot(b.x,b.y,b.s*(1-p*.4),.8*(1-p),C.spark);return true;});
    boost*=Math.pow(.2,dt);
    if(frx){frx.setTransform(dpr,0,0,dpr,0,0);frx.clearRect(0,0,FW,FH);frx.globalCompositeOperation='lighter';
      var fc=dk?'255,214,170':'255,190,130';
      front.forEach(function(f){f.y-=f.v*dt;f.x+=Math.sin(s*.3+f.p)*.25;if(f.y<-30){f.y=FH+30;f.x=Math.random()*FW;}
        var a=(.35+.3*Math.sin(s*f.w+f.p))*(dk?1:.8),g=frx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r*4);
        g.addColorStop(0,'rgba('+fc+','+a.toFixed(3)+')');g.addColorStop(.25,'rgba('+fc+','+(a*.45).toFixed(3)+')');g.addColorStop(1,'rgba('+fc+',0)');
        frx.fillStyle=g;frx.beginPath();frx.arc(f.x,f.y,f.r*4,0,6.2832);frx.fill();});}
  }
  var active=false;
  function apply(){var T=performance.now()/1000,gx=active?tx:Math.sin(T*.23)*.35,gy=active?ty:Math.sin(T*.17+1)*.22;nx+=(gx-nx)*.05;ny+=(gy-ny)*.05;hv+=(hover-hv)*.06;
    el.style.setProperty('--nx',(Math.round(nx*20)/20).toFixed(3));el.style.setProperty('--ny',(Math.round(ny*20)/20).toFixed(3));el.style.setProperty('--hv',hv.toFixed(3));}
  var last=0,raf=0,onscreen=true;
  function loop(t){raf=0;if(!run())return;var dt=Math.min(.05,last?(t-last)/1000:.016);last=t;apply();frame(t,dt);raf=requestAnimationFrame(loop);}
  function run(){return onscreen&&!document.hidden&&!root.classList.contains('still');}
  function kick(){if(!raf&&run()){last=0;raf=requestAnimationFrame(loop);}}
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){onscreen=es[0].isIntersecting;kick();}).observe(el);
  document.addEventListener('visibilitychange',kick);
  new MutationObserver(function(){if(root.classList.contains('still')){cx.clearRect(0,0,cv.width,cv.height);if(rbx)rbx.clearRect(0,0,rb.width,rb.height);if(frx)frx.clearRect(0,0,fr.width,fr.height);if(wx)wx.clearRect(0,0,wt.width,wt.height);}kick();}).observe(root,{attributes:true,attributeFilter:['class']});
  function toScene(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
  var hero=el.closest('.hero')||el;
  function wag(){if(!run())return;el.classList.remove('wag');void el.offsetWidth;el.classList.add('wag');}
  el.addEventListener('animationend',function(e){if(e.animationName==='m-wag')el.classList.remove('wag');});
  (function idle(){setTimeout(function(){wag();idle();},rnd(8000,14000));})();
  var nearDog=false;
  var orb=null,ring=null,ox=0,oy=0,rx2=0,ry2=0,px=0,py=0,orbOn=false,trail=[],lastPX=null,lastPY=null;
  if(false){
    orb=document.createElement('div');orb.className='orb';orb.setAttribute('aria-hidden','true');
    ring=document.createElement('div');ring.className='orb-ring';ring.setAttribute('aria-hidden','true');
    hero.appendChild(ring);hero.appendChild(orb);hero.classList.add('has-orb');
    (function follow(){
      ox+=(px-ox)*.35;oy+=(py-oy)*.35;rx2+=(px-rx2)*.14;ry2+=(py-ry2)*.14;
      orb.style.transform='translate3d('+ox.toFixed(1)+'px,'+oy.toFixed(1)+'px,0)';
      ring.style.transform='translate3d('+rx2.toFixed(1)+'px,'+ry2.toFixed(1)+'px,0)';
      requestAnimationFrame(follow);
    })();
    hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;
      if(!orbOn){ox=rx2=px;oy=ry2=py;orbOn=true;hero.classList.add('orb-on');}
      hero.classList.toggle('orb-link',!!e.target.closest('a,button'));
      var q=toScene(e);if(lastPX!==null){var d=Math.hypot(q.x-lastPX,q.y-lastPY);var n=Math.min(4,Math.floor(d/6));for(var i=0;i<n;i++)trail.push({x:q.x+rnd(-4,4),y:q.y+rnd(-4,4),vx:rnd(-12,12),vy:rnd(-20,4),t:0,l:rnd(.5,.9),s:rnd(1.6,3.2)});}
      lastPX=q.x;lastPY=q.y;});
    hero.addEventListener('pointerleave',function(){orbOn=false;hero.classList.remove('orb-on','orb-link');lastPX=null;});
    hero.addEventListener('pointerdown',function(){hero.classList.remove('orb-pop');void hero.offsetWidth;hero.classList.add('orb-pop');});
  }
  if(fine){
    hero.addEventListener('pointermove',function(e){active=true;var r=hero.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(r.width*.5)));ty=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/(r.height*.5)));
      var q=toScene(e),inside=q.x>0&&q.x<W&&q.y>0&&q.y<H;fly.tx=q.x;fly.ty=q.y;fly.on=inside?1:0;
      hover=(q.x>200&&q.x<820&&q.y>120&&q.y<720)?1:0;var dog=q.x>620&&q.x<810&&q.y>400&&q.y<700;if(dog&&!nearDog)wag();nearDog=dog;});
    hero.addEventListener('pointerleave',function(){active=false;tx=ty=0;fly.on=0;nearDog=false;hover=0;});
  }
  hero.addEventListener('click',function(e){if(!run()||e.target.closest('a,button'))return;boost=1;var q=toScene(e);
    if(q.x>620&&q.y>400)wag();
    for(var i=0;i<0;i++){var an=rnd(0,6.2832),v=rnd(40,140);burst.push({x:q.x,y:q.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,t:0,l:rnd(.9,1.6),s:rnd(2.5,5)});}
    var wy=q.y>600?q.y:Math.max(610,Math.min(740,q.y+120));
    ripples.push({x:q.x,y:wy,t:0},{x:q.x,y:wy,t:-.4},{x:q.x,y:wy,t:-.8});});
  kick();
})();
