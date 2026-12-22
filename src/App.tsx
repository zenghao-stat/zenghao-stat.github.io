import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Code,
  Mail,
  Github,
  FileText,
  BriefcaseBusiness,
  Menu,
  X,
  MapPin,
  GraduationCap,
  Award,
  Tag,
  Palette,
  Type,
  Sun,
  Moon,
  Check,
  ExternalLink,
  Combine,
  Merge,
  ArrowLeftRight,
  RotateCcw,
  ArrowUpRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

import { HAO_DATA, type Publication } from './content';
import { ResearchAtlas } from './ResearchAtlas';
import { familyNameFirst, pages, pagePaths, publicationLink, type PagePath } from './site';
import { ChineseProfile, ResearchDirectory } from './ProfilePages';

const SHOW_BLOG_ENTRY = false;
const NEWS_ICONS = {
  publication: { icon: FileText, label: 'Paper news' },
  career: { icon: BriefcaseBusiness, label: 'Career update' },
  education: { icon: GraduationCap, label: 'Education update' },
};
const ZINE_HERO_IMAGES = {
  light: '/images/hero/zine-light-v2.png',
  dark: '/images/hero/zine-dark-v2.png',
};
const STATISTICS_QUOTE = 'Heterogeneity nourishes statistics; independence begets probability; uncertainty is eternal.';
// 悬浮窗的最大宽度，与下方 max-w-2xl（42rem = 672px）保持一致，用于判断展开方向。
const TIP_MAX_WIDTH = 672;

// 主题配置 - 菜单只展示白天主题；夜色由对应主题自动派生。
const THEMES = {
  paper: {
    id: 'paper',
    name: 'Paper',
    bg: 'bg-[#FFFCF5]',
    bgAlt: 'bg-[#F5F3ED]',
    text: 'text-slate-800',
    textMuted: 'text-slate-500',
    navBg: 'bg-[#FFFCF5]/95',
    border: 'border-slate-200',
    accent: 'text-blue-700',
    accentBg: 'bg-blue-700',
    cardBg: 'bg-white',
    highlight: 'bg-yellow-100',
    badgeConf: 'bg-blue-600 text-white',
    badgeJournal: 'bg-emerald-600 text-white',
    badgePre: 'bg-amber-500 text-white',
    badgeSoft: 'bg-purple-600 text-white',
  },
  lab: {
    id: 'lab',
    name: 'Lab',
    bg: 'bg-slate-50',
    bgAlt: 'bg-slate-100',
    text: 'text-slate-900',
    textMuted: 'text-slate-500',
    navBg: 'bg-white/90',
    border: 'border-slate-200',
    accent: 'text-blue-600',
    accentBg: 'bg-blue-600',
    cardBg: 'bg-white',
    highlight: 'bg-blue-50',
    badgeConf: 'bg-blue-100 text-blue-800',
    badgeJournal: 'bg-emerald-100 text-emerald-800',
    badgePre: 'bg-amber-100 text-amber-800',
    badgeSoft: 'bg-purple-100 text-purple-800',
  },
  mint: {
    id: 'mint',
    name: 'Mint',
    bg: 'bg-[#FFF7EF]',
    bgAlt: 'bg-[#EDF3FF]',
    text: 'text-slate-900',
    textMuted: 'text-slate-600',
    navBg: 'bg-[#FFF7EF]/95',
    border: 'border-slate-200',
    accent: 'text-emerald-600',
    accentBg: 'bg-emerald-500',
    cardBg: 'bg-white',
    highlight: 'bg-emerald-100',
    badgeConf: 'bg-slate-900 text-white',
    badgeJournal: 'bg-emerald-600 text-white',
    badgePre: 'bg-amber-500 text-white',
    badgeSoft: 'bg-indigo-600 text-white',
  },
  brutal: {
    id: 'brutal',
    name: 'Brutal',
    bg: 'bg-white',
    bgAlt: 'bg-[#F5F5F5]',
    text: 'text-slate-950',
    textMuted: 'text-slate-700',
    navBg: 'bg-white/90',
    border: 'border-black',
    accent: 'text-yellow-500',
    accentBg: 'bg-black',
    cardBg: 'bg-white',
    highlight: 'bg-yellow-200',
    badgeConf: 'bg-yellow-300 text-black',
    badgeJournal: 'bg-emerald-500 text-black',
    badgePre: 'bg-red-500 text-white',
    badgeSoft: 'bg-blue-600 text-white',
  },
  zine: {
    id: 'zine',
    name: 'Zine',
    bg: 'bg-[#F3EAD7]',
    bgAlt: 'bg-[#E8DCC5]',
    text: 'text-[#25231F]',
    textMuted: 'text-[#5F574C]',
    navBg: 'bg-[#F3EAD7]/90',
    border: 'border-[#B9AA8F]',
    accent: 'text-[#0B56B8]',
    accentBg: 'bg-[#0B56B8]',
    cardBg: 'bg-[#FFF8E9]',
    highlight: 'bg-[#0B56B8]/10',
    badgeConf: 'bg-[#0B56B8] text-white',
    badgeJournal: 'bg-[#396F58] text-white',
    badgePre: 'bg-[#A96F1F] text-white',
    badgeSoft: 'bg-[#574C8B] text-white',
  },
  pages: {
    id: 'pages',
    name: 'Pages',
    bg: 'bg-[#FBFAF7]',
    bgAlt: 'bg-[#F0F1EE]',
    text: 'text-[#252B30]',
    textMuted: 'text-[#626971]',
    navBg: 'bg-[#FBFAF7]/95',
    border: 'border-[#D8D9D5]',
    accent: 'text-[#245C83]',
    accentBg: 'bg-[#245C83]',
    cardBg: 'bg-[#FFFEFB]',
    highlight: 'bg-[#E6EEF2]',
    badgeConf: 'bg-[#E6EEF2] text-[#245C83]',
    badgeJournal: 'bg-[#DFECE7] text-[#255B58]',
    badgePre: 'bg-[#F5E9DF] text-[#944621]',
    badgeSoft: 'bg-[#E5E6E7] text-[#424B54]',
  },
};

type ThemeKey = keyof typeof THEMES;
const DEFAULT_THEME: ThemeKey = 'pages';
type PubType = 'Conference' | 'Journal' | 'Working Paper' | 'Software' | 'Patent';
const PUBLICATION_TYPES = ['Journal', 'Conference', 'Working Paper', 'Software', 'Patent'] as const;
const PUBLICATION_YEARS = ['2027', '2026', '2025', '2024', 'before 2024'] as const;
type YearFilter = typeof PUBLICATION_YEARS[number];
type AuthorRoleFilter = 'first' | 'corresponding';
type FontMode = 'sans' | 'serif';

// Pages 沿用论文页的两套字体，独立记忆字体选择。
const FONT_SANS_STACK = "'Inter', -apple-system, sans-serif";
const FONT_SERIF_STACK = "ui-serif, Georgia, Cambria, 'Times New Roman', Times, serif";
const PAGES_SANS_STACK = "'Libertinus Sans', 'Gill Sans', 'Segoe UI', sans-serif";
const PAGES_SERIF_STACK = "'Libertinus Serif', Charter, 'Iowan Old Style', Georgia, serif";
const FONT_OPTIONS: { id: FontMode; name: string }[] = [
  { id: 'sans', name: 'Sans Serif' },
  { id: 'serif', name: 'Serif' },
];

const PUB_TYPE_LABELS: Record<PubType, string> = {
  Conference: 'Conference',
  Journal: 'Journal',
  'Working Paper': 'Upcoming Papers',
  Software: 'Software',
  Patent: 'Patent',
};

const PUBLICATION_STYLES = `
  #publications[data-jumping] .publication-row .publication-abstract.hidden {
    display: none;
  }
  .publication-preview { display: none; }
  @media (min-width: 1024px) {
    .publication-with-preview {
      display: grid;
      grid-template-columns: minmax(0, 1fr) min(22vw, 264px);
      column-gap: min(1.6vw, 24px);
      align-items: stretch;
    }
    .publication-preview { display: block; position: relative; }
    .publication-preview img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      background: white;
    }
  }

  .publication-row h3 { overflow-wrap: anywhere; text-wrap: pretty; }
  .publication-meta { display: flex; align-items: baseline; flex-wrap: wrap; gap: 5px 10px; }
  .publication-venue { overflow-wrap: anywhere; }
  .publication-resources, .publication-tags, .publication-links {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 14px;
  }
  .publication-resources { margin-top: 7px; }
  .publication-tags { column-gap: 8px; }
  .publication-tags:empty, .publication-links:empty { display: none; }
  .publication-tags:not(:empty) + .publication-links {
    border-inline-start-width: 1px;
    padding-inline-start: 14px;
  }
  .publication-links a:hover, .publication-links a:focus-visible {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .publication-abstract { grid-column: 1 / -1; }

  @media (max-width: 1023px) {
    .publication-links > * { min-height: 32px; }
  }
  @media (max-width: 767px) {
    .publication-row h3 { font-size: 17px; line-height: 1.4; }
    .publication-meta { font-size: 13px; gap: 5px 8px; }
    .publication-tags:not(:empty) + .publication-links { border: 0; padding: 0; }
  }

  .publication-filter-panel {
    container-type: inline-size;
  }

  @container (max-width: 760px) {
    .publication-filter-label {
      padding-left: 0.5rem;
      padding-right: 0.5rem;
    }

    .publication-filter-selected-full,
    .publication-filter-clear-text {
      display: none;
    }

    .publication-filter-selected-short {
      display: inline;
    }
  }

  @container (min-width: 761px) {
    .publication-filter-selected-short {
      display: none;
    }

    .publication-filter-selected-full {
      display: inline;
    }
  }
`;

const NIGHT_THEMES: Record<ThemeKey, typeof THEMES[ThemeKey]> = {
  paper: {
    id: 'paper',
    name: 'Paper',
    bg: 'bg-[#171A21]',
    bgAlt: 'bg-[#22252D]',
    text: 'text-stone-100',
    textMuted: 'text-stone-400',
    navBg: 'bg-[#171A21]/92',
    border: 'border-stone-700',
    accent: 'text-amber-300',
    accentBg: 'bg-amber-400',
    cardBg: 'bg-[#22252D]',
    highlight: 'bg-amber-400/20',
    badgeConf: 'bg-blue-900 text-blue-100',
    badgeJournal: 'bg-emerald-900 text-emerald-100',
    badgePre: 'bg-amber-900 text-amber-100',
    badgeSoft: 'bg-purple-900 text-purple-100',
  },
  lab: {
    id: 'lab',
    name: 'Lab',
    bg: 'bg-[#0B1120]',
    bgAlt: 'bg-[#111827]',
    text: 'text-slate-100',
    textMuted: 'text-slate-400',
    navBg: 'bg-[#0B1120]/92',
    border: 'border-slate-700',
    accent: 'text-sky-300',
    accentBg: 'bg-sky-500',
    cardBg: 'bg-[#111827]',
    highlight: 'bg-sky-500/20',
    badgeConf: 'bg-sky-900 text-sky-100',
    badgeJournal: 'bg-emerald-900 text-emerald-100',
    badgePre: 'bg-amber-900 text-amber-100',
    badgeSoft: 'bg-violet-900 text-violet-100',
  },
  mint: {
    id: 'mint',
    name: 'Mint',
    bg: 'bg-[#0D1F1A]',
    bgAlt: 'bg-[#132923]',
    text: 'text-emerald-50',
    textMuted: 'text-emerald-200/70',
    navBg: 'bg-[#0D1F1A]/92',
    border: 'border-emerald-800',
    accent: 'text-teal-300',
    accentBg: 'bg-teal-400',
    cardBg: 'bg-[#132923]',
    highlight: 'bg-teal-400/20',
    badgeConf: 'bg-slate-800 text-slate-100',
    badgeJournal: 'bg-emerald-900 text-emerald-100',
    badgePre: 'bg-amber-900 text-amber-100',
    badgeSoft: 'bg-indigo-900 text-indigo-100',
  },
  brutal: {
    id: 'brutal',
    name: 'Brutal',
    bg: 'bg-[#111111]',
    bgAlt: 'bg-[#1B1B1B]',
    text: 'text-zinc-50',
    textMuted: 'text-zinc-300',
    navBg: 'bg-[#111111]/92',
    border: 'border-zinc-500',
    accent: 'text-yellow-300',
    accentBg: 'bg-yellow-300',
    cardBg: 'bg-[#1B1B1B]',
    highlight: 'bg-yellow-300/25',
    badgeConf: 'bg-yellow-300 text-black',
    badgeJournal: 'bg-emerald-400 text-black',
    badgePre: 'bg-red-500 text-white',
    badgeSoft: 'bg-blue-500 text-white',
  },
  zine: {
    id: 'zine',
    name: 'Zine',
    bg: 'bg-[#211F1A]',
    bgAlt: 'bg-[#2C2922]',
    text: 'text-[#F2E7D4]',
    textMuted: 'text-[#C5B79E]',
    navBg: 'bg-[#211F1A]/90',
    border: 'border-[#6C6252]',
    accent: 'text-[#5F9DFF]',
    accentBg: 'bg-[#0B56B8]',
    cardBg: 'bg-[#2C2922]',
    highlight: 'bg-[#0B56B8]/25',
    badgeConf: 'bg-[#0B56B8] text-white',
    badgeJournal: 'bg-[#396F58] text-white',
    badgePre: 'bg-[#A96F1F] text-white',
    badgeSoft: 'bg-[#574C8B] text-white',
  },
  pages: {
    id: 'pages',
    name: 'Pages',
    bg: 'bg-[#191C1F]',
    bgAlt: 'bg-[#23292D]',
    text: 'text-[#E8E7DF]',
    textMuted: 'text-[#ADB5BA]',
    navBg: 'bg-[#191C1F]/95',
    border: 'border-[#3D4447]',
    accent: 'text-[#8CBEE0]',
    accentBg: 'bg-[#335F7C]',
    cardBg: 'bg-[#202529]',
    highlight: 'bg-[#253742]',
    badgeConf: 'bg-[#253742] text-[#A7CFEB]',
    badgeJournal: 'bg-[#223C39] text-[#9DCEC3]',
    badgePre: 'bg-[#402F26] text-[#E5A480]',
    badgeSoft: 'bg-[#32383D] text-[#CDD3D6]',
  },
};

const TOP_TAG_STYLES: Record<
  ThemeKey,
  { ai: { pill: string; icon: string }; econometrics: { pill: string; icon: string } }
> = {
  paper: {
    ai: {
      pill: 'bg-gradient-to-r from-blue-100 via-indigo-100 to-cyan-100 border-blue-300/70 text-slate-900 ring-1 ring-blue-200/50 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-blue-700',
    },
    econometrics: {
      pill: 'bg-gradient-to-r from-blue-100 via-sky-100 to-teal-100 border-blue-300/70 text-slate-900 ring-1 ring-blue-200/50 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-blue-700',
    },
  },
  lab: {
    ai: {
      pill: 'bg-gradient-to-r from-blue-100 via-indigo-100 to-cyan-100 border-blue-300/70 text-slate-900 ring-1 ring-blue-200/50 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-blue-700',
    },
    econometrics: {
      pill: 'bg-gradient-to-r from-blue-100 via-sky-100 to-teal-100 border-blue-300/70 text-slate-900 ring-1 ring-blue-200/50 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-blue-700',
    },
  },
  mint: {
    ai: {
      pill: 'bg-gradient-to-r from-emerald-100 via-sky-100 to-indigo-100 border-emerald-300/70 text-slate-900 ring-1 ring-emerald-200/50 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-emerald-700',
    },
    econometrics: {
      pill: 'bg-gradient-to-r from-emerald-100 via-lime-100 to-amber-100 border-emerald-300/70 text-slate-900 ring-1 ring-emerald-200/50 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-emerald-700',
    },
  },
  brutal: {
    ai: {
      pill: 'bg-yellow-300 border-black text-black shadow-[2px_2px_0_#000] ring-0 animate-pulse motion-reduce:animate-none hover:shadow-[4px_4px_0_#000] hover:-translate-y-0.5',
      icon: 'text-black',
    },
    econometrics: {
      pill: 'bg-yellow-200 border-black text-black shadow-[2px_2px_0_#000] ring-0 animate-pulse motion-reduce:animate-none hover:shadow-[4px_4px_0_#000] hover:-translate-y-0.5',
      icon: 'text-black',
    },
  },
  zine: {
    ai: {
      pill: 'bg-[#0B56B8]/10 border-[#0B56B8]/45 text-[#25231F] ring-1 ring-[#0B56B8]/15 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-[#0B56B8]',
    },
    econometrics: {
      pill: 'bg-[#0B56B8]/10 border-[#0B56B8]/45 text-[#25231F] ring-1 ring-[#0B56B8]/15 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-[#0B56B8]',
    },
  },
  pages: {
    ai: { pill: 'border-[#ACC4D2] text-[#245C83]', icon: 'text-[#245C83]' },
    econometrics: { pill: 'border-[#A8C4BC] text-[#255B58]', icon: 'text-[#255B58]' },
  },
};

const NIGHT_TOP_TAG_STYLES: typeof TOP_TAG_STYLES = {
  paper: {
    ai: {
      pill: 'bg-gradient-to-r from-amber-500/20 via-blue-500/20 to-stone-500/20 border-amber-300/60 text-stone-100 ring-1 ring-amber-200/30 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-amber-200',
    },
    econometrics: {
      pill: 'bg-gradient-to-r from-amber-500/20 via-teal-500/20 to-blue-500/20 border-amber-300/60 text-stone-100 ring-1 ring-amber-200/30 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-amber-200',
    },
  },
  lab: {
    ai: {
      pill: 'bg-gradient-to-r from-sky-500/25 via-indigo-500/25 to-cyan-500/20 border-sky-400/60 text-slate-100 ring-1 ring-sky-300/40 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-sky-300',
    },
    econometrics: {
      pill: 'bg-gradient-to-r from-sky-500/25 via-teal-500/25 to-indigo-500/20 border-sky-400/60 text-slate-100 ring-1 ring-sky-300/40 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-sky-300',
    },
  },
  mint: {
    ai: {
      pill: 'bg-gradient-to-r from-teal-400/25 via-emerald-400/20 to-indigo-400/20 border-teal-300/60 text-emerald-50 ring-1 ring-teal-200/35 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-teal-200',
    },
    econometrics: {
      pill: 'bg-gradient-to-r from-teal-400/25 via-lime-400/20 to-amber-400/20 border-teal-300/60 text-emerald-50 ring-1 ring-teal-200/35 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-teal-200',
    },
  },
  brutal: {
    ai: {
      pill: 'bg-yellow-300 border-zinc-50 text-black shadow-[2px_2px_0_#fff] ring-0 animate-pulse motion-reduce:animate-none hover:shadow-[4px_4px_0_#fff] hover:-translate-y-0.5',
      icon: 'text-black',
    },
    econometrics: {
      pill: 'bg-yellow-200 border-zinc-50 text-black shadow-[2px_2px_0_#fff] ring-0 animate-pulse motion-reduce:animate-none hover:shadow-[4px_4px_0_#fff] hover:-translate-y-0.5',
      icon: 'text-black',
    },
  },
  zine: {
    ai: {
      pill: 'bg-[#0B56B8]/25 border-[#5F9DFF]/50 text-[#F2E7D4] ring-1 ring-[#5F9DFF]/25 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-[#5F9DFF]',
    },
    econometrics: {
      pill: 'bg-[#0B56B8]/25 border-[#5F9DFF]/50 text-[#F2E7D4] ring-1 ring-[#5F9DFF]/25 shadow-sm animate-pulse motion-reduce:animate-none hover:shadow-md hover:-translate-y-0.5',
      icon: 'text-[#5F9DFF]',
    },
  },
  pages: {
    ai: { pill: 'border-[#476479] text-[#8CBEE0]', icon: 'text-[#8CBEE0]' },
    econometrics: { pill: 'border-[#43635F] text-[#9DCEC3]', icon: 'text-[#9DCEC3]' },
  },
};

type TopVenueRule = {
  label: 'TOP AI' | 'TOP Econometrics';
  type?: PubType;
  patterns: RegExp[];
};

const TOP_VENUE_RULES: TopVenueRule[] = [
  {
    label: 'TOP AI',
    type: 'Conference',
    patterns: [
      /\bICML\b/i,
      /\bNeurIPS\b/i,
      /\bICLR\b/i,
      /\bCVPR\b/i,
    ],
  },
  {
    label: 'TOP Econometrics',
    type: 'Journal',
    patterns: [
      /Journal of Business\s*&\s*Economic Statistics/i,
      /\bJBES\b/i,
    ],
  },
];

export default function App({ path, builtOn }: { path: PagePath; builtOn: string }) {
  const home = path === '/';
  const chinese = path === '/zh/';
  const [interactive, setInteractive] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isNightByTime = () => {
    const hour = new Date().getHours();
    return hour >= 19 || hour < 7;
  };

  const loadInitialTheme = (): ThemeKey => {
    try {
      const stored = window.localStorage.getItem('haozeng_theme');
      if (!stored) {
        return DEFAULT_THEME;
      }
      const parsed = JSON.parse(stored) as Partial<{ selectedTheme: ThemeKey; preferredLightTheme: ThemeKey }>;
      const savedTheme = parsed.selectedTheme ?? parsed.preferredLightTheme;
      return typeof savedTheme === 'string' && Object.prototype.hasOwnProperty.call(THEMES, savedTheme)
        ? savedTheme
        : DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  };

  const loadInitialFontMode = (key: string, fallback: FontMode): FontMode => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored === 'serif' || stored === 'sans' ? stored : fallback;
    } catch {
      return fallback;
    }
  };

  const themeIds = Object.keys(THEMES) as ThemeKey[];
  const [selectedTheme, setSelectedTheme] = useState<ThemeKey>(DEFAULT_THEME);
  const [isNightTheme, setIsNightTheme] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [standardFont, setStandardFont] = useState<FontMode>('sans');
  const [pagesFont, setPagesFont] = useState<FontMode>('serif');
  const [fontMenuOpen, setFontMenuOpen] = useState(false);
  const [selectedOnly, setSelectedOnly] = useState(home);
  const [activeAuthorRoleFilters, setActiveAuthorRoleFilters] = useState<AuthorRoleFilter[]>([]);
  const [activeTypeFilter, setActiveTypeFilter] = useState<PubType | null>(null);
  const [activeYearFilter, setActiveYearFilter] = useState<YearFilter | null>(null);
  const [activeKeywords, setActiveKeywords] = useState<string[]>([]);
  const [keywordMatchMode, setKeywordMatchMode] = useState<'any' | 'all'>('any');
  const [openFilter, setOpenFilter] = useState<'topics' | 'type' | 'year' | 'role' | null>(null);
  const filterMenusRef = useRef<HTMLDivElement | null>(null);
  const roleMenuRef = useRef<HTMLDivElement | null>(null);
  const [expandedAbstractIds, setExpandedAbstractIds] = useState<string[]>([]);
  const [canHover, setCanHover] = useState<boolean>(false);
  const [openServiceNoteKey, setOpenServiceNoteKey] = useState<string | null>(null);
  const [highlightedPublicationId, setHighlightedPublicationId] = useState<string | null>(null);
  const [showAllNews, setShowAllNews] = useState(false);
  const [showAllPastTalks, setShowAllPastTalks] = useState(false);
  const [tooltipAlign, setTooltipAlign] = useState<'left' | 'right'>('left');

  const currentTheme = selectedTheme;
  const theme = isNightTheme ? NIGHT_THEMES[selectedTheme] : THEMES[selectedTheme];
  const isPages = currentTheme === 'pages';
  const useZineLayout = currentTheme === 'zine' || isPages;
  const fontMode = isPages ? pagesFont : standardFont;
  const setFontMode = isPages ? setPagesFont : setStandardFont;
  const mainText = isPages ? theme.text : isNightTheme ? 'text-slate-300' : 'text-slate-700';
  const secondaryText = isPages ? theme.textMuted : isNightTheme ? 'text-slate-300' : 'text-slate-600';
  const lastIsNightRef = useRef(isNightByTime());

  // 首次渲染与静态 HTML 一致。读完偏好后再允许写回，避免覆盖回访者的设置。
  useEffect(() => {
    setSelectedTheme(loadInitialTheme());
    setStandardFont(loadInitialFontMode('haozeng_font', 'sans'));
    setPagesFont(loadInitialFontMode('haozeng_pages_font', 'serif'));
    setIsNightTheme(isNightByTime());
    setInteractive(true);
  }, []);

  useEffect(() => {
    if (!interactive) return;
    try {
      window.localStorage.setItem('haozeng_theme', JSON.stringify({ selectedTheme }));
    } catch {
      // ignore
    }
  }, [interactive, selectedTheme]);

  useEffect(() => {
    if (!interactive) return;
    try {
      window.localStorage.setItem(isPages ? 'haozeng_pages_font' : 'haozeng_font', fontMode);
    } catch {
      // ignore
    }
  }, [interactive, fontMode, isPages]);

  useEffect(() => {
    const maybeSwitchTheme = () => {
      const isNightNow = isNightByTime();
      if (isNightNow === lastIsNightRef.current) return;
      lastIsNightRef.current = isNightNow;
      setIsNightTheme(isNightNow);
    };

    const id = window.setInterval(maybeSwitchTheme, 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!openFilter) return;
    const menuRef = openFilter === 'role' ? roleMenuRef : filterMenusRef;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (menuRef.current?.contains(target)) return;
      setOpenFilter(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      menuRef.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
      setOpenFilter(null);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openFilter]);

  const toggleType = (type: PubType) => {
    const nextType = activeTypeFilter === type ? null : type;
    setActiveTypeFilter(nextType);
    if (nextType) setActiveYearFilter(null);
  };

  const clearFilters = () => {
    setSelectedOnly(home);
    setActiveAuthorRoleFilters([]);
    setActiveTypeFilter(null);
    setActiveYearFilter(null);
    setActiveKeywords([]);
    setKeywordMatchMode('any');
    setOpenFilter(null);
  };

  useEffect(() => {
    const mql = window.matchMedia('(hover: hover) and (pointer: fine)');
    const lg = window.matchMedia('(min-width: 1024px)');
    const update = () => setCanHover(mql.matches && lg.matches);
    update();
    mql.addEventListener('change', update);
    lg.addEventListener('change', update);
    return () => {
      mql.removeEventListener('change', update);
      lg.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (canHover) {
      setOpenServiceNoteKey(null);
    }
  }, [canHover]);
  const applyTheme = (nextTheme: ThemeKey) => {
    setSelectedTheme(nextTheme);
  };

  const toggleDayNightTheme = () => {
    // 只在跨过日夜分界时自动切换，手动操作不改变计时器记录的时段。
    setIsNightTheme(prev => !prev);
  };

  const cycleTheme = () => {
    const currentIndex = themeIds.indexOf(selectedTheme);
    const nextTheme = themeIds[(currentIndex + 1) % themeIds.length];
    applyTheme(nextTheme);
  };

  const cycleFontMode = () => {
    setFontMode(prev => (prev === 'sans' ? 'serif' : 'sans'));
  };

  const publicationMatchesAuthorRole = (
    pub: typeof HAO_DATA.publications[number],
    role: AuthorRoleFilter
  ) => {
    if (role === 'first') {
      // 署名第一由作者顺序确定；其他共同一作以显式名单为准。
      return pub.authors.split(',')[0].trim() === 'Hao Zeng'
        || (pub.firstAuthors?.includes('Hao Zeng') ?? false);
    }
    return pub.correspondingAuthors?.includes('Hao Zeng') ?? false;
  };

  const filterPublicationsByAuthorRoles = (
    publications: typeof HAO_DATA.publications
  ) => {
    if (activeAuthorRoleFilters.length === 0) {
      return publications;
    }
    return publications.filter(pub =>
      activeAuthorRoleFilters.some(role => publicationMatchesAuthorRole(pub, role))
    );
  };

  const publicationsAfterAuthorRoles = useMemo(
    () => filterPublicationsByAuthorRoles(HAO_DATA.publications),
    [activeAuthorRoleFilters, HAO_DATA.publications]
  );

  const publicationsAfterRightFilters = useMemo(() => {
    let publications = publicationsAfterAuthorRoles;

    if (selectedOnly) {
      publications = publications.filter(p => p.selected);
    }

    if (activeTypeFilter) {
      publications = publications.filter(p => p.type === activeTypeFilter);
    }

    if (activeYearFilter) {
      if (activeYearFilter === 'before 2024') {
        publications = publications.filter(p => Number(p.year) < 2024);
      } else {
        publications = publications.filter(p => p.year === activeYearFilter);
      }
    }

    return publications;
  }, [publicationsAfterAuthorRoles, selectedOnly, activeTypeFilter, activeYearFilter]);

  const publicationsAfterYearAndTopics = useMemo(() => {
    let publications = publicationsAfterAuthorRoles;

    if (activeYearFilter) {
      if (activeYearFilter === 'before 2024') {
        publications = publications.filter(p => Number(p.year) < 2024);
      } else {
        publications = publications.filter(p => p.year === activeYearFilter);
      }
    }

    if (activeKeywords.length > 0) {
      publications = publications.filter(p => {
        if (!p.keywords || p.keywords.length === 0) return false;
        if (keywordMatchMode === 'all') {
          return activeKeywords.every(k => p.keywords!.includes(k));
        }
        return p.keywords.some(k => activeKeywords.includes(k));
      });
    }

    return publications;
  }, [publicationsAfterAuthorRoles, activeYearFilter, activeKeywords, keywordMatchMode]);

  const authorRoleCounts = useMemo(() => {
    let publications = HAO_DATA.publications;

    if (activeYearFilter) {
      if (activeYearFilter === 'before 2024') {
        publications = publications.filter(p => Number(p.year) < 2024);
      } else {
        publications = publications.filter(p => p.year === activeYearFilter);
      }
    }

    if (activeTypeFilter) {
      publications = publications.filter(p => p.type === activeTypeFilter);
    }

    if (selectedOnly) {
      publications = publications.filter(p => p.selected);
    }

    return {
      first: publications.filter(p => publicationMatchesAuthorRole(p, 'first')).length,
      corresponding: publications.filter(p => publicationMatchesAuthorRole(p, 'corresponding')).length,
    };
  }, [HAO_DATA.publications, activeYearFilter, activeTypeFilter, selectedOnly]);

  const selectedAllCounts = useMemo(() => {
    let publications = publicationsAfterYearAndTopics;

    if (activeTypeFilter) {
      publications = publications.filter(p => p.type === activeTypeFilter);
    }

    return {
      selected: publications.filter(p => p.selected).length,
      all: publications.length,
    };
  }, [publicationsAfterYearAndTopics, activeTypeFilter]);

  const typeCounts = useMemo(() => {
    let publications = publicationsAfterYearAndTopics;

    if (selectedOnly) {
      publications = publications.filter(p => p.selected);
    }

    const counts: Record<PubType, number> = {
      Journal: 0,
      Conference: 0,
      'Working Paper': 0,
      Software: 0,
      Patent: 0,
    };

    publications.forEach(p => {
      counts[p.type] += 1;
    });

    return counts;
  }, [publicationsAfterYearAndTopics, selectedOnly]);

  const availableKeywords = useMemo(() => {
    const set = new Set<string>();
    publicationsAfterRightFilters.forEach(p => (p.keywords ?? []).forEach(k => set.add(k)));
    return Array.from(set).sort();
  }, [publicationsAfterRightFilters]);

  useEffect(() => {
    setActiveKeywords(prev => {
      const next = prev.filter(k => availableKeywords.includes(k));
      return next.length === prev.length ? prev : next;
    });
  }, [availableKeywords]);

  // 筛选论文（包含 topic 筛选）
  const filteredPublications = useMemo(() => {
    let publications = publicationsAfterRightFilters;

    if (activeKeywords.length > 0) {
      publications = publications.filter(p => {
        if (!p.keywords || p.keywords.length === 0) return false;
        if (keywordMatchMode === 'all') {
          return activeKeywords.every(k => p.keywords!.includes(k));
        }
        return p.keywords.some(k => activeKeywords.includes(k));
      });
    }

    return publications;
  }, [publicationsAfterRightFilters, activeKeywords, keywordMatchMode]);

  // 显示的论文列表 - 显示所有符合筛选条件的论文
  const displayedPublications = useMemo(() => {
    return [...filteredPublications].sort((a, b) => {
      const yearDiff = Number(b.year) - Number(a.year);
      if (yearDiff !== 0) return yearDiff;
      const monthDiff = Number(b.month ?? 0) - Number(a.month ?? 0);
      if (monthDiff !== 0) return monthDiff;
      return b.id.localeCompare(a.id);
    });
  }, [filteredPublications]);

  const pubById = useMemo(() => {
    return new Map(HAO_DATA.publications.map(p => [p.id, p] as const));
  }, [HAO_DATA.publications]);

  const allPublicationsSorted = useMemo(() => {
    return [...HAO_DATA.publications].sort((a, b) => {
      const yearDiff = Number(b.year) - Number(a.year);
      if (yearDiff !== 0) return yearDiff;
      const monthDiff = Number(b.month ?? 0) - Number(a.month ?? 0);
      if (monthDiff !== 0) return monthDiff;
      // String comparison for ID as fallback
      return b.id.localeCompare(a.id);
    });
  }, [HAO_DATA.publications]);

  const pubNoById = useMemo(() => {
    const out = new Map<string, number>();
    const total = allPublicationsSorted.length;
    allPublicationsSorted.forEach((p, idx) => {
      out.set(p.id, total - idx);
    });
    return out;
  }, [allPublicationsSorted]);

  const pubIdByNo = useMemo(() => {
    const out = new Map<number, string>();
    const total = allPublicationsSorted.length;
    allPublicationsSorted.forEach((p, idx) => {
      out.set(total - idx, p.id);
    });
    return out;
  }, [allPublicationsSorted]);

  const jumpTimer = useRef<number>();
  const inFlight = useRef(0);
  const jumpToPublication = (publicationId: string) => {
    const serial = ++inFlight.current;
    window.clearTimeout(jumpTimer.current);
    const publications = document.getElementById('publications');
    publications?.setAttribute('data-jumping', '');
    setHighlightedPublicationId(publicationId);
    setSelectedOnly(false);
    setActiveTypeFilter(null);
    setActiveYearFilter(null);
    setActiveAuthorRoleFilters([]);
    setActiveKeywords([]);
    setKeywordMatchMode('any');
    setOpenFilter(null);
    setMobileMenuOpen(false);

    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      if (serial !== inFlight.current) return;
      const id = `pub-${publicationId}`;
      const target = document.getElementById(id);
      if (!target) {
        publications?.removeAttribute('data-jumping');
        setHighlightedPublicationId(null);
        return;
      }
      if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
      const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: instant ? 'instant' : 'smooth', block: 'start' });
      target.focus({preventScroll: true});
      const releaseHover = () => {
        if (serial === inFlight.current) publications?.removeAttribute('data-jumping');
      };
      // 滚动时鼠标会经过多篇论文，恢复手动移动后再允许悬停展开。
      window.addEventListener('pointermove', releaseHover, {once: true, passive: true});
      jumpTimer.current = window.setTimeout(() => {
        if (serial !== inFlight.current) return;
        setHighlightedPublicationId(null);
      }, 2600);
    }));
  };

  useEffect(() => {
    if (!interactive) return;
    const hash = window.location.hash;
    if (hash && document.getElementById(hash.slice(1))?.tagName === 'SECTION') {
      const go = () => {
        if (window.location.hash === hash) {
          document.getElementById(hash.slice(1))?.scrollIntoView({behavior: 'instant',block: 'start'});
        }
      };
      document.fonts.ready.then(() => requestAnimationFrame(go));
      window.addEventListener('load', go, {once: true});
      return () => window.removeEventListener('load', go);
    }
    if (hash.startsWith('#pub-') && pubById.has(hash.slice(5))) {
      jumpToPublication(hash.slice(5));
    }
  }, [interactive]);

  const abstractPanelClass = isPages ? theme.bgAlt : isNightTheme
    ? 'bg-slate-900/70'
    : currentTheme === 'brutal'
      ? 'bg-yellow-50'
      : currentTheme === 'mint'
        ? 'bg-emerald-50/80'
        : currentTheme === 'lab'
          ? 'bg-sky-50/80'
          : 'bg-stone-50';
  const abstractTextClass = isPages ? theme.text : secondaryText;
  const publicationLinkColor = !isNightTheme && currentTheme === 'brutal' ? theme.text
    : !isNightTheme && currentTheme === 'mint' ? 'text-emerald-800' : theme.accent;

  const getPublicationTags = (pub: Publication) => {
    const tags = [...(pub.tag ?? [])];
    for (const rule of TOP_VENUE_RULES) {
      if (rule.type && pub.type !== rule.type) continue;
      if (rule.patterns.some(pattern => pattern.test(pub.venue))) {
        tags.push(rule.label);
      }
    }
    return Array.from(new Set(tags.map(tag => tag.trim()).filter(Boolean)));
  };

  // 悬浮窗较宽时，若右侧空间不足则改为向左展开，避免溢出视口。
  const updateTooltipAlign = (element: HTMLElement) => {
    if (!canHover) return;
    const rect = element.getBoundingClientRect();
    const fitsLeft = window.innerWidth - rect.left >= TIP_MAX_WIDTH + 16;
    const fitsRight = rect.right >= TIP_MAX_WIDTH + 16;
    setTooltipAlign(!fitsLeft && fitsRight ? 'right' : 'left');
  };

  const renderCitations = (publicationIds: string[], leading?: boolean, individual = false) => {
    const pubs = publicationIds
      .map((pid) => {
        const pub = pubById.get(pid);
        const no = pubNoById.get(pid);
        if (!pub || !no) return null;
        return { pid, no, pub };
      })
      .filter(Boolean) as Array<{ pid: string; no: number; pub: NonNullable<ReturnType<typeof pubById.get>> }>;

    if (pubs.length === 0) return null;

    pubs.sort((a, b) => a.no - b.no);

    const segments: Array<{ startNo: number; endNo: number; pubs: typeof pubs }> = [];
    for (const item of pubs) {
      const last = segments[segments.length - 1];
      if (!last) {
        segments.push({ startNo: item.no, endNo: item.no, pubs: [item] });
        continue;
      }
      if (!individual && item.no === last.endNo + 1) {
        last.endNo = item.no;
        last.pubs.push(item);
        continue;
      }
      segments.push({ startNo: item.no, endNo: item.no, pubs: [item] });
    }

    return (
      <span className={`${leading ? '' : 'ml-2 '}inline-flex flex-wrap items-baseline ${individual ? 'gap-1' : ''}`}>
        {!individual && <span className={`text-sm font-semibold ${theme.textMuted} font-sans`}>[</span>}
        {segments.map((seg, i) => {
          const label = individual ? `[${seg.startNo}]` : seg.startNo === seg.endNo ? `${seg.startNo}` : `${seg.startNo}-${seg.endNo}`;
          const targetId = pubIdByNo.get(seg.startNo) ?? seg.pubs[0]?.pid;
          if (!targetId) return null;

          const fallbackTitle = seg.pubs.map((x) => `${x.no}. ${x.pub.title} (${x.pub.venue}, ${x.pub.year})`).join('\n');

          return (
            <span key={`${seg.startNo}-${seg.endNo}`} className="inline-flex items-baseline">
              {i > 0 && !individual && <span className={`text-sm font-semibold ${theme.textMuted} font-sans mr-1`}>,</span>}
              <span
                className={canHover ? 'group relative inline-flex' : undefined}
                title={!canHover ? fallbackTitle : undefined}
              >
                <a
                  href={publicationLink(targetId)}
                  aria-label={seg.pubs[0].pub.title}
                  onClick={event => {
                    if (!home || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    jumpToPublication(targetId);
                  }}
                  onMouseEnter={(event) => updateTooltipAlign(event.currentTarget)}
                  className={`text-sm font-semibold ${theme.textMuted} hover:${theme.accent} transition-colors font-sans`}
                >
                  {label}
                </a>
                {canHover && (
                  <span
                    className={`pointer-events-none absolute ${tooltipAlign === 'right' ? 'right-0' : 'left-0'} top-full mt-2 hidden group-hover:block z-20 ${theme.cardBg} border ${theme.border} shadow-sm rounded-xl px-4 py-3 text-sm leading-relaxed ${theme.text} min-w-[280px] max-w-2xl whitespace-normal`}
                  >
                    {seg.pubs.map((x) => (
                      <span key={x.pid} className="block space-y-0.5">
                        <span className="block font-semibold">
                          [{x.no}] {x.pub.title}
                        </span>
                        <span className={`block ${theme.textMuted}`}>
                          {x.pub.venue} ({x.pub.year})
                        </span>
                        <span className={`block ${theme.textMuted} text-xs`}>{x.pub.authors}</span>
                        <span className="block h-2" />
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </span>
          );
        })}
        {!individual && <span className={`text-sm font-semibold ${theme.textMuted} font-sans`}>]</span>}
      </span>
    );
  };

  const featuredBlogPost = SHOW_BLOG_ENTRY ? HAO_DATA.blog[0] : undefined;

  // 导航项
  const navItems = [
    { label: 'About', href: '#about' },
    { label: 'News', href: '#news' },
    { label: 'Research', href: '#research' },
    { label: 'Publications', href: '#publications' },
    { label: 'Teaching', href: '#teaching' },
    { label: 'Seminar', href: '#seminar' },
    { label: 'Talks', href: '#talks' },
    { label: 'Service', href: '#service' },
    { label: 'Awards', href: '#awards' },
  ];

  const chineseLabels: Record<PagePath, string> = {
    '/': 'English', '/zh/': '中文主页', '/news/': '新闻', '/research/': '研究方向',
    '/publications/': '论文', '/teaching/': '教学与研讨班', '/talks/': '学术报告',
  };
  const directory = pagePaths.map(href => ({ href, label: chinese ? chineseLabels[href] : pages[href].label }));
  const navigation = home ? navItems : directory;
  const sectionTitle = (href: PagePath, label: string, className: string) => home ? (
    <h2 className={className}>
      <a href={href} className="inline-flex items-baseline gap-2 hover:underline underline-offset-4">
        {label}<ArrowUpRight size={17} className={theme.accent} aria-hidden="true" />
      </a>
    </h2>
  ) : <h1 className={className}>{label}</h1>;

  const todayKey = (() => {
    if (!interactive) return builtOn;
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  })();

  const filterTriggerClass = `px-2 min-[360px]:px-3 py-1.5 rounded-full text-xs transition-all border ${theme.border} ${theme.textMuted} ${theme.cardBg} hover:border-slate-400 inline-flex items-center gap-2`;
  const renderMobileFilter = <T extends string,>(
    name: 'type' | 'year', options: readonly T[], active: T | null,
    label: (value: T) => string, onSelect: (value: T) => void, counts?: Record<T, number>,
  ) => (
    <div className="relative min-w-0 md:hidden">
      <button
        type="button"
        className={`${filterTriggerClass} max-w-full`}
        aria-label={`Filter by ${name}${active ? `: ${label(active)}` : ''}`}
        aria-expanded={openFilter === name}
        onClick={() => setOpenFilter(prev => prev === name ? null : name)}
      >
        <span className="truncate">{active ? label(active) : `select ${name}`}</span>
        <span className="text-[10px]" aria-hidden="true">▾</span>
      </button>
      {openFilter === name && (
        <div className={`absolute mt-2 z-50 rounded-xl border ${theme.border} ${theme.cardBg} shadow-lg p-2 ${name === 'year' ? 'right-0 w-36' : 'left-1/2 -translate-x-1/2 w-48'}`}>
          {options.map(value => (
            <button
              key={value}
              type="button"
              aria-pressed={active === value}
              className={`block w-full rounded-lg px-2 py-3 text-left text-xs ${active === value ? `${theme.accentBg} text-white` : `${theme.textMuted} hover:bg-slate-500/10`}`}
              onClick={() => {
                onSelect(value);
                setOpenFilter(null);
              }}
            >
              {label(value)}{counts && ` (${counts[value]})`}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const authorRoles = [
    { id: 'first', label: 'First / Co-first', count: authorRoleCounts.first },
    { id: 'corresponding', label: 'Corresponding', count: authorRoleCounts.corresponding },
  ] as const;
  const roleLabel = activeAuthorRoleFilters.length === 0
    ? 'select role'
    : activeAuthorRoleFilters.length === 2 ? '2 roles'
    : authorRoles.find(role => role.id === activeAuthorRoleFilters[0])?.label;
  const toggleRole = (role: AuthorRoleFilter) => {
    setActiveAuthorRoleFilters(prev => prev.includes(role)
      ? prev.filter(value => value !== role)
      : [...prev, role]);
  };

  const newsLimit = 5;
  const visibleNews = !home || showAllNews ? HAO_DATA.news : HAO_DATA.news.slice(0, newsLimit);
  const visibleTalks = HAO_DATA.talks.filter(talk => talk.show !== false);
  const isUpcoming = (talk: typeof visibleTalks[number]) => talk.date.slice(-10) >= todayKey;
  const upcomingTalks = visibleTalks.filter(isUpcoming);
  const pastTalks = visibleTalks.filter(talk => !isUpcoming(talk));
  const visiblePastTalks = !home || showAllPastTalks ? pastTalks : pastTalks.slice(0, 5);
  const hiddenPastTalkCount = Math.max(0, pastTalks.length - visiblePastTalks.length);

  const renderTalkDate = (date: string) => {
    const [start, end] = date.split('/');
    if (!end) return <time dateTime={start}>{start}</time>;
    const shortEnd = start.slice(0, 7) === end.slice(0, 7) ? end.slice(-2) : end;
    return (
      <>
        <time dateTime={start}>{start}</time>–<time dateTime={end}>{shortEnd}</time>
        <span className="ml-2 text-xs font-normal sm:ml-0 sm:block">Conference dates</span>
      </>
    );
  };

  const renderTalkTimeline = (talks: typeof visibleTalks) => (
    <div className={`space-y-0 border-l ${theme.border} ml-3`}>
      {talks.map((talk) => (
        <div key={talk.id} className="relative pl-8 pb-8 last:pb-0">
          <div className={`absolute left-[-5px] top-1.5 h-2.5 w-2.5 rounded-full ${theme.accentBg} ring-4 ${isPages ? (isNightTheme ? 'ring-[#191C1F]' : 'ring-[#FBFAF7]') : isNightTheme ? 'ring-[#1E293B]' : currentTheme === 'lab' ? 'ring-slate-100' : currentTheme === 'mint' ? 'ring-[#EDF3FF]' : currentTheme === 'brutal' ? 'ring-white' : 'ring-[#F5F3ED]'}`}></div>
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
            <span className={`text-sm font-bold ${theme.textMuted} sm:w-32 shrink-0 font-sans tabular-nums`}>{renderTalkDate(talk.date)}</span>
            <div>
              <h4 className={`text-lg font-bold ${theme.text}`}>{talk.title}</h4>
              <div className={`flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm ${theme.textMuted}`}>
                <span>{talk.type}</span>
                <span>@ {talk.venue}</span>
                <span className="flex items-center gap-1"><MapPin size={12} /> {talk.location}</span>
              </div>
              {!home && talk.summary && <p className={`mt-2 max-w-3xl leading-relaxed ${mainText}`}>{talk.summary}</p>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div data-theme={currentTheme} data-mode={isNightTheme ? 'dark' : 'light'} className={`min-h-screen ${theme.bg} ${theme.text} transition-colors duration-500`}>
      <style>{PUBLICATION_STYLES}</style>
      {/* 导航栏 - 参考项目的简洁风格 */}
      <nav aria-label={chinese ? '站内导航' : 'Main'} className={`sticky top-0 z-40 w-full border-b ${theme.border} ${theme.navBg} backdrop-blur-md transition-colors duration-300`}>
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <a href={home ? '#about' : '/'} className="flex min-w-0 items-center gap-2 group">
            <span className={`whitespace-nowrap text-base sm:text-lg font-bold font-serif ${theme.text}`}>
              {HAO_DATA.profile.name} <span className={theme.textMuted}>{HAO_DATA.profile.cnName}</span>
            </span>
          </a>

          {/* 桌面导航 */}
          <div className="section-links hidden lg:flex items-center gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {navigation.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-current={path === item.href ? 'page' : undefined}
                  className={`text-sm font-medium ${path === item.href ? theme.accent + ' underline underline-offset-4' : theme.textMuted} hover:${theme.text} transition-colors`}
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* 主题切换 */}
            <div
              className="relative"
              onMouseEnter={() => setThemeMenuOpen(true)}
              onMouseLeave={() => setThemeMenuOpen(false)}
            >
              <button
                onClick={cycleTheme}
                className={`p-2 rounded-full hover:bg-slate-500/10 transition-colors ${theme.textMuted}`}
                title="切换样式"
              >
                <Palette size={18} />
              </button>
              {themeMenuOpen && (
                <div className={`absolute top-full right-0 mt-2 w-28 ${theme.cardBg} border ${theme.border} rounded-lg shadow-xl p-1 z-50`}>
                  {Object.values(THEMES).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => { applyTheme(t.id as ThemeKey); setThemeMenuOpen(false); }}
                      className={`w-full text-left px-3 py-2 text-sm rounded-md flex items-center justify-between
                        ${currentTheme === t.id ? `${theme.highlight} ${theme.text}` : `${theme.textMuted} hover:bg-slate-500/5`}`}
                    >
                      {t.name}
                      {currentTheme === t.id && <Check size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 字体切换 */}
            <div
              className="relative"
              onMouseEnter={() => setFontMenuOpen(true)}
              onMouseLeave={() => setFontMenuOpen(false)}
            >
              <button
                onClick={cycleFontMode}
                className={`p-2 rounded-full hover:bg-slate-500/10 transition-colors ${theme.textMuted}`}
                title="切换字体"
                aria-label="切换字体"
              >
                <Type size={18} />
              </button>
              {fontMenuOpen && (
                <div className={`absolute top-full right-0 mt-2 w-32 ${theme.cardBg} border ${theme.border} rounded-lg shadow-xl p-1 z-50`}>
                  {FONT_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => { setFontMode(option.id); setFontMenuOpen(false); }}
                      className={`w-full text-left px-3 py-2 text-sm rounded-md flex items-center justify-between
                        ${fontMode === option.id ? `${theme.highlight} ${theme.text}` : `${theme.textMuted} hover:bg-slate-500/5`}`}
                    >
                      {option.name}
                      {fontMode === option.id && <Check size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleDayNightTheme}
              className={`p-2 rounded-full hover:bg-slate-500/10 transition-colors ${theme.textMuted}`}
              title={isNightTheme ? '切换到白天' : '切换到夜色'}
              aria-label={isNightTheme ? '切换到白天' : '切换到夜色'}
              aria-pressed={isNightTheme}
            >
              {isNightTheme ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {featuredBlogPost && (
              <>
                <span className={`h-5 w-px border-l ${theme.border} opacity-70`} aria-hidden="true" />
                <a
                  href={`${import.meta.env.BASE_URL}blog/list.html`}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${theme.border} ${theme.cardBg} ${theme.text} hover:${theme.accent} transition-colors`}
                >
                  Blog
                  <ExternalLink size={14} />
                </a>
              </>
            )}
          </div>

          {/* 移动端菜单按钮 */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              onClick={cycleTheme}
              className={`p-2 ${theme.textMuted}`}
              title="切换样式"
              aria-label="切换样式"
            >
              <Palette size={20} />
            </button>
            <button
              onClick={cycleFontMode}
              className={`p-2 ${theme.textMuted}`}
              title="切换字体"
              aria-label="切换字体"
            >
              <Type size={20} />
            </button>
            <button
              type="button"
              onClick={toggleDayNightTheme}
              className={`p-2 ${theme.textMuted}`}
              title={isNightTheme ? '切换到白天' : '切换到夜色'}
              aria-label={isNightTheme ? '切换到白天' : '切换到夜色'}
              aria-pressed={isNightTheme}
            >
              {isNightTheme ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              className={`p-2 ${theme.textMuted}`}
              aria-label={chinese ? '站内导航' : 'Menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
            {featuredBlogPost && (
              <a
                href={`${import.meta.env.BASE_URL}blog/list.html`}
                className={`ml-1 inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold ${theme.border} ${theme.cardBg} ${theme.text}`}
              >
                Blog
                <ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>

        {/* 移动端菜单 */}
        {mobileMenuOpen && (
          <div className={`lg:hidden ${theme.bg} border-b ${theme.border} px-4 py-4 space-y-2`}>
            {navigation.map((item) => (
              <a
                key={item.label}
                href={item.href}
                aria-current={path === item.href ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`block py-2 ${theme.textMuted} hover:${theme.text}`}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </nav>

      <main>
        {chinese && <ChineseProfile publications={allPublicationsSorted} theme={theme} />}
        {path === '/research/' && <ResearchDirectory publications={allPublicationsSorted} theme={theme} />}
        {/* Hero 区域 - 参考项目的左右布局 */}
        {home && (useZineLayout ? (
          <section id="about" className={`relative overflow-hidden border-b ${theme.border} pt-12 pb-16 lg:pt-24 lg:pb-20`}>
            <>
              <div className="hero-art absolute inset-0" aria-hidden="true">
                <img
                  src={isNightTheme ? ZINE_HERO_IMAGES.dark : ZINE_HERO_IMAGES.light}
                  alt=""
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              </div>
              <div
                className={`absolute inset-0 ${isPages ? 'pages-veil' : isNightTheme
                  ? 'bg-gradient-to-r from-[#211F1A]/28 via-[#211F1A]/12 to-transparent'
                  : 'bg-gradient-to-r from-[#F3EAD7]/18 via-[#F3EAD7]/8 to-transparent'
                  }`}
                aria-hidden="true"
              />
              <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl space-y-6 lg:max-w-[52rem]">
                  <div className="flex items-start gap-5 sm:gap-6">
                    <div className="relative hidden h-20 w-20 shrink-0 sm:block sm:h-36 sm:w-36 lg:h-40 lg:w-40">
                      <div className={`absolute inset-0 rounded-full ${theme.cardBg} border ${theme.border}`}></div>
                      <img
                        src={HAO_DATA.profile.avatarUrl}
                        alt={HAO_DATA.profile.name}
                        className={`relative h-full w-full rounded-full border-2 ${theme.border} object-cover shadow-lg`}
                      />
                    </div>
                    <div className="min-w-0 pt-1">
                      <h1 className={`text-3xl lg:text-4xl font-bold font-serif ${theme.text} tracking-tight mb-2 flex flex-col gap-1`}>
                        <span>{HAO_DATA.profile.name}</span>
                        <span className={`text-xl lg:text-2xl font-normal ${theme.textMuted}`}><span lang="zh-Hans">{HAO_DATA.profile.cnName}</span> · {familyNameFirst}</span>
                      </h1>
                      <p className={`text-base sm:text-lg ${theme.textMuted} flex items-center gap-2`}>
                        <GraduationCap size={18} />
                        {HAO_DATA.profile.title}
                      </p>
                      <p className={`text-sm sm:text-base ${theme.textMuted} flex items-start gap-2 mt-1`}>
                        <MapPin size={18} className="mt-0.5 shrink-0" />
                        {HAO_DATA.profile.university}
                      </p>
                    </div>
                  </div>

                  <p
                    className={`max-w-3xl text-base leading-relaxed text-justify-hyphen ${mainText}`}
                    dangerouslySetInnerHTML={{
                      __html: HAO_DATA.profile.description.replace(
                        /\*\*(.*?)\*\*/g,
                        `<strong class="font-bold ${theme.text}">$1</strong>`
                      )
                    }}
                  />

                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={HAO_DATA.profile.googleScholar}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 px-4 py-2 ${theme.cardBg} border ${theme.border} rounded-lg text-sm font-medium ${theme.textMuted} hover:${theme.text} hover:border-slate-400 transition-all`}
                    >
                      <BookOpen size={16} /> Google Scholar
                    </a>
                    <a
                      href={HAO_DATA.profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 px-4 py-2 ${theme.cardBg} border ${theme.border} rounded-lg text-sm font-medium ${theme.textMuted} hover:${theme.text} hover:border-slate-400 transition-all`}
                    >
                      <Github size={16} /> GitHub
                    </a>
                    <a
                      href={`mailto:${HAO_DATA.profile.email}`}
                      className={`inline-flex items-center gap-2 px-4 py-2 ${theme.cardBg} border ${theme.border} rounded-lg text-sm font-medium ${theme.textMuted} hover:${theme.text} hover:border-slate-400 transition-all`}
                    >
                      <Mail size={16} /> Email
                    </a>
                    <a href="/zh/" lang="zh-Hans" className={`self-center px-2 text-sm hover:underline ${theme.accent}`}>中文主页</a>
                  </div>

                  <div className={`pt-6 border-t ${theme.border}`}>
                    <h3 className={`text-sm font-semibold ${theme.textMuted} uppercase tracking-wider mb-4`}>
                      Research Interests
                    </h3>
                    <div className="space-y-2">
                      <div className={`text-sm ${theme.textMuted}`}>
                        <span className={`font-semibold ${theme.text}`}>Statistical Machine Learning:</span>{' '}
                        Model Free Predictive Inference, Conformal Prediction, Transfer Learning
                      </div>
                      <div className={`text-sm ${theme.textMuted}`}>
                        <span className={`font-semibold ${theme.text}`}>Interdisciplinary Research:</span>{' '}
                        Large Language Models, Spatial Statistics, Econometrics, and Biostatistics
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <p className={`pointer-events-none absolute bottom-8 right-8 z-10 hidden max-w-md text-right text-sm italic leading-relaxed lg:block ${isPages ? theme.textMuted : isNightTheme ? 'text-[#F2E7D4]/35' : 'text-[#25231F]/35'}`}>
                {STATISTICS_QUOTE}
              </p>
            </>
          </section>
        ) : (
          <section id="about" className="pt-12 pb-16 lg:pt-24 lg:pb-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row gap-12 items-start">
                {/* 头像列 */}
                <div className="w-full lg:w-1/3 flex justify-center lg:justify-start">
                  <div className="relative w-64 h-64 lg:w-80 lg:h-80">
                    {currentTheme === 'brutal' ? (
                      <>
                        <div className="absolute inset-0 bg-blue-600 border-4 border-black rounded-2xl -rotate-6 transform translate-x-2 translate-y-2"></div>
                        <div className="absolute inset-0 bg-red-500 border-4 border-black rounded-2xl rotate-3 transform -translate-x-2 translate-y-1"></div>
                        <div className="absolute inset-0 bg-yellow-300 border-4 border-black rounded-2xl -rotate-1 transform"></div>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className="text-4xl font-black text-black">*</span>
                        </div>
                      </>
                    ) : (
                      <div className={`absolute inset-0 ${theme.bgAlt} rounded-2xl rotate-3 transform`}></div>
                    )}
                    <img
                      src={HAO_DATA.profile.avatarUrl}
                      alt={HAO_DATA.profile.name}
                      className={`relative w-full h-full object-cover rounded-2xl shadow-lg border ${theme.border}`}
                    />
                  </div>
                </div>

                {/* 信息列 */}
                <div className="w-full lg:w-2/3 space-y-6">
                  <div>
                  <h1 className={`${useZineLayout ? 'text-3xl lg:text-4xl' : 'text-4xl lg:text-5xl'} font-bold font-serif ${theme.text} tracking-tight mb-2 flex flex-col gap-1`}>
                    <span>{HAO_DATA.profile.name}</span>
                    <span className={`text-2xl lg:text-3xl font-normal ${theme.textMuted}`}><span lang="zh-Hans">{HAO_DATA.profile.cnName}</span> · {familyNameFirst}</span>
                  </h1>
                  {/* 座右铭 - 弱化颜色 */}
                  {!useZineLayout && (
                    <p className={`text-base italic ${isNightTheme ? 'text-slate-500' : 'text-slate-400'} mb-3`}>
                      {STATISTICS_QUOTE}
                    </p>
                  )}
                  <p className={`${useZineLayout ? 'text-base sm:text-lg' : 'text-xl'} ${theme.textMuted} flex items-center gap-2`}>
                    <GraduationCap size={useZineLayout ? 18 : 20} />
                    {HAO_DATA.profile.title}
                  </p>
                  <p className={`${useZineLayout ? 'text-sm sm:text-base' : 'text-lg'} ${theme.textMuted} flex items-start gap-2 mt-1`}>
                    <MapPin size={18} className="mt-0.5 shrink-0" />
                    {HAO_DATA.profile.university}
                  </p>
                </div>

                <p
                  className={`${useZineLayout ? 'basis-full text-base max-w-3xl' : 'text-lg max-w-3xl'} leading-relaxed text-justify-hyphen ${mainText}`}
                  dangerouslySetInnerHTML={{
                    __html: HAO_DATA.profile.description.replace(
                      /\*\*(.*?)\*\*/g,
                      `<strong class="font-bold ${theme.text}">$1</strong>`
                    )
                  }}
                />

                {/* 社交链接按钮 */}
                <div className={`${useZineLayout ? 'basis-full' : ''} flex flex-wrap gap-3 pt-2`}>
                  <a
                    href={HAO_DATA.profile.googleScholar}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-4 py-2 ${theme.cardBg} border ${theme.border} rounded-lg text-sm font-medium ${theme.textMuted} hover:${theme.text} hover:border-slate-400 transition-all`}
                  >
                    <BookOpen size={16} /> Google Scholar
                  </a>
                  <a
                    href={HAO_DATA.profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-4 py-2 ${theme.cardBg} border ${theme.border} rounded-lg text-sm font-medium ${theme.textMuted} hover:${theme.text} hover:border-slate-400 transition-all`}
                  >
                    <Github size={16} /> GitHub
                  </a>
                  <a
                    href={`mailto:${HAO_DATA.profile.email}`}
                    className={`inline-flex items-center gap-2 px-4 py-2 ${theme.cardBg} border ${theme.border} rounded-lg text-sm font-medium ${theme.textMuted} hover:${theme.text} hover:border-slate-400 transition-all`}
                  >
                    <Mail size={16} /> Email
                  </a>
                  <a href="/zh/" lang="zh-Hans" className={`self-center px-2 text-sm hover:underline ${theme.accent}`}>中文主页</a>
                </div>

                {/* 研究兴趣标签 */}
                <div className={`${useZineLayout ? 'basis-full' : ''} pt-6 border-t ${theme.border}`}>
                  <h3 className={`text-sm font-semibold ${theme.textMuted} uppercase tracking-wider mb-4`}>
                    Research Interests
                  </h3>
                  <div className="space-y-2">
                    <div className={`text-sm ${theme.textMuted}`}>
                      <span className={`font-semibold ${theme.text}`}>Statistical Machine Learning:</span>{' '}
                      Model Free Predictive Inference, Conformal Prediction, Transfer Learning
                    </div>
                    <div className={`text-sm ${theme.textMuted}`}>
                      <span className={`font-semibold ${theme.text}`}>Interdisciplinary Research:</span>{' '}
                      Large Language Models, Spatial Statistics, Econometrics, and Biostatistics
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        ))}

        {/* News 区域 - 参考项目的时间线风格 */}
        {(home || path === '/news/') && (
        <section id="news" className={`py-16 ${theme.bgAlt} transition-colors duration-300`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {sectionTitle('/news/', 'News', `text-3xl font-bold font-serif ${theme.text} mb-10`)}
            <div id="news-timeline" className={`space-y-0 border-l ${theme.border} ml-3`}>
              {visibleNews.map((item, i) => {
                const { icon: NewsIcon, label } = NEWS_ICONS[item.type];
                return (
                  <div key={i} className="relative pl-8 pb-8 last:pb-0">
                    <span
                      className={`absolute -left-3.5 -top-0.5 flex h-7 w-7 items-center justify-center rounded-full ${theme.bgAlt} ${theme.accent}`}
                      role="img"
                      aria-label={label}
                      title={label}
                    >
                      <NewsIcon size={18} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                      <span className={`text-sm font-bold ${theme.textMuted} min-w-[80px] font-sans`}>{item.date}</span>
                      <p className={`text-base ${mainText}`}>
                        <span
                          dangerouslySetInnerHTML={{
                            __html: item.content.replace(
                              /\*\*(.*?)\*\*/g,
                              `<strong class="font-bold ${theme.text} ${theme.highlight} px-1 rounded-sm">$1</strong>`
                            )
                          }}
                        />
                        {home && item.publicationIds && item.publicationIds.length > 0 && (
                          <span className="ml-2">
                            {renderCitations(item.publicationIds, true, true)}
                          </span>
                        )}
                        {!home && item.publicationIds?.map(id => (
                          <a key={id} href={publicationLink(id)} className={`mt-2 block hover:underline ${theme.accent}`}>
                            {pubById.get(id)?.title}
                          </a>
                        ))}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            {home && HAO_DATA.news.length > newsLimit && (
              <button
                type="button"
                onClick={() => setShowAllNews(prev => !prev)}
                className={`ml-3 mt-5 inline-flex items-center rounded-full border px-4 py-2 text-xs font-bold uppercase transition-all ${theme.border} ${theme.cardBg} ${theme.textMuted} hover:border-slate-400 hover:${theme.text}`}
                aria-controls="news-timeline"
                aria-expanded={showAllNews}
              >
                {showAllNews ? 'Show fewer' : `Show ${HAO_DATA.news.length - newsLimit} more`}
              </button>
            )}
          </div>
        </section>
        )}

        {home && (
        <section id="research" className={`py-10 scroll-mt-16 ${theme.bg} transition-colors duration-300`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {interactive ? <ResearchAtlas publications={allPublicationsSorted} onJump={jumpToPublication} /> : (
              <>
                <h2 className="text-3xl font-bold mb-5">Research</h2>
                {HAO_DATA.research.areas.map(area => (
                  <p key={area.id} className="max-w-3xl mb-3"><strong>{area.title}. </strong>{area.summary}</p>
                ))}
              </>
            )}
            <a href="/research/" className={`inline-flex items-center gap-1 mt-4 font-sans text-sm hover:underline ${theme.accent}`}>
              Research by topic <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </section>
        )}

        {/* Publications 区域 - 参考项目的列表+侧边栏布局 */}
        {(home || path === '/publications/') && (
        <section id="publications" className={`py-16 ${theme.bg} border-t ${theme.border} transition-colors duration-300`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div>
              {/* 论文列表 */}
              <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 md:flex-[0_0_360px]">
                    {sectionTitle('/publications/', 'Publications', `text-3xl font-bold font-serif ${theme.text}`)}
                    <p className={`text-xs ${theme.textMuted} font-sans`}>
                      <span className="inline-flex items-center gap-1" title="First author">
                        <span>†</span> first author/equal contribution
                      </span>
                      ;{' '}
                      <span className="inline-flex items-center gap-1" title="Corresponding author">
                        <Mail size={12} className="inline-block" aria-label="Corresponding author" /> corresponding author
                      </span>
                      ;{' '}
                      <span className="inline-flex items-center gap-1" title="Supervised student">
                        <GraduationCap size={12} className="inline-block" aria-label="Supervised student" /> supervised student
                      </span>
                    </p>
                    <div data-nosnippet="" ref={filterMenusRef} className="filter-menus flex items-center gap-2 pt-2 md:block">
                      <div className="relative inline-block min-w-0">
                        <button
                          type="button"
                          onClick={() => setOpenFilter(prev => prev === 'topics' ? null : 'topics')}
                          aria-expanded={openFilter === 'topics'}
                          className={`${filterTriggerClass} max-md:max-w-full`}
                        >
                          <span className="max-md:truncate">
                            {activeKeywords.length === 0
                              ? 'select topics'
                              : activeKeywords.length === 1
                                ? activeKeywords[0]
                                : `${activeKeywords.length} topics`}
                          </span>
                          <span className="text-[10px]">▾</span>
                        </button>

                        {openFilter === 'topics' && (
                          <div
                            className={`absolute left-0 mt-2 w-72 max-w-[80vw] rounded-xl border ${theme.border} ${theme.cardBg} shadow-lg p-2 z-50`}
                          >
                            <div className="flex items-center justify-between gap-2 px-1 pb-2">
                              <div className={`text-[11px] ${theme.textMuted}`}>Match mode</div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setKeywordMatchMode('any')}
                                  className={`px-2 py-1 rounded-full text-[11px] border ${theme.border} ${keywordMatchMode === 'any' ? `${theme.accentBg} text-white` : `${theme.cardBg} ${theme.textMuted}`}`}
                                  title="Any (union)"
                                >
                                  <span className="inline-flex items-center gap-1">
                                    <Combine size={12} />
                                    Any
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setKeywordMatchMode('all')}
                                  className={`px-2 py-1 rounded-full text-[11px] border ${theme.border} ${keywordMatchMode === 'all' ? `${theme.accentBg} text-white` : `${theme.cardBg} ${theme.textMuted}`}`}
                                  title="All (intersection)"
                                >
                                  <span className="inline-flex items-center gap-1">
                                    <Merge size={12} />
                                    All
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveKeywords([]);
                                    setKeywordMatchMode('any');
                                  }}
                                  disabled={activeKeywords.length === 0 && keywordMatchMode === 'any'}
                                  className={`px-2 py-1 rounded-full text-[11px] border ${theme.border} ${theme.cardBg} ${theme.textMuted} inline-flex items-center gap-1 transition-opacity ${activeKeywords.length === 0 && keywordMatchMode === 'any' ? 'opacity-40 cursor-not-allowed' : 'hover:border-slate-400'}`}
                                  title="Clean topics"
                                >
                                  <RotateCcw size={12} />
                                  Clean
                                </button>
                              </div>
                            </div>

                            <div className="max-h-64 overflow-auto">
                              {availableKeywords.map((k: string) => {
                                const checked = activeKeywords.includes(k);
                                return (
                                  <label
                                    key={k}
                                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-slate-500/10 ${theme.textMuted}`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() =>
                                        setActiveKeywords(prev =>
                                          checked ? prev.filter(x => x !== k) : [...prev, k]
                                        )
                                      }
                                      className="h-3.5 w-3.5"
                                    />
                                    <span className="text-xs">{k}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                      {renderMobileFilter('type', PUBLICATION_TYPES, activeTypeFilter, type => PUB_TYPE_LABELS[type], toggleType, typeCounts)}
                      {renderMobileFilter('year', PUBLICATION_YEARS, activeYearFilter, year => year,
                        year => setActiveYearFilter(prev => prev === year ? null : year))}
                    </div>
                  </div>

                  {/* 筛选器 */}
                  <div data-nosnippet="" className="publication-filter-panel flex min-w-0 flex-col gap-2 md:flex-[1_1_auto] md:items-end">
                    <div className="flex flex-wrap gap-2 font-sans items-center justify-start sm:justify-end">
                      <div ref={roleMenuRef} className="relative md:hidden">
                        <button
                          type="button"
                          className={filterTriggerClass}
                          aria-label={`Filter by author role: ${roleLabel}`}
                          aria-expanded={openFilter === 'role'}
                          onClick={() => setOpenFilter(prev => prev === 'role' ? null : 'role')}
                        >
                          {roleLabel}
                          <span className="text-[10px]" aria-hidden="true">▾</span>
                        </button>
                        {openFilter === 'role' && (
                          <div className={`absolute left-0 mt-2 z-50 w-52 rounded-xl border ${theme.border} ${theme.cardBg} shadow-lg p-2`}>
                            {authorRoles.map(role => (
                              <label key={role.id} className={`flex items-center gap-2 rounded-lg px-2 py-3 text-xs cursor-pointer hover:bg-slate-500/10 ${theme.textMuted}`}>
                                <input
                                  type="checkbox"
                                  checked={activeAuthorRoleFilters.includes(role.id)}
                                  onChange={() => toggleRole(role.id)}
                                  className="h-3.5 w-3.5"
                                />
                                {role.label} ({role.count})
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                      {authorRoles.map(filter => {
                        const active = activeAuthorRoleFilters.includes(filter.id);
                        return (
                          <button
                            key={filter.id}
                            type="button"
                            onClick={() => toggleRole(filter.id)}
                            className={`hidden md:inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-bold uppercase transition-colors border whitespace-nowrap
                              ${active
                                ? `${theme.accentBg} text-white ${theme.border}`
                                : `${theme.cardBg} ${theme.border} ${theme.textMuted} hover:border-slate-400`}`}
                            aria-pressed={active}
                          >
                            {filter.label} ({filter.count})
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => setSelectedOnly(v => !v)}
                        className={`relative inline-flex items-center rounded-full border ${theme.border} ${theme.cardBg} overflow-hidden transition-all`}
                        aria-pressed={selectedOnly}
                        aria-label={`Selected publications only (${selectedAllCounts.selected} of ${selectedAllCounts.all})`}
                        title={selectedOnly ? 'Showing selected publications' : 'Showing all publications'}
                      >
                        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-xs font-bold uppercase tabular-nums md:hidden ${selectedOnly ? `${theme.accentBg} text-white` : theme.textMuted}`}>
                          {selectedOnly ? `Sel (${selectedAllCounts.selected})` : `All (${selectedAllCounts.all})`}
                          <ArrowLeftRight size={13} aria-hidden="true" />
                        </span>
                        <span
                          className={`publication-filter-label hidden md:block px-3 sm:px-4 py-1.5 text-xs font-bold uppercase transition-colors ${selectedOnly ? `${theme.accentBg} text-white` : theme.textMuted}`}
                        >
                          <span className="publication-filter-selected-full">Selected</span>
                          <span className="publication-filter-selected-short">Sel</span> ({selectedAllCounts.selected})
                        </span>
                        <span
                          className={`publication-filter-label hidden md:block px-3 sm:px-4 py-1.5 text-xs font-bold uppercase transition-colors ${selectedOnly ? theme.textMuted : `${theme.accentBg} text-white`}`}
                        >
                          All ({selectedAllCounts.all})
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={clearFilters}
                        className={`px-2 sm:px-3 py-1.5 rounded-full text-xs font-bold uppercase transition-all border ${theme.border} ${theme.cardBg} ${theme.textMuted} hover:border-slate-400 inline-flex items-center gap-1.5 sm:gap-2`}
                        title="Clear filters"
                        aria-label="Clear publication filters"
                      >
                        <RotateCcw size={14} />
                        <span className="publication-filter-clear-text">Clear</span>
                      </button>
                    </div>

                    <div className="hidden md:flex flex-wrap gap-2 font-sans items-center justify-start sm:justify-end">
                      {PUBLICATION_TYPES.map(label => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => toggleType(label)}
                          className={`min-w-9 whitespace-nowrap px-2.5 py-1.5 rounded-full text-xs font-bold uppercase leading-none transition-all
                            ${activeTypeFilter === label
                              ? `${theme.accentBg} text-white shadow-md`
                              : `${theme.cardBg} border ${theme.border} ${theme.textMuted} hover:border-slate-400`}`}
                          title={`${PUB_TYPE_LABELS[label]} (${typeCounts[label]})`}
                          aria-label={`${PUB_TYPE_LABELS[label]} publications, ${typeCounts[label]} items`}
                        >
                          {PUB_TYPE_LABELS[label]} ({typeCounts[label]})
                        </button>
                      ))}
                    </div>

                    <div className="hidden md:flex flex-wrap gap-2 font-sans items-center justify-end">
                      {PUBLICATION_YEARS.map(year => (
                        <button
                          key={year}
                          type="button"
                          onClick={() => setActiveYearFilter(prev => (prev === year ? null : year))}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase transition-all
                            ${activeYearFilter === year
                              ? `${theme.accentBg} text-white shadow-md`
                              : `${theme.cardBg} border ${theme.border} ${theme.textMuted} hover:border-slate-400`}`}
                        >
                          {year}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {displayedPublications.map((pub, idx) => {
                    const pageUrl = pub.url?.startsWith('/pages/') ? pub.url : undefined;
                    const tags = getPublicationTags(pub);
                    return (
                      <div
                        key={pub.id}
                        id={`pub-${pub.id}`}
                        tabIndex={-1}
                        aria-label={pub.title}
                        className={`publication-row group relative pl-4 border-l-2 scroll-mt-24 transition-all duration-500 ${pageUrl ? 'publication-with-preview' : ''} ${highlightedPublicationId === pub.id
                          ? `${theme.accent} bg-current/5 ring-2 ring-current/30 rounded-r-lg`
                          : `${theme.border} hover:border-current`
                          }`}
                      >
                        <div className="publication-main">
                          <h3 className={`text-xl font-semibold ${theme.text} group-hover:${theme.accent} transition-colors`}>
                            <span
                              className={`font-sans font-bold mr-2 ${!selectedOnly && pub.selected ? (isPages ? theme.accent : 'text-[#8B0000]') : theme.textMuted
                                }`}
                            >
                              {displayedPublications.length - idx}.
                            </span>
                            <span className={`inline-block mr-2 px-2 py-0.5 align-middle rounded whitespace-nowrap text-xs font-sans font-bold ${pub.type === 'Conference' ? theme.badgeConf :
                              pub.type === 'Journal' ? theme.badgeJournal :
                                pub.type === 'Software' || pub.type === 'Patent' ? theme.badgeSoft : theme.badgePre
                              }`}>
                              {PUB_TYPE_LABELS[pub.type]}
                            </span>
                            {pub.url && pub.url !== '#' ? (
                              <a
                                href={pub.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`hover:${theme.accent} transition-colors`}
                              >
                                <span>{pub.title}</span>
                                {canHover && <ExternalLink size={16} className="inline-block ml-1" />}
                              </a>
                            ) : (
                              pub.title
                            )}
                          </h3>
                          <div className="publication-meta mt-1 text-sm font-sans">
                            <div className={`publication-authors text-[15px] ${secondaryText}`}>
                              {pub.authors.split(',').map((rawAuthor, i, arr) => {
                                const author = rawAuthor.trim();
                                const isMe = author === 'Hao Zeng';
                                const isFirstAuthor = i === 0 || pub.firstAuthors?.includes(author);
                                const isGuidedStudent = pub.guidedStudents?.includes(author);
                                const isCorrespondingAuthor = pub.correspondingAuthors?.includes(author);

                                return (
                                  <span key={`${author}-${i}`}>
                                    {isMe ? <span className={`font-bold ${theme.text}`}>{author}</span> : author}
                                    {isFirstAuthor && (
                                      <sup className={`ml-0.5 align-super ${theme.textMuted}`} title="First author">†</sup>
                                    )}
                                    {isGuidedStudent && (
                                      <sup className={`ml-0.5 align-super ${theme.textMuted}`} title="Supervised student">
                                        <GraduationCap size={12} className="inline-block" aria-label="Supervised student" />
                                      </sup>
                                    )}
                                    {isCorrespondingAuthor && (
                                      <sup className={`ml-0.5 align-super ${theme.textMuted}`} title="Corresponding author">
                                        <Mail size={12} className="inline-block" aria-label="Corresponding author" />
                                      </sup>
                                    )}
                                    {i < arr.length - 1 ? ', ' : ''}
                                  </span>
                                );
                              })}
                            </div>
                            <span className={`publication-venue ${theme.textMuted}`}>
                              <span className="font-medium italic">{pub.venue}</span>{'\u00a0'}{pub.year}
                            </span>
                          </div>
                          <div className="publication-resources text-sm font-sans">
                            <div className="publication-tags">
                              {tags.map(tag => {
                                const upper = tag.toUpperCase();
                                const isTop = upper.startsWith('TOP');
                                const isAi =
                                  isTop && (upper.includes('TOP AI') || upper.endsWith(' AI') || upper.endsWith('AI'));
                                const topStyle = isTop
                                  ? (isAi
                                    ? (isNightTheme ? NIGHT_TOP_TAG_STYLES[currentTheme].ai : TOP_TAG_STYLES[currentTheme].ai)
                                    : (isNightTheme ? NIGHT_TOP_TAG_STYLES[currentTheme].econometrics : TOP_TAG_STYLES[currentTheme].econometrics))
                                  : null;
                                return (
                                  <span
                                    key={tag}
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border transition-all duration-200 ${topStyle
                                      ? topStyle.pill
                                      : `${theme.cardBg} ${theme.textMuted} ${theme.border} hover:${theme.accent} hover:border-current hover:shadow-sm hover:-translate-y-0.5`
                                      }`}
                                  >
                                    <Tag size={12} className={topStyle ? topStyle.icon : undefined} />
                                    <span>{tag}</span>
                                  </span>
                                );
                              })}
                              {pub.keywords?.map(k => (
                                <span key={k} className={`px-2 py-0.5 rounded text-xs ${theme.cardBg} border ${theme.border} ${theme.textMuted}`}>
                                  {k}
                                </span>
                              ))}
                            </div>
                            <div className={`publication-links ${theme.border} ${publicationLinkColor}`} role="group" aria-label="Publication links">
                              {!canHover && pub.url && pub.url !== '#' && !pageUrl && (
                                <a
                                  href={pub.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium"
                                >
                                  <ExternalLink size={14} />
                                  Link
                                </a>
                              )}
                              {pageUrl && (
                                <a
                                  href={pageUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium"
                                >
                                  <BookOpen size={14} /> Pages
                                </a>
                              )}
                              {pub.arxiv && (
                                <a
                                  href={pub.arxiv}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium"
                                >
                                  <ExternalLink size={14} /> arXiv
                                </a>
                              )}
                              {pub.pdf && pub.pdf !== '#' && (
                                <a
                                  href={pub.pdf}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium"
                                >
                                  <FileText size={14} /> PDF
                                </a>
                              )}
                              {pub.code && pub.code !== '#' && (
                                <a
                                  href={pub.code}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium"
                                >
                                  <Code size={14} /> Code
                                </a>
                              )}
                              {!canHover && pub.abs && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedAbstractIds(prev =>
                                      prev.includes(pub.id) ? prev.filter(x => x !== pub.id) : [...prev, pub.id]
                                    )
                                  }
                                  aria-expanded={expandedAbstractIds.includes(pub.id)}
                                  className="inline-flex items-center gap-1 font-medium"
                                >
                                  <BookOpen size={14} />
                                  <span>Abstract</span>
                                  {expandedAbstractIds.includes(pub.id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                        {pageUrl && (
                          <a
                            href={pageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open project page for ${pub.title}`}
                            className={`publication-preview overflow-hidden rounded border ${theme.border} hover:${theme.accent} hover:border-current focus-visible:outline-offset-2`}
                          >
                            <img
                              src={`${pageUrl}preview.webp`}
                              alt=""
                              width={720}
                              height={300}
                              loading="lazy"
                              decoding="async"
                              className="block"
                            />
                          </a>
                        )}
                        {pub.abs && (
                          <>
                            <div className={`publication-abstract hidden ${canHover ? 'group-hover:block' : ''} mt-3 p-3 rounded-lg border ${theme.border} ${abstractPanelClass} shadow-sm`}>
                              <p className={`text-sm ${abstractTextClass}`}>
                                {pub.abs}
                              </p>
                            </div>
                            {expandedAbstractIds.includes(pub.id) && (
                              <div className={`publication-abstract ${canHover ? 'hidden' : ''} mt-3 p-3 rounded-lg border ${theme.border} ${abstractPanelClass} shadow-sm`}>
                                <p className={`text-sm ${abstractTextClass}`}>
                                  {pub.abs}
                                </p>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>


            </div>
          </div>
        </section>
        )}

        {/* Teaching 区域 */}
        {(home || path === '/teaching/') && <>
        <section id="teaching" className={`py-16 ${theme.bgAlt} border-t ${theme.border} transition-colors duration-300`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {sectionTitle('/teaching/', 'Teaching', `text-3xl font-bold font-serif ${theme.text} mb-10`)}
            <div className="grid md:grid-cols-2 gap-6">
              {HAO_DATA.teaching.map((teach) => (
                <div key={teach.id} className={`${theme.cardBg} border ${theme.border} p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col`}>
                  <div className="flex flex-col gap-2 mb-4">
                    <div className="flex justify-between items-start gap-4">
                      <h3 className={`text-xl font-bold ${theme.text} leading-tight`}>
                        <a
                          href={`${import.meta.env.BASE_URL}teaching-and-seminar/${teach.id}.html`}
                          className={`hover:${theme.accent} transition-colors`}
                        >
                          {teach.title}
                        </a>
                      </h3>
                      <span className={`text-xs font-bold ${theme.accent} whitespace-nowrap font-sans bg-opacity-10 px-2 py-1 rounded-full ${theme.highlight} shrink-0`}>
                        {teach.date.split('-')[0]}
                      </span>
                    </div>
                    <div className={`flex flex-wrap gap-x-3 gap-y-1 text-sm ${theme.textMuted} font-sans`}>
                      <span className="flex items-center gap-1"><BookOpen size={14} /> {teach.type}</span>
                      {teach.role && (
                        <span className="flex items-center gap-1"><Award size={14} /> {teach.role}</span>
                      )}
                    </div>
                    <div className={`text-sm ${theme.textMuted} font-sans flex items-center gap-1`}>
                      <MapPin size={14} /> {teach.venue}
                    </div>
                  </div>
                  {(teach.excerpt || teach.body) && (
                    <p className={`mt-auto pt-4 border-t ${theme.border} ${secondaryText} text-sm leading-relaxed`}>
                      {teach.excerpt ?? teach.body?.split('\n\n')[0]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Seminar 区域 */}
        <section id="seminar" className={`py-16 ${theme.bg} border-t ${theme.border} transition-colors duration-300`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className={`text-3xl font-bold font-serif ${theme.text} mb-10`}>Seminar</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {HAO_DATA.seminars.map((sem) => (
                <div key={sem.id} className={`${theme.cardBg} border ${theme.border} p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col`}>
                  <div className="flex flex-col gap-2 mb-4">
                    <div className="flex justify-between items-start gap-4">
                      <h3 className={`text-xl font-bold ${theme.text} leading-tight`}>
                        <a
                          href={`${import.meta.env.BASE_URL}teaching-and-seminar/${sem.id}.html`}
                          className={`hover:${theme.accent} transition-colors`}
                        >
                          {sem.title}
                        </a>
                      </h3>
                      <span className={`text-xs font-bold ${theme.accent} whitespace-nowrap font-sans bg-opacity-10 px-2 py-1 rounded-full ${theme.highlight} shrink-0`}>
                        {sem.date.split('-')[0]}
                      </span>
                    </div>
                    <div className={`flex flex-wrap gap-x-3 gap-y-1 text-sm ${theme.textMuted} font-sans`}>
                      <span className="flex items-center gap-1"><BookOpen size={14} /> {sem.type}</span>
                    </div>
                    <div className={`text-sm ${theme.textMuted} font-sans flex items-center gap-1`}>
                      <MapPin size={14} /> {sem.venue}{sem.location ? ` • ${sem.location}` : ''}
                    </div>
                  </div>
                  {(sem.excerpt || sem.body) && (
                    <p className={`mt-auto pt-4 border-t ${theme.border} ${secondaryText} text-sm leading-relaxed`}>
                      {sem.excerpt ?? sem.body?.split('\n\n')[0]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
        </>}

        {/* Talks 区域 */}
        {(home || path === '/talks/') && (
        <section id="talks" className={`py-16 ${theme.bg} border-t ${theme.border} transition-colors duration-300`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {sectionTitle('/talks/', 'Talks and Presentations', `text-3xl font-bold font-serif ${theme.text} mb-10`)}
            <div className="space-y-12">
              {upcomingTalks.length > 0 && (
                <div>
                  <div className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className={`text-xl font-bold font-serif ${theme.text}`}>Forthcoming</h3>
                  </div>
                  {renderTalkTimeline(upcomingTalks)}
                </div>
              )}

              {pastTalks.length > 0 && (
                <div>
                  <div className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className={`text-xl font-bold font-serif ${theme.text}`}>Past</h3>
                  </div>
                  {renderTalkTimeline(visiblePastTalks)}
                  {home && pastTalks.length > 5 && (
                    <button
                      type="button"
                      onClick={() => setShowAllPastTalks(prev => !prev)}
                      className={`ml-3 mt-1 inline-flex items-center rounded-full border px-4 py-2 text-xs font-bold uppercase transition-all ${theme.border} ${theme.cardBg} ${theme.textMuted} hover:border-slate-400 hover:${theme.text}`}
                      aria-expanded={showAllPastTalks}
                    >
                      {showAllPastTalks ? 'Show fewer' : `Show ${hiddenPastTalkCount} more`}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
        )}

        {/* Service 区域 */}
        {home && <>
        <section id="service" className={`py-16 ${theme.bgAlt} transition-colors duration-300`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className={`text-3xl font-bold font-serif ${theme.text} mb-10`}>Academic Service</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {HAO_DATA.services.map((s, i) => (
                <div key={i} className={`${theme.cardBg} border ${theme.border} p-6 rounded-xl shadow-sm transition-colors duration-300`}>
                  <h3 className={`font-bold ${theme.text} mb-4 flex items-center gap-2`}>
                    <Award size={18} className={theme.accent} /> {s.type}
                  </h3>
                  <ul className="space-y-2">
                    {s.items.map((item, idx) => (
                      <li key={idx} className={`text-sm ${secondaryText}`}>
                        <div className="flex items-start gap-2">
                          <span className={`${theme.textMuted} mt-1`}>•</span>
                          {canHover || !item.note?.trim() ? (
                            <span
                              className={item.note?.trim() ? 'group relative inline-flex' : undefined}
                              onMouseEnter={item.note?.trim() ? (event) => updateTooltipAlign(event.currentTarget) : undefined}
                            >
                              <span
                                className={
                                  item.note?.trim()
                                    ? `underline decoration-dashed underline-offset-4 ${theme.textMuted} hover:${theme.accent} transition-colors`
                                    : undefined
                                }
                              >
                                {item.name}
                                {item.year?.length ? ` ${item.year.join(', ')}` : ''}
                              </span>
                              {item.note?.trim() && (
                                <span
                                  className={`pointer-events-none absolute ${tooltipAlign === 'right' ? 'right-0' : 'left-0'} top-full mt-2 hidden group-hover:block z-20 ${theme.cardBg} border ${theme.border} shadow-sm rounded-xl px-4 py-3 text-sm leading-relaxed ${theme.text} min-w-[280px] max-w-2xl whitespace-normal`}
                                >
                                  {item.note}
                                </span>
                              )}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const key = `${i}-${idx}`;
                                setOpenServiceNoteKey(prev => (prev === key ? null : key));
                              }}
                              aria-expanded={openServiceNoteKey === `${i}-${idx}`}
                              className={`text-left underline decoration-dashed underline-offset-4 ${theme.textMuted} hover:${theme.accent} transition-colors`}
                            >
                              <span className={`${theme.text} font-medium`}>
                                {item.name}
                                {item.year?.length ? ` ${item.year.join(', ')}` : ''}
                              </span>
                            </button>
                          )}
                        </div>
                        {!canHover && item.note?.trim() && openServiceNoteKey === `${i}-${idx}` && (
                          <div className={`ml-5 mt-1 text-xs leading-relaxed ${theme.textMuted}`}>
                            {item.note}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
        {/* Awards 区域 */}
        <section id="awards" className={`py-16 ${theme.bg} border-t ${theme.border} transition-colors duration-300`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className={`text-3xl font-bold font-serif ${theme.text} mb-10`}>Awards</h2>
            <ul className="space-y-4">
              {HAO_DATA.awards.map((award) => (
                <li key={`${award.name}-${award.year ?? ''}`} className={`flex items-start gap-3 ${theme.text}`}>
                  <Award size={20} className={`mt-0.5 shrink-0 ${theme.accent}`} aria-hidden="true" />
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="font-medium">{award.name}</span>
                    {award.year && <span className={`text-sm ${theme.textMuted}`}>{award.year}</span>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
        </>}
      </main>

      {/* Footer */}
      <footer className={`${theme.cardBg} border-t ${theme.border} py-12 transition-colors duration-300`}>
        <div className={`container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center text-sm ${theme.textMuted} font-sans`}>
          <div className="text-center md:text-left space-y-1">
            <p>&copy; 2026 Hao Zeng. All rights reserved.</p>
            <p>{chinese ? '更新于' : 'Updated on'} <time dateTime={builtOn}>{builtOn}</time></p>
          </div>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 my-4 md:my-0">
            {directory.filter(item => item.href !== path).map(item => (
              <a key={item.href} href={item.href} className={`hover:${theme.text} hover:underline`}>{item.label}</a>
            ))}
          </div>
          <div className="flex shrink-0 gap-4">
            <a href={HAO_DATA.profile.googleScholar} target="_blank" rel="noopener noreferrer" className={`hover:${theme.text} transition-colors`}>Google Scholar</a>
            <a href={HAO_DATA.profile.github} target="_blank" rel="noopener noreferrer" className={`hover:${theme.text} transition-colors`}>GitHub</a>
          </div>
        </div>
      </footer>

      {/* 全局样式 */}
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=${isPages ? 'Libertinus+Serif:ital,wght@0,400;0,600;0,700;1,400&family=Libertinus+Sans:ital,wght@0,400;0,700;1,400' : 'Inter:wght@400;500;700'}&display=swap');
        :root {
          --font-sans: ${isPages ? PAGES_SANS_STACK : FONT_SANS_STACK};
          --font-serif: ${isPages ? PAGES_SERIF_STACK : FONT_SERIF_STACK};
          --font-page: ${fontMode === 'serif' ? 'var(--font-serif)' : 'var(--font-sans)'};
        }
        body, .font-serif { font-family: var(--font-page); }
        .font-sans { font-family: var(--font-sans); }
        [data-theme="pages"] {
          --sheet: 251 250 247;
          color-scheme: light;
          -webkit-font-smoothing: antialiased;
        }
        [data-theme="pages"][data-mode="dark"] {
          --sheet: 25 28 31;
          color-scheme: dark;
        }
        [data-theme="pages"] nav, [data-theme="pages"] button,
        [data-theme="pages"] footer, [data-theme="pages"] #about h3 {
          font-family: var(--font-sans);
        }
        [data-theme="pages"] h1 { font-size: clamp(2.35rem, 3.4vw, 3.1rem); font-weight: 400; letter-spacing: -.018em; }
        [data-theme="pages"] h2 { font-weight: 600; letter-spacing: -.012em; }
        [data-theme="pages"] h3, [data-theme="pages"] h4 { font-weight: 600; }
        [data-theme="pages"] #about .text-justify-hyphen { font-size: clamp(17px, 1.25vw, 19px); line-height: 1.65; }
        [data-theme="pages"] #news p, [data-theme="pages"] .publication-abstract p {
          font-size: 17px;
          line-height: 1.6;
        }
        [data-theme="pages"] .publication-authors { font: 17px/1.4 var(--font-page); }
        [data-theme="pages"] .publication-row h3 { letter-spacing: -.01em; }
        [data-theme="pages"] .hero-art img {
          filter: saturate(.56) brightness(1.055);
        }
        [data-theme="pages"][data-mode="dark"] .hero-art img { filter: saturate(.65) brightness(.88); }
        .pages-veil {
          background: linear-gradient(90deg, rgb(var(--sheet) / .96), rgb(var(--sheet) / .84) 46%, rgb(var(--sheet) / .13) 76%),
                      linear-gradient(0deg, rgb(var(--sheet) / .86), transparent 22%);
        }
        [data-theme="pages"][data-mode="dark"] .publication-preview img { filter: brightness(.83) saturate(.85); }
        [data-theme="pages"] :focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
        @media (max-width: 1279px) {
          .pages-veil { background: rgb(var(--sheet) / .84); }
        }
        .text-justify-hyphen { text-align: justify; text-justify: inter-word; hyphens: auto; overflow-wrap: anywhere; }
        html { scroll-behavior: smooth; }
      ` }} />
    </div>
  );
}
