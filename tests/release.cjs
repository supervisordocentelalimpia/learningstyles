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
