const fs=require('node:fs'),assert=require('node:assert/strict');
const d=JSON.parse(fs.readFileSync('course.json','utf8')),h=fs.readFileSync('index.html','utf8'),p=fs.readFileSync('preview.html','utf8'),server=fs.readFileSync('apps-script/Code.gs','utf8');
assert.equal(d.version,'2.0');assert.equal(d.introMinutes+d.finalMinutes+d.modules.reduce((n,m)=>n+m.mins,0),240);
assert.deepEqual(d.modules.map(m=>m.title),['Learning Styles: Approaches & Facts','Visual Learners','Auditory Learners','Kinesthetic Learners']);
assert.deepEqual(d.diagnostic,d.final);assert.equal(d.final.length,16);
assert.equal(d.preference.length,12);assert.ok(d.modules.every(m=>m.cards.length===8&&m.quiz.length===8&&m.sections.length===5&&m.video.alternative));
for(const m of d.modules){for(const s of m.sections)assert.ok(s.refs.every(k=>d.refs[k]));for(const q of m.quiz)assert.ok(q.opts.length===4&&q.a>=0&&q.a<4&&d.refs[q.ref]);}
for(const q of d.final)assert.ok(q.opts.length===4&&q.a>=0&&q.a<4&&d.refs[q.ref]&&q.domain);
assert.ok(!h.includes('Original narrated core lesson')&&!h.includes('Reset preview'));assert.ok(h.includes('rel="icon"')&&fs.existsSync('favicon.svg'));
assert.deepEqual(JSON.parse(p.match(/<script type="application\/json" id="embedded-data">([\s\S]*?)<\/script>/)[1]),d);
new Function(h.split('<script>').pop().split('</script>')[0]);new Function(server);
console.log('Release 2.0 curriculum, source, syntax and standalone preview checks passed.');

assert.match(d.enrollmentUrl,/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/);
assert.ok(h.includes('Start the course →')&&h.includes('name="nationalId"')&&!h.includes('Explore without registering'));

assert.ok(!h.includes('Your ideas (saved locally)')&&!h.includes('Revisit your initial brainstorm'));
assert.ok(!h.includes("'+state.diagnostic.score+'%"));
assert.equal(d.warmup.length,3);assert.ok(d.modules.every(m=>m.video.check&&m.video.alternative&&d.refs[m.video.ref]));
const manifest=new Function(server+"\nreturn RELEASE_GRADING_;")();
for(const m of d.modules)assert.deepEqual(manifest.modules.find(x=>x.id===m.id).quiz.map(q=>q.a),m.quiz.map(q=>q.a));
assert.deepEqual(manifest.diagnostic.map(q=>q.a),d.diagnostic.map(q=>q.a));assert.deepEqual(manifest.final.map(q=>q.a),d.final.map(q=>q.a));
assert.ok(server.includes('function doPost(e)')&&server.includes('baselinePublic_')&&h.includes("method:'POST'"));
console.log('Registration transport, grading manifest, hidden baseline and automated learning checks verified.');



assert.ok(h.includes("api('registerShort'")&&h.includes("api('shortLogin'"));
assert.ok(h.includes('name="accessCode"')&&h.includes('maxlength="4"')&&h.includes('YOUR ACCESS CODE'));
assert.ok(!h.includes('The four-character code will be available when the administrator activates'));
assert.ok(h.includes('function refreshAccessCode()')&&h.includes('refresh-access-code'));
assert.ok(!h.includes('passwordFields(')&&!h.includes('Confirm password')&&!h.includes('Copy course link')&&!h.includes('Show recovery code'));
assert.ok(h.includes('Registered with an older password or recovery code?')&&h.includes("window.history.replaceState")&&h.includes('rel="canonical"'));
assert.ok(server.includes('function shortLogin_')&&server.includes('function nextCode_')&&server.includes('function setupAccess_'));
new Function(fs.readFileSync('apps-script/RecoveryAdmin.gs','utf8'));
const webcrypto=require('node:crypto').webcrypto, {pbkdf2Sync}=require('node:crypto');
const store=new Map(),historyCalls=[];
const pageWindow={location:{href:'https://example.test/learningstyles/?utm_source=chatgpt.com&ref=class#top'},history:{state:null,replaceState:(state,title,url)=>historyCalls.push(url)}};
const fakeElements=new Map();
function fakeElement(selector){if(!fakeElements.has(selector))fakeElements.set(selector,{classList:{toggle(){}},setAttribute(){},querySelector:fakeElement});return fakeElements.get(selector)}
const fakeDoc={querySelector:fakeElement,addEventListener(){}};
const js=h.split('<script>').pop().split('</script>')[0].replace(/\ninit\(\);\s*$/,"\n");
const rc=new Function('document','window','localStorage','crypto','TextEncoder','DATA','matchMedia',js+"\nD=DATA;state=blank();official=true;return {normalizeNationalId,normalizeAccessCode,validIssuedCode,registrationToken,passwordTokenFor,recoveryTokenFor,removeTracking,home,accessCodePanel,setAccessCodeStatus:v=>accessCodeStatus=v,setProfile:p=>profile=p,setPasswordMode:v=>passwordMode=v,numericLoginId,accountPasswordKey,authAccountPanel,toggleNavigation};")(fakeDoc,pageWindow,{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},webcrypto,TextEncoder,d,()=>({matches:false,addEventListener(){}}));
(async()=>{
 const id='V12345678',password='Example-only phrase 42';
 assert.equal(rc.normalizeNationalId('v-12.345.678'),id);
 assert.equal(rc.normalizeAccessCode(' a7b9 '),'A7B9');
 assert.throws(()=>rc.normalizeAccessCode('ABCDE'));
 assert.throws(()=>rc.normalizeAccessCode('A-B9'));
 assert.ok(rc.validIssuedCode('A7B9')&&!rc.validIssuedCode('AAAA')&&!rc.validIssuedCode('1234'));
 const token=rc.registrationToken();assert.match(token,/^[a-f0-9]{64}$/);assert.equal(rc.registrationToken(),token);
 const expected=pbkdf2Sync(password,'learning-styles/password/v1:'+id,600000,32,'sha256').toString('hex');
 assert.equal(await rc.passwordTokenFor('v-12.345.678',password),expected);
 assert.equal(await rc.recoveryTokenFor('a'.repeat(64)),'a'.repeat(64));
 const expectedLegacy=require('node:crypto').createHash('sha256').update('learning-styles/recovery/v1:ABCDEFGHJKLMNPQR').digest('hex');
 assert.equal(await rc.recoveryTokenFor('abcd-efgh-jklm-npqr'),expectedLegacy);
 const welcome=rc.home(),registration=welcome.split('id="enroll-form"')[1].split('</form>')[0];
 assert.ok(registration.includes('name="nationalId"')&&registration.includes('name="name"')&&!registration.includes('name="password"'));
 assert.ok(welcome.includes('name="accessCode"')&&welcome.includes('maxlength="4"')&&!welcome.includes('Copy course link'));
 rc.setProfile({enrollmentId:'TEST-01',name:'Test Participant',token:expected});
 assert.ok(rc.accessCodePanel().includes('Retrieving your access code'));
 rc.setAccessCodeStatus('unavailable');assert.ok(rc.accessCodePanel().includes('Try again')&&!rc.accessCodePanel().includes('administrator'));
 rc.setProfile({enrollmentId:'TEST-01',name:'Test Participant',token:expected,accessCode:'A7B9'});
 assert.ok(rc.home().includes('value="A7B9"')&&!rc.home().includes(expected));
 rc.setProfile(null);rc.setPasswordMode(true);
 const auth=rc.home();
 for(const field of ['password-register-form','password-login-form','Institutional email','pattern="[0-9]{5,12}"','type="password"','Create account'])assert.ok(auth.includes(field),field);
 assert.throws(()=>rc.numericLoginId('12.345.678')); assert.throws(()=>rc.numericLoginId('V12345678'));
 assert.equal(rc.numericLoginId('12345678'),'12345678');
 assert.match(await rc.accountPasswordKey('12345678',password,true),/^[a-f0-9]{64}$/);
 await assert.rejects(rc.accountPasswordKey('12345678','short',true));
 rc.toggleNavigation();assert.equal(store.get('ls-menu-collapsed'),'1');rc.toggleNavigation();assert.equal(store.get('ls-menu-collapsed'),'0');
 rc.removeTracking();assert.deepEqual(historyCalls,['/learningstyles/?ref=class#top']);
 console.log('Four-character registration, login fields, legacy credentials and canonical URL verified.');
 require('./access.cjs');require('./sync.cjs');
})().catch(err=>{console.error(err);process.exitCode=1});

for (const html of [h,p]) {
 const app = html.split('<script>').pop().split('</script>')[0];
 new Function(app);
 assert.ok(html.includes('Learning Styles Self-Paced Course'));
 assert.ok(!/240 planned minutes|Four 60-minute academic hours|Course pathway & planned workload|Do not clear browser data|Your enrollment and progress are remembered/.test(html));
 assert.equal((html.match(/4 academic hours/g)||[]).length,2);
 assert.match(app, /tabs=\[\['cards','Flashcards',allCards\(m\)\],\['learn','Learn',initialMastery\(m\)===8\],\['video','Video Lesson',ms.video\],\['study','Readings',ms.study\],\['quiz','Quiz'/);
 assert.match(app, /case 'video-done':[^\n]+tab='study'/);
 assert.match(app, /case 'read-done':[^\n]+tab='quiz'/);
 assert.ok(app.includes("pagehide',flushProgress"));
}
