#!/usr/bin/env bash
# description: Delete repo-meta files that chezmoi applied to $HOME before .chezmoiignore listed them (~/renovate.json5, ~/macos-settings.toml, ~/nixos)
# os: any
# commit: laurigates/dotfiles@ed65d557a130 laurigates/dotfiles@2c195d1f19ed
# refs: laurigates/dotfiles#442 laurigates/dotfiles#483
# added: 2026-11-29
# expires: 2027-05-29
#
# chezmoi never removes a target it ignores, so .chezmoiremove cannot clean
# these up. ~/nixos is removed only when it holds flake.nix (the repo's flake);
# any other ~/nixos is not ours and is left alone.
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

# targets: set the caller's t to the paths this migration owns.
targets() {
    t=("$HOME/renovate.json5" "$HOME/macos-settings.toml")
    if [ -f "$HOME/nixos/flake.nix" ]; then t+=("$HOME/nixos"); fi
}

migration_check() { local t; targets; found_paths "${t[@]}"; }
migration_apply() { local t; targets; remove_paths "${t[@]}"; }

migration_main "$@"
