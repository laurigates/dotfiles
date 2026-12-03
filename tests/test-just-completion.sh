#!/usr/bin/env bash
# Regression test for module completion in `just`: `just <module>::<TAB>`,
# the space form `just <module> <TAB>`, and module names at the recipe slot.
#
# What is being protected
# -----------------------
# dot_zfunc/_just lists the ROOT justfile's recipes, grouped, at the recipe
# position and hands everything else to just's native (clap) completer. Module
# recipes (`labels::build`) are not in the root `.recipes` of `just --dump`, so
# they can only come from the native completer. The grouped path used to report
# success whenever the justfile had any recipe at all, whether or not one
# matched the typed prefix, so the native completer never ran and
# `just labels::<TAB>` offered nothing, with no error to notice.
#
# The space form (`just labels <TAB>`) used to reach the native completer,
# which offers the ROOT recipes there, and module names were never offered at
# the recipe slot (issue #610). The completer now reads `.modules` of the dump
# for both.
#
# In the space form, the words after a module recipe are its arguments. Neither
# the native completer nor the grouped path offered anything there; the
# completer now names the recipe's parameter for that slot and offers files
# (issue #627). A module marked `[private]` is left out of the `modules` group:
# `just --dump` carries no privacy for modules (just 1.59), so the completer
# keeps only the modules `just --list` shows.
#
# Why the run is shaped this way
# ------------------------------
# Completion is a property of a live shell, so the checks drive a real
# interactive zsh over a pty (zsh/zpty) and read back what TAB inserted, in a
# fixture justfile with one root recipe and one module. The CONTROL completes
# the root recipe through the grouped path: if that stops working, the pty
# harness is broken and the module assertions say nothing.

set -uo pipefail

RED=$'\033[0;31m'; GREEN=$'\033[0;32m'; YELLOW=$'\033[0;33m'; NC=$'\033[0m'
pass_count=0; fail_count=0

log_pass() { echo -e "  ${GREEN}✓${NC} $1"; pass_count=$((pass_count + 1)); }
log_fail() { echo -e "  ${RED}✗${NC} $1"; fail_count=$((fail_count + 1)); }

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

for tool in just jq zsh; do
    if ! command -v "$tool" >/dev/null 2>&1; then
        echo "${YELLOW}SKIP${NC}: $tool not installed"
        exit 0
    fi
done

# The shipped completer, alone on fpath, so no installed ~/.zfunc/_just is used.
mkdir -p "$WORK/zfunc" "$WORK/proj/tools/labels/sub" "$WORK/proj/tools/hidden"
cp "$REPO_ROOT/dot_zfunc/_just" "$WORK/zfunc/_just"

cat > "$WORK/proj/justfile" <<'JUST'
mod labels 'tools/labels'

[private]
mod hidden 'tools/hidden'

# Root recipe, completed by the grouped path
[group('dev')]
rootbuild:
    @true
JUST
cat > "$WORK/proj/tools/labels/justfile" <<'JUST'
mod sub

# Module recipe
stickerprint:
    @true

# Module recipe with parameters
printsize paper copies='1':
    @true
JUST
cat > "$WORK/proj/tools/hidden/justfile" <<'JUST'
secretthing:
    @true
JUST
cat > "$WORK/proj/tools/labels/sub/justfile" <<'JUST'
deepthing:
    @true
JUST

cat > "$WORK/rc.zsh" <<RC
PS1='%% '
fpath=("$WORK/zfunc" \$fpath)
autoload -Uz compinit
compinit -u -d "$WORK/zcompdump"
zstyle ':completion:*' menu no
setopt NO_BEEP
RC

cat > "$WORK/pty.zsh" <<'ZSH'
setopt EXTENDED_GLOB
zmodload zsh/zpty
cd $3
zpty -b z zsh -f -i
zpty -w z "source $1"
sleep 2
integer i
for (( i=0; i<20; i++ )); do zpty -rt z junk 2>/dev/null; sleep 0.1; done
zpty -w -n z "$2"$'\t'
local out='' chunk
for (( i=0; i<20; i++ )); do
  if zpty -rt z chunk 2>/dev/null; then out+=$chunk; fi
  sleep 0.25
done
zpty -d z 2>/dev/null
print -r -- "${${out//$'\e'\[[0-9;?]#[a-zA-Z]/}//$'\r'/}"
ZSH

run_pty() {  # run_pty <input-line>  -> prints what the shell showed
    zsh "$WORK/pty.zsh" "$WORK/rc.zsh" "$1" "$WORK/proj" 2>/dev/null
}

expect() {  # expect <typed> <wanted-line> <description>
    local out
    out="$(run_pty "$1")"
    if grep -qF -- "$2" <<<"$out"; then
        log_pass "$3"
    else
        log_fail "$3; got: $(tr '\n' ' ' <<<"$out" | cut -c1-160)"
    fi
}

expect_eol() {  # expect_eol <typed> <wanted-line-end> <description>
    # Like expect, but the wanted text must end the line: catches a trailing
    # space inserted after a completion that should continue the same word.
    local out
    out="$(run_pty "$1")"
    if grep -q -- "$2\$" <<<"$out"; then
        log_pass "$3"
    else
        log_fail "$3; got: $(tr '\n' ' ' <<<"$out" | cut -c1-160)"
    fi
}

expect_not() {  # expect_not <typed> <unwanted-line> <description>
    local out
    out="$(run_pty "$1")"
    if grep -qF -- "$2" <<<"$out"; then
        log_fail "$3; got: $(tr '\n' ' ' <<<"$out" | cut -c1-160)"
    else
        log_pass "$3"
    fi
}

echo "just completion (pty, fixture justfile with one module)"
expect 'just rootb' 'just rootbuild' \
    "CONTROL: just rootb<TAB> completes the root recipe (grouped path)"
expect 'just labels::stick' 'just labels::stickerprint' \
    "just labels::stick<TAB> completes the module recipe (native fallback)"
expect_eol 'just lab' 'just labels::' \
    "just lab<TAB> inserts labels:: with no trailing space (modules group)"
expect 'just labels stick' 'just labels stickerprint' \
    "just labels stick<TAB> completes the module recipe (space form)"
expect_not 'just labels rootb' 'just labels rootbuild' \
    "just labels rootb<TAB> does not offer the root recipe (space form)"
expect 'just labels su' 'just labels sub ' \
    "just labels su<TAB> completes the submodule name (space form)"
expect 'just labels sub deep' 'just labels sub deepthing' \
    "just labels sub deep<TAB> completes the nested module recipe"
expect 'just labels printsize ' 'paper' \
    "just labels printsize <TAB> names the first parameter (space form)"
expect 'just labels printsize a4 ' 'copies' \
    "just labels printsize a4 <TAB> names the second parameter (space form)"
expect 'just labels printsize too' 'just labels printsize tools/' \
    "just labels printsize too<TAB> completes a file name as the argument"
expect_not 'just hid' 'just hidden' \
    "just hid<TAB> does not offer the [private] module"

echo
echo "Passed: $pass_count  Failed: $fail_count"
[ "$fail_count" -eq 0 ]
