/* Hero scene: an original flat illustration in SVG, animated by CSS and this script.
   Idle: breathing, a turning sky, drifting clouds, a pulsing bulb, sparks on the rings, rising motes, a dog that wags.
   Hover: the bulb brightens, sparks speed up, the figure lifts a little. Click: a spark burst and ripples.
   The pointer shifts the layers sideways by depth (flat, no tilt). Off with reduced motion or "Pause animations". */
(function(){
  var box=document.getElementById('scn'); if(!box) return;
  var svg=box.querySelector('svg'), NS='http://www.w3.org/2000/svg', root=document.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sky=box.closest('.sky'), bar=document.getElementById('topbar');
  if(sky){var q=0;function nav(){q=0;if(bar)bar.classList.toggle('over',sky.getBoundingClientRect().bottom>72);}
    addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(nav);},{passive:true});nav();}
  if(reduce) return;
  function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);parent.appendChild(e);return e;}
  function rnd(a,b){return a+Math.random()*(b-a)}
  var spB=svg.getElementById('sp-back'), spF=svg.getElementById('sp-front'), motesG=svg.getElementById('motes'), burstG=svg.getElementById('burst'), ripG=svg.getElementById('ripples');
  var RINGS=[{x:430,y:440,rx:170,ry:24,dir:1},{x:430,y:492,rx:156,ry:18,dir:-1}];
  var sparks=[];
  RINGS.forEach(function(R,ri){[0,Math.PI].forEach(function(a0){var trail=[];for(var j=0;j<4;j++){var r=[4.5,3.4,2.6,1.8][j];trail.push({b:el('circle',{r:r,fill:'#FFE2B0'},spB),f:el('circle',{r:r,fill:'#FFE2B0'},spF)});}sparks.push({R:R,a:a0+ri*1.3,t:trail});});});
  var motes=[];for(var i=0;i<14;i++)motes.push({c:el('circle',{r:rnd(1.4,2.6)},motesG),x:rnd(0,900),y:rnd(0,600),v:rnd(8,18),p:rnd(0,6.3)});
  var burst=[],rips=[],hover=0,hv=0,boost=0;
  var layers=[].slice.call(svg.querySelectorAll('.ly')),tx=0,ty=0,nx=0,ny=0;
  function frame(t,dt){
    var s=t/1000; hv+=(hover-hv)*.08; nx+=(tx-nx)*.07; ny+=(ty-ny)*.07;
    layers.forEach(function(g){var d=+g.getAttribute('data-d');g.setAttribute('transform','translate('+(nx*d).toFixed(2)+' '+(ny*d*.5).toFixed(2)+')');});
    var sp=.6+hv*.8+boost*2.4; boost*=Math.pow(.15,dt);
    sparks.forEach(function(k){k.a+=sp*dt*k.R.dir;k.t.forEach(function(o,j){var a=k.a-k.R.dir*j*.06,x=k.R.x+k.R.rx*Math.cos(a),y=k.R.y+k.R.ry*Math.sin(a),front=Math.sin(a)>0,op=(1-j*.22);
      o.f.setAttribute('cx',x.toFixed(1));o.f.setAttribute('cy',y.toFixed(1));o.b.setAttribute('cx',x.toFixed(1));o.b.setAttribute('cy',y.toFixed(1));
      o.f.setAttribute('opacity',front?op:0);o.b.setAttribute('opacity',front?0:op*.8);});});
    motes.forEach(function(m){m.y-=m.v*dt*(1+hv*.5);if(m.y<-6){m.y=600;m.x=rnd(0,900);}m.c.setAttribute('cx',(m.x+Math.sin(s*.5+m.p)*6).toFixed(1));m.c.setAttribute('cy',m.y.toFixed(1));
      m.c.setAttribute('opacity',(Math.max(0,.25+.45*Math.sin(s*1.3+m.p))*Math.min(1,(600-m.y)/80)).toFixed(2));});
    box.style.setProperty('--hv',hv.toFixed(3));
    burst=burst.filter(function(b){b.t+=dt;if(b.t>b.l){b.c.remove();return false;}b.vx*=.95;b.vy=b.vy*.95+20*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;var p=b.t/b.l;b.c.setAttribute('cx',b.x.toFixed(1));b.c.setAttribute('cy',b.y.toFixed(1));b.c.setAttribute('opacity',(1-p).toFixed(2));return true;});
    rips=rips.filter(function(r){r.t+=dt;var p=r.t/1.8;if(p>=1){r.c.remove();return false;}if(p<0)return true;var rx=40+p*320;r.c.setAttribute('rx',rx.toFixed(1));r.c.setAttribute('ry',(rx*.1).toFixed(1));r.c.setAttribute('stroke-opacity',(.6*(1-p)).toFixed(2));return true;});
  }
  var raf=0,last=0,onscreen=true;
  function run(){return onscreen&&!document.hidden&&!root.classList.contains('still');}
  function loop(t){raf=0;if(!run())return;var dt=Math.min(.05,last?(t-last)/1000:.016);last=t;frame(t,dt);raf=requestAnimationFrame(loop);}
  function kick(){if(!raf&&run()){last=0;raf=requestAnimationFrame(loop);}}
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){onscreen=es[0].isIntersecting;kick();}).observe(box);
  document.addEventListener('visibilitychange',kick);
  new MutationObserver(kick).observe(root,{attributes:true,attributeFilter:['class']});
  var pupils=[].slice.call(svg.querySelectorAll('.pupils')), EYE=[{x:430,y:270,m:5},{x:700,y:480,m:3}];
  function lookAt(px,py){pupils.forEach(function(g,i){var e=EYE[i],dx=px-e.x,dy=py-e.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/160)*e.m;g.setAttribute('transform','translate('+(dx/d*k).toFixed(2)+' '+(dy/d*k).toFixed(2)+')');});}
  function toSvg(cx,cy){var m=svg.getScreenCTM();if(!m)return null;var p=svg.createSVGPoint();p.x=cx;p.y=cy;return p.matrixTransform(m.inverse());}
  var peekT=0,wowT=0;
  function curious(on){box.classList.toggle('look',on);if(on){box.classList.add('wow');clearTimeout(wowT);wowT=setTimeout(function(){box.classList.remove('wow');},900);}}
  function peek(){if(!run()||hover)return;curious(true);pupils[0].setAttribute('transform','translate(4.5 2)');pupils[1].setAttribute('transform','translate(-3 0)');
    clearTimeout(peekT);peekT=setTimeout(function(){if(!hover)curious(false);},1800);}
  (function idlePeek(){setTimeout(function(){peek();idlePeek();},rnd(9000,15000));})();
  function wag(){if(!run())return;box.classList.remove('wag');void box.getBoundingClientRect();box.classList.add('wag');}
  svg.addEventListener('animationend',function(e){if(e.animationName==='sc-wag')box.classList.remove('wag');});
  (function idle(){setTimeout(function(){wag();idle();},rnd(7000,12000));})();
  if(matchMedia('(hover: hover) and (pointer: fine)').matches){
    var area=sky||box;
    area.addEventListener('pointermove',function(e){if(hover){var q=toSvg(e.clientX,e.clientY);if(q)lookAt(q.x,q.y);}var r=box.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(r.width*.7)));ty=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/(r.height*.7)));});
    area.addEventListener('pointerleave',function(){tx=ty=0;});
    box.addEventListener('pointerenter',function(e){hover=1;box.classList.add('hv');curious(true);var q=toSvg(e.clientX,e.clientY);if(q)lookAt(q.x,q.y);if(Math.random()<.6)wag();});
    box.addEventListener('pointerleave',function(){hover=0;box.classList.remove('hv');curious(false);});
  }
  box.addEventListener('click',function(e){if(!run())return;boost=1;wag();if(!hover){curious(true);var q=toSvg(e.clientX,e.clientY);if(q)lookAt(q.x,q.y);clearTimeout(peekT);peekT=setTimeout(function(){curious(false);},2400);}box.classList.remove('pop');void box.getBoundingClientRect();box.classList.add('pop');
    for(var i=0;i<28;i++){var a=rnd(0,6.283),v=rnd(120,320);burst.push({c:el('circle',{r:rnd(2.5,5),cx:430,cy:448},burstG),x:430,y:448,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:rnd(.7,1.2)});}
    [0,-.35,-.7].forEach(function(d){rips.push({c:el('ellipse',{cx:430,cy:744,rx:40,ry:4,'stroke-width':2.5,'stroke-opacity':0},ripG),t:d});});});
  kick();
})();
