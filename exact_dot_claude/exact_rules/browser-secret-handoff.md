---
reviewed: 2026-12-04
---

# Moving a Token Created in the Browser Into fnox

A web UI shows a newly created token (Cloudflare, GitHub, a cloud console)
once, in a dialog. Move it into fnox through the clipboard so the value never
enters the transcript: not in a tool result, a command line, or a screenshot.

1. **Check the Chrome profile first** (`chrome-profile-check.md`); a token
   created in the wrong account is a token for the wrong account.
2. **Create the token with the narrowest scope** the consumer needs, and give
   it a name that says what uses it (`pfsense-acme-dns01-example.com`). Name the
   fnox secret after the consumer too (`PFSENSE_ACME_CLOUDFLARE_DNS_TOKEN`),
   not after the vendor alone, so it is not confused with other tokens from
   the same vendor.
3. **Do not read the reveal dialog.** `get_page_text`, `read_page`, `find` and
   screenshots all return the token: an accessibility label carries the value.
   Locate the copy button with `javascript_tool` returning only the centre of
   its bounding rect. That centre is in CSS pixels, while `computer` clicks in
   the coordinate frame the latest screenshot reports, which is downscaled
   when the viewport exceeds the image budget. Take a screenshot before the
   dialog opens and scale the centre by its reported ratio; an unscaled click
   can land on a neighbouring Roll or Delete button.
4. **Click the page's own Copy button** with `computer` `left_click`. A real
   click is a user gesture, so the page may write the clipboard; a script
   `.click()` or `navigator.clipboard.writeText` from `javascript_tool` lacks
   that permission and fails.
5. **Check the clipboard by shape, then store it over stdin**, never argv:
   `pbpaste | rg -q --multiline '\A<prefix>[A-Za-z0-9_-]{30,}\n?\z' && echo ok`,
   then `pbpaste | fnox -c ~/.config/fnox/local.toml set NAME`. The `\A`/`\z`
   anchors reject a clipboard holding more than the token (a label line, a
   curl example); `fnox set` trims surrounding whitespace from stdin itself.
6. **Clear the clipboard** (`printf '' | pbcopy`) and close the dialog and tab.
   This replaces the current pasteboard entry only: a clipboard-history app
   keeps the token, and Universal Clipboard may already have synced it.
7. **Verify against the vendor** with `fnox exec --redact --only NAME --`,
   calling an endpoint that reports the token's status (Cloudflare:
   `/accounts/<id>/tokens/verify` for an account-owned token).

Report the token's name, scope, expiry and fnox name; never its value.

Evidence: `docs/rules-evidence.md` § browser-secret-handoff.md.
