const group = document.querySelector('[role="group"]');
const items = [...document.querySelectorAll('article')];
function filter(category) {
  for (const button of group.children) {
    button.setAttribute('aria-pressed', button.dataset.filter === category);
  }
  for (const item of items) item.hidden = category !== 'all' && item.dataset.cat !== category;
  const count = items.filter(item => !item.hidden).length;
  document.querySelector('[role="status"]').textContent = root.lang === 'en' ?
    'Showing ' + count + (count === 1 ? ' project' : ' projects') :
    '显示 ' + count + ' 个项目';
}
group.hidden = false;
group.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) filter(button.dataset.filter);
});
window.addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.hidden && items.includes(target)) {
    filter('all');
    target.scrollIntoView();
  }
});
const language = document.getElementById('language');
const theme = document.getElementById('theme');
const translations = [...document.querySelectorAll('[data-en]')].map(node => ({
  node, original: [...node.childNodes], english: document.createTextNode(node.dataset.en)
}));
const chineseTitle = document.title;
const description = document.querySelector('meta[name="description"]');
const chineseDescription = description.content;

function updateTheme() {
  const dark = root.dataset.theme === 'dark';
  const label = root.lang === 'en'
    ? (dark ? 'Switch to light mode' : 'Switch to dark mode')
    : (dark ? '切换到浅色模式' : '切换到深色模式');
  theme.title = label;
  theme.setAttribute('aria-label', label);
}

function updateLanguage() {
  const en = root.lang === 'en';
  for (const {node, original, english} of translations) {
    node.replaceChildren(...(en ? [english] : original));
  }
  document.title = en ? 'xiawei0277 · Computer Vision & Open Source' : chineseTitle;
  description.content = en ? 'Video super-resolution, 3D vision, multimodal generation and inference on a single GPU.' : chineseDescription;
  document.querySelector('.identity img').alt = en ? 'Portrait of xiawei0277' : 'xiawei0277 的头像';
  language.textContent = en ? '中文' : 'English';
  language.lang = en ? 'zh-CN' : 'en';
  group.setAttribute('aria-label', en ? 'Filter projects' : '按方向筛选');
  filter(group.querySelector('[aria-pressed=true]').dataset.filter);
  updateTheme();
}

language.addEventListener('click', () => {
  root.lang = root.lang === 'en' ? 'zh-CN' : 'en';
  preference('language', root.lang);
  updateLanguage();
  const url = new URL(location.href);
  url.searchParams.set('lang', root.lang === 'en' ? 'en' : 'zh');
  if (url.protocol.startsWith('http')) history.replaceState(null, '', url);
});
theme.addEventListener('click', () => {
  chosenTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = chosenTheme;
  preference('theme', chosenTheme);
  updateTheme();
});
systemDark.addEventListener('change', () => {
  if (chosenTheme) return;
  root.dataset.theme = systemDark.matches ? 'dark' : 'light';
  updateTheme();
});
updateLanguage();
document.querySelector('.preferences').hidden = false;
