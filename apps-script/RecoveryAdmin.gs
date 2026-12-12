/**
 * Optional spreadsheet-bound administrator utility.
 * Add this file as RecoveryAdmin.gs to the existing Apps Script project.
 * Reload the spreadsheet to see the Course recovery menu.
 * Run only after verifying the participant's identity through an approved process.
 * No public API action and no new web app deployment are required.
 */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Course recovery')
    .addItem('Issue temporary access code', 'resetSelectedRecoveryCode')
    .addToUi();
}
function resetSelectedRecoveryCode() {
  const ui = SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss && ss.getActiveSheet(), selection = sh && sh.getActiveRange();
  if (!sh || sh.getName() !== 'Enrollments' || !selection || selection.getNumRows() !== 1 || selection.getRow() < 2) {
    ui.alert('Select one participant row in Enrollments first.'); return;
  }
  const pos = selection.getRow(), original = row_(sh, pos);
  if (!original[0] || !original[4]) { ui.alert('This row is not an active enrollment.'); return; }
  const answer = ui.alert('Replace private recovery code',
    'Participant: ' + original[2] + '\n\nConfirm that you verified this person’s identity through an approved administrative process. The old code will stop working. Progress, grades and certification will be retained.',
    ui.ButtonSet.OK_CANCEL);
  if (answer !== ui.Button.OK) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) { ui.alert('The course is busy. Please retry.'); return; }
  let code, warning = '';
  try {
    const sheets = sheets_(), enroll = sheets.enroll;
    if (enroll.getSheetId() !== sh.getSheetId() || enroll.getParent().getId() !== ss.getId()) throw Error('The active sheet is not the configured enrollment sheet.');
    const current = row_(enroll, pos);
    if (current[0] !== original[0] || current[4] !== original[4]) throw Error('This record changed. Select the participant again.');
    const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    // Google Apps Script UUIDs provide random input. Hash two UUIDs before mapping
    // 16 independent five-bit values into an unambiguous 32-character alphabet.
    const randomHex = hash_(Utilities.getUuid() + Utilities.getUuid());
    code = Array.from({length:16}, (_,i) => alphabet[parseInt(randomHex.slice(i*2,i*2+2),16)&31]).join('');
    const token = hash_('learning-styles/recovery/v1:' + code);
    enroll.getRange(pos,5).setNumberFormat('@').setValue(hash_(token));
    SpreadsheetApp.flush();
    try { log_(sheets.events, current[0], 'RECOVERY_REISSUED', '', '', 'Administrator verified identity and replaced the recovery code.'); }
    catch (e) { warning = '\n\nThe code was replaced but the audit event could not be saved. Check Course Events.'; }
  } finally { lock.releaseLock(); }
  ui.alert('New private recovery code', code.match(/.{4}/g).join('-') +
    '\n\nShare this code privately with the verified participant. They should sign out of any old session, choose Use a previous or temporary access code, and set a new password. The previous credential is invalid. No grades or progress were changed.' + warning,
    ui.ButtonSet.OK);
}
