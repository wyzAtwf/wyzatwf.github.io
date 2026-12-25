const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
const language = document.querySelector('#switch');
const navLinks = [...nav.querySelectorAll('a')];
const home = Boolean(document.getElementById('home'));

function openMenu(show) {
  menu.setAttribute('aria-expanded', String(show));
  nav.classList.toggle('open', show);
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  openMenu(open);
  if (open) navLinks[0].focus({preventScroll:true});
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) openMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) openMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    openMenu(false);
    menu.focus();
  }
});
window.matchMedia('(max-width:990px)').addEventListener('change', () => openMenu(false));

if (home) {
  const sections = navLinks.map(link => document.getElementById(link.hash.slice(1)));
  const toggles = [...document.querySelectorAll('.more')];
  const options = new URLSearchParams(location.search);
  const keyFor = button => button.getAttribute('aria-controls') === 'more-projects' ? 'all' : 'awards';

  function toggleSection(button, open) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.hidden = !open;
    button.querySelector('span').textContent = open ? button.dataset.less : button.dataset.more;
    button.setAttribute('aria-expanded', String(open));
  }
  toggles.forEach(button => {
    const key = keyFor(button);
    toggleSection(button, options.get(key) === '1');
    button.hidden = false;
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      toggleSection(button, open);
      if (open) options.set(key, '1');
      else options.delete(key);
      language.search = options.toString();
      const section = button.closest('section');
      if (location.protocol !== 'file:') {
        const u = new URL(location.href);
        u.search = options.toString();
        u.hash = section.id;
        history.replaceState(null, '', u);
      }
      const showNewRows = open && key === 'all' && window.innerWidth <= 760;
      const anchor = showNewRows ? document.getElementById('more-projects') : section;
      anchor.scrollIntoView({block:'start', behavior:'instant'});
      updateSection();
    });
  });
  language.search = options.toString();
  let active = -1;
  let sectionTimer;
  function updateSection() {
    const threshold = document.querySelector('.site-header').offsetHeight + 80;
    let selected = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= threshold) selected = index;
    });
    if (window.scrollY > 1 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      const targeted = navLinks.findIndex(link => link.hash === location.hash);
      selected = targeted >= 0 && sections[targeted].getBoundingClientRect().top >= 0
        ? targeted : sections.length - 1;
    }
    if (active === selected) return;
    active = selected;
    navLinks.forEach((link,i) => {
      if (i === selected) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    // Ignore intermediate sections during smooth scrolling or focus changes.
    clearTimeout(sectionTimer);
    sectionTimer = setTimeout(() => {
      language.hash = selected === 0 ? '' : navLinks[selected].hash;
    }, 120);
  }
  window.addEventListener('scroll', updateSection, {passive:true});
  window.addEventListener('resize', updateSection);
  window.addEventListener('hashchange', updateSection);
  window.addEventListener('pageshow', updateSection);
  updateSection();

  const email = document.querySelector('.address a');
  const copy = document.querySelector('.copy');
  const message = document.querySelector('.address [role="status"]');
  let timer;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(email.textContent);
      copy.classList.add('done');
      message.textContent = message.dataset.success;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      message.textContent = message.dataset.failed;
    }
    timer = setTimeout(() => {
      copy.classList.remove('done');
      message.textContent = '';
    }, 2500);
  });
}
