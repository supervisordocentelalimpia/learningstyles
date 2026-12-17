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
const ACCESS_HEADERS_=['Access code tag','Access code counter','Failed code attempts','Code retry after'];
const ACCESS_COL_=19,ACCESS_ALPHABET_='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',ACCESS_LOCK_MS_=15*60*1000;
const ACCESS_SECRET_KEY_='COURSE_ACCESS_SECRET';
function accessSecret_(){const secret=PropertiesService.getScriptProperties().getProperty(ACCESS_SECRET_KEY_);if(!/^[a-f0-9]{64}$/.test(secret||''))throw Error('The course administrator must run setupCourse to enable access codes.');return secret}
function accessReady_(sheet){return sheet.getMaxColumns()>=22&&sheet.getRange(1,ACCESS_COL_,1,4).getDisplayValues()[0].join('|')===ACCESS_HEADERS_.join('|')&&/^[a-f0-9]{64}$/.test(PropertiesService.getScriptProperties().getProperty(ACCESS_SECRET_KEY_)||'')}
function setupAccess_(sheet){
  if(sheet.getMaxColumns()<22)sheet.insertColumnsAfter(sheet.getMaxColumns(),22-sheet.getMaxColumns());
  const headers=sheet.getRange(1,ACCESS_COL_,1,4).getDisplayValues()[0];
  const matched=headers.join('|')===ACCESS_HEADERS_.join('|');
  if(!matched){
    if(headers.some(Boolean)||sheet.getLastColumn()>=ACCESS_COL_)throw Error('Administrative columns S:V contain other data. Do not overwrite them; contact the course administrator.');
    sheet.getRange(1,ACCESS_COL_,1,4).setValues([ACCESS_HEADERS_]);
  }
  const props=PropertiesService.getScriptProperties(),secret=props.getProperty(ACCESS_SECRET_KEY_);
  if(!/^[a-f0-9]{64}$/.test(secret||'')){
    if(sheet.getLastRow()>1&&sheet.getRange(2,ACCESS_COL_,sheet.getLastRow()-1,1).getValues().some(r=>!!r[0]))throw Error('Administrative access-code secret is missing. Restore the original secret before continuing.');
    props.setProperty(ACCESS_SECRET_KEY_,token_().toLowerCase());
  }
  sheet.hideColumns(ACCESS_COL_,4);
}
function hmac_(message){return Utilities.computeHmacSha256Signature(String(message),accessSecret_(),Utilities.Charset.UTF_8).map(x=>('0'+((x+256)%256).toString(16)).slice(-2)).join('')}
function codeFor_(enrollment,counter){const hex=hmac_('course-access/code/v1:'+enrollment+':'+counter);return Array.from({length:4},(_,i)=>ACCESS_ALPHABET_[parseInt(hex.slice(i*2,i*2+2),16)&31]).join('')}
function codeTag_(code){return hmac_('course-access/tag/v1:'+code)}
function sessionFor_(enrollment,counter){return hmac_('course-access/session/v1:'+enrollment+':'+counter)}
function accessMeta_(sheet,pos){return sheet.getRange(pos,ACCESS_COL_,1,4).getValues()[0]}
function nextCode_(sheet,enrollment,previousCounter){
  for(let counter=(Number(previousCounter)||0)+1,stop=counter+2048;counter<stop;counter++){
    const code=codeFor_(enrollment,counter);
    if(!/[A-Z]/.test(code)||!/[2-9]/.test(code))continue;
    const tag=codeTag_(code);
    if(!find_(sheet,ACCESS_COL_,tag))return {code,tag,counter};
  }
  throw Error('The course could not assign a unique access code. Contact the administrator.');
}
function checkCodeSetup_(sheet){if(!accessReady_(sheet))throw Error('The course administrator must run setupCourse and deploy the updated service to enable access codes.')}
function ensureCode_(sheet,pos,r){
  checkCodeSetup_(sheet);
  const meta=accessMeta_(sheet,pos);
  if(meta[0]){
    const code=codeFor_(String(r[0]),Number(meta[1]));
    if(codeTag_(code)!==String(meta[0]))throw Error('Administrative access-code configuration does not match the stored record. Contact the administrator.');
    return code;
  }
  const assigned=nextCode_(sheet,String(r[0]),0);
  sheet.getRange(pos,ACCESS_COL_,1,4).setValues([[assigned.tag,assigned.counter,0,0]]);
  SpreadsheetApp.flush();return assigned.code;
}
function accessResponse_(sheet,pos,r,token){
  const result=response_(r,token);
  if(hasPassword_(sheet,pos))return passwordResponse_(sheet,pos,r,token);if(accessReady_(sheet))result.accessCode=ensureCode_(sheet,pos,r);
  return result;
}
function shortLogin_(sheet,events,req){
  checkCodeSetup_(sheet);
  const generic='Your identity number or access code was not recognized. Check both and try again.';
  const id=cleanId_(req.nationalId),code=String(req.accessCode||'').trim().toUpperCase();
  if(!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/.test(code))throw Error(generic);
  const pos=find_(sheet,4,id);
  if(!pos)throw Error(generic);
  if(hasPassword_(sheet,pos))throw Error(generic);const r=row_(sheet,pos),meta=accessMeta_(sheet,pos),attempts=Number(meta[2])||0,until=Number(meta[3])||0;
  if(!meta[0])throw Error(generic);
  if(attempts>=10)throw Error('Your code access is locked. Contact the course administrator to verify your identity and replace your code.');
  if(until>Date.now())throw Error('Your code access is temporarily locked. Try again after 15 minutes.');
  if(codeTag_(code)!==String(meta[0])){
    const count=attempts+1;
    sheet.getRange(pos,ACCESS_COL_+2,1,2).setValues([[count,count===5?Date.now()+ACCESS_LOCK_MS_:0]]);
    SpreadsheetApp.flush();
    if(count>=10)throw Error('Your code access is locked. Contact the course administrator to verify your identity and replace your code.');
    if(count===5)throw Error('Your code access is temporarily locked. Try again after 15 minutes.');
    throw Error(generic);
  }
  const token=sessionFor_(String(r[0]),Number(meta[1]));
  const tag=hash_(token);
  if(String(r[4])!==tag){sheet.getRange(pos,5).setNumberFormat('@').setValue(tag);r[4]=tag}
  sheet.getRange(pos,ACCESS_COL_+2,1,2).setValues([[0,0]]);
  updateActivity_(sheet,pos);SpreadsheetApp.flush();
  return {...response_(r,token),accessCode:code};
}
function replaceShortCode_(sheet,pos,r){
  if(hasPassword_(sheet,pos))throw Error('Your password account is active. A short code cannot replace it.');checkCodeSetup_(sheet);const meta=accessMeta_(sheet,pos),assigned=nextCode_(sheet,String(r[0]),Number(meta[1])||0),token=sessionFor_(String(r[0]),assigned.counter);
  // Both credentials are revoked before the new code is delivered.
  sheet.getRange(pos,ACCESS_COL_,1,4).setValues([[assigned.tag,assigned.counter,0,0]]);
  sheet.getRange(pos,5).setNumberFormat('@').setValue(hash_(token));
  SpreadsheetApp.flush();return assigned.code;
}

/* Password accounts: separate password verifier and session credential.
 * The client derives a key with PBKDF2-SHA256 (600,000 iterations) from the
 * password and numeric ID. The server stores only a salted, peppered HMAC.
 */
const PASSWORD_COL_=23,PASSWORD_HEADERS_=['Institutional email','Password salt','Password verifier','Failed password attempts','Password retry after'];
function passwordReady_(sheet){return sheet.getMaxColumns()>=27&&sheet.getRange(1,PASSWORD_COL_,1,5).getDisplayValues()[0].join('|')===PASSWORD_HEADERS_.join('|')&&accessReady_(sheet)}
function setupPasswords_(sheet){
 if(DriveApp.getFileById(settings_().id).getSharingAccess()!==DriveApp.Access.PRIVATE)throw Error('Administrative sheet must be restricted before activating password accounts. Remove public or domain-wide sharing.');
 if(sheet.getMaxColumns()<27)sheet.insertColumnsAfter(sheet.getMaxColumns(),27-sheet.getMaxColumns());
 const range=sheet.getRange(1,PASSWORD_COL_,1,5),headers=range.getDisplayValues()[0];
 if(headers.join('|')!==PASSWORD_HEADERS_.join('|')){
  if(headers.some(Boolean)||sheet.getLastColumn()>=PASSWORD_COL_)throw Error('Administrative columns W:AA contain other data. Do not overwrite them.');
  range.setValues([PASSWORD_HEADERS_]);
 }
 sheet.hideColumns(PASSWORD_COL_+1,4);
}
function passwordMeta_(sheet,pos){return passwordReady_(sheet)?sheet.getRange(pos,PASSWORD_COL_,1,5).getValues()[0]:['','','',0,0]}
function hasPassword_(sheet,pos){return !!passwordMeta_(sheet,pos)[2]}
function numericId_(v){const id=String(v||'');if(!/^\d{5,12}$/.test(id))throw Error('Enter only numbers in your national identity number (5–12 digits).');return id}
function findNumeric_(sheet,id){
 const positions=[id,'V'+id,'E'+id].map(x=>find_(sheet,4,x)).filter(Boolean);
 if(new Set(positions).size>1)throw Error('Your identity number matches more than one existing record. Contact the administrator.');
 return positions[0]||0;
}
function email_(v){const email=String(v||'').trim().toLowerCase();if(email.length>254||!/^[a-z0-9][a-z0-9._%+-]*@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email))throw Error('Enter a valid institutional email address.');return email}
function passwordKey_(v){const key=String(v||'');if(!/^[a-f0-9]{64}$/.test(key))throw Error('Your password credential is invalid. Reload and try again.');return key}
function passwordTag_(salt,key){return hmac_('course-password/verifier/v1:'+salt+':'+key)}
function equalTag_(a,b){a=String(a);b=String(b);let diff=a.length^b.length;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^(b.charCodeAt(i)||0);return diff===0}
function checkPasswords_(sheet){if(!passwordReady_(sheet))throw Error('The course administrator must run setupCourse and deploy the password-account service.');if(DriveApp.getFileById(settings_().id).getSharingAccess()!==DriveApp.Access.PRIVATE)throw Error('Administrative sheet must be restricted before using password accounts. Contact the administrator.')}
function passwordResponse_(sheet,pos,r,token){return {...response_(r,token),passwordAccount:hasPassword_(sheet,pos),numericId:String(r[3]).replace(/^[VE]/,'')}}
function writePassword_(sheet,pos,email,key){
 const salt=token_().toLowerCase(),tag=passwordTag_(salt,key);
 sheet.getRange(pos,PASSWORD_COL_,1,3).setNumberFormat('@').setValues([[email,salt,tag]]);
 sheet.getRange(pos,PASSWORD_COL_+3,1,2).setValues([[0,0]]);
 // The legacy code is no longer an authentication method after migration.
 sheet.getRange(pos,ACCESS_COL_,1,4).clearContent();
}
function startPasswordSession_(sheet,pos,r){
 const token=token_().toLowerCase(),hash=hash_(token);
 sheet.getRange(pos,5).setNumberFormat('@').setValue(hash);r[4]=hash;
 updateActivity_(sheet,pos);SpreadsheetApp.flush();return passwordResponse_(sheet,pos,r,token);
}
function registerPassword_(sheet,events,req,course){
 checkPasswords_(sheet);if(req.consent!==true)throw Error('Consent is required for administrative registration.');
 const name=cleanName_(req.name),id=numericId_(req.nationalId),email=email_(req.email),key=passwordKey_(req.passwordKey);
 const old=findNumeric_(sheet,id);
 if(old)throw Error('Could not create a new enrollment. If you already registered, sign in or contact the course administrator.');
 const enrollment=enrollmentId_(),now=new Date(),token=token_().toLowerCase(),salt=token_().toLowerCase();
 const record=[enrollment,now,name,id,hash_(token),now,JSON.stringify(progress_({})),0,0,0,0,0,0,'','',0,'','IN PROGRESS','','','','',email,salt,passwordTag_(salt,key),0,0];
 const pos=sheet.getLastRow()+1;if(pos>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),100);
 sheet.getRange(pos,4,1,2).setNumberFormat('@');sheet.getRange(pos,PASSWORD_COL_,1,3).setNumberFormat('@');
 sheet.getRange(pos,1,1,record.length).setValues([record]);
 log_(events,enrollment,'REGISTER','','','Consent recorded; password account; course version '+course.version);
 SpreadsheetApp.flush();return passwordResponse_(sheet,pos,record,token);
}
function loginPassword_(sheet,req){
 checkPasswords_(sheet);
 const generic='Your identity number or password was not recognized. Check both and try again.';
 const id=numericId_(req.nationalId),key=passwordKey_(req.passwordKey),pos=findNumeric_(sheet,id);
 if(!pos)throw Error(generic);
 const m=passwordMeta_(sheet,pos),now=Date.now();
 if(!m[2])throw Error(generic);
 let failed=Number(m[3])||0,until=Number(m[4])||0;
 if(until>now)throw Error('Your access is temporarily locked. Try again after 15 minutes.');
 if(until&&until<=now)failed=0;
 if(!equalTag_(passwordTag_(String(m[1]),key),m[2])){
  failed++;sheet.getRange(pos,PASSWORD_COL_+3,1,2).setValues([[failed,failed>=5?now+ACCESS_LOCK_MS_:0]]);SpreadsheetApp.flush();
  throw Error(failed>=5?'Your access is temporarily locked. Try again after 15 minutes.':generic);
 }
 sheet.getRange(pos,PASSWORD_COL_+3,1,2).setValues([[0,0]]);
 return startPasswordSession_(sheet,pos,row_(sheet,pos));
}
function migratePassword_(sheet,events,pos,r,req){
 checkPasswords_(sheet);if(hasPassword_(sheet,pos))throw Error('Your password account is already active. Sign in with your password.');
 const id=numericId_(req.nationalId);
 if(id!==String(r[3]).replace(/^[VE]/,'')||findNumeric_(sheet,id)!==pos)throw Error('Your registered identity number does not match. Contact the administrator.');
 const email=email_(req.email),key=passwordKey_(req.passwordKey);
 writePassword_(sheet,pos,email,key);
 const result=startPasswordSession_(sheet,pos,r);
 log_(events,String(r[0]),'PASSWORD_ACCOUNT_ENABLED','','','Existing enrollment migrated; progress preserved');return result;
}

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
    return {ok:true,data:{service:'learning-styles',apiVersion:2,version:RELEASE_GRADING_.version,ready:true,passwordChange:true,shortCodes:accessReady_(sheets_().enroll),passwordAccounts:passwordReady_(sheets_().enroll),syncProtocol:1}};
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
    if(!['register','registerShort','registerPassword','loginPassword','migratePassword','resume','shortLogin','changePassword','progress','diagnostic','quiz','quizStatus','certificate','download','verify'].includes(req.action))return json_({ok:false,message:'This course action is not supported.'});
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
function uiState_(raw){
  if(!raw||typeof raw!=='object'||!Number.isSafeInteger(raw.rev)||raw.rev<1)return null;
  const o={rev:raw.rev,position:null,drafts:{},checks:{},preferences:null,learning:{}};
  const pos=raw.position||{},pages=['home','diagnostic','preferences',...MODS_,'final','certificate','references'];
  if(pages.includes(pos.page))o.position={page:pos.page,tab:['cards','learn','video','study','quiz'].includes(pos.tab)?pos.tab:'cards',cardIndex:bounded_(pos.cardIndex,0,7),flipped:pos.flipped===true};
  const perm=(a,n)=>Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(x=>Number.isInteger(x)&&x>=0&&x<n);
  const course=content_();
  for(const id of ['diagnostic',...MODS_,'final']){
    const q=raw.drafts?.[id],bank=id==='diagnostic'?course.diagnostic:id==='final'?course.final:course.modules.find(m=>m.id===id)?.quiz;
    if(!q||!bank||q.id!==id||!perm(q.order,bank.length)||!Array.isArray(q.options)||q.options.length!==bank.length||!q.options.every((a,i)=>perm(a,bank[i].opts.length))||!/^[a-zA-Z0-9-]{10,80}$/.test(q.attemptId||''))continue;
    const answers={};for(let i=0;i<bank.length;i++)if(Number.isInteger(q.answers?.[i])&&q.answers[i]>=0&&q.answers[i]<bank[i].opts.length)answers[i]=q.answers[i];
    o.drafts[id]={id,order:q.order,options:q.options,pos:bounded_(q.pos,0,bank.length-1),answers,attemptId:q.attemptId,submitted:q.submitted===true};
  }
  for(const k of ['warmup-0','warmup-1','warmup-2',...MODS_.map(id=>'video-'+id)])if(Number.isInteger(raw.checks?.[k])&&raw.checks[k]>=0&&raw.checks[k]<4)o.checks[k]=raw.checks[k];
  const pref=raw.preferences;if(pref&&Array.isArray(pref.answers)){o.preferences={answers:Array.from({length:Math.min(12,pref.answers.length)},(_,i)=>Number.isInteger(pref.answers[i])&&pref.answers[i]>=0&&pref.answers[i]<3?pref.answers[i]:null),index:bounded_(pref.index,0,11),done:pref.done===true}}
  for(const id of MODS_){const l=raw.learning?.[id];if(!l)continue;if(l.finished===true){o.learning[id]={finished:true};continue}if(!Number.isInteger(l.i)||l.i<0||l.i>7||!Number.isInteger(l.stage)||l.stage<0||l.stage>2||!Array.isArray(l.options)||l.options.length!==4||new Set(l.options).size!==4||!l.options.every(i=>Number.isInteger(i)&&i>=0&&i<8)||!l.options.includes(l.i))continue;
    o.learning[id]={i:l.i,stage:l.stage,options:l.options,review:l.review===true,feedback:l.feedback?{correct:l.feedback.correct===true,choice:typeof l.feedback.choice==='number'?bounded_(l.feedback.choice,0,7):String(l.feedback.choice||'').slice(0,120)}:null};
  }
  return o;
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
  const ui=uiState_(data.ui);if(ui)out.ui=ui;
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
  if(a.ui||b.ui)merged.ui=!a.ui?b.ui:!b.ui?a.ui:b.ui.rev>=a.ui.rev?b.ui:a.ui;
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
      if(action==='registerPassword')return {ok:true,data:registerPassword_(sheet,events,req,course)};if(action==='loginPassword')return {ok:true,data:loginPassword_(sheet,req)};if(action==='shortLogin')return {ok:true,data:shortLogin_(sheet,events,req)};
      if(action==='register'||action==='registerShort'){
        if(passwordReady_(sheet))throw Error('The course now uses password accounts. Reload the page to create an account.');const short=action==='registerShort';if(short)checkCodeSetup_(sheet);
        if(req.consent!==true)throw Error('Consent is required for administrative registration.');
        const name=cleanName_(req.name),nationalId=cleanId_(req.nationalId);
        const token=String(req.registrationToken||'');
        if(!/^[a-f0-9]{64}$/.test(token))throw Error('Invalid course registration request. Reload and try again.');
        const existingToken=find_(sheet,5,hash_(token));
        if(existingToken){
          const existing=row_(sheet,existingToken);
          if(String(existing[2])!==name||String(existing[3])!==nationalId)throw Error('Could not create a new enrollment. Sign in or contact the course administrator.');
          return {ok:true,data:short?accessResponse_(sheet,existingToken,existing,token):response_(existing,token)};
        }
        if(find_(sheet,4,nationalId))throw Error('Could not create a new enrollment. If you already registered, sign in or contact the course administrator.');
        const id=enrollmentId_(),now=new Date(),record=[id,now,name,nationalId,hash_(token),now,JSON.stringify(progress_({})),0,0,0,0,0,0,'','',0,'','IN PROGRESS'];
        const pos=sheet.getLastRow()+1;if(pos>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),100);
        const assigned=short?nextCode_(sheet,id,0):null;
        if(assigned)record.push(assigned.tag,assigned.counter,0,0);
        sheet.getRange(pos,4,1,2).setNumberFormat('@');
        sheet.getRange(pos,1,1,record.length).setValues([record]);
        log_(events,id,'REGISTER','','','Consent recorded; course version '+course.version);
        SpreadsheetApp.flush();return {ok:true,data:{...response_(record,token),...(assigned?{accessCode:assigned.code}:{})}};
      }
      const token=action==='resume'?req.resumeToken:req.token,a=auth_(sheet,token),pos=a.pos,r=a.row,id=String(r[0]);
      if(action==='resume'){updateActivity_(sheet,pos);return {ok:true,data:accessResponse_(sheet,pos,r,token)}}
      if(action==='migratePassword')return {ok:true,data:migratePassword_(sheet,events,pos,r,req)};
      if(action==='changePassword'){
        if(hasPassword_(sheet,pos))throw Error('Your password account is active. Contact the administrator for password recovery.');const nationalId=cleanId_(req.nationalId),next=String(req.newToken||'');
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
        SpreadsheetApp.flush();return {ok:true,data:{saved:true,uiRev:p.ui?.rev||0}};
      }
      if(action==='quizStatus'){
        const assessment=String(req.id||''),attemptId=String(req.attemptId||''),bank=assessment==='final'?course.final:course.modules.find(m=>m.id===assessment)?.quiz;
        if(!bank||!/^[a-zA-Z0-9-]{10,80}$/.test(attemptId))throw Error('Invalid attempt identifier.');
        const existing=find_(events,6,'attempt:'+attemptId);if(!existing)return {ok:true,data:{found:false}};
        const ev=events.getRange(existing,1,1,EVENT_HEADERS_.length).getValues()[0];
        if(ev[1]!==id||ev[3]!==assessment||ev[2]!=='QUIZ')throw Error('This attempt identifier is invalid.');
        const score=Number(ev[4]),p=progress_(r[6]);return {ok:true,data:{found:true,score,correct:Math.round(score*bank.length/100),scores:scores_(r),final:Number(r[11])||0,firstPost:p.firstPost||null,diagnostic:p.firstPost?p.diagnostic:null}};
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
  const configured=sheets_();setupAccess_(configured.enroll);setupPasswords_(configured.enroll);
  const result={...checkConfiguration_(),shortCodes:accessReady_(configured.enroll),passwordAccounts:passwordReady_(configured.enroll)};
  console.log(JSON.stringify(result));
  return result;
}

/** Backwards-compatible editor setup name. */
function setupCourse_(){return setupCourse()}
