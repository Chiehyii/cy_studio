/* ═══════════════════════════════════════════════════════
   CY Studio Portfolio — Main JavaScript
═══════════════════════════════════════════════════════ */

'use strict';

/* ── Utility ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ══════════════════════════════════════════════════════════
   1. NAV — scroll state + mobile toggle + active link
══════════════════════════════════════════════════════════ */
function initNav() {
  const navbar    = $('#navbar');
  const toggle    = $('#navToggle');
  const navLinks  = $('#navLinks');
  const links     = $$('.nav-link', navLinks);

  // Scroll: add .scrolled class
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile toggle
  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Active link on scroll (Intersection Observer per section)
  const sections = $$('section[id]');
  const navMap = {};
  links.forEach(l => {
    const href = l.getAttribute('href');
    if (href && href.startsWith('#')) navMap[href.slice(1)] = l;
  });

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = navMap[entry.target.id];
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sectionObserver.observe(s));
}

/* ══════════════════════════════════════════════════════════
   2. REVEAL ON SCROLL (Intersection Observer)
══════════════════════════════════════════════════════════ */
function initReveal() {
  const elements = $$('.reveal, .reveal-up');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach((el, i) => {
    // Add stagger delay based on position among siblings
    const parent = el.parentElement;
    const siblings = $$('.reveal, .reveal-up', parent);
    const idx = siblings.indexOf(el);
    if (idx > 0 && !el.style.getPropertyValue('--delay')) {
      el.style.setProperty('--delay', `${idx * 0.08}s`);
    }
    observer.observe(el);
  });

  // Trigger reveal for items already in viewport (initial load)
  setTimeout(() => {
    elements.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.88) {
        el.classList.add('visible');
        observer.unobserve(el);
      }
    });
  }, 100);
}

/* ══════════════════════════════════════════════════════════
   3. TYPEWRITER EFFECT
══════════════════════════════════════════════════════════ */
function initTypewriter() {
  const el = $('#typewriter-text');
  if (!el) return;

  const words = ['更有溫度', '更被看見', '更具競爭力', '脫穎而出'];
  let wordIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let timer;

  const type = () => {
    const word = words[wordIdx];

    if (!isDeleting) {
      el.textContent = word.slice(0, ++charIdx);
      if (charIdx === word.length) {
        isDeleting = true;
        timer = setTimeout(type, 2200);
        return;
      }
    } else {
      el.textContent = word.slice(0, --charIdx);
      if (charIdx === 0) {
        isDeleting = false;
        wordIdx = (wordIdx + 1) % words.length;
        timer = setTimeout(type, 400);
        return;
      }
    }

    const speed = isDeleting ? 60 : 100;
    timer = setTimeout(type, speed);
  };

  // Start after hero reveal animation
  setTimeout(type, 800);
}

/* ══════════════════════════════════════════════════════════
   4. COUNTER ANIMATION
══════════════════════════════════════════════════════════ */
function initCounters() {
  const counters = $$('.counter');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);

      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const dur    = 1800;
      const start  = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      };

      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

/* ══════════════════════════════════════════════════════════
   5. PORTFOLIO FILTER
══════════════════════════════════════════════════════════ */
function initPortfolioFilter() {
  const btns  = $$('.filter-btn');
  const items = $$('.pf-item');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      items.forEach(item => {
        const cats = (item.dataset.category || '').toLowerCase();
        const show = filter === 'all' || cats.includes(filter.toLowerCase());

        if (show) {
          item.style.display = '';
          // Double rAF to allow display to take effect before removing 'hidden'
          requestAnimationFrame(() => requestAnimationFrame(() => item.classList.remove('hidden')));
        } else {
          item.classList.add('hidden');
          item.addEventListener('transitionend', function hide() {
            if (item.classList.contains('hidden')) item.style.display = 'none';
            item.removeEventListener('transitionend', hide);
          });
        }
      });
    });
  });
}

/* ══════════════════════════════════════════════════════════
   6. CONTACT FORM
══════════════════════════════════════════════════════════ */
function initContactForm() {
  const form       = $('#contactForm');
  const submitBtn  = $('#submitBtn');
  const successMsg = $('#formSuccess');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Basic validation
    const inputs = $$('[required]', form);
    let valid = true;
    inputs.forEach(input => {
      input.style.borderColor = '';
      if (!input.value.trim()) {
        input.style.borderColor = 'var(--rose)';
        valid = false;
      }
    });
    if (!valid) return;

    const btnText    = $('.btn-text', submitBtn);
    const btnLoading = $('.btn-loading', submitBtn);
    btnText.hidden    = true;
    btnLoading.hidden = false;
    submitBtn.disabled = true;

    try {
      const data = new FormData(form);
      const res  = await fetch('https://formspree.io/f/xaqzybkn', {
        method:  'POST',
        body:    data,
        headers: { Accept: 'application/json' },
      });

      if (!res.ok) throw new Error('send failed');

      form.reset();
      successMsg.hidden = false;
      setTimeout(() => { successMsg.hidden = true; }, 6000);
    } catch {
      alert('訊息傳送失敗，請直接來信至 your@email.com');
    } finally {
      btnText.hidden    = false;
      btnLoading.hidden = true;
      submitBtn.disabled = false;
    }
  });
}

/* ══════════════════════════════════════════════════════════
   7. SCROLL HINT FADE OUT
══════════════════════════════════════════════════════════ */
function initScrollHint() {
  const hint = $('.scroll-hint');
  if (!hint) return;
  const onScroll = () => {
    hint.style.opacity = window.scrollY > 80 ? '0' : '1';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ══════════════════════════════════════════════════════════
   8. SMOOTH SCROLL FOR ANCHOR LINKS
══════════════════════════════════════════════════════════ */
function initSmoothScroll() {
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 70;
    const top  = target.getBoundingClientRect().top + window.scrollY - navH - 8;
    window.scrollTo({ top, behavior: 'smooth' });
  });
}

/* ══════════════════════════════════════════════════════════
   9. FAQ ACCORDION (keyboard a11y enhancement)
══════════════════════════════════════════════════════════ */
function initFaq() {
  const items = $$('.faq-item');
  items.forEach(item => {
    const summary = $('summary', item);
    summary.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        item.open = !item.open;
      }
    });
  });
}

/* ══════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initReveal();
  initTypewriter();
  initCounters();
  initPortfolioFilter();
  initContactForm();
  initScrollHint();
  initSmoothScroll();
  initFaq();
});
