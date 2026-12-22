import { HAO_DATA, type Publication } from './content';

type ThemeLike = {
  bg: string;
  bgAlt: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  cardBg: string;
};

function Header({ eyebrow, title, description, theme }: {
  eyebrow: string;
  title: string;
  description: string;
  theme: ThemeLike;
}) {
  return (
    <header className={`border-b ${theme.border} ${theme.bgAlt}`}>
      <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <p className={`mb-3 font-sans text-xs font-bold uppercase tracking-[.22em] ${theme.accent}`}>{eyebrow}</p>
        <h1 className={`max-w-4xl text-4xl font-bold font-serif tracking-tight sm:text-5xl ${theme.text}`}>{title}</h1>
        <p className={`mt-5 max-w-3xl text-lg leading-relaxed ${theme.textMuted}`}>{description}</p>
      </div>
    </header>
  );
}

export function ChineseProfile({ theme }: { publications: Publication[]; theme: ThemeLike }) {
  const { profile, research, publications } = HAO_DATA;
  return (
    <div lang="zh-Hans">
      <Header
        eyebrow="个人主页 · 电子科技大学"
        title={`${profile.cnName}（${profile.name}，${profile.name.split(' ').reverse().join(' ')}）`}
        description="电子科技大学数学科学学院讲师，研究统计机器学习、共形预测、可靠人工智能、迁移学习与空间统计。"
        theme={theme}
      />
      <div className={`container mx-auto grid gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_20rem] lg:px-8`}>
        <div className={`space-y-12 ${theme.text}`}>
          <section aria-labelledby="zh-about">
            <h2 id="zh-about" className="mb-4 text-2xl font-bold">关于我</h2>
            <p className={`max-w-3xl text-lg leading-relaxed ${theme.textMuted}`}>
              我是电子科技大学数学科学学院的统计学讲师。此前，我在南方科技大学与新加坡国立大学统计与数据科学系的 SUSTech–NUS 联合研究项目从事博士后研究，并于 2024 年在厦门大学获得统计学博士学位。
            </p>
            <p className={`mt-4 max-w-3xl text-lg leading-relaxed ${theme.textMuted}`}>
              我的研究关注模型无关的统计机器学习、预测推断与风险控制，也研究大语言模型、空间统计、计量经济学和生物统计学中的问题。
            </p>
          </section>
          <section aria-labelledby="zh-research">
            <h2 id="zh-research" className="mb-4 text-2xl font-bold">研究方向</h2>
            <div className="space-y-5">
              {research.areas.filter(area => area.featured).map(area => (
                <article key={area.id} className={`border-l-2 ${theme.border} pl-5`}>
                  <h3 className="text-xl font-semibold">{area.title}</h3>
                  <p className={`mt-1 leading-relaxed ${theme.textMuted}`}>{area.summary}</p>
                  <p className={`mt-2 text-sm ${theme.accent}`}>{area.keywords.join(' · ')}</p>
                </article>
              ))}
            </div>
          </section>
          <section aria-labelledby="zh-publications">
            <h2 id="zh-publications" className="mb-4 text-2xl font-bold">代表性论文</h2>
            <ol className="space-y-4">
              {publications.filter(pub => pub.selected).slice(0, 8).map(pub => (
                <li key={pub.id} className={`border-b ${theme.border} pb-4`}>
                  <a href={`/publications/#pub-${pub.id}`} className={`font-semibold hover:underline ${theme.text}`}>{pub.title}</a>
                  <p className={`mt-1 text-sm ${theme.textMuted}`}>{pub.authors} · {pub.venue} · {pub.year}</p>
                </li>
              ))}
            </ol>
            <a href="/publications/" className={`mt-5 inline-block font-semibold hover:underline ${theme.accent}`}>查看全部论文 →</a>
          </section>
        </div>
        <aside className={`self-start border-t-2 ${theme.border} pt-5`}>
          <h2 className="text-lg font-bold">快速链接</h2>
          <div className={`mt-4 space-y-3 text-sm ${theme.textMuted}`}>
            <a className="block hover:underline" href="/publications/">论文与项目</a>
            <a className="block hover:underline" href="/research/">研究方向</a>
            <a className="block hover:underline" href="/teaching/">教学与研讨班</a>
            <a className="block hover:underline" href="/talks/">学术报告</a>
            <a className="block hover:underline" href={profile.googleScholar}>Google Scholar</a>
            <a className="block hover:underline" href={`mailto:${profile.email}`}>{profile.email}</a>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function ResearchDirectory({ theme }: { publications: Publication[]; theme: ThemeLike }) {
  const { research } = HAO_DATA;
  return (
    <div>
      <Header
        eyebrow="Research"
        title="Statistical machine learning for reliable decisions"
        description="Hao Zeng studies how predictive models can report uncertainty, control errors and use limited data more effectively."
        theme={theme}
      />
      <div className="container mx-auto px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {research.areas.map(area => (
            <article key={area.id} className={`border-t-2 ${theme.border} pt-5`}>
              <p className={`font-sans text-xs font-bold uppercase tracking-[.18em] ${theme.accent}`}>{area.layers.join(' · ')}</p>
              <h2 className={`mt-2 text-2xl font-bold ${theme.text}`}>{area.title}</h2>
              <p className={`mt-3 leading-relaxed ${theme.textMuted}`}>{area.summary}</p>
              <p className={`mt-3 text-sm ${theme.accent}`}>{area.keywords.join(' · ')}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
