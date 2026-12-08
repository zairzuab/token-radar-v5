// Independent replay of fix-round measurements; never chooses a model.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const dir=process.argv[2]??'out',v=JSON.parse(readFileSync(dir+'/validation.json','utf8')),rows=JSON.parse(readFileSync(dir+'/board.json','utf8')).rows;
const old=JSON.parse(readFileSync('out-upgrade-a/board.json','utf8')).rows;
assert.deepEqual(rows.map(p=>p.slug).sort(),old.map(p=>p.slug).sort());
for(const p of rows)assert.deepEqual(p.farm_steps,old.find(r=>r.slug===p.slug).farm_steps);
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length,med=a=>{const b=a.slice().sort((x,y)=>x-y);return (b[(b.length-1)>>1]+b[b.length>>1])/2;};
const cv=v.value_cv.flatMap(r=>r.observations),res=cv.map(p=>Math.log(p.actual/p.predicted)).sort((a,b)=>a-b),q=[.1,.25,.75,.9].map(p=>res[Math.floor((res.length-1)*p)]);
assert.deepEqual(q,v.range.residual_quantiles);
for(const [i,r] of v.value_cv.entries()){const z=r.observations.map(p=>Math.log(p.actual/p.predicted));for(const [a,b,key] of [[1,2,'measured50'],[0,3,'measured80']])assert.equal(z.filter(x=>x>=q[a]&&x<=q[b]).length/z.length,v.range.cv_calibration[i][key]);}
for(const [source,key] of [['value_walk','walk_independent'],['value_walk_stable','walk_stable']]){const o=v[source].flatMap(r=>r.observations);for(const [lo,hi,k] of [['p25','p75','measured50'],['p10','p90','measured80']])assert.equal(o.filter(p=>p.actual>=p[lo]&&p.actual<=p[hi]).length/o.length,v.range[key][k]);}
assert.equal(v.fix.value_walk_median_across_folds,med(v.value_walk_stable.map(r=>r.median_miss)));
const foldIds=v.value_walk_stable.flatMap(r=>r.observations.map(p=>p.slug));assert.equal(new Set(foldIds).size,43);
for(const test of [...v.fix.category_tests,...v.fix.value_retests])assert.equal(test.retained,false);
assert.equal(v.fix.population,'recorded-plus-ranked');assert.equal(v.training.odds,614);assert.equal(v.training.positive,416);assert.equal(v.training.negative,198);
assert(v.odds_cv.every(r=>r.brier<=.18&&r.auc>=.8));assert.equal(v.fix.link,'logistic');
const [clog,log]=v.fix.link_tests;for(let i=0;i<2;i++){assert(log.cv[i].brier<=clog.cv[i].brier-v.fix.material_gate.brier);assert(log.cv[i].auc>=clog.cv[i].auc+v.fix.material_gate.auc);}
assert.equal(v.placebo.passes_metric_gate,false);assert.equal(v.fix.odds_retests.find(t=>t.term==='chainshare').retained,false);
// Recompute future scenario from status logit without the fitting engine.
const f=v.odds_fit;
for(const p of rows){const fam=p.name.toLowerCase().replace(/[^a-z0-9 ]/g,' ').trim().split(/\s+/)[0],c=f.context.cats[p.category]??[0,0];const values={age:Math.log1p(p.age_days??365),tvl:Math.log(p.tvl_usd),growth:Math.asinh(Math.max(-75,Math.min(150,p.change_7d??0))/10),share:(c[0]+5*f.context.rate)/(c[1]+5),chains:Math.log1p(p.chains.length),family:Number((f.context.families[fam]??[0,0])[0]>0)};
 const z=f.coefficients[0]+f.numeric.reduce((s,k,i)=>s+(values[k]-f.means[i])/f.scales[i]*f.coefficients[i+1],0),status=Math.max(1e-8,Math.min(1-1e-8,1/(1+Math.exp(-z)))),prob=-Math.expm1(Math.log1p(-status)*365/Math.max(1,p.age_days??365));assert(Math.abs(prob-p.p_launch)<1e-12);assert.equal(Math.max(1,Math.round(p.value_if_launched_usd*prob)),p.implied_value_usd);
 for(const [i,k] of ['p10','p25','p75','p90'].entries())assert(Math.abs(p.value_bands[k]/p.value_if_launched_usd-Math.exp(q[i]))<1e-12);
}
const counts=rows.reduce((a,p)=>(a[p.farm_scenario.verdict]++,a),{FARM:0,THIN:0,SKIP:0});
console.log(JSON.stringify({range_quantiles_replayed:q,all198_horizon_equations:'pass',rowset_and_plans_unchanged:true,stable_walk_unique_caps:foldIds.length,counts,watchlist_top10:rows.slice(0,10).filter(p=>p.watchlist).length,watchlist_top5:rows.slice(0,5).filter(p=>p.watchlist).length,top10:rows.slice(0,10).map(p=>({name:p.name,value:p.implied_value_usd,watchlist:p.watchlist,net_hour:p.farm_scenario.net_per_hour}))},null,2));
