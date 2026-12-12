/**
 * Optional spreadsheet-bound recovery menu. Use only after verifying identity.
 * Replace the previous RecoveryAdmin.gs with this file, save and reload the sheet.
 * If another script defines onOpen, merge the menu into that function.
 */
function onOpen(){
  SpreadsheetApp.getUi().createMenu('Course recovery')
    .addItem('Replace participant access code','resetSelectedRecoveryCode')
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
