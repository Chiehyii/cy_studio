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
      alert('訊息傳送失敗，請直接來信至 chiehyii02@gmail.com');
    } finally {
      btnText.hidden    = false;
      btnLoading.hidden = true;
      submitBtn.disabled = false;
    }
  });
}

/* ══════════════════════════════════════════════════════════
   7. PROJECT MODAL
══════════════════════════════════════════════════════════ */
const PROJECTS = {
  ai1: {
    title:     '大專院校 AI 獎學金語意檢索系統',
    role:      '後端與 AI 系統架構設計',
    tags:      [{ text: 'AI 系統', cls: 'tag-ai' }, { text: 'RAG' }, { text: 'Python' }],
    visual:    'pf-visual-ai1',
    demoUrl:   'https://drive.google.com/file/d/1nbR4Y5_-WMsgLJDd9WQoDn9gNNwa1KLD/view?usp=sharing',
    demoLabel: '▶ 觀看 Demo 影片',
    problem:   '過去的獎學金規章極其繁複，學生與教職員使用傳統關鍵字搜尋常常找不到解答，人工諮詢電話長時間佔線，行政人員負擔沉重。',
    solution:  '將海量規章文檔進行結構化分割，導入 RAG（檢索增強生成）架構，讓 AI 能精確辨識學生的發問意圖並回傳準確答案。首創以 Semantic ID 語意標籤分類（LIFE 生活、STUDY 學習、CAREER 職涯），讓系統在海量資料中快速鎖定相關文檔，大幅提升搜尋效率與回答精準度。',
    outcomes:  ['查詢精準率達 92%+，大幅超越傳統關鍵字搜尋', '人工諮詢量減少約 60%，行政成本顯著降低', '支援多用戶同時查詢，系統回應時間 < 2 秒', 'Semantic ID 分類架構已被納入後續系統設計標準'],
    tech:      ['Python', 'FastAPI', 'Milvus', 'OpenAI API', 'Semantic ID', 'Docker', 'PostgreSQL'],
  },
  web1: {
    title:     '大學校務研究中心官方網頁設計',
    role:      'UI/UX 設計 & 前端開發',
    tags:      [{ text: '網頁開發', cls: 'tag-web' }, { text: 'UI/UX', cls: 'tag-design' }, { text: 'HTML/CSS' }],
    visual:    'pf-visual-web1',
    demoUrl:   'https://drive.google.com/file/d/1VwNwX20Y9g2rn3U6tr1SkiPHL_7azdWp/view?usp=sharing',
    demoLabel: '▶ 觀看 Demo 影片',
    problem:  '校務研究中心原無對外網頁，研究成果、中心簡介、聯絡方式等資訊散落各處，難以對外建立專業形象，也不利於跨單位合作推廣。',
    solution: '從資訊架構設計開始，梳理中心的核心業務與對外溝通需求，以符合學術機構氣質的視覺語言（沉穩色系、清晰排版）設計並開發官方網頁，確保在各裝置上皆有良好的瀏覽體驗。',
    outcomes: ['建立中心對外的專業數位形象', '資訊架構清晰，訪客可快速找到所需內容', '全 RWD 設計，手機瀏覽體驗完整'],
    tech:     ['HTML', 'CSS', 'JavaScript', 'Figma', 'RWD'],
  },
  ai2: {
    title:     '校園生活 LINE Bot 智能客服',
    role:      'AI 系統開發 & LINE Bot 串接',
    tags:      [{ text: 'AI 系統', cls: 'tag-ai' }, { text: 'LINE Bot' }, { text: 'RAG' }],
    visual:    'pf-visual-ai2',
    demoUrl:   'https://drive.google.com/file/d/1IbcQy-taSZXTO740pcv1wIpWA2xxyFPR/view?usp=sharing',
    demoLabel: '▶ 觀看 Demo 影片',
    problem:  '學生對校園生活的各類問題（圖書館時間、宿舍規定、選課說明、社團活動等）大量重複，學生事務單位人工回覆耗時，且夜間及假日無法即時回應。',
    solution: '以 LINE Bot 為學生最熟悉的溝通介面，結合 RAG 架構將校方規章、常見問答文件向量化儲存，讓 AI 能根據文件內容精準回答，而非憑空生成，確保資訊準確性。',
    outcomes: ['學生可在 LINE 上即時獲得校園生活相關解答', '涵蓋圖書館、宿舍、選課、活動等多類別問題', '24 小時全天候服務，假日也能即時回應'],
    tech:     ['Python', 'FastAPI', 'LINE Bot SDK', 'RAG', 'ChromaDB', 'OpenAI API'],
  },
};

function initProjectModal() {
  const backdrop = $('#projectModal');
  const closeBtn = $('#modalClose');
  if (!backdrop) return;

  const open = (projectKey) => {
    const p = PROJECTS[projectKey];
    if (!p) return;

    // Populate tags
    const tagsEl = $('#modalTags');
    tagsEl.innerHTML = p.tags.map(t =>
      `<span class="${t.cls || ''}">${t.text}</span>`
    ).join('');

    $('#modalTitle').textContent    = p.title;
    $('#modalRole').textContent     = p.role;
    $('#modalProblem').textContent  = p.problem;
    $('#modalSolution').textContent = p.solution;

    // Outcomes
    const outcomesEl = $('#modalOutcomes');
    outcomesEl.innerHTML = p.outcomes.map(o => `<li>${o}</li>`).join('');

    // Tech
    const techEl = $('#modalTech');
    techEl.innerHTML = p.tech.map(t => `<span>${t}</span>`).join('');

    // Visual: real image or CSS gradient
    const visualEl = $('#modalVisual');
    if (p.imgUrl) {
      visualEl.className = 'modal-visual modal-visual-img';
      visualEl.innerHTML = `<img src="${p.imgUrl}" alt="${p.title}" loading="lazy">`;
    } else {
      visualEl.className = `modal-visual ${p.visual}`;
      visualEl.innerHTML = '';
    }

    // Demo button
    const demoEl    = $('#modalDemo');
    const demoLink  = $('#modalDemoLink');
    const demoLabel = $('#modalDemoLabel');
    if (p.demoUrl) {
      demoLink.href         = p.demoUrl;
      demoLabel.textContent = p.demoLabel || 'Demo';
      demoEl.hidden         = false;
    } else {
      demoEl.hidden = true;
    }

    // Outcomes section: hide if empty
    const outcomeSection = $('#modalOutcomeSection');
    outcomeSection.hidden = !p.outcomes || p.outcomes.length === 0;

    // Show
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => backdrop.classList.add('visible'));
    });
  };

  const close = () => {
    backdrop.classList.remove('visible');
    document.body.style.overflow = '';
    backdrop.addEventListener('transitionend', () => {
      backdrop.hidden = true;
    }, { once: true });
  };

  // Open on card click
  $$('.pf-card[data-project]').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => open(card.dataset.project));
  });

  // Close triggers
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !backdrop.hidden) close(); });
}

/* ══════════════════════════════════════════════════════════
   9. SCROLL HINT FADE OUT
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
  initProjectModal();
  initContactForm();
  initScrollHint();
  initSmoothScroll();
  initFaq();
});
