/* Hero: a two-layer scene (room + figure) sized like object-fit: cover, with parallax.
   Scroll: the room drifts slower than the figure, the words lift and fade. Pointer: layers shift by depth.
   Off with reduced motion or "Pause animations". */
(function(){
  var sky=document.querySelector('.sky'), bar=document.getElementById('topbar'), root=document.documentElement;
  if(!sky) return;
  var box=sky.querySelector('.gbox'), bg=sky.querySelector('.gl-bg'), fig=sky.querySelector('.gl-fig'), hx=sky.querySelector('.sky-hx'), fls=[].slice.call(sky.querySelectorAll('.fl')).map(function(e){return [e,parseFloat(getComputedStyle(e).getPropertyValue('--d'))||1];});
  var R=3344/1882, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fit(){var w=sky.clientWidth,h=sky.clientHeight,bw=w,bh=w/R;if(bh<h){bh=h;bw=h*R;}if(w<720&&bw>w*2.1){bw=w*2.1;bh=bw/R;}
    var bleed=1.06;box.style.width=(bw*bleed)+'px';box.style.height=(bh*bleed)+'px';clear();}
  /* keep floating objects off the words and buttons: any that would touch them steps out */
  function clear(){var hb=sky.querySelector('.hx');if(!hb||!fls.length)return;var t=[],tw=document.createTreeWalker(hb.querySelector('h1'),NodeFilter.SHOW_TEXT),n;while((n=tw.nextNode())){var rg=document.createRange();rg.selectNodeContents(n);t=t.concat([].slice.call(rg.getClientRects()));}t=t.concat([].slice.call(hb.querySelectorAll('.btn')).map(function(e){return e.getBoundingClientRect();}));
    fls.forEach(function(f){var e=f[0],k=e.style.transform;e.style.transform='';var r=e.getBoundingClientRect(),p=24,hit=t.some(function(q){return r.left<q.right+p&&r.right>q.left-p&&r.top<q.bottom+p&&r.bottom>q.top-p;});e.style.transform=k;e.classList.toggle('off',hit);});}
  var px=0,py=0,tx=0,ty=0,sy=0,raf=0;
  function still(){return reduce||root.classList.contains('still');}
  function frame(){raf=0;px+=(tx-px)*.08;py+=(ty-py)*.08;
    var r=sky.getBoundingClientRect();if(bar)bar.classList.toggle('over',r.bottom>72);
    sy=Math.max(0,Math.min(-r.top,r.height));
    if(still()){bg.style.transform=fig.style.transform=hx.style.transform='';hx.style.opacity='';fls.forEach(function(f){f[0].style.transform='';});return;}
    bg.style.transform='translate3d('+(px*-10).toFixed(2)+'px,'+(sy*.32+py*-6).toFixed(2)+'px,0) scale('+(1+sy/6000).toFixed(4)+')';
    fig.style.transform='translate3d('+(px*14).toFixed(2)+'px,'+(sy*.12+py*8).toFixed(2)+'px,0)';
    fls.forEach(function(f){var d=f[1];f[0].style.transform='translate3d('+(px*9*d).toFixed(2)+'px,'+(sy*(.12-.05*d)+py*6*d).toFixed(2)+'px,0)';});
    hx.style.transform='translate3d(0,'+(sy*-.18).toFixed(1)+'px,0)';hx.style.opacity=Math.max(0,1-sy/520).toFixed(3);
    if(Math.abs(tx-px)>.002||Math.abs(ty-py)>.002)raf=requestAnimationFrame(frame);}
  function kick(){if(!raf)raf=requestAnimationFrame(frame);}
  fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(clear);addEventListener('resize',function(){fit();kick();});
  addEventListener('scroll',kick,{passive:true});
  if(matchMedia('(hover: hover) and (pointer: fine)').matches){
    sky.addEventListener('pointermove',function(e){var r=sky.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1;kick();});
    sky.addEventListener('pointerleave',function(){tx=ty=0;kick();});}
  new MutationObserver(kick).observe(root,{attributes:true,attributeFilter:['class']});
  kick();
})();
