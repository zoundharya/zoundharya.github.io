const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const header = document.querySelector('.site-header');
const progress = document.querySelector('.progress');
const toTop = document.querySelector('.to-top');
const leaves = document.querySelectorAll('.leaf');
const timeline = document.querySelector('.timeline');
const timelineFill = document.querySelector('.timeline-fill');
const navLinks = document.querySelectorAll('.tabs a');
const sections = document.querySelectorAll('main section');

/* ---------- Effects that follow the scroll position ---------- */
function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;

  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  header.classList.toggle('scrolled', y > 30);
  toTop.classList.toggle('show', y > innerHeight * 0.8);

  if (!reduceMotion) {
    // Parallax leaves: each drifts and turns at its own speed
    leaves.forEach(leaf => {
      const s = parseFloat(leaf.dataset.speed);
      leaf.style.transform = `translateY(${y * s}px) rotate(${y * s * 0.3}deg)`;
    });

    // Education timeline line fills in as you scroll past it
    const r = timeline.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
    timelineFill.style.transform = `scaleY(${t})`;
  } else {
    timelineFill.style.transform = 'scaleY(1)';
  }

  // Highlight the nav link of the section on screen
  let current = sections[0].id;
  sections.forEach(s => {
    if (s.getBoundingClientRect().top <= innerHeight * 0.35) current = s.id;
  });
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
}

let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => { onScroll(); ticking = false; });
    ticking = true;
  }
}, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();

/* ---------- Reveal elements as they come into view ---------- */
function countUp(el) {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || '';
  if (reduceMotion) { el.textContent = target + suffix; return; }
  const start = performance.now();
  const dur = 1500;
  (function step(now) {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p === 1 ? suffix : '');
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    el.classList.add('visible');
    el.querySelectorAll('[data-count]').forEach(countUp);
    el.querySelectorAll('.bar').forEach(bar => {
      bar.querySelector('span').dataset.pct = bar.dataset.level + '%';
      bar.querySelector('i').style.width = bar.dataset.level + '%';
    });
    observer.unobserve(el);
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('[data-reveal], h2').forEach(el => observer.observe(el));

/* ---------- Typing effect in the hero ---------- */
const typed = document.querySelector('.typed');
const words = typed.dataset.words.split('|');
if (reduceMotion) {
  typed.textContent = words[0];
} else {
  let w = 0, i = 0, deleting = false;
  (function type() {
    const word = words[w];
    i += deleting ? -1 : 1;
    typed.textContent = word.slice(0, i);
    let wait = deleting ? 40 : 80;
    if (!deleting && i === word.length) { deleting = true; wait = 1800; }
    else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; wait = 400; }
    setTimeout(type, wait);
  })();
}

/* ---------- 3D tilt on cards when the mouse moves over them ---------- */
if (!reduceMotion && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      if (!card.classList.contains('visible')) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

/* ---------- Mobile menu ---------- */
const tabs = document.querySelector('.tabs');
const toggle = document.querySelector('.menu-toggle');
toggle.addEventListener('click', () => {
  const open = tabs.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
navLinks.forEach(a => a.addEventListener('click', () => {
  tabs.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

/* ---------- Gallery lightbox ---------- */
const box = document.querySelector('.lightbox');
const boxImg = box.querySelector('img');
const boxCap = box.querySelector('.lightbox-caption');
document.querySelectorAll('.gallery figure').forEach(fig => {
  fig.addEventListener('click', () => {
    const img = fig.querySelector('img');
    boxImg.src = img.src;
    boxImg.alt = img.alt;
    boxCap.textContent = fig.querySelector('figcaption')?.textContent || '';
    box.hidden = false;
  });
});
box.addEventListener('click', e => { if (e.target !== boxImg) box.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') box.hidden = true; });

document.getElementById('year').textContent = new Date().getFullYear();
