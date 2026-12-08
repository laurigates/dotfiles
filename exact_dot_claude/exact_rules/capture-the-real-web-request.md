# Replaying a Web Form Over HTTP — Capture the Request the Browser Sends

Promoted to a skill: invoke `api-plugin:web-form-replay` before writing or
fixing a client that posts to a server-rendered web app. Copy the request the
browser sends (charset, script-added headers, fields actually sent), not the
one the form's HTML suggests, and check the side effect, not the HTTP 200.

Evidence: `docs/rules-evidence.md` § capture-the-real-web-request.md.
