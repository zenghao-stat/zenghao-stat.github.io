import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App';
import { HAO_DATA } from './content';
import { familyNameFirst, pages, pagePaths, type PagePath } from './site';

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
  sameAs: [profile.googleScholar, profile.github],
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

function PageHead({ path }: { path: PagePath }) {
  const { title, description } = pages[path];
  const isProfile = path === '/' || path === '/zh/';
  const url = absolute(path);
  const page = {
    '@type': isProfile ? 'ProfilePage' : 'CollectionPage',
    '@id': `${url}#webpage`,
    url, name: title, description,
    inLanguage: path === '/zh/' ? 'zh-Hans' : 'en',
    isPartOf: { '@id': site['@id'] },
    ...(isProfile ? { mainEntity: { '@id': author['@id'] } } : { author: { '@id': author['@id'] } }),
  };
  const graph = { '@context': 'https://schema.org', '@graph': [site, author, page] };
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="author" content={profile.name} />
      <link rel="canonical" href={url} />
      {isProfile && <>
        <link rel="alternate" hrefLang="en" href={absolute('/')} />
        <link rel="alternate" hrefLang="zh-Hans" href={absolute('/zh/')} />
        <link rel="alternate" hrefLang="x-default" href={absolute('/')} />
      </>}
      <meta property="og:site_name" content={site.name} />
      <meta property="og:type" content={isProfile ? 'profile' : 'website'} />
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

export function renderPage(template: string, path: PagePath) {
  const builtOn = new Date().toISOString().slice(0, 10);
  const head = renderToStaticMarkup(<PageHead path={path} />);
  const body = renderToString(<App path={path} builtOn={builtOn} />);
  return template
    .replace('<html lang="en">', path === '/zh/' ? '<html lang="zh-Hans">' : '<html lang="en">')
    .replace('<!--page-head-->', () => head)
    .replace('<div id="root"><!--page-content--></div>', () =>
      `<div id="root" data-built-on="${builtOn}">${body}</div>`);
}

// 只列出公开栏目及其实际链接的详情页。博客入口关闭时不主动提交博客。
export const sitemapPaths = [
  ...pagePaths,
  ...publications.flatMap(p => p.url?.startsWith('/pages/') ? [p.url] : []),
  ...[...teaching, ...seminars].flatMap(item => item.permalink ? [item.permalink] : []),
];
export { pagePaths, absolute };
