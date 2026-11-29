#!/usr/bin/env bash
# description: Delete ~/.claude/skills/kitty-show-image, replaced by kitty-plugin:kitty-show-image; skills/ is not exact_, so chezmoi leaves the old copy
# os: any
# commit: laurigates/dotfiles@8ef030f4e5fa
# refs: laurigates/dotfiles#575 laurigates/dotfiles#603
# added: 2026-11-29
# expires: 2027-05-29
#
# Until it is gone, two kitty-show-image skills are listed in Claude Code.
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

SKILL="$HOME/.claude/skills/kitty-show-image"

migration_check() { found_paths "$SKILL"; }
migration_apply() { remove_paths "$SKILL"; }

migration_main "$@"
