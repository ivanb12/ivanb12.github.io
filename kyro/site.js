const releases = window.KYRO_RELEASES?.releases ?? [];
const [latest, ...older] = releases;
const language = document.documentElement.lang;
const dateFormatter = new Intl.DateTimeFormat(language, {
  dateStyle: 'medium',
  timeZone: 'Europe/Madrid',
});

async function loadDownloadCount() {
  const counter = document.querySelector('[data-download-count]');
  if (!counter) return;

  const repository = 'ivanb12/ivanb12.github.io';
  const installers = new Map();
  for (let page = 1; ; page++) {
    const response = await fetch(`https://api.github.com/repos/${repository}/releases?per_page=100&page=${page}`);
    if (!response.ok) return;
    const published = await response.json();
    for (const release of published) {
      if (release.draft || release.prerelease) continue;
      for (const asset of release.assets) {
        if (!/^Kyro_\d+\.\d+\.\d+_x64-setup\.exe$/.test(asset.name) ||
            !Number.isSafeInteger(asset.download_count) || asset.download_count < 0) continue;
        const url = `https://github.com/${repository}/releases/download/${encodeURIComponent(release.tag_name)}/${asset.name}`;
        if (url !== asset.browser_download_url) continue;
        installers.set(asset.id, { count: asset.download_count, name: asset.name, url });
      }
    }
    if (!response.headers.get('Link')?.includes('rel="next"')) break;
  }

  if (!installers.size) return;
  const counts = [...installers.values()];
  const total = counts.reduce((sum, { count }) => sum + count, 0);
  counter.textContent = `${counter.dataset.label} · ${new Intl.NumberFormat(language).format(total)}`;
  const current = counts.find(({ name }) => name === `Kyro_${latest?.version}_x64-setup.exe`);
  if (current) {
    for (const link of document.querySelectorAll('a[data-download]')) {
      link.href = current.url;
      link.removeAttribute('download');
    }
  }
}

void loadDownloadCount().catch(() => {});
const writeNotes = (list, notes) => {
  list.replaceChildren(
    ...notes.map((note) => {
      const item = document.createElement('li');
      item.textContent = note;
      return item;
    }),
  );
};

if (latest) {
  const time = document.querySelector('#release-date');
  time.dateTime = latest.pub_date;
  time.textContent = dateFormatter.format(new Date(latest.pub_date));
  writeNotes(document.querySelector('#release-notes'), (latest.translations?.[language] ?? latest).notes);
}

const earlier = document.querySelector('#older-releases');
for (const release of older) {
  const row = document.createElement('li');
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  const notes = document.createElement('ul');
  const link = document.createElement('a');
  const copy = release.translations?.[language] ?? release;
  if (!release.translations?.[language]) {
    summary.lang = 'es';
    notes.lang = 'es';
  }
  summary.textContent = `${release.version} · ${copy.title}`;
  writeNotes(notes, copy.notes);
  link.href = release.url;
  link.className = 'text-link';
  link.textContent = (language === 'en' ? 'Download ' : 'Descargar ') + release.version;
  details.append(summary, notes, link);
  row.append(details);
  earlier.append(row);
}

const tabs = Array.from(document.querySelectorAll('.tour-tabs [role="tab"]'));
function activateTab(active) {
  for (const tab of tabs) {
    const selected = tab === active;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  }
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (event) => {
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    activateTab(tabs[next]);
    tabs[next].focus();
  });
});
const filterGroup = document.querySelector('.model-filters');
const filters = Array.from(filterGroup.querySelectorAll('[data-filter]'));
const models = Array.from(document.querySelectorAll('[data-model]'));
filterGroup.hidden = false;
for (const button of filters) {
  button.addEventListener('click', () => {
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter === button));
    const category = button.dataset.filter;
    for (const model of models) {
      model.hidden = category !== 'all' && !model.dataset.model.split(' ').includes(category);
    }
  });
}

const menu = document.querySelector('.mobile-nav');
const navigation = document.querySelector('#navigation');
const header = document.querySelector('.site-header');
const mobileHeader = matchMedia('(max-width: 860px)');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.toggleAttribute('data-open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
header.addEventListener('click', (event) => {
  const link = event.target.closest('.nav-links a, .nav-download');
  if (!link) return;
  const wasOpen = navigation.hasAttribute('data-open');
  setMenu(false);
  if (wasOpen) {
    const destination = document.getElementById(link.hash.slice(1));
    destination?.setAttribute('tabindex', '-1');
    destination?.focus({ preventScroll: true });
  }
});
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navigation.hasAttribute('data-open')) {
    event.preventDefault();
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('pointerdown', (event) => {
  if (!header.contains(event.target) && navigation.hasAttribute('data-open')) setMenu(false);
});
document.addEventListener('focusin', (event) => {
  if (!header.contains(event.target) && navigation.hasAttribute('data-open')) setMenu(false);
});
mobileHeader.addEventListener('change', () => setMenu(false));
function markSection() {
  for (const link of navigation.querySelectorAll('a[href^="#"]')) {
    if (location.hash === link.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', markSection);
markSection();

function openGuide(hash) {
  if (!hash.startsWith('#guia-')) return;
  const guide = document.getElementById(hash.slice(1));
  if (guide instanceof HTMLDetailsElement) guide.open = true;
}
addEventListener('hashchange', () => openGuide(location.hash));
openGuide(location.hash);
