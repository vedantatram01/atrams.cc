/* Hero: the nav sits clear over the scene until it scrolls away; the picture eases up a touch as you scroll. */
(function(){
  var sky=document.querySelector('.sky'), bar=document.getElementById('topbar'), root=document.documentElement;
  if(!sky) return;
  var imgs=sky.querySelectorAll('.gate img'), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, q=0;
  function on(){q=0;var r=sky.getBoundingClientRect();if(bar)bar.classList.toggle('over',r.bottom>72);
    if(!reduce&&!root.classList.contains('still')){var y=Math.max(0,Math.min(-r.top,r.height))*.14;for(var i=0;i<imgs.length;i++)imgs[i].style.transform='translate3d(0,'+y.toFixed(1)+'px,0)';}}
  addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(on);},{passive:true});addEventListener('resize',on);on();
})();
