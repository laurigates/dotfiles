# Testing Requirements

## Test Tiers

| Tier | Command | When |
|------|---------|------|
| Lint | `mise run lint` or `just lint` | After every change |
| Shell | `mise run lint:shell` | After modifying shell scripts |
| Lua | `mise run lint:lua` | After modifying Neovim config |
| Actions | `mise run lint:actions` | After modifying workflows |
| Docs | `mise run lint:docs` | After renaming or moving files referenced by docs |
| Secrets | `gitleaks dir . --config .gitleaks.toml` | Before committing (also a pre-commit hook) |
| Full | `mise run test` | Before committing |
| gh-wrappers teeth | `mise run test:gh-wrappers-teeth` | After changing `private_dot_config/zsh/gh-wrappers.zsh` or its tests; runs the suite once per mutation, so not part of Full |
| Docker | `mise run docker` | For environment changes |

## Cloud Sessions

A claude.ai cloud session runs only what is on disk. `cloud-env bootstrap`
installs `zsh`, `shellcheck` and `column`, so the zsh suites, `tests/*.sh` and
plain `shellcheck` run there. `mise run lint` and `prek`/`pre-commit` download tools
from the GitHub API, which the session's repository scope answers with 403, so
they do not run; CI is their first run, and the report says they were not run
(#619).

## Linting Standards

- Shell scripts: shellcheck with `.shellcheckrc` config
- Lua (Neovim): luacheck with `.luacheckrc` config
- GitHub Actions: actionlint
- Lua formatting: stylua with `.stylua.toml`
- Secrets: gitleaks with `.gitleaks.toml`
- Pre-commit hooks: `prek run --all-files` (CI runs prek; `pre-commit run --all-files` reads the same config)

## Coverage Expectations

Shell scripts and config files — focus on linting compliance and smoke test passing rather than unit coverage.
