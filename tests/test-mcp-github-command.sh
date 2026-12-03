#!/usr/bin/env bash
# Regression test: the GitHub MCP server command is the same in every place
# that declares it (#651).
#
# .mcp.json ran a `github-mcp-server` binary that nothing installs, while the
# `just mcp-github` recipe and the [mcp_servers.github] registry entry in
# .chezmoidata.toml used `go run …@latest` (go is a global mise tool). The
# server failed with ENOENT. Pinned here: the shell command .mcp.json passes to
# `sh -c` appears verbatim in the recipe and in the registry, and it starts the
# server through `go run`, not a bare binary.
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(dirname "$SCRIPT_DIR")"

command -v jq >/dev/null 2>&1 || { echo "SKIP: jq not installed"; exit 0; }

fail=0
cmd=$(jq -r '.mcpServers.github.args[-1]' "$REPO_DIR/.mcp.json")
[ -n "$cmd" ] && [ "$cmd" != null ] || { echo "FAIL: .mcp.json has no github server command"; exit 1; }

case "$cmd" in
    *"exec go run github.com/github/github-mcp-server/cmd/github-mcp-server@"*) echo "PASS: .mcp.json starts the server with go run" ;;
    *) echo "FAIL: .mcp.json github command does not use go run: $cmd"; fail=1 ;;
esac

for f in private_dot_config/just/claude.just .chezmoidata.toml; do
    if grep -qF -- "$cmd" "$REPO_DIR/$f"; then
        echo "PASS: $f carries the same command as .mcp.json"
    else
        echo "FAIL: $f does not carry .mcp.json's github command: $cmd"
        fail=1
    fi
done

exit "$fail"
