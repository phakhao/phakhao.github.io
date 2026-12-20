(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const all = (s, el = document) => Array.from(el.querySelectorAll(s));
  const phone = $('.call-top').getAttribute('href').slice(4);
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const sms = text => 'sms:' + phone + (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(text);
  $('#location-sms').href = sms('Bonjour Pha Khao, où et à quelle heure puis-je vous retrouver aujourd’hui ? Quels sont les plats du jour ? Merci !');
  $('#year').textContent = new Date().getFullYear();
  if (location.hostname.endsWith('.github.io')) $('#host-info').textContent = 'Hébergement par GitHub Pages.';
  document.documentElement.classList.add('enhanced');

  // Mobile navigation with a single anchor list for both layouts.
  const nav = $('#navigation');
  const toggle = $('#toggle-nav');
  function setNav(open) {
    nav.classList.toggle('expanded', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    $('use', toggle).setAttribute('href', open ? '#i-close' : '#i-menu');
  }
  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('expanded');
    setNav(open);
    if (open) $('a', nav).focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('#toggle-nav') && nav.classList.contains('expanded')) setNav(false);
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.topbar') && nav.classList.contains('expanded')) setNav(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('expanded')) {
      setNav(false);
      toggle.focus();
    }
  });
  const navSections = all('a', nav).map(a => [a, $(a.hash)]);
  let activeLink, frame;
  function markSection() {
    let current = navSections[0][0];
    const threshold = $('.topbar').offsetHeight + Math.min(innerHeight * 0.25, 200);
    navSections.forEach(([link, section]) => {
      if (section.getBoundingClientRect().top <= threshold) current = link;
    });
    if (Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight - 2) {
      current = navSections[navSections.length - 1][0];
    }
    if (activeLink !== current) {
      navSections.forEach(([link]) => link.removeAttribute('aria-current'));
      current.setAttribute('aria-current','location');
      activeLink = current;
    }
    frame = 0;
  }
  function updateActive() {
    if (!frame) frame = requestAnimationFrame(markSection);
  }
  addEventListener('scroll', updateActive, {passive:true});
  addEventListener('resize', () => {
    if (innerWidth > 930) setNav(false);
    updateActive();
  });
  markSection();

  function swipe(el, change) {
    let start;
    el.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive:true});
    el.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) change(dx < 0 ? 1 : -1);
      start = null;
    }, {passive:true});
  }

  // Manual slides only. The first view remains the truck until the visitor changes it.
  const slides = all('.scene');
  const dots = all('[data-scene]');
  let current = 0;
  function showScene(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, n) => {
      slide.classList.toggle('current', n === current);
      slide.setAttribute('aria-hidden', String(n !== current));
      dots[n].setAttribute('aria-pressed',String(n === current));
    });
    $('#slide-name').textContent = dots[current].getAttribute('aria-label') + ', photo ' + (current+1) + ' sur ' + slides.length;
  }
  all('[data-shift]').forEach(b => b.addEventListener('click', () => showScene(current + Number(b.dataset.shift))));
  dots.forEach((b, i) => b.addEventListener('click', () => showScene(i)));
  $('.slide-controls').addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') showScene(current-1);
    if (e.key === 'ArrowRight') showScene(current+1);
  });
  swipe($('.hero'), change => showScene(current + change));

  // Menu content comes from the HTML and remains available without JavaScript.
  const dishes = all('.dish');
  const filters = all('[data-filter]');
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(f => f.setAttribute('aria-pressed', String(f === button)));
    const kind = button.dataset.filter;
    dishes.forEach(d => { d.hidden = !(kind === 'tout' || d.dataset.kind === kind); });
    const count = dishes.filter(d => !d.hidden).length;
    $('.dishes').classList.toggle('has-one', count === 1);
    $('.dishes').classList.toggle('has-two', count === 2);
    $('#filter-status').textContent = count + (count === 1 ? ' spécialité' : ' spécialités');
    updateActive();
  }));

  const photos = [
    {file:'equipe', title:'L’équipe de Pha Khao', alt:$('.photo > img').alt},
    {file:'comptoir', title:'Le comptoir du camion', alt:$('.scene.original img').alt}
  ];
  let photoIndex = 0;
  const viewer = $('#gallery');
  function showPhoto(n) {
    photoIndex = (n + photos.length) % photos.length;
    const photo = photos[photoIndex];
    $('#gallery-image').src = './assets/images/' + photo.file + '.webp';
    $('#gallery-image').alt = photo.alt;
    $('#gallery-title').textContent = photo.title + ' · ' + (photoIndex + 1) + '/' + photos.length;
  }
  $('#show-photos').addEventListener('click', () => { showPhoto(0); viewer.showModal(); });
  all('[data-photo]').forEach(btn => btn.addEventListener('click', () => showPhoto(photoIndex + Number(btn.dataset.photo))));
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') showPhoto(photoIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(photoIndex + 1);
  });
  swipe(viewer, change => showPhoto(photoIndex + change));
  $('#show-info').addEventListener('click', () => $('#information').showModal());
  all('dialog').forEach(dialog => {
    $('.close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  });

  // A selection is an enquiry, never a server-side order. Nothing is transmitted here.
  const basket = $('#basket');
  const items = dishes.map(card => ({
    card, name:$('h3', card).textContent, quantity:0, stepper:$('.stepper', card)
  }));
  const inBasket = $('.picked');
  const copyStatus = $('#copy-result');
  const counts = $('.count');
  function drawControls(container, item) {
    const button = (change, label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = change > 0 ? 'add' : 'remove';
      b.setAttribute('aria-label', label + ' — ' + item.name);
      b.innerHTML = '<svg aria-hidden="true" class="icon"><use href="#i-' + (change > 0 ? 'plus' : 'minus') + '"/></svg>';
      if (change > 0 && item.quantity >= 99) b.disabled = true;
      b.addEventListener('click', () => {
        const modalOpen = basket.open;
        const hadFocus = document.activeElement === b;
        item.quantity = Math.min(99, Math.max(0, item.quantity + change));
        renderSelection();
        if (hadFocus) {
          const target = modalOpen ? item.dialogStepper : item.stepper;
          const next = target && (target.querySelector('.' + b.className + ':enabled') || target.querySelector('button:enabled'));
          (next || $('.back-selection')).focus({preventScroll:true});
        }
      });
      return b;
    };
    container.replaceChildren();
    if (item.quantity) {
      const output = document.createElement('output');
      output.textContent = item.quantity;
      output.setAttribute('aria-label','Quantité — ' + item.name);
      container.append(button(-1,'Retirer une portion'), output);
    }
    container.append(button(1, 'Ajouter une portion'));
  }
  function renderSelection() {
    let total = 0;
    inBasket.replaceChildren();
    const lines = [];
    for (const item of items) {
      total += item.quantity;
      item.dialogStepper = null;
      $('.dish-info',item.card).classList.toggle('chosen', item.quantity > 0);
      drawControls(item.stepper,item);
      if (!item.quantity) continue;
      const row = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = item.name;
      const step = document.createElement('div');
      step.className = 'stepper';
      item.dialogStepper = step;
      drawControls(step,item);
      row.append(label,step);
      inBasket.append(row);
      lines.push(item.quantity + ' × ' + item.name);
    }
    counts.textContent = total;
    $('.tray').hidden = !total;
    document.body.classList.toggle('has-picks',total > 0);
    $('.empty',basket).hidden = total > 0;
    $('.request',basket).hidden = !total;
    const message = ['Bonjour Pha Khao, je voudrais savoir si ces plats sont disponibles aujourd’hui.', ...lines,
      'Pouvez-vous me confirmer le total, le lieu et l’heure de retrait ? Merci !'].join('\n');
    $('#request-text').value = message;
    $('#request-sms').href = sms(message);
    copyStatus.textContent = '';
  }
  $('#show-basket').addEventListener('click', () => basket.showModal());
  $('.back-selection').addEventListener('click', () => {
    basket.close();
    const focusTarget = $('.filters').hidden ? $('#carte .dish button') : $('.filters button[aria-pressed=true]');
    focusTarget?.focus({preventScroll:true});
    ($('.filters').hidden ? $('#carte') : $('.filters')).scrollIntoView({block:'start'});
  });
  $('#copy-request').addEventListener('click', async () => {
    const field = $('#request-text');
    try {
      await navigator.clipboard.writeText(field.value);
      copyStatus.textContent = 'Message copié.';
    } catch {
      field.focus();
      field.select();
      const copied = document.execCommand && document.execCommand('copy');
      copyStatus.textContent = copied ? 'Message copié.' : 'Le texte est sélectionné. Copiez-le depuis votre appareil.';
    }
  });
  renderSelection();
})();
