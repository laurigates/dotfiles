# keys.just: API key lifecycle (imported by the global justfile).
#
# Keys live in personal Google Secret Manager and reach commands through fnox
# (ADR-0026). Behaviour and options are in the header of ~/scripts/api-keys.sh.

# In a Claude Code cloud session this tests the proxy's copy of each key.
# Test the stored API keys and flag any that expire within 14 days
[group: "keys"]
[positional-arguments]
key-check *names:
    @bash "$HOME/scripts/api-keys.sh" check "$@"

# Options, saved for the next rotation: --repos owner/a,owner/b (GitHub Actions
# secrets to update), --manual "where else to paste it". Also --expires DATE.
# Replace an API key everywhere it can be replaced: just -g key-rotate OPENAI_API_KEY
[group: "keys"]
[positional-arguments]
key-rotate name *options:
    @bash "$HOME/scripts/api-keys.sh" rotate "$@"
