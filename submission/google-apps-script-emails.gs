/**
 * Google Apps Script: лист с gid=547197439 в таблице NovaSkill.
 * Развернуть: Расширения → Apps Script → вставить код → Deploy → New deployment →
 * Type: Web app, Execute as: Me, Who has access: Anyone → скопировать URL в bot/.env
 *   GOOGLE_SHEETS_WEBHOOK_URL=<URL>
 */
const EMAIL_SHEET_GID = 547197439;
const COL_EMAIL = 2;

function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetById(EMAIL_SHEET_GID);
    if (!sh) {
      throw new Error("Sheet gid=" + EMAIL_SHEET_GID + " not found");
    }
    const body = JSON.parse(e.postData.contents);
    const email = normalizeEmail(body.email);
    if (!email) {
      throw new Error("Missing email");
    }
    if (emailAlreadySaved(sh, email)) {
      return jsonOk({ already_saved: true });
    }
    if (isDuplicateLead(sh, body)) {
      return jsonOk({ duplicate: true });
    }
    const ts = body.recorded_at
      ? new Date(body.recorded_at)
      : new Date();
    sh.appendRow([
      Utilities.formatDate(ts, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss"),
      email,
      body.user_id || "",
      body.username || "",
      body.name || "",
      body.message || "",
      body.source || "iloyoubotBot",
      body.telegram_message_id || "",
    ]);
    return jsonOk({ saved: true });
  } catch (err) {
    return jsonErr(err);
  }
}

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

/** Та же почта уже есть в колонке Email. */
function emailAlreadySaved(sh, email) {
  const target = normalizeEmail(email);
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return false;
  const values = sh.getRange(2, COL_EMAIL, lastRow, COL_EMAIL).getValues();
  for (let i = 0; i < values.length; i++) {
    if (normalizeEmail(values[i][0]) === target) {
      return true;
    }
  }
  return false;
}

/** Дедуп: тот же Telegram user + message id (два процесса бота). */
function isDuplicateLead(sh, body) {
  const uid = String(body.user_id || "");
  const mid = String(body.telegram_message_id || "");
  if (!uid || !mid) return false;
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return false;
  const fromRow = Math.max(2, lastRow - 99);
  const colMsgId = 8;
  const colUserId = 3;
  const values = sh.getRange(fromRow, 1, lastRow, colMsgId).getValues();
  for (let i = values.length - 1; i >= 0; i--) {
    const row = values[i];
    if (String(row[colUserId - 1]) === uid && String(row[colMsgId - 1]) === mid) {
      return true;
    }
  }
  return false;
}

function jsonOk(extra) {
  const payload = Object.assign({ ok: true }, extra || {});
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function jsonErr(err) {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: false, error: String(err) })
  ).setMimeType(ContentService.MimeType.JSON);
}