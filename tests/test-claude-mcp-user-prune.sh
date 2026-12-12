#!/usr/bin/env bash
# Regression test for dot_local/bin/executable_claude-mcp-user-prune (#646).
#
# Contract:
#   Intended user-scope set (ADR-0008): remote servers only, i.e. `type` http
#   or sse with a URL that is not localhost; plus any --keep NAME.
#   Dry run (default)  prints KEEP/REMOVE per user-scope server, changes nothing,
#                      never calls `claude`; exit 0.
#   --apply            runs `claude mcp remove --scope user NAME` for each REMOVE
#                      and nothing else; exit 1 if any removal fails.
#   No file / no .mcpServers   prints that nothing is configured; exit 0.
#   Project-scope entries (.projects[].mcpServers) are never listed or removed.
#   Unknown option: exit 2.
#
# claude is a stub on PATH that logs its arguments, so no real config is touched.
#
# Usage: tests/test-claude-mcp-user-prune.sh

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCRIPT="$(dirname "$SCRIPT_DIR")/dot_local/bin/executable_claude-mcp-user-prune"

checks=0
fails=0
check() {
    local desc="$1"
    shift
    checks=$((checks + 1))
    if ! "$@"; then
        printf 'FAIL: %s\n' "$desc"
        fails=$((fails + 1))
    fi
}

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/bin"

# `claude ...` appends its arguments to $CLAUDE_STUB_LOG; fails for names in
# $CLAUDE_STUB_FAIL (space-separated).
cat >"$WORK/bin/claude" <<'STUB'
#!/usr/bin/env bash
printf '%s\n' "$*" >>"$CLAUDE_STUB_LOG"
for n in ${CLAUDE_STUB_FAIL:-}; do [[ "${!#}" == "$n" ]] && exit 1; done
exit 0
STUB
chmod +x "$WORK/bin/claude"
export PATH="$WORK/bin:$PATH"
export CLAUDE_STUB_LOG="$WORK/claude.log"

check "claude resolves to the stub" test "$(command -v claude)" = "$WORK/bin/claude"
check "claude-mcp-user-prune exists and is executable" test -x "$SCRIPT"

cat >"$WORK/claude.json" <<'JSON'
{
  "mcpServers": {
    "sentry": {"type": "http", "url": "https://mcp.sentry.dev/mcp"},
    "remote-sse": {"type": "sse", "url": "https://example.com/sse"},
    "untyped-remote": {"url": "https://example.com/mcp"},
    "untyped-local": {"url": "http://localhost:3000/mcp"},
    "graphiti-memory": {"type": "sse", "url": "http://localhost:8000/sse"},
    "loopback": {"type": "http", "url": "http://127.0.0.1:9000/mcp"},
    "podio-mcp": {"type": "stdio", "command": "uvx", "args": ["podio-mcp"]},
    "zen-mcp-server": {"command": "uvx", "args": ["zen"]},
    "context7": {"command": "bunx", "args": ["-y", "@upstash/context7-mcp"]}
  },
  "projects": {
    "/home/u/repo": {"mcpServers": {"project-only": {"command": "x"}}}
  }
}
JSON
cp "$WORK/claude.json" "$WORK/claude.json.orig"

# run <name> [args...]: stdout to <name>.out, stderr to <name>.err, exit to <name>.rc
run() {
    local name="$1"
    shift
    CLAUDE_JSON="$WORK/claude.json" "$SCRIPT" "$@" >"$WORK/$name.out" 2>"$WORK/$name.err"
    echo $? >"$WORK/$name.rc"
}
rc() { cat "$WORK/$1.rc"; }
has() { grep -qE -e "$2" "$WORK/$1.out"; }
hasnt() { ! grep -qE -e "$2" "$WORK/$1.out"; }

# --- dry run ---
: >"$CLAUDE_STUB_LOG"
run dry
check "dry run exits 0" test "$(rc dry)" = 0
check "dry run keeps the https http server" has dry '^KEEP +sentry'
check "dry run keeps the https sse server" has dry '^KEEP +remote-sse'
check "dry run keeps a url with no type and no command" has dry '^KEEP +untyped-remote'
check "dry run removes an untyped localhost url" has dry '^REMOVE +untyped-local'
check "dry run removes a localhost sse server" has dry '^REMOVE +graphiti-memory'
check "dry run removes a 127.0.0.1 http server" has dry '^REMOVE +loopback'
check "dry run removes an explicit stdio server" has dry '^REMOVE +podio-mcp'
check "dry run removes a server with no type" has dry '^REMOVE +zen-mcp-server'
check "dry run never lists project-scope entries" hasnt dry 'project-only'
check "dry run does not call claude" test ! -s "$CLAUDE_STUB_LOG"
check "dry run leaves the file unchanged" cmp -s "$WORK/claude.json" "$WORK/claude.json.orig"
check "dry run says how to apply" has dry '--apply'

# --- --keep ---
run keep --keep context7 --keep podio-mcp
check "--keep exits 0" test "$(rc keep)" = 0
check "--keep keeps a stdio server" has keep '^KEEP +context7'
check "--keep is repeatable" has keep '^KEEP +podio-mcp'
check "--keep leaves the rest to remove" has keep '^REMOVE +zen-mcp-server'

# --- apply ---
: >"$CLAUDE_STUB_LOG"
run apply --apply --keep context7
check "apply exits 0" test "$(rc apply)" = 0
expected="$(printf 'mcp remove --scope user %s\n' graphiti-memory loopback podio-mcp untyped-local zen-mcp-server | sort)"
check "apply removes exactly the REMOVE set, user scope" test "$(sort "$CLAUDE_STUB_LOG")" = "$expected"

# --- apply with a failing removal ---
: >"$CLAUDE_STUB_LOG"
CLAUDE_STUB_FAIL="loopback" run applyfail --apply
check "a failed removal exits 1" test "$(rc applyfail)" = 1
check "a failed removal does not stop the others" grep -q 'zen-mcp-server' "$CLAUDE_STUB_LOG"
no_mapfile() { ! grep -q '^[^#]*mapfile' "$SCRIPT"; }
check "no mapfile (macOS /usr/bin/bash is 3.2)" no_mapfile
check "a failed removal is named on stderr" grep -q 'loopback' "$WORK/applyfail.err"

# --- nothing configured ---
echo '{"projects": {}}' >"$WORK/claude.json"
: >"$CLAUDE_STUB_LOG"
run empty --apply
check "no .mcpServers exits 0" test "$(rc empty)" = 0
check "no .mcpServers calls nothing" test ! -s "$CLAUDE_STUB_LOG"
rm -f "$WORK/claude.json"
run missing
check "missing file exits 0" test "$(rc missing)" = 0

# --- usage ---
run bad --bogus
check "unknown option exits 2" test "$(rc bad)" = 2
run badkeep --keep
check "--keep without a name exits 2" test "$(rc badkeep)" = 2

if ((fails > 0)); then
    printf '%d of %d checks failed\n' "$fails" "$checks"
    exit 1
fi
printf 'PASS: claude-mcp-user-prune (%d checks)\n' "$checks"
