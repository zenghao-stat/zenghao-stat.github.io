export function mountAtlas(root, source, research, onJump) {
  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)];
  const plot = $('.plot'),
    sea = $('.sea'),
    rays = $('.rays'),
    bubble = $('.bubble');
  const body = $('.map-body');
  const levels = ['Applications', 'Methods', 'Theory'];
  const allTopics = research.areas.map((area) => ({
    ...area,
    name: area.title,
    idea: area.summary,
    layers: area.layers.map((label) => levels.indexOf(label)),
  }));
  const featured = allTopics.filter((area) => area.featured).map((area) => area.id);
  const keywordMap = Object.fromEntries(allTopics.flatMap((area) => area.keywords.map((key) => [key, area.id])));
  const typeMap = new Map([
    ['Journal', 'Journal'],
    ['Conference', 'Conference'],
    ['Working Paper', 'Upcoming'],
    ['Upcoming', 'Upcoming'],
    ['Book', 'Book'],
  ]);
  // 直接复用主页按时间排序的完整列表。先编号再过滤，确保地图与 Publications 的锚点一致。
  const allPapers = source.flatMap((row, index) => {
    const type = typeMap.get(row.type);
    if (!type) return [];
    const note = research.papers[row.id];
    const layer = levels.indexOf(note?.layer || 'Methods');
    const group = note?.group || 'Other work';
    const why = note?.summary || '';
    const extra = note?.also || [];
    const ids = [
      ...new Set(
        [...(row.keywords || []).map((k) => keywordMap[k]), ...extra].filter((x) =>
          allTopics.some((t) => t.id === x),
        ),
      ),
    ];
    if (!ids.length) return [];
    const venue =
      row.venue.match(/\((NeurIPS|ECAI|ICML|ICLR|CVPR)\)/)?.[1] ||
      {
        'Journal of Business & Economic Statistics': 'JBES',
        'Journal of Statistical Planning and Inference': 'JSPI',
        'American Journal of Orthodontics and Dentofacial Orthopedics': 'AJO-DO',
        'IEEE Transactions on Circuits and Systems for Video Technology': 'IEEE TCSVT',
      }[row.venue] ||
      row.venue;
    return [{ ...row, type, layer, group, why, ids, venueLabel: venue, no: source.length - index }];
  });
  const tone = (id) => `var(--${id})`;
  const ns = 'http://www.w3.org/2000/svg';
  function svg(parent, tag, attrs) {
    const item = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, value);
    parent.append(item);
    return item;
  }
  function text(host, tag, content) {
    const part = document.createElement(tag);
    part.textContent = content;
    host.append(part);
    return part;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const tau = Math.PI * 2;
  function seed(s) {
    let n = 1779033703;
    for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 3432918353);
    return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
  }
  const place = (b, x, y) => Object.assign(b.style, { left: x + 'px', top: y + 'px' });
  let nodes = [],
    stars = [],
    pinned = null,
    current = null,
    previousWidth = 0,
    hideTimer = 0,
    holdHover = false;
  const depth = 1;
  let topics = [],
    papers = [];
  const names = (id) => allTopics.find((t) => t.id === id).short;
  const kinds = ['Journal', 'Conference', 'Upcoming', 'Book'];
  const marks = {
    Journal: 'M0 -8.2A8.2 8.2 0 1 1 0 8.2A8.2 8.2 0 1 1 0 -8.2Z',
    Conference: 'M0 -11Q2.6 -2.9 10.5 0Q2.6 2.9 0 11Q-2.6 2.9 -10.5 0Q-2.6 -2.9 0 -11Z',
    Upcoming: 'M0 -9.6L8.6 0 0 9.6 -8.6 0Z',
    Book: 'M-10 -7Q-4 -8 0 -5Q4 -8 10 -7V7Q4 6 0 9Q-4 6 -10 7Z',
  };
  let glyphNo = 0;
  function glyph(host, type, colors, size) {
    const icon = svg(host, 'svg', { viewBox: '-12 -12 24 24', width: size, height: size, 'aria-hidden': 'true' });
    const shape = marks[type],
      open = type === 'Upcoming' || type === 'Book',
      split = colors.length > 1;
    const outline = { d: shape, 'stroke-linejoin': 'round' };
    svg(icon, 'path', {
      ...outline,
      fill: 'var(--paper)',
      stroke: 'var(--paper)',
      'stroke-width': open ? 4.7 : 3.5,
    });
    const paint = (par, c) =>
      svg(par, 'path', {
        ...outline,
        fill: open ? 'var(--paper)' : c,
        stroke: c,
        'stroke-width': open ? 2.65 : 0.9,
      });
    if (!split) paint(icon, colors[0]);
    else {
      const def = svg(icon, 'defs', {});
      colors.forEach((c, i) => {
        const id = `za-split-${++glyphNo}`;
        const l = -12 + (24 * i) / colors.length,
          r = -12 + (24 * (i + 1)) / colors.length;
        const path = svg(def, 'clipPath', { id });
        svg(path, 'rect', {
          x: l + (i ? 0.55 : 0),
          y: -12,
          width: r - l - (i ? 0.55 : 0) - (i < colors.length - 1 ? 0.55 : 0),
          height: 24,
        });
        paint(svg(icon, 'g', { 'clip-path': `url(#${id})` }), c);
      });
    }
    if (type === 'Book') svg(icon, 'path', { d: 'M0 -5V8', stroke: colors[0], 'stroke-width': 1.6 });
    return icon;
  }
  function legend() {
    const key = $('.key');
    key.replaceChildren();
    for (const kind of kinds) {
      const count = papers.filter((p) => p.type === kind).length;
      const entry = text(key, 'span', '');
      if (!count) entry.className = 'empty';
      glyph(entry, kind, ['var(--ink)'], 17);
      entry.append(kind);
      text(entry, 'b', String(count)).className = 'qty';
    }
    const pair = papers.find((p) => p.ids.length > 1);
    if (pair) {
      const bridge = text(key, 'span', '');
      bridge.className = 'cross';
      glyph(bridge, 'Journal', pair.ids.map(tone), 18);
      bridge.append('Cross-topic');
    }
  }
  const menu = $('.options'),
    trigger = $('.topic-toggle'),
    corner = $('.bio-corner');
  const topicIds = () => topics.map((t) => t.id);
  const menuItems = new Map();
  function toggleMenu(open) {
    menu.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      pinned = null;
      dismiss();
    }
  }
  function chooseTopics(ids, remember = true) {
    const enabled = new Set(ids);
    holdHover = remember;
    topics = allTopics.filter((t) => enabled.has(t.id));
    // 交叉论文只保留当前可见的归属；全部关闭时不留下没有主题的散点。
    papers = allPapers
      .map((p) => ({ ...p, ids: p.ids.filter((id) => enabled.has(id)) }))
      .filter((p) => p.ids.length);
    for (const [id, input] of menuItems) input.checked = enabled.has(id);
    const all = topics.length === allTopics.length;
    $('.visible-count').textContent = `${topics.length}/${allTopics.length}`;
    $('.all-topics').textContent = all ? 'Hide all topics' : 'Show all topics';
    corner.hidden = enabled.has('bio') || !topics.length;
    $('.no-topics').hidden = !!topics.length;
    $('.key').hidden = !topics.length;
    pinned = null;
    current = null;
    clearTimeout(hideTimer);
    bubble.hidden = true;
    body.style.paddingBottom = '';
    legend();
    render();
    if (remember) announceSelection();
  }
  function setupTopics() {
    for (const topic of allTopics) {
      const row = text($('.topic-list'), 'label', '');
      row.style.setProperty('--tone', tone(topic.id));
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('aria-label', topic.name);
      menuItems.set(topic.id, input);
      row.append(input);
      text(row, 'span', topic.name);
      text(row, 'span', String(allPapers.filter((p) => p.ids.includes(topic.id)).length)).className =
        'paper-count';
      input.addEventListener('change', () =>
        chooseTopics([...menuItems].filter(([, el]) => el.checked).map(([id]) => id)),
      );
    }
    trigger.addEventListener('click', () => toggleMenu(menu.hidden));
    $('.all-topics').addEventListener('click', () =>
      chooseTopics(topics.length === allTopics.length ? [] : allTopics.map((t) => t.id)),
    );
    $('.preset').addEventListener('click', () => chooseTopics(featured));
    $('.restore').addEventListener('click', () => {
      chooseTopics(featured);
      trigger.focus({ preventScroll: true });
    });
    corner.addEventListener('click', () => {
      chooseTopics([...topicIds(), 'bio']);
      trigger.focus({ preventScroll: true });
    });
    $('.topic-controls').addEventListener('focusout', (e) => {
      if (!$('.topic-controls').contains(e.relatedTarget)) toggleMenu(false);
    });
  }
  // 轮廓由主题决定，坐标为图幅的百分比。保留宽阔的共享地带和独立的山脊，不为单篇论文挖洞。
  const profiles = {
    wide: {
      llm: [
        [1, 32],
        [4, 12],
        [14, 1],
        [26, 2],
        [33, 11],
        [36, 24],
        [47, 31],
        [50, 45],
        [41, 56],
        [25, 55],
        [14, 63],
        [4, 59],
        [1, 48],
      ],
      pi: [
        [3, 48],
        [10, 34],
        [23, 27],
        [35, 31],
        [43, 41],
        [54, 42],
        [65, 38],
        [66, 49],
        [59, 58],
        [55, 67],
        [55, 81],
        [46, 93],
        [31, 99],
        [17, 96],
        [7, 89],
        [3, 78],
        [6, 64],
      ],
      sp: [
        [52, 47],
        [58, 30],
        [70, 24],
        [78, 8],
        [92, 7],
        [100, 18],
        [98, 37],
        [92, 54],
        [83, 65],
        [72, 64],
        [65, 54],
        [56, 57],
      ],
      hd: [
        [56, 77],
        [62, 62],
        [70, 55],
        [81, 48],
        [93, 49],
        [100, 63],
        [98, 82],
        [92, 95],
        [80, 100],
        [66, 94],
        [59, 89],
      ],
      bio: [
        [35, 12],
        [39, 3],
        [47, 0],
        [57, 0],
        [66, 6],
        [66, 16],
        [59, 23],
        [54, 30],
        [44, 29],
        [38, 23],
      ],
    },
    tall: {
      llm: [
        [0, 21],
        [6, 5],
        [21, 1],
        [38, 3],
        [45, 14],
        [49, 23],
        [61, 30],
        [64, 45],
        [55, 55],
        [34, 56],
        [16, 61],
        [2, 56],
        [0, 40],
      ],
      pi: [
        [0, 46],
        [3, 31],
        [20, 23],
        [40, 24],
        [53, 32],
        [62, 41],
        [83, 45],
        [80, 54],
        [62, 60],
        [54, 68],
        [56, 82],
        [41, 93],
        [22, 98],
        [4, 92],
        [0, 79],
        [2, 62],
      ],
      sp: [
        [65, 41],
        [65, 31],
        [75, 24],
        [91, 21],
        [100, 26],
        [100, 42],
        [98, 55],
        [91, 67],
        [80, 70],
        [69, 63],
        [65, 54],
      ],
      hd: [
        [55, 84],
        [62, 73],
        [65, 66],
        [77, 58],
        [92, 56],
        [100, 63],
        [99, 83],
        [93, 96],
        [78, 100],
        [59, 97],
      ],
      bio: [
        [48, 10],
        [54, 3],
        [71, 0],
        [90, 0],
        [99, 5],
        [99, 15],
        [85, 20],
        [67, 24],
        [51, 19],
      ],
    },
  };
  // 周期三次 B 样条在每个接点都保持切线与曲率连续，所有层级共用同一条母线。
  function closedSpline(points, sample = false) {
    const outline = [],
      l = points.length;
    const sum = (a, b, c) => [(a[0] + 4 * b[0] + c[0]) / 6, (a[1] + 4 * b[1] + c[1]) / 6];
    const fmt = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
    let path = '';
    for (let i = 0; i < l; i++) {
      const a = points[(i + l - 1) % l],
        b = points[i],
        c = points[(i + 1) % l],
        d = points[(i + 2) % l];
      const p = sum(a, b, c),
        q = sum(c, b, c),
        r = sum(b, c, b),
        s = sum(b, c, d);
      if (!i) path = 'M' + fmt(p);
      path += `C${fmt(q)} ${fmt(r)} ${fmt(s)}`;
      if (sample)
        for (let k = 0; k < 10; k++) {
          const t = k / 10,
            v = 1 - t;
          const at = (j) => v * v * v * p[j] + 3 * v * v * t * q[j] + 3 * v * t * t * r[j] + t * t * t * s[j];
          outline.push([at(0), at(1)]);
        }
    }
    return { d: path + 'Z', outline };
  }
  function prepareContours(w, h, gutter, narrow) {
    const table = narrow ? profiles.tall : profiles.wide,
      span = w - gutter,
      hasBio = nodes.some((n) => n.id === 'bio');
    for (const n of nodes) {
      const base = table[n.id];
      if (base) {
        n.rim = base.map(([u, v]) => {
          if (!hasBio && n.id === 'llm')
            u += (narrow ? 16 : 7) * Math.exp(-(((u - 34) / 16) ** 2 + (v / 24) ** 2));
          if (!hasBio && n.id === 'sp')
            v -= (narrow ? 7 : 4) * Math.exp(-(((u - 77) / 18) ** 2 + ((v - 17) / 15) ** 2));
          return [gutter + 3 + ((span - 8) * u) / 100, 5 + ((h - 11) * v) / 100];
        });
      } else {
        n.rim = Array.from({ length: 12 }, (_, i) => {
          const a = (i * tau) / 12,
            r = 1 + 0.11 * Math.sin(3 * a + seed(n.id) * tau);
          return [
            clamp(n.x + span * 0.18 * r * Math.cos(a), gutter + 4, w - 5),
            clamp(n.y + h * 0.18 * r * Math.sin(a), 6, h - 6),
          ];
        });
      }
      const edge = closedSpline(n.rim, true);
      n.boundary = edge.d;
      n.segments = edge.outline.map(([x, y], i, pts) => {
        const [u, v] = pts[(i + 1) % pts.length],
          dx = u - x,
          dy = v - y;
        return { x, y, dx, dy, v, inv: 1 / (dx * dx + dy * dy || 1) };
      });
    }
  }
  function regionAt(n, x, y) {
    let inside = false,
      near = 35 * 35;
    for (const a of n.segments) {
      const u = x - a.x,
        v = y - a.y;
      if (a.y > y !== a.v > y && u < (a.dx * v) / a.dy) inside = !inside;
      if (Math.abs(u) > 35 + Math.abs(a.dx) || Math.abs(v) > 35 + Math.abs(a.dy)) continue;
      const t = clamp((u * a.dx + v * a.dy) * a.inv, 0, 1);
      near = Math.min(near, (u - a.dx * t) ** 2 + (v - a.dy * t) ** 2);
    }
    return (inside ? 1 : -1) * Math.sqrt(near);
  }
  function drawContours(n, narrow) {
    const group = svg(sea, 'g', {
      class: 'contours',
      'data-contours': n.id,
      stroke: tone(n.id),
      fill: tone(n.id),
      'stroke-linejoin': 'round',
    });
    n.contours = group;
    const sizes = narrow || n.id === 'bio' ? [1, 0.794, 0.592] : [1, 0.866, 0.724, 0.587, 0.458];
    sizes.forEach((scale, i) => {
      const t = 1 - scale;
      const d = i
        ? closedSpline(
            n.rim.map(([x, y]) => {
              const dx = x - n.x,
                dy = y - n.y;
              return [
                n.x + scale * dx + 0.063 * t * dy * depth,
                n.y + scale * dy - t * (n.h * 0.12 + 0.033 * dx) * depth,
              ];
            }),
          ).d
        : n.boundary;
      svg(group, 'path', {
        d,
        class: i ? 'isoline' : 'boundary',
        'fill-opacity': i ? 0.009 : 0.039,
        'stroke-width': i ? 0.82 : 1.1,
        'stroke-opacity': i ? 0.26 : 0.48,
      });
    });
  }
  // 主题共用一张高度场。山脊的朝向与跨度来自主题分布，起伏只表达空间层次。
  function landscape(w, h, gutter, narrow) {
    const left = gutter - 2,
      span = w - left - 3,
      top = 17,
      bottom = h - 14,
      range = bottom - top;
    const nx = Math.ceil(span / 3),
      ny = Math.ceil(range / 3),
      stride = nx + 1;
    const sx = span / nx,
      sy = range / ny,
      field = () => new Float32Array(stride * (ny + 1));
    const elev = field(),
      ramp = field(),
      tilt = narrow ? 0.032 : 0.071;
    const smooth = (x) => ((x = clamp(x, 0, 1)), x * x * (3 - 2 * x));
    const height = Math.min(narrow ? 40 : 68, span * 0.095, h * 0.132);
    const peaks = nodes.map((n) => {
      const single = n.layers.length === 1,
        upper = n.layers[0] === 0;
      const rx = span * (narrow ? (single ? 0.145 : 0.18) : single ? 0.092 : upper ? 0.129 : 0.157);
      const ry = h * (narrow ? (single ? 0.068 : 0.096) : single ? 0.08 : upper ? 0.116 : 0.126);
      const phase = seed(n.id + 'crest') * tau,
        amp = height * (single ? 0.74 : 1);
      return { n, rx, ry, amp, phase, cx: n.x, cy: n.y + amp * 0.64, weight: field() };
    });
    const bounds = (v) => [left + span * tilt * (1 - v), left + span * (1 - tilt * 0.69 * (1 - v))];
    for (let j = 0; j <= ny; j++) {
      const y = top + j * sy,
        [x0, x1] = bounds(j / ny);
      for (let i = 0; i <= nx; i++) {
        const k = j * stride + i,
          x = left + i * sx;
        const edge =
          smooth(Math.min((x - x0) / span, (x1 - x) / span) * 11) * smooth(Math.min(j / ny, 1 - j / ny) * 11);
        if (!edge) continue;
        let z2 = 0;
        for (const p of peaks) {
          const u = (x - p.cx) / p.rx,
            v = (y - p.cy) / p.ry;
          if (Math.abs(u) > 3.25 || Math.abs(v) > 3.25) continue;
          const a = u + 0.22 * v * Math.cos(p.phase) + 0.12 * Math.sin(3.1 * v + p.phase);
          const b = v + 0.13 * Math.sin(2.7 * u - p.phase) + 0.045 * Math.cos(4.3 * u + 2 * v);
          const high = Math.exp(-0.68 * (a * a + b * b));
          const ridge = Math.exp(-1.32 * ((a * 0.72 - 0.51) ** 2 + (b + 0.34 * Math.sin(p.phase)) ** 2));
          const value = edge * (high * 0.84 + ridge * 0.29);
          p.weight[k] = value;
          z2 += (value * p.amp) ** 2;
        }
        const z = Math.sqrt(z2);
        elev[k] = j && depth ? Math.min(z, elev[k - stride] + (0.92 * sy) / depth) : z;
      }
    }
    // 用相同的地表法线计算明暗和投影，背光的近坡较深，远坡较亮。
    for (let j = 1; j < ny; j++)
      for (let i = 1; i < nx; i++) {
        const k = j * stride + i;
        const dx = (elev[k + 1] - elev[k - 1]) / (2 * sx),
          dy = (elev[k + stride] - elev[k - stride]) / (2 * sy);
        const shade = (-0.92 * dx - 0.64 * dy) / Math.hypot(1, dx, dy);
        ramp[k] = 0.079 + depth * (0.225 * shade + 0.042 * (dx * dx + dy * dy));
      }
    function sample(arr, u, v) {
      const a = clamp(u, 0, nx - 0.00001),
        b = clamp(v, 0, ny - 0.00001);
      const i = Math.floor(a),
        j = Math.floor(b),
        k = j * stride + i,
        t = a - i,
        s = b - j;
      return (
        ((1 - t) * arr[k] + t * arr[k + 1]) * (1 - s) + ((1 - t) * arr[k + stride] + t * arr[k + stride + 1]) * s
      );
    }
    const project = (x, y) => y - depth * sample(elev, (x - left) / sx, (y - top) / sy);
    const surface = (u, v) => {
      const [x0, x1] = bounds(v),
        x = x0 + (x1 - x0) * u,
        y = top + v * range;
      return [x, project(x, y)];
    };
    // 仅在尺寸或主题变化时生成各主题的透明度蒙版，悬停和聚焦只改变颜色或可见度。
    function paint() {
      const scale = clamp(devicePixelRatio || 1, 1, 1.65);
      for (const p of peaks) {
        const x0 = Math.floor(Math.max(left, p.cx - 3.25 * p.rx)),
          x1 = Math.ceil(Math.min(w, p.cx + 3.25 * p.rx));
        const y0 = Math.floor(Math.max(0, p.cy - 3.25 * p.ry - height * depth)),
          y1 = Math.ceil(Math.min(h, p.cy + 3.25 * p.ry));
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil((x1 - x0) * scale);
        canvas.height = Math.ceil((y1 - y0) * scale);
        const ctx = canvas.getContext('2d'),
          img = ctx.createImageData(canvas.width, canvas.height);
        const tint = field();
        for (let k = 0; k < tint.length; k++) {
          const f = p.weight[k];
          if (f < 0.003) continue;
          tint[k] = Math.pow(f, 0.53) * clamp(ramp[k], 0.028, 0.46) * (0.99 - 0.56 * smooth((f - 0.65) / 0.35));
        }
        for (let px = 0; px < canvas.width; px++) {
          const u = (x0 + (px + 0.5) / scale - left) / sx;
          let prevY = Math.round((top - y0) * scale),
            prevA = 0;
          for (let j = 1; j <= ny; j++) {
            const z = sample(elev, u, j),
              a = sample(tint, u, j);
            const nextY = Math.round((top + sy * j - z * depth - y0) * scale);
            if (a || prevA) {
              for (let y = Math.max(0, prevY); y < Math.min(canvas.height, nextY); y++) {
                const f = (y - prevY + 0.5) / (nextY - prevY);
                img.data[4 * (y * canvas.width + px) + 3] = 255 * (prevA + (a - prevA) * f);
              }
            }
            prevY = nextY;
            prevA = a;
          }
        }
        ctx.putImageData(img, 0, 0);
        const layer = text($('.terrain'), 'div', '');
        layer.dataset.land = p.n.id;
        Object.assign(layer.style, {
          left: x0 + 'px',
          top: y0 + 'px',
          width: x1 - x0 + 'px',
          height: y1 - y0 + 'px',
          maskImage: `url(${canvas.toDataURL()})`,
        });
        layer.style.setProperty('--tone', tone(p.n.id));
        p.n.land = layer;
      }
      const mesh = svg(sea, 'g', {
        class: 'survey',
        fill: 'none',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      });
      const profile = (f, count) => {
        let d = '';
        for (let i = 0; i <= count; i++) {
          const [x, y] = f(i / count);
          d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        }
        return d;
      };
      const cols = Math.max(10, Math.round(span / 32)),
        rows = Math.round(range / 57) * 3;
      const grid = (d, opacity, width) =>
        svg(mesh, 'path', { d, stroke: 'var(--sub)', 'stroke-width': width, 'stroke-opacity': opacity });
      for (let i = 1; i < cols; i++)
        grid(
          profile((v) => surface(i / cols, v), ny),
          0.053,
          0.6,
        );
      for (let j = 1; j < rows; j++)
        if (j !== rows / 3 && j !== (2 * rows) / 3)
          grid(
            profile((u) => surface(u, j / rows), nx),
            0.09,
            0.63,
          );
      for (let i = 1; i < 3; i++) {
        const y = top + (i * range) / 3,
          [x] = bounds(i / 3);
        const d = `M${gutter - 6} ${y}H${x}` + profile((u) => surface(u, i / 3), nx).replace(/^M/, 'L');
        svg(mesh, 'path', { d, stroke: 'var(--paper)', 'stroke-width': 2.6 });
        svg(mesh, 'path', {
          d,
          stroke: 'var(--sub)',
          'stroke-opacity': 0.53,
          'stroke-width': 1,
          'stroke-dasharray': '3 4',
        });
      }
      levels.forEach((level, i) => {
        const lbl = text($('.zones'), 'span', level);
        lbl.style.top = top + ((i + 0.5) * range) / 3 + 'px';
      });
      for (const n of nodes) drawContours(n, narrow);
    }
    return { paint, project, bounds, top, range };
  }
  let corridors = [];
  function addRay(topic, work, overview) {
    const dx = work.x - topic.x,
      dy = work.y - topic.y;
    const inset = Math.min(0.88, 1 / Math.max(Math.abs(dx) / (topic.w * 0.42), Math.abs(dy) / (topic.h * 0.47)));
    const x = topic.x + dx * inset,
      y = topic.y + dy * inset;
    const cross = work.ids.length > 1,
      arch = clamp(Math.hypot(dx, dy) * 0.14, 5, 36) * depth;
    const cx = (work.x + x) / 2 - dy * 0.055,
      cy = (work.y + y) / 2 - arch;
    const d = `M${x} ${y}Q${cx} ${cy} ${work.x} ${work.y}`;
    svg(rays, 'path', {
      d,
      stroke: 'var(--paper)',
      'stroke-width': cross ? 3.1 : 2.5,
      fill: 'none',
      'stroke-opacity': overview ? 0.54 : 0.87,
    });
    svg(rays, 'path', {
      d,
      stroke: tone(topic.id),
      'stroke-width': cross ? (overview ? 1.15 : 1.65) : 1.1,
      fill: 'none',
      'stroke-opacity': overview ? 0.52 : 0.85,
      'stroke-dasharray': cross ? 'none' : '2 3',
    });
    // 二次曲线始终在控制三角形内。分段包围盒给出连续的、可验证的避让区。
    const count = Math.max(1, Math.ceil(Math.hypot(work.x - x, work.y - y) / 38));
    const at = (a, b, c, t) => a * (1 - t) ** 2 + 2 * b * t * (1 - t) + c * t * t;
    for (let i = 0; i < count; i++) {
      const t = i / count,
        v = (i + 1) / count;
      const x0 = at(x, cx, work.x, t),
        x1 = at(x, cx, work.x, v),
        xm = x0 + ((cx - x) * (1 - t) + (work.x - cx) * t) / count;
      const y0 = at(y, cy, work.y, t),
        y1 = at(y, cy, work.y, v),
        ym = y0 + ((cy - y) * (1 - t) + (work.y - cy) * t) / count;
      corridors.push({
        l: Math.min(x0, x1, xm) - 10,
        r: Math.max(x0, x1, xm) + 10,
        t: Math.min(y0, y1, ym) - 10,
        b: Math.max(y0, y1, ym) + 10,
      });
    }
  }
  function emphasize(item) {
    const group = item?.layers;
    const chosen = !item ? [] : group ? stars.filter((s) => s.ids.includes(item.id)) : [item];
    const lit = new Set(chosen.flatMap((p) => p.ids));
    if (group) lit.add(item.id);
    rays.replaceChildren();
    corridors = [];
    nodes.forEach((t) => {
      t.land.style.opacity = item && !lit.has(t.id) ? 0.28 : 1;
      t.contours.dataset.level = !item
        ? 'base'
        : !lit.has(t.id)
          ? 'faint'
          : group && t.id !== item.id
            ? 'linked'
            : 'active';
      t.b.classList.toggle('soft', !!item && !lit.has(t.id));
      t.b.classList.toggle('lit', group ? t.id === item.id : lit.has(t.id));
      t.b.setAttribute('aria-expanded', String(t.id === current?.id));
    });
    stars.forEach((s) => {
      const active = chosen.includes(s);
      s.b.classList.toggle('soft', !!item && !active);
      s.b.classList.toggle('lit', active);
      s.b.classList.toggle('selected', s === item);
      if (active) nodes.filter((t) => s.ids.includes(t.id)).forEach((t) => addRay(t, s, !!group));
    });
    $$('.zones span').forEach((e, k) =>
      e.classList.toggle('live', !!item && (group ? group.includes(k) : item.layer === k)),
    );
    return chosen;
  }
  function linkTo(el, p) {
    el.href = '#pub-' + p.id;
    el.addEventListener('click', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      unpin();
      onJump(p.id);
    });
  }
  // 只在不碰选中项、关联主题、论文和整条连线的空隙里放气泡。若空间不足，沿图边向外延伸。
  function placeBubble(item) {
    if (!item || bubble.hidden) return;
    const map = plot.getBoundingClientRect(),
      w = map.width,
      h = map.height;
    const boxes = corridors.slice();
    const avoid = (el, pad) => {
      const r = el.getBoundingClientRect();
      boxes.push({
        l: r.left - map.left - pad,
        r: r.right - map.left + pad,
        t: r.top - map.top - pad,
        b: r.bottom - map.top + pad,
      });
    };
    for (const n of nodes) if (!n.b.classList.contains('soft')) avoid(n.b, 12);
    for (const p of stars) if (p.b.classList.contains('lit')) avoid(p.b, 10);
    for (const label of $$('.zones .live')) avoid(label, 10);
    if (!corner.hidden) avoid(corner, 9);
    boxes.sort((a, b) => a.t - b.t);
    const m = 8,
      home = !!root.closest('#research');
    const minX = home ? Math.max(-145, m - map.left) : m;
    const maxRight = home ? Math.min(w + 145, document.documentElement.clientWidth - map.left - m) : w - m;
    const preferred = item.layers ? 388 : 350;
    const widths = new Set([preferred, 302, 424, 258].map((v) => Math.floor(Math.min(v, w - 2 * m))));
    const topView = home ? Math.max(m, 66 - map.top) : m,
      bottomView = home ? innerHeight - map.top - 5 : h;
    let best;
    for (const bw of widths) {
      bubble.style.width = bw + 'px';
      const bh = bubble.offsetHeight,
        xMax = maxRight - bw;
      const xs = new Set([minX, xMax, 0, w - bw, item.x - bw / 2, item.x + 23, item.x - bw - 23]);
      for (const o of boxes) {
        xs.add(Math.ceil(o.r));
        xs.add(Math.floor(o.l - bw));
      }
      for (const origin of xs) {
        const x = clamp(origin, minX, xMax);
        const trial = (lo, hi) => {
          if (hi - lo < bh) return;
          const y = clamp(
            item.y - bh * 0.5,
            Math.max(lo, Math.min(topView, hi - bh)),
            Math.max(lo, Math.min(hi - bh, Math.max(topView, bottomView - bh))),
          );
          const dx = Math.max(0, x - item.x, item.x - x - bw),
            dy = Math.max(0, y - item.y, item.y - y - bh);
          const extra = Math.max(0, y + bh - h + m);
          const offscreen = Math.max(0, y + bh - bottomView) + Math.max(0, topView - y);
          const score =
            extra * 2.8 +
            offscreen * 2.4 +
            Math.hypot(dx, dy) +
            Math.abs(preferred - bw) * 0.28 +
            Math.max(0, -x, x + bw - w) * 0.43 +
            0.09 * (Math.abs(x + bw / 2 - item.x) + Math.abs(y + bh / 2 - item.y));
          if (!best || score < best.score) best = { x, y, bw, bh, score, extra };
        };
        let y = m;
        for (const o of boxes) {
          if (o.r <= x || o.l >= x + bw || o.b <= y) continue;
          trial(y, o.t);
          y = Math.max(y, o.b);
        }
        trial(y, Math.max(h - m, y + bh));
      }
    }
    const { x, y, bw, bh, extra } = best;
    const dx = item.x - clamp(item.x, x, x + bw),
      dy = item.y - clamp(item.y, y, y + bh);
    const lr = Math.abs(dx) > Math.abs(dy);
    bubble.dataset.side = lr ? (dx < 0 ? 'r' : 'l') : dy < 0 ? 'b' : 't';
    bubble.style.setProperty('--arrow', clamp(lr ? item.y - y : item.x - x, 18, (lr ? bh : bw) - 18) + 'px');
    bubble.style.width = bw + 'px';
    place(bubble, x, y);
    body.style.paddingBottom = extra ? Math.ceil(extra) + 'px' : '';
  }
  const sections = {
    llm: [
      ['Reasoning & routing', ['Reasoning', 'Routing']],
      ['Labels & evaluation', ['Labeling', 'PAC labeling', 'Evaluation', 'Selection']],
      ['Provenance & audits', ['Auditing']],
    ],
    pi: [
      ['Conformal prediction', ['Coverage', 'Prediction sets', 'Spatial prediction']],
      ['PAC risk control', ['Reasoning', 'PAC labeling']],
      ['Selection & ranking', ['Selection', 'Ranking']],
      ['Routing & data audits', ['Routing', 'Auditing']],
      ['Related inference', ['Evaluation']],
    ],
    sp: [
      ['Spatial transfer', ['Transfer learning']],
      ['Image classification', ['Spatial prediction']],
    ],
    hd: [
      ['Robust estimation', ['Robust estimation']],
      ['Survival analysis', ['Survival analysis']],
      ['Transfer learning', ['Transfer learning']],
    ],
    bio: [
      ['Jaw shape', ['Jaw shape']],
      ['Joint morphology', ['Joint morphology']],
    ],
  };
  function pinDetails(item, keyboard = false) {
    pinned = item;
    show(item);
    announceSelection();
    if (keyboard) {
      restoring = true;
      item.b.focus({ preventScroll: true });
      restoring = false;
    }
    if (root.closest('#research') && bubble.getBoundingClientRect().bottom > innerHeight)
      bubble.scrollIntoView({
        block: 'nearest',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
  }
  function topicButton(holder, id) {
    const t = nodes.find((n) => n.id === id);
    const go = text(holder, 'button', t.short);
    go.type = 'button';
    go.dataset.topic = id;
    go.style.setProperty('--shade', tone(id));
    go.setAttribute('aria-label', `Show topic ${t.name}`);
    go.addEventListener('click', (e) => pinDetails(t, e.detail === 0));
  }
  function paperButton(line, paper, topic = null) {
    const ref = text(line, 'button', `[${paper.no}]`);
    ref.type = 'button';
    ref.dataset.cite = paper.id;
    ref.setAttribute('aria-label', `Show paper ${paper.no}. ${paper.title}`);
    ref.addEventListener('click', (e) => pinDetails(paper, e.detail === 0));
    const pick = () => {
      clearTimeout(hideTimer);
      emphasize(paper);
    };
    const restore = () => {
      if (current === topic) emphasize(topic);
    };
    ref.addEventListener('pointerenter', pick);
    ref.addEventListener('focus', pick);
    ref.addEventListener('pointerleave', restore);
    ref.addEventListener('blur', restore);
  }
  function citations(topic, chosen) {
    const holder = $('.related'),
      shown = new Set();
    for (const [label, groups] of [...(sections[topic.id] || []), ['Related work', null]]) {
      const work = chosen
        .filter((p) => {
          // 基于参数模型的评估与溯源检验是相关问题，单列以免暗示它们都有分布自由保证。
          const related =
            topic.id === 'pi' && ['qiu-token-ranking-2026', 'qiu-llm-provenance-2026'].includes(p.id);
          return (!groups || groups.includes(related ? 'Evaluation' : p.group)) && !shown.has(p.id);
        })
        .sort((a, b) => b.no - a.no);
      if (!work.length) continue;
      const line = text(holder, 'div', '');
      line.className = 'refs';
      text(line, 'span', label);
      for (const paper of work) {
        shown.add(paper.id);
        paperButton(line, paper, topic);
      }
    }
  }
  function show(item) {
    clearTimeout(hideTimer);
    bubble.dataset.pinned = String(pinned === item);
    for (const target of [...nodes, ...stars]) {
      target.b.setAttribute('aria-pressed', String(target === pinned));
      target.b.setAttribute('aria-expanded', String(target === item));
    }
    if (current === item && !bubble.hidden) return;
    if (current) current.b.removeAttribute('aria-describedby');
    current = item;
    item.b.setAttribute('aria-describedby', 'za-bubble');
    const selected = emphasize(item),
      topic = !!item.layers;
    const meta = $('.meta'),
      extra = $('.related');
    meta.replaceChildren();
    extra.replaceChildren();
    bubble.dataset.kind = topic ? 'topic' : 'paper';
    bubble.style.setProperty('--tone', tone(topic ? item.id : item.ids[0]));
    if (topic)
      meta.textContent = `${item.layers.map((i) => levels[i]).join(' · ')}   /   ${selected.length} papers`;
    else {
      glyph(meta, item.type, item.ids.map(tone), 16);
      text(meta, 'span', `${item.type}   ·   ${item.venueLabel} ${item.year}`);
    }
    $('.bubble h3').textContent = topic ? item.name : item.title;
    $('.bubble p').textContent = topic ? item.idea : item.why;
    $('.bubble p').hidden = !$('.bubble p').textContent;
    if (topic) citations(item, selected);
    else {
      const line = text(extra, 'div', '');
      line.className = 'pair';
      const ref = text(line, 'a', `[${item.no}]`);
      linkTo(ref, item);
      ref.setAttribute('aria-label', `Go to publication ${item.no}. ${item.title}`);
      item.ids.forEach((id, i) => {
        if (i) text(line, 'span', '×').setAttribute('aria-hidden', 'true');
        topicButton(line, id);
      });
    }
    bubble.hidden = false;
    placeBubble(item);
  }
  function dismiss() {
    clearTimeout(hideTimer);
    if (current) {
      current.b.removeAttribute('aria-describedby');
      current.b.setAttribute('aria-expanded', 'false');
      current.b.setAttribute('aria-pressed', 'false');
    }
    current = null;
    bubble.hidden = true;
    body.style.paddingBottom = '';
    emphasize(null);
  }
  function cool() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (pinned) show(pinned);
      else dismiss();
    }, 185);
  }
  function bind(item) {
    const b = item.b;
    b.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && !pinned && menu.hidden && !holdHover) show(item);
    });
    b.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse' && !pinned && current === item) cool();
    });
    b.addEventListener('focus', () => {
      if (b.matches(':focus-visible') && !restoring) {
        pinned = null;
        show(item);
      }
    });
    b.addEventListener('blur', (e) => {
      if (!bubble.contains(e.relatedTarget) && !pinned) cool();
    });
    b.setAttribute('aria-controls', 'za-bubble');
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', () => {
      if (pinned === item) unpin();
      else pinDetails(item);
    });
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey && pinned === item)) {
        e.preventDefault();
        pinDetails(item);
        ($('.related :is(a,button)') || $('.close')).focus({ preventScroll: true });
      }
    });
  }
  let restoring = false;
  function unpin(focus = false) {
    const was = current;
    pinned = null;
    dismiss();
    if (focus && was) {
      restoring = true;
      was.b.focus({ preventScroll: true });
      restoring = false;
    }
    announceSelection();
  }
  function announceSelection() {
    $('.status').textContent = pinned?.name || pinned?.title || '';
  }
  // 依据层次和该层的主题数量分配位置，手机端让较窄的区域错开。
  function arrange(w, h, gutter, narrow, compact) {
    const space = w - gutter;
    const withBio = topics.some((t) => t.id === 'bio');
    const anchors = narrow
      ? {
          llm: [withBio ? 0.248 : 0.279, 0.149],
          pi: [0.272, 0.742],
          sp: [0.821, withBio ? 0.346 : 0.316],
          hd: [0.793, 0.825],
          bio: [0.747, 0.095],
        }
      : {
          llm: [withBio ? 0.2 : 0.223, 0.187],
          pi: [0.287, 0.746],
          sp: [0.792, 0.31],
          hd: [0.792, 0.795],
          bio: [0.508, 0.122],
        };
    const groups = new Map();
    for (const t of topics) {
      const key = t.layers.join('-');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(t);
    }
    const placed = [];
    for (const spec of topics) {
      const t = { ...spec };
      const row = groups.get(t.layers.join('-')),
        rank = row.indexOf(spec);
      const lo = t.layers[0],
        hi = t.layers.at(-1);
      const [frac, yf] = anchors[t.id] || [(rank + 0.5) / row.length, (lo + 0.5 + (hi - lo) * 0.5) / 3];
      const base = Math.min(
        space * (narrow ? 0.427 : t.id === 'hd' ? 0.286 : lo === 0 ? 0.293 : 0.366),
        narrow ? 173 : 214,
      );
      const illustration =
        clamp(space * (narrow ? 0.14 : 0.09), compact ? 42 : 48, narrow ? 64 : 84) * (t.id === 'bio' ? 0.82 : 1);
      t.b = text($('.areas'), 'button', '');
      t.b.type = 'button';
      t.b.className = 'area';
      t.b.dataset.area = t.id;
      t.b.setAttribute('aria-label', `${t.name}, ${t.layers.map((i) => levels[i]).join(' and ')}`);
      t.b.style.setProperty('--tone', tone(t.id));
      t.b.style.setProperty('--ill', illustration + 'px');
      t.b.style.width = base + 'px';
      const plate = $('#za-' + t.id);
      if (plate) t.b.append(plate.content.cloneNode(true));
      const heading = text(t.b, 'b', t.name);
      const extent = Math.max(heading.offsetWidth, Math.min(base, illustration * 1.94));
      t.w = Math.min(base, Math.max(90, extent + 3));
      t.b.style.width = t.w + 'px';
      t.h = t.b.offsetHeight;
      const minX = gutter + t.w / 2 + 5,
        maxX = w - t.w / 2 - 7;
      const goalX = clamp(gutter + space * frac, minX, maxX),
        goalY = clamp(yf * h, t.h / 2 + 14, h - t.h / 2 - 16);
      const fits = (x, y) =>
        placed.every((o) => Math.abs(o.x - x) > (o.w + t.w) / 2 + 8 || Math.abs(o.y - y) > (o.h + t.h) / 2 + 14);
      if (fits(goalX, goalY)) {
        t.x = goalX;
        t.y = goalY;
      } else {
        let score = Infinity;
        for (let y = t.h / 2 + 12; y <= h - t.h / 2 - 14; y += 4)
          for (let x = minX; x <= maxX; x += 4) {
            if (!fits(x, y)) continue;
            const d = Math.hypot(x - goalX, (y - goalY) * 1.25);
            if (d < score) {
              score = d;
              t.x = x;
              t.y = y;
            }
          }
        if (!Number.isFinite(score)) return null;
      }
      place(t.b, t.x, t.y);
      placed.push(t);
    }
    return placed;
  }
  function scatter(w, h, gutter, hit, narrow, land) {
    const half = hit / 2,
      step = narrow ? 4 : 6,
      placed = [];
    const groups = new Map(),
      key = (ids) => [...ids].sort().join('|');
    for (const p of papers) {
      const k = key(p.ids);
      if (!groups.has(k)) groups.set(k, { records: [], spots: [] });
      groups.get(k).records.push(p);
    }
    const avoidCorner = !corner.hidden,
      cornerW = corner.offsetWidth,
      cornerH = corner.offsetHeight;
    const between = [];
    // 先求各主题独有与共有的空白，再在对应区域内铺开论文。所有论文都来自当前筛选结果。
    for (let gy = half + 4; gy < h - half - 2; gy += step)
      for (let gx = gutter + half; gx < w - half - 3; gx += step) {
        const x = gx + Math.sin(gx * 11.9 + gy * 0.71) * step * 0.35,
          y = gy + Math.cos(gy * 13.6 + gx * 0.53) * step * 0.35;
        if (avoidCorner && y < cornerH + half + 3 && x > w - cornerW - half - 4) continue;
        if (nodes.some((n) => Math.abs(n.x - x) < n.w / 2 + half + 3 && Math.abs(n.y - y) < n.h / 2 + half + 5))
          continue;
        const ids = [];
        let clear = Infinity;
        for (const n of nodes) {
          const dist = regionAt(n, x, y);
          if (dist > 0) ids.push(n.id);
          clear = Math.min(clear, Math.abs(dist));
        }
        const g = groups.get(key(ids));
        if (clear < 7) continue;
        if (!ids.length) between.push({ x, y, clear, level: (3 * y) / h, near: Infinity });
        if (!g) continue;
        let lo = land.top,
          hi = land.top + land.range;
        for (let r = 0; r < 7; r++) {
          const mid = (lo + hi) / 2;
          if (land.project(x, mid) < y + 6) lo = mid;
          else hi = mid;
        }
        g.spots.push({ x, y, clear, level: (3 * ((lo + hi) / 2 - land.top)) / land.range, near: Infinity });
      }
    // 首次出现的新交叉方向可能还没有重叠区，先在两主题之间留出双色标记的位置。
    for (const g of groups.values()) {
      if (g.spots.length || g.records[0].ids.length < 2) continue;
      const parents = nodes.filter((n) => g.records[0].ids.includes(n.id));
      const costs = between.map((s) => ({
        ...s,
        dist: parents.reduce((sum, n) => sum + Math.hypot(n.x - s.x, n.y - s.y) ** 2, 0),
      }));
      costs.sort((a, b) => a.dist - b.dist);
      g.spots = costs.slice(0, Math.ceil((hit / step) ** 2 * 4 * g.records.length));
    }
    const ordered = [...groups.values()].sort(
      (a, b) => a.spots.length / a.records.length - b.spots.length / b.records.length,
    );
    for (const { records, spots } of ordered) {
      if (!spots.length) return null;
      records.sort((a, b) => a.layer - b.layer || seed(a.id) - seed(b.id));
      const count = records.length;
      const xs = spots.map((p) => p.x),
        ys = spots.map((p) => p.y);
      const l = Math.min(...xs),
        r = Math.max(...xs),
        t = Math.min(...ys),
        b = Math.max(...ys);
      const spread = clamp(Math.sqrt((spots.length * step * step) / count) * 0.68, hit * 1.16, narrow ? 69 : 97);
      // 密集区域先尝试自然散布；若空间不足，沿不同方向依次排开，尽量避免整张地图被拉长。
      let chosen = [];
      for (let pass = 0; pass < 7 && chosen.length < count; pass++) {
        chosen = [];
        for (const s of spots) s.gap = s.near;
        for (let rank = 0; rank < count; rank++) {
          const p = records[rank],
            angle = tau * (seed(records[0].id + 'orbit') + rank * 0.618033989 + pass * 0.32);
          const tx = (l + r) * 0.5 + Math.cos(angle) * (r - l) * 0.392;
          const ty = t + (b - t) * (0.5 + 0.24 * Math.sin(angle) + 0.36 * ((rank + 0.5) / count - 0.5));
          let best = Infinity,
            point;
          for (const spot of spots) {
            if (spot.gap < 0) continue;
            const { x, y, gap, clear, level } = spot;
            const tier = (Math.max(0, Math.abs(level - p.layer - 0.5) - 0.48) * h) / 3;
            const score =
              pass < 3
                ? 0.54 * Math.hypot(x - tx, y - ty) +
                  tier * 0.49 +
                  Math.max(0, spread - gap) * 1.82 +
                  Math.max(0, (narrow ? 13 : 18) - clear) * 4.8 -
                  0.17 * clear
                : (pass % 2 ? y : -y) + 0.38 * (pass < 5 ? x : -x) + 0.42 * Math.max(0, 12 - clear);
            if (score < best) {
              best = score;
              point = spot;
            }
          }
          if (!point) break;
          chosen.push(point);
          for (const s of spots) {
            if (s.gap < 0) continue;
            const dx = Math.abs(s.x - point.x),
              dy = Math.abs(s.y - point.y);
            if (dx < hit && dy < hit) s.gap = -1;
            else if (dx < 110 && dy < 110) s.gap = Math.min(s.gap, Math.hypot(dx, dy));
          }
        }
      }
      if (chosen.length !== count) return null;
      chosen.sort((a, b) => a.level - b.level);
      for (const [idx, { x, y }] of chosen.entries()) {
        placed.push({ ...records[idx], x, y });
        for (const g of ordered)
          if (g.spots !== spots)
            for (const s of g.spots) {
              if (s.near < 0) continue;
              const dx = Math.abs(s.x - x),
                dy = Math.abs(s.y - y);
              if (dx < hit && dy < hit) s.near = -1;
              else if (dx < 110 && dy < 110) s.near = Math.min(s.near, Math.hypot(dx, dy));
            }
      }
    }
    return placed.sort((a, b) => b.no - a.no);
  }
  function render() {
    const w = plot.clientWidth;
    if (!w) return;
    const keep = pinned?.id;
    previousWidth = w;
    clearTimeout(hideTimer);
    current = null;
    pinned = null;
    bubble.hidden = true;
    body.style.paddingBottom = '';
    const narrow = w <= 565,
      compact = w < 425,
      gutter = narrow ? 22 : w < 710 ? 85 : 103;
    const coarse = matchMedia('(pointer:coarse)').matches;
    const hit = coarse || compact ? 44 : w < 740 ? 30 : 33;
    let h = Math.round(compact ? Math.max(615, 760 - (w - 300) * 0.92) : narrow ? 565 : clamp(w * 0.62, 484, 563));
    h += Math.max(0, topics.length - 5) * 68;
    plot.style.setProperty('--hit', hit + 'px');
    for (const container of [sea, rays, $('.terrain'), $('.zones'), $('.works'), $('.areas')])
      container.replaceChildren();
    if (!topics.length) {
      nodes = [];
      stars = [];
      plot.style.height = '290px';
      return;
    }
    let land;
    // 在小屏优先给出足够大的命中区，空间不足时增加地图高度。
    for (let pass = 0; pass < 12; pass++) {
      $('.areas').replaceChildren();
      plot.style.height = h + 'px';
      nodes = arrange(w, h, gutter, narrow, compact);
      if (nodes) prepareContours(w, h, gutter, narrow);
      land = nodes && landscape(w, h, gutter, narrow);
      stars = land && scatter(w, h, gutter, hit, narrow, land);
      if (stars) break;
      h += 68;
    }
    if (!stars) throw Error('The map does not fit its container.');
    land.paint();
    for (const t of nodes) bind(t);
    for (const p of stars) {
      p.b = text($('.works'), 'button', '');
      p.b.type = 'button';
      p.b.className = 'star';
      p.b.dataset.paper = p.id;
      p.b.setAttribute(
        'aria-label',
        `${p.no}. ${p.title}. ${p.type}, ${p.venueLabel} ${p.year}. ${p.ids.map(names).join(' and ')}`,
      );
      p.b.dataset.type = p.type;
      p.b.dataset.topics = p.ids.join(' ');
      p.b.style.setProperty('--tone', tone(p.ids[0]));
      const size = (p.ids.length > 1 ? 23 : 19) - (narrow ? 1 : 0);
      glyph(p.b, p.type, p.ids.map(tone), size);
      place(p.b, p.x, p.y);
      bind(p);
    }
    if (keep) {
      pinned = [...nodes, ...stars].find((n) => n.id === keep);
      if (pinned) show(pinned);
    } else emphasize(null);
  }
  $('.close').addEventListener('click', () => unpin(true));
  body.addEventListener('pointermove', (e) => {
    if (!holdHover || e.pointerType !== 'mouse') return;
    holdHover = false;
    const under = [...nodes, ...stars].find((o) => o.b.contains(e.target));
    if (under && !pinned && menu.hidden) show(under);
  });
  $('.map-body').addEventListener('pointerenter', () => clearTimeout(hideTimer));
  $('.map-body').addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse' && !pinned) cool();
  });
  bubble.addEventListener('pointerenter', () => clearTimeout(hideTimer));
  bubble.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse' && !pinned) cool();
  });
  bubble.addEventListener('focusin', () => clearTimeout(hideTimer));
  bubble.addEventListener('focusout', (e) => {
    if (!bubble.contains(e.relatedTarget) && !pinned) cool();
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!menu.hidden) {
        toggleMenu(false);
        trigger.focus({ preventScroll: true });
      } else if (current) unpin(true);
    }
  });
  const onDocumentClick = (e) => {
    if (!menu.hidden && !$('.topic-controls').contains(e.target)) toggleMenu(false);
    if (!current || bubble.contains(e.target) || e.target.closest?.('#z-atlas-pubs .area,#z-atlas-pubs .star'))
      return;
    unpin();
  };
  document.addEventListener('pointerdown', onDocumentClick);
  let viewportWidth = document.documentElement.clientWidth;
  const observer = new ResizeObserver(() => {
    if (plot.clientWidth && plot.clientWidth !== previousWidth) render();
    else if (current && plot.clientWidth && viewportWidth !== document.documentElement.clientWidth)
      placeBubble(current);
    viewportWidth = document.documentElement.clientWidth;
  });
  observer.observe(plot);
  observer.observe(document.documentElement, { box: 'border-box' });
  setupTopics();
  chooseTopics(featured, false);
  document.fonts?.ready.then(() => {
    if (!plot.clientWidth) return;
    if (nodes.some((t) => Math.abs(t.b.offsetHeight - t.h) > 1)) render();
    else if (current) placeBubble(current);
  });

  return () => {
    observer.disconnect();
    clearTimeout(hideTimer);
    document.removeEventListener('pointerdown', onDocumentClick);
  };
}
