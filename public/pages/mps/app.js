function syncTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  byId('theme-toggle').setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  document.querySelector('meta[name="theme-color"]').content = dark ? '#191c1f' : '#fbfaf7';
}
syncTheme();
byId('theme-toggle').onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('mps-theme', root.dataset.theme); } catch { /* 禁用本地存储时仅本次生效。 */ }
  syncTheme();
};
byId('copy-citation').onclick = async () => {
  const citation = byId('citation-text');
  try {
    await navigator.clipboard.writeText(citation.textContent);
    byId('copy-status').textContent = 'BibTeX copied.';
  } catch {
    getSelection().selectAllChildren(citation);
    byId('copy-status').textContent = 'Citation selected. Use your browser’s Copy command.';
  }
};

function plot() {
  const level = byId('level').value;
  byId('full').href = byId('results').src = `results-${level}.png`;
  byId('finding').textContent = level === '0.05' ? 'At the 95% target, coverage with two sources rises from about 90% to above 95% as the pool grows. With one source, coverage stays near 95%.' : `At the ${Math.round(100*(1-level))}% target, compare the two-source panel on the right with the one-source panel in the middle. The paper reports stronger performance for Semantic-MPS on deeper lineages.`;
}
byId('level').onchange = plot;
plot();
const measurements = [
  [[100,.03,.15],[100,.04,.20],[100,.05,.25],[100,.05,.25],[100,.04,.20]],
  [[95,3.40,12.89],[94,3.39,12.89],[92,3.26,12.32],[53,2.45,10.11],[27,1.60,7]],
  [[95,2.94,5.50],[94,6.30,24.22],[87,3.27,7.78],[50,3.12,9],[30,2.63,7.39]]
];
function audit() {
  const index = byId('share').value;
  byId('beta').textContent = [0,30,50,70,100][index] + '%';
  byId('share').setAttribute('aria-valuetext',byId('beta').textContent);
  const values = measurements[byId('sources').value][index];
  byId('metrics').innerHTML = values.map((v,i) => `<div>${['Coverage','Mean set size','False inclusion'][i]}<strong>${i ? v.toFixed(2) : v}${i===1?' / 20':'%'}</strong></div><div class="track"><div style="width:${i===1?v*5:v}%"></div></div>`).join('');
}
byId('share').oninput = byId('sources').onchange = audit;
audit();
