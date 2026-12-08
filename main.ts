// radar-5 artifact writer. Runtime writes are restricted to the chosen output tree.
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync,lstatSync,chmodSync,statSync} from 'node:fs';
import {resolve,join,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build,validateModels} from './lib/model.ts';
import {buildDossier} from './vendor/makefun-board.ts';

const root=fileURLToPath(new URL('.',import.meta.url));
function option(key:string,defaultValue:string){
  const args=process.argv.slice(2),i=args.indexOf('--'+key),inline=args.find(a=>a.startsWith('--'+key+'='));
  if(i>=0){if(!args[i+1]||args[i+1].startsWith('--'))throw new Error('Missing '+key);return args[i+1];}
  return inline?inline.slice(key.length+3):defaultValue;
}
const input=resolve(option('input','/input/snapshot.json'));
const snapshot=JSON.parse(readFileSync(statSync(input).isDirectory()?join(input,'snapshot.json'):input,'utf8'));
const out=resolve(process.env.MAKEFUN_OUTPUT_DIR??'/output');
// Never change, remove, rename or chmod the root output mount.
if(out===resolve(root)||out.startsWith(resolve(root,'dashboard')+sep)||out===resolve(root,'dashboard')||out===resolve(root,'screenshots'))throw new Error('Output overlaps source');
if(!existsSync(out))mkdirSync(out,{recursive:true});
const put=(path:string,bytes:any)=>{const target=join(out,path);writeFileSync(target,bytes);chmodSync(target,0o644);};
if(process.argv.includes('--validate-only')){
  const result=validateModels(snapshot).report;
  put('validation-fresh.json',JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({odds:result.odds_cv.map(({observations,...r})=>r),value:result.value_cv.map(({observations,...r})=>r)}));
  process.exit(0);
}
const {board,report,data}=build(snapshot);
function copyTree(from:string,to:string){
  const destination=join(out,to);if(!existsSync(destination))mkdirSync(destination,{recursive:true});chmodSync(destination,0o755);
  for(const name of readdirSync(from).sort()){
    if(name.startsWith('.'))continue;
    const source=join(from,name),s=lstatSync(source);
    if(s.isDirectory())copyTree(source,join(to,name));
    else if(s.isFile())put(join(to,name),readFileSync(source));
    else throw new Error('Non-regular asset '+relative(root,source));
  }
}
put('board.json',JSON.stringify({model_version:'radar-5',rows:board})+'\n');
put('data.js','window.RADAR='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n');
put('validation.json',JSON.stringify(report,null,2)+'\n');
copyTree(join(root,'dashboard'),'dashboard');
// Computed evidence is data, not a hand-maintained calibration or source code.
const summaries=(rows:any[])=>rows.map(({observations,...r})=>r);
const fitSummary=({context,...fit}:any)=>({...fit,context_note:'Training-only category/family aggregates; full state in data.js and validation.json'});
const score=(r:any)=>[r.n,r.brier??r.median_miss,r.auc??r.mae_log];
const compact={note:'Full fits, experiments and predictions are in data.js/validation.json. Arrays: odds=[n,Brier,AUC], value=[n,median miss,mean log error].',training:report.training,terms:{odds:report.odds_terms,value:report.value_terms},cv:report.odds_cv.map(score),walk:report.odds_walk.map(score),value_cv:report.value_cv.map(score),value_walk:report.value_walk_stable.map(score),range:report.range,populations:report.fix.population_tests.map(p=>({name:p.name,n:p.n,positive:p.positive,negative:p.negative,cv:p.cv.map(score),walk:p.walk.map(score)})),links:report.fix.link_tests.map(p=>({name:p.name,terms:p.terms,cv:p.cv.map(score),walk:p.walk.map(score)})),selected:{population:report.fix.population,link:report.fix.link},odds_tests:report.odds_tests.map(t=>[t.term,t.retained,t.results.map(score)]),odds_retests:report.fix.odds_retests.map(t=>[t.term,t.retained,t.results.map(score)]),value_tests:report.value_tests.map(t=>[t.term,t.retained,t.results.map(score)]),placebo:report.placebo,buckets:report.buckets,warning:report.fix.selection_warning};
const r2=report.round2,round2={value:r2.value_tests.map(t=>({name:t.name,kept:t.retained,cv:t.cv.map(score),walk:t.walk.map(score)})),weighting:{kept:r2.weighting.retained,cv:r2.weighting.cv.map(score),walk:r2.weighting.walk.map(score)},warning:r2.selection_warning};
put('dashboard/evidence.txt',JSON.stringify({...compact,round2})+'\n');
if(existsSync(join(root,'screenshots')))copyTree(join(root,'screenshots'),'screenshots');
if(process.argv.includes('--preview')){
  console.log('Preview only: no dossier until genuine Chrome screenshots exist.');
}else{
  const shots=readdirSync(join(out,'screenshots')).filter(n=>!n.startsWith('.'));
  if(shots.length<3||shots.length>4)throw new Error('Need 3–4 real screenshots');
  put('dossier.json',buildDossier(out,{text_max_bytes:65536,screenshots:{max:4,max_bytes:524288},dashboard:{max_files:400,max_bytes:4194304}}));
}
console.log(JSON.stringify({rows:board.length,watchlist:board.filter(r=>r.watchlist).length,accounting:report.buckets,leader_check:report.leader_check,top10:report.sensitivity.primary_top10}));
