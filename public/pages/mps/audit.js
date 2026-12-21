// 每行是同一提示下五个候选模型与目标模型的距离。演示使用固定随机种子。
function simulate(matrix) {
  let seed = 2027;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mean = xs => xs.reduce((a,b) => a+b,0) / xs.length;
  function scores(rows) {
    const centered = rows.map(row => { const m = mean(row); return row.map(x => x-m); });
    return rows[0].map((_,i) => {
      const column = centered.map(row => row[i]);
      const avg = mean(column);
      const se = Math.sqrt(mean(column.map(x => (x-avg)**2))/(rows.length-1));
      return {avg,se,t:avg/se};
    });
  }
  function shuffle(row) {
    const copy = row.slice();
    for(let i=copy.length-1;i>0;i--) {
      const j = Math.floor(random()*(i+1));
      [copy[i],copy[j]] = [copy[j],copy[i]];
    }
    return copy;
  }
  const steps = [], pool = [...'ABCDE'];
  while(pool.length>1) {
    const rows = matrix.map(row => pool.map(name => row['ABCDE'.indexOf(name)]));
    const stats = scores(rows);
    const min = Math.min(...stats.map(s=>s.t));
    const winner = pool[stats.findIndex(s=>s.t===min)];
    const draws = Array.from({length:999},()=>Math.min(...scores(rows.map(shuffle)).map(s=>s.t)));
    const hits = draws.filter(x=>x<=min).length;
    steps.push({pool:pool.slice(),rows,stats,min,winner,draws,hits,p:(hits+1)/1000});
    if(hits>=100) break;
    pool.splice(pool.indexOf(winner),1);
  }
  return steps;
}
const byId = id => document.getElementById(id);
const rounds = simulate([[53,16,74,56,55],[56,28,69,50,65],[47,28,49,63,52],[66,50,66,21,36],[70,51,62,47,42],[59,38,49,30,46],[55,46,51,52,67],[37,25,46,33,39],[53,16,47,23,31],[48,40,35,25,65],[65,33,37,43,36],[48,41,37,17,68]]);
const fmt = x => x.toFixed(3);
const asSet = names => names.length ? `{${names.join(', ')}}` : '∅';
let current = 0, alpha, active;
function setLevel(input) {
  alpha = input.value / 1000;
  for(const id of ['alpha','cutoff']) {
    byId(id).value = input.value;
    byId(id).setAttribute('aria-valuetext',fmt(alpha));
    byId(id+'-value').textContent = fmt(alpha);
  }
  const stop = rounds.findIndex(r=>r.p>alpha);
  active = rounds.slice(0,stop+1);
  const chosen = active.slice(0,-1).map(r=>r.winner);
  byId('set').textContent = asSet(chosen);
  byId('verdict').textContent = ['No source detected','One likely ancestor','Two likely ancestors'][chosen.length];
  byId('interpretation').textContent = (chosen.length ? `${chosen.join(' and ')} ${chosen.length===1?'passes':'pass'} the test. ` : '') + `The test stops in round ${active.length} because p = ${fmt(active.at(-1).p)} exceeds α = ${fmt(alpha)}.`;
  renderRound(Math.min(current,active.length-1));
}
function renderRound(index) {
  current=index;
  const r=active[index], pass=r.p<=alpha;
  const before=active.slice(0,index).map(x=>x.winner);
  const after=pass ? [...before,r.winner] : before;
  const controls=document.querySelector('.rounds');
  controls.replaceChildren(...active.map((step,i)=>{
    const button=document.createElement('button');
    button.textContent=`${i+1} · ${step.p<=alpha?'Add '+step.winner:'Stop'}`;
    button.setAttribute('aria-pressed',String(i===index));
    button.onclick=()=>{renderRound(i);controls.children[i].focus({preventScroll:true});};
    return button;
  }));
  byId('trace').innerHTML=`<div>Pool <b>${asSet(r.pool)}</b></div><div>Selected <b>${asSet(before)} → ${asSet(after)}</b></div><div>p = ${fmt(r.p)} ${pass?'≤':'>'} ${fmt(alpha)} · <b>${pass?'Add '+r.winner:'Stop'}</b></div>`;
  const row=(label,values)=>`<tr><th scope="row">${label}</th>${values.map((v,i)=>`<td class="${r.pool[i]===r.winner?'best':''}">${v}</td>`).join('')}</tr>`;
  const table=body=>`<table><thead><tr><th>Candidate</th>${r.pool.map(n=>`<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`;
  byId('matrix').innerHTML=table([['Mean gap','avg'],['Std. error','se'],['Score t','t']].map(([label,key])=>row(label,r.stats.map(s=>fmt(s[key])))).join(''))+`<p class="source-note">Round ${index+1} · ${r.winner} has the minimum score (${fmt(r.min)}). Highlighting marks the minimum before testing.</p>`;
  byId('raw').innerHTML=table(r.rows.map((xs,i)=>row('Prompt '+(i+1),xs)).join(''));
  const best=r.stats[r.pool.indexOf(r.winner)];
  const m=r.rows[0].reduce((a,b)=>a+b)/r.pool.length;
  byId('math').textContent=`For ${r.winner}, the first centered distance is ${r.rows[0][r.pool.indexOf(r.winner)]} − ${fmt(m)}. Across 12 prompts, the mean gap is ${fmt(best.avg)}. Its standard error is the sample standard deviation divided by √12. The score is ${fmt(best.avg)} / ${fmt(best.se)} ≈ ${fmt(best.t)}.`;
  const bins=42, lo=Math.floor(Math.min(r.min,...r.draws)), dx=600/bins;
  const scale=x=>600*(x-lo)/(-lo);
  const counts=Array(bins).fill(0),tail=counts.slice();
  for(const x of r.draws){const i=Math.min(bins-1,Math.floor(scale(x)/dx));counts[i]++;if(x<=r.min)tail[i]++;}
  const height=n=>n*125/Math.max(...counts);
  const marker=scale(r.min);
  byId('histogram').innerHTML=`<svg viewBox="-15 0 630 192" role="img" aria-label="Histogram of 999 permuted minima. ${r.hits} are at or below ${fmt(r.min)}.">${counts.map((n,i)=>`<rect x="${i*dx}" y="${155-height(n)}" width="${dx-1}" height="${height(n)}" fill="var(--blue)"/><rect x="${i*dx}" y="${155-height(tail[i])}" width="${dx-1}" height="${height(tail[i])}" fill="var(--orange)"/>`).join('')}<path d="M0 155H600 M${marker} 26V155" stroke="var(--ink)" stroke-width="1.5"/><text x="${Math.max(75,Math.min(525,marker))}" y="18">Observed ${fmt(r.min)}</text>${Array.from({length:5},(_,i)=>`<text x="${150*i}" y="179">${+(lo*(1-i/4)).toFixed(2)}</text>`).join('')}</svg>`;
  byId('legend').textContent=`Permutation minima · The vertical line marks the observed score. ${r.hits} of 999 minima fall at or below it (rust). Bar height shows frequency.`;
  byId('calculation').textContent=`p = (1 + ${r.hits}) / (1 + 999) = ${fmt(r.p)}`;
  byId('decision').textContent=pass ? `Reject the joint null. Move ${r.winner} to the source set and recompute all scores using only ${active[index+1].pool.join(', ')}.` : `Stop and return ${asSet(after)}. Even the strongest remaining candidate, ${r.winner}, does not clear the threshold. The test provides too little evidence to add another model.`;
  byId('prev').disabled=index===0;
  byId('next').disabled=!pass;
}
for(const id of ['alpha','cutoff']) byId(id).oninput=e=>setLevel(e.target);
for(const [id,delta] of [['prev',-1],['next',1]]) byId(id).onclick=()=>{renderRound(current+delta);byId('trace').scrollIntoView({block:'start'});};
setLevel(byId('alpha'));
