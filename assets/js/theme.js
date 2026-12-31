// Copyright (C) turkbitig.com. All Rights Reserved.

(() => {
  const STORAGE_KEY = 'themePreference';
  const VALID_THEMES = { light: true, dark: true };

  function readStoredTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && VALID_THEMES[saved]) return saved;
    } catch (_) {
      // ignore storage errors
    }
    return null;
  }

  function getSystemTheme() {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch (_) {
      // ignore matchMedia errors
    }
    return 'light';
  }

  function getEffectiveTheme() {
    return readStoredTheme() || getSystemTheme();
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (_) {
      // ignore storage errors
    }
  }

  function updateButtons(theme) {
    const lightBtn = document.getElementById('light-theme');
    const darkBtn = document.getElementById('dark-theme');
    if (lightBtn) {
      const isLight = theme === 'light';
      lightBtn.classList.toggle('active', isLight);
      lightBtn.setAttribute('aria-pressed', String(isLight));
    }
    if (darkBtn) {
      const isDark = theme === 'dark';
      darkBtn.classList.toggle('active', isDark);
      darkBtn.setAttribute('aria-pressed', String(isDark));
    }

    const headerToggle = document.getElementById('theme-toggle-btn');
    if (headerToggle) {
      const isDark = theme === 'dark';
      headerToggle.textContent = isDark ? '☀' : '☾';
      headerToggle.setAttribute('aria-label', isDark ? 'Ak temaya geç' : 'Kara temaya geç');
      headerToggle.setAttribute('title', isDark ? 'Ak tema' : 'Kara tema');
      headerToggle.setAttribute('aria-pressed', String(isDark));
    }
  }

  function applyTheme(theme, persist) {
    const normalized = VALID_THEMES[theme] ? theme : 'light';
    if (normalized === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    if (persist) {
      saveTheme(normalized);
    }
    updateButtons(normalized);
  }

  function injectSiteControls() {
    const menuLink = document.querySelector('.sitenav .menulink');
    if (menuLink && !menuLink.getAttribute('aria-label')) {
      menuLink.setAttribute('aria-label', 'İçerik menüsü');
      if (!menuLink.getAttribute('title')) {
        menuLink.setAttribute('title', 'İçerik menüsü');
      }
    }

    const footer = document.querySelector('.footer');
    if (footer && !document.getElementById('theme-toggle-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'theme-toggle-btn';
      btn.className = 'theme-toggle';
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark', true);
      });
      footer.appendChild(btn);
    }
  }

  // Apply immediately to avoid flash of wrong theme
  applyTheme(getEffectiveTheme(), false);

  try {
    const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', (e) => {
        if (!readStoredTheme()) {
          applyTheme(e.matches ? 'dark' : 'light', false);
        }
      });
    }
  } catch (_) {
    // ignore
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectSiteControls();

    const lightBtn = document.getElementById('light-theme');
    const darkBtn = document.getElementById('dark-theme');

    updateButtons(getEffectiveTheme());

    if (lightBtn) {
      lightBtn.addEventListener('click', () => applyTheme('light', true));
    }
    if (darkBtn) {
      darkBtn.addEventListener('click', () => applyTheme('dark', true));
    }
  });
})();
