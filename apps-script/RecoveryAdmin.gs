/**
 * Optional spreadsheet-bound recovery menu. Use only after verifying identity.
 * Replace the previous RecoveryAdmin.gs with this file, save and reload the sheet.
 * If another script defines onOpen, merge the menu into that function.
 */
function onOpen(){
  SpreadsheetApp.getUi().createMenu('Course recovery')
    .addItem('Replace participant access code','resetSelectedRecoveryCode')
    .addItem('Recover existing Dwight Schrute QA account','recoverDwightQaAccount')
    .addToUi();
}
function resetSelectedRecoveryCode(){
  const ui=SpreadsheetApp.getUi(),ss=SpreadsheetApp.getActiveSpreadsheet(),sh=ss&&ss.getActiveSheet(),selection=sh&&sh.getActiveRange();
  if(!sh||sh.getName()!=='Enrollments'||!selection||selection.getNumRows()!==1||selection.getRow()<2){ui.alert('Select one participant row in Enrollments first.');return}
  const pos=selection.getRow(),original=row_(sh,pos);
  if(!original[0]||!original[4]){ui.alert('This row is not an active enrollment.');return}
  if(ui.alert('Replace access code','Participant: '+original[2]+'\n\nConfirm that you verified the participant’s identity. The old code and sessions will stop working. Course progress and certificates are retained.',ui.ButtonSet.OK_CANCEL)!==ui.Button.OK)return;
  const lock=LockService.getScriptLock();if(!lock.tryLock(15000)){ui.alert('The course is busy. Please retry.');return}
  let code,warning='';
  try{
    const sheets=sheets_(),enroll=sheets.enroll;
    if(enroll.getSheetId()!==sh.getSheetId()||enroll.getParent().getId()!==ss.getId())throw Error('The active sheet is not the configured enrollment sheet.');
    const current=row_(enroll,pos);
    if(current[0]!==original[0]||current[4]!==original[4])throw Error('This record changed. Select the participant again.');
    code=replaceShortCode_(enroll,pos,current);
    try{log_(sheets.events,current[0],'ACCESS_CODE_REISSUED','','','Administrator verified identity and replaced the access code.')}catch(e){warning='\n\nThe audit event could not be saved.'}
  }finally{lock.releaseLock()}
  ui.alert('New private access code',code+'\n\nShare this privately with the verified participant. They sign in with their registered identity number and this code. Failed-attempt locks are cleared. The old code is invalid.'+warning,ui.ButtonSet.OK);
}

/** QA-only recovery. No public API route; run by the spreadsheet owner. */
function recoverDwightQaAccount(){
  const ui=SpreadsheetApp.getUi(),ss=SpreadsheetApp.getActiveSpreadsheet(),sh=ss&&ss.getActiveSheet(),range=sh&&sh.getActiveRange();
  if(!sh||sh.getName()!=='Enrollments'||!range||range.getNumRows()!==1||range.getRow()<2){ui.alert('Select the existing Dwight Schrute QA row in Enrollments.');return;}
  const pos=range.getRow(),original=row_(sh,pos);
  // Verify this exact fictional enrollment; never reset a real participant.
  if(String(original[0])!=='LS-EDAF4A24-B54D-47A8-92C9-D3C6A8D549E9'||String(original[2])!=='Dwight Schrute'){ui.alert('This is not the designated fictitious QA enrollment. No changes made.');return;}
  if(ui.alert('Recover fictional QA account','Only credentials will be replaced. All study progress, quiz results and certificate data will remain unchanged.',ui.ButtonSet.OK_CANCEL)!==ui.Button.OK)return;
  const lock=LockService.getScriptLock();if(!lock.tryLock(15000)){ui.alert('The course is busy. Retry.');return;}
  let code;
  try{
    const s=sheets_(),enroll=s.enroll,current=row_(enroll,pos);
    if(enroll.getSheetId()!==sh.getSheetId()||enroll.getParent().getId()!==ss.getId()||current[0]!==original[0]||current[4]!==original[4])throw Error('The record changed. Select it again.');
    checkPasswords_(enroll);
    const oldPassword=enroll.getRange(pos,24,1,4).getValues(),oldAccess=enroll.getRange(pos,19,1,4).getValues();
    try{
      enroll.getRange(pos,24,1,4).setValues([['','',0,0]]);
      code=replaceShortCode_(enroll,pos,current);
    }catch(e){
      enroll.getRange(pos,24,1,4).setValues(oldPassword);
      enroll.getRange(pos,19,1,4).setValues(oldAccess);
      enroll.getRange(pos,5).setValue(current[4]);SpreadsheetApp.flush();throw e;
    }
    try{log_(s.events,current[0],'QA_ACCESS_RECOVERED','','','Credential replaced for designated fictional QA enrollment; progress preserved.')}catch(e){console.error('QA reset audit write failed.')}
  }finally{lock.releaseLock()}
  ui.alert('Temporary QA access code',code+'\n\nUse Existing access code on the course, then set a new password for the same account. Do not create a new account.',ui.ButtonSet.OK);
}
