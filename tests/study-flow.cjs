// Smoke-test the entire inline app and its actions without network or a browser.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const noop = () => {};
const nodes = new Map();
function node(id) {
  if (!nodes.has(id)) nodes.set(id, {
    id: id.slice(1), dataset: {}, value: '', innerHTML: '', style: {setProperty: noop},
    scrollTop: 0, scrollHeight: 0, clientHeight: 0, isConnected: true,
    addEventListener: noop, removeEventListener: noop, focus: noop, setAttribute: noop,
    removeAttribute: noop, setSelectionRange: noop, scrollIntoView: noop, querySelector: node,
    querySelectorAll: () => [], append: noop, appendChild: noop, remove: noop,
    classList: {add: noop, remove: noop, toggle: noop, contains: () => false}
  });
  return nodes.get(id);
}
function storage() {
  const data = new Map();
  return { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k) };
}
const timers = new Map();
let seq = 0;
const context = vm.createContext({
  console, assert, URL, URLSearchParams, TextEncoder, TextDecoder, Blob, Response, AbortController,
  localStorage: storage(), sessionStorage: storage(), navigator: {}, location: {hash:'#/home', protocol:'https:'},
  document: {...node('doc'), createElement: node, body: node('body'), documentElement: node('html')},
  matchMedia: () => ({matches:false,addEventListener:noop}), scrollTo: noop,
  addEventListener: noop, requestAnimationFrame: noop, clearInterval: noop, setInterval: noop,
  timers, setTimeout: f => {timers.set(++seq, f); return seq}, clearTimeout: id => timers.delete(id),
  STUDYAI_SERVER_URL: 'https://test.invalid'
});
context.window = context;
vm.runInContext(js, context, {filename:'index.html'});
const run = async fn => {
  await vm.runInContext('(' + fn.toString() + ')()', context);
  console.log('ok', fn.name);
};
(async () => {
  await run(function startup() {
    assert.ok(view.innerHTML.length > 500);
    for (const id of ['quiz','enem','redacao','chat','jogos','foto','cards','home']) {
      location.hash = '#/' + id;
      route();
      assert.equal(page, id);
      assert.ok(view.innerHTML.length > 300, id);
    }
    confirmBox = async () => true;
    toast = () => {};
    go = id => {page = id};
  });
  await run(async function quizAndReload() {
    page = 'quiz';
    const item = {q:'Qual é o resultado?', a:'C', choices:['A','B','C','D','E'], why:'Teste'};
    state.quiz = {topic:'Teste', mode:'exam', i:0, items:[item,{...item,q:'Outra?'}], answers:[]};
    answer(4);
    assert.ok(!view.innerHTML.includes('Resposta correta:'));
    await nextQ();
    answer(2);
    A.prevQuiz();
    state = load();
    assert.equal(state.quiz.i,0);
    assert.equal(state.quiz.answers[1],'C');
    assert.ok(!validSession({...state.quiz,answers:['Z']},false));
    assert.ok(!validSession({...state.quiz,items:[{...item,choices:['A','A','C']}]},false));
    answer(2);
    assert.equal(state.mistakes.length,0);
    await nextQ();
    const submitting = nextQ();
    answer(1);
    A.prevQuiz();
    await Promise.all([submitting,nextQ()]);
    assert.equal(state.attempts.length,1);
    assert.equal(state.attempts[0].score,2);
    state.quiz = {topic:'Teste',mode:'practice',i:0,items:[item],answers:[]};
    answer(0);
    answer(2);
    assert.equal(state.quiz.answers[0],'A');
    assert.equal(state.mistakes.length,1);
    const m=state.mistakes[0];
    for(let i=0;i<3;i++) recordCorrect(m);
    assert.ok(m.done);
    addError(m);
    assert.ok(!m.done && m.recentWrong===1 && m.wrong===2);
  });
  await run(async function paperExam() {
    state = defaults();
    assert.equal(examKey(1,1,'es'),'es1');
    assert.equal(examKey(2,91,'es'),'91');
    assert.ok(!validExamKey(2,'es1') && !validExamKey(1,'1'));
    assert.equal(elapsedLabel(3661999),'01:01:01');
    openExam(years[0]+'-1');
    vExam();
    C.mark({dataset:{key:'en1'},value:'B'});
    A.flagExam('en1',$('#flag'));
    C.language({value:'es'});
    assert.equal(questions(selectedExam())[0].chosen,'');
    assert.ok(!questions(selectedExam())[0].flagged);
    C.language({value:'en'});
    state=load();
    const rows=questions(selectedExam());
    assert.equal(reviewRows(rows,'flag').length,1);
    assert.equal(rows[0].chosen,'B');
    const finish=finishExam();
    C.mark({dataset:{key:'en1'},value:'D'});
    await Promise.all([finish, finishExam()]);
    assert.equal(state.examHistory.length,1);
    assert.equal(state.examHistory[0].answers.en1,'B');
    vResult();
    C.resultArea({value:rows[0].area});
    assert.equal(byArea(rows,resultArea).length,45);
    assert.equal(examStudyPlan([{area:'x',chosen:'',correct:'-'}]).length,0);
    assert.ok(examStudyPlan(rows).some(r=>r.task.includes('Responda mais')));
    const realDownload=download;
    let csv;
    download=(name,body)=>{csv=body};
    exportResult([{area:'=teste',chosen:'',correct:'A',num:1,flagged:true}],'teste');
    assert.ok(csv.includes("'=teste") && csv.includes('Em branco') && csv.includes('Sim'));
    download=realDownload;
    openExam(years[0]+'-2');
    selectedExam().answers['91']='A';
    const pending=finishExam();
    selectedExam().answers['91']='B';
    await pending;
    assert.equal(state.examHistory.length,1);
    assert.ok(selectedExam());
  });
  await run(async function interactiveExam() {
    state=defaults();
    page='enem';
    const q={index:1,title:'Questão 1',context:'Problema',discipline:'linguagens',
      alternatives:letters.map(letter=>({letter,text:'Resposta '+letter})),correctAlternative:'A'};
    assert.ok(!cleanBankQuestion({...q,correctAlternative:'F'}));
    assert.ok(!cleanBankQuestion({...q,alternatives:q.alternatives.slice(0,4)}));
    assert.ok(!cleanBankQuestion({...q,alternatives:letters.map(letter=>({letter,text:'igual'}))}));
    globalThis.fetch=async()=>Response.json({questions:[q,q,{...q,index:2},{...q,index:91,discipline:'matematica'}]});
    await bankLoad();
    assert.equal(bank.items.length,3);
    A.bankAnswer('0:B');
    A.bankAnswer('0:A');
    A.bankFlag();
    bankJump(1);
    A.bankAnswer('1:C');
    cancelWork();
    bankRestore();
    assert.equal(bank.chosen[0],'A');
    assert.equal(bank.i,1);
    assert.ok(bank.flags[0]);
    const key=bankStorageKey();
    await Promise.all([confirmBank(),confirmBank()]);
    assert.equal(sessionStorage.getItem(key),null);
    assert.equal(bank.screen,'result');
    assert.equal(state.attempts.reduce((n,a)=>n+a.total,0),3);
    assert.equal(statsFor(bankRows()).blank,1);
    assert.equal(statsFor(bankRows()).wrong,1);
    A.bankReview();
    assert.equal(bank.i,2);
    C.bankReviewArea({value:'Linguagens'});
    A.bankFilter('miss');
    assert.equal(bankReviewList().length,1);
    assert.equal(bank.i,1);
    assert.equal(state.mistakes.length,1);
    globalThis.fetch=undefined;
  });
  await run(async function essayDrafts() {
    state=defaults();
    page='redacao';
    state.essayTopic='livre';
    const d=essayDraft();
    Object.assign(d,{title:'Educação',text:'Todos devem ter acesso.',checks:validChecklist([true,true])});
    editEssayValue(d,'text','Todos  devem ter acesso. ');
    assert.ok(d.checks[0]);
    editEssayValue(d,'text','Todos devem ter acesso à educação.');
    assert.ok(!d.checks.some(Boolean));
    editEssayValue(d,'text','Todos devem ter acesso.');
    assert.ok(d.checks[1]);
    const rows=criteria.map(([,note])=>({score:120,note}));
    const old={id:'a',topic:'livre',title:d.title,text:'Versão antiga',kind:'self',rows,at:1};
    const prior={...old,id:'b',at:10,text:'Versão anterior'};
    const latest={...old,id:'c',at:11,text:'Versão revisada',rows:[80,160,120,120,160].map(score=>({score,note:'ok'}))};
    const comparison=compareEssayReviews([old,latest,prior],latest);
    assert.equal(comparison.previous.id,'b');
    assert.ok(comparison.up===2 && comparison.stable===2 && comparison.down===1);
    assert.ok(essayTrends([latest,prior,old]).includes('Histórico por competência'));
    state.feedback=[old];
    await restoreEssayVersion('a');
    assert.equal(d.text,'Versão antiga');
    await undoEssayRestore();
    assert.ok(d.text==='Todos devem ter acesso.' && d.checks[0]);
    const store=localStorage.setItem;
    localStorage.setItem=()=>{throw Error('Simulação de falta de espaço')};
    storeReview(snapshotEssay(),'self',rows);
    assert.ok(unsaved && view.innerHTML.includes('Tentar salvar novamente'));
    localStorage.setItem=store;
    A.retryEssaySave();
    assert.ok(!unsaved && load().feedback.length===2);
    const previous=essayVersion;
    let opened;
    essayVersion=id=>{opened=id};
    storeReview(snapshotEssay(),'self',rows);
    assert.ok(opened && state.feedback.length===2);
    essayVersion=previous;
  });
  await run(async function essayProvider() {
    const original=essayDraft().text;
    const rows=Array.from({length:5},(_,i)=>({id:'C'+(i+1),score:160,
      note:'Na competência '+(i+1)+', justifique sua tese com um exemplo concreto de desigualdade.',quote:'Todos'}));
    const bad=rows.map((r,i)=>i===2?{...r,quote:'Não está no original'}:r);
    assert.equal(parseEssayReview(JSON.stringify(bad),original),null);
    assert.equal(parseEssayReview(JSON.stringify(rows.map(r=>({...r,score:180}))),original),null);
    assert.equal(parseEssayReview(JSON.stringify(rows.map(r=>({...r,note:'O texto está bom.'}))),original),null);
    let tries=0;
    const good=await requestEssayReview([],async()=>JSON.stringify(++tries===1?bad:rows),original);
    assert.equal(tries,2);
    assert.equal(reviewTotal({rows:good}),800);
    const partial=await requestEssayReview([],async()=>JSON.stringify(bad),original);
    assert.equal(partial[2].score,null);
    assert.equal(partial[2].quote,'');
    assert.equal(reviewTotal({rows:partial}),null);
    const real=api, count=state.feedback.length;
    studySession='example';
    let finish;
    api=()=>new Promise(resolve=>{finish=resolve});
    const request=reviewEssay('ai');
    cancelEssay();
    finish(JSON.stringify(rows));
    await request;
    assert.ok(!evaluating && state.feedback.length===count);
    const inFlight=reviewEssay('ai');
    editEssayValue(essayDraft(),'text','Texto escrito durante a avaliação');
    finish(JSON.stringify(rows));
    await inFlight;
    assert.equal(state.feedback.at(-1).text,original);
    assert.equal(essayDraft().text,'Texto escrito durante a avaliação');
    api=real;
    studySession='';
  });
  await run(async function mentorAndStreaming() {
    page='chat';
    state=defaults();
    for (const [input,mins] of [['1h30',90],['uma hora e meia',90],['duas horas',120],['1,5h',90],['meia hora',30],['45 min',45]]) {
      assert.equal(planMinutes(input),mins,input);
    }
    for (let n=1;n<=480;n++) assert.equal(planBlocks(n).reduce((a,b)=>a+b),n);
    state.mentorMode='plan';
    await send('Quero estudar Física por 1h30');
    assert.match(state.chat.at(-1).content,/90 min · Física/);
    state.mentorMode='practice';
    assert.ok(!tutorPrompt().includes('Comece com a resposta direta'));
    localTutor('Me teste em Porcentagem');
    assert.match(localTutor('dica'),/Pista 1/);
    assert.match(localTutor('mais uma dica'),/Elimine/);
    assert.match(localTutor('pista'),/Pista 3/);
    const refs=cleanWebRefs([{url:'https://example.org/a'},{url:'https://example.org/a#extra'},{url:'http://example.org'}, {url:'javascript:alert(1)'}]);
    assert.equal(refs.length,1);
    state.chat.at(-1).refs=refs;
    await send('Quais são as fontes?');
    assert.equal(state.chat.at(-1).refs.length,1);
    assert.equal(mentorHistory(state.chat).length,2);
    const big='a'.repeat(11999)+'Z';
    assert.equal(mentorHistory([{role:'user',content:big}])[0].content,big);
    assert.throws(()=>mentorHistory([{role:'user',content:big+'!'}]),/12 mil/);
    const data='data: '+JSON.stringify({choices:[{index:1,delta:{content:'outro'}},{index:0,delta:{content:'ação'}}]})+'\r\n';
    assert.equal(await readSSE(new Response(data+'data: [DONE]')),'ação');
    await assert.rejects(readSSE(new Response(data)),e=>e.partial==='ação');
    assert.throws(()=>finalizeStream('parte','length',true),e=>e.partial==='parte');
    const real=api;
    studySession='test';
    state.mentorMode='explain';
    state.chat=[];
    api=async()=>{throw Error('teste')};
    await send('Pergunta de teste');
    assert.equal($('#q').value,'Pergunta de teste');
    api=async()=>'Resposta completa';
    await A.retryMentor('0');
    assert.equal(state.chat.length,2);
    assert.equal(state.chat.at(-1).content,'Resposta completa');
    let finish;
    api=()=>new Promise(resolve=>{finish=resolve});
    const pending=send('Pergunta a apagar');
    await A.clearChat();
    finish('Resposta tardia');
    await pending;
    assert.ok(!busy && !state.chat.length);
    api=real;
  });
  await run(async function asyncIsolation() {
    const real=api;
    const rows=JSON.stringify(['Um','Dois','Três'].map(q=>[q,'Certo','Erro 1','Erro 2','Porque sim.']));
    let finish;
    api=()=>new Promise(resolve=>{finish=resolve});
    page='quiz';
    $('#genTopic').value='História';
    const pending=generate('quiz',$('#genBtn'));
    studyUser={id:'novo'};
    finish(rows);
    await pending;
    assert.equal(state.library.length,0);
    const adaptive=adaptiveTrain('História');
    state=defaults();
    finish(rows);
    await adaptive;
    assert.equal(state.library.length,0);
    const active=captureSession();
    cancelWork();
    assert.ok(!active());
    api=async()=>rows;
    await adaptiveTrain('História');
    await adaptiveTrain('História');
    assert.equal(state.library.length,1);
    page='foto';
    $('#solverText').value='Quanto é 1+1?';
    api=async()=>{const err=Error('Interrompida');err.partial='Texto parcial';throw err};
    await solverSolve();
    assert.ok(solver.result.partial && !solverHistory().length);
    assert.match(solverResultHtml(solver.result),/Resposta incompleta/);
    api=real;
    globalThis.fetch=async()=>Response.json({choices:[{index:0,finish_reason:'length',message:{content:'Incompleta'}}]});
    await assert.rejects(api([{role:'user',content:'Teste'}]),e=>e.partial==='Incompleta');
    globalThis.fetch=async()=>Response.json({error:{message:'Sessão inválida'}},{status:401});
    await assert.rejects(api([{role:'user',content:'Teste'}]),/Sessão inválida/);
    assert.ok(!aiReady() && !busy);
    globalThis.fetch=undefined;
  });
  await run(async function navigationAndFiles() {
    page='jogos';
    game={};
    let called=false;
    afterGameMove(()=>{called=true},100);
    const delayed=timers.get(gameDelay);
    game={};
    delayed();
    assert.equal(called,false);
    cmdRender('redacao');
    assert.ok(cmdItems.length>0);
    assert.ok($('#cmdList').innerHTML.includes('role="option"'));
    cmdRender('jhgfqvzx-nada');
    assert.equal(cmdItems.length,0);
    assert.equal($('#cmdStatus').textContent,'0 resultados');
    const el={files:[{type:'image/png',name:'imagem.png',size:12}]};
    const saved=confirmBox;
    globalThis.Tesseract={createWorker:async()=>({
      recognize:async()=>({data:{text:'x'.repeat(12001)}}),terminate:async()=>{}
    })};
    campusDraft='Rascunho';
    confirmBox=async()=>false;
    await campusExtract(el);
    assert.equal(campusDraft,'Rascunho');
    confirmBox=async()=>true;
    await campusExtract(el);
    assert.equal(campusDraft.length,12000);
    assert.ok(campusDraft.startsWith('Rascunho\n\n'));
    confirmBox=saved;
  });
  await run(async function fiveChoicesAndLegacy() {
    state=defaults();
    page='quiz';
    const all=Object.values(BANK).flat();
    assert.equal(all.length,24);
    for (const row of all) {
      assert.ok(validRow(row),row[0]);
      const item=buildPracticeItem(row);
      assert.equal(item.choices.length,5);
      assert.ok(item.choices.includes(row[1]));
      assert.ok(!item.choices.includes(row[4]));
      assert.equal(item.why,row[4]);
    }
    const legacy=all[0].slice(0,5);
    assert.ok(validRow(legacy));
    assert.equal(buildPracticeItem(legacy).choices.length,3);
    assert.ok(!validRow([...legacy,legacy[1],legacy[2]]));
    assert.ok(!validRow([...legacy,'extra']));
    state.library.push({id:'teste',topic:'Antigo',rows:[legacy]});
    await startPractice('quiz','b:Porcentagem');
    assert.equal(state.quiz.items[0].choices.length,5);
    assert.ok(view.innerHTML.includes('data-act="answer" data-arg="4"'));
    await startPractice('quiz','u:teste');
    assert.equal(load().quiz.items[0].choices.length,3);
    assert.ok(md('3. Exemplo\n4. Outro').includes('<li value="3">'));
  });
})().catch(error => {console.error(error); process.exitCode = 1});

