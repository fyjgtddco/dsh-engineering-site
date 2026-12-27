const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

function highlightSection() {
  const current = sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .4).pop();
  links.forEach((link, index) => {
    if (sections[index] === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, {passive: true});
window.addEventListener('resize', highlightSection);
highlightSection();

function setupGroup(selector, onSelect) {
  const buttons = document.querySelectorAll(selector + ' button');
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      onSelect(button, index);
    });
  });
}

setupGroup('.switch', button => {
  const model = document.querySelector('.model');
  model.classList.toggle('assembled', button.dataset.view === 'assembled');
  model.setAttribute('aria-label', '齿轮传动组件' + button.textContent);
});

setupGroup('#analysis .options', (_, index) => {
  document.querySelectorAll('#analysis .sheet article').forEach((article, i) => {
    article.hidden = i !== index;
  });
});

const statusText = document.querySelector('.status');
const email = document.querySelector('[href^="mailto:"]');
let resetStatus;
document.querySelector('.copy').addEventListener('click', async () => {
  clearTimeout(resetStatus);
  try {
    await navigator.clipboard.writeText(email.textContent);
    statusText.textContent = '邮箱地址已复制';
  } catch {
    window.getSelection().selectAllChildren(email);
    statusText.textContent = '已选中邮箱地址，请手动复制';
  }
  resetStatus = setTimeout(() => { statusText.textContent = ''; }, 3000);
});

setupGroup('#modeling .options', (_, index) => {
  document.querySelectorAll('#modeling .answers p').forEach((p, i) => p.hidden = i !== index);
  document.querySelectorAll('.parts > :not(figcaption)').forEach((element, i) => {
    element.hidden = i !== index;
  });
});

// Linear-elastic responses from engineering/tools/physics/feapy_solver.py,
// solve_cantilever_2d(200, 40, 10, force, 206000, 0.3, nx=32, ny=8).
setupGroup('#physics .options', button => {
  const load = Number(button.dataset.force);
  const [stress, displacement] = document.querySelectorAll('.readings strong');
  document.querySelector('.simulation img').src = 'media/beam-' + load + '.svg';
  stress.textContent = (71.481747 * load / 1000).toFixed(2) + ' MPa';
  displacement.textContent = (0.236651 * load / 1000).toFixed(3) + ' mm';
});

const dimensions = document.querySelector('.dimensions');
dimensions.addEventListener('click', () => {
  const visible = dimensions.getAttribute('aria-pressed') !== 'true';
  dimensions.setAttribute('aria-pressed', String(visible));
  document.querySelector('#dimensions').style.display = visible ? '' : 'none';
});
