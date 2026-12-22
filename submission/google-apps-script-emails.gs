/**
 * Google Apps Script: лист с gid=547197439 в таблице NovaSkill.
 * Развернуть: Расширения → Apps Script → вставить код → Deploy → New deployment →
 * Type: Web app, Execute as: Me, Who has access: Anyone → скопировать URL в bot/.env
 *   GOOGLE_SHEETS_WEBHOOK_URL=<URL>
 *
 * Важно: после изменений — только «New deployment», иначе бот бьёт в старую версию без дедупа.
 */
const EMAIL_SHEET_GID = 547197439;
const COL_EMAIL = 2;
const COL_USER_ID = 3;
const COL_MSG_ID = 8;
const LOCK_WAIT_MS = 30000;
const CACHE_TTL_SEC = 600;
/** Совпадает с TELEGRAM_PROXY_SECRET в bot/.env и config.php на wallrush */
const TELEGRAM_PROXY_SECRET = "CHANGE_ME";

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.novaskill_telegram === true) {
    return telegramProxy_(body);
  }

  const lock = LockService.getScriptLock();
  var acquired = false;
  try {
    acquired = lock.tryLock(LOCK_WAIT_MS);
    if (!acquired) {
      throw new Error("Server busy; retry");
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetById(EMAIL_SHEET_GID);
    if (!sh) {
      throw new Error("Sheet gid=" + EMAIL_SHEET_GID + " not found");
    }

    const email = normalizeEmail(body.email);
    if (!email) {
      throw new Error("Missing email");
    }

    const leadKey = buildLeadKey(body);
    if (leadKey && cacheHasLead(leadKey)) {
      return jsonOk({ duplicate: true, already_saved: emailAlreadySaved(sh, email) });
    }

    if (emailAlreadySaved(sh, email)) {
      if (leadKey) {
        markLeadCached(leadKey);
      }
      return jsonOk({ already_saved: true });
    }

    if (isDuplicateLead(sh, body, email)) {
      if (leadKey) {
        markLeadCached(leadKey);
      }
      return jsonOk({ duplicate: true });
    }

    const ts = body.recorded_at ? new Date(body.recorded_at) : new Date();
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

    if (leadKey) {
      markLeadCached(leadKey);
    }

    return jsonOk({ saved: true });
  } catch (err) {
    return jsonErr(err);
  } finally {
    if (acquired) {
      lock.releaseLock();
    }
  }
}

function buildLeadKey(body) {
  if (body.lead_key) {
    return String(body.lead_key);
  }
  const uid = String(body.user_id || "");
  const mid = String(body.telegram_message_id || "");
  if (uid && mid) {
    return uid + ":" + mid;
  }
  return "";
}

function cacheHasLead(leadKey) {
  return CacheService.getScriptCache().get("lead:" + leadKey) === "1";
}

function markLeadCached(leadKey) {
  CacheService.getScriptCache().put("lead:" + leadKey, "1", CACHE_TTL_SEC);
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
  if (lastRow < 2) {
    return false;
  }
  const values = sh.getRange(2, COL_EMAIL, lastRow, COL_EMAIL).getValues();
  for (let i = 0; i < values.length; i++) {
    if (normalizeEmail(values[i][0]) === target) {
      return true;
    }
  }
  return false;
}

/**
 * Дедуп: тот же user + message id, или тот же user + email в последних строках
 * (если колонка telegram_message_id пустая у старых версий).
 */
function isDuplicateLead(sh, body, email) {
  const uid = String(body.user_id || "");
  const mid = String(body.telegram_message_id || "");
  const targetEmail = normalizeEmail(email);
  const lastRow = sh.getLastRow();
  if (lastRow < 2 || !uid) {
    return false;
  }

  const width = Math.max(COL_MSG_ID, sh.getLastColumn());
  const fromRow = Math.max(2, lastRow - 199);
  const values = sh.getRange(fromRow, 1, lastRow, width).getValues();

  for (let i = values.length - 1; i >= 0; i--) {
    const row = values[i];
    const rowEmail = normalizeEmail(row[COL_EMAIL - 1]);
    const rowUid = String(row[COL_USER_ID - 1] || "");

    if (rowUid !== uid) {
      continue;
    }

    if (mid) {
      const rowMid = String(row[COL_MSG_ID - 1] || "");
      if (rowMid && rowMid === mid) {
        return true;
      }
    }

    if (rowEmail === targetEmail) {
      return true;
    }
  }
  return false;
}

/** Прокси к api.telegram.org (InfinityFree блокирует прямой доступ). */
function telegramProxy_(body) {
  if (String(body.proxy_secret || "") !== TELEGRAM_PROXY_SECRET) {
    return jsonErr(new Error("Forbidden"));
  }
  const token = String(body.bot_token || "");
  const method = String(body.method || "");
  if (!token || !method) {
    return jsonErr(new Error("Missing bot_token or method"));
  }
  const resp = UrlFetchApp.fetch(
    "https://api.telegram.org/bot" + token + "/" + method,
    {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(body.payload || {}),
      muteHttpExceptions: true,
    }
  );
  return ContentService.createTextOutput(resp.getContentText()).setMimeType(
    ContentService.MimeType.JSON
  );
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