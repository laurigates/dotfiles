#!/usr/bin/env bash
# description: Uninstall the git-installed pal-mcp-server uv tool left beside palaver-mcp-server after the rename
# os: any
# commit: laurigates/dotfiles@6ebf37a0acf3
# refs: laurigates/dotfiles#658 laurigates/dotfiles#659
# added: 2026-11-29
# expires: 2027-05-29
#
# The install loop only adds tools, so the old copy stays and
# `uv tool upgrade --all` keeps upgrading it from the old git URL. After
# applying, check nothing still calls the bare pal-mcp-server command (for
# example a user-scope MCP entry in ~/.claude.json, #646).
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

migration_check() {
    uv_tool_installed pal-mcp-server || return 1
    echo "uv tool pal-mcp-server"
}

migration_apply() {
    if uv_tool_installed pal-mcp-server; then uv tool uninstall pal-mcp-server; fi
}

migration_main "$@"
