// Shared site behavior: theme toggle with View Transitions, scroll-reveal,
// accurate scrollspy, Popover mobile nav, clipboard helper, spotlight, and party mode.
const root = document.documentElement;
root.classList.add('js');

const toggle = document.getElementById('theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const schemeQuery = window.matchMedia('(prefers-color-scheme: light)');
const hoverQuery = window.matchMedia('(hover: hover)');
let reduceMotion = motionQuery.matches;

const THEME_COLORS = { dark: '#0b0d12', light: '#f7f8fb' };

function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeStorage(key, val) {
  try { localStorage.setItem(key, val); } catch { /* ignore storage restrictions */ }
}

function syncThemeUI(theme) {
  const isLight = theme === 'light';
  if (themeMeta) themeMeta.setAttribute('content', isLight ? THEME_COLORS.light : THEME_COLORS.dark);
  if (toggle) {
    toggle.setAttribute('aria-pressed', String(isLight));
    const label = isLight ? 'Switch to dark theme' : 'Switch to light theme';
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('title', label);
  }
}

function applyTheme(next, persist = false) {
  const theme = next === 'light' ? 'light' : 'dark';
  root.dataset.theme = theme;
  if (persist) writeStorage('theme', theme);
  syncThemeUI(theme);
}

const savedTheme = readStorage('theme');
applyTheme(savedTheme || (schemeQuery.matches ? 'light' : 'dark'), false);

schemeQuery.addEventListener('change', (e) => {
  if (!readStorage('theme')) applyTheme(e.matches ? 'light' : 'dark', false);
});

function setTheme(next, originEl = null) {
  const theme = next === 'light' ? 'light' : 'dark';
  if (document.startViewTransition && !reduceMotion) {
    if (originEl) {
      const r = originEl.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const maxR = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      root.style.setProperty('--vt-x', `${x}px`);
      root.style.setProperty('--vt-y', `${y}px`);
      root.style.setProperty('--vt-r', `${Math.ceil(maxR)}px`);
    } else {
      root.style.setProperty('--vt-x', '50%');
      root.style.setProperty('--vt-y', '0%');
      root.style.setProperty('--vt-r', '150vmax');
    }
    root.classList.add('theme-transition');
    const vt = document.startViewTransition(() => applyTheme(theme, true));
    vt.finished.finally(() => root.classList.remove('theme-transition'));
  } else {
    applyTheme(theme, true);
  }
}

toggle?.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'light' ? 'dark' : 'light', toggle);
});

// Scroll-reveal animations via IntersectionObserver.
const revealables = document.querySelectorAll('.reveal');
function revealAll() {
  revealables.forEach((el) => el.classList.add('visible'));
}

if (reduceMotion || !('IntersectionObserver' in window)) {
  revealAll();
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -32px 0px' }
  );
  revealables.forEach((el) => observer.observe(el));
}

motionQuery.addEventListener('change', (e) => {
  reduceMotion = e.matches;
  if (reduceMotion) revealAll();
});

// Accurate section scrollspy for home page navigation.
const spyLinks = [...document.querySelectorAll('.nav-links a[href^="#"], #mobile-nav a[href^="#"]')];
if (spyLinks.length) {
  const sectionIds = [...new Set(spyLinks.map((a) => a.getAttribute('href').slice(1)).filter(Boolean))];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  const header = document.querySelector('.site-header');
  let activeId = null;
  let spyTicking = false;

  const setActive = (id) => {
    if (id === activeId) return;
    activeId = id;
    spyLinks.forEach((a) => {
      if (id && a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };

  const updateSpy = () => {
    spyTicking = false;
    if (!sections.length) return;
    if (window.scrollY < 140) {
      setActive(null);
      return;
    }
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    if (atBottom) {
      setActive(sections[sections.length - 1].id);
      return;
    }
    const offset = (header?.offsetHeight || 64) + 96;
    let current = null;
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= offset) current = sec.id;
    }
    setActive(current);
  };

  const onScroll = () => {
    if (!spyTicking) {
      spyTicking = true;
      requestAnimationFrame(updateSpy);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('hashchange', onScroll);
  updateSpy();
}

// Native Popover mobile navigation sync + auto-close on link tap.
const mobileNav = document.getElementById('mobile-nav');
const menuBtn = document.querySelector('[popovertarget="mobile-nav"]');
if (mobileNav) {
  mobileNav.addEventListener('toggle', (e) => {
    menuBtn?.setAttribute('aria-expanded', String(e.newState === 'open'));
  });
  mobileNav.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      try { mobileNav.hidePopover?.(); } catch { /* ignore */ }
    }
  });
}

// Keep the footer year current.
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Cursor spotlight on cards (pointer devices with hover only).
if (hoverQuery.matches) {
  document.querySelectorAll('.card, .post-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  });
}

// Toasts.
let toastEl;
let toastTimer;
function toast(message) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.append(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

// Copy email helper (Clipboard API with fallback).
const copyEmailBtn = document.getElementById('copy-email');
if (copyEmailBtn) {
  let copyTimer;
  copyEmailBtn.addEventListener('click', async () => {
    const email = copyEmailBtn.dataset.copy || 'mjchaker19@gmail.com';
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      document.body.append(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
    }
    if (ok) {
      copyEmailBtn.classList.add('copied');
      const labelEl = copyEmailBtn.querySelector('.copy-label');
      if (labelEl) labelEl.textContent = 'Copied!';
      toast(`Copied ${email} to clipboard.`);
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyEmailBtn.classList.remove('copied');
        if (labelEl) labelEl.textContent = 'Copy email';
      }, 2000);
    } else {
      toast(`Email: ${email}`);
    }
  });
}

// Party mode: the Konami code, or (party!) in the REPL.
function toggleParty() {
  const on = root.classList.toggle('party');
  toast(on ? '↑↑↓↓←→←→BA — party mode on.' : 'Party mode off. Back to work.');
  return on;
}

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
let konamiPos = 0;
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const target = e.target;
  if (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.closest('input, textarea, select, [contenteditable]'))
  ) {
    return;
  }
  const key = e.key.toLowerCase();
  if (key === KONAMI[konamiPos]) konamiPos++;
  else if (key === KONAMI[0]) konamiPos = konamiPos === 2 ? 2 : 1; // "↑↑↑↓…" still counts
  else konamiPos = 0;
  if (konamiPos === KONAMI.length) {
    konamiPos = 0;
    toggleParty();
  }
});

window.mj = { setTheme, toggleParty, toast };
