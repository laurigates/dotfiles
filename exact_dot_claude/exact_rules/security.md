---
reviewed: 2026-12-02
---

# Security

## API Token Management

- API tokens live in the OS keychain through fnox, never in the shell
  environment: nothing exports them globally, so a crash that dumps the
  environment or an agent's `env` cannot show them. A command gets only what it
  names: `fnox exec --only NAME -- cmd` (dotfiles ADR-0026)
- New secret: `fnox -c ~/.config/fnox/local.toml set NAME` (hidden prompt or
  stdin, never argv). `fnox set --global` would rewrite the chezmoi-managed
  `~/.config/fnox/config.toml`
- Keys in Google Secret Manager (OpenAI, Gemini): `just -g key-check` tests them
  and their expiry. Rotation is Lauri's to run, `just -g key-rotate NAME`; never
  ask for the value in chat
- MCP servers: wrap a stdio server's command in `fnox exec --only … --replace --`;
  give an HTTP server `"headersHelper": "fnox-mcp-header HEADER NAME"`. A
  `${VAR}` reference in `.mcp.json` only expands variables that are already
  exported, so it has nothing to read. `fnox-mcp-header` sends the stored
  value unchanged: for a bare token behind `Authorization: Bearer`, use
  `"headersHelper": "fnox get NAME | jq -Rc '{Authorization: (\"Bearer \" + .)}'"`
  (mcu-tinkering-lab#1365, GlitchTip)
- Private files use `private_` prefix in chezmoi
- Keep secrets out of version control

## MCP Server Security

- Never put a token value in `.mcp.json`; use the fnox patterns under API Token Management
- Prefer project-scoped MCP servers for focused context
