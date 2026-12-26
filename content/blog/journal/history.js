// 仅在读者展开时查询公开记录。离线存档无需连接 GitHub。
const historyBox = document.querySelector('[data-history]');
const records = historyBox.querySelector('div');
const repo = 'zenghao-stat/zenghao-stat.github.io';
const prefix = `blog-${historyBox.dataset.history}-v`;
const link = (text, href) => Object.assign(document.createElement('a'), { textContent: text, href });
let loading = false;
historyBox.addEventListener('toggle', async () => {
  if (!historyBox.open || loading || location.protocol === 'file:') return;
  loading = true;
  records.textContent = 'Checking the archive…';
  try {
    const rows = [];
    for (let page = 1; ; page++) {
      const response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`, {signal: AbortSignal.timeout(10000)});
      if (!response.ok) throw Error('Release lookup failed');
      const releases = await response.json();
      for (const release of releases) {
        const tag = release.tag_name;
        if (!release.immutable || !tag.startsWith(prefix) || !/^\d+$/.test(tag.slice(prefix.length))) continue;
        const file = release.assets.find(a => /^proof-[a-f0-9]{64}-\d{10}\.zip$/.test(a.name));
        if (!file) continue;
        const [, hash, epoch] = file.name.split('.')[0].split('-');
        const date = new Date(Number(epoch) * 1000).toISOString().slice(0, 10);
        const row = document.createElement('div');
        row.append(link(`Version ${tag.slice(prefix.length)}`, `https://github.com/${repo}/releases/tag/${tag}`),
          ` · Timestamped ${date} UTC · `, link('Download proof', `https://github.com/${repo}/releases/download/${tag}/${file.name}`));
        rows.push({row, hash, version: Number(tag.slice(prefix.length))});
      }
      if (releases.length < 100) break;
    }
    rows.sort((a, b) => b.version - a.version);
    records.replaceChildren(...rows.map(r => r.row));
    if (rows[0]?.hash !== historyBox.dataset.hash) records.prepend('No archived version for this text yet.');
    if (rows.length) records.append('To verify, unzip the archive and follow README.txt.');
    else loading = false;
  } catch {
    records.replaceChildren('History unavailable. ', link('Browse releases', `https://github.com/${repo}/releases`));
    loading = false;
  }
});
