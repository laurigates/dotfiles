#!/usr/bin/env bash
# Regression test: `just plugins-reconcile-keys` keeps a repo's enabledPlugins
# key order and inserts each added key in place (laurigates/claude-plugins#3758).
#
# The recipe used to write canonical's keys first and the repo's own keys after
# them, so a sweep PR whose one real change was a single added plugin re-ordered
# the whole sorted object (comfyui-nodes#269: +30 -29). The re-ordered block then
# conflicted with the config-reconcile bot's PR on the same file.
#
# The recipe is run, not grepped: `just` executes it with HOME pointing at a
# fixture canonical settings file and a stub `curl` serving the marketplace.
#   sorted repo   -> the added key lands at its sorted position, the dead key
#                    is dropped, every other key keeps its place
#   unsorted repo -> the existing order is kept and the added key goes before
#                    the first key that sorts after it
# Both runs also check that a value the repo set differently from canonical is
# kept, and that keys outside enabledPlugins are untouched.
#
# Usage: tests/test-plugins-reconcile-keys.sh

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
JUST_DIR="$(dirname "$SCRIPT_DIR")/private_dot_config/just"

for tool in just jq; do
    command -v "$tool" >/dev/null || { echo "FAIL: $tool is not on PATH; this test runs the recipe with it"; exit 1; }
done

WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/bin" "$WORK/home/.claude"
MP="laurigates-claude-plugins"

# --- Fixtures ---------------------------------------------------------------
# 32 live plugins p01..p32 plus linux-plugin; the recipe's exhaustive floor is 30.
live=(linux-plugin)
for i in $(seq -w 1 32); do live+=("p$i-plugin"); done
printf '%s\n' "${live[@]}" | jq -R . | jq -s '{plugins: map({name: .})}' >"$WORK/marketplace.json"

# Canonical enables every live plugin, in reverse order: like the real
# ~/.claude/settings.json, its order is not the repo's.
printf '%s\n' "${live[@]}" | sort -r | jq -R --arg m "$MP" '{key: (. + "@" + $m), value: true}' \
    | jq -s '{enabledPlugins: from_entries}' >"$WORK/home/.claude/settings.json"

# repo_settings <file> <key order...>: enabledPlugins in that order, with
# p05 disabled (a repo-specific value), plus a dead key and keys around it.
repo_settings() {
    local file="$1"; shift
    mkdir -p "$(dirname "$file")"
    printf '%s\n' "$@" | jq -R --arg m "$MP" '{key: (. + "@" + $m), value: (. != "p05-plugin")}' \
        | jq -s '{"$schema": "https://json.schemastore.org/claude-code-settings.json",
                  enabledPlugins: from_entries,
                  enabledMcpjsonServers: ["context7"]}' >"$file"
}

sorted=()
for i in $(seq -w 1 32); do sorted+=("p$i-plugin"); done
# A dead pin (gone from the marketplace) in the middle of the sorted list.
sorted_with_dead=("${sorted[@]:0:10}" "p10x-gone-plugin" "${sorted[@]:10}")
repo_settings "$WORK/sorted/.claude/settings.json" "${sorted_with_dead[@]}"

unsorted=(p20-plugin p03-plugin "${sorted[@]:20}" p01-plugin p02-plugin "${sorted[@]:3:16}")
repo_settings "$WORK/unsorted/.claude/settings.json" "${unsorted[@]}"

# --- Stub curl --------------------------------------------------------------
cat >"$WORK/bin/curl" <<'EOF'
#!/usr/bin/env bash
printf '%s\n' "$*" >>"$CURL_LOG"
cat "$MARKETPLACE_FX"
EOF
chmod +x "$WORK/bin/curl"
[ -x "$WORK/bin/curl" ] || { echo "FAIL: stub curl is not executable"; exit 1; }

fail=0
pass() { echo "PASS: $1"; }
bad() { echo "FAIL: $1"; fail=1; }

# reconcile <repo dir>: run the recipe against the fixtures.
reconcile() {
    local out log="$WORK/curl.log"
    : >"$log"
    if ! out=$(HOME="$WORK/home" CURL_LOG="$log" MARKETPLACE_FX="$WORK/marketplace.json" PATH="$WORK/bin:$PATH" \
        just --justfile "$JUST_DIR/justfile" --working-directory "$WORK" plugins-reconcile-keys "$1" 2>&1); then
        bad "plugins-reconcile-keys exited non-zero on $1:"
        printf '  %s\n' "${out//$'\n'/$'\n'  }"
        return 1
    fi
    [ -s "$log" ] || { bad "the recipe did not call the stub curl"; return 1; }
}

# keys <settings file>: enabledPlugins keys in file order, alias stripped.
keys() { jq -r '.enabledPlugins | keys_unsorted[] | sub("@.*"; "")' "$1"; }

check_common() {
    local name="$1" file="$2"
    if [ "$(jq -r --arg k "p05-plugin@$MP" '.enabledPlugins[$k]' "$file")" = "false" ]; then
        pass "$name: the repo's own value for p05 is kept"
    else
        bad "$name: p05 was re-enabled from canonical"
    fi
    # The literal $schema key name, not an expansion.
    # shellcheck disable=SC2016
    if [ "$(jq -c '[keys_unsorted[]]' "$file")" = '["$schema","enabledPlugins","enabledMcpjsonServers"]' ]; then
        pass "$name: top-level keys and their order are untouched"
    else
        bad "$name: top-level keys changed: $(jq -c '[keys_unsorted[]]' "$file")"
    fi
    if [ "$(keys "$file" | grep -c '^linux-plugin$')" -eq 1 ]; then
        pass "$name: the missing canonical key was added once"
    else
        bad "$name: linux-plugin was not added exactly once"
    fi
}

# --- Sorted repo ------------------------------------------------------------
f="$WORK/sorted/.claude/settings.json"
if reconcile "$WORK/sorted"; then
    check_common sorted "$f"
    want="$(printf '%s\n' linux-plugin "${sorted[@]}" | sort)"
    if [ "$(keys "$f")" = "$want" ]; then
        pass "sorted: the result is still sorted, dead key dropped"
    else
        bad "sorted: key order is not the sorted input plus linux-plugin:"
        diff <(printf '%s\n' "$want") <(keys "$f") | sed 's/^/  /'
    fi
fi

# --- Unsorted repo ----------------------------------------------------------
# linux-plugin sorts before every p* key, so it goes before the first one.
f="$WORK/unsorted/.claude/settings.json"
if reconcile "$WORK/unsorted"; then
    check_common unsorted "$f"
    want="$(printf '%s\n' linux-plugin "${unsorted[@]}")"
    if [ "$(keys "$f")" = "$want" ]; then
        pass "unsorted: existing order kept, added key inserted before the first later key"
    else
        bad "unsorted: existing key order changed:"
        diff <(printf '%s\n' "$want") <(keys "$f") | sed 's/^/  /'
    fi
fi

# --- Idempotence ------------------------------------------------------------
before="$(cat "$f")"
if reconcile "$WORK/unsorted" && [ "$(cat "$f")" = "$before" ]; then
    pass "a second run changes nothing"
else
    bad "a second run rewrote the file"
fi

exit "$fail"
