import { createHash } from 'node:crypto';

// 保留原稿、生成的图表及其计算逻辑。忽略页面外框和进度条的浮点尾差。
export function contentHash(source, html, script) {
  const body = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)[1];
  const figures = [...body.matchAll(/<figure\b[\s\S]*?<\/figure>/g)].map(([figure]) =>
    figure.replace(/width:(\d+\.\d+)%/g, (_, n) => `width:${Number(n).toFixed(10)}%`));
  const logic = figures.length ? script.slice(script.indexOf('for (const figure of')) : '';
  if (figures.length && !logic.startsWith('for (const figure of')) throw Error('未找到图表交互脚本');
  return createHash('sha256').update(JSON.stringify(['Hao Zeng', source, figures, logic])).digest('hex');
}

export function nextVersion(releases, id, hash) {
  const prefix = `blog-${id}-v`;
  const previous = releases.filter(r => r.tag_name.startsWith(prefix) && /^\d+$/.test(r.tag_name.slice(prefix.length)))
    .sort((a,b) => Number(b.tag_name.slice(prefix.length)) - Number(a.tag_name.slice(prefix.length)))[0];
  if (!previous) return 1;
  if (previous.draft || !previous.immutable) throw Error(`需检查未完成或未锁定的版本 ${previous.tag_name}`);
  const proof = previous.assets.find(a => /^proof-[a-f0-9]{64}-\d{10}\.zip$/.test(a.name));
  if (!proof) throw Error('上一版本缺少有效附件');
  if (proof.name.split('-')[1] === hash) return null;
  return Number(previous.tag_name.slice(prefix.length)) + 1;
}
