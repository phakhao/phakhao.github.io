(() => {
  // Annual dates in France, inclusive. First matching event wins.
  const calendar = [
    {id:'christmas', from:1201, to:1225, label:'Joyeux Noël !'},
    {id:'songkran', from:413, to:416, label:'Sabaïdi Pi Maï ! · Bonne année lao !'}
  ];
  const eventFor = day => calendar.find(({from,to}) => from <= to ?
    day >= from && day <= to : day >= from || day <= to);
  const clock = new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Paris',month:'2-digit',day:'2-digit'});
  const root = document.documentElement;
  const label = document.querySelector('.greeting');
  const motion = document.querySelector('.motion');
  const flakes = document.querySelector('.flakes');
  let previous, paused = false;
  function refresh(now = new Date()) {
    const event = eventFor(Number(clock.format(now).replace('/','')));
    const id = event?.id || '';
    if (previous === id) return;
    previous = id;
    if (id) root.dataset.festival = id;
    else delete root.dataset.festival;
    label.textContent = event?.label || '';
    label.hidden = motion.hidden = !id;
    flakes.replaceChildren();
    if (!id) return;
    for (let n=0;n<32;n++) {
      const particle = document.createElement('i');
      particle.style.cssText = 'left:'+((n*37)%100)+'%;width:'+(2+n%4)+'px;animation-duration:'+(7+n%8)+'s;animation-delay:-'+(n*2.31)+'s';
      flakes.append(particle);
    }
  }
  motion.onclick = () => {
    paused = !paused;
    flakes.classList.toggle('paused',paused);
    motion.textContent = paused ? '▶' : 'Ⅱ';
    motion.setAttribute('aria-label',paused ? 'Reprendre les animations' : 'Suspendre les animations');
  };
  refresh();
  setInterval(()=>refresh(),60000);
  document.addEventListener('visibilitychange',()=>refresh());
  window.addEventListener('pageshow',()=>refresh());
})();
