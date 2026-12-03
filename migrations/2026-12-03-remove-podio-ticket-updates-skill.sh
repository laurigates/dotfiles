#!/usr/bin/env bash
# description: Delete ~/.claude/skills/podio-ticket-updates; the canonical copy is FVH-scoped in repos-claude-config, and skills/ is not exact_, so chezmoi leaves the old copy
# os: any
# commit: laurigates/repos-claude-config@432f5949750e
# refs: laurigates/repos-claude-config#156
# added: 2026-12-03
# expires: 2027-06-03
#
# Until it is gone, sessions under ~/repos/ForumViriumHelsinki list two
# podio-ticket-updates skills, and others load the stale user-level copy
# without the ticket format from repos-claude-config#155.
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

SKILL="$HOME/.claude/skills/podio-ticket-updates"

migration_check() { found_paths "$SKILL"; }
migration_apply() { remove_paths "$SKILL"; }

migration_main "$@"
