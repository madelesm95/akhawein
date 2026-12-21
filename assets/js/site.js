(() => {
  'use strict';
  window.akhReady = true;

  const doc = document.documentElement;
  const rtl = doc.dir === 'rtl';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const strings = JSON.parse(document.getElementById('i18n')?.textContent || '{}');
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* Theme */
  const themeQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const storedTheme = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  const applyTheme = (theme) => {
    doc.dataset.theme = theme;
    $$('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', theme === 'dark' ? '#0B1322' : '#FBF8F4'));
  };
  $$('[data-theme-toggle]').forEach((btn) => btn.addEventListener('click', () => {
    const next = doc.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch { /* storage unavailable */ }
  }));
  themeQuery.addEventListener('change', (e) => { if (!storedTheme()) applyTheme(e.matches ? 'dark' : 'light'); });
  if (storedTheme()) applyTheme(doc.dataset.theme);

  /* Language preference (used to remember the visitor's choice) */
  $$('[data-lang-switch]').forEach((a) => a.addEventListener('click', () => {
    try { localStorage.setItem('lang', a.dataset.langSwitch); } catch { /* storage unavailable */ }
  }));

  /* Visitor counter (footer) — simulated locally, no backend required.
     Starts from a seed, grows slowly with time, and +1 on every page view. */
  const visitorWidget = $('[data-visitor-counter]');
  if (visitorWidget) {
    const numEl = $('[data-visitor-count]', visitorWidget);
    const formatCount = new Intl.NumberFormat(doc.lang === 'ar' ? 'ar-EG' : 'en-US');
    const VISITOR_SEED = 1002500;
    const VISITOR_EPOCH = Date.UTC(2026, 0, 1);
    const VISITORS_PER_DAY = 85;
    const baseline = VISITOR_SEED + Math.max(0, Math.floor(((Date.now() - VISITOR_EPOCH) / 86400000) * VISITORS_PER_DAY));
    let target = baseline + 1;
    try {
      const stored = Number(localStorage.getItem('akh_visitor_count'));
      if (Number.isFinite(stored) && stored >= baseline) target = Math.floor(stored) + 1;
      localStorage.setItem('akh_visitor_count', String(target));
    } catch { /* storage unavailable — keep the time-based baseline */ }

    visitorWidget.hidden = false;
    if (numEl) {
      if (reduceMotion) {
        numEl.textContent = formatCount.format(target);
      } else {
        const from = Math.max(0, target - 120);
        const duration = 1500;
        const started = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - started) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          numEl.textContent = formatCount.format(Math.round(from + (target - from) * eased));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }
  }

  /* Announcement ticker — continuous moving marquee, cannot be closed or dismissed */
  const announcementBar = $('[data-announcement-bar]');
  if (announcementBar) {
    const DISMISS_KEY = 'akh_announcements_dismissed_until';
    try { localStorage.removeItem(DISMISS_KEY); } catch { /* ignore */ }
    announcementBar.hidden = false;

    const announcementList = $('[data-announcement-list]', announcementBar);
    const announcementClone = $('[data-announcement-list-clone]', announcementBar);
    const CACHE_KEY = 'akh_announcements_cache_v1';
    const refreshMs = Math.max(1, Number(announcementBar.dataset.refresh) || 5) * 60000;
    const maxItems = Math.max(1, Number(announcementBar.dataset.max) || 12);
    const isEnglish = doc.lang === 'en';
    let pageMap = {};
    try { pageMap = JSON.parse(announcementBar.dataset.pageMap || '{}'); } catch { /* ignore malformed map */ }

    if (announcementList) {
      const pick = (ar, en) => (isEnglish ? (en || ar) : (ar || en));

      const parseDate = (value, endOfDay) => {
        const v = String(value || '').trim();
        if (!v) return null;
        let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), endOfDay ? 23 : 0, endOfDay ? 59 : 0, endOfDay ? 59 : 0);
        m = v.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
        if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), endOfDay ? 23 : 0, endOfDay ? 59 : 0, endOfDay ? 59 : 0);
        const d = new Date(v);
        return Number.isNaN(d.getTime()) ? null : d;
      };

      const localizeUrl = (value) => {
        const v = String(value || '').trim();
        if (!v) return '';
        if (/^(https?:\/\/|mailto:|tel:|#)/i.test(v)) return v;
        if (v.startsWith('//')) return 'https:' + v;
        if (!v.startsWith('/')) return '';
        if (!isEnglish) return v;
        const [pathPart, hash = ''] = v.split('#');
        const key = pathPart.replace(/\/$/, '') || '/';
        const mapped = pageMap[key];
        return mapped ? (mapped + (hash ? '#' + hash : '')) : v;
      };

      const parseCsv = (text) => {
        const rows = [];
        let row = [];
        let field = '';
        let inQuotes = false;
        const s = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
        for (let i = 0; i < s.length; i++) {
          const c = s[i];
          if (inQuotes) {
            if (c === '"') {
              if (s[i + 1] === '"') { field += '"'; i++; }
              else { inQuotes = false; }
            } else { field += c; }
          } else if (c === '"') { inQuotes = true; }
          else if (c === ',') { row.push(field); field = ''; }
          else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
          else { field += c; }
        }
        if (field.length || row.length) { row.push(field); rows.push(row); }
        return rows;
      };

      const parseAnnouncements = (text) => {
        const rows = parseCsv(text).filter((row) => row.some((cell) => cell.trim().length));
        if (rows.length < 2) return null;
        const header = rows[0].map((h) => h.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'));
        const idx = (name) => header.indexOf(name);
        const colActive = idx('active');
        const colStart = idx('start');
        const colEnd = idx('end');
        const colPriority = idx('priority');
        const colTagAr = idx('tag_ar') !== -1 ? idx('tag_ar') : idx('tag');
        const colTagEn = idx('tag_en');
        const colTextAr = idx('text_ar') !== -1 ? idx('text_ar') : idx('text');
        const colTextEn = idx('text_en');
        const colUrl = idx('url') !== -1 ? idx('url') : idx('link');
        const colLinkAr = idx('link_ar');
        const colLinkEn = idx('link_en');
        const colTone = idx('tone');

        const now = new Date();
        const items = [];
        for (let i = 1; i < rows.length; i++) {
          const r = rows[i];
          const val = (c) => (c >= 0 && c < r.length ? r[c].trim() : '');
          const activeVal = val(colActive).toLowerCase();
          const active = !activeVal || !/^(false|0|no|off|لا|معطل|مغلق)$/.test(activeVal);
          if (!active) continue;

          const start = parseDate(val(colStart), false);
          const end = parseDate(val(colEnd), true);
          if (start && start > now) continue;
          if (end && end < now) continue;

          const textAr = val(colTextAr);
          const textEn = val(colTextEn);
          if (!textAr && !textEn) continue;

          const priority = Number(val(colPriority)) || 0;
          const tone = ['gold', 'green', 'red', 'navy'].includes(val(colTone).toLowerCase())
            ? val(colTone).toLowerCase()
            : 'gold';

          items.push({
            priority,
            tagAr: val(colTagAr),
            tagEn: val(colTagEn),
            textAr,
            textEn,
            url: val(colUrl),
            linkAr: val(colLinkAr),
            linkEn: val(colLinkEn),
            tone,
          });
        }
        items.sort((a, b) => b.priority - a.priority);
        return items.slice(0, maxItems);
      };

      const parseJsonAnnouncements = (body) => {
        try {
          const parsed = JSON.parse(body);
          const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.items) ? parsed.items : null);
          if (!list) return null;
          return list
            .filter((it) => it && (it.textAr || it.text_ar || it.textEn || it.text_en))
            .map((it) => ({
              priority: Number(it.priority) || 0,
              tagAr: String(it.tagAr || it.tag_ar || '').trim(),
              tagEn: String(it.tagEn || it.tag_en || '').trim(),
              textAr: String(it.textAr || it.text_ar || '').trim(),
              textEn: String(it.textEn || it.text_en || '').trim(),
              url: String(it.url || it.link || '').trim(),
              linkAr: String(it.linkAr || it.link_ar || '').trim(),
              linkEn: String(it.linkEn || it.link_en || '').trim(),
              tone: ['gold', 'green', 'red', 'navy'].includes(String(it.tone || '').toLowerCase())
                ? String(it.tone).toLowerCase()
                : 'gold',
            }))
            .slice(0, maxItems);
        } catch {
          return null;
        }
      };

      const announcementArrow = () => {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'i i-chevron-right' + (isEnglish ? '' : ' i-flip'));
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', '#i-chevron-right');
        svg.appendChild(use);
        return svg;
      };

      const createItemElement = (item) => {
        const li = document.createElement('li');
        li.className = 'announcement-bar__item';
        li.dataset.announcementItem = '';

        const tagText = pick(item.tagAr, item.tagEn);
        if (tagText) {
          const tag = document.createElement('span');
          tag.className = 'announcement-bar__tag announcement-bar__tag--' + (item.tone || 'gold');
          tag.textContent = tagText;
          li.appendChild(tag);
        }

        const text = document.createElement('span');
        text.className = 'announcement-bar__text';
        text.textContent = pick(item.textAr, item.textEn);
        if (isEnglish && !item.textEn && item.textAr) { text.lang = 'ar'; text.dir = 'rtl'; }
        if (!isEnglish && !item.textAr && item.textEn) { text.lang = 'en'; text.dir = 'ltr'; }
        li.appendChild(text);

        const href = localizeUrl(item.url);
        if (href) {
          const link = document.createElement('a');
          link.className = 'announcement-bar__link';
          link.href = href;
          link.textContent = pick(item.linkAr, item.linkEn) || (window.akhStrings && window.akhStrings.announcementMore) || 'المزيد';
          if (/^https?:\/\//i.test(href)) { link.target = '_blank'; link.rel = 'noopener'; }
          link.appendChild(announcementArrow());
          li.appendChild(link);
        }

        const sep = document.createElement('span');
        sep.className = 'announcement-bar__sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '✦';
        li.appendChild(sep);

        return li;
      };

      const SPEED_PX_PER_SEC = 50;

      const updateTrackSpeed = () => {
        requestAnimationFrame(() => {
          const listWidth = announcementList.scrollWidth || announcementList.getBoundingClientRect().width;
          if (listWidth > 0) {
            const seconds = Math.max(8, Math.round(listWidth / SPEED_PX_PER_SEC));
            const track = $('[data-announcement-track]', announcementBar);
            if (track) {
              track.style.setProperty('--marquee-duration', seconds + 's');
              track.style.animationDuration = seconds + 's';
            }
          }
        });
      };

      const renderItems = (items) => {
        announcementList.innerHTML = '';
        if (announcementClone) announcementClone.innerHTML = '';

        const activeList = items.slice(0, maxItems);
        if (!activeList.length) return;

        // If there are few items (1 or 2), repeat them to fill the screen seamlessly
        let repeated = [...activeList];
        if (activeList.length === 1) {
          repeated = [activeList[0], activeList[0], activeList[0], activeList[0]];
        } else if (activeList.length === 2) {
          repeated = [...activeList, ...activeList];
        }

        repeated.forEach((item) => {
          const el = createItemElement(item);
          announcementList.appendChild(el);
          if (announcementClone) {
            const cloneEl = el.cloneNode(true);
            cloneEl.setAttribute('aria-hidden', 'true');
            announcementClone.appendChild(cloneEl);
          }
        });

        updateTrackSpeed();
      };

      const applyItems = (items) => {
        if (!Array.isArray(items)) return;
        if (!items.length) {
          announcementBar.hidden = true;
          announcementList.innerHTML = '';
          if (announcementClone) announcementClone.innerHTML = '';
          return;
        }
        renderItems(items);
        announcementBar.hidden = false;
        updateTrackSpeed();
      };

      const loadAnnouncements = async (force = false) => {
        const src = announcementBar.dataset.src;
        if (!src) return;
        const isAdminPage = location.pathname.includes('/admin');
        if (!force && !isAdminPage) {
          try {
            const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
            if (cached && cached.src === src && cached.at && Date.now() - cached.at < refreshMs && Array.isArray(cached.items)) {
              applyItems(cached.items);
              return;
            }
          } catch { /* ignore cache */ }
        }
        try {
          const url = new URL(src, location.href);
          url.searchParams.set('_', String(Date.now()));
          const res = await fetch(url.toString(), { cache: 'no-store', mode: 'cors' });
          if (!res.ok) return;
          const body = await res.text();
          const looksJson = /json/i.test(res.headers.get('content-type') || '') || /^[[{]/.test(body.trim());
          const items = looksJson ? parseJsonAnnouncements(body) : parseAnnouncements(body);
          if (items === null) return;
          if (!isAdminPage) {
            try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), src, items })); } catch { /* storage unavailable */ }
          }
          applyItems(items);
        } catch { /* keep the server-rendered fallback */ }
      };

      loadAnnouncements();
      updateTrackSpeed();
      window.addEventListener('resize', updateTrackSpeed);
      window.addEventListener('akh:announcements-refresh', () => {
        try { sessionStorage.removeItem(CACHE_KEY); } catch {}
        loadAnnouncements(true);
      });
    }
  }

  /* Unified rAF-throttled scroll updates — one pass per frame, no layout thrash */
  const scrollUpdates = [];
  let scrollRaf = 0;
  const flushScroll = () => { scrollRaf = 0; for (const fn of scrollUpdates) fn(); };
  const queueScroll = () => {
    // If rAF is throttled (background/minimised window), update synchronously so
    // the progress bar, header and back-to-top never get stale.
    if (document.hidden) { flushScroll(); return; }
    if (!scrollRaf) scrollRaf = requestAnimationFrame(flushScroll);
  };
  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', queueScroll, { passive: true });

  /* Sticky header shadow — header always stays visible while scrolling */
  const header = $('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    scrollUpdates.push(onScroll);
  }

  /* Measured sticky header height → CSS vars used by sticky sub-bars (stories index,
     case media, legal cards). Keeps them flush under the header whether the
     announcement bar is visible or hidden, at any breakpoint. */
  const stickyTopWrap = $('.sticky-top-wrap');
  const caseNav = $('.case-nav');
  if (stickyTopWrap || caseNav) {
    const root = document.documentElement;
    let stickyRaf = 0;
    const syncStickyOffsets = () => {
      stickyRaf = 0;
      // Keep sub-pixel precision: rounding up (80.67 → 81) leaves a hairline seam
      // where page content peeks between the header and the sticky sub-bar.
      if (stickyTopWrap) {
        const headerH = stickyTopWrap.getBoundingClientRect().height;
        if (headerH > 0) root.style.setProperty('--sticky-header-h', `${headerH.toFixed(2)}px`);
      }
      if (caseNav) {
        const navH = caseNav.getBoundingClientRect().height;
        if (navH > 0) root.style.setProperty('--case-nav-h', `${navH.toFixed(2)}px`);
      }
    };
    const queueStickySync = () => {
      if (document.hidden) { syncStickyOffsets(); return; }
      if (!stickyRaf) stickyRaf = requestAnimationFrame(syncStickyOffsets);
    };
    syncStickyOffsets();
    window.addEventListener('resize', queueStickySync, { passive: true });
    if ('ResizeObserver' in window) {
      const stickyRO = new ResizeObserver(queueStickySync);
      if (stickyTopWrap) stickyRO.observe(stickyTopWrap);
      if (caseNav) stickyRO.observe(caseNav);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(queueStickySync, queueStickySync);
    }
  }

  /* Back to top button with scroll-progress ring */
  const backToTop = $('.back-to-top');
  if (backToTop) {
    const updateBackToTop = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      backToTop.style.setProperty('--scroll-percent', pct.toFixed(1));
      backToTop.classList.toggle('visible', window.scrollY > 320);
    };
    updateBackToTop();
    scrollUpdates.push(updateBackToTop);
    backToTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* Sticky quick-donate bar — visible after scrolling past the hero (mobile/tablet only; CSS gates desktop) */
  const donateBar = $('[data-donate-bar]');
  if (donateBar) {
    const syncDonateBar = () => {
      const y = window.scrollY || 0;
      const shouldShow = y > 420;
      const isShown = donateBar.classList.contains('is-visible');
      if (shouldShow !== isShown) donateBar.classList.toggle('is-visible', shouldShow);
    };
    syncDonateBar();
    scrollUpdates.push(syncDonateBar);
  }

  /* Magnetic buttons — rAF-throttled, skipped for keyboard/touch/reduced motion */
  if (!reduceMotion && !window.matchMedia('(pointer: coarse)').matches) {
    $$('.btn--primary, .btn--secondary, .floating-btn, .wa-fab, .back-to-top, .menu-toggle, .copy-btn').forEach((btn) => {
      let raf = 0, tx = 0, ty = 0;
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        tx = (e.clientX - r.left - r.width / 2) * 0.22;
        ty = (e.clientY - r.top - r.height / 2) * 0.22;
        if (!raf) raf = requestAnimationFrame(() => {
          raf = 0;
          btn.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`;
        });
      });
      btn.addEventListener('mouseleave', () => {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        btn.style.transform = '';
      });
    });
  }

  /* Ripple effect — skipped entirely for reduced-motion users */
  if (!reduceMotion) $$('.btn, [data-filter]').forEach((target) => {
    target.style.position = target.style.position || 'relative';
    target.style.overflow = 'hidden';
    target.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const diameter = Math.max(rect.width, rect.height);
      const radius = diameter / 2;
      const circle = document.createElement('span');
      circle.className = 'ripple-wave';
      circle.style.width = circle.style.height = diameter + 'px';
      circle.style.left = (e.clientX - rect.left - radius) + 'px';
      circle.style.top = (e.clientY - rect.top - radius) + 'px';
      const existing = this.querySelector('.ripple-wave');
      if (existing) existing.remove();
      this.appendChild(circle);
      setTimeout(() => circle.remove(), 650);
    });
  });

  /* Hero parallax — rAF runs only while the hero is on screen and the pointer is settling */
  if (!reduceMotion && !window.matchMedia('(pointer: coarse)').matches) {
    const hero = document.querySelector('.hero');
    const heroContent = document.querySelector('.hero__content');
    if (hero && heroContent) {
      let mx = 0, my = 0, cx = 0, cy = 0, raf = 0, heroVisible = true;
      const settle = () => {
        raf = 0;
        cx += (mx - cx) * 0.08;
        cy += (my - cy) * 0.08;
        heroContent.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
        if (Math.abs(mx - cx) > 0.1 || Math.abs(my - cy) > 0.1) raf = requestAnimationFrame(settle);
      };
      const kick = () => { if (heroVisible && !raf) raf = requestAnimationFrame(settle); };
      const retarget = (e) => {
        const r = hero.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width - 0.5) * 20;
        my = ((e.clientY - r.top) / r.height - 0.5) * 15;
        kick();
      };
      hero.addEventListener('mousemove', retarget, { passive: true });
      hero.addEventListener('mouseleave', () => { mx = 0; my = 0; kick(); });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; if (heroVisible) kick(); }).observe(hero);
      }
    }
  }

  /* Smart email links: Gmail on desktop (v9uz parity) */
  $$('a[href^="mailto:"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const isMobile = /Android|iPhone|iPad|iPod|Windows Phone/i.test(navigator.userAgent);
      if (!isMobile) {
        e.preventDefault();
        const email = link.getAttribute('href').replace(/^mailto:/, '').split('?')[0];
        const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent('استفسار لجمعية أخوين الخيرية')}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    });
  });

  /* Confetti on copy (v9uz parity) — waits for canvas-confetti to load */
  function fireConfetti(btn) {
    if (typeof confetti !== 'function') return;
    const rect = btn.getBoundingClientRect();
    const originX = (rect.left + rect.width / 2) / window.innerWidth;
    const originY = (rect.top + rect.height / 2) / window.innerHeight;
    confetti({ particleCount: 25, spread: 50, origin: { x: originX, y: originY }, colors: ['#E8952F', '#FBBF24', '#10B981', '#ffffff'] });
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    // fire after copy succeeds (best-effort, slight delay)
    setTimeout(() => fireConfetti(btn), 120);
  });

  /* Dropdown menus */
  const menus = $$('.has-menu');
  const closeMenus = (except) => menus.forEach((m) => {
    if (m === except) return;
    m.classList.remove('is-open');
    m.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
  });
  menus.forEach((m) => {
    const btn = m.querySelector('button');
    btn.addEventListener('click', () => {
      const open = !m.classList.contains('is-open');
      closeMenus(m);
      m.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    m.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeMenus(); btn.focus(); }
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.has-menu')) closeMenus(); });

  /* Mobile drawer */
  const drawer = $('#drawer');
  const drawerBtn = $('[data-drawer-open]');
  if (drawer && drawerBtn) {
    drawerBtn.addEventListener('click', () => { drawer.showModal(); drawerBtn.setAttribute('aria-expanded', 'true'); });
    $('[data-drawer-close]', drawer)?.addEventListener('click', () => drawer.close());
    drawer.addEventListener('close', () => drawerBtn.setAttribute('aria-expanded', 'false'));
    drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });
  }

  /* Toast */
  const toast = $('[data-toast]');
  let toastTimer;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
  };

  /* Copy to clipboard */
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) throw new Error('copy failed');
  };
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    try {
      await copyText(btn.dataset.copy);
      const label = btn.querySelector('.copy-btn__text');
      btn.classList.add('is-copied');
      if (label) label.textContent = strings.copiedShort;
      showToast(`${strings.copied}: ${btn.dataset.copy}`);
      setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = strings.copy;
      }, 2200);
    } catch {
      window.prompt('', btn.dataset.copy);
    }
  });

  /* Reveal on scroll + counters */
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const format = new Intl.NumberFormat(doc.lang === 'ar' ? 'ar-EG' : 'en-US');
    const start = performance.now();
    const duration = 1400;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = format.format(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (reduceMotion) {
    $$('.reveal').forEach((el) => el.classList.add('is-visible'));
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        if (entry.target.dataset.count && !reduceMotion) animateCount(entry.target);
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    $$('.reveal, [data-count]').forEach((el) => io.observe(el));
    // Safety net: ensure content is never left invisible if IO is delayed/throttled.
    setTimeout(() => {
      if (document.querySelectorAll('.reveal.is-visible').length < 3) {
        $$('.reveal').forEach((el) => el.classList.add('is-visible'));
      }
    }, 2200);
  } else {
    $$('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  /* 3D tilt on hover for cards — desktop pointers only, rAF-throttled */
  if (!reduceMotion && !window.matchMedia('(pointer: coarse)').matches) {
    const tiltSelectors = '.cause-card, .program-card, .branch, .cert, .story-mini, .stat, .fact, .principle, .member, .story-step, .caf-card, .honors-card, .legal-card, .governance, .page-hero__figure, .hero__photo, .story__media';
    const tiltCards = $$(tiltSelectors);
    const maxTilt = 5;
    tiltCards.forEach((card) => {
      let raf = 0, rx = 0, ry = 0;
      card.style.transition = 'transform 0.14s var(--ease), box-shadow 0.35s var(--ease), border-color 0.35s var(--ease)';
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        ry = (x - 0.5) * (maxTilt * 2);
        rx = (0.5 - y) * (maxTilt * 2);
        if (!raf) raf = requestAnimationFrame(() => {
          raf = 0;
          card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
        });
      }, { passive: true });
      card.addEventListener('mouseleave', () => {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        card.style.transform = '';
      });
    });
  }

  const caseLinks = $$('[data-case-link]');
  if (caseLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(caseLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const setActiveCase = (active) => {
      caseLinks.forEach((a) => {
        const on = a === active;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    };
    const caseObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const link = byId.get(entry.target.id);
        if (link) setActiveCase(link);
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    $$('.case-story').forEach((el) => caseObserver.observe(el));

    const stack = $('.case-stack');
    if (stack) {
      const clearPastCases = () => {
        const last = stack.lastElementChild;
        if (last && last.getBoundingClientRect().bottom < window.innerHeight * 0.45) setActiveCase(null);
      };
      window.addEventListener('scroll', clearPastCases, { passive: true });
    }
  }

  /* Filters (chips) + optional search */
  const normalize = (s) => s.toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0629/g, '\u0647').replace(/\u0649/g, '\u064A').replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A')
    .replace(/\s+/g, ' ').trim();

  $$('[data-filter-group]').forEach((bar) => {
    const group = bar.dataset.filterGroup;
    const scope = $(`[data-filter-scope="${group}"]`) || document;
    const items = $$('[data-cats]', scope);
    const search = $(`[data-search="${group}"]`);
    const countEl = $(`[data-count-for="${group}"]`);
    const empty = $(`[data-empty-for="${group}"]`);
    const sections = $$('[data-filter-section]', scope);
    let active = 'all';
    let appliedOnce = false;

    const apply = () => {
      const q = search ? normalize(search.value) : '';
      let visible = 0;
      items.forEach((el) => {
        const inCat = active === 'all' || el.dataset.cats.split(' ').includes(active);
        const inSearch = !q || normalize(el.dataset.search || el.textContent).includes(q);
        const show = inCat && inSearch;
        el.hidden = !show;
        if (show) {
          visible++;
          if (appliedOnce) el.classList.add('is-visible');
        }
      });
      sections.forEach((s) => { s.hidden = !$$('[data-cats]', s).some((el) => !el.hidden); });
      if (countEl) {
        const forms = strings.results || {};
        const form = forms[new Intl.PluralRules(doc.lang).select(visible)] || forms.other || '{n}';
        countEl.textContent = form.replace('{n}', new Intl.NumberFormat(doc.lang === 'ar' ? 'ar-EG' : 'en-US').format(visible));
      }
      if (empty) empty.hidden = visible > 0;
    };

    bar.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-filter]');
      if (!chip) return;
      active = chip.dataset.filter;
      $$('[data-filter]', bar).forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      apply();
    });
    search?.addEventListener('input', apply);
    const initial = new URLSearchParams(location.search).get('filter');
    const initialChip = initial && $(`[data-filter="${CSS.escape(initial)}"]`, bar);
    if (initialChip) initialChip.click(); else apply();
    appliedOnce = true;
  });

  /* Lightbox (images + YouTube) */
  const lightbox = $('[data-lightbox]');
  if (lightbox) {
    const stage = $('[data-lightbox-stage]', lightbox);
    const caption = $('[data-lightbox-caption]', lightbox);
    let list = [];
    let index = 0;

    const render = () => {
      const item = list[index];
      stage.replaceChildren();
      if (item.dataset.type === 'video') {
        const wrap = document.createElement('div');
        wrap.className = 'video';
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.dataset.src)}?autoplay=1&rel=0`;
        frame.title = item.dataset.caption || '';
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        frame.allowFullscreen = true;
        wrap.appendChild(frame);
        stage.appendChild(wrap);
      } else if (item.dataset.type === 'file') {
        const wrap = document.createElement('div');
        wrap.className = item.dataset.orientation === 'portrait' ? 'video video--portrait' : 'video';
        const player = document.createElement('video');
        player.src = item.dataset.src;
        player.controls = true;
        player.autoplay = true;
        player.playsInline = true;
        player.preload = 'metadata';
        player.setAttribute('playsinline', '');
        player.title = item.dataset.caption || '';
        wrap.appendChild(player);
        stage.appendChild(wrap);
      } else {
        const image = document.createElement('img');
        image.src = item.dataset.src;
        image.alt = item.dataset.caption || '';
        stage.appendChild(image);
      }
      caption.textContent = item.dataset.caption || '';
      lightbox.classList.toggle('is-single', list.length < 2);
    };
    const step = (delta) => { index = (index + delta + list.length) % list.length; render(); };

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-lightbox-item]');
      if (!trigger) return;
      e.preventDefault();
      const group = trigger.closest('[data-lightbox-group]') || document;
      list = $$('[data-lightbox-item]', group).filter((el) => !el.closest('[hidden]'));
      index = Math.max(0, list.indexOf(trigger));
      render();
      lightbox.showModal();
      $('[data-lightbox-close]', lightbox).focus();
    });
    $('[data-lightbox-close]', lightbox).addEventListener('click', () => lightbox.close());
    $('[data-lightbox-prev]', lightbox).addEventListener('click', () => step(-1));
    $('[data-lightbox-next]', lightbox).addEventListener('click', () => step(1));
    lightbox.addEventListener('close', () => stage.replaceChildren());
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox || e.target === stage) lightbox.close(); });
    lightbox.addEventListener('keydown', (e) => {
      if (list.length < 2) return;
      if (e.key === 'ArrowRight') step(rtl ? -1 : 1);
      if (e.key === 'ArrowLeft') step(rtl ? 1 : -1);
    });
    let touchX = null;
    lightbox.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (touchX === null || list.length < 2) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) step((dx < 0) !== rtl ? 1 : -1);
      touchX = null;
    });
  }

  /* Contact form: FormSubmit with WhatsApp fallback */
  const form = $('[data-contact-form]');
  if (form) {
    const status = $('[data-form-status]', form);
    const submit = $('button[type="submit"]', form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form));
      const typeLabel = form.elements.type.selectedOptions[0]?.textContent || '';
      const lines = [
        `${form.dataset.lName}: ${data.name}`,
        `${form.dataset.lPhone}: ${data.phone}`,
        data.email ? `${form.dataset.lEmail}: ${data.email}` : '',
        `${form.dataset.lType}: ${typeLabel}`,
        `${form.dataset.lMessage}: ${data.message}`,
      ].filter(Boolean);
      const waUrl = `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
      submit.disabled = true;
      status.className = 'form-status';
      status.textContent = form.dataset.sending;
      try {
        const res = await fetch(`https://formsubmit.co/ajax/${form.dataset.email}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: data.name, phone: data.phone, email: data.email || '-', type: typeLabel, message: data.message,
            _subject: `${form.dataset.subject}: ${typeLabel} — ${data.name}`, _template: 'table', _captcha: 'false',
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || String(json.success) !== 'true') throw new Error('send failed');
        status.classList.add('is-success');
        status.textContent = form.dataset.success;
        form.reset();
      } catch {
        status.classList.add('is-error');
        status.textContent = `${form.dataset.fallback} `;
        const link = document.createElement('a');
        link.href = waUrl;
        link.target = '_blank';
        link.rel = 'noopener';
        link.className = 'btn btn--whatsapp btn--sm';
        link.textContent = form.dataset.fallbackLink;
        status.appendChild(link);
      } finally {
        submit.disabled = false;
      }
    });
  }
  /* Online donations (Paymob hosted checkout) */
  const donateForm = $('[data-donate-form]');
  if (donateForm) {
    const i18nEl = document.getElementById('donation-i18n');
    let config = {};
    try { config = JSON.parse(i18nEl?.textContent || '{}'); } catch { config = {}; }
    const strings = config.strings || {};
    const locale = config.lang === 'ar' ? 'ar-EG' : 'en-US';
    const tr = (key) => {
      const entry = strings[key];
      if (!entry) return '';
      return entry[config.lang] || entry.en || entry.ar || '';
    };

    const amountInput = $('#donate-amount', donateForm);
    const presets = $$('[data-amount]', donateForm);
    const totalEl = $('[data-donate-total]', donateForm);
    const submitBtn = $('[data-donate-submit]', donateForm);
    const submitLabel = $('[data-donate-submit-label]', donateForm);
    const statusEl = $('[data-donate-status]', donateForm);
    const messageEl = $('[data-donate-message]', donateForm);
    const counterEl = $('[data-donate-counter]', donateForm);
    const gridEl = $('[data-donate-grid]');
    const resultEl = $('[data-donate-result]');
    const resultIcon = $('[data-result-icon]', resultEl);
    const resultTitle = $('[data-result-title]', resultEl);
    const resultText = $('[data-result-text]', resultEl);
    const resultMeta = $('[data-result-meta]', resultEl);
    const resultAmount = $('[data-result-amount]', resultEl);
    const resultCause = $('[data-result-cause]', resultEl);
    const resultReference = $('[data-result-reference]', resultEl);
    const resultRetry = $('[data-result-retry]', resultEl);
    const resultHelp = $('[data-result-help]', resultEl);
    const waHelpBase = resultHelp ? resultHelp.href : '';

    const scrollToResult = () => {
      const root = document.documentElement;
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      resultEl.scrollIntoView({ block: 'start' });
      root.style.scrollBehavior = previous;
    };

    let ready = false;
    let redirecting = false;

    const parseAmount = (value) => {
      let s = String(value ?? '').trim();
      if (!s || s.length > 24) return null;
      s = s
        .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/\u066B/g, '.')
        .replace(/[\s,\u066C]/g, '');
      if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
      const n = Number(s);
      return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
    };

    const formatAmount = (n) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(n)} ${tr('egp')}`;

    const updateTotal = () => {
      const n = parseAmount(amountInput.value);
      totalEl.textContent = n && n > 0 ? formatAmount(n) : `0 ${tr('egp')}`;
    };

    const setStatus = (kind, message) => {
      statusEl.className = 'donate-status' + (kind ? ` is-${kind}` : '');
      statusEl.textContent = message || '';
    };

    const setBusy = (busy, label) => {
      submitBtn.disabled = busy || !ready;
      submitBtn.classList.toggle('is-loading', busy);
      submitBtn.setAttribute('aria-busy', String(busy));
      submitLabel.textContent = label || (busy ? tr('loading') : tr('pay'));
    };

    const selectPreset = (btn) => {
      presets.forEach((p) => {
        const on = p === btn;
        p.classList.toggle('is-active', on);
        p.setAttribute('aria-pressed', String(on));
      });
    };

    presets.forEach((btn) => btn.addEventListener('click', () => {
      amountInput.value = btn.dataset.amount;
      selectPreset(btn);
      updateTotal();
      setStatus('', '');
    }));

    amountInput.addEventListener('input', () => {
      const n = Number(String(amountInput.value).trim());
      const match = presets.find((p) => Number(p.dataset.amount) === n);
      selectPreset(match || null);
      updateTotal();
      setStatus('', '');
    });

    if (messageEl && counterEl) {
      const updateCounter = () => { counterEl.textContent = `${messageEl.value.length} / 300`; };
      messageEl.addEventListener('input', updateCounter);
      updateCounter();
    }

    const postJson = async (url, body, timeoutMs = 25000) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        const data = await res.json().catch(() => ({}));
        return { status: res.status, ok: res.ok, data };
      } finally {
        clearTimeout(timer);
      }
    };

    const errorMessage = (data) => {
      if (data && data.error) return data.error[config.lang] || data.error.en || data.error.ar || '';
      return tr('serverError');
    };

    const loadConfig = async () => {
      try {
        const res = await fetch('/api/donations/config', { headers: { Accept: 'application/json' } });
        const data = await res.json();
        if (!data || data.ok !== true) throw new Error('config');
        if (!data.enabled) {
          ready = false;
          setBusy(false, tr('pay'));
          setStatus('info', tr('notConfigured'));
          return;
        }
        ready = true;
        setBusy(false, tr('pay'));
        setStatus('', '');
      } catch {
        ready = false;
        setBusy(false, tr('pay'));
        setStatus('info', tr('configError'));
      }
    };

    donateForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!ready || redirecting) return;

      if (!donateForm.reportValidity()) {
        setStatus('error', tr('required'));
        return;
      }

      const amount = parseAmount(amountInput.value);
      if (!amount || amount < (config.minAmount || 10) || amount > (config.maxAmount || 200000)) {
        setStatus('error', tr('amountInvalid'));
        amountInput.focus();
        return;
      }

      const phone = String(donateForm.elements.phone.value || '').replace(/[\s\-().]/g, '');
      if (!/^(?:\+?20|0)?1[0125]\d{8}$/.test(phone)) {
        setStatus('error', tr('phoneInvalid'));
        donateForm.elements.phone.focus();
        return;
      }

      const email = String(donateForm.elements.email.value || '').trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setStatus('error', tr('emailInvalid'));
        donateForm.elements.email.focus();
        return;
      }

      const data = new FormData(donateForm);
      const payload = {
        amount,
        cause: data.get('cause'),
        firstName: data.get('firstName'),
        lastName: data.get('lastName'),
        phone: data.get('phone'),
        email,
        anonymous: data.get('anonymous') === 'true',
        message: data.get('message') || '',
        company: data.get('company') || '',
        lang: config.lang,
      };

      setBusy(true, tr('loading'));
      setStatus('info', tr('loading'));

      try {
        const res = await postJson('/api/donations/create', payload);
        if (!res.ok || !res.data || res.data.ok !== true) {
          setBusy(false, tr('pay'));
          setStatus('error', errorMessage(res.data));
          return;
        }
        redirecting = true;
        setStatus('info', tr('redirecting'));
        submitLabel.textContent = tr('redirecting');
        window.location.assign(res.data.checkoutUrl);
      } catch (err) {
        setBusy(false, tr('pay'));
        setStatus('error', err && err.name === 'AbortError' ? tr('offline') : tr('offline'));
      }
    });

    const iconFor = (name) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'i');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', `#i-${name}`);
      svg.appendChild(use);
      return svg;
    };

    const showResult = (kind, title, text, meta) => {
      gridEl.hidden = true;
      resultEl.hidden = false;
      resultEl.className = `donate-result${kind === 'error' ? ' is-error' : kind === 'pending' ? ' is-pending' : ''}`;
      resultEl.setAttribute('tabindex', '-1');
      resultIcon.replaceChildren(iconFor(kind === 'success' ? 'circle-check' : kind === 'pending' ? 'clock' : 'triangle-alert'));
      resultTitle.textContent = title;
      resultText.textContent = text;

      const hasMeta = meta && (meta.amount || meta.cause || meta.reference);
      resultMeta.hidden = !hasMeta;
      resultAmount.textContent = meta && meta.amount ? formatAmount(meta.amount) : '';
      resultCause.textContent = meta && meta.cause ? meta.cause : '';
      const causeCell = resultCause.closest('div');
      if (causeCell) causeCell.hidden = !(meta && meta.cause);
      resultReference.textContent = meta && meta.reference ? meta.reference : '';

      resultRetry.hidden = false;
      resultRetry.textContent = kind === 'success' ? tr('again') : tr('retry');
      resultHelp.hidden = kind === 'success';
      resultEl.focus({ preventScroll: true });
      scrollToResult();
    };

    const resetToForm = () => {
      resultEl.hidden = true;
      gridEl.hidden = false;
      redirecting = false;
      setBusy(false, tr('pay'));
      setStatus('', '');
      if (location.search) history.replaceState(null, '', `${location.pathname}#donate-online`);
      donateForm.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    };

    resultRetry?.addEventListener('click', resetToForm);

    const verifyReturn = async (query) => {
      gridEl.hidden = true;
      resultEl.hidden = false;
      resultEl.className = 'donate-result is-pending';
      resultIcon.replaceChildren(iconFor('clock'));
      resultTitle.textContent = tr('verifying');
      resultText.textContent = '';
      resultMeta.hidden = true;
      resultRetry.hidden = true;
      resultHelp.hidden = true;
      requestAnimationFrame(() => {
        scrollToResult();
        resultEl.focus({ preventScroll: true });
      });

      try {
        const res = await postJson('/api/donations/verify', { query }, 20000);
        const data = res.data || {};
        if (!res.ok || data.ok !== true) {
          resultEl.className = 'donate-result is-error';
          resultIcon.replaceChildren(iconFor('triangle-alert'));
          resultTitle.textContent = tr('verifyErrorTitle');
          resultText.textContent = tr('verifyErrorText');
          resultRetry.hidden = false;
          resultRetry.textContent = tr('retry');
          resultHelp.hidden = false;
          return;
        }

        const meta = {
          amount: data.amount,
          cause: data.cause ? (data.cause[config.lang] || data.cause.en || data.cause.ar) : '',
          reference: data.reference || '',
        };

        if (data.status === 'paid') {
          showResult('success', tr('successTitle'), tr('successText'), meta);
        } else if (data.status === 'pending') {
          showResult('pending', tr('pendingTitle'), tr('pendingText'), meta);
        } else {
          showResult('error', tr('failedTitle'), tr('failedText'), meta);
        }

        if (data.reference && waHelpBase) {
          const text = config.lang === 'ar'
            ? `السلام عليكم، بخصوص تبرعي رقم ${data.reference} — أحتاج مساعدة.`
            : `Hello, regarding my donation ${data.reference} — I need help.`;
          resultHelp.href = `${waHelpBase.split('?')[0]}?text=${encodeURIComponent(text)}`;
        }

        history.replaceState(null, '', `${location.pathname}${data.reference ? `?ref=${encodeURIComponent(data.reference)}` : ''}`);
      } catch {
        resultEl.className = 'donate-result is-error';
        resultIcon.replaceChildren(iconFor('triangle-alert'));
        resultTitle.textContent = tr('verifyErrorTitle');
        resultText.textContent = tr('verifyErrorText');
        resultRetry.hidden = false;
        resultRetry.textContent = tr('retry');
        resultHelp.hidden = false;
      }
    };

    updateTotal();
    loadConfig();

    const params = new URLSearchParams(location.search);
    if (params.get('payment') === 'return') {
      verifyReturn(params.toString());
    }
  }

  /* -------------------------------------------------------------------------- */
  /* Cause Details Modal (v9uz parity)                                         */
  /* -------------------------------------------------------------------------- */
  let currentCauseId = null;
  const causesDataEl = document.getElementById('causes-data');
  const CAUSES_DATA = causesDataEl ? JSON.parse(causesDataEl.textContent) : {};
  const CAUSE_KEYS = Object.keys(CAUSES_DATA);

  window.openCauseModal = function (causeId) {
    const cause = CAUSES_DATA[causeId];
    if (!cause) return;

    currentCauseId = causeId;
    const overlay = document.getElementById('causeModalOverlay');
    if (!overlay) return;

    const isEn = doc.lang === 'en';

    const badgeText = document.getElementById('causeModalBadgeText');
    if (badgeText) badgeText.textContent = cause.category;

    const title = document.getElementById('causeModalTitle');
    if (title) title.textContent = cause.title;

    const heroImg = document.getElementById('causeModalHeroImg');
    if (heroImg) {
      heroImg.src = cause.img;
      heroImg.alt = cause.title;
    }

    const raised = document.getElementById('causeModalRaised');
    if (raised) raised.textContent = cause.raised;

    const goal = document.getElementById('causeModalGoal');
    if (goal) goal.textContent = cause.goal;

    const goalLabel = document.getElementById('causeModalGoalLabel');
    if (goalLabel && cause.goalType) goalLabel.textContent = isEn ? 'Target goal' : cause.goalType;

    const percent = document.getElementById('causeModalPercent');
    if (percent) percent.textContent = `${cause.percent}%`;

    const remaining = document.getElementById('causeModalRemaining');
    if (remaining) remaining.textContent = cause.remaining;

    const progressBar = document.getElementById('causeModalProgressBar');
    if (progressBar) {
      progressBar.style.width = '0%';
      setTimeout(() => {
        progressBar.style.width = `${Math.min(100, Math.max(0, cause.percent))}%`;
      }, 150);
    }

    const desc = document.getElementById('causeModalDesc');
    if (desc) {
      const paras = cause.description.split('\n\n').filter(Boolean);
      desc.innerHTML = paras.map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
    }

    const verseCard = document.getElementById('causeModalVerse');
    if (verseCard) {
      if (cause.verse) {
        verseCard.innerHTML = `<svg class="i i-quote" aria-hidden="true" style="width: 18px; height: 18px; margin-inline-end: 0.5rem; color: var(--brand, #d57b1e);"><use href="#i-quote"></use></svg> ${cause.verse}`;
        verseCard.style.display = 'block';
      } else {
        verseCard.style.display = 'none';
      }
    }

    // Shares
    const sharesGrid = document.getElementById('causeModalSharesGrid');
    const sharesSection = document.getElementById('causeModalSharesSection');
    if (sharesGrid && sharesSection) {
      if (cause.shares && cause.shares.length) {
        const chooseText = isEn ? 'Select to donate' : 'اختر للتبرع';
        const chooseTitle = isEn ? 'Click to donate this share' : 'انقر للتبرع بهذا السهم';
        sharesGrid.innerHTML = cause.shares.map((s) => `
          <div class="cause-modal-share-card" role="button" tabindex="0" onclick="selectCauseShare('${s.name.replace(/'/g, "\\'")}', '${s.amount}')" title="${chooseTitle}">
            <div class="cause-modal-share-header">
              <span class="cause-modal-share-title">${s.name}</span>
              <span class="cause-modal-share-price">${s.amount}</span>
            </div>
            <p class="cause-modal-share-desc">${s.desc}</p>
            <div style="font-size: 0.82rem; color: var(--brand, #d57b1e); font-weight: 700; display: flex; align-items: center; gap: 0.35rem; margin-top: 0.5rem;">
              <svg class="i i-heart" aria-hidden="true" style="width: 14px; height: 14px;"><use href="#i-heart"></use></svg> ${chooseText}
            </div>
          </div>
        `).join('');
        sharesSection.style.display = 'block';
      } else {
        sharesSection.style.display = 'none';
      }
    }

    // Beneficiaries
    const chipsWrap = document.getElementById('causeModalChips');
    const beneficiariesSection = document.getElementById('causeModalBeneficiariesSection');
    if (chipsWrap && beneficiariesSection) {
      if (cause.beneficiaries && cause.beneficiaries.length) {
        chipsWrap.innerHTML = cause.beneficiaries.map((b) => `
          <span class="cause-modal-chip"><svg class="i i-circle-check" aria-hidden="true" style="width: 14px; height: 14px; color: #059669;"><use href="#i-circle-check"></use></svg> ${b}</span>
        `).join('');
        beneficiariesSection.style.display = 'block';
      } else {
        beneficiariesSection.style.display = 'none';
      }
    }

    // Bank Misr Details
    const bankTitle = document.getElementById('causeModalBankTitle');
    if (bankTitle) bankTitle.textContent = cause.bankTitle;

    const bankBranch = document.getElementById('causeModalBankBranch');
    if (bankBranch) bankBranch.textContent = cause.bankBranch;

    const accNum = document.getElementById('causeModalAccNum');
    if (accNum) accNum.textContent = cause.accountNumber;

    const iban = document.getElementById('causeModalIban');
    if (iban) iban.textContent = cause.iban;

    // WhatsApp Link
    const waBtn = document.getElementById('causeModalWhatsAppBtn');
    if (waBtn) {
      const waText = encodeURIComponent(isEn
        ? `Hello, I would like to inquire and donate to: "${cause.title}" via Akhawein Charity.`
        : `السلام عليكم ورحمة الله، أود الاستفسار والتبرع لمشروع: "${cause.title}" عبر جمعية أخوين الخيرية.`);
      waBtn.href = `https://wa.me/201281769685?text=${waText}`;
    }

    // Show Modal
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cause-modal-open');
    document.body.style.overflow = 'hidden';

    // Hide header and sticky announcement bar
    const stickyWrap = document.querySelector('.sticky-top-wrap');
    if (stickyWrap) stickyWrap.style.visibility = 'hidden';
    const header = document.querySelector('.site-header');
    if (header) header.style.visibility = 'hidden';
    const annBar = document.querySelector('.announcement-bar');
    if (annBar) annBar.style.visibility = 'hidden';

    const modalBody = document.getElementById('causeModalBody');
    if (modalBody) modalBody.scrollTop = 0;

    const copyBtn = document.getElementById('causeModalCopyBtn');
    if (copyBtn) {
      copyBtn.classList.remove('copied');
      const copySpan = copyBtn.querySelector('span');
      if (copySpan) copySpan.textContent = strings.copy;
    }

    if (history.replaceState) {
      history.replaceState(null, null, `#case-${causeId}`);
    }
  };

  window.closeCauseModal = function () {
    const overlay = document.getElementById('causeModalOverlay');
    if (overlay) {
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('cause-modal-open');
    document.body.style.overflow = '';

    // Restore header and sticky announcement bar
    const stickyWrap = document.querySelector('.sticky-top-wrap');
    if (stickyWrap) stickyWrap.style.visibility = '';
    const header = document.querySelector('.site-header');
    if (header) header.style.visibility = '';
    const annBar = document.querySelector('.announcement-bar');
    if (annBar) annBar.style.visibility = '';
    currentCauseId = null;

    if (window.location.hash.startsWith('#case-') && history.replaceState) {
      history.replaceState(null, null, window.location.pathname + window.location.search);
    }
  };

  window.navigateCauseModal = function (direction) {
    if (!currentCauseId) return;
    const currentIndex = CAUSE_KEYS.indexOf(currentCauseId);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex + direction;
    if (nextIndex < 0) nextIndex = CAUSE_KEYS.length - 1;
    if (nextIndex >= CAUSE_KEYS.length) nextIndex = 0;

    openCauseModal(CAUSE_KEYS[nextIndex]);
  };

  let causeModalCopyTimeout = null;
  window.copyCurrentCauseAccount = function () {
    if (!currentCauseId) return;
    const cause = CAUSES_DATA[currentCauseId];
    if (!cause || !cause.accountNumber) return;

    const copyBtn = document.getElementById('causeModalCopyBtn');
    const accNumEl = document.getElementById('causeModalAccNum');

    copyText(cause.accountNumber).then(() => {
      if (copyBtn) {
        copyBtn.classList.add('copied');
        const copySpan = copyBtn.querySelector('span');
        if (copySpan) copySpan.textContent = '✓ ' + strings.copied;
        fireConfetti(copyBtn);
      }
      if (accNumEl) {
        accNumEl.classList.remove('copied-flash');
        void accNumEl.offsetWidth;
        accNumEl.classList.add('copied-flash');
      }
      showToast(`${strings.copied}: ${cause.accountNumber}`);

      if (causeModalCopyTimeout) clearTimeout(causeModalCopyTimeout);
      causeModalCopyTimeout = setTimeout(() => {
        if (copyBtn) {
          copyBtn.classList.remove('copied');
          const copySpan = copyBtn.querySelector('span');
          if (copySpan) copySpan.textContent = strings.copy;
        }
        if (accNumEl) accNumEl.classList.remove('copied-flash');
      }, 2500);
    }).catch(() => {
      window.prompt('', cause.accountNumber);
    });
  };

  window.selectCauseShare = function (shareName, amount) {
    if (!currentCauseId) return;
    const cause = CAUSES_DATA[currentCauseId];
    if (!cause) return;

    const isEn = doc.lang === 'en';
    const waText = encodeURIComponent(isEn
      ? `Hello, I would like to donate to "${cause.title}" - Share: "${shareName}" value (${amount}). How can I proceed?`
      : `السلام عليكم ورحمة الله، أود التبرع لـ "${cause.title}" - سهم: "${shareName}" بقيمة (${amount}). كيف يمكنني إتمام التبرع؟`);
    window.open(`https://wa.me/201281769685?text=${waText}`, '_blank');
  };

  window.shareCurrentCause = function () {
    if (!currentCauseId) return;
    const cause = CAUSES_DATA[currentCauseId];
    if (!cause) return;

    const isEn = doc.lang === 'en';
    const shareUrl = `${window.location.origin}${window.location.pathname}#case-${currentCauseId}`;
    if (navigator.share) {
      navigator.share({
        title: `${cause.title} | ${isEn ? 'Akhawein Charity' : 'جمعية أخوين الخيرية'}`,
        text: isEn ? `Support ${cause.title} at Akhawein Charity:` : `ساهم معنا في دعم ${cause.title} لدى جمعية أخوين الخيرية:`,
        url: shareUrl
      }).catch(() => {});
    } else {
      copyText(shareUrl).then(() => {
        showToast(`${strings.copied}: ${shareUrl}`);
      });
    }
  };

  document.addEventListener('keydown', (e) => {
    const overlay = document.getElementById('causeModalOverlay');
    if (!overlay || !overlay.classList.contains('active')) return;

    if (e.key === 'Escape') {
      closeCauseModal();
    } else if (e.key === 'ArrowLeft') {
      navigateCauseModal(doc.dir === 'rtl' ? 1 : -1);
    } else if (e.key === 'ArrowRight') {
      navigateCauseModal(doc.dir === 'rtl' ? -1 : 1);
    }
  });

  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('.cause-modal-close-btn');
    if (closeBtn) {
      e.preventDefault();
      closeCauseModal();
      return;
    }
    const overlay = document.getElementById('causeModalOverlay');
    if (overlay && overlay.classList.contains('active') && e.target === overlay) {
      closeCauseModal();
    }
  });

  const hash = window.location.hash;
  if (hash) {
    const cleanId = hash.replace(/^#case-|^#cause-|^#/, '');
    if (CAUSES_DATA[cleanId]) {
      setTimeout(() => openCauseModal(cleanId), 300);
    }
  }

  /* -------------------------------------------------------------------------- */
  /* Program Activities Modal                                                   */
  /* -------------------------------------------------------------------------- */
  const programsDataEl = document.getElementById('programs-data');
  const PROGRAMS_DATA = programsDataEl ? JSON.parse(programsDataEl.textContent) : {};
  let programModalTrigger = null;

  window.openProgramModal = function (programId) {
    const program = PROGRAMS_DATA[programId];
    const overlay = document.getElementById('programModalOverlay');
    if (!program || !overlay) return;

    programModalTrigger = document.activeElement;

    const badge = document.getElementById('programModalBadge');
    if (badge) {
      badge.innerHTML = `<svg class="i i-${program.icon}" aria-hidden="true" focusable="false"><use href="#i-${program.icon}"></use></svg><span></span>`;
      const badgeText = badge.querySelector('span');
      if (badgeText) badgeText.textContent = program.badge;
    }

    const title = document.getElementById('programModalTitle');
    if (title) title.textContent = program.title;

    const heroImg = document.getElementById('programModalImg');
    if (heroImg) {
      heroImg.src = program.image || '';
      heroImg.alt = program.title;
    }

    const text = document.getElementById('programModalText');
    if (text) text.textContent = program.text;

    const stat = document.getElementById('programModalStat');
    const statLabel = document.getElementById('programModalStatLabel');
    const statValue = document.getElementById('programModalStatValue');
    if (stat && statLabel && statValue) {
      if (program.stat) {
        statLabel.textContent = program.stat.label;
        statValue.textContent = program.stat.value;
        stat.hidden = false;
      } else {
        stat.hidden = true;
      }
    }

    const list = document.getElementById('programModalList');
    if (list) {
      list.replaceChildren(...program.activities.map((activity) => {
        const li = document.createElement('li');
        li.innerHTML = '<svg class="i i-check" aria-hidden="true" focusable="false"><use href="#i-check"></use></svg>';
        const span = document.createElement('span');
        span.textContent = activity;
        li.appendChild(span);
        return li;
      }));
    }

    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('program-modal-open');
    document.body.style.overflow = 'hidden';

    const closeBtn = overlay.querySelector('.program-modal-close-btn');
    if (closeBtn) closeBtn.focus();
  };

  window.closeProgramModal = function () {
    const overlay = document.getElementById('programModalOverlay');
    if (!overlay) return;
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('program-modal-open');
    document.body.style.overflow = '';
    if (programModalTrigger && typeof programModalTrigger.focus === 'function') {
      programModalTrigger.focus();
    }
    programModalTrigger = null;
  };

  document.addEventListener('keydown', (e) => {
    const overlay = document.getElementById('programModalOverlay');
    if (!overlay || !overlay.classList.contains('active')) return;
    if (e.key === 'Escape') closeProgramModal();
  });
  /* ---------- Cause hero (home) ---------- */
  const causeHero = $('[data-cause-hero]');
  if (causeHero) {
    const slides = $$('[data-cause-slide]', causeHero);
    const tabs = $$('[data-cause-tab]', causeHero);
    const underline = $('[data-cause-underline]', causeHero);
    const cta = $('[data-cause-cta]', causeHero);
    const live = $('[data-cause-live]', causeHero);
    const stage = $('[data-cause-stage]', causeHero);
    const LAYERS = ['word', 'shadow', 'door', 'fruit', 'corner'];
    const FACTORS = [0.4, 0.3, 0.15, 0.55, 0.75];
    const layers = slides.map((slide) => LAYERS.map((key) => $(`[data-cause-layer="${key}"]`, slide)));
    const words = slides.map((slide) => $('[data-cause-word]', slide));
    const DURATION = 970;
    const AUTOPLAY = Number(causeHero.dataset.causeAutoplay) || 2600;
    const IDLE = Number(causeHero.dataset.causeIdle) || 6000;
    const mobileQuery = window.matchMedia('(max-width: 560px), (max-width: 1100px) and (orientation: portrait)');
    let current = 0;
    let busy = false;
    let started = false;
    let lastAction = performance.now();
    let hovered = false;
    let focused = false;

    // Coverage table from the reference panel wipe: slow start, fast middle,
    // soft settle. Smoothstep between the measured points.
    const COVER = [
      [0, 0], [0.031, 0.006], [0.134, 0.012], [0.206, 0.023], [0.278, 0.047],
      [0.34, 0.07], [0.412, 0.105], [0.485, 0.158], [0.546, 0.246], [0.583, 0.55],
      [0.62, 0.825], [0.69, 0.9], [0.79, 0.94], [0.85, 0.956], [0.93, 0.975], [1, 1],
    ];
    function coverAt(t) {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      for (let i = 1; i < COVER.length; i++) {
        const [t1, c1] = COVER[i];
        if (t <= t1) {
          const [t0, c0] = COVER[i - 1];
          const k = (t - t0) / (t1 - t0);
          const s = k * k * (3 - 2 * k);
          return c0 + (c1 - c0) * s;
        }
      }
      return 1;
    }
    const easeOutQuad = (p) => 1 - (1 - p) * (1 - p);

    function placeUnderline(animate) {
      const active = tabs[current];
      if (!active || !underline) return;
      const animated = animate && !reduceMotion;
      if (!animated) underline.style.transition = 'none';
      underline.style.width = `${active.offsetWidth}px`;
      underline.style.transform = `translateX(${active.offsetLeft}px)`;
      if (!animated) {
        void underline.offsetWidth;
        underline.style.transition = '';
      }
    }

    function layout() {
      const w = causeHero.clientWidth;
      const h = causeHero.clientHeight;
      if (!w || !h) return;
      const mobile = mobileQuery.matches;
      const du = Math.min(w / 1440, h / 900);
      const u = Math.max(0.05, mobile ? Math.min(w / 400, h / 760) : du);
      const n = mobile ? 1 : Math.min(1.3, Math.max(0.5, du));
      causeHero.style.setProperty('--u', `${u.toFixed(4)}px`);
      causeHero.style.setProperty('--fy', '0px');
      causeHero.style.setProperty('--n', `${n.toFixed(4)}px`);

      // Measure the word as rendered, then scale it down to the widest it may
      // be. Measuring the live element (instead of a canvas) keeps variable
      // fonts and optical sizing exact.
      const base = 400;
      const target = mobile ? 372 : 1240;
      words.forEach((word) => {
        if (!word) return;
        let size = base;
        word.style.setProperty('--word-size', String(size));
        word.style.setProperty('--word-tracking', '0.005em');
        // Optical sizing makes width slightly non-linear in font size, so
        // refine a couple of times until the word sits inside the target.
        for (let pass = 0; pass < 5; pass += 1) {
          const width = word.getBoundingClientRect().width / u;
          if (width <= target * 1.005) break;
          size *= target / width;
          word.style.setProperty('--word-size', size.toFixed(1));
          word.style.setProperty('--word-tracking', '0.002em');
        }
        word.style.setProperty('--word-top', mobile ? '100' : '108');
      });

      placeUnderline(false);
    }

    function updateUI(index, announce) {
      tabs.forEach((tab, i) => {
        const on = i === index;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      const slide = slides[index];
      if (!slide) return;
      if (cta && slide.dataset.causeHref) cta.setAttribute('href', slide.dataset.causeHref);
      if (live && announce) live.textContent = slide.dataset.causeTitle || '';
    }

    function goTo(next, dir, user) {
      if (busy || slides.length < 2) return;
      const target = ((next % slides.length) + slides.length) % slides.length;
      if (target === current) return;
      const from = slides[current];
      const to = slides[target];
      const fromLayers = layers[current];
      const toLayers = layers[target];
      const frame = $('[data-cause-frame]', from);
      const frameW = frame ? frame.offsetWidth : causeHero.clientWidth;

      busy = true;
      if (user) lastAction = performance.now();
      to.classList.add('is-active');
      to.style.zIndex = '1';
      from.style.zIndex = '2';
      to.removeAttribute('inert');
      to.setAttribute('aria-hidden', 'false');
      updateUI(target, Boolean(user));
      placeUnderline(true);

      // In RTL the wipe mirrors: the old panel drifts right and the new one
      // enters from the left, matching the reading direction.
      const sweep = rtl ? -1 : 1;
      const d = (dir < 0 ? -1 : 1) * sweep;

      const finish = () => {
        from.classList.remove('is-active');
        from.style.zIndex = '';
        from.style.clipPath = '';
        from.setAttribute('aria-hidden', 'true');
        from.setAttribute('inert', '');
        fromLayers.forEach((layer) => { if (layer) layer.style.transform = ''; });
        to.style.zIndex = '';
        toLayers.forEach((layer) => { if (layer) layer.style.transform = ''; });
        current = target;
        busy = false;
        placeUnderline(true);
      };

      if (reduceMotion) {
        finish();
        return;
      }

      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / DURATION);
        const c = coverAt(t);
        from.style.clipPath = d > 0 ? `inset(0 ${c * 100}% 0 0)` : `inset(0 0 0 ${c * 100}%)`;
        fromLayers.forEach((layer) => {
          if (layer) layer.style.transform = `translateX(${-d * c * 0.14 * frameW}px)`;
        });
        const k = easeOutQuad(Math.min(1, Math.max(0, (t - 0.5) / 0.42)));
        toLayers.forEach((layer, i) => {
          if (layer) layer.style.transform = `translateX(${d * (1 - k) * FACTORS[i] * frameW}px)`;
        });
        if (t < 1) requestAnimationFrame(tick);
        else finish();
      };
      requestAnimationFrame(tick);
    }

    function playIntro() {
      if (started) return;
      started = true;
      causeHero.classList.remove('is-intro');
      if (reduceMotion) return;
      layers[current].forEach((layer, i) => {
        if (!layer) return;
        const anim = layer.animate(
          [{ transform: `translateX(${FACTORS[i] * 100}%)` }, { transform: 'translateX(0%)' }],
          { duration: 900, easing: 'cubic-bezier(0.22,0.8,0.3,1)', fill: 'both' },
        );
        anim.onfinish = () => anim.cancel();
      });
      $$('[data-cause-rise]', causeHero).forEach((el) => {
        const delay = Number(el.getAttribute('data-cause-rise')) || 0;
        el.animate(
          [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }],
          { duration: 1000, delay, easing: 'cubic-bezier(0.22,0.8,0.3,1)', fill: 'both' },
        );
      });
    }

    // Staggered idle bobbing, a fresh rhythm on every visit.
    $$('.cause-piece__bob', causeHero).forEach((el) => {
      el.style.animationDuration = `${(3.2 + Math.random() * 1.8).toFixed(2)}s`;
      el.style.animationDelay = `${(-Math.random() * 4).toFixed(2)}s`;
    });

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        const dir = i > current ? 1 : -1;
        goTo(i, dir, true);
      });
    });
    const prevBtn = $('[data-cause-prev]', causeHero);
    const nextBtn = $('[data-cause-next]', causeHero);
    if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1, -1, true));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1, 1, true));

    causeHero.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const forward = rtl ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';
        e.preventDefault();
        goTo(current + (forward ? 1 : -1), forward ? 1 : -1, true);
      }
    });

    let startX = 0;
    let startY = 0;
    let tracking = false;
    if (stage) {
      stage.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        startX = e.clientX;
        startY = e.clientY;
        tracking = true;
      });
    }
    window.addEventListener('pointerup', (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy)) return;
      const forward = rtl ? dx > 0 : dx < 0;
      goTo(current + (forward ? 1 : -1), forward ? 1 : -1, true);
    });
    window.addEventListener('pointercancel', () => { tracking = false; });

    // Only a real mouse pauses the show; a touch tap should not stop autoplay.
    causeHero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovered = true; });
    causeHero.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse' || e.pointerType === '') hovered = false;
    });
    causeHero.addEventListener('focusin', () => { focused = true; });
    causeHero.addEventListener('focusout', (e) => {
      if (!causeHero.contains(e.relatedTarget)) focused = false;
    });

    window.setInterval(() => {
      if (document.hidden || busy) return;
      if (performance.now() - lastAction < IDLE) return;
      goTo(current + 1, 1);
    }, AUTOPLAY);

    // The hero fills the viewport that is left under everything above it
    // (utility bar, announcement bar, header).
    const stickyTop = $('.sticky-top-wrap');
    const syncHeight = () => {
      const top = Math.round(causeHero.getBoundingClientRect().top + window.scrollY);
      if (top > 0) causeHero.style.setProperty('--hero-top', `${top}px`);
    };
    syncHeight();

    causeHero.classList.add('is-intro');
    updateUI(0, false);
    layout();

    let failsafe = 0;
    const startIntro = () => {
      window.clearTimeout(failsafe);
      layout();
      playIntro();
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startIntro, startIntro);
    } else {
      startIntro();
    }
    failsafe = window.setTimeout(startIntro, 3000);
    // A webfont that arrives after fonts.ready (e.g. a late display face)
    // changes the ink width; re-measure as soon as any font finishes loading.
    if (document.fonts && document.fonts.addEventListener) {
      document.fonts.addEventListener('loadingdone', () => layout());
    }
    window.setTimeout(() => layout(), 2200);

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => { syncHeight(); layout(); }, 120);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    if ('ResizeObserver' in window && stickyTop) {
      new ResizeObserver(() => { syncHeight(); layout(); }).observe(stickyTop);
    }
  }

  /* ---------- Success-partners marquee: seamless logo strip (home + protocols) ---------- */
  function initPartnersMarquee(root) {
    const stage = $('[data-partners-stage]', root);
    const track = $('[data-partners-track]', root);
    if (!stage || !track) return;
    const baseSet = $('[data-partners-set]', track);
    if (!baseSet) return;
    const SPEED = 44; // px per second — calm, readable pace
    const MIN_DURATION = 30;
    const MAX_DURATION = 120;
    const clones = $$('[data-partners-set]', track).filter((set) => set !== baseSet);
    let lastKey = '';

    // Switch to marquee layout first so the set can be measured as one un-wrapped row.
    root.classList.add('is-ready');

    const sync = () => {
      const setWidth = baseSet.getBoundingClientRect().width;
      const stageWidth = stage.clientWidth;
      if (setWidth < 2 || stageWidth < 2) return;
      // One set must always remain off-screen so the loop never shows a gap.
      const copies = Math.max(2, Math.ceil(stageWidth / setWidth) + 1);
      const key = `${Math.round(setWidth)}:${copies}`;
      if (key === lastKey) return;
      lastKey = key;
      while (clones.length < copies - 1) {
        const clone = baseSet.cloneNode(true);
        clone.classList.add('partners__set--clone');
        clone.setAttribute('aria-hidden', 'true');
        $$('[title]', clone).forEach((el) => el.removeAttribute('title'));
        $$('img', clone).forEach((im) => { im.alt = ''; });
        track.appendChild(clone);
        clones.push(clone);
      }
      while (clones.length > copies - 1) clones.pop().remove();
      const duration = Math.min(MAX_DURATION, Math.max(MIN_DURATION, setWidth / SPEED));
      track.style.setProperty('--partners-shift', `${setWidth.toFixed(2)}px`);
      track.style.setProperty('--partners-duration', `${duration.toFixed(1)}s`);
    };

    sync();

    let resizeTimer = 0;
    const scheduleSync = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(sync, 150);
    };
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(scheduleSync);
      ro.observe(stage);
      ro.observe(baseSet);
    } else {
      window.addEventListener('resize', scheduleSync);
    }

    // Pause while the strip is off-screen to save battery and GPU work.
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        root.classList.toggle('is-paused', !hit);
      }, { rootMargin: '120px 0px' });
      io.observe(root);
    }
  }
  if (!reduceMotion) {
    $$('[data-partners-marquee]').forEach((root) => {
      try {
        initPartnersMarquee(root);
      } catch (err) {
        console.warn('Partners marquee unavailable, keeping the static logo grid:', err);
      }
    });
  }

  /* ---------- Program showcase (home): inverse-fisheye horizontal scroll list ---------- */
  function initProgramShowcase(root) {
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const smoothstep = (edge0, edge1, x) => {
      const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const drawRoundedRect = (c, x, y, w, h, r) => {
      const rr = Math.min(typeof r === 'number' ? r : 0, Math.min(w, h) / 2);
      c.beginPath();
      c.moveTo(x + rr, y);
      c.lineTo(x + w - rr, y);
      c.quadraticCurveTo(x + w, y, x + w, y + rr);
      c.lineTo(x + w, y + h - rr);
      c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      c.lineTo(x + rr, y + h);
      c.quadraticCurveTo(x, y + h, x, y + h - rr);
      c.lineTo(x, y + rr);
      c.quadraticCurveTo(x, y, x + rr, y);
      c.closePath();
    };
    const truncateText = (c, text, maxWidth) => {
      if (c.measureText(text).width <= maxWidth) return text;
      let out = text;
      while (out.length > 1 && c.measureText(out + '…').width > maxWidth) out = out.slice(0, -1);
      return out.trimEnd() + '…';
    };
    const wrapLines = (c, text, maxWidth, maxLines) => {
      const words = String(text || '').split(/\s+/).filter(Boolean);
      const lines = [];
      let line = '';
      const pushLongWord = (word) => {
        let part = '';
        for (const ch of Array.from(word)) {
          if (part && c.measureText(part + ch).width > maxWidth) {
            lines.push(part);
            part = ch;
          } else {
            part += ch;
          }
        }
        return part;
      };
      for (const word of words) {
        if (!line) {
          line = c.measureText(word).width > maxWidth ? pushLongWord(word) : word;
          continue;
        }
        const next = line + ' ' + word;
        if (c.measureText(next).width <= maxWidth) {
          line = next;
        } else {
          lines.push(line);
          line = c.measureText(word).width > maxWidth ? pushLongWord(word) : word;
        }
      }
      if (line) lines.push(line);
      if (lines.length <= maxLines) return lines;
      const kept = lines.slice(0, maxLines);
      kept[maxLines - 1] = truncateText(c, kept[maxLines - 1] + '…', maxWidth);
      return kept;
    };
    const drawArrow = (c, cx, cy, dir, len, lineWidth, color) => {
      const half = len / 2;
      const head = Math.max(2.5, len * 0.34);
      c.save();
      c.strokeStyle = color;
      c.lineWidth = lineWidth;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(cx - dir * half, cy);
      c.lineTo(cx + dir * half, cy);
      c.moveTo(cx + dir * half - dir * head, cy - head);
      c.lineTo(cx + dir * half, cy);
      c.lineTo(cx + dir * half - dir * head, cy + head);
      c.stroke();
      c.restore();
    };

    const stage = $('[data-showcase-stage]', root);
    const canvas = $('[data-showcase-canvas]', root);
    const fallback = $('[data-showcase-fallback]', root);
    const dataEl = $('[data-showcase-data]', root);
    if (!stage || !canvas || !fallback || !dataEl) return;
    let items;
    try { items = JSON.parse(dataEl.textContent || '[]'); } catch { items = null; }
    if (!Array.isArray(items) || !items.length) return;
    const total = items.length;

    const indexEl = $('[data-showcase-index]', root);
    const titleEl = $('[data-showcase-active-title]', root);
    const badgeEl = $('[data-showcase-active-badge]', root);
    const openBtn = $('[data-showcase-open]', root);
    const prevBtn = $('[data-showcase-prev]', root);
    const nextBtn = $('[data-showcase-next]', root);
    const liveEl = $('[data-showcase-live]', root);
    const fallbackCards = $$('[data-showcase-card]', fallback);
    const cardLabels = fallbackCards.map((c) => c.getAttribute('aria-label') || '');
    const lang = root.dataset.showcaseLang || doc.lang || 'ar';
    const isRtl = (root.dataset.showcaseDir || doc.dir) === 'rtl';
    const spatial = isRtl ? -1 : 1;
    const numberFmt = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { minimumIntegerDigits: 2, useGrouping: false });

    let mode = 'fallback';
    let renderer = null;
    let showcaseIO = null;
    let uiIndex = 0;
    let fallbackRaf = 0;
    let suppressScrollSync = false;
    let suppressTimer = 0;

    const applyUI = (index, announce) => {
      const i = ((index % total) + total) % total;
      uiIndex = i;
      const item = items[i];
      if (indexEl) indexEl.textContent = numberFmt.format(i + 1);
      if (badgeEl) badgeEl.textContent = item.badge;
      if (titleEl) titleEl.textContent = item.title;
      if (openBtn) openBtn.setAttribute('aria-label', cardLabels[i] || `${item.cta}: ${item.title}`);
      if (announce && liveEl) liveEl.textContent = `${numberFmt.format(i + 1)} / ${numberFmt.format(total)} — ${item.title}`;
      fallbackCards.forEach((card, k) => card.classList.toggle('is-active', k === i));
    };

    const openIndex = (i) => {
      const item = items[((i % total) + total) % total];
      if (!item || typeof window.openProgramModal !== 'function') return;
      window.openProgramModal(item.id);
    };
    const openActive = () => openIndex(uiIndex);

    /* Accessible DOM fallback (and no-WebGL path): a centred, snap-aligned card row. */
    const centerFallback = (i, smooth) => {
      const card = fallbackCards[i];
      if (!card) return;
      const animate = smooth && !reduceMotion;
      suppressScrollSync = true;
      window.clearTimeout(suppressTimer);
      card.scrollIntoView({ behavior: animate ? 'smooth' : 'auto', inline: 'center', block: 'nearest' });
      suppressTimer = window.setTimeout(() => { suppressScrollSync = false; }, animate ? 620 : 90);
    };
    const navigateFallback = (dir) => {
      const target = clamp(uiIndex + dir, 0, total - 1);
      applyUI(target, true);
      centerFallback(target, true);
    };
    fallbackCards.forEach((card, i) => {
      card.addEventListener('click', () => {
        applyUI(i, false);
        openIndex(i);
      });
    });
    fallback.addEventListener('scroll', () => {
      if (mode !== 'fallback' || suppressScrollSync || fallbackRaf) return;
      fallbackRaf = requestAnimationFrame(() => {
        fallbackRaf = 0;
        if (mode !== 'fallback' || suppressScrollSync) return;
        const fRect = fallback.getBoundingClientRect();
        const centerX = fRect.left + fRect.width / 2;
        let best = uiIndex;
        let bestDist = Infinity;
        fallbackCards.forEach((card, i) => {
          const r = card.getBoundingClientRect();
          const d = Math.abs(r.left + r.width / 2 - centerX);
          if (d < bestDist) { bestDist = d; best = i; }
        });
        if (best !== uiIndex) applyUI(best, false);
      });
    }, { passive: true });

    const navigate = (dir) => {
      if (mode === 'webgl' && renderer) renderer.navigate(dir);
      else navigateFallback(dir);
    };
    if (prevBtn) prevBtn.addEventListener('click', () => navigate(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => navigate(1));
    if (openBtn) openBtn.addEventListener('click', openActive);
    stage.addEventListener('keydown', (e) => {
      if (mode !== 'webgl' || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
        e.preventDefault();
        navigate(e.key === forwardKey ? 1 : -1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openActive();
      }
    });
    applyUI(0, false);

    function createWebglCarousel() {
      let gl = null;
      try {
        const contextAttrs = { alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: 'high-performance' };
        gl = canvas.getContext('webgl', contextAttrs) || canvas.getContext('experimental-webgl', contextAttrs);
      } catch { gl = null; }
      if (!gl) return null;

      const VERT_SRC = `
        attribute vec2 aUv;
        uniform float uPlaneW;
        uniform float uPlaneH;
        uniform float uViewportW;
        uniform float uViewportH;
        uniform float uCardX;
        uniform float uCenterY;
        uniform float uCardHalfH;
        uniform float uStretch;
        uniform float uStretchBoost;
        uniform float uCurveX;
        uniform float uHover;

        varying vec2 vUv;
        varying float vNx;
        varying float vNy;
        varying float vHover;

        void main() {
          vUv = aUv;
          vHover = uHover;

          float hoverScale = 1.0 + uHover * 0.032;
          vec2 pos = vec2((aUv.x - 0.5) * uPlaneW, (0.5 - aUv.y) * uPlaneH) * hoverScale;

          float worldX = uCardX + pos.x;
          float nx = worldX / max(1.0, uViewportW * 0.5);
          float absNx = abs(nx);
          float ny = clamp(pos.y / max(1.0, uCardHalfH), -1.25, 1.25);

          // Center zone stays optically neutral (flat derivative at nx = 0);
          // distortion smoothly ramps up toward left and right screen edges.
          float radial = clamp(absNx, 0.0, 1.35);
          float ramp = smoothstep(0.14, 1.06, radial);
          float edgeCurve = pow(ramp, 1.55);

          // Symmetrical vertical elongation & curvature across the strip.
          float stretchY = 1.0 + uStretch * edgeCurve;
          float localStretchY = 1.0 + uStretch * uStretchBoost * edgeCurve;
          float worldY = uCenterY * stretchY + pos.y * localStretchY;

          // Subtle negative-spherical horizontal flare near top/bottom outer edges.
          float flareX = sign(nx) * uCurveX * (ny * ny) * edgeCurve;
          worldX += flareX;

          vNx = nx;
          vNy = ny;

          gl_Position = vec4(
            worldX / max(1.0, uViewportW * 0.5),
            worldY / max(1.0, uViewportH * 0.5),
            0.0,
            1.0
          );
        }
      `;

      const FRAG_SRC = `
        #ifdef GL_FRAGMENT_PRECISION_HIGH
        precision highp float;
        #else
        precision mediump float;
        #endif

        uniform sampler2D uMap;
        uniform float uChromatic;
        uniform float uBlur;
        uniform float uEdgeFade;
        uniform float uOpacity;

        varying vec2 vUv;
        varying float vNx;
        varying float vNy;
        varying float vHover;

        vec4 sampleCA(vec2 uv, vec2 caOffset) {
          vec4 sG = texture2D(uMap, clamp(uv, 0.0, 1.0));
          if (dot(caOffset, caOffset) < 0.0000001) {
            return sG;
          }
          vec4 sR = texture2D(uMap, clamp(uv + caOffset, 0.0, 1.0));
          vec4 sB = texture2D(uMap, clamp(uv - caOffset, 0.0, 1.0));
          return vec4(sR.r, sG.g, sB.b, max(sG.a, max(sR.a, sB.a) * 0.88));
        }

        void main() {
          float edgeDist = abs(vNx);
          // Start blur & chromatic aberration only near outer edges (never slicing through the center card).
          float blurMask = smoothstep(0.62, 1.08, edgeDist);
          float caMask = smoothstep(0.68, 1.08, edgeDist);

          float blurStep = uBlur * blurMask * blurMask * 1.45;
          float caAmount = uChromatic * caMask * caMask;
          vec2 caOffset = vec2(vNx * 0.85, vNy * 0.20) * caAmount;

          // Branch-free, unrolled 3x3 Gaussian blur (WebGL 1 / ES 2.0 safe).
          vec4 c00 = sampleCA(vUv + vec2(-blurStep, -blurStep), caOffset);
          vec4 c10 = sampleCA(vUv + vec2( 0.0,      -blurStep), caOffset);
          vec4 c20 = sampleCA(vUv + vec2( blurStep, -blurStep), caOffset);
          vec4 c01 = sampleCA(vUv + vec2(-blurStep,  0.0     ), caOffset);
          vec4 c11 = sampleCA(vUv,                              caOffset);
          vec4 c21 = sampleCA(vUv + vec2( blurStep,  0.0     ), caOffset);
          vec4 c02 = sampleCA(vUv + vec2(-blurStep,  blurStep), caOffset);
          vec4 c12 = sampleCA(vUv + vec2( 0.0,       blurStep), caOffset);
          vec4 c22 = sampleCA(vUv + vec2( blurStep,  blurStep), caOffset);

          vec4 blurred =
            (c00 + c20 + c02 + c22) * 0.0625 +
            (c10 + c01 + c21 + c12) * 0.125  +
            c11 * 0.25;

          float edgeFade = 1.0 - uEdgeFade * smoothstep(0.76, 1.15, edgeDist);
          vec3 col = blurred.rgb * (1.0 + vHover * 0.08) * edgeFade;
          float alpha = blurred.a * edgeFade * uOpacity;

          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `;

      const compileShader = (type, src) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          const info = gl.getShaderInfoLog(shader);
          gl.deleteShader(shader);
          console.warn('Program showcase shader compile failed:', info);
          return null;
        }
        return shader;
      };
      const loseContext = () => {
        try {
          const ext = gl.getExtension('WEBGL_lose_context');
          if (ext) ext.loseContext();
        } catch { /* context cleanup is best-effort */ }
      };
      const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
      const fs = vs ? compileShader(gl.FRAGMENT_SHADER, FRAG_SRC) : null;
      if (!vs || !fs) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        loseContext();
        return null;
      }
      const program = gl.createProgram();
      if (!program) {
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        loseContext();
        return null;
      }
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn('Program showcase shader link failed:', gl.getProgramInfoLog(program));
        gl.deleteProgram(program);
        loseContext();
        return null;
      }
      gl.useProgram(program);

      const loc = {};
      [
        'uMap', 'uPlaneW', 'uPlaneH', 'uViewportW', 'uViewportH', 'uCardX', 'uCenterY',
        'uCardHalfH', 'uStretch', 'uStretchBoost', 'uCurveX', 'uChromatic', 'uBlur',
        'uEdgeFade', 'uHover', 'uOpacity',
      ].forEach((name) => { loc[name] = gl.getUniformLocation(program, name); });
      const aUvLoc = gl.getAttribLocation(program, 'aUv');

      const SEG_X = 40;
      const SEG_Y = 32;
      const COLS = SEG_X + 1;
      const ROWS = SEG_Y + 1;
      const uvData = new Float32Array(COLS * ROWS * 2);
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const k = (y * COLS + x) * 2;
          uvData[k] = x / SEG_X;
          uvData[k + 1] = y / SEG_Y;
        }
      }
      const indexData = new Uint16Array(SEG_X * SEG_Y * 6);
      let idxPtr = 0;
      for (let y = 0; y < SEG_Y; y++) {
        for (let x = 0; x < SEG_X; x++) {
          const a = y * COLS + x;
          const b = a + 1;
          const c = a + COLS;
          const d = c + 1;
          indexData[idxPtr++] = a; indexData[idxPtr++] = c; indexData[idxPtr++] = b;
          indexData[idxPtr++] = b; indexData[idxPtr++] = c; indexData[idxPtr++] = d;
        }
      }
      const uvBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, uvData, gl.STATIC_DRAW);
      const indexBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indexData, gl.STATIC_DRAW);
      if (aUvLoc >= 0) {
        gl.enableVertexAttribArray(aUvLoc);
        gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 0, 0);
      }

      const scratch = document.createElement('canvas');
      const sctx = scratch.getContext('2d');
      if (!sctx) {
        loseContext();
        return null;
      }

      const PAD = 28;
      const COPIES = 3;
      const totalCards = total * COPIES;
      const AUTO_SPEED = reduceMotion ? 0 : 0.62;
      const INTRO_DURATION = 1350;
      const INTRO_BOOST = 36;

      let width = 1;
      let height = 1;
      let dpr = 1;
      let texW = 1;
      let texH = 1;
      let destroyed = false;
      let inView = false;
      let pageVisible = !document.hidden;
      let running = false;
      let rafId = 0;
      let lastTime = performance.now();
      let offset = 0;
      let manualVelocity = 0;
      let introActive = !reduceMotion;
      let introStartTime = null;
      let isDragging = false;
      let isPaused = false;
      let hoveredCardIdx = -1;
      let activePointerId = null;
      let startX = 0;
      let startY = 0;
      let lastX = 0;
      let dragDist = 0;
      let lastVx = 0;
      let suppressClickUntil = 0;
      let lastCenterIdx = 0;
      let tween = null;
      let resizeRaf = 0;
      let themeRaf = 0;
      let resizeObserver = null;
      let themeObserver = null;
      let repaintRaf = 0;
      const cards = [];
      const dirtyEntries = new Set();
      const metrics = {
        cardW: 300, cardH: 249, gap: 14, stepX: 314, planeW: 356, planeH: 305,
        stretch: 0.68, curveX: 15, chromatic: 0.0028, blur: 0.0054, isMobile: false,
      };

      const readTheme = () => {
        const cs = getComputedStyle(doc);
        const get = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
        const dark = doc.dataset.theme === 'dark';
        return {
          dark,
          surface: get('--surface', dark ? '#121C2E' : '#FFFFFF'),
          tint: get('--tint-2', dark ? '#16233A' : '#EFE7DA'),
          line: get('--line', dark ? '#223049' : '#E8E0D4'),
          ink: get('--ink', dark ? '#ECEFF4' : '#13202E'),
          muted: get('--muted', dark ? '#9AA5B5' : '#55606C'),
          brand: get('--brand', dark ? '#F2A54A' : '#E8952F'),
          brandText: get('--brand-text', dark ? '#F2A54A' : '#A4560B'),
          onBrand: get('--on-brand', dark ? '#0B1322' : '#13202E'),
          fontHead: get('--font-head', 'sans-serif'),
          fontBody: get('--font-body', 'sans-serif'),
        };
      };
      const headWeight = lang === 'en' ? 600 : 700;
      let theme = readTheme();

      function computeMetrics() {
        width = Math.max(1, stage.clientWidth || window.innerWidth || 1);
        height = Math.max(1, stage.clientHeight || Math.round((window.innerWidth || 1) * 0.38) || 1);
        const isMobile = width <= 767;
        const stretch = isMobile ? 0.16 : 0.68;
        let cardW = isMobile ? clamp(width * 0.64, 230, 300) : clamp(width * 0.285, 300, 440);
        let cardH = cardW * (isMobile ? 0.84 : 0.83);
        const maxCardH = height / (1 + stretch * 0.92);
        if (cardH > maxCardH) {
          cardH = maxCardH;
          cardW = cardH / (isMobile ? 0.84 : 0.83);
        }
        const gap = isMobile ? clamp(width * 0.032, 12, 16) : clamp(width * 0.01, 14, 20);
        metrics.cardW = Math.round(cardW);
        metrics.cardH = Math.round(cardH);
        metrics.gap = Math.round(gap);
        metrics.stepX = metrics.cardW + metrics.gap;
        metrics.planeW = metrics.cardW + PAD * 2;
        metrics.planeH = metrics.cardH + PAD * 2;
        metrics.stretch = stretch;
        metrics.isMobile = isMobile;
        metrics.curveX = isMobile ? 4 : 15;
        metrics.chromatic = isMobile ? 0.0018 : 0.0028;
        metrics.blur = isMobile ? 0.0036 : 0.0054;
        texW = Math.round(clamp(metrics.planeW * 1.9, 560, 880));
        texH = Math.max(1, Math.round((metrics.planeH * texW) / metrics.planeW));
        if (scratch.width !== texW || scratch.height !== texH) {
          scratch.width = texW;
          scratch.height = texH;
        }
      }

      const entries = items.map((item, i) => ({
        index: i,
        item,
        texture: null,
        image: null,
        imageRequested: false,
        imageReady: false,
      }));

      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.activeTexture(gl.TEXTURE0);
      entries.forEach((entry) => {
        const tex = gl.createTexture();
        entry.texture = tex;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      });

      function uploadEntry(entry) {
        if (!entry.texture) return;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, entry.texture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
      }
      const paintAndUpload = (entry) => {
        paintEntry(entry);
        uploadEntry(entry);
      };
      const scheduleRepaint = (entry) => {
        dirtyEntries.add(entry);
        if (repaintRaf) return;
        repaintRaf = requestAnimationFrame(() => {
          repaintRaf = 0;
          if (destroyed) {
            dirtyEntries.clear();
            return;
          }
          theme = readTheme();
          const list = [...dirtyEntries];
          dirtyEntries.clear();
          list.forEach(paintAndUpload);
        });
      };
      function repaintAll() {
        if (destroyed) return;
        if (repaintRaf) {
          cancelAnimationFrame(repaintRaf);
          repaintRaf = 0;
        }
        dirtyEntries.clear();
        theme = readTheme();
        entries.forEach(paintAndUpload);
      }

      computeMetrics();
      theme = readTheme();
      entries.forEach(paintAndUpload);

      function paintEntry(entry) {
        const c = sctx;
        const w = metrics.cardW;
        const h = metrics.cardH;
        const pw = metrics.planeW;
        const ph = metrics.planeH;
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, texW, texH);
        c.scale(texW / pw, texH / ph);
        c.direction = isRtl ? 'rtl' : 'ltr';

        const x0 = PAD;
        const y0 = PAD;
        const radius = clamp(Math.round(w * 0.055), 14, 22);

        // Card panel + soft shadow.
        c.save();
        c.shadowColor = theme.dark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(19, 32, 46, 0.20)';
        c.shadowBlur = 24;
        c.shadowOffsetY = 8;
        drawRoundedRect(c, x0, y0, w, h, radius);
        c.fillStyle = theme.surface;
        c.fill();
        c.restore();

        // Everything inside the card is clipped to its rounded outline.
        c.save();
        drawRoundedRect(c, x0, y0, w, h, radius);
        c.clip();

        const imgH = Math.round(h * 0.57);
        const bodyY = y0 + imgH;
        // Clip the cover-cropped photo to the image band so tall photos never spill into the copy.
        c.save();
        c.beginPath();
        c.rect(x0, y0, w, imgH);
        c.clip();
        c.fillStyle = theme.tint;
        c.fillRect(x0, y0, w, imgH);

        if (entry.imageReady && entry.image && entry.image.naturalWidth > 0) {
          const img = entry.image;
          const imgAspect = img.naturalWidth / img.naturalHeight;
          const boxAspect = w / imgH;
          let dw;
          let dh;
          let dx;
          let dy;
          if (imgAspect > boxAspect) {
            dh = imgH;
            dw = imgH * imgAspect;
            dx = x0 + (w - dw) * 0.5;
            dy = y0;
          } else {
            dw = w;
            dh = w / imgAspect;
            dx = x0;
            dy = y0 + (imgH - dh) * 0.5;
          }
          c.drawImage(img, dx, dy, dw, dh);
        } else {
          // Theme-aware placeholder artwork shown until the photo loads.
          const bg = c.createLinearGradient(x0, y0, x0 + w, y0 + imgH);
          bg.addColorStop(0, theme.tint);
          bg.addColorStop(1, theme.surface);
          c.fillStyle = bg;
          c.fillRect(x0, y0, w, imgH);
          c.save();
          c.globalAlpha = theme.dark ? 0.34 : 0.5;
          c.fillStyle = theme.brand;
          const discX = isRtl ? x0 + w * 0.2 : x0 + w * 0.8;
          const discY = y0 + imgH * 0.26;
          const discR = Math.max(w, imgH) * 0.4;
          c.beginPath();
          c.arc(discX, discY, discR, 0, Math.PI * 2);
          c.fill();
          c.restore();
          c.save();
          c.globalAlpha = theme.dark ? 0.24 : 0.36;
          c.strokeStyle = theme.brandText;
          c.lineWidth = Math.max(1, w * 0.006);
          for (let ring = 1; ring <= 3; ring++) {
            c.beginPath();
            c.arc(discX, discY, w * 0.12 * ring, 0, Math.PI * 2);
            c.stroke();
          }
          c.restore();
        }

        c.restore();

        const padX = clamp(Math.round(w * 0.062), 16, 24);
        const innerW = w - padX * 2;

        // Pill badge over the photo at the inline-end corner.
        const badgeSize = clamp(Math.round(w * 0.037), 10.5, 14);
        const badgePadX = Math.round(badgeSize * 0.85);
        const badgeH = Math.round(badgeSize * 2.05);
        c.font = `700 ${badgeSize}px ${theme.fontBody}`;
        const badgeLabel = truncateText(c, entry.item.badge || '', Math.max(12, innerW - badgePadX * 2));
        const badgeW = Math.min(innerW, Math.round(c.measureText(badgeLabel).width + badgePadX * 2));
        const badgeX = isRtl ? x0 + padX : x0 + w - padX - badgeW;
        const badgeY = y0 + imgH - Math.round(padX * 0.8) - badgeH;
        drawRoundedRect(c, badgeX, badgeY, badgeW, badgeH, badgeH / 2);
        c.fillStyle = theme.brand;
        c.fill();
        c.fillStyle = theme.onBrand;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(badgeLabel, badgeX + badgeW / 2, badgeY + badgeH / 2);

        const padTop = clamp(Math.round(h * 0.052), 11, 18);
        const padBottom = clamp(Math.round(h * 0.05), 11, 17);
        const metaSize = clamp(Math.round(w * 0.0395), 11, 14.5);
        const metaRowH = Math.round(metaSize * 1.5);
        const metaY = y0 + h - padBottom - metaRowH / 2;
        const titleSize = clamp(Math.round(w * 0.057), 15, 22);
        const titleLineH = Math.round(titleSize * 1.4);
        const titleSpace = (y0 + h - padBottom - metaRowH) - (bodyY + padTop);
        const maxTitleLines = titleSpace >= titleLineH * 2 + 4 ? 2 : 1;

        // Title (up to two lines, ellipsis on overflow).
        c.font = `${headWeight} ${titleSize}px ${theme.fontHead}`;
        c.fillStyle = theme.ink;
        c.textAlign = isRtl ? 'right' : 'left';
        const titleX = isRtl ? x0 + w - padX : x0 + padX;
        const titleLines = wrapLines(c, entry.item.title || '', innerW, maxTitleLines);
        let titleY = bodyY + padTop + titleLineH / 2;
        titleLines.forEach((line) => {
          c.fillText(line, titleX, titleY);
          titleY += titleLineH;
        });

        // Meta row: stat at inline-start, CTA with a reading-direction arrow at inline-end.
        const ctaSize = Math.max(10.5, metaSize * 0.92);
        const ctaText = entry.item.cta || '';
        const arrowLen = Math.round(ctaSize * 0.78);
        const arrowGap = Math.round(ctaSize * 0.36);
        c.font = `600 ${ctaSize}px ${theme.fontBody}`;
        const ctaTextW = c.measureText(ctaText).width;
        const ctaW = arrowLen + arrowGap + ctaTextW;
        const maxStatW = Math.max(0, innerW - ctaW - metaSize * 0.9);
        if (maxStatW > 8 && entry.item.stat) {
          c.font = `700 ${metaSize}px ${theme.fontHead}`;
          c.fillStyle = theme.brandText;
          c.textAlign = isRtl ? 'right' : 'left';
          c.fillText(truncateText(c, entry.item.stat, maxStatW), isRtl ? x0 + w - padX : x0 + padX, metaY);
        }
        c.font = `600 ${ctaSize}px ${theme.fontBody}`;
        c.fillStyle = theme.muted;
        c.textAlign = isRtl ? 'right' : 'left';
        const arrowWidth = Math.max(1.1, metaSize * 0.105);
        if (isRtl) {
          c.fillText(ctaText, x0 + padX + ctaW, metaY);
          drawArrow(c, x0 + padX + arrowLen / 2, metaY, -1, arrowLen, arrowWidth, theme.muted);
        } else {
          c.fillText(ctaText, x0 + w - padX - ctaW, metaY);
          drawArrow(c, x0 + w - padX - arrowLen / 2, metaY, 1, arrowLen, arrowWidth, theme.muted);
        }

        c.restore();

        drawRoundedRect(c, x0, y0, w, h, radius);
        c.lineWidth = 1.25;
        c.strokeStyle = theme.line;
        c.stroke();
        c.restore();
      }

      const getLoopSpan = () => totalCards * metrics.stepX;
      const wrapX = (val, span) => (((val % span) + span) % span) - span * 0.5;
      for (let i = 0; i < totalCards; i++) {
        cards.push({ index: i, entryIndex: i % total, currentX: 0, hoverVal: 0, visible: false });
      }
      offset = getLoopSpan() * 0.5;
      function refreshPositions() {
        const span = getLoopSpan();
        cards.forEach((card, i) => {
          card.currentX = wrapX(spatial * i * metrics.stepX + offset, span);
        });
      }
      refreshPositions();

      function hitTestCard(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return -1;
        if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return -1;
        const mx = (clientX - rect.left) - rect.width * 0.5;
        const my = rect.height * 0.5 - (clientY - rect.top);
        const nx = mx / Math.max(1, width * 0.5);
        const ramp = smoothstep(0.14, 1.06, clamp(Math.abs(nx), 0, 1.35));
        const edgeCurve = Math.pow(ramp, 1.55);
        const stretchY = 1 + metrics.stretch * edgeCurve;
        const halfHAtX = metrics.cardH * 0.5 * stretchY;
        if (Math.abs(my) > halfHAtX) return -1;
        const ny = clamp(my / Math.max(1, metrics.cardH * 0.5), -1.25, 1.25);
        const flareX = Math.sign(nx) * metrics.curveX * (ny * ny) * edgeCurve;
        const halfW = metrics.cardW * 0.5;
        for (let i = 0; i < cards.length; i++) {
          const cx = cards[i].currentX + flareX;
          if (Math.abs(mx - cx) <= halfW) return i;
        }
        return -1;
      }

      function drawScene() {
        if (destroyed) return;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
        if (aUvLoc >= 0) {
          gl.enableVertexAttribArray(aUvLoc);
          gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 0, 0);
        }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(loc.uMap, 0);
        gl.uniform1f(loc.uPlaneW, metrics.planeW);
        gl.uniform1f(loc.uPlaneH, metrics.planeH);
        gl.uniform1f(loc.uViewportW, width);
        gl.uniform1f(loc.uViewportH, height);
        gl.uniform1f(loc.uCenterY, 0);
        gl.uniform1f(loc.uCardHalfH, metrics.cardH * 0.5);
        gl.uniform1f(loc.uStretch, metrics.stretch);
        gl.uniform1f(loc.uStretchBoost, 1);
        gl.uniform1f(loc.uCurveX, metrics.curveX);
        gl.uniform1f(loc.uChromatic, metrics.chromatic);
        gl.uniform1f(loc.uBlur, metrics.blur);
        gl.uniform1f(loc.uEdgeFade, 0.30);
        gl.uniform1f(loc.uOpacity, 1);

        const maxAbsX = width * 0.5 + metrics.planeW * 1.15;
        let hovered = -1;
        for (let i = 0; i < cards.length; i++) {
          const card = cards[i];
          card.visible = Math.abs(card.currentX) <= maxAbsX;
          if (card.visible && i === hoveredCardIdx && !isDragging) hovered = i;
        }
        const drawCard = (card) => {
          if (!card.visible) return;
          const entry = entries[card.entryIndex];
          gl.bindTexture(gl.TEXTURE_2D, entry.texture);
          gl.uniform1f(loc.uCardX, card.currentX);
          gl.uniform1f(loc.uHover, card.hoverVal);
          gl.drawElements(gl.TRIANGLES, SEG_X * SEG_Y * 6, gl.UNSIGNED_SHORT, 0);
        };
        for (let i = 0; i < cards.length; i++) {
          if (i === hovered) continue;
          drawCard(cards[i]);
        }
        if (hovered >= 0) drawCard(cards[hovered]);
      }

      function step(now) {
        const dt = clamp((now - lastTime) / 16.6667, 0.25, 2.5);
        lastTime = now;
        const tweenWasActive = !!tween;
        if (tween) {
          const p = clamp((now - tween.start) / tween.duration, 0, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          offset = tween.from + (tween.to - tween.from) * eased;
          if (p >= 1) {
            offset = tween.to;
            tween = null;
          }
        } else if (isDragging) {
          introActive = false;
        } else {
          let introVel = 0;
          if (introActive) {
            if (introStartTime === null) introStartTime = now;
            const elapsed = now - introStartTime;
            if (elapsed >= INTRO_DURATION) {
              introActive = false;
            } else {
              const p = clamp(elapsed / INTRO_DURATION, 0, 1);
              introVel = INTRO_BOOST * Math.pow(1 - p, 3);
            }
          }
          const baseMove = isPaused && !introActive ? 0 : AUTO_SPEED;
          offset += (-spatial) * (baseMove + introVel) * dt + manualVelocity * dt;
          manualVelocity *= Math.pow(0.91, dt);
          if (Math.abs(manualVelocity) < 0.02) manualVelocity = 0;
        }

        const span = getLoopSpan();
        let closestIdx = -1;
        let closestDist = Infinity;
        for (let i = 0; i < cards.length; i++) {
          const card = cards[i];
          const x = wrapX(spatial * i * metrics.stepX + offset, span);
          card.currentX = x;
          const targetHover = (i === hoveredCardIdx && !isDragging) ? 1 : 0;
          card.hoverVal += (targetHover - card.hoverVal) * Math.min(1, 0.16 * dt);
          const absX = Math.abs(x);
          if (absX < closestDist) {
            closestDist = absX;
            closestIdx = card.entryIndex;
          }
        }
        if (!tweenWasActive && closestIdx !== -1 && closestIdx !== lastCenterIdx) {
          lastCenterIdx = closestIdx;
          applyUI(closestIdx, false);
        }
        drawScene();
      }

      function navigate(dir) {
        introActive = false;
        const base = lastCenterIdx >= 0 ? lastCenterIdx : 0;
        const target = ((base + dir) % total + total) % total;
        const span = getLoopSpan();
        let bestCopy = -1;
        let bestDist = Infinity;
        let bestX = 0;
        for (let i = 0; i < cards.length; i++) {
          if (cards[i].entryIndex !== target) continue;
          const x = wrapX(spatial * i * metrics.stepX + offset, span);
          if (Math.abs(x) < bestDist) {
            bestDist = Math.abs(x);
            bestCopy = i;
            bestX = x;
          }
        }
        if (bestCopy === -1) return;
        lastCenterIdx = target;
        applyUI(target, true);
        manualVelocity = 0;
        tween = null;
        if (reduceMotion) {
          offset -= bestX;
          refreshPositions();
          drawScene();
          return;
        }
        tween = { from: offset, to: offset - bestX, start: performance.now(), duration: 460 };
        schedule();
      }

      function loadImages() {
        if (destroyed) return;
        entries.forEach((entry) => {
          if (entry.imageRequested || !entry.item.image) return;
          entry.imageRequested = true;
          const img = new Image();
          img.decoding = 'async';
          img.onload = () => {
            if (destroyed) return;
            entry.image = img;
            entry.imageReady = true;
            scheduleRepaint(entry);
          };
          img.onerror = () => { entry.image = null; };
          entry.image = img;
          img.src = entry.item.image;
        });
      }

      function resizeBuffers() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const bw = Math.max(1, Math.round(width * dpr));
        const bh = Math.max(1, Math.round(height * dpr));
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
        }
      }

      function applyResize() {
        if (destroyed) return;
        let centerCopy = -1;
        let centerDist = Infinity;
        const oldSpan = getLoopSpan();
        if (cards.length && oldSpan > 0) {
          cards.forEach((card, i) => {
            const x = wrapX(spatial * i * metrics.stepX + offset, oldSpan);
            if (Math.abs(x) < centerDist) {
              centerDist = Math.abs(x);
              centerCopy = i;
            }
          });
        }
        tween = null;
        computeMetrics();
        const newSpan = getLoopSpan();
        if (centerCopy >= 0) {
          offset = newSpan * 0.5 - spatial * centerCopy * metrics.stepX;
        } else {
          offset = newSpan * 0.5;
        }
        resizeBuffers();
        refreshPositions();
        repaintAll();
        drawScene();
      }
      resizeBuffers();

      function queueResize() {
        if (destroyed || resizeRaf) return;
        resizeRaf = requestAnimationFrame(() => {
          resizeRaf = 0;
          if (destroyed) return;
          const nw = Math.max(1, stage.clientWidth || window.innerWidth || 1);
          const nh = Math.max(1, stage.clientHeight || Math.round((window.innerWidth || 1) * 0.38) || 1);
          const nr = Math.min(window.devicePixelRatio || 1, 2);
          if (nw === width && nh === height && nr === dpr) return;
          applyResize();
        });
      }

      const focusStage = () => {
        try { stage.focus({ preventScroll: true }); } catch { stage.focus(); }
      };
      const onCanvasPointerDown = (e) => {
        if (destroyed) return;
        if (activePointerId !== null) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        introActive = false;
        activePointerId = e.pointerId;
        startX = e.clientX;
        lastX = e.clientX;
        startY = e.clientY;
        dragDist = 0;
        lastVx = 0;
        manualVelocity = 0;
        tween = null;
        if (e.pointerType === 'mouse') {
          isDragging = true;
          canvas.classList.add('is-dragging');
        }
        focusStage();
      };
      const onWindowPointerMove = (e) => {
        if (destroyed) return;
        if (activePointerId !== null && e.pointerId === activePointerId) {
          const dx = e.clientX - lastX;
          const totalDx = e.clientX - startX;
          const totalDy = e.clientY - startY;
          if (!isDragging) {
            if (Math.abs(totalDx) > 8 && Math.abs(totalDx) > Math.abs(totalDy)) {
              isDragging = true;
              tween = null;
              canvas.classList.add('is-dragging');
            } else if (Math.abs(totalDy) > 12 && Math.abs(totalDy) > Math.abs(totalDx)) {
              activePointerId = null;
              return;
            } else {
              return;
            }
          }
          lastX = e.clientX;
          dragDist += Math.abs(dx);
          lastVx = dx;
          offset += dx;
          return;
        }
        if (e.pointerType === 'mouse') {
          const hit = hitTestCard(e.clientX, e.clientY);
          hoveredCardIdx = hit;
          isPaused = hit !== -1;
          canvas.classList.toggle('is-hovering', hit !== -1);
        }
      };
      const endPointer = (e, cancelled) => {
        if (activePointerId === null || e.pointerId !== activePointerId) return;
        const wasClick = !cancelled && e.type === 'pointerup' && dragDist <= 6;
        activePointerId = null;
        if (isDragging) {
          isDragging = false;
          canvas.classList.remove('is-dragging');
        }
        if (cancelled) {
          lastVx = 0;
          return;
        }
        if (!wasClick) {
          suppressClickUntil = Date.now() + 200;
          manualVelocity = clamp(lastVx * 1.1, -45, 45);
        } else if (Date.now() >= suppressClickUntil) {
          const hit = hitTestCard(e.clientX, e.clientY);
          if (hit !== -1) {
            const idx = cards[hit].entryIndex;
            focusStage();
            applyUI(idx, false);
            openIndex(idx);
          }
        }
      };
      const onPointerUp = (e) => endPointer(e, false);
      const onPointerCancel = (e) => endPointer(e, true);
      const onCanvasPointerLeave = () => {
        hoveredCardIdx = -1;
        isPaused = false;
        canvas.classList.remove('is-hovering');
      };
      const onDragStart = (e) => e.preventDefault();
      const addVelocity = (delta) => {
        manualVelocity += delta * 0.15;
        manualVelocity = clamp(manualVelocity, -52, 52);
      };
      const onWheel = (e) => {
        if (destroyed) return;
        if (e.ctrlKey) return;
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault();
        introActive = false;
        tween = null;
        addVelocity(-spatial * e.deltaX * 1.25);
      };

      function frame(now) {
        rafId = 0;
        if (destroyed || !inView || !pageVisible) {
          running = false;
          return;
        }
        step(now);
        if (!destroyed && inView && pageVisible) {
          rafId = requestAnimationFrame(frame);
        } else {
          running = false;
        }
      }
      function schedule() {
        if (destroyed || !inView || !pageVisible) {
          running = false;
          return;
        }
        if (rafId) return;
        if (!running) {
          lastTime = performance.now();
          running = true;
        }
        rafId = requestAnimationFrame(frame);
      }
      function setInView(next) {
        inView = !!next;
        if (inView) schedule();
      }
      const onVisibilityChange = () => {
        pageVisible = !document.hidden;
        if (pageVisible) {
          if (rafId) cancelAnimationFrame(rafId);
          rafId = 0;
          running = false;
          lastTime = performance.now();
          schedule();
        }
      };

      themeObserver = new MutationObserver(() => {
        if (destroyed || themeRaf) return;
        themeRaf = requestAnimationFrame(() => {
          themeRaf = 0;
          if (destroyed) return;
          repaintAll();
        });
      });
      themeObserver.observe(doc, { attributes: true, attributeFilter: ['data-theme', 'lang', 'dir'] });
      const onFontsDone = () => {
        if (destroyed || themeRaf) return;
        themeRaf = requestAnimationFrame(() => {
          themeRaf = 0;
          if (destroyed) return;
          repaintAll();
        });
      };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(onFontsDone, () => {});
      }
      if (document.fonts && document.fonts.addEventListener) {
        document.fonts.addEventListener('loadingdone', onFontsDone);
      }

      if ('ResizeObserver' in window) {
        resizeObserver = new ResizeObserver(queueResize);
        resizeObserver.observe(stage);
      }
      window.addEventListener('resize', queueResize, { passive: true });
      window.addEventListener('orientationchange', queueResize, { passive: true });
      canvas.addEventListener('pointerdown', onCanvasPointerDown);
      canvas.addEventListener('pointerleave', onCanvasPointerLeave, { passive: true });
      canvas.addEventListener('dragstart', onDragStart);
      window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerUp, { passive: true });
      window.addEventListener('pointercancel', onPointerCancel, { passive: true });
      stage.addEventListener('wheel', onWheel, { passive: false });
      document.addEventListener('visibilitychange', onVisibilityChange);

      function dispose() {
        if (destroyed) return;
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        running = false;
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeRaf = 0;
        if (repaintRaf) cancelAnimationFrame(repaintRaf);
        repaintRaf = 0;
        if (themeRaf) cancelAnimationFrame(themeRaf);
        themeRaf = 0;
        dirtyEntries.clear();
        canvas.classList.remove('is-dragging', 'is-hovering');
        canvas.removeEventListener('pointerdown', onCanvasPointerDown);
        canvas.removeEventListener('pointerleave', onCanvasPointerLeave);
        canvas.removeEventListener('dragstart', onDragStart);
        window.removeEventListener('pointermove', onWindowPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerCancel);
        window.removeEventListener('resize', queueResize);
        window.removeEventListener('orientationchange', queueResize);
        stage.removeEventListener('wheel', onWheel);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        if (resizeObserver) resizeObserver.disconnect();
        if (themeObserver) themeObserver.disconnect();
        if (document.fonts && document.fonts.removeEventListener) {
          document.fonts.removeEventListener('loadingdone', onFontsDone);
        }
        entries.forEach((entry) => {
          if (entry.texture) {
            try { gl.deleteTexture(entry.texture); } catch { /* ignore */ }
            entry.texture = null;
          }
        });
        try {
          gl.deleteBuffer(uvBuffer);
          gl.deleteBuffer(indexBuffer);
          gl.deleteProgram(program);
        } catch { /* context may already be lost */ }
      }

      return {
        setInView,
        loadImages,
        navigate,
        dispose,
      };
    }

    let created = null;
    try {
      created = createWebglCarousel();
    } catch (err) {
      console.warn('Program showcase WebGL unavailable, using the DOM list:', err);
      created = null;
    }
    if (created) {
      renderer = created;
      mode = 'webgl';
      root.classList.add('is-webgl');
      stage.setAttribute('tabindex', '0');

      const teardownWebgl = () => {
        if (showcaseIO) {
          showcaseIO.disconnect();
          showcaseIO = null;
        }
        if (renderer) {
          try { renderer.dispose(); } catch { /* ignore */ }
          renderer = null;
        }
        mode = 'fallback';
        root.classList.remove('is-webgl');
        stage.removeAttribute('tabindex');
      };
      const onContextLost = (e) => {
        if (e) e.preventDefault();
        if (mode !== 'webgl') return;
        teardownWebgl();
        applyUI(uiIndex, false);
        requestAnimationFrame(() => {
          if (mode === 'fallback') centerFallback(uiIndex, false);
        });
      };
      canvas.addEventListener('webglcontextlost', onContextLost, false);

      if ('IntersectionObserver' in window) {
        showcaseIO = new IntersectionObserver((entries) => {
          const hit = entries.some((entry) => entry.isIntersecting);
          if (hit && renderer) renderer.loadImages();
          if (renderer) renderer.setInView(hit);
        }, { rootMargin: '300px 0px' });
        showcaseIO.observe(stage);
      } else {
        renderer.loadImages();
        renderer.setInView(true);
      }
    }
  }

  $$('[data-program-showcase]').forEach((root) => {
    try {
      initProgramShowcase(root);
    } catch (err) {
      console.warn('Program showcase unavailable, keeping the DOM list:', err);
    }
  });

})();