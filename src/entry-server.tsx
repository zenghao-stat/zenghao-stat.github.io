import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App, { navItems } from './App';
import { HAO_DATA } from './content';
import { familyNameFirst, homepage } from './site';

const { profile, publications, teaching, seminars } = HAO_DATA;
const absolute = (path: string) => new URL(path, profile.siteUrl).href;
const portrait = absolute(profile.avatarUrl!);
const author = {
  '@type': 'Person',
  '@id': absolute('#person'),
  name: profile.name,
  givenName: 'Hao',
  familyName: 'Zeng',
  alternateName: [profile.cnName, familyNameFirst, 'Zeng, Hao'],
  url: profile.siteUrl,
  image: portrait,
  jobTitle: profile.title,
  worksFor: {
    '@type': 'CollegeOrUniversity',
    name: 'University of Electronic Science and Technology of China',
    alternateName: ['UESTC', '电子科技大学'],
    url: 'https://www.uestc.edu.cn/',
  },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Xiamen University' },
  sameAs: [
    profile.googleScholar,
    profile.github,
    'https://orcid.org/0000-0002-0084-5367',
    'https://dblp.org/pid/59/6515-5',
    'https://www.math.uestc.edu.cn/info/1077/10418.htm',
  ],
  knowsAbout: ['Statistical machine learning', 'Conformal prediction', 'Reliable AI', 'Transfer learning', 'Spatial statistics'],
};
const site = {
  '@type': 'WebSite',
  '@id': absolute('#website'),
  url: profile.siteUrl,
  name: profile.name,
  alternateName: [`${profile.name} (${profile.cnName})`, familyNameFirst, profile.cnName],
  publisher: { '@id': author['@id'] },
};

// 与首页共用作者标识、题名、作者顺序和 PDF，项目页只补充各自的文献入口。
const paperRecords: Record<string, string[]> = {
  '/pages/transar/': ['https://doi.org/10.1080/07350015.2026.2627302'],
  '/pages/tuning_bias/': ['https://proceedings.mlr.press/v267/zeng25e.html', 'https://openreview.net/forum?id=jnJLZXSOin'],
  '/pages/pac_reasoning/': ['https://openreview.net/forum?id=52BT1Jih6O', 'https://arxiv.org/abs/2510.09133'],
  '/pages/bpac/': ['https://proceedings.mlr.press/v306/yu26bm.html', 'https://openreview.net/forum?id=iMuMdWc7uC', 'https://arxiv.org/abs/2601.22446'],
  '/pages/mps/': ['https://openreview.net/forum?id=Cg9hNQjlg1', 'https://arxiv.org/abs/2602.00772'],
};

export const projects = publications.flatMap(pub => {
  const path = pub.url;
  if (!path || !paperRecords[path]) return [];
  const url = absolute(path);
  const code = path === '/pages/mps/' ? 'https://anonymous.4open.science/r/MPS-CA7D/' : pub.code;
  const paper = {
    '@type': 'ScholarlyArticle',
    '@id': `${url}#paper`,
    name: pub.title,
    url,
    sameAs: paperRecords[path],
    author: pub.authors.split(', ').map(name => name === profile.name
      ? { '@id': author['@id'] }
      : { '@type': 'Person', name }),
    encoding: pub.pdf && { '@type': 'MediaObject', encodingFormat: 'application/pdf', contentUrl: absolute(pub.pdf) },
    subjectOf: code && { '@type': 'SoftwareSourceCode', codeRepository: code, url: code },
  };
  const project = {
    '@type': 'WebPage', '@id': `${url}#webpage`, url, name: pub.title,
    mainEntity: { '@id': paper['@id'] }, isPartOf: { '@id': site['@id'] },
  };
  const graph = { '@context': 'https://schema.org', '@graph': [project, paper, author, site] };
  return [{ path, paper, graph }];
});

function PageHead() {
  const { title, description } = homepage;
  const url = profile.siteUrl;
  const page = {
    '@type': 'ProfilePage',
    '@id': absolute('#webpage'),
    url, name: title, description,
    inLanguage: 'en',
    isPartOf: { '@id': site['@id'] },
    mainEntity: { '@id': author['@id'] },
    mentions: projects.map(({ paper }) => ({
      '@type': paper['@type'], '@id': paper['@id'], name: paper.name, url: paper.url,
    })),
    hasPart: navItems.map(({ label, href }) => ({
      '@type': 'WebPageElement',
      '@id': absolute(href),
      name: label,
      url: absolute(href),
    })),
  };
  const graph = { '@context': 'https://schema.org', '@graph': [site, author, page] };
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="author" content={profile.name} />
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:type" content="profile" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={portrait} />
      <meta property="og:image:alt" content={`${profile.name} (${profile.cnName})`} />
      <meta name="twitter:card" content="summary" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }} />
    </>
  );
}

export function renderPage(template: string) {
  const builtOn = new Date().toISOString().slice(0, 10);
  const head = renderToStaticMarkup(<PageHead />);
  const body = renderToString(<App builtOn={builtOn} />);
  return template
    .replace('<!--page-head-->', () => head)
    .replace('<div id="root"><!--page-content--></div>', () =>
      `<div id="root" data-built-on="${builtOn}">${body}</div>`);
}

// 页内锚点共用首页的规范网址，站点地图只收录首页及原有详情页。
export const sitemapPaths = [
  '/',
  ...publications.flatMap(p => p.url?.startsWith('/pages/') ? [p.url] : []),
  ...[...teaching, ...seminars].flatMap(item => item.permalink ? [item.permalink] : []),
];
export { absolute };
