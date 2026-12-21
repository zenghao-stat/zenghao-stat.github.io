import type { Publication, ResearchContent } from './content';

export function mountAtlas(
  root: HTMLElement,
  publications: Publication[],
  research: ResearchContent,
  onJump: (id: string) => void,
): () => void;
