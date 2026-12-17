const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const source=fs.readFileSync('apps-script/Code.gs','utf8');
class Sheet{
  constructor(){this.rows=[];this.max=1000;this.cols=26;this.hidden=[]}
  getLastRow(){return this.rows.length}getLastColumn(){return Math.max(0,...this.rows.map(r=>r.reduce((n,v,i)=>v!==''&&v!==undefined&&v!==null?i+1:n,0)))}
  getMaxRows(){return this.max}getMaxColumns(){return this.cols}insertRowsAfter(a,n){this.max+=n}insertColumnsAfter(a,n){this.cols+=n}hideColumns(a,n){this.hidden.push([a,n])}
  appendRow(row){this.rows.push([...row]);return this}
  getRange(r,c,n=1,m=1){const s=this;return {
    getValues(){return Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>s.rows[r+i-1]?.[c+j-1]??''))},
    getDisplayValues(){return this.getValues().map(v=>v.map(String))},
    setValues(v){for(let i=0;i<n;i++){while(s.rows.length<r+i)s.rows.push([]);for(let j=0;j<m;j++)s.rows[r+i-1][c+j-1]=v[i][j]}return this},
    setValue(v){return this.setValues([[v]])},clearContent(){return this.setValues(Array.from({length:n},()=>Array(m).fill("")))},setNumberFormat(){return this},
    createTextFinder(value){return {matchEntireCell(){return this},matchCase(){return this},useRegularExpression(){return this},findNext(){for(let i=0;i<n;i++)if(String(s.rows[r+i-1]?.[c-1]??'')===value)return {getRow:()=>r+i};return null}}}
  }}
}
const ss={Enrollments:new Sheet(),'Course Events':new Sheet()},props={COURSE_SHEET_ID:'TEST_ID_012345678901234567890'};
const spreadsheet={getSheetByName:n=>ss[n],getId:()=>props.COURSE_SHEET_ID};
const backend=new Function('PropertiesService','Utilities','SpreadsheetApp','LockService','ContentService','console','DriveApp',source+'\nreturn {doPost,doGet,setupCourse,setupAccess_,replaceShortCode_,nextCode_,codeTag_,row_,ENROLL_HEADERS_,EVENT_HEADERS_,ACCESS_HEADERS_,PASSWORD_HEADERS_,setGenerator:f=>{codeFor_=f},getGenerator:()=>codeFor_};')(
  {getScriptProperties:()=>({getProperty:k=>props[k],setProperty:(k,v)=>props[k]=v})},
  {getUuid:()=>crypto.randomUUID(),computeDigest:(a,b)=>Array.from(crypto.createHash('sha256').update(b).digest()),computeHmacSha256Signature:(v,key)=>Array.from(crypto.createHmac('sha256',key).update(v).digest()),DigestAlgorithm:{SHA_256:0},Charset:{UTF_8:0}},
  {openById:()=>spreadsheet,getActiveSpreadsheet:()=>spreadsheet,flush(){}},
  {getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
  {MimeType:{JSON:'json'},createTextOutput:t=>({text:t,setMimeType(){return this}})},
  {log(){},error(){}},
  {Access:{PRIVATE:"PRIVATE"},getFileById:()=>({getSharingAccess:()=>"PRIVATE"})}
);
ss.Enrollments.appendRow(backend.ENROLL_HEADERS_);ss['Course Events'].appendRow(backend.EVENT_HEADERS_);
const call=req=>JSON.parse(backend.doPost({postData:{contents:JSON.stringify({version:'2.0',...req})}}).text);
const register=(id,token,name='Test Person',action='registerShort')=>call({action,name,nationalId:id,consent:true,registrationToken:token});
const login=(id,code)=>call({action:'shortLogin',nationalId:id,accessCode:code});
const enroll=ss.Enrollments;
assert.equal(JSON.parse(backend.doGet().text).data.shortCodes,false);
assert.equal(register('V12345678','a'.repeat(64)).ok,false);
assert.equal(enroll.rows.length,1);
const oldHeaders=enroll.rows[0].slice();
assert.equal(backend.setupCourse().shortCodes,true);
assert.deepEqual(enroll.rows[0].slice(0,18),oldHeaders);
assert.deepEqual(enroll.rows[0].slice(18,22),backend.ACCESS_HEADERS_);
const secret=props.COURSE_ACCESS_SECRET;assert.match(secret,/^[a-f0-9]{64}$/);backend.setupCourse();assert.equal(props.COURSE_ACCESS_SECRET,secret);
const collisionSheet=new Sheet();collisionSheet.appendRow([...oldHeaders,'Other data']);assert.throws(()=>backend.setupAccess_(collisionSheet));assert.equal(collisionSheet.rows[0][18],'Other data');
assert.equal(JSON.parse(backend.doGet().text).data.shortCodes,true);
assert.equal(JSON.parse(backend.doGet().text).data.passwordAccounts,true);
assert.deepEqual(enroll.rows[0].slice(22,27),backend.PASSWORD_HEADERS_);
assert.equal(register('V12345678','a'.repeat(64)).ok,false);
// Simulate installations not yet upgraded, then restore the schema below.
enroll.rows[0].splice(22,5);
const a=register('V12345678','a'.repeat(64));
assert.ok(a.ok);assert.match(a.data.accessCode,/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/);
assert.match(a.data.accessCode,/[A-Z]/);assert.match(a.data.accessCode,/[2-9]/);
assert.equal(a.data.token,'a'.repeat(64));
assert.equal(register('V12345678','a'.repeat(64)).data.accessCode,a.data.accessCode);
assert.equal(enroll.rows.length,2);
assert.equal(register('V12345678','b'.repeat(64)).ok,false);
const b=register('V12345679','b'.repeat(64),'Another Person');assert.ok(b.ok);assert.notEqual(a.data.accessCode,b.data.accessCode);
assert.equal(enroll.rows[1][18],backend.codeTag_(a.data.accessCode));assert.notEqual(enroll.rows[1][18],a.data.accessCode);
assert.equal(a.data.accessCode,call({action:'resume',resumeToken:a.data.token}).data.accessCode);
assert.ok(!a.data.progress.accessCode&&!a.data.progress.codeTag);
assert.equal(login('V99999999',a.data.accessCode).ok,false);
const wrong=login('V12345678',b.data.accessCode);assert.equal(wrong.ok,false);assert.equal(enroll.rows[1][20],1);
const signed=login('v-12.345.678',a.data.accessCode.toLowerCase());assert.ok(signed.ok);assert.equal(signed.data.enrollmentId,a.data.enrollmentId);assert.match(signed.data.token,/^[a-f0-9]{64}$/);assert.notEqual(signed.data.token,a.data.token);
assert.equal(enroll.rows[1][20],0);assert.equal(login('V12345678',a.data.accessCode).data.token,signed.data.token);assert.equal(call({action:'resume',resumeToken:a.data.token}).ok,false);
assert.equal(call({action:'resume',resumeToken:signed.data.token}).data.accessCode,a.data.accessCode);
const row=enroll.rows[1];row[7]=88;row[11]=94;row[6]=JSON.stringify({m1:{study:true,video:true,seen:8,mastered:8}});
for(let i=0;i<5;i++)assert.equal(login('V12345678',b.data.accessCode).ok,false);
assert.equal(row[20],5);assert.ok(row[21]>Date.now());assert.equal(login('V12345678',a.data.accessCode).ok,false);
row[21]=Date.now()-1;
for(let i=0;i<5;i++)assert.equal(login('V12345678',b.data.accessCode).ok,false);
assert.equal(row[20],10);assert.equal(login('V12345678',a.data.accessCode).ok,false);
const oldRecord=row.slice(0,18),newCode=backend.replaceShortCode_(enroll,2,backend.row_(enroll,2));
assert.notEqual(newCode,a.data.accessCode);assert.notEqual(newCode,b.data.accessCode);
assert.equal(row[20],0);assert.equal(row[21],0);
assert.ok(row.slice(0,18).every((v,i)=>i===4||v===oldRecord[i]));
assert.equal(call({action:'resume',resumeToken:signed.data.token}).ok,false);
assert.equal(login('V12345678',a.data.accessCode).ok,false);
const restored=login('V12345678',newCode);assert.ok(restored.ok);assert.equal(restored.data.enrollmentId,a.data.enrollmentId);assert.equal(restored.data.scores.m1,88);assert.equal(restored.data.final,94);
const legacy=register('V12345680','c'.repeat(64),'Legacy Person','register');assert.ok(legacy.ok);assert.equal(legacy.data.accessCode,undefined);
const migrated=call({action:'resume',resumeToken:legacy.data.token});assert.ok(migrated.ok);assert.match(migrated.data.accessCode,/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/);assert.equal(migrated.data.enrollmentId,legacy.data.enrollmentId);
assert.ok(login('V12345680',migrated.data.accessCode).ok);
const actualGenerator=backend.getGenerator();let first=true;backend.setGenerator((id,counter)=>{if(first){first=false;return b.data.accessCode}return actualGenerator(id,counter)});
const assigned=backend.nextCode_(enroll,'FORCED_COLLISION_TEST',0);assert.ok(assigned.counter>1);assert.notEqual(assigned.code,b.data.accessCode);backend.setGenerator(actualGenerator);
assert.equal(new Set(enroll.rows.slice(1).map(r=>r[18])).size,enroll.rows.length-1);
backend.setupCourse();
assert.equal(JSON.parse(backend.doGet().text).data.passwordAccounts,true);
const key='e'.repeat(64),other='f'.repeat(64),newId='98765432';
const passwordReg=(id)=>call({action:'registerPassword',nationalId:id,name:'Fictional Test Person',email:'fictional@example.test',passwordKey:key,consent:true});
assert.equal(passwordReg('98.765.432').ok,false);
assert.equal(passwordReg('12345678').ok,false);
const account=passwordReg(newId);assert.ok(account.ok,account.message);assert.ok(account.data.passwordAccount);
assert.equal(passwordReg(newId).ok,false);
const accountRow=enroll.rows.at(-1);assert.equal(accountRow[3],newId);assert.ok(!accountRow.includes(key));assert.notEqual(accountRow[4],account.data.token);
const passLogin=(id,secret)=>call({action:'loginPassword',nationalId:id,passwordKey:secret});
const ps=passLogin(newId,key);assert.ok(ps.ok);assert.notEqual(ps.data.token,account.data.token);assert.equal(ps.data.enrollmentId,account.data.enrollmentId);
for(let i=0;i<5;i++)assert.equal(passLogin(newId,other).ok,false);
assert.equal(passLogin(newId,key).ok,false);assert.ok(accountRow[26]>Date.now());
const migratedAccount=call({action:'migratePassword',token:restored.data.token,nationalId:'12345678',email:'legacy@example.test',passwordKey:key});
assert.ok(migratedAccount.ok,migratedAccount.message);assert.ok(migratedAccount.data.passwordAccount);assert.equal(migratedAccount.data.enrollmentId,a.data.enrollmentId);assert.equal(migratedAccount.data.scores.m1,88);assert.equal(migratedAccount.data.final,94);
assert.ok(passLogin('12345678',key).ok);assert.equal(login('V12345678',newCode).ok,false);
// Resume the exact ungraded draft after authenticating on a new device.
const content=JSON.parse(fs.readFileSync('course.json','utf8')),bank=content.modules[0].quiz;
const mkDraft=(id,questions)=>({id,order:questions.map((_,i)=>i).reverse(),options:questions.map(q=>q.opts.map((_,i)=>i).reverse()),pos:2,answers:{7:2,6:1},attemptId:'QA-attempt-fixed-001',submitted:false});
const draft=mkDraft('m1',bank),ui={rev:12345,position:{page:'m1',tab:'quiz',cardIndex:0,flipped:false},drafts:{m1:draft},checks:{},preferences:null,learning:{}};
const token=migratedAccount.data.token;
const loginAgain=passLogin('12345678',key);assert.ok(loginAgain.ok);
const active=loginAgain.data.token;
const study={study:true,video:true,seen:8,mastered:8,reviewed:[0,1,2,3,4,5,6,7],cards:{}};
let saveUi=call({action:'progress',token:active,progress:{m1:study,ui}});
assert.ok(saveUi.ok,saveUi.message);assert.equal(saveUi.data.uiRev,12345);
const newDevice=passLogin('12345678',key);assert.ok(newDevice.ok);assert.deepEqual(newDevice.data.progress.ui.drafts.m1,draft);assert.equal(newDevice.data.progress.ui.position.page,'m1');
assert.equal(newDevice.data.scores.m1,88);
assert.equal(call({action:'progress',token:newDevice.data.token,progress:{ui:{...ui,rev:12344}}}).data.uiRev,12345);
assert.equal(call({action:'quizStatus',token:newDevice.data.token,id:'m1',attemptId:draft.attemptId}).data.found,false);
const pre=call({action:'diagnostic',token:newDevice.data.token,answers:content.diagnostic.map(q=>q.a)});assert.ok(pre.ok,pre.message);
const submitted=call({action:'quiz',token:newDevice.data.token,id:'m1',attemptId:draft.attemptId,answers:bank.map(q=>q.a)});assert.ok(submitted.ok,submitted.message);assert.equal(submitted.data.score,100);
const status=call({action:'quizStatus',token:newDevice.data.token,id:'m1',attemptId:draft.attemptId});assert.ok(status.data.found);assert.equal(status.data.score,100);
const eventsBefore=ss['Course Events'].rows.length;
assert.ok(call({action:'quiz',token:newDevice.data.token,id:'m1',attemptId:draft.attemptId,answers:bank.map(q=>q.a)}).ok);
assert.equal(ss['Course Events'].rows.length,eventsBefore);
assert.equal(call({action:'quizStatus',token:newDevice.data.token,id:'m2',attemptId:draft.attemptId}).ok,false);
console.log('Draft sync, stale revision handling, exact cross-device resume, authoritative scoring and idempotent quiz status verified.');
const savedSecret=props.COURSE_ACCESS_SECRET;delete props.COURSE_ACCESS_SECRET;assert.throws(()=>backend.setupCourse());props.COURSE_ACCESS_SECRET=savedSecret;
assert.equal(JSON.parse(backend.doGet().text).data.shortCodes,true);
console.log('Access API: setup, uniqueness, collision retry, code login, rate locks, legacy migration and credential replacement, password registration and lockout, and migration verified using real Node HMAC and mock Sheets.');
