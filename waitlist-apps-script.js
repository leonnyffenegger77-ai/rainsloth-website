// Google Apps Script: paste into Extensions > Apps Script of the waitlist sheet.
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var email = String(data.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return out('bad');
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var last = sheet.getLastRow();
    if (last > 1) {
      var existing = sheet.getRange(2, 2, last - 1, 1).getValues();
      for (var i = 0; i < existing.length; i++) if (existing[i][0] === email) { lock.releaseLock(); return out('ok'); }
    }
    sheet.appendRow([new Date(), email, String(data.page || '').slice(0, 80)]);
    lock.releaseLock();
    return out('ok');
  } catch (err) { return out('error'); }
}
function out(s) { return ContentService.createTextOutput(s); }
