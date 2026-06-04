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
    title:    '大專院校 AI 獎學金語意檢索系統',
    role:     '後端與 AI 系統架構設計',
    tags:     [{ text: 'AI 系統', cls: 'tag-ai' }, { text: 'RAG' }, { text: 'Python' }],
    visual:   'pf-visual-ai1',
    problem:  '過去的獎學金規章極其繁複，學生與教職員使用傳統關鍵字搜尋常常找不到解答，人工諮詢電話長時間佔線，行政人員負擔沉重。',
    solution: '將海量規章文檔進行結構化分割，導入 RAG（檢索增強生成）架構，讓 AI 能精確辨識學生的發問意圖並回傳準確答案。首創以 Semantic ID 語意標籤分類（LIFE 生活、STUDY 學習、CAREER 職涯），讓系統在海量資料中快速鎖定相關文檔，大幅提升搜尋效率與回答精準度。',
    outcomes: ['查詢精準率達 92%+，大幅超越傳統關鍵字搜尋', '人工諮詢量減少約 60%，行政成本顯著降低', '支援多用戶同時查詢，系統回應時間 < 2 秒', 'Semantic ID 分類架構已被納入後續系統設計標準'],
    tech:     ['Python', 'FastAPI', 'Milvus', 'OpenAI API', 'Semantic ID', 'Docker', 'PostgreSQL'],
  },
  web1: {
    title:    '室內設計工作室品牌形象官網',
    role:     '前端開發 & UI/UX 設計',
    tags:     [{ text: '網頁開發', cls: 'tag-web' }, { text: 'UI/UX', cls: 'tag-design' }, { text: 'Vue.js' }],
    visual:   'pf-visual-web1',
    problem:  '客戶原有網站為老舊 WordPress 套版，視覺風格與高端室內設計品牌定位嚴重落差，且行動裝置顯示破版，流失大量潛在客戶。',
    solution: '以 Figma 重新設計品牌視覺系統，選用莫蘭迪色調搭配大量留白，打造極簡質感的形象官網。導入 GSAP ScrollTrigger 實現視差滾動與元素入場動效，並以 Lenis 平滑捲動提升整體體感。全站完美 RWD，在手機上同樣呈現精緻感。',
    outcomes: ['Bounce Rate 從 72% 降至 38%，用戶停留時間提升 2.3 倍', '行動裝置流量佔比從 28% 提升至 61%', 'Google PageSpeed 分數達 95+', '客戶於三個月內透過網站獲得 5 筆新案件詢問'],
    tech:     ['Vue 3', 'GSAP', 'ScrollTrigger', 'Lenis', 'Figma', 'Tailwind CSS', 'Vite'],
  },
  web2: {
    title:    '活動報名與票務管理 Web App',
    role:     '全端開發',
    tags:     [{ text: '網頁開發', cls: 'tag-web' }, { text: 'Web App' }, { text: 'React' }],
    visual:   'pf-visual-web2',
    problem:  '教育機構原以 Google 表單管理活動報名，資料散落各處，主辦方無法即時掌握名額狀況，報名截止後的名單整理與通知作業耗費大量人工時數。',
    solution: '開發多角色（主辦方、報名者、管理員）的全端 Web App，支援即時名額顯示、自動候補排程、Email 通知、QR Code 入場驗票、以及 Excel/CSV 一鍵匯出。串接 Stripe 金流支援付費活動報名。',
    outcomes: ['活動報名作業時間從 3 小時縮短至 15 分鐘', '候補自動化機制讓名額使用率提升至 98%', '支援單一活動同時承載 500+ 報名人次', 'QR Code 入場驗票速度較人工核對提升 10 倍'],
    tech:     ['React', 'Node.js', 'Express', 'PostgreSQL', 'Stripe', 'JWT', 'Docker', 'SendGrid'],
  },
  ai2: {
    title:    '電商平台內嵌式 AI 智能客服系統',
    role:     '後端與 AI 系統架構設計',
    tags:     [{ text: 'AI 系統', cls: 'tag-ai' }, { text: 'RAG' }, { text: '客服機器人' }],
    visual:   'pf-visual-ai2',
    problem:  '電商平台每日客服詢問量龐大，80% 為重複性問題（退換貨、運費、商品規格等），客服人員疲於應付，離職率高，且夜間時段完全無人值班導致訂單流失。',
    solution: '建立 RAG 架構的智能客服系統，串接企業 FAQ、商品資料庫與退換貨規章，以 ChromaDB 作為向量資料庫。AI 可精確辨識問題意圖，從文件中找出最相關的段落再生成回答，杜絕 AI 憑空編造的問題。系統以 iframe 嵌入既有電商網站，不影響原有前端架構。',
    outcomes: ['客服回應時間從平均 4 小時縮短至即時', '自動處理率達 78%，人工客服量減少 60%', '夜間訂單轉換率提升 22%（24 小時全天候服務）', '客服人力成本降低 40%，人員得以專注高價值問題'],
    tech:     ['Python', 'FastAPI', 'ChromaDB', 'OpenAI API', 'LangChain', 'Docker', 'Redis'],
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

    // Visual class
    const visualEl = $('#modalVisual');
    visualEl.className = `modal-visual ${p.visual}`;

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
