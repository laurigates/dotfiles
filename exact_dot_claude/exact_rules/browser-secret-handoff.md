# Moving a Token Created in the Browser Into fnox

Promoted to a skill: invoke `agent-patterns-plugin:browser-secret-handoff`
before creating or rotating a token in a web UI that shows it once.

The invariant stays inline: the value never enters the transcript. **Do not
read the reveal dialog**: `get_page_text`, `read_page`, `find` and
screenshots all return the token through accessibility labels. Click the
page's own Copy button, then store over stdin with
`pbpaste | fnox -c ~/.config/fnox/local.toml set NAME`. Check the Chrome
profile first (`chrome-profile-check.md`).

Evidence: `docs/rules-evidence.md` § browser-secret-handoff.md.
