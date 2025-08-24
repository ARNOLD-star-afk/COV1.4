// static/js/landing.js
// Ripple, tilt+spotlight for neutral showcase, and scroll-reveal.

(function(){
  // Ripple effect on buttons
  document.querySelectorAll('.btn').forEach(b=>{
    b.addEventListener('click',e=>{
      const r=document.createElement('span');
      r.className='r';
      const rect=b.getBoundingClientRect();
      Object.assign(r.style,{
        position:'absolute', left:(e.clientX-rect.left)+'px', top:(e.clientY-rect.top)+'px',
        width:'2px', height:'2px', borderRadius:'999px',
        background:'radial-gradient(circle, rgba(255,255,255,.35), transparent 60%)',
        transform:'scale(0)', pointerEvents:'none', animation:'rip .6s ease-out forwards'
      });
      b.style.position='relative';
      b.appendChild(r);
      setTimeout(()=>r.remove(),650);
    });
  });

  // Tilt + spotlight (no personal data)
  const box = document.getElementById('showcase');
  const shine = box?.querySelector('.shine');
  if (box && shine){
    box.addEventListener('mousemove', e=>{
      const r=box.getBoundingClientRect(), mx=(e.clientX-r.left)/r.width, my=(e.clientY-r.top)/r.height;
      const rx=(my-.5)*8, ry=(mx-.5)*-12;
      box.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;
      shine.style.setProperty('--mx', (mx*100)+'%');
      shine.style.setProperty('--my', (my*100)+'%');
    });
    box.addEventListener('mouseleave', ()=> box.style.transform='none');
  }

  // Scroll‑reveal
  const io=new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      if(en.isIntersecting){ en.target.classList.add('show'); io.unobserve(en.target); }
    });
  },{threshold:.18});
  document.querySelectorAll('.hero-left .eyebrow, .title, .subtitle, .cta-row, .bullets, .showcase, .panel')
    .forEach(el=>{ el.classList.add('reveal'); io.observe(el); });
})();
