#!/usr/bin/env bash
# Regression test for dot_local/bin/executable_cloud-env.
#
# What is being protected
# ------------------------
# cloud-env is what makes a claude.ai cloud container fail LOUDLY when it does
# not match these dotfiles. Its predecessor failure mode exited 0 having done
# nothing (a setup script ran `chezmoi init` with an empty repo argument). So
# the contract pinned here is mostly about exit codes:
#   1. `check` exits 0 only when every item is OK.
#   2. Each gap exits 1 and names itself: missing command, empty chezmoi source,
#      wrong chezmoi origin, missing settings, missing marketplace, an enabled
#      plugin not installed, an enabled plugin installed only at project scope.
#   3. `bootstrap` adds the marketplace when absent, installs exactly the
#      enabled-but-missing plugins at user scope, and is idempotent.
#   4. A failed install makes `bootstrap` exit 1.
#   6. `loaded` never calls an item loaded because it is on disk: without
#      evidence it exits 3, an expected item that is absent exits 1, and
#      markers in its output would let a session pass by echoing them back.
#   5. zsh, shellcheck and column are required by default, and bootstrap
#      installs them without an interactive dpkg prompt (#619).
#
# `claude` and `chezmoi` are stubs backed by fixture files; git is real.
# CLOUD_ENV_BASH picks the interpreter, so the bash-3.2 path can be exercised
# (CLOUD_ENV_BASH=/path/to/bash-3.2 tests/test-cloud-env.sh).

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(dirname "$SCRIPT_DIR")"
SUT="$REPO_DIR/dot_local/bin/executable_cloud-env"
SH="${CLOUD_ENV_BASH:-bash}"

RED=$'\033[0;31m'; GREEN=$'\033[0;32m'; NC=$'\033[0m'
pass_count=0; fail_count=0

command -v jq >/dev/null 2>&1 || { echo "SKIP: jq not installed"; exit 0; }
[ -f "$SUT" ] || { echo "FAIL: script not found: $SUT"; exit 1; }

WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

pass() { echo "${GREEN}PASS${NC} $1"; pass_count=$((pass_count + 1)); }
fail() {
  echo "${RED}FAIL${NC} $1"
  if [ -n "${2:-}" ]; then while IFS= read -r l; do echo "      $l"; done <<<"$2"; fi
  fail_count=$((fail_count + 1))
}

# --- fixture world ------------------------------------------------------------
# setup <case>: fresh HOME with a valid chezmoi source, settings enabling
# alpha+beta, the marketplace added, and both plugins installed at user scope.
setup() {
  T="$WORK/$1"
  mkdir -p "$T/home/.claude" "$T/bin" "$T/fix"
  export HOME="$T/home" FIX="$T/fix"

  git init -q "$FIX/src"
  git -C "$FIX/src" remote add origin https://github.com/laurigates/dotfiles.git
  git -C "$FIX/src" -c user.email=t@t -c user.name=t commit -q --allow-empty -m init

  cat >"$HOME/.claude/settings.json" <<'JSON'
{
  "extraKnownMarketplaces": {"laurigates-claude-plugins": {"source": {"source": "github", "repo": "laurigates/claude-plugins"}}},
  "enabledPlugins": {
    "alpha-plugin@laurigates-claude-plugins": true,
    "beta-plugin@laurigates-claude-plugins": true,
    "off-plugin@laurigates-claude-plugins": false,
    "pyright-lsp@claude-plugins-official": true
  }
}
JSON
  echo '[{"name":"claude-plugins-official"},{"name":"laurigates-claude-plugins"}]' >"$FIX/marketplaces.json"
  echo '[{"id":"alpha-plugin@laurigates-claude-plugins","scope":"user"},{"id":"beta-plugin@laurigates-claude-plugins","scope":"user"}]' >"$FIX/plugins.json"
  : >"$FIX/calls.log"

  cat >"$T/bin/chezmoi" <<'SH'
#!/bin/sh
[ "$1" = source-path ] && { echo "$FIX/src"; exit 0; }
exit 1
SH
  cat >"$T/bin/claude" <<'SH'
#!/bin/sh
echo "$*" >>"$FIX/calls.log"
case "$*" in
  "plugin list --json") cat "$FIX/plugins.json" ;;
  "plugin marketplace list --json") cat "$FIX/marketplaces.json" ;;
  "plugin marketplace add laurigates/claude-plugins")
    jq '. + [{"name":"laurigates-claude-plugins"}]' "$FIX/marketplaces.json" >"$FIX/m.tmp" && mv "$FIX/m.tmp" "$FIX/marketplaces.json" ;;
  "plugin marketplace update laurigates-claude-plugins") : ;;
  "plugin install "*" --scope user")
    id="$3"
    grep -qx "${id%@*}" "$FIX/fail_install" 2>/dev/null && { echo "install failed: $id" >&2; exit 1; }
    jq --arg id "$id" '. + [{"id":$id,"scope":"user"}]' "$FIX/plugins.json" >"$FIX/p.tmp" && mv "$FIX/p.tmp" "$FIX/plugins.json" ;;
  *) echo "unexpected: $*" >&2; exit 1 ;;
esac
SH
  chmod +x "$T/bin/chezmoi" "$T/bin/claude"
}

# run <subcommand>: OUT/RC from the script under test, with only fixture
# commands required so no installer touches the network.
run() {
  OUT="$(PATH="$T/bin:$PATH" CLOUD_ENV_REQUIRED_COMMANDS="${REQ:-jq}" "$SH" "$SUT" "$1" 2>&1)"
  RC=$?
}

expect() { # expect <case> <rc> [grep-pattern]
  if [ "$RC" -ne "$2" ]; then fail "$1 (exit $RC, want $2)" "$OUT"
  elif [ -n "${3:-}" ] && ! grep -qE "$3" <<<"$OUT"; then fail "$1 (output lacks /$3/)" "$OUT"
  else pass "$1"; fi
}

# lint:shell only covers tracked *.sh files; the script under test has no
# extension, so lint it here.
if command -v shellcheck >/dev/null 2>&1; then
  if sc_out="$(shellcheck "$SUT" 2>&1)"; then pass "shellcheck: cloud-env"; else fail "shellcheck: cloud-env" "$sc_out"; fi
fi

# --- check --------------------------------------------------------------------
setup ok; run check
expect "check: everything present exits 0" 0 "all checks passed"

setup cmd; REQ="jq no-such-command-xyz" run check; REQ=
expect "check: missing required command fails" 1 "FAIL  command no-such-command-xyz"

setup empty-src; rm -rf "$FIX/src"; git init -q "$FIX/src"; run check
expect "check: chezmoi source without commits fails (the original silent no-op)" 1 "FAIL  chezmoi source: no commits"

setup origin; git -C "$FIX/src" remote set-url origin https://github.com/someone/else.git; run check
expect "check: wrong chezmoi origin fails" 1 "FAIL  chezmoi source: origin"

setup settings; rm "$HOME/.claude/settings.json"; run check
expect "check: missing settings.json fails" 1 "FAIL  .*settings.json: missing"

setup mkt; echo '[{"name":"claude-plugins-official"}]' >"$FIX/marketplaces.json"; run check
expect "check: missing marketplace fails" 1 "FAIL  marketplace laurigates-claude-plugins"

setup plug; echo '[{"id":"alpha-plugin@laurigates-claude-plugins","scope":"user"}]' >"$FIX/plugins.json"; run check
expect "check: enabled plugin not installed fails and is named" 1 "FAIL  plugin beta-plugin@"
if grep -q "off-plugin\|pyright" <<<"$OUT"; then
  fail "check: disabled / other-marketplace plugins must not be required" "$OUT"
else
  pass "check: disabled and other-marketplace plugins are not required"
fi

setup scope
echo '[{"id":"alpha-plugin@laurigates-claude-plugins","scope":"user"},{"id":"beta-plugin@laurigates-claude-plugins","scope":"project"}]' >"$FIX/plugins.json"
run check
expect "check: project-scope-only install counts as missing" 1 "FAIL  plugin beta-plugin@"

# --- bootstrap ----------------------------------------------------------------
setup boot
echo '[{"name":"claude-plugins-official"}]' >"$FIX/marketplaces.json"
echo '[{"id":"alpha-plugin@laurigates-claude-plugins","scope":"user"}]' >"$FIX/plugins.json"
run bootstrap
expect "bootstrap: adds marketplace, installs missing plugin, check passes" 0 "all checks passed"
if grep -qx "plugin marketplace add laurigates/claude-plugins" "$FIX/calls.log" \
   && [ "$(grep -c '^plugin install ' "$FIX/calls.log")" -eq 1 ] \
   && grep -qx "plugin install beta-plugin@laurigates-claude-plugins --scope user" "$FIX/calls.log"; then
  pass "bootstrap: installs exactly the enabled-but-missing plugin, at user scope"
else
  fail "bootstrap: unexpected CLI calls" "$(cat "$FIX/calls.log")"
fi

: >"$FIX/calls.log"; run bootstrap
if [ "$RC" -eq 0 ] && ! grep -q '^plugin install \|^plugin marketplace add' "$FIX/calls.log" \
   && grep -qx "plugin marketplace update laurigates-claude-plugins" "$FIX/calls.log"; then
  pass "bootstrap: second run installs nothing (idempotent)"
else
  fail "bootstrap: second run was not a no-op (exit $RC)" "$(cat "$FIX/calls.log")"
fi

setup bootfail
echo '[]' >"$FIX/plugins.json"; echo beta-plugin >"$FIX/fail_install"
run bootstrap
expect "bootstrap: a failed install exits 1 and names the plugin" 1 "FAIL  plugin beta-plugin@"
if grep -q "plugin install alpha-plugin" "$FIX/calls.log"; then
  pass "bootstrap: keeps installing after one failure"
else
  fail "bootstrap: stopped at the first failure" "$(cat "$FIX/calls.log")"
fi

# --- loaded -------------------------------------------------------------------
HOOK="$REPO_DIR/exact_dot_claude/hooks/executable_config-load-log.sh"
marker_of() { sed -n 's/^Config marker: *//p' "$1"; }
M_USER="$(marker_of "$REPO_DIR/exact_dot_claude/CLAUDE.md")"
M_RULES="$(marker_of "$REPO_DIR/exact_dot_claude/exact_rules/config-loaded.md")"
M_REPOS="$(marker_of "$REPO_DIR/private_repos/CLAUDE.md")"

if [ "$(printf '%s\n' "$M_USER" "$M_RULES" "$M_REPOS" | grep -cE '^[a-z]+-[a-z]+$')" -eq 3 ] \
   && [ "$(printf '%s\n' "$M_USER" "$M_RULES" "$M_REPOS" | sort -u | grep -c .)" -eq 3 ]; then
  pass "loaded: the three sources carry one distinct marker each"
else fail "loaded: markers missing, repeated or not distinct" "$M_USER / $M_RULES / $M_REPOS"; fi

if grep -qE "$M_USER|$M_RULES|$M_REPOS" "$SUT" "$REPO_DIR/exact_dot_claude/skills/config-loaded/SKILL.md"; then
  fail "loaded: a marker is spelled out in cloud-env or the skill, so it proves nothing"
else pass "loaded: no marker leaks through cloud-env or the skill"; fi

if [ "$(bash "$REPO_DIR/exact_dot_claude/modify_settings.json" </dev/null \
      | jq '[.hooks.SessionStart, .hooks.InstructionsLoaded | .[].hooks[].command | select(contains("config-load-log.sh"))] | length')" = 2 ]; then
  pass "loaded: settings register the log hook for SessionStart and InstructionsLoaded"
else fail "loaded: log hook not registered for both events"; fi

setup_loaded() { # a HOME with everything on disk
  setup "$1"
  mkdir -p "$HOME/.claude/rules" "$HOME/.claude/skills/myskill" "$HOME/repos" \
    "$HOME/.claude/plugins/cache/laurigates-claude-plugins/hooks-plugin/1.0.0/hooks"
  cp "$REPO_DIR/exact_dot_claude/CLAUDE.md" "$HOME/.claude/CLAUDE.md"
  cp "$REPO_DIR/exact_dot_claude/exact_rules/config-loaded.md" "$HOME/.claude/rules/"
  cp "$REPO_DIR/private_repos/CLAUDE.md" "$HOME/repos/CLAUDE.md"
  echo x >"$HOME/.claude/skills/myskill/SKILL.md"
  : >"$HOME/.claude/plugins/cache/laurigates-claude-plugins/hooks-plugin/1.0.0/hooks/bash-antipatterns.sh"
  jq '.hooks.SessionStart=[{hooks:[{type:"command",command:"bash ~/.claude/hooks/config-load-log.sh"}]}]' \
    "$HOME/.claude/settings.json" >"$FIX/s" && mv "$FIX/s" "$HOME/.claude/settings.json"
}
run_loaded() { # run_loaded <surface> [args...]
  local s="$1" p="" r=""; shift
  [ "$s" = thread ] && { p=1; r=true; }
  [ "$s" = cloud ] && r=true
  OUT="$(cd "${CWD:-$HOME}" && CLAUDE_CODE_PROJECTS_SESSION="$p" CLAUDE_CODE_REMOTE="$r" CLAUDE_CODE_SESSION_ID=sess-1 \
    PATH="$T/bin:$PATH" "$SH" "$SUT" loaded "$@" 2>&1)"; RC=$?
}
emit() { jq -nc --arg e "$1" --arg f "${2:-}" --arg id "${3:-sess-1}" \
  '{session_id:$id,hook_event_name:$e} + (if $f=="" then {} else {file_path:$f,memory_type:"User",load_reason:"session_start"} end)' | bash "$HOOK"; }
NAMES="alpha-plugin beta-plugin myskill"

setup_loaded thr; run_loaded thread --seen "$NAMES plugin-hook-silent"
expect "loaded: a thread's known gaps are named and exit 0" 0 "user-claude-md +no +yes +no +known gap"
if grep -qE "$M_USER|$M_RULES|$M_REPOS" <<<"$OUT"; then fail "loaded: output prints a marker" "$OUT"
else pass "loaded: output prints no marker"; fi

expect "loaded: hooks-plugin on disk is recognised" 0 "plugin-hooks +no +yes +no"
run_loaded thread
expect "loaded: everything on disk but no evidence exits 3" 3 "plugins +yes +yes +unknown +unknown"
run_loaded thread --seen "alpha-plugin myskill plugin-hook-silent"
expect "loaded: an enabled plugin the session does not list fails and is named" 1 "plugins .*FAIL \(missing: beta-plugin\)"
run_loaded thread --seen "$NAMES $M_USER plugin-hook-silent"
expect "loaded: a gap that has closed is reported" 0 "user-claude-md +no +yes +yes +loads now"

run_loaded cloud --seen "$NAMES $M_RULES plugin-hook-silent"
expect "loaded: cloud session without the user CLAUDE.md marker fails" 1 "user-claude-md +yes +yes +no +FAIL"
if grep -qE "user-rules +yes +yes +yes +OK" <<<"$OUT"; then pass "loaded: a seen marker counts as loaded"
else fail "loaded: a seen marker did not count" "$OUT"; fi

setup_loaded loc
emit SessionStart; emit InstructionsLoaded "$HOME/.claude/CLAUDE.md"
run_loaded local --seen "$NAMES $M_USER $M_RULES plugin-hook-blocked"
expect "loaded: the hook log outranks a claimed marker" 1 "user-rules +yes +yes +no +FAIL"
emit InstructionsLoaded "$HOME/.claude/rules/config-loaded.md"
run_loaded local --seen "$NAMES plugin-hook-blocked"
expect "loaded: local with a full log passes without markers" 0 "everything expected"
CWD="$HOME/repos" run_loaded local --seen "$NAMES plugin-hook-blocked"
expect "loaded: under ~/repos its CLAUDE.md is expected too" 1 "repos-claude-md +yes +yes +no +FAIL"

setup_loaded nolog; run_loaded local --seen "$NAMES $M_USER $M_RULES plugin-hook-blocked"
expect "loaded: a registered log hook that left no log means user hooks did not run" 1 "user-hooks +yes +yes +no +FAIL"
emit SessionStart "" "../evil"
if [ -z "$(find "$HOME" -name '*evil*')" ]; then pass "log hook: rejects a session id that is a path"
else fail "log hook: wrote outside its directory"; fi

if command -v shellcheck >/dev/null 2>&1; then
  if sc_out="$(shellcheck "$HOOK" 2>&1)"; then pass "shellcheck: config-load-log.sh"; else fail "shellcheck: config-load-log.sh" "$sc_out"; fi
fi

# --- zsh, shellcheck, column (#619) -------------------------------------------
# The zsh suites and lint:shell need these, and the cloud image ships none of
# them. To see them as missing on a host that has them, the script runs with a
# PATH of stubs plus symlinks to only the tools it and the stubs call.
restricted_path() {
  local t
  mkdir -p "$T/sys"
  for t in jq git comm sort grep id cat mv sh env; do
    ln -sf "$(command -v "$t")" "$T/sys/$t"
  done
  # Passthrough, so a non-root CI run exercises the same apt-get stub.
  # shellcheck disable=SC2016  # $1 and $@ belong to the stub
  printf '#!/bin/sh\n[ "$1" = -n ] && shift\nexec "$@"\n' >"$T/bin/sudo"
  # Records each call and the environment apt needs to stay non-interactive;
  # an install creates the commands its packages provide.
  cat >"$T/bin/apt-get" <<'SH'
#!/bin/sh
echo "apt-get $* DEBIAN_FRONTEND=${DEBIAN_FRONTEND:-unset}" >>"$FIX/calls.log"
[ "$1" = update ] && exit 0
for a in "$@"; do
  case "$a" in
    zsh) printf '#!/bin/sh\n' >"$BIN/zsh"; chmod +x "$BIN/zsh" ;;
    bsdextrautils) printf '#!/bin/sh\n' >"$BIN/column"; chmod +x "$BIN/column" ;;
  esac
done
SH
  cat >"$T/bin/uv" <<'SH'
#!/bin/sh
echo "uv $*" >>"$FIX/calls.log"
[ "$*" = "tool install shellcheck-py" ] && { printf '#!/bin/sh\n' >"$BIN/shellcheck"; chmod +x "$BIN/shellcheck"; }
exit 0
SH
  chmod +x "$T/bin/sudo" "$T/bin/apt-get" "$T/bin/uv"
  export BIN="$T/bin"
}

setup defaults; restricted_path
OUT="$(env -u CLOUD_ENV_REQUIRED_COMMANDS PATH="$T/bin:$T/sys" "$(command -v "$SH")" "$SUT" check 2>&1)"; RC=$?
for c in zsh shellcheck column; do
  if grep -q "FAIL  command $c: not on PATH" <<<"$OUT"; then
    pass "check: $c is a required command by default"
  else
    fail "check: $c is not required by default" "$OUT"
  fi
done

setup aptboot; restricted_path
OUT="$(PATH="$T/bin:$T/sys" CLOUD_ENV_REQUIRED_COMMANDS="jq zsh column shellcheck" "$(command -v "$SH")" "$SUT" bootstrap 2>&1)"; RC=$?
expect "bootstrap: installs zsh, column and shellcheck, check passes" 0 "all checks passed"
if [ "$(grep -c '^apt-get update' "$FIX/calls.log")" -eq 1 ] \
   && head -1 "$FIX/calls.log" | grep -q '^apt-get update' \
   && grep -q '^apt-get install -y .*Dpkg::Options::=--force-confold.* zsh DEBIAN_FRONTEND=noninteractive$' "$FIX/calls.log" \
   && grep -q '^apt-get install -y .* bsdextrautils DEBIAN_FRONTEND=noninteractive$' "$FIX/calls.log" \
   && grep -qx 'uv tool install shellcheck-py' "$FIX/calls.log"; then
  pass "bootstrap: one apt-get update, non-interactive installs keeping old conffiles, shellcheck from PyPI"
else
  fail "bootstrap: unexpected install calls" "$(cat "$FIX/calls.log")"
fi

echo
# shellcheck disable=SC2016  # $BASH_VERSION is meant for the child shell
echo "cloud-env: $pass_count passed, $fail_count failed (interpreter: $("$SH" -c 'echo $BASH_VERSION'))"
[ "$fail_count" -eq 0 ]
