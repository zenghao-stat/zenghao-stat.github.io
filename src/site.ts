import { HAO_DATA } from './content';

const { name, cnName, title } = HAO_DATA.profile;
export const familyNameFirst = 'Zeng Hao';
const fullName = `${name} (${cnName})`;

export const homepage = {
  title: `${fullName} | ${title} at UESTC`,
  description: `${name} (${cnName}, ${familyNameFirst}) is a lecturer in statistics at UESTC. He studies conformal prediction, reliable AI, transfer learning and spatial statistics.`,
};
