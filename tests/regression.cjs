const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').resolve(__dirname,'../index.html'),'utf8');
const js=html.slice(html.indexOf('<script>')+8,html.indexOf('</script>',html.indexOf('<script>')+8));
const match=(a,b)=>{const start=js.indexOf(a);const end=js.indexOf(b,start+a.length);assert(start>=0&&end>start,a);return js.slice(start,end)};
const code=[
match('const norm=','\n'),match('function statsFor(rows)','const selectedExam'),
match('function areaDiagnosis','function vResult'),
match('function trackQuestionPerformance','let reviewed'),
match('function compareEssayReviews','function essayComparison'),
match('function validChecklist','function checklistHtml'),
match('function parseEssayReview','async function reviewEssay'),
match('function normalizedQuestion','function validSession'),
match('function mentorHistory','function toggleMessageSources'),
match('function finalizeStream','async function readSSE'),
match('async function readSSE','async function api')
].join('\n');
const ctx=vm.createContext({console,TextDecoder,AbortController,ReadableStream,setTimeout,clearTimeout});
vm.runInContext('const levels=[0,40,80,120,160,200];const reviewTotal=r=>r.rows.every(x=>levels.includes(x.score))?r.rows.reduce((s,x)=>s+x.score,0):null;'+code,ctx);
(async()=>{const count=await vm.runInContext(`(async()=>{
let n=0;const t=(v,m)=>{if(!v)throw Error(m);n++};const m={};trackQuestionPerformance(m,false);trackQuestionPerformance(m,true);trackQuestionPerformance(m,true);t(!m.done&&m.streak===2,'2 reviews');trackQuestionPerformance(m,true);t(m.done,'3 reviews');trackQuestionPerformance(m,false);t(!m.done&&m.streak===0,'reset');t(errorStatus({wrong:3})==='Dificuldade persistente','difficulty');
const a=areaDiagnosis([{area:'A',chosen:'A',correct:'A'},{area:'A',chosen:'',correct:'B'},{area:'A',chosen:'A',correct:'-'}])[0];t(a.accuracy===100&&a.coverage===50&&a.void===1,'area stats');t(resultStatus({chosen:'',correct:'A'})==='Em branco','blank');t(resultStatus({chosen:'A',correct:'-'})==='Anulada','annulled');
t(uniquePracticeRows([['Teste?', 'A','B','C','exp'],['Teste!', 'A','B','C','exp'],['Outro','São Paulo','sao  paulo','C','exp']],10).length===1,'duplicates');
const rows=Array.from({length:5},(_,i)=>({id:'C'+(i+1),score:120,note:'Sugestão'}));t(parseEssayReview(JSON.stringify(rows)).length===5,'parse valid');t(parseEssayReview('bad')===null,'parse invalid');let calls=0;t((await requestEssayReview([],async()=>++calls===1?'invalid':JSON.stringify(rows))).length===5&&calls===2,'bounded retry');let failed=false;try{await requestEssayReview([],async()=> 'invalid')}catch{failed=true}t(failed,'reject invalid twice');
const first={id:'1',at:1,kind:'ai',topic:'livre',title:'Tema',text:'A',rows},latest={...first,id:'2',at:2,text:'B',rows:rows.map(r=>({...r,score:160}))};t(compareEssayReviews([latest,first],latest).total===200,'delta');t(compareEssayReviews([{...first,title:'Outro'},latest],latest)===null,'different topic');t(validChecklist([true,1]).filter(Boolean).length===1,'checklist normalize');
t(mentorHistory([{role:'user',content:'oi'},{role:'ai',content:'partial',source:'Interrompida'},{role:'ai',content:'bad',source:'Transmissão incompleta'}]).length===1,'history');t(mentorHistory(Array.from({length:40},(_,i)=>({role:'user',content:String(i)}))).length===30,'context cap');t(finalizeStream('Complete','stop',false)==='Complete','stream terminal');let partial=false;try{finalizeStream('Parte','',false)}catch(e){partial=e.partial==='Parte'}t(partial,'incomplete stream');return n;
})()`,ctx);console.log(count+' assertions passed')})().catch(e=>{console.error(e);process.exit(1)});
