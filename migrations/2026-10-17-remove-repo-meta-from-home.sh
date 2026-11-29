#!/usr/bin/env bash
# description: Delete repo-meta files that chezmoi applied to $HOME before .chezmoiignore listed them (~/renovate.json5, ~/macos-settings.toml, ~/nixos)
# os: any
# commit: laurigates/dotfiles@ed65d557a130 laurigates/dotfiles@2c195d1f19ed
# refs: laurigates/dotfiles#442 laurigates/dotfiles#483
# added: 2026-11-29
# expires: 2027-05-29
#
# chezmoi never removes a target it ignores, so .chezmoiremove cannot clean
# these up. ~/nixos is removed only when it holds flake.nix and every file in
# it is identical to its counterpart in the repo's nixos/; a ~/nixos holding
# anything else (a foreign file, a local edit, an older copy) is left alone and
# gets the step by hand from #442.
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

REPO_NIXOS="$(cd "$(dirname "$0")/.." && pwd)/nixos"

# home_nixos_is_ours: ~/nixos has flake.nix and every file in it is identical
# to the repo's nixos/ copy.
home_nixos_is_ours() {
    [ -f "$HOME/nixos/flake.nix" ] && [ -d "$REPO_NIXOS" ] || return 1
    local f
    while IFS= read -r f; do
        cmp -s "$f" "$REPO_NIXOS/${f#"$HOME/nixos/"}" || return 1
    done < <(find "$HOME/nixos" -type f -o -type l)
}

# targets: set the caller's t to the paths this migration owns.
targets() {
    t=("$HOME/renovate.json5" "$HOME/macos-settings.toml")
    if home_nixos_is_ours; then t+=("$HOME/nixos"); fi
}

migration_check() { local t; targets; found_paths "${t[@]}"; }
migration_apply() { local t; targets; remove_paths "${t[@]}"; }

migration_main "$@"
