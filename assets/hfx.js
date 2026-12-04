/* Hero special effects: shooting stars across the sky, buttons that lean toward the pointer,
   and a light sweep across the name. Off with reduced motion or "Pause animations". */
(function(){
  var root=document.documentElement, sky=document.querySelector('.sky');
  if(!sky||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function still(){return root.classList.contains('still')||document.hidden;}
  /* shooting stars */
  var layer=document.createElement('div');layer.className='shoot';layer.setAttribute('aria-hidden','true');
  var stage=sky.querySelector('.stage .ly-sky')||sky; stage.appendChild(layer);
  function fire(){
    if(!still()&&sky.getBoundingClientRect().bottom>0){
      var s=document.createElement('i'),w=sky.clientWidth;
      s.style.left=(15+Math.random()*75)+'%';s.style.top=(4+Math.random()*30)+'%';
      s.style.setProperty('--len',(120+Math.random()*140)+'px');s.style.setProperty('--dur',(0.9+Math.random()*0.6)+'s');
      layer.appendChild(s);setTimeout(function(){s.remove();},1800);
    }
    setTimeout(fire,2600+Math.random()*4200);
  }
  setTimeout(fire,1600);
  /* buttons lean toward the pointer */
  if(matchMedia('(hover: hover) and (pointer: fine)').matches){
    [].forEach.call(sky.querySelectorAll('.mag'),function(b){
      b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/r.width,y=(e.clientY-r.top-r.height/2)/r.height;
        b.style.setProperty('--mx',(x*10).toFixed(1)+'px');b.style.setProperty('--my',(y*8).toFixed(1)+'px');
        b.style.setProperty('--gx',((x+.5)*100).toFixed(0)+'%');b.style.setProperty('--gy',((y+.5)*100).toFixed(0)+'%');});
      b.addEventListener('pointerleave',function(){b.style.setProperty('--mx','0px');b.style.setProperty('--my','0px');});
    });
    /* the name catches the light when the pointer passes over the headline */
    var h=sky.querySelector('.h-glow');
    if(h) sky.querySelector('h1').addEventListener('pointerenter',function(){h.classList.remove('sweep');void h.offsetWidth;h.classList.add('sweep');});
  }
})();
