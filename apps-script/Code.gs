/** LEARNING STYLES | GitHub Pages JSON API
 * Paste the complete file into the existing spreadsheet-bound Apps Script.
 * Run setupCourse in the editor, then update the existing web app deployment.
 * No spreadsheet ID, participant data or secrets are published in GitHub.
 * The bundled grading manifest matches the 2.0 curriculum.
 */
const RELEASE_GRADING_={"title":"LEARNING STYLES","duration":240,"version":"2.0","pass":80,"modules":[{"id":"m1","quiz":[{"a":3,"opts":[0,1,2,3]},{"a":0,"opts":[0,1,2,3]},{"a":1,"opts":[0,1,2,3]},{"a":2,"opts":[0,1,2,3]},{"a":3,"opts":[0,1,2,3]},{"a":0,"opts":[0,1,2,3]},{"a":1,"opts":[0,1,2,3]},{"a":2,"opts":[0,1,2,3]}]},{"id":"m2","quiz":[{"a":3,"opts":[0,1,2,3]},{"a":0,"opts":[0,1,2,3]},{"a":1,"opts":[0,1,2,3]},{"a":2,"opts":[0,1,2,3]},{"a":3,"opts":[0,1,2,3]},{"a":0,"opts":[0,1,2,3]},{"a":1,"opts":[0,1,2,3]},{"a":2,"opts":[0,1,2,3]}]},{"id":"m3","quiz":[{"a":3,"opts":[0,1,2,3]},{"a":0,"opts":[0,1,2,3]},{"a":1,"opts":[0,1,2,3]},{"a":2,"opts":[0,1,2,3]},{"a":3,"opts":[0,1,2,3]},{"a":0,"opts":[0,1,2,3]},{"a":1,"opts":[0,1,2,3]},{"a":2,"opts":[0,1,2,3]}]},{"id":"m4","quiz":[{"a":3,"opts":[0,1,2,3]},{"a":0,"opts":[0,1,2,3]},{"a":1,"opts":[0,1,2,3]},{"a":2,"opts":[0,1,2,3]},{"a":3,"opts":[0,1,2,3]},{"a":0,"opts":[0,1,2,3]},{"a":1,"opts":[0,1,2,3]},{"a":2,"opts":[0,1,2,3]}]}],"diagnostic":[{"a":3,"opts":[0,1,2,3],"domain":"m1"},{"a":0,"opts":[0,1,2,3],"domain":"m1"},{"a":1,"opts":[0,1,2,3],"domain":"m1"},{"a":2,"opts":[0,1,2,3],"domain":"m1"},{"a":3,"opts":[0,1,2,3],"domain":"m2"},{"a":0,"opts":[0,1,2,3],"domain":"m2"},{"a":1,"opts":[0,1,2,3],"domain":"m2"},{"a":2,"opts":[0,1,2,3],"domain":"m2"},{"a":3,"opts":[0,1,2,3],"domain":"m3"},{"a":0,"opts":[0,1,2,3],"domain":"m3"},{"a":1,"opts":[0,1,2,3],"domain":"m3"},{"a":2,"opts":[0,1,2,3],"domain":"m3"},{"a":3,"opts":[0,1,2,3],"domain":"m4"},{"a":0,"opts":[0,1,2,3],"domain":"m4"},{"a":1,"opts":[0,1,2,3],"domain":"m4"},{"a":2,"opts":[0,1,2,3],"domain":"m4"}],"final":[{"a":3,"opts":[0,1,2,3],"domain":"m1"},{"a":0,"opts":[0,1,2,3],"domain":"m1"},{"a":1,"opts":[0,1,2,3],"domain":"m1"},{"a":2,"opts":[0,1,2,3],"domain":"m1"},{"a":3,"opts":[0,1,2,3],"domain":"m2"},{"a":0,"opts":[0,1,2,3],"domain":"m2"},{"a":1,"opts":[0,1,2,3],"domain":"m2"},{"a":2,"opts":[0,1,2,3],"domain":"m2"},{"a":3,"opts":[0,1,2,3],"domain":"m3"},{"a":0,"opts":[0,1,2,3],"domain":"m3"},{"a":1,"opts":[0,1,2,3],"domain":"m3"},{"a":2,"opts":[0,1,2,3],"domain":"m3"},{"a":3,"opts":[0,1,2,3],"domain":"m4"},{"a":0,"opts":[0,1,2,3],"domain":"m4"},{"a":1,"opts":[0,1,2,3],"domain":"m4"},{"a":2,"opts":[0,1,2,3],"domain":"m4"}]};
const ENROLL_HEADERS_=['Enrollment ID','Registered at','Full name','National ID','Access token hash','Last activity','Progress JSON','M1 best (%)','M2 best (%)','M3 best (%)','M4 best (%)','Final best (%)','Quiz attempts','Certificate code','Issued at','Download requests','Last download request','Status'];
const EVENT_HEADERS_=['Timestamp','Enrollment ID','Event','Assessment','Score (%)','Details'];
const MODS_=['m1','m2','m3','m4'];
function settings_(){
  const id=PropertiesService.getScriptProperties().getProperty('COURSE_SHEET_ID');
  if(!id||!/^[A-Za-z0-9_-]{20,}$/.test(id))throw Error('The course administrator must run setupCourse in the Apps Script editor.');
  return {id:id,ref:'bundled-2.0'};
}
function content_(){return RELEASE_GRADING_}
function json_(value){return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON)}
function health_(){
  try{
    checkConfiguration_();
    return {ok:true,data:{service:'learning-styles',apiVersion:2,version:RELEASE_GRADING_.version,ready:true,passwordChange:true}};
  }catch(e){
    // No internal IDs or participant data in the public health response.
    const msg=String(e&&e.message||'');
    const code=/run setupCourse/.test(msg)?'CONFIGURATION_REQUIRED':/Administrative/.test(msg)?'SHEET_SCHEMA_ERROR':'SHEET_ACCESS_ERROR';
    console.error('Course health: '+code);
    return {ok:false,code:code,message:code==='CONFIGURATION_REQUIRED'?'Course setup is incomplete. The administrator must run setupCourse.':code==='SHEET_SCHEMA_ERROR'?'The administrative tabs or headers must be checked.':'The registration service cannot access its spreadsheet.'};
  }
}
function doGet(){return json_(health_())}
function doPost(e){
  try{
    if(!e||!e.postData||typeof e.postData.contents!=='string'||e.postData.contents.length>60000)return json_({ok:false,message:'Invalid course request.'});
    const req=JSON.parse(e.postData.contents);
    if(!req||typeof req!=='object'||Array.isArray(req))return json_({ok:false,message:'Invalid course request.'});
    if(req.action==='health')return json_(health_());
    if(!['register','resume','changePassword','progress','diagnostic','quiz','certificate','download','verify'].includes(req.action))return json_({ok:false,message:'This course action is not supported.'});
    if(req.version!==RELEASE_GRADING_.version)return json_({ok:false,message:'The course and registration service versions do not match. Contact the administrator.'});
    return json_(courseApi(req));
  }catch(e){return json_({ok:false,message:'Invalid course request or temporary service error.'})}
}
function sheets_(){
  const ss=SpreadsheetApp.openById(settings_().id);
  const enroll=ss.getSheetByName('Enrollments'),events=ss.getSheetByName('Course Events');
  if(!enroll||!events)throw Error('Administrative tabs are missing. Contact the course administrator.');
  if(enroll.getRange(1,1,1,ENROLL_HEADERS_.length).getDisplayValues()[0].join('|')!==ENROLL_HEADERS_.join('|')||events.getRange(1,1,1,EVENT_HEADERS_.length).getDisplayValues()[0].join('|')!==EVENT_HEADERS_.join('|'))throw Error('Administrative sheet headers do not match the course schema.');
  return {enroll:enroll,events:events};
}
function hash_(token){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(token),Utilities.Charset.UTF_8).map(x=>('0'+((x+256)%256).toString(16)).slice(-2)).join('')}
function token_(){return Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'')}
function enrollmentId_(){return 'LS-'+Utilities.getUuid().toUpperCase()}
function verificationCode_(){return 'LS-'+Utilities.getUuid().replace(/-/g,'').toUpperCase()}
function cleanName_(v){
  const n=String(v||'').trim().replace(/\s+/g,' ');
  if(n.length<3||n.length>100||!/^[\p{L}][\p{L}\p{M} .'\u2019-]*$/u.test(n))throw Error('Enter your full name using letters and ordinary name punctuation.');
  return n;
}
function cleanId_(v){const id=String(v||'').toUpperCase().replace(/[\s.-]/g,'');if(!/^[VE]?\d{5,12}$/.test(id))throw Error('Enter a valid national identity number, with V or E if applicable.');return id}
function find_(sheet,column,exact){
  const last=sheet.getLastRow();if(last<2)return 0;
  const match=sheet.getRange(2,column,last-1,1).createTextFinder(String(exact)).matchEntireCell(true).matchCase(true).useRegularExpression(false).findNext();
  return match?match.getRow():0;
}
function row_(sheet,row){return sheet.getRange(row,1,1,ENROLL_HEADERS_.length).getValues()[0]}
function auth_(sheet,token){
  if(typeof token!=='string'||!/^[a-f0-9]{64}$/i.test(token))throw Error('Your private recovery code is invalid. Register or contact the course administrator.');
  const pos=find_(sheet,5,hash_(token));if(!pos)throw Error('Your recovery code was not recognized. Contact the course administrator.');
  return {pos:pos,row:row_(sheet,pos)};
}
function log_(events,id,event,assessment,score,details){
  events.appendRow([new Date(),id,event,assessment||'',typeof score==='number'?score:'',details||'']);
}
function progress_(v){
  const out={};let data={};try{data=typeof v==='string'?JSON.parse(v):v||{}}catch(e){}
  MODS_.forEach(id=>{
    const p=data[id]||{},rawReviewed=Array.isArray(p.reviewed)?p.reviewed:[],reviewed=[...new Set(rawReviewed.filter(i=>Number.isInteger(i)&&i>=0&&i<8))],rawCards=p.cards&&typeof p.cards==='object'?p.cards:{},cards={};
    for(let i=0;i<8;i++){
      const c=rawCards[i];
      if(c&&typeof c==='object'){
        const level=bounded_(c.level,0,3);
        cards[i]={level:level,masteredEver:level===3||c.masteredEver===true,lapses:bounded_(c.lapses,0,10000),readyTurn:bounded_(c.readyTurn,0,10000000),dueAt:bounded_(c.dueAt,0,Date.now()+30*86400000),interval:bounded_(c.interval,0,14),updatedAt:bounded_(c.updatedAt,0,Date.now()+60000)};
      }
    }
    const seen=Math.max(reviewed.length,bounded_(p.seen,0,8));
    const mastered=Math.max(Object.values(cards).filter(c=>c.masteredEver).length,bounded_(p.mastered,0,8));
    out[id]={study:p.study===true,video:p.video===true,seen:seen,mastered:mastered,reviewed:reviewed,cards:cards};
  });
  out.turn=bounded_(data.turn,0,10000000);
  if(data.diagnostic)out.diagnostic=assessmentRecord_(data.diagnostic);
  if(data.firstPost)out.firstPost=assessmentRecord_(data.firstPost);
  return out;
}
function assessmentRecord_(value){
  const v=value||{},domains={};MODS_.forEach(id=>domains[id]=bounded_(v.domains&&v.domains[id],0,100));
  return {score:bounded_(v.score,0,100),correct:bounded_(v.correct,0,16),domains:domains,takenAt:iso_(v.takenAt),recordedLate:v.recordedLate===true};
}
function evaluate_(bank,answers){
  const domains={},counts={};let correct=0;
  bank.forEach((q,i)=>{const hit=Number(q.a===answers[i]);correct+=hit;if(MODS_.includes(q.domain)){counts[q.domain]=(counts[q.domain]||0)+1;domains[q.domain]=(domains[q.domain]||0)+hit}});
  return {score:Math.round(correct/bank.length*100),correct:correct,domains:Object.fromEntries(Object.keys(counts).map(id=>[id,Math.round(domains[id]/counts[id]*100)])),takenAt:new Date().toISOString()};
}
function validAnswers_(bank,answers){return Array.isArray(bank)&&Array.isArray(answers)&&answers.length===bank.length&&answers.every((v,i)=>Number.isInteger(v)&&v>=0&&v<bank[i].opts.length)}
function bounded_(v,min,max){v=Number(v);return Number.isFinite(v)?Math.max(min,Math.min(max,Math.floor(v))):min}
function mergeProgress_(old,incoming){
  const a=progress_(old),b=progress_(incoming),merged={};
  MODS_.forEach(id=>{
    const x=a[id],y=b[id],cards={};
    for(let i=0;i<8;i++){
      const c=x.cards[i],d=y.cards[i];
      if(c||d){const latest=!c?d:!d?c:d.updatedAt>=c.updatedAt?d:c;cards[i]=Object.assign({},latest,{masteredEver:!!(c?.masteredEver||d?.masteredEver||latest.level===3)})}
    }
    const reviewed=[...new Set(x.reviewed.concat(y.reviewed))];
    merged[id]={study:x.study||y.study,video:x.video||y.video,seen:Math.max(x.seen,y.seen,reviewed.length),mastered:Math.max(x.mastered,y.mastered,Object.values(cards).filter(c=>c.masteredEver).length),reviewed:reviewed,cards:cards};
  });
  merged.turn=Math.max(a.turn,b.turn);
  // Diagnostic and first post-assessment are server-owned; never merge a client-supplied score.
  if(a.diagnostic)merged.diagnostic=a.diagnostic;
  if(a.firstPost)merged.firstPost=a.firstPost;
  return merged;
}
function moduleDone_(p){return p&&p.study&&p.video&&p.seen===8&&p.mastered===8}
function allStudyDone_(p){return MODS_.every(id=>moduleDone_(p[id]))}
function scores_(r){return Object.fromEntries(MODS_.map((id,i)=>[id,Number(r[7+i])||0]))}
function allScoresPass_(r,pass){return MODS_.every((id,i)=>Number(r[7+i])>=pass)}
function average_(r){return Math.round(r.slice(7,12).reduce((a,b)=>a+(Number(b)||0),0)/5)}
function iso_(value){if(value instanceof Date)return value.toISOString();const d=new Date(value);return isNaN(d.getTime())?'':d.toISOString()}
function cert_(r){return r[13]?{name:String(r[2]),average:average_(r),code:String(r[13]),issuedAt:iso_(r[14]),preview:false}:null}
function baselinePublic_(p){return p&&p.diagnostic?(p.firstPost?p.diagnostic:{completed:true,takenAt:p.diagnostic.takenAt,recordedLate:!!p.diagnostic.recordedLate}):null}
function response_(r,token){const progress=progress_(r[6]);if(progress.diagnostic)progress.diagnostic=baselinePublic_(progress);return {enrollmentId:String(r[0]),name:String(r[2]),token:token,progress:progress,scores:scores_(r),final:Number(r[11])||0,cert:cert_(r)}}
function updateActivity_(sheet,pos){sheet.getRange(pos,6).setValue(new Date())}
function completeStatus_(sheet,pos,row,p,pass){
  const completed=!!p.diagnostic&&allStudyDone_(p)&&allScoresPass_(row,pass)&&Number(row[11])>=pass;
  sheet.getRange(pos,18).setValue(row[13]?'CERTIFIED':completed?'ELIGIBLE':'IN PROGRESS');
}
function courseApi(req){
  try{
    if(!req||typeof req!=='object'||JSON.stringify(req).length>60000)throw Error('Invalid course request.');
    const action=String(req.action||'');
    // Read-only public verification returns minimal data; never return ID, token, or full name.
    if(action==='verify'){
      const code=String(req.code||'').trim().toUpperCase();
      if(!/^LS-[A-F0-9]{32}$/.test(code))throw Error('No matching certificate. Check the verification code.');
      const s=sheets_(),pos=find_(s.enroll,14,code);if(!pos)throw Error('No matching certificate. Check the verification code.');
      const r=row_(s.enroll,pos);if(!r[14]||r[17]!=='CERTIFIED')throw Error('No active certificate matches this code.');
      return {ok:true,data:{code:code,maskedName:String(r[2]).trim().split(/\s+/).map(w=>w.charAt(0).toUpperCase()+'.').join(' '),issuedAt:iso_(r[14])}};
    }
    const lock=LockService.getScriptLock();if(!lock.tryLock(15000))throw Error('The course is busy. Please retry.');
    try{
      const s=sheets_(),sheet=s.enroll,events=s.events,course=content_(),pass=Number(course.pass)||80;
      if(action==='register'){
        if(req.consent!==true)throw Error('Consent is required for administrative registration.');
        const name=cleanName_(req.name),nationalId=cleanId_(req.nationalId);
        const token=String(req.registrationToken||'');
        if(!/^[a-f0-9]{64}$/.test(token))throw Error('Invalid course registration request. Reload and try again.');
        const existingToken=find_(sheet,5,hash_(token));
        if(existingToken){
          const existing=row_(sheet,existingToken);
          if(String(existing[2])!==name||String(existing[3])!==nationalId)throw Error('Could not create a new enrollment. Sign in or contact the course administrator.');
          return {ok:true,data:response_(existing,token)};
        }
        if(find_(sheet,4,nationalId))throw Error('Could not create a new enrollment. If you already registered, sign in or contact the course administrator.');
        const id=enrollmentId_(),now=new Date(),record=[id,now,name,nationalId,hash_(token),now,JSON.stringify(progress_({})),0,0,0,0,0,0,'','',0,'','IN PROGRESS'];
        const pos=sheet.getLastRow()+1;if(pos>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),100);
        sheet.getRange(pos,4,1,2).setNumberFormat('@');
        sheet.getRange(pos,1,1,record.length).setValues([record]);
        log_(events,id,'REGISTER','','','Consent recorded; course version '+course.version);
        SpreadsheetApp.flush();return {ok:true,data:response_(record,token)};
      }
      const token=action==='resume'?req.resumeToken:req.token,a=auth_(sheet,token),pos=a.pos,r=a.row,id=String(r[0]);
      if(action==='resume'){updateActivity_(sheet,pos);return {ok:true,data:response_(r,token)}}
      if(action==='changePassword'){
        const nationalId=cleanId_(req.nationalId),next=String(req.newToken||'');
        if(nationalId!==String(r[3])||!/^[a-f0-9]{64}$/.test(next))throw Error('Your registered identity number or new credential is invalid.');
        const nextHash=hash_(next),existing=find_(sheet,5,nextHash);
        if(existing&&existing!==pos)throw Error('Your new credential cannot be used. Choose another password.');
        if(nextHash===String(r[4]))return {ok:true,data:response_(r,next)};
        // Only change the authenticated participant's credential. Preserve enrollment and all study records.
        sheet.getRange(pos,5).setNumberFormat('@').setValue(nextHash);
        SpreadsheetApp.flush();r[4]=nextHash;
        try{updateActivity_(sheet,pos);log_(events,id,'PASSWORD_CHANGED','','','Authenticated credential replacement');}catch(e){console.error('Credential replaced; audit update failed.');}
        return {ok:true,data:response_(r,next)};
      }
      if(action==='diagnostic'){
        if(req.version!==course.version)throw Error('The course has been updated. Reload before submitting this assessment.');
        const p=progress_(r[6]);
        if(p.diagnostic)return {ok:true,data:baselinePublic_(p)};
        const bank=course.diagnostic;
        if(!validAnswers_(bank,req.answers))throw Error('Complete every assessment question before submitting.');
        const recordedLate=MODS_.some((id,i)=>Number(r[7+i])>0)||Number(r[11])>0;
        const result=evaluate_(bank,req.answers);result.recordedLate=recordedLate;
        p.diagnostic=result;sheet.getRange(pos,7).setValue(JSON.stringify(p));
        updateActivity_(sheet,pos);log_(events,id,'DIAGNOSTIC','diagnostic',result.score,JSON.stringify({domains:result.domains,recordedLate:result.recordedLate}));SpreadsheetApp.flush();
        return {ok:true,data:baselinePublic_(p)};
      }
      if(action==='progress'){
        const p=mergeProgress_(r[6],req.progress);
        sheet.getRange(pos,7).setValue(JSON.stringify(p));
        updateActivity_(sheet,pos);completeStatus_(sheet,pos,r,p,pass);
        return {ok:true,data:{saved:true}};
      }
      if(action==='quiz'){
        if(req.version!==course.version)throw Error('The course has been updated. Reload before submitting this assessment.');
        const assessment=String(req.id||''),bank=assessment==='final'?course.final:course.modules.find(m=>m.id===assessment)?.quiz;
        if(!validAnswers_(bank,req.answers))throw Error('Complete every assessment question before submitting.');
        const attemptId=String(req.attemptId||'');if(!/^[a-zA-Z0-9-]{10,80}$/.test(attemptId))throw Error('Invalid attempt identifier.');
        const p=progress_(r[6]);
        if((course.diagnostic&&!p.diagnostic)||(assessment==='final'?(!allStudyDone_(p)||!allScoresPass_(r,pass)):!moduleDone_(p[assessment])))throw Error('Complete the study requirements before submitting this assessment.');
        const existing=find_(events,6,'attempt:'+attemptId);
        if(existing){
          const ev=events.getRange(existing,1,1,EVENT_HEADERS_.length).getValues()[0];
          if(ev[1]!==id||ev[3]!==assessment||ev[2]!=='QUIZ')throw Error('This attempt identifier is invalid.');
          const score=Number(ev[4]);
          return {ok:true,data:{score:score,correct:Math.round(score*bank.length/100),scores:scores_(r),final:Number(r[11])||0,firstPost:p.firstPost||null,diagnostic:p.firstPost?p.diagnostic:null}};
        }
        const evaluated=evaluate_(bank,req.answers),correct=evaluated.correct,score=evaluated.score,col=assessment==='final'?12:8+MODS_.indexOf(assessment);
        if(assessment==='final'&&!p.firstPost){p.firstPost=evaluated;sheet.getRange(pos,7).setValue(JSON.stringify(p));log_(events,id,'FIRST_FINAL','final',evaluated.score,JSON.stringify({domains:evaluated.domains,diagnostic:p.diagnostic?.score??null,change:p.diagnostic?evaluated.score-p.diagnostic.score:null,baselineRecordedLate:!!p.diagnostic?.recordedLate}));}
        r[col-1]=Math.max(Number(r[col-1])||0,score);
        if(r[13]){ // Preserve the certified scores and certificate average after issuance.
          log_(events,id,'QUIZ',assessment,score,'attempt:'+attemptId);
          const frozen=row_(sheet,pos);
          sheet.getRange(pos,13).setValue((Number(frozen[12])||0)+1);
          updateActivity_(sheet,pos);
          return {ok:true,data:{score:score,correct:correct,scores:scores_(frozen),final:Number(frozen[11])||0,firstPost:p.firstPost||null,diagnostic:p.firstPost?p.diagnostic:null}};
        }
        sheet.getRange(pos,col).setValue(r[col-1]);
        sheet.getRange(pos,13).setValue((Number(r[12])||0)+1);
        updateActivity_(sheet,pos);completeStatus_(sheet,pos,r,p,pass);
        log_(events,id,'QUIZ',assessment,score,'attempt:'+attemptId);
        SpreadsheetApp.flush();
        return {ok:true,data:{score:score,correct:correct,scores:scores_(r),final:Number(r[11])||0,firstPost:p.firstPost||null,diagnostic:p.firstPost?p.diagnostic:null}};
      }
      if(action==='certificate'){
        if(r[13])return {ok:true,data:cert_(r)};
        const p=progress_(r[6]);if((course.diagnostic&&!p.diagnostic)||!allStudyDone_(p)||!allScoresPass_(r,pass)||Number(r[11])<pass)throw Error('Complete all study requirements and pass every assessment before requesting a certificate.');
        r[13]=verificationCode_();r[14]=new Date();sheet.getRange(pos,14,1,2).setValues([[r[13],r[14]]]);sheet.getRange(pos,18).setValue('CERTIFIED');updateActivity_(sheet,pos);
        log_(events,id,'CERTIFICATE_ISSUED','',average_(r),r[13]);SpreadsheetApp.flush();
        return {ok:true,data:cert_(r)};
      }
      if(action==='download'){
        if(!r[13]||!r[14]||r[17]!=='CERTIFIED')throw Error('Request an eligible certificate first.');
        const kind=req.kind==='print'?'print':'pdf',count=(Number(r[15])||0)+1,now=new Date();
        sheet.getRange(pos,16,1,2).setValues([[count,now]]);updateActivity_(sheet,pos);
        log_(events,id,'CERTIFICATE_DOWNLOAD_REQUEST','',average_(r),kind);
        SpreadsheetApp.flush();return {ok:true,data:cert_(r)};
      }
      throw Error('This course action is not supported.');
    }finally{lock.releaseLock()}
  }catch(e){
    // Avoid returning raw Google errors (they may include internal details).
    const message=String(e&&e.message||'');
    const approved=/^(The course|Administrative|Invalid course|Invalid attempt|Enter |Your |Consent |Could not create|No matching|No active|Complete |This attempt|Request an|This course action|The administrative)/;
    return {ok:false,message:approved.test(message)?message:'The course could not save or retrieve this information. Please retry or contact the administrator.'};
  }
}
/** Run from the script editor only: checks configured sheet, headers and source. */
function checkConfiguration_(){
  const cfg=settings_(),s=sheets_(),c=content_();
  if(c.title!=='LEARNING STYLES'||c.duration!==240||c.modules.length!==4||c.final.length!==16||c.diagnostic?.length!==16)throw Error('Unexpected curriculum release.');
  return {configured:true,release:cfg.ref,version:c.version,modules:c.modules.length,minutes:c.duration,assessmentItems:c.modules.reduce((n,m)=>n+m.quiz.length,0)+c.final.length};
}

/** Run once from the Apps Script editor of the private administrative spreadsheet. */
function setupCourse(){
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  if(ss)PropertiesService.getScriptProperties().setProperty('COURSE_SHEET_ID',ss.getId());
  else settings_();
  const result=checkConfiguration_();
  console.log(JSON.stringify(result));
  return result;
}

/** Backwards-compatible editor setup name. */
function setupCourse_(){return setupCourse()}
