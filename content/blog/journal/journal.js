const theme = document.getElementById('theme');
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  theme.setAttribute('aria-label', theme.title);
}
try {
  applyTheme(localStorage.getItem('blog-theme') === 'dark');
} catch { /* 浏览器禁用存储时仍可切换。 */ }
theme.hidden = false;
theme.addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme !== 'dark');
  try { localStorage.setItem('blog-theme', document.documentElement.dataset.theme); } catch {}
});

for (const button of document.querySelectorAll('.post-dates button')) {
  button.disabled = false;
  button.addEventListener('click', () => {
    for (const date of button.children) {
      date.setAttribute('aria-hidden', String(date.getAttribute('aria-hidden') !== 'true'));
    }
  });
}

const chapters = [...document.querySelectorAll('.prose h2[id]')];
if (chapters.length) {
  const toggle = document.getElementById('toggle-contents');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.querySelector('span').textContent = expanded ? '−' : '+';
  });
  const links = [...document.querySelectorAll('aside a[href^="#section-"]')];
  const progress = document.querySelector('.reading-progress');
  let current = -1;
  function markChapter() {
    const distance = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0})`;
    const active = chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top < innerHeight * .35);
    if (current === active) return;
    current = active;
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  markChapter();
  window.addEventListener('scroll', markChapter, { passive: true });
  window.addEventListener('resize', markChapter);
  document.fonts.ready.then(markChapter);
  for (const link of links) {
    link.addEventListener('click', () => {
      if (toggle.getAttribute('aria-expanded') === 'true') toggle.click();
    });
  }
}

// 各图共享同一种切换方式，数值和图形由预览脚本一并计算。
for (const figure of document.querySelectorAll('.experiment')) {
  const buttons = [...figure.querySelectorAll('.switch button')];
  const panels = [...figure.querySelectorAll('.panel')];
  buttons.forEach((button, selected) => {
    button.addEventListener('click', () => {
      buttons.forEach((option, i) => {
        option.setAttribute('aria-pressed', String(i === selected));
        panels[i].hidden = i !== selected;
      });
    });
  });
  figure.querySelector('.choices').hidden = false;
}

const example = document.querySelector('.example');
if (example) {
  const controls = example.querySelector('.denominator');
  const options = controls.querySelectorAll('button');
  for (const button of options) {
    button.addEventListener('click', () => {
      const total = Number(button.dataset.total);
      example.classList.toggle('fast-only', total === 60);
      for (const option of options) option.setAttribute('aria-pressed', String(option === button));
      controls.querySelector('output').value = `3 / ${total} = ${300 / total}%`;
    });
  }
  controls.hidden = false;
}

const tolerance = document.getElementById('epsilon');
if (tolerance) {
  // 每组分到 α/7。零次损失通过二项检验所需的最小整数样本量。
  const minimum = percent => Math.ceil(Math.log(.05 / 7) / Math.log1p(-percent / 100));
  function recalculate() {
    const n = minimum(tolerance.value);
    document.getElementById('percent').value = `${tolerance.value}%`;
    tolerance.setAttribute('aria-valuetext', `${tolerance.value}%`);
    document.getElementById('count').textContent = n;
    document.getElementById('required').style.width = `${100 * n / minimum(tolerance.min)}%`;
    document.getElementById('verdict').textContent = n > 73
      ? `Even the largest group needs ${n - 73} more calibration questions.`
      : 'The largest group has enough questions. Whether it passes still depends on the errors observed.';
  }
  tolerance.closest('.adjust').hidden = false;
  tolerance.addEventListener('input', recalculate);
  document.getElementById('reset').addEventListener('click', () => {
    tolerance.value = tolerance.defaultValue;
    recalculate();
  });
  recalculate();
}
