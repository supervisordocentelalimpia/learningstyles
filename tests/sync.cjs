const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto').webcrypto;
const d=JSON.parse(fs.readFileSync('course.json','utf8'));
const js=fs.readFileSync('index.html','utf8').split('<script>').pop().split('</script>')[0].replace(/\ninit\(\);\s*$/,'');
const stored=new Map(), elements=new Map(), calls=[], received=new Map();
function el(s){if(!elements.has(s))elements.set(s,{classList:{toggle(){}},setAttribute(){},querySelector:el,focus(){},innerHTML:'',textContent:'',hidden:false});return elements.get(s)}
const window={addEventListener(){},scrollTo(){},location:{href:'https://test.invalid/'}};
const context={document:{querySelector:el,addEventListener(){}},window,localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)},crypto,TextEncoder,URL,Date,Intl,console,matchMedia:()=>({matches:false,addEventListener(){}}),setTimeout:()=>1,clearTimeout(){},DATA:d, fake:async(req)=>{
 calls.push(req.action);
 if(req.action==='progress')return {saved:true,uiRev:req.progress.ui?.rev||0};
 if(req.action==='quizStatus')return received.has(req.attemptId)?{found:true,...received.get(req.attemptId)}:{found:false};
 if(req.action==='quiz'){const bank=d.modules.find(m=>m.id===req.id).quiz,correct=bank.filter((q,i)=>q.a===req.answers[i]).length;const result={score:Math.round(correct/bank.length*100),correct,scores:{m1:100,m2:100,m3:100,m4:0},final:0};received.set(req.attemptId,result);throw Error('Simulated lost reply after authoritative submission')}
 throw Error('Unexpected '+req.action)
}};
vm.createContext(context);vm.runInContext(js,context);
const run=s=>vm.runInContext(s,context);
(async()=>{
 run(`D=DATA;official=true;draftSync=true;profile={enrollmentId:'SIM-ONLY',token:'test-mock',name:'Simulation'};state=blank();state.diagnostic={completed:true,serverSaved:true};state.scores={m1:100,m2:100};for(const m of D.modules){const s=modState(m.id);s.study=true;s.video=true;s.seen=[0,1,2,3,4,5,6,7];for(let i=0;i<8;i++)s.cards[i]={level:3,masteredEver:true,updatedAt:1}}page='m3';tab='quiz';requestApi=fake;startQuiz('m3')`);
 run(`quiz.answers[quiz.order[0]]=bankFor('m3')[quiz.order[0]].a;quiz.pos=1;storeDraft()`);
 assert.equal(run('state.ui.drafts.m3.pos'),1);assert.equal(run('Object.keys(state.ui.drafts.m3.answers).length'),1);
 const save=JSON.parse(stored.get('learning-styles-v2.0:progress:SIM-ONLY'));assert.equal(save.ui.drafts.m3.pos,1);
 assert.equal(run('syncState'),'Saved on this device · Sync pending');
 await run('syncProgress()');assert.equal(run('syncState'),'Saved');
 const count=calls.length;await run('syncProgress()');assert.equal(calls.length,count);
 const snapshot=run('JSON.stringify(state.ui)');run(`state=blank();state.diagnostic={completed:true,serverSaved:true};for(const m of D.modules){const s=modState(m.id);s.study=true;s.video=true;s.seen=[0,1,2,3,4,5,6,7];for(let i=0;i<8;i++)s.cards[i]={level:3,masteredEver:true,updatedAt:1}};restoreUi(JSON.parse(${JSON.stringify(snapshot)}));restoreView()`);
 assert.equal(run('page'),'m3');assert.equal(run('tab'),'quiz');assert.equal(run('quiz.pos'),1);assert.equal(run('quiz.attemptId'),save.ui.drafts.m3.attemptId);
 run(`for(let i=0;i<8;i++)quiz.answers[i]=bankFor('m3')[i].a;quiz.pos=7;storeDraft()`);
 await run('submitQuiz()');assert.equal(calls.filter(x=>x==='quiz').length,1);assert.equal(run('quiz.submitted'),true);
 await run('submitQuiz()');assert.equal(calls.filter(x=>x==='quiz').length,1);assert.equal(calls.filter(x=>x==='quizStatus').length,1);assert.equal(run('quiz.result.score'),100);assert.equal(run('state.drafts.m3'),undefined);
 console.log('Frontend simulation: immediate local draft, pending/confirmed status, no redundant progress request, fresh state restoration, lost-response retry recovered without repeat.');
})().catch(e=>{console.error(e);process.exitCode=1});
