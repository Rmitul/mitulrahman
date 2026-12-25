/**
 * mitul.net — Unified Dark / Light Theme Controller
 * Persists user preference in localStorage ('mitul-theme'). Default: 'dark'.
 */
(function () {
  const STORAGE_KEY = 'mitul-theme';

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {}
    return 'dark';
  }

  function applyTheme(theme) {
    const valid = theme === 'light' ? 'light' : 'dark';
    const root = document.documentElement;
    root.setAttribute('data-theme', valid);
    root.classList.toggle('dark', valid === 'dark');
    root.classList.toggle('light', valid === 'light');
    updateToggleButtons(valid);
    try {
      window.dispatchEvent(new CustomEvent('mitul-theme-change', { detail: { theme: valid } }));
    } catch (_) {}
    return valid;
  }

  function updateToggleButtons(theme) {
    const buttons = document.querySelectorAll('[data-theme-toggle]');
    const isLight = theme === 'light';
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('title', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');
      btn.setAttribute('aria-label', isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode');

      const label = btn.querySelector('[data-theme-label]');
      if (label) label.textContent = isLight ? 'Dark' : 'Light';

      const icon = btn.querySelector('[data-theme-icon]');
      if (icon) {
        if (icon.tagName === 'I') {
          icon.className = isLight ? 'fa-solid fa-moon text-xs' : 'fa-solid fa-sun text-xs';
        } else {
          icon.innerHTML = isLight
            ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
            : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
        }
      }
    });
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (_) {}
    applyTheme(next);
  }

  // Apply immediately (prevents flash of wrong theme when loaded in <head>)
  applyTheme(getSavedTheme());

  // Wire buttons on DOM ready
  function bindButtons() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    updateToggleButtons(current);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      if (btn.dataset.themeBound === '1') return;
      btn.dataset.themeBound = '1';
      btn.addEventListener('click', toggleTheme);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindButtons);
  } else {
    bindButtons();
  }

  window.MitulTheme = {
    get: () => document.documentElement.getAttribute('data-theme') || 'dark',
    set: (theme) => {
      try { localStorage.setItem(STORAGE_KEY, theme); } catch (_) {}
      return applyTheme(theme);
    },
    toggle: toggleTheme,
    bind: bindButtons,
  };
})();
