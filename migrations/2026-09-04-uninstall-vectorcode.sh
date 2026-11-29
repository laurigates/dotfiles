#!/usr/bin/env bash
# description: Uninstall vectorcode (uv tool and mise pipx), removed from the dotfiles
# os: any
# commit: laurigates/dotfiles@a0a3eb206650
# refs: laurigates/dotfiles#402
# added: 2026-11-29
# expires: 2027-05-29
#
# It was installed by two managers. Removing only the uv copy leaves the
# binaries resolvable through mise's shims, so both copies go.
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

migration_check() {
    local rc=1
    if uv_tool_installed vectorcode; then echo "uv tool vectorcode"; rc=0; fi
    if mise_tool_installed pipx:vectorcode; then echo "mise pipx:vectorcode"; rc=0; fi
    return $rc
}

migration_apply() {
    if uv_tool_installed vectorcode; then uv tool uninstall vectorcode; fi
    if mise_tool_installed pipx:vectorcode; then mise uninstall --all pipx:vectorcode; fi
}

migration_main "$@"
