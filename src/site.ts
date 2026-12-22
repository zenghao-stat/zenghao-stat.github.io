import { HAO_DATA } from './content';

const { name, cnName, title } = HAO_DATA.profile;
export const familyNameFirst = 'Zeng Hao';
const fullName = `${name} (${cnName})`;

// 英文栏目使用独立网址，首页导航沿用原有锚点。
export const pages = {
  '/': {
    label: 'Home',
    title: `${fullName} | ${title} at UESTC`,
    description: `${name} (${cnName}, ${familyNameFirst}) is a lecturer in statistics at UESTC. He studies conformal prediction, reliable AI, transfer learning and spatial statistics.`,
  },
  '/news/': {
    label: 'News',
    title: `News | ${fullName} · UESTC`,
    description: `Research news from ${name}, including paper acceptances, appointments and academic milestones at UESTC, SUSTech and Xiamen University.`,
  },
  '/research/': {
    label: 'Research',
    title: `Research | ${fullName} · Statistical Machine Learning`,
    description: `Explore ${name}’s research on reliable AI, distribution-free predictive inference, spatial statistics, high-dimensional statistics and biostatistics.`,
  },
  '/publications/': {
    label: 'Publications',
    title: `Publications | ${fullName} · UESTC`,
    description: `Journal articles, conference papers and working papers by ${name} on conformal prediction, language models and spatial statistics, with PDFs, code and project pages.`,
  },
  '/teaching/': {
    label: 'Teaching',
    title: `Teaching and Seminars | ${fullName}`,
    description: `Courses and seminars with ${name}, including real analysis, probability, advanced econometrics and a reading group on machine learning theory.`,
  },
  '/talks/': {
    label: 'Talks',
    title: `Talks and Presentations | ${fullName}`,
    description: `Invited talks, conference presentations and posters by ${name} on statistical learning, conformal prediction and reliable AI, with dates and venues.`,
  },
};

export type PagePath = keyof typeof pages;
export const pagePaths = Object.keys(pages) as PagePath[];

export function publicationLink(id: string) {
  return `/publications/#pub-${id}`;
}
