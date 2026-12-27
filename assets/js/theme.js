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
    return 'light';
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

  // Apply immediately to avoid flash of wrong theme
  const initialTheme = readStoredTheme();
  applyTheme(initialTheme, false);

  document.addEventListener('DOMContentLoaded', () => {
    const lightBtn = document.getElementById('light-theme');
    const darkBtn = document.getElementById('dark-theme');

    updateButtons(readStoredTheme());

    if (lightBtn) {
      lightBtn.addEventListener('click', () => applyTheme('light', true));
    }
    if (darkBtn) {
      darkBtn.addEventListener('click', () => applyTheme('dark', true));
    }
  });
})();
