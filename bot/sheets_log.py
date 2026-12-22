"""Append bot lead emails to Google Sheets."""

from __future__ import annotations

import json
import os
import urllib.request
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

_SHEET_TITLE_CACHE: str | None = None


@dataclass(frozen=True)
class AppendResult:
    saved: bool = False
    already_saved: bool = False


def _webhook_url() -> str | None:
    return os.environ.get("GOOGLE_SHEETS_WEBHOOK_URL", "").strip() or None


def _service_account_path() -> str | None:
    path = os.environ.get("GOOGLE_SERVICE_ACCOUNT_FILE", "").strip()
    return path if path and os.path.isfile(path) else None


def sheets_configured() -> bool:
    return bool(_webhook_url() or _service_account_path())


def _normalize_email(email: str) -> str:
    return email.strip().lower()


def _parse_webhook_response(body: str) -> AppendResult:
    try:
        parsed = json.loads(body)
    except json.JSONDecodeError:
        return AppendResult(saved=True)
    if not isinstance(parsed, dict):
        return AppendResult(saved=True)
    if parsed.get("ok") is False:
        raise RuntimeError(parsed.get("error", body))
    if parsed.get("already_saved"):
        return AppendResult(already_saved=True)
    if parsed.get("duplicate"):
        return AppendResult(already_saved=True)
    if parsed.get("saved"):
        return AppendResult(saved=True)
    return AppendResult(saved=True)


def _append_via_webhook(
    email: str,
    *,
    user_id: int | None,
    username: str | None,
    full_name: str | None,
    message: str,
    message_id: int | None = None,
) -> AppendResult:
    url = _webhook_url()
    if not url:
        raise RuntimeError("GOOGLE_SHEETS_WEBHOOK_URL not set")
    norm = _normalize_email(email)
    lead_key = (
        f"{user_id}:{message_id}"
        if user_id is not None and message_id is not None
        else None
    )
    payload = {
        "email": norm,
        "user_id": user_id,
        "username": username,
        "name": full_name,
        "message": message[:500],
        "source": "iloyoubotBot",
        "recorded_at": datetime.now(timezone.utc).isoformat(),
        "telegram_message_id": message_id,
        "lead_key": lead_key,
    }
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        body = resp.read().decode("utf-8")
        if resp.status >= 400:
            raise RuntimeError(f"Webhook HTTP {resp.status}: {body}")
        return _parse_webhook_response(body)


def _sheet_title_by_gid(service: Any, spreadsheet_id: str, gid: int) -> str:
    global _SHEET_TITLE_CACHE
    if _SHEET_TITLE_CACHE:
        return _SHEET_TITLE_CACHE
    meta = service.spreadsheets().get(spreadsheetId=spreadsheet_id).execute()
    for sheet in meta.get("sheets", []):
        props = sheet.get("properties", {})
        if props.get("sheetId") == gid:
            _SHEET_TITLE_CACHE = props["title"]
            return _SHEET_TITLE_CACHE
    raise RuntimeError(f"Sheet gid={gid} not found in spreadsheet")


def _email_exists_service_account(email: str) -> bool:
    from google.oauth2 import service_account
    from googleapiclient.discovery import build

    path = _service_account_path()
    if not path:
        return False

    spreadsheet_id = os.environ.get(
        "GOOGLE_SHEET_ID",
        "1pPMyMnzsp8gEB3ZCvucgCr4PUE2UQ9dApWPoqdilIy0",
    )
    gid = int(os.environ.get("GOOGLE_SHEET_GID", "547197439"))
    creds = service_account.Credentials.from_service_account_file(
        path,
        scopes=["https://www.googleapis.com/auth/spreadsheets.readonly"],
    )
    service = build("sheets", "v4", credentials=creds, cache_discovery=False)
    title = _sheet_title_by_gid(service, spreadsheet_id, gid)
    result = (
        service.spreadsheets()
        .values()
        .get(spreadsheetId=spreadsheet_id, range=f"'{title}'!B:B")
        .execute()
    )
    target = _normalize_email(email)
    for row in result.get("values", []):
        if row and _normalize_email(str(row[0])) == target:
            return True
    return False


def _append_via_service_account(
    email: str,
    *,
    user_id: int | None,
    username: str | None,
    full_name: str | None,
    message: str,
) -> AppendResult:
    from google.oauth2 import service_account
    from googleapiclient.discovery import build

    path = _service_account_path()
    if not path:
        raise RuntimeError("GOOGLE_SERVICE_ACCOUNT_FILE not set")

    norm = _normalize_email(email)
    if _email_exists_service_account(norm):
        return AppendResult(already_saved=True)

    spreadsheet_id = os.environ.get(
        "GOOGLE_SHEET_ID",
        "1pPMyMnzsp8gEB3ZCvucgCr4PUE2UQ9dApWPoqdilIy0",
    )
    gid = int(os.environ.get("GOOGLE_SHEET_GID", "547197439"))

    creds = service_account.Credentials.from_service_account_file(
        path,
        scopes=["https://www.googleapis.com/auth/spreadsheets"],
    )
    service = build("sheets", "v4", credentials=creds, cache_discovery=False)
    title = _sheet_title_by_gid(service, spreadsheet_id, gid)
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    row = [
        now,
        norm,
        user_id or "",
        username or "",
        full_name or "",
        message[:500],
        "iloyoubotBot",
    ]
    service.spreadsheets().values().append(
        spreadsheetId=spreadsheet_id,
        range=f"'{title}'!A:G",
        valueInputOption="USER_ENTERED",
        insertDataOption="INSERT_ROWS",
        body={"values": [row]},
    ).execute()
    return AppendResult(saved=True)


def append_email_lead(
    email: str,
    *,
    user_id: int | None = None,
    username: str | None = None,
    full_name: str | None = None,
    message: str = "",
    message_id: int | None = None,
) -> AppendResult:
    """Write one row to the emails sheet, or skip if email already exists."""
    if _webhook_url():
        return _append_via_webhook(
            email,
            user_id=user_id,
            username=username,
            full_name=full_name,
            message=message,
            message_id=message_id,
        )
    if _service_account_path():
        return _append_via_service_account(
            email,
            user_id=user_id,
            username=username,
            full_name=full_name,
            message=message,
        )
    raise RuntimeError(
        "Настройте GOOGLE_SHEETS_WEBHOOK_URL или GOOGLE_SERVICE_ACCOUNT_FILE в bot/.env"
    )