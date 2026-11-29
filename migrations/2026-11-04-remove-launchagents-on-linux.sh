#!/usr/bin/env bash
# description: Delete the macOS LaunchAgent plists (noTunes, kitty-snapshot, reclaim) that chezmoi wrote to ~/Library on Linux before Library/ was ignored there
# os: linux
# commit: laurigates/dotfiles@7810678de292
# refs: laurigates/dotfiles#543 laurigates/dotfiles#561
# added: 2026-11-29
# expires: 2027-05-29
#
# Linux only: on macOS these plists are managed and loaded, so they must stay.
# There is no launchd on Linux, so nothing is loaded and nothing needs
# unloading. These three are the plists in Library/LaunchAgents/ when #561
# merged; downloads-tidy was added after the ignore and never reached Linux.
# ~/Library/LaunchAgents and ~/Library are removed only once empty.
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

LA="$HOME/Library/LaunchAgents"
plists=("$LA/com.lgates.notunes.plist" "$LA/com.lgates.kitty-snapshot.plist" "$LA/com.lgates.reclaim.plist")

migration_check() { found_paths "${plists[@]}"; }
migration_apply() {
    remove_paths "${plists[@]}"
    rmdir_if_empty "$LA" "$HOME/Library"
}

migration_main "$@"
