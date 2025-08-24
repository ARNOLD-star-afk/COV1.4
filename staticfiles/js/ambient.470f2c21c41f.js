// static/js/ambient.js

// updates CSS variables for cursor highlighting (--mx/--my) + slightly darkens/lightens header when scrolling
(function(){
  const root = document.documentElement;


// cursor: normalize to % within window
  function onMove(e){
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const x = (e.clientX / w) * 100;
    const y = (e.clientY / h) * 100;
    root.style.setProperty('--mx', `${x}%`);
    root.style.setProperty('--my', `${y}%`);
  }
  window.addEventListener('mousemove', onMove, {passive:true});


// slightly darken .site-header when scrolling (if any)
  const header = document.querySelector('.site-header,.nav');
  if(header){
    const onScroll = () => {
      const y = window.scrollY || 0;
      header.style.background = y>10
        ? 'linear-gradient(to bottom, rgba(10,17,32,.80), rgba(10,17,32,.35))'
        : 'linear-gradient(to bottom, rgba(10,17,32,.65), rgba(10,17,32,.20))';
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
  }
})();
