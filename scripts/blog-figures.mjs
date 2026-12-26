// 图 2 和图 6 在同一个位置显示同一题，便于对照校准和实际使用。
export const outcomes = Array.from({ length: 100 }, (_, i) => {
  if (i >= 60) return 'slow';
  if ([4, 26, 43].includes(i)) return 'loss';
  if ([12, 57].includes(i)) return 'gain';
  return 'same';
});

// 两个分布都由文中的假设直接计算。预先生成各状态，让图在没有脚本时仍可读。
function binomialCDF(n, p, k) {
  let mass = (1 - p) ** n;
  let sum = mass;
  for (let j = 1; j <= k; j++) {
    mass *= (n - j + 1) / j * p / (1 - p);
    sum += mass;
  }
  return Math.min(1, sum);
}

function controls(label, choices, selected = 0) {
  return `<div class="choices" hidden><span>${label}</span>
    <div class="switch" role="group" aria-label="${label}">${choices.map((choice, index) =>
      `<button type="button" aria-pressed="${index === selected}">${choice}</button>`
    ).join('')}</div></div>`;
}

// 只缩放曲线，刻度与图注使用正文的字号，手机上也可读。
function curve(yAt) {
  return Array.from({ length: 301 }, (_, i) =>
    `${i ? 'L' : 'M'}${i * 2},${(190 * (1 - yAt(i / 300))).toFixed(2)}`
  ).join('');
}

const rankChoices = [90, 94, 95];
function coveragePanel(k, index) {
  // 第 k 个顺序统计量经连续分布函数变换后服从 Beta(k, 100-k)。
  let factor = 99;
  for (let j = 1; j < k; j++) factor *= (99 - j) / j;
  const line = curve(x => {
    const c = .7 + .3 * x;
    return factor * c ** (k - 1) * (1 - c) ** (99 - k) / 21;
  });
  const probability = binomialCDF(99, .1, 99 - k);
  const below = `${(100 * probability).toFixed(1)}%`;
  return `<div class="panel" ${index ? 'hidden' : ''}>
    <div class="distribution">
      <div class="plot">
        <svg viewBox="0 0 600 190" preserveAspectRatio="none" role="img" aria-label="With the ${k}th delay, ${below} of timetables fall below 90% on-time coverage.">
          <defs>
            <clipPath id="shortfall-${k}"><rect width="400" height="190"/></clipPath>
            <pattern id="hatch-${k}" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M-2 2L2 -2M0 8L8 0M6 10L10 6" class="hatch"/>
            </pattern>
          </defs>
          <path class="area" d="${line}V190H0Z"/>
          <path clip-path="url(#shortfall-${k})" fill="url(#hatch-${k})" d="${line}V190H0Z"/>
          <path class="curve" d="${line}"/>
          <path class="threshold" d="M400 0V190"/>
        </svg>
        <span class="limit-label" style="left:66.6667%">90% target</span>
        <div class="plot-note"><strong>${below}</strong> below target</div>
      </div>
      <div class="x-axis"><span>70%</span><span>80%</span><span>90%</span><span>100%</span></div>
      <div class="axis-title">True on-time rate for one fixed timetable</div>
    </div>
    <p class="result">Using the ${k}th delay, the average on-time rate is <b>${k}%</b>. The chance of choosing a timetable below target is <b>${below}</b>.</p>
  </div>`;
}

export const coverageFigure = `<figure id="timetable" class="experiment" aria-labelledby="coverage-title">
  <figcaption id="coverage-title"><span>Fig. 01 &nbsp; / &nbsp; Illustration</span>How often does a timetable fall short?</figcaption>
  <p>Each dispatcher sorts 99 delays. The striped area counts the share of timetables that miss the 90% target.</p>
  ${controls('Delay used as the buffer', rankChoices.map(k => `${k}th`))}
  <div aria-live="polite">${rankChoices.map(coveragePanel).join('')}</div>
  <details class="derivation"><summary>Where do these numbers come from?</summary>
    <p>Take the population’s 90th percentile of delay. Each of the 99 past delays has a 90% chance of falling below it. The 90th delay in our sample is too small if at least 90 of the 99 fall below that point. The binomial probability is 46.4%.</p>
    <p>For independent, identically distributed continuous delays, the on-time rate for the <i>k</i>th delay follows a Beta(<i>k</i>, 100 − <i>k</i>) distribution. Its mean is <i>k</i>/100. The plot shows the density from 70% to 100%. The percentages include the full tail. See <a href="https://arxiv.org/pdf/2107.07511#page=14">Angelopoulos and Bates, Section 3.2</a>.</p>
  </details>
</figure>`;

function approvalPanel(n, index) {
  const naive = Math.floor(n * .03);
  let strict = naive;
  while (strict >= 0 && binomialCDF(n, .03, strict) > .05) strict--;
  const scenario = (risk, label) => {
    const row = (k, name, kind) => {
      const probability = 100 * binomialCDF(n, risk, k);
      const percent = probability > 99.95 ? '&gt;99.9%' :
        `${probability.toFixed(probability < .1 ? 3 : 1)}%`;
      return `<div class="chance ${kind}">
        <span>${name}</span>
        <span class="chance-track" aria-hidden="true"><i style="width:${probability}%"></i></span>
        <b>${percent}</b>
      </div>`;
    };
    return `<div class="scenario">
      <h4>${label} <span>True risk ${Math.round(100 * risk)}%</span></h4>
      ${row(naive, 'Observed rate', 'empirical')}
      ${row(strict, '95% upper bound', 'exact')}
    </div>`;
  };
  return `<div class="panel" ${index ? 'hidden' : ''}>
    <p class="criterion">Out of <b>${n}</b> questions, the observed-rate check allows <b>${naive}</b> added errors. The exact check allows <b>${strict}</b>.</p>
    <div class="probabilities">
      ${scenario(.05, 'Over budget')}
      ${scenario(.01, 'Within budget')}
    </div>
    <p class="result">${n === 100
      ? 'The stricter check rarely approves the bad rule. It also turns down the good rule nearly two times in three.'
      : 'With five times the evidence, the stricter check approves the good rule in more than nine out of ten samples.'}</p>
  </div>`;
}

export const approvalFigure = `<figure id="false-approval" class="experiment" aria-labelledby="approval-title">
  <figcaption id="approval-title"><span>Fig. 03 &nbsp; / &nbsp; Exact calculation</span>Which rules pass the check?</figcaption>
  <p>Keep the risk limit at 3%. Each bar shows the chance of approval over fresh samples of fully checked questions.</p>
  ${controls('Questions checked', ['100', '500'])}
  <div aria-live="polite">${[100, 500].map(approvalPanel).join('')}</div>
  <details class="derivation"><summary>How is the approval rate calculated?</summary>
    <p>Fix a rule with true risk <i>p</i>. If a check allows up to <i>k</i> errors, its approval rate is the chance of at most <i>k</i> errors in <i>n</i> independent trials with error probability <i>p</i>.</p>
    <p>The first check allows 3% of the sample. For the second, find the largest count whose lower-tail probability at a true risk of 3% is at most 5%. This gives the same decision as comparing a one-sided 95% Clopper–Pearson upper bound with 3%.</p>
  </details>
</figure>`;

// 两条曲线共用坐标轴。刻度和末端数值用 HTML，避免窄屏等比缩小文字。
function comparisonChart({ series, xTicks, xTitle, yTicks, yTitle, yPosition, step = false, logX = false }) {
  const scale = logX ? Math.log10 : x => x;
  const xPosition = x => (scale(x) - scale(xTicks[0])) / (scale(xTicks.at(-1)) - scale(xTicks[0]));
  const path = points => points.map(([x, value], i) => {
    const xx = (600 * xPosition(x)).toFixed(2);
    const yy = (200 * yPosition(value)).toFixed(2);
    return i && step ? `H${xx}V${yy}` : `${i ? 'L' : 'M'}${xx},${yy}`;
  }).join('');
  const key = series.map(({ name, end }, i) =>
    `<span class="series-${i}">${name} <b>${end}</b></span>`).join('');
  const label = series.map(s => `${s.name} ${s.end}`).join(', ');
  return `<div class="comparison">
    <div class="measure">${yTitle}</div>
    <div class="plot">
      ${yTicks.map(([value, text]) => `<span class="y-tick" style="top:${yPosition(value) * 100}%">${text}</span>`).join('')}
      <svg viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="${yTitle} at ${xTicks.at(-1)}. ${label}.">
        ${yTicks.map(([value]) => `<path class="${step && value === .05 ? 'threshold' : 'grid-line'}" d="M0 ${200 * yPosition(value)}H600"/>`).join('')}
        ${series.map(({ points }, i) => `<path class="curve series-${i}" d="${path(points)}"/>`).reverse().join('')}
      </svg>
      ${series.map(({ points }, i) => `<i class="endpoint series-${i}" style="top:${yPosition(points.at(-1)[1]) * 100}%" aria-hidden="true"></i>`).join('')}
    </div>
    <div class="comparison-ticks">${xTicks.map(x => `<span style="left:${xPosition(x) * 100}%">${logX && x >= 1000 ? `${x / 1000}k` : x}</span>`).join('')}</div>
    <div class="axis-title">${xTitle}</div>
  </div>
  <div class="series-key">${key}</div>`;
}

// 已经获批的路径退出递推，避免把同一条流上的多次通过当成独立事件。
function approvalHistory(stride, passes) {
  const live = new Float64Array(501);
  live[0] = 1;
  let total = 0;
  const points = [[0, 0]];
  for (let n = 1; n <= 500; n++) {
    for (let k = n; k > 0; k--) live[k] = .969 * live[k] + .031 * live[k - 1];
    live[0] *= .969;
    if (n % stride) continue;
    const before = total;
    for (let k = 0; k <= n && passes(n, k); k++) {
      total += live[k];
      live[k] = 0;
    }
    if (total > before || n === 500) points.push([n, total]);
  }
  return points;
}

const checks = [1, 5, 50, 500];
function anytimePanel(count) {
  const stride = 500 / count;
  const fixed = approvalHistory(stride, (n, k) => binomialCDF(n, .03, k) <= .05);
  const bet = approvalHistory(stride, (n, k) =>
    k * Math.log(.01 / .03) + (n - k) * Math.log(.99 / .97) >= Math.log(20));
  const percent = points => `${(100 * points.at(-1)[1]).toFixed(2)}%`;
  const schedule = count === 1 ? 'Checking only at the end' :
    stride === 1 ? 'Checking after every question' : `Checking every ${stride} questions`;
  return `<div class="panel" ${count === 500 ? '' : 'hidden'}>
    ${comparisonChart({
      series: [
        { name: 'Fixed-time test', points: fixed, end: percent(fixed) },
        { name: 'Anytime bet', points: bet, end: percent(bet) },
      ],
      xTicks: [0, 100, 200, 300, 400, 500], xTitle: 'Questions seen',
      yTicks: [[0, '0%'], [.05, '5%'], [.1, '10%'], [.15, '15%']],
      yTitle: 'Chance of at least one false approval', yPosition: p => 1 - p / .15, step: true,
    })}
    <p class="result">${schedule}, the fixed-time test approves the unsafe rule in <b>${percent(fixed)}</b> of streams. The bet does so in <b>${percent(bet)}</b>. ${count === 1 ? 'Both stay below 5% at this one planned check.' : 'Only the bet stays below the 5% line.'}</p>
  </div>`;
}

export const anytimeFigure = `<figure id="anytime-checks" class="experiment" aria-labelledby="anytime-title">
  <figcaption id="anytime-title"><span>Fig. 05 &nbsp; / &nbsp; Exact calculation</span>What if we stop at the first pass?</figcaption>
  <p>One rule has a true risk of 3.1%. We see every loss. Change how often we test the rule against a 3% limit.</p>
  ${controls('Checks in 500 questions', checks, checks.length - 1)}
  <div aria-live="polite">${checks.map(anytimePanel).join('')}</div>
  <details class="derivation"><summary>How do the two checks work?</summary>
    <p>The fixed-time test reuses the exact binomial check from <a href="#false-approval">Figure 3</a> at each chosen time. The bet starts at one. Each added error multiplies the balance by 0.01/0.03. Each other outcome multiplies it by 0.99/0.97. We check for a balance of at least 20 on the same schedule.</p>
    <p>At 3% risk the average multiplier is one. Above 3% it is smaller. This simple bet illustrates the idea with fully observed losses. B-PAC also has to handle missing answers.</p>
    <p>To compute the curves, track the number of errors in each stream that has yet to pass. At each question, 3.1% of the probability at each count moves up by one error. At a check, remove all passing streams and add their probability to the curve. This counts each stream only once.</p>
  </details>
</figure>`;

export const auditFigure = `<figure id="missing-answers" class="experiment" aria-labelledby="audit-title">
  <figcaption id="audit-title"><span>Fig. 06 &nbsp; / &nbsp; Illustration</span>Which answers can we still check?</figcaption>
  <p>Each mark is in the same place as in Figure 2. A dash means we skipped the slow call, so we cannot tell whether it would have helped.</p>
  ${controls('Check fast answers', ['Never', '10%', 'All'])}
  <div aria-live="polite">${[0, .1, 1].map((rate, index) => {
    // 中间一档展示一次可能的抽查记录，与下方对随机抽查取平均的概率分开。
    const audited = new Set([0, 16, 21, 36, 42, 55]);
    const cells = outcomes.map((outcome, i) => {
      const checked = rate === 1 || (rate === .1 && audited.has(i));
      const kind = outcome === 'slow' ? 'slow' : !checked ? 'unseen' : outcome === 'loss' ? 'loss' : 'checked';
      return `<i class="${kind}"></i>`;
    });
    const note = rate === 0 ? 'All three added errors are hidden. The 40 slow calls leave the other 60 answers unchecked.'
      : rate === 1 ? 'All three added errors are visible. We now pay for 100 slow calls, just as we would without a fast model.'
      : 'This example checks six fast answers and misses all three errors. With independent 10% checks, the chance of missing all three is 0.9³ = 72.9%.';
    const checks = rate === 1 ? 60 : rate === 0 ? 0 : audited.size;
    return `<div class="panel" ${index ? 'hidden' : ''}>
      <div class="breakdown">
        <div class="dot-grid" aria-hidden="true">${cells.join('')}</div>
        <div class="legend">
          <span><i class="unseen"></i><b>${60 - checks}</b> Fast answers left unchecked</span>
          <span><i class="checked"></i><b>${rate === 1 ? 57 : checks}</b> Checked with no added error</span>
          <span><i class="loss"></i><b>${rate === 1 ? 3 : 0}</b> Added errors found</span>
          <span><i class="slow"></i><b>40</b> Sent to the slow model</span>
        </div>
      </div>
      <p class="result">${note}</p></div>`;
  }).join('')}</div>
</figure>`;

// 两臂的样本均值差标准化为 Z。给定 |Z|=z，选错的概率是 Φ(−z√(T/2))。
// 把两个标准正态量改写为极坐标，对夹角积分。只算被接受且选错的联合概率。
function twoArmError(t, cutoff) {
  const angle = Math.atan(Math.sqrt(2 / t));
  if (!cutoff) return angle / Math.PI;
  const slices = 512;
  let sum = 0;
  for (let j = 0; j < slices; j++) {
    const theta = angle * (j + .5) / slices;
    sum += Math.exp(-.5 * (cutoff / Math.sin(theta)) ** 2);
  }
  return sum * angle / (slices * Math.PI);
}

// 标准正态分布的双侧中心区间端点 Φ⁻¹((1+β)/2)。
const budgets = [[0, 0], [.05, .06270677794321383], [.1, .12566134685507413]];
function priorPanel([budget, cutoff]) {
  const samples = Array.from({ length: 99 }, (_, i) => 20 + 10 * i);
  const random = samples.map(t => [t, (1 - budget) * twoArmError(t, 0)]);
  const targeted = samples.map(t => [t, twoArmError(t, cutoff)]);
  const end = points => points.at(-1)[1];
  const percent = points => `${Number((end(points) * 100).toPrecision(3))}%`;
  const count = points => Math.round(end(points) * 100000).toLocaleString('en-US');
  return `<div class="panel" ${budget === .1 ? '' : 'hidden'}>
    ${comparisonChart({
      series: [
        { name: 'Defer at random', points: random, end: percent(random) },
        { name: 'Defer on close calls', points: targeted, end: percent(targeted) },
      ],
      xTicks: [20, 250, 500, 750, 1000], xTitle: 'Scores per task, split equally between two arms',
      yTicks: [[.1, '10%'], [.01, '1%'], [.001, '0.1%'], [.0001, '0.01%'], [.00001, '0.001%']],
      yTitle: 'Chance of a wrong pick across all tasks', yPosition: p => (-1 - Math.log10(p)) / 4,
    })}
    <p class="result">${budget === 0
      ? `Both rules must pick a winner, so the curves overlap. At 1,000 scores per task, we expect about <b>${count(random)} wrong picks</b> per 100,000 tasks.`
      : `At 1,000 scores per task, both rules send about ${(budget * 100000).toLocaleString('en-US')} of every 100,000 tasks for review. We expect about <b>${count(random)} wrong picks</b> if we defer at random and <b>${count(targeted)}</b> if we defer on close calls.`}</p>
  </div>`;
}

export const priorFigure = md => `<figure id="near-ties" class="experiment" aria-labelledby="prior-title">
  <figcaption id="prior-title"><span>Fig. 07A &nbsp; / &nbsp; Known Gaussian prior</span>Which questions should go to review?</figcaption>
  <p>Both rules have the same review budget. The curves give the model’s average risk for a fresh task. Each grid line down marks a tenfold drop.</p>
  ${controls('Abstention budget', budgets.map(([b]) => `${b * 100}%`), budgets.length - 1)}
  <div aria-live="polite">${budgets.map(priorPanel).join('')}</div>
  <details class="derivation"><summary>How is this example calculated?</summary>
    ${md.render(String.raw`For each task, draw two independent standard normal means. Each score equals its arm’s mean plus independent standard normal noise. Give each arm half the scores and pick the higher sample mean unless we abstain.

Divide the difference in sample means by its standard deviation, $\sqrt{2+4/T}$, to get a standard normal variable $Z$. To defer on 10% of tasks, take the middle 10% of this distribution, where $|Z|<0.12566$ to five decimal places.

Given $Z$, the chance that the higher sample mean belongs to the worse arm is $\Phi(-|Z|\sqrt{T/2})$, where $\Phi$ is the standard normal distribution function. The blue curve integrates this chance over the two tails. For random deferral, we integrate over the whole distribution and multiply by the share answered.

For a fixed pair with a true gap of 0.01, the sample difference is normal with mean 0.01 and standard deviation $2/\sqrt{T}$. At $T=1{,}000$, about 99.5% of this distribution lies between $-0.178$ and $0.178$.

This is a numerical calculation for two equally sampled arms. The paper studies adaptive sampling with any fixed number of arms.`)}
  </details>
  <p class="figure-link"><a href="#eq-13">How does this relate to PAC Reasoning? ↓</a></p>
</figure>`;

// 固定错误数，反解单侧 95% 二项上界。图 7B 的横轴是独立校准任务数。
function binomialUpper(n, errors) {
  if (errors === 0) return -Math.expm1(Math.log(.05) / n);
  let low = 0, high = 1;
  for (let i = 0; i < 55; i++) {
    const mid = (low + high) / 2;
    if (binomialCDF(n, mid, errors) > .05) low = mid;
    else high = mid;
  }
  return high;
}

const per = 100000;
const target = 3 / per;
const modelRisk = twoArmError(1000, budgets.find(([b]) => b === .1)[1]);
const counts = [0, 1, 3];
function calibrationPanel(errors) {
  const sizes = Array.from({ length: 91 }, (_, i) => Math.round(100 * 10 ** (i / 30)));
  const bound = sizes.map(n => [n, per * binomialUpper(n, errors)]);
  const upper = bound.at(-1)[1];
  const verdict = upper <= per * target ? 'just below' : 'above';
  return `<div class="panel" ${errors ? 'hidden' : ''}>
    ${comparisonChart({
      series: [
        { name: '95% upper bound', points: bound, end: upper.toFixed(3) },
        { name: 'Gaussian model', points: [[100, per * modelRisk], [per, per * modelRisk]], end: (per * modelRisk).toFixed(2) },
      ],
      xTicks: [100, 1000, 10000, per], logX: true, xTitle: 'Independent calibration tasks',
      yTicks: [[1, '1'], [10, '10'], [100, '100'], [1000, '1k'], [10000, '10k']],
      yTitle: 'Wrong picks per 100,000 tasks', yPosition: r => 1 - Math.log10(r) / 4,
    })}
    <p class="result">With <b>${errors} ${errors === 1 ? 'error' : 'errors'}</b> in 100 tasks, the upper bound is <b>${(bound[0][1] / 1000).toFixed(2)}%</b>. With the same count in 100,000 tasks it is <b>${upper.toFixed(3)} per 100,000</b>, ${verdict} our limit of three.</p>
  </div>`;
}

export const calibrationFigure = md => `<figure id="prior-calibration" class="experiment" aria-labelledby="calibration-title">
  <figcaption id="calibration-title"><span>Fig. 07B &nbsp; / &nbsp; Offline PAC calibration</span>Can we certify three wrong picks per 100,000?</figcaption>
  <p>Fix the <a href="#near-ties">rule from Figure 7A</a> at 1,000 scores and 10% review under the prior. Compare the model’s prediction with the upper bound from past tasks. Each point assumes a sample size chosen in advance.</p>
  ${controls('Wrong picks observed', counts)}
  <div aria-live="polite">${counts.map(calibrationPanel).join('')}</div>
  <details class="derivation"><summary>Why does a perfect record take so many tasks?</summary>
    ${md.render(String.raw`The blue line is the same model prediction at every sample size. The dashed line uses only the observed binary losses and the exact one-sided binomial bound. Each tick on either axis is a factor of ten. The legend gives the values at 100,000 tasks.

If the true risk is $p$, the chance of seeing zero errors in $n$ independent tasks is $(1-p)^n$. Setting this equal to 5% gives the upper bound $1-0.05^{1/n}$. Even with zero errors we need at least **${Math.ceil(Math.log(.05) / Math.log1p(-target)).toLocaleString('en-US')} tasks** for this check to certify three in 100,000.

At the model’s risk of about $2.60/100{,}000$, the chance of a perfect record over 100,000 tasks is about **${(100 * Math.exp(per * Math.log1p(-modelRisk))).toFixed(1)}%**. For one or three observed errors, the bound uses the probability of seeing that many errors or fewer.`)}
    <p>Choosing when to stop after looking at the results would require an <a href="#anytime-checks">anytime-valid check</a>.</p>
  </details>
</figure>`;
