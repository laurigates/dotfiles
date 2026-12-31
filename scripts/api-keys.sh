#!/usr/bin/env bash
# api-keys.sh: check and rotate the API keys fnox reads from personal Google
# Secret Manager (ADR-0026). Driven by `just -g key-check` and `just -g key-rotate`.
#
# Usage:
#   api-keys.sh check [NAME...]
#   api-keys.sh rotate NAME [--expires YYYY-MM-DD|none] [--repos owner/a,owner/b] [--manual TEXT]
#
# check   Calls each provider with the stored key. Exit 1 when a key is
#         rejected, missing, or expires within KEY_WARN_DAYS (14) days, or when
#         the test itself failed. UNTESTED (no provider_info entry) is not a
#         failure. In a Claude Code cloud session it sends no key,
#         so it tests the copy the session's proxy adds.
# rotate  Reads the new key from a hidden prompt (or stdin), tests it, stores it
#         as a new version, reads it back through fnox, sets it as a GitHub
#         Actions secret in --repos, then disables the older versions. A key the
#         provider rejects changes nothing. Re-running with the same key is safe.
#
# --repos and --manual (copies you update by hand) are saved with the expiry as
# annotations on the secret, so later rotations need only NAME, and the repo
# names stay out of this public repo. Key values are never printed or put in argv.
#
# A name is known when fnox declares it with provider "gsm", in config.toml or
# local.toml. Add a provider to provider_info below so its key can be tested.

set -euo pipefail

FNOX_DIR="${FNOX_CONFIG_DIR:-$HOME/.config/fnox}"
ADC="${KEY_ADC_FILE:-$HOME/.config/gcloud-personal/application_default_credentials.json}"
WARN_DAYS="${KEY_WARN_DAYS:-14}"

die() { echo "ERROR: $*" >&2; exit 1; }
usage() { sed -n '5,7p' "$0" | sed 's/^# *//' >&2; exit 2; }
in_cloud() { [[ "${CLAUDE_CODE_REMOTE:-}" == true ]]; }

# provider_info NAME: sets TEST_URL, HEADER (the text before the key), PAGE.
provider_info() {
  TEST_URL="" HEADER="" PAGE=""
  case "$1" in
    OPENAI_API_KEY)
      TEST_URL=https://api.openai.com/v1/models
      HEADER="Authorization: Bearer "
      PAGE=https://platform.openai.com/api-keys ;;
    GEMINI_API_KEY)
      TEST_URL=https://generativelanguage.googleapis.com/v1beta/models
      HEADER="x-goog-api-key: "
      PAGE=https://aistudio.google.com/apikey ;;
  esac
}

# declared: "NAME secret-id" for every fnox secret stored in Secret Manager.
declared() {
  local f
  for f in "$FNOX_DIR/config.toml" "$FNOX_DIR/local.toml"; do
    [[ -f "$f" ]] || continue
    sed -nE '/provider *= *"gsm"/s/^([A-Za-z_][A-Za-z0-9_]*) *=.*[{,] *value *= *"([^"]+)".*/\1 \2/p' "$f"
  done
}

secret_id() {
  local id
  id="$(declared | awk -v n="$1" '$1 == n { print $2; exit }')"
  [[ -n "$id" ]] || die "$1 is not a Secret Manager key. Add it to $FNOX_DIR/local.toml under [secrets]:
  $1 = { provider = \"gsm\", value = \"$(tr '[:upper:]_' '[:lower:]-' <<<"$1")\" }"
  printf '%s\n' "$id"
}

# test_key NAME VALUE: prints OK, REJECTED, FORBIDDEN, UNTESTED or ERROR(<status>).
# An empty VALUE sends no header. The key goes to curl on stdin, never in argv.
test_key() {
  local code config=""
  provider_info "$1"
  [[ -n "$TEST_URL" ]] || { echo UNTESTED; return; }
  [[ -z "$2" ]] || config="header = \"$HEADER$2\""
  code="$(curl -sS -m 20 -o /dev/null -w '%{http_code}' -K - "$TEST_URL" 2>/dev/null <<<"$config")" || code=network
  case "$code" in
    200) echo OK ;;
    400 | 401) echo REJECTED ;; # Gemini answers 400 to an invalid key
    403) echo FORBIDDEN ;;
    *) echo "ERROR($code)" ;;
  esac
}

need() {
  local c
  for c in "$@"; do command -v "$c" >/dev/null || die "$c not on PATH"; done
}

setup_gsm() {
  need fnox gcloud jq curl
  [[ -f "$ADC" ]] || die "$ADC not found. Create it with:
  CLOUDSDK_CONFIG=~/.config/gcloud-personal gcloud auth application-default login"
  export GOOGLE_APPLICATION_CREDENTIALS="$ADC" CLOUDSDK_AUTH_CREDENTIAL_FILE_OVERRIDE="$ADC"
  PROJECT="$(fnox get GSM_PROJECT)" && [[ -n "$PROJECT" ]] || die "GSM_PROJECT is not set in $FNOX_DIR/local.toml"
}

gsm() { gcloud secrets "$@" --project="$PROJECT" --quiet; }

# annotation JSON KEY
annotation() { jq -r --arg k "$2" '.annotations[$k] // ""' <<<"$1"; }

cmd_check() {
  local name id value meta expires result limit rc=0 names
  if in_cloud; then need curl; else setup_gsm; fi
  names="$*"
  [[ -n "$names" ]] || names="$(declared | cut -d' ' -f1 | sort -u | tr '\n' ' ')"
  [[ -n "${names// /}" ]] || die "no Secret Manager keys declared in $FNOX_DIR"
  limit="$(date -v+"$WARN_DAYS"d +%F 2>/dev/null || date -d "+$WARN_DAYS days" +%F)"

  printf '%-24s %-14s %s\n' KEY STATUS EXPIRES
  for name in $names; do
    id="$(secret_id "$name")" || exit 1
    if in_cloud; then
      result="$(test_key "$name" "")"
      expires="-"
    else
      value="$(fnox get "$name" 2>/dev/null)" || value=""
      if [[ -n "$value" ]]; then result="$(test_key "$name" "$value")"; else result=MISSING; fi
      meta="$(gsm describe "$id" --format=json 2>/dev/null)" || meta='{}'
      expires="$(annotation "$meta" expires)"
      expires="${expires:-not recorded}"
      if [[ "$expires" == [0-9]* && ! "$expires" > "$limit" && "$result" =~ ^(OK|UNTESTED)$ ]]; then result=EXPIRING; fi
    fi
    printf '%-24s %-14s %s\n' "$name" "$result" "$expires"
    case "$result" in OK | UNTESTED) ;; *) rc=1 ;; esac
  done
  unset value
  if in_cloud; then
    echo "Tested the copies this cloud session's proxy adds. Expiry dates show only on the Mac."
  fi
  if [[ "$rc" -ne 0 ]]; then echo "Rotate with: just -g key-rotate NAME"; fi
  return "$rc"
}

cmd_rotate() {
  local name="${1:-}" id key expires="" repos="" manual="" repos_set=0 manual_set=0
  local exists=1 meta err result current versions old v repo failed=""
  [[ -n "$name" && "$name" != -* ]] || usage
  shift
  while [[ $# -gt 0 ]]; do
    [[ $# -ge 2 ]] || usage
    case "$1" in
      --expires) expires="$2" ;;
      --repos) repos="$2" repos_set=1 ;;
      --manual) manual="$2" manual_set=1 ;;
      *) usage ;;
    esac
    shift 2
  done
  ! in_cloud || die "run this on your own machine: a cloud session has no access to Secret Manager"
  id="$(secret_id "$name")" || exit 1
  setup_gsm

  # Read the saved metadata first: a login problem should show before the prompt.
  if ! meta="$(gsm describe "$id" --format=json 2>&1)"; then
    err="$meta"
    [[ "$err" == *NOT_FOUND* ]] || die "cannot read $id: $err"
    meta="{}" exists=0
  fi
  [[ "$repos_set" -eq 1 ]] || repos="$(annotation "$meta" github-repos)"
  [[ "$manual_set" -eq 1 ]] || manual="$(annotation "$meta" manual)"
  [[ "$repos$manual" != *"|"* ]] || die "--repos and --manual cannot contain |"
  [[ -z "$repos" ]] || need gh

  provider_info "$name"
  if [[ -t 0 ]]; then
    [[ -z "$PAGE" ]] || echo "Create a key: $PAGE" >&2
    read -rsp "New $name (hidden): " key && echo >&2
    [[ -n "$expires" ]] || read -rp "Expires (YYYY-MM-DD, Enter for never): " expires
  else
    read -r key || [[ -n "$key" ]] || die "no key on stdin"
  fi
  expires="${expires:-none}"
  [[ "$expires" == none || "$expires" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || die "expiry must be YYYY-MM-DD or none"
  [[ "$key" =~ ^[A-Za-z0-9._-]+$ ]] || die "that does not look like an API key (empty, or has spaces or quotes)"

  result="$(test_key "$name" "$key")"
  case "$result" in
    OK) echo "✓ provider accepts the new key" ;;
    UNTESTED) echo "! no test known for $name; storing it untested" ;;
    *) die "provider test gave $result; nothing was changed" ;;
  esac

  current=""
  if [[ "$exists" -eq 0 ]]; then
    gsm create "$id" --replication-policy=automatic >/dev/null
  else
    current="$(fnox get "$name" 2>/dev/null)" || current=""
  fi
  if [[ "$current" == "$key" ]]; then
    echo "✓ already stored in Secret Manager"
  else
    printf %s "$key" | gsm versions add "$id" --data-file=- >/dev/null
    [[ "$(fnox get "$name")" == "$key" ]] || die "stored a new version of $id, but fnox still reads another value; older versions left enabled"
    echo "✓ stored in Secret Manager, and fnox reads it"
  fi
  gsm update "$id" --update-annotations="^|^expires=$expires|github-repos=$repos|manual=$manual" >/dev/null
  echo "✓ expiry recorded: $expires"

  for repo in ${repos//,/ }; do
    if printf %s "$key" | gh secret set "$name" --repo "$repo" >/dev/null; then
      echo "✓ GitHub Actions secret set in $repo"
    else
      failed="$failed $repo"
    fi
  done
  unset key current

  versions="$(gsm versions list "$id" --filter=state=ENABLED --sort-by=~createTime --format='value(name.basename())')"
  old="$(sed 1d <<<"$versions")"
  for v in $old; do
    gsm versions disable "$v" --secret="$id" >/dev/null
    echo "✓ disabled old version $v (still recoverable, not deleted)"
  done

  echo
  echo "By hand:"
  echo "  - Claude cloud environment: replace the key under Network secrets, then run"
  echo "    'just -g key-check $name' in a cloud session"
  [[ -z "$manual" ]] || echo "  - $manual"
  if [[ -z "$failed" ]]; then
    echo "  - Revoke the old key${PAGE:+: $PAGE}"
  else
    echo "  - Do not revoke the old key yet: it is still in use in$failed"
  fi
  echo "  - Restart programs that hold the old key, such as Claude Code's MCP servers"
  [[ -z "$failed" ]] || die "GitHub secret not set in:$failed. Run the same command again with the same key."
}

case "${1:-}" in
  check) shift; cmd_check "$@" ;;
  rotate) shift; cmd_rotate "$@" ;;
  -h | --help) sed -n '2,27p' "$0" | sed 's/^# \{0,1\}//' ;;
  *) usage ;;
esac
