import { analyze } from './assets/impactline.js';
import { sample } from './data/samples.js';
const o={today:'2026-12-09T23:59:59+09:00'};
for (const kind of ['bad','clean']) for (const lang of ['ko','en']) {
  const r=analyze(sample(kind,lang),o);
  console.log(kind,lang,r.score,r.grade,r.band,'sys',r.stats.systems,'find',r.findings.length,'H',r.stats.highCount,'M',r.stats.medCount,'L',r.stats.lowCount,'axes',JSON.stringify(r.axes),'pen',r.stats.penalty,'HS',r.stats.highSystems, 'stats',JSON.stringify({hi:r.stats.highImpact,as:r.stats.assessed,none:r.stats.none,doc:r.stats.documented,dis:r.stats.disclosed}));
  if(kind==='bad'&&lang==='ko') console.log(r.findings.map(f=>f.code+':'+f.severity).join(' '));
}
