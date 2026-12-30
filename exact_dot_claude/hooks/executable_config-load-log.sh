#!/usr/bin/env bash
# config-load-log.sh — record what this session actually loaded.
#
# Registered in modify_settings.json for SessionStart and InstructionsLoaded.
# Appends one line per event to ~/.cache/claude-config/<session_id>.tsv:
#   event <TAB> memory_type <TAB> load_reason <TAB> file_path
# `cloud-env loaded` reads it. A missing log means user hooks did not run.
# Prints nothing and always exits 0: it must never disturb a session.
set -uo pipefail

input="$(cat)"
command -v jq >/dev/null 2>&1 || exit 0
dir="${HOME}/.cache/claude-config"
id="$(jq -r '.session_id // empty' <<<"$input" 2>/dev/null)"
case "$id" in ''|*[!A-Za-z0-9_-]*) exit 0 ;; esac
mkdir -p "$dir" 2>/dev/null || exit 0

jq -r '[.hook_event_name // "-", .memory_type // "-", .load_reason // .source // "-", .file_path // "-"] | @tsv' \
  <<<"$input" >>"$dir/$id.tsv" 2>/dev/null

# Once per session, drop logs older than 30 days.
[ "$(jq -r '.hook_event_name // empty' <<<"$input" 2>/dev/null)" = SessionStart ] \
  && find "$dir" -name '*.tsv' -type f -mtime +30 -exec rm -f {} + 2>/dev/null
exit 0
