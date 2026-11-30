#!/usr/bin/env bash
# description: Uninstall the retired telegram-send (uv tool and mise pipx) and delete its config files, which hold a bot token and chat id
# os: any
# commit: laurigates/dotfiles@ab2f6e003898
# refs: laurigates/dotfiles#517 laurigates/dotfiles#597 laurigates/dotfiles#605
# added: 2026-11-29
# expires: 2027-05-29
#
# telegram-send-file replaced it. The install lists only add tools, so a
# machine that had it keeps it (#597 item 6). It was installed twice, by uv
# and by mise's pipx backend; both copies go.
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

confs=("$HOME/.config/telegram-send.conf" "$HOME/Library/Application Support/telegram-send.conf")

migration_check() {
    local rc=1
    if uv_tool_installed telegram-send; then echo "uv tool telegram-send"; rc=0; fi
    if mise_tool_installed pipx:telegram-send; then echo "mise pipx:telegram-send"; rc=0; fi
    found_paths "${confs[@]}" && rc=0
    return $rc
}

migration_apply() {
    if uv_tool_installed telegram-send; then uv tool uninstall telegram-send; fi
    if mise_tool_installed pipx:telegram-send; then mise uninstall --all pipx:telegram-send; fi
    remove_paths "${confs[@]}"
}

migration_main "$@"
