import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

// npm 禁用软链接后，用普通脚本从原路径启动命令，保留包内相对导入。
const entries = [
  [".bin/esbuild", "esbuild/bin/esbuild"],
  [".bin/esparse", "esprima/bin/esparse.js"],
  [".bin/esvalidate", "esprima/bin/esvalidate.js"],
  [".bin/js-yaml", "js-yaml/bin/js-yaml.js"],
  [".bin/loose-envify", "loose-envify/cli.js"],
  [".bin/markdown-it", "markdown-it/bin/markdown-it.mjs"],
  [".bin/nanoid", "nanoid/bin/nanoid.cjs"],
  [".bin/rollup", "rollup/dist/bin/rollup"],
  [".bin/tsc", "typescript/bin/tsc"],
  [".bin/tsserver", "typescript/bin/tsserver"],
  [".bin/vite", "vite/bin/vite.js"],
];

if (process.platform !== 'win32') {
  for (const [name, target] of entries) {
    const file = join('node_modules', name);
    const source = join('node_modules', target);
    // 精简安装可能没有开发依赖。已有入口由安装工具或用户管理。
    if (!existsSync(source) || existsSync(file)) continue;
    const path = `"$(dirname "$0")/${relative(dirname(file), source)}"`;
    const command = name === '.bin/esbuild' ? path : `node ${path}`;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `#!/bin/sh\nexec ${command} "$@"\n`, { flag: 'wx', mode: 0o755 });
  }
}
