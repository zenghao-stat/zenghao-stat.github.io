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
