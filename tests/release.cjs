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


assert.ok(h.includes('PASSWORD_ITERATIONS=600000')&&h.includes('PBKDF2'));
assert.ok(h.includes('Show password')&&h.includes('minlength="8"')&&h.includes('Already registered? Sign in'));
assert.ok(!h.includes('Confirm password')&&!h.includes('name="confirm"'));
assert.ok(h.includes('Forgot your password?')&&h.includes('Use a previous or temporary access code'));
assert.ok(!h.includes('Copy course link')&&!h.includes('Show recovery code')&&h.includes("window.history.replaceState")&&h.includes('rel="canonical"'));
assert.ok(server.includes("action==='changePassword'"));
new Function(fs.readFileSync('apps-script/RecoveryAdmin.gs','utf8'));
const webcrypto=require('node:crypto').webcrypto, {pbkdf2Sync}=require('node:crypto');
const store=new Map(),historyCalls=[];
const pageWindow={location:{href:'https://example.test/learningstyles/?utm_source=chatgpt.com&ref=class#top'},history:{state:null,replaceState:(state,title,url)=>historyCalls.push(url)}};
const mockPassword={name:'password',type:'password'};
const fakeDoc={querySelector:()=>null,getElementById:id=>id==='register-password'?mockPassword:null,addEventListener(){}};
const js=h.split('<script>').pop().split('</script>')[0].replace(/\ninit\(\);\s*$/,"\n");
const rc=new Function('document','window','localStorage','crypto','TextEncoder','DATA',js+"\nD=DATA;state=blank();official=true;return {normalizeNationalId,validatePassword,passwordTokenFor,recoveryTokenFor,removeTracking,setPasswordVisibility,home,setProfile:p=>profile=p};")(fakeDoc,pageWindow,{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},webcrypto,TextEncoder,d);
(async()=>{
 const id='V12345678',password='Example-only phrase 42';
 assert.equal(rc.normalizeNationalId('v-12.345.678'),id);
 assert.throws(()=>rc.validatePassword('short',id));
 assert.throws(()=>rc.validatePassword('12345678',id));
 assert.throws(()=>rc.validatePassword('12345678abcdefgh',id));
 assert.throws(()=>rc.validatePassword('password',id));
 rc.validatePassword(password,id);rc.validatePassword('tulipway',id);
 rc.setPasswordVisibility({dataset:{passwordToggle:'register-password'},checked:true});assert.equal(mockPassword.type,'text');
 rc.setPasswordVisibility({dataset:{passwordToggle:'register-password'},checked:false});assert.equal(mockPassword.type,'password');
 const expected=pbkdf2Sync(password,'learning-styles/password/v1:'+id,600000,32,'sha256').toString('hex');
 assert.equal(await rc.passwordTokenFor('v-12.345.678',password),expected);
 assert.notEqual(await rc.passwordTokenFor('V12345679',password),expected);
 assert.notEqual(await rc.passwordTokenFor(id,password+'x'),expected);
 assert.equal(await rc.recoveryTokenFor('a'.repeat(64)),'a'.repeat(64));
 const expectedLegacy=require('node:crypto').createHash('sha256').update('learning-styles/recovery/v1:ABCDEFGHJKLMNPQR').digest('hex');
 assert.equal(await rc.recoveryTokenFor('abcd-efgh-jklm-npqr'),expectedLegacy);
 const welcome=rc.home();assert.ok(welcome.includes('autocomplete="new-password"')&&welcome.includes('autocomplete="current-password"')&&!welcome.includes('Copy course link'));
 rc.setProfile({enrollmentId:'TEST-01',name:'Test Participant',token:expected,credentialMode:'password'});
 assert.ok(rc.home().includes('Change password')&&!rc.home().includes(expected));
 assert.equal(store.size,0);
 rc.removeTracking();assert.deepEqual(historyCalls,['/learningstyles/?ref=class#top']);
 console.log('Password KDF, validation, legacy login, rendered forms and canonical URL verified.');
})().catch(err=>{console.error(err);process.exitCode=1});
