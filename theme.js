(() => {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const key = 'automated-auditing-theme';
  let preference = null;
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch (_) { /* Theme controls still work if storage is unavailable. */ }

  function apply() {
    const theme = preference || (system.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    document.querySelectorAll('[data-toggle-theme]').forEach(button => {
      const chinese = root.lang === 'zh-Hans';
      button.textContent = chinese ? (theme === 'dark' ? '浅色模式' : '深色模式') : (theme === 'dark' ? 'Light mode' : 'Dark mode');
      button.setAttribute('aria-label', chinese ? `切换至${theme === 'dark' ? '浅色' : '深色'}模式` : `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    });
  }
  apply(); // Before CSS is painted, avoiding a flash of the other theme.
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.querySelector('.theme-switch');
    control.hidden = false;
    control.addEventListener('click', event => {
      const button = event.target.closest('[data-toggle-theme]');
      if (!button) return;
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, preference); } catch (_) {}
      apply();
    });
    apply();
  });
  system.addEventListener('change', () => { if (!preference) apply(); });
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    preference = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
    apply();
  });
})();
