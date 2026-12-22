import { HAO_DATA } from './content';

type ThemeLike = {
  bgAlt: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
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

export function ResearchDirectory({ theme }: { theme: ThemeLike }) {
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
