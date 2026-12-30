// Google Apps Script: paste into Extensions > Apps Script of the waitlist sheet.
// The web app is open to everyone, so nothing that arrives here is trusted.
var MAX_ROWS = 20000;     // the sheet cannot be flooded without end
var MAX_PER_MINUTE = 30;  // for all visitors together (Apps Script does not tell us who is asking)
var PAGES = ['rainsloth.netlify.app', 'leonnyffenegger77-ai.github.io'];
// Starts with a letter or digit: a cell that starts with = + - or @ would run as a formula in the sheet.
var EMAIL = /^[a-z0-9][a-z0-9._%+'-]{0,63}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

function doPost(e) {
  var lock = null;
  try {
    var body = e && e.postData && e.postData.contents;
    if (!body || body.length > 1000) return out('bad');
    var data = JSON.parse(body);
    if (!data || typeof data.email !== 'string') return out('bad');
    if (data.website) return out('ok'); // hidden field: only bots fill it in
    var email = data.email.trim().toLowerCase();
    if (email.length > 254 || !EMAIL.test(email)) return out('bad');
    var page = PAGES.indexOf(data.page) >= 0 ? data.page : 'other';

    var l = LockService.getScriptLock();
    if (!l.tryLock(10000)) return out('busy');
    lock = l;

    var cache = CacheService.getScriptCache();
    var key = 'n' + Math.floor(Date.now() / 60000);
    var count = Number(cache.get(key) || 0);
    if (count >= MAX_PER_MINUTE) return out('busy');
    cache.put(key, String(count + 1), 120);

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var last = sheet.getLastRow();
    if (last > MAX_ROWS) return out('full');
    if (last > 1) {
      var existing = sheet.getRange(2, 2, last - 1, 1).getValues();
      for (var i = 0; i < existing.length; i++) if (existing[i][0] === email) return out('ok');
    }
    sheet.appendRow([new Date(), email, page]);
    SpreadsheetApp.flush(); // written before the next visitor's duplicate check
    return out('ok');
  } catch (err) {
    return out('error');
  } finally {
    if (lock) lock.releaseLock();
  }
}
function out(s) { return ContentService.createTextOutput(s); }
