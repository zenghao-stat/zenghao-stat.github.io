const get = id => document.getElementById(id);
const cut = get('cut');
// 固定随机数，便于比较不同阈值下同一批问题的路由。
const draws = [.51,.27,.08,.61,.34,.74,.99,.46,.17,.56,.77,.03,.51,.89,.35,.48,.79,.13,.65,.93];
function route() {
  const threshold = Number(cut.value) / 100;
  get('value').textContent = threshold.toFixed(2);
  get('stream').style.setProperty('--threshold', `${cut.value}%`);
  let fast = 0, checks = 0;
  const bars = draws.map((draw, i) => {
    const score = (i + .5) / draws.length;
    const bar = document.createElement('i');
    bar.className = score >= threshold ? 'think' : draw < .1 ? 'check' : 'fast';
    if (bar.className === 'fast') fast++;
    if (bar.className === 'check') checks++;
    bar.style.height = `${score * 100}%`;
    return bar;
  });
  get('stream').replaceChildren(...bars);
  get('outcome').textContent = `${fast} fast answers · ${draws.length - fast} thinking calls (including ${checks} random ${checks === 1 ? 'check' : 'checks'})`;
}
cut.addEventListener('input', route);
route();
// 正式版表 1，依次为经验风险、相对 token 用量和两项标准差。
const results = [
  [['B-PAC', .03, 68.16, .01, 14.56], ['CoD', .1204, 95.63], ['NoThinking', .1577, 77.26]],
  [['B-PAC', .03, 77.24, .01, 9.94], ['CoD', .10, 73.63], ['NoThinking', .12, 76.52]],
];
const tabs = document.querySelectorAll('.dataset-tabs button');
function compare(index) {
  tabs.forEach((tab,i) => tab.setAttribute('aria-pressed', String(i === index)));
  get('benchmark').textContent = `${tabs[index].textContent} · Table 1`;
  const plot = get('comparison');
  plot.innerHTML = '<strong>Method</strong><strong>Empirical risk</strong><strong>Token use (%)</strong>';
  for (const [label, risk, tokens, riskSD, tokenSD] of results[index]) {
    const name = document.createElement('span');
    name.textContent = label;
    plot.append(name);
    for (const [value, sd, limit] of [[risk, riskSD, .2], [tokens, tokenSD, 100]]) {
      const cell = document.createElement('span');
      cell.textContent = (value === .1 ? '0.10' : String(value)) + (sd ? ` ± ${sd}` : '');
      const track = document.createElement('span');
      track.className = 'track' + (limit === .2 ? (risk > .08 ? ' risk over' : ' risk') : '');
      const bar = document.createElement('i');
      bar.style.width = `${100 * value / limit}%`;
      track.append(bar);
      cell.append(track);
      plot.append(cell);
    }
  }
  get('reading').textContent = index === 0 ? 'On MATH, B-PAC used the fewest tokens of the three methods. Both alternatives exceeded the risk limit.' : 'On MMLU-Pro, both alternatives used slightly fewer tokens than B-PAC, but both exceeded the risk limit.';
}
tabs.forEach((tab,i) => tab.addEventListener('click', () => compare(i)));
compare(0);
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  get('theme').querySelector('path').setAttribute('d', dark
    ? 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5'
    : 'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z');
  get('theme').setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
}
try { setTheme(localStorage.getItem('pac-reasoning-theme') === 'dark'); } catch { /* 保留默认浅色。 */ }
get('theme').onclick = () => {
  setTheme(document.documentElement.dataset.theme !== 'dark');
  try { localStorage.setItem('pac-reasoning-theme', document.documentElement.dataset.theme); } catch { /* 本次切换仍有效。 */ }
};
get('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(get('bib').textContent);
    get('copy-status').textContent = 'Citation copied.';
  } catch {
    window.getSelection().selectAllChildren(get('bib'));
    get('copy-status').textContent = 'Citation selected. Use your device’s copy command.';
  }
};
