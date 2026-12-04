/* Hero illustration: layered scene (sky, vortex, cloud banks, figure) plus a light layer drawn on canvas.
   Idle: breathing, slow vortex, drifting clouds, bulb glow, sparks orbiting the rings, motes, water glints.
   Hover: brighter glow, faster rings, a slight lift. Click: a burst of sparks and a ripple on the water.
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
  var wt=el.querySelector('.m-wt'), wx=wt&&wt.getContext('2d'), bgi=el.querySelector('.m-bg');
  var W=840, H=756, BX=413, BY=432;
  var RINGS=[{x:416,y:383,rx:172,ry:22,a:[0,Math.PI]},{x:414,y:446,rx:161,ry:16,a:[1.6,1.6+Math.PI]}];
  var fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
  var k=1, dpr=1;
  function size(){var r=el.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);k=cv.width/W;if(wt){wt.width=cv.width;wt.height=cv.height;}}
  size(); addEventListener('resize',size);
  function rnd(a,b){return a+Math.random()*(b-a)}
  var motes=[];for(var i=0;i<56;i++)motes.push({x:rnd(0,W),y:rnd(0,560),v:rnd(5,14),s:rnd(.5,1.5),p:rnd(0,6.28),w:rnd(1.2,2.6)});
  var glints=[];for(i=0;i<26;i++){var gy=rnd(562,752),gx=rnd(0,W);glints.push({x:gx,y:gy,l:rnd(5,16),p:rnd(0,6.28),w:rnd(.6,1.6)});}
  var bokeh=[];for(i=0;i<7;i++)bokeh.push({x:rnd(0,W),y:rnd(0,H),r:rnd(14,30),v:rnd(4,9),p:rnd(0,6.28)});
  var burst=[],ripples=[],flash=0,boost=0,hover=0,hv=0;
  var nx=0,ny=0,tx=0,ty=0;
  function dot(x,y,r,a,c){var g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+c+','+a+')');g.addColorStop(1,'rgba('+c+',0)');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,6.2832);cx.fill();}
  function frame(t,dt){
    cx.setTransform(k,0,0,k,0,0);cx.clearRect(0,0,W,H);cx.globalCompositeOperation='lighter';
    var s=t/1000;
    // water: the reflection sways row by row, more toward the viewer
    if(wx&&bgi.complete&&bgi.naturalWidth){var sx=bgi.naturalWidth/W;wx.setTransform(k,0,0,k,0,0);wx.clearRect(0,0,W,H);
      for(var y=556;y<H;y+=2){var d=(y-556)/(H-556),amp=.35+d*2.6,o=amp*Math.sin(y*.21-s*1.7)+amp*.45*Math.sin(y*.057+s*.9);
        wx.drawImage(bgi,0,y*sx,bgi.naturalWidth,2*sx,o-3,y,W+6,2);}
    // glints on the water, drawn behind the figure
    wx.lineCap='round';
    glints.forEach(function(g){var a=Math.max(0,Math.sin(s*g.w+g.p))*.5;if(a<.02)return;wx.strokeStyle='rgba(255,220,235,'+a+')';wx.lineWidth=1.2;wx.beginPath();wx.moveTo(g.x-g.l/2,g.y);wx.lineTo(g.x+g.l/2,g.y);wx.stroke();});
    }
    // bulb glow: a slow breath with a little irregular flicker, and its light on the figure
    var fl=.05*Math.sin(s*7.3+1)*Math.sin(s*3.1)+.03*Math.sin(s*13.7);
    var I=.6+.16*Math.sin(s*2.4)+fl+hv*.45+flash*.9;
    el.style.setProperty('--lit',Math.min(1,.2+.22*(I-.4)+flash*.5).toFixed(3));
    dot(BX,BY,78+10*Math.sin(s*2.4)+hv*24,.30*I,'255,176,84');
    dot(BX,BY,26,.38*I,'255,236,196');
    // sparks orbiting the two rings
    var sp=(.55+hv*.7+boost*2.2);
    RINGS.forEach(function(R,ri){R.a=R.a.map(function(a){return a+sp*dt*(ri?-1:1)});
      R.a.forEach(function(a){for(var j=0;j<7;j++){var b=a-(ri?-1:1)*j*.05,sn=Math.sin(b),cs=Math.cos(b);
        var vis=sn>0?1:Math.max(0,Math.min(1,(Math.abs(cs)-.62)/.14));if(!vis)continue;
        var f=(1-j/7);dot(R.x+R.rx*cs,R.y+R.ry*sn,(j?4:9)*(.6+hv*.5),vis*f*(j?.35:.9),'255,214,150');}});});
    // motes rising through the sky
    var n=Math.round(34+hv*22);
    for(var i=0;i<n;i++){var m=motes[i];m.y-=m.v*dt*(1+hv*.6);m.x+=Math.sin(s*.4+m.p)*.08;if(m.y<-4){m.y=560;m.x=rnd(0,W);}
      var a=(.35+.35*Math.sin(s*m.w+m.p))*Math.min(1,(560-m.y)/60);dot(m.x,m.y,m.s*3.2,a,'255,226,236');}
    // a few out-of-focus specks close to the viewer
    bokeh.forEach(function(b){b.y-=b.v*dt;b.x+=Math.sin(s*.3+b.p)*.12;if(b.y<-40){b.y=H+40;b.x=rnd(0,W);}dot(b.x,b.y,b.r,.07+.04*Math.sin(s*.7+b.p),'255,214,236');});
    // ripples and burst
    ripples=ripples.filter(function(r){r.t+=dt;var p=r.t/1.8;if(p>=1)return false;if(p<0)return true;cx.strokeStyle='rgba(255,214,170,'+(.55*(1-p))+')';cx.lineWidth=1.6;cx.beginPath();cx.ellipse(r.x,r.y,30+p*360,(30+p*360)*.09,0,0,6.2832);cx.stroke();return true;});
    if(flash>.02){cx.strokeStyle='rgba(255,220,160,'+flash*.5+')';cx.lineWidth=2;for(var q=0;q<16;q++){var an=q/16*6.2832+.2,r0=40,r1=40+170*(1-flash)+60;cx.beginPath();cx.moveTo(BX+Math.cos(an)*r0,BY+Math.sin(an)*r0);cx.lineTo(BX+Math.cos(an)*r1,BY+Math.sin(an)*r1);cx.stroke();}}
    burst=burst.filter(function(b){b.t+=dt;if(b.t>b.l)return false;b.vx*=.965;b.vy=b.vy*.965+14*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;var p=b.t/b.l;dot(b.x,b.y,b.s*(1-p*.5),.9*(1-p),'255,210,140');return true;});
    flash*=Math.pow(.05,dt);boost*=Math.pow(.12,dt);
  }
  function apply(){nx+=(tx-nx)*.08;ny+=(ty-ny)*.08;hv+=(hover-hv)*.08;
    el.style.setProperty('--nx',nx.toFixed(4));el.style.setProperty('--ny',ny.toFixed(4));el.style.setProperty('--hv',hv.toFixed(3));}
  var last=0,raf=0,onscreen=true;
  function loop(t){raf=0;if(!run())return;var dt=Math.min(.05,last?(t-last)/1000:.016);last=t;apply();frame(t,dt);raf=requestAnimationFrame(loop);}
  function run(){return onscreen&&!document.hidden&&!root.classList.contains('still');}
  function kick(){if(!raf&&run()){last=0;raf=requestAnimationFrame(loop);}}
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){onscreen=es[0].isIntersecting;kick();}).observe(el);
  document.addEventListener('visibilitychange',kick);
  new MutationObserver(function(){if(root.classList.contains('still')){cx.clearRect(0,0,cv.width,cv.height);if(wx)wx.clearRect(0,0,wt.width,wt.height);}kick();}).observe(root,{attributes:true,attributeFilter:['class']});
  var hero=el.closest('.hero')||el;
  if(fine){
    hero.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(r.width*.8)));ty=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/(r.height*.8)));});
    hero.addEventListener('pointerleave',function(){tx=ty=0;});
    el.addEventListener('pointerenter',function(){hover=1;if(Math.random()<.6)wag();});
    el.addEventListener('pointerleave',function(){hover=0;});
  }
  function wag(){if(!run())return;el.classList.remove('wag');void el.offsetWidth;el.classList.add('wag');}
  el.addEventListener('animationend',function(e){if(e.animationName==='m-wag')el.classList.remove('wag');});
  (function idle(){setTimeout(function(){wag();idle();},rnd(7000,13000));})();
  el.addEventListener('click',function(){if(!run())return;flash=1;boost=1;wag();
    for(var i=0;i<70;i++){var an=rnd(0,6.2832),v=rnd(90,360);burst.push({x:BX,y:BY,vx:Math.cos(an)*v,vy:Math.sin(an)*v,t:0,l:rnd(.7,1.4),s:rnd(3,7)});}
    ripples.push({x:440,y:744,t:0},{x:440,y:744,t:-.35},{x:440,y:744,t:-.7});});
  kick();
})();
