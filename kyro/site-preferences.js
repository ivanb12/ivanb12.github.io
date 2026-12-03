(() => {
  const root = document.documentElement;
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const write = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Preferences are optional when storage is blocked.
    }
  };
  const key = 'kyro-site-theme';
  const saved = read(key);
  let theme = saved === 'light' || saved === 'dark' ? saved : 'system';
  function applyTheme() {
    const mode = theme === 'system' ? (scheme.matches ? 'dark' : 'light') : theme;
    root.dataset.colorScheme = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      mode === 'dark' ? '#171819' : '#f6f5f8',
    );
  }
  applyTheme();
  scheme.addEventListener('change', applyTheme);

  if (!root.hasAttribute('data-legal-page') && root.lang === 'es' && read('kyro-site-language') === 'en') {
    location.replace('en.html' + location.hash);
    return;
  }
  addEventListener('DOMContentLoaded', () => {
    const select = document.querySelector('.theme-select');
    select.value = theme;
    select.addEventListener('change', () => {
      theme = select.value;
      write(key, theme);
      applyTheme();
    });
    const language = document.querySelector('.language-link');
    language.addEventListener('click', () => {
      write('kyro-site-language', language.dataset.language);
      language.hash = location.hash;
    });
  });
})();
