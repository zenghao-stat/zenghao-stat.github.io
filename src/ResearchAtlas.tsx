import { useLayoutEffect, useRef } from 'react';
import { HAO_DATA, type Publication } from './content';
import { mountAtlas } from './atlas.js';
import markup from './atlas.html?raw';
import './atlas.css';

interface ResearchAtlasProps {
  publications: Publication[];
  onJump: (id: string) => void;
}

export function ResearchAtlas({ publications, onJump }: ResearchAtlasProps) {
  const holder = useRef<HTMLDivElement>(null);
  const jump = useRef(onJump);
  jump.current = onJump;

  useLayoutEffect(() => {
    const node = holder.current!;
    // 模板只包含仓库内的静态图形和控件。论文及主题文字由地图通过 textContent 写入。
    node.innerHTML = markup;
    const root = node.querySelector<HTMLElement>('#z-atlas-pubs')!;
    const dispose = mountAtlas(root, publications, HAO_DATA.research, id => jump.current(id));
    return () => {
      dispose();
      node.replaceChildren();
    };
  }, [publications]);

  return <div ref={holder} />;
}
