const group = document.querySelector('[role="group"]');
const items = [...document.querySelectorAll('article')];
function filter(category) {
  for (const button of group.children) {
    button.setAttribute('aria-pressed', button.dataset.filter === category);
  }
  for (const item of items) item.hidden = category !== 'all' && item.dataset.cat !== category;
  document.querySelector('[role="status"]').textContent =
    '显示 ' + items.filter(item => !item.hidden).length + ' 个项目';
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
