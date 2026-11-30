#!/usr/bin/env bash
# description: Uninstall the global palaver-mcp-server uv tool; MCP configs run it through uvx palaver-mcp-server@latest
# os: any
# commit: laurigates/dotfiles@b3b479f4e828
# refs: laurigates/dotfiles#658
# added: 2026-11-30
# expires: 2027-05-30
#
# Every MCP entry (.mcp.json, .chezmoidata.toml [mcp_servers.pal]) launches
# it with `uvx palaver-mcp-server@latest`, so the global copy is unused. The
# install loop only adds tools, so a machine that had it keeps it and
# `uv tool upgrade --all` keeps upgrading it.
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

migration_check() {
    uv_tool_installed palaver-mcp-server || return 1
    echo "uv tool palaver-mcp-server"
}

migration_apply() {
    if uv_tool_installed palaver-mcp-server; then uv tool uninstall palaver-mcp-server; fi
}

migration_main "$@"
