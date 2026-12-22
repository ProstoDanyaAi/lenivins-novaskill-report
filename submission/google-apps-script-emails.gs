/**
 * Google Apps Script: лист с gid=547197439 в таблице NovaSkill.
 * Развернуть: Расширения → Apps Script → вставить код → Deploy → New deployment →
 * Type: Web app, Execute as: Me, Who has access: Anyone → скопировать URL в bot/.env
 *   GOOGLE_SHEETS_WEBHOOK_URL=<URL>
 */
const EMAIL_SHEET_GID = 547197439;

function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetById(EMAIL_SHEET_GID);
    if (!sh) {
      throw new Error("Sheet gid=" + EMAIL_SHEET_GID + " not found");
    }
    const body = JSON.parse(e.postData.contents);
    const ts = body.recorded_at
      ? new Date(body.recorded_at)
      : new Date();
    sh.appendRow([
      Utilities.formatDate(ts, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss"),
      body.email || "",
      body.user_id || "",
      body.username || "",
      body.name || "",
      body.message || "",
      body.source || "iloyoubotBot",
    ]);
    return jsonOk();
  } catch (err) {
    return jsonErr(err);
  }
}

function jsonOk() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
    ContentService.MimeType.JSON
  );
}

function jsonErr(err) {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: false, error: String(err) })
  ).setMimeType(ContentService.MimeType.JSON);
}