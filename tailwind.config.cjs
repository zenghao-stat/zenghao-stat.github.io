module.exports = {
  content: {
    files: ['./src/**/*.tsx'],
    transform: {
      // 主题的悬停颜色在组件里动态拼接，构建时从同一份配色表提取。
      tsx(source) {
        const colors = [...source.matchAll(/\b(?:accent|text): '(text-[^']+)'/g)];
        return source + '\n' + colors.map(([, color]) => `hover:${color} group-hover:${color}`).join('\n');
      },
    },
  },
};
