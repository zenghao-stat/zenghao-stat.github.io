import { HAO_DATA } from './content';

const { name, cnName, title } = HAO_DATA.profile;
export const familyNameFirst = 'Zeng Hao';
const fullName = `${name} (${cnName})`;

// 栏目网址同时用于正文链接、静态页面和站点地图。首页原有的锚点继续可用。
export const pages = {
  '/': {
    label: 'Home',
    title: `${fullName} | ${title} at UESTC`,
    description: `${name} (${cnName}, ${familyNameFirst}) is a lecturer in statistics at UESTC. He studies conformal prediction, reliable AI, transfer learning and spatial statistics.`,
  },
  '/zh/': {
    label: '中文主页',
    title: `${cnName}（${familyNameFirst}）| 电子科技大学数学科学学院 · 统计学`,
    description: `${cnName}（${name}），电子科技大学数学科学学院讲师，研究统计机器学习、共形预测、可靠人工智能、迁移学习与空间统计。这里收录个人简介、代表性论文和学术报告。`,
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
