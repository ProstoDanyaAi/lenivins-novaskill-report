#!/usr/bin/env python3
"""Fill submission Google Sheet via Chrome profile (logged-in session)."""
from __future__ import annotations

import csv
from pathlib import Path

from playwright.sync_api import sync_playwright

SHEET_URL = (
    "https://docs.google.com/spreadsheets/d/"
    "1pPMyMnzsp8gEB3ZCvucgCr4PUE2UQ9dApWPoqdilIy0/edit?gid=0"
)
ROOT = Path(__file__).resolve().parent
TSV = (ROOT / "sheet-paste.tsv").read_text(encoding="utf-8")
CSV_ROWS = list(csv.reader((ROOT / "sheet-lenivins.csv").open(encoding="utf-8")))
CHROME_PROFILE = Path.home() / ".config" / "google-chrome"


def main() -> None:
    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            user_data_dir=str(CHROME_PROFILE),
            channel="chrome",
            headless=False,
            viewport={"width": 1500, "height": 950},
            args=["--profile-directory=Default"],
        )
        page = context.new_page()
        context.grant_permissions(["clipboard-read", "clipboard-write"])
        page.goto(SHEET_URL, wait_until="domcontentloaded", timeout=120_000)
        page.wait_for_timeout(4_000)
        for _ in range(3):
            page.keyboard.press("Escape")
            page.wait_for_timeout(300)

        # Paste TSV starting at A1
        page.evaluate("(text) => navigator.clipboard.writeText(text)", TSV)
        name_box = page.locator("#t-name-box")
        name_box.click()
        name_box.fill("A1")
        page.keyboard.press("Enter")
        page.wait_for_timeout(400)
        page.locator("#t-formula-bar-input").click()
        page.keyboard.press("Control+a")
        page.keyboard.press("Delete")
        page.wait_for_timeout(200)
        page.locator("#waffle-grid-container").click(position={"x": 80, "y": 80})
        page.keyboard.press("Control+v")
        page.wait_for_timeout(2_000)

        # Fallback: row-by-row via formula bar if paste empty
        first_cell = page.locator("#waffle-grid-container").inner_text(timeout=5_000)
        if "Поле" not in first_cell and "ФИО" not in first_cell:
            for idx, (col_a, col_b) in enumerate(CSV_ROWS):
                row = idx + 1
                name_box.click()
                name_box.fill(f"A{row}")
                page.keyboard.press("Enter")
                page.locator("#t-formula-bar-input").click()
                page.keyboard.press("Control+a")
                page.keyboard.type(col_a, delay=2)
                page.keyboard.press("Enter")
                name_box.click()
                name_box.fill(f"B{row}")
                page.keyboard.press("Enter")
                page.locator("#t-formula-bar-input").click()
                page.keyboard.press("Control+a")
                page.keyboard.type(col_b, delay=2)
                page.keyboard.press("Enter")

        page.wait_for_timeout(3_000)
        context.close()


if __name__ == "__main__":
    main()