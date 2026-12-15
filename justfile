# justfile for dotfiles repository
# Serves as documentation for integration points and common operations
# Run `just` or `just --list` to see available recipes
#
# Recipes are organised into native `[group: …]` buckets so `just --list`
# renders them alongside the imported groups (plugins/claude/git). The section
# banners below mirror those groups for readers scanning the file directly.

set shell := ["bash", "-uc"]

# Which chezmoi source tree these recipes operate on.
#
# chezmoi's sourceDir is PINNED in ~/.config/chezmoi/chezmoi.toml and NOTHING in
# the environment overrides it — CHEZMOI_SOURCE_DIR and CHEZMOI_SOURCE are both
# ignored; only the --source flag takes effect. So a bare `chezmoi apply` run
# from a Claude Code worktree under .claude/worktrees/ silently applies MAIN's
# content, not the edits you are looking at. `git rev-parse --show-toplevel`
# resolves to the worktree root inside a worktree and to the checkout root
# otherwise, so one expression is correct from both.
chezmoi_src := `git rev-parse --show-toplevel 2>/dev/null || echo "$HOME/.local/share/chezmoi"`

# Claude plugins recipes (plugins-*) — single source of truth, also imported by
# the global ~/.user.justfile so `just -g plugins-*` works from any directory.
import 'private_dot_config/just/plugins.just'

# Claude Code setup recipes (mcp-*, claude-setup, settings-audit) — single
# source of truth, also imported by ~/.user.justfile so `just -g mcp-*` works
# from any directory.
import 'private_dot_config/just/claude.just'

# Neovim maintenance recipes (nvim-*) — audit configured plugins for staleness.
import 'private_dot_config/just/nvim.just'

# Default recipe - show help
[default]
help:
    @just --list --unsorted
    @echo ""
    @echo "{{YELLOW}}Integration Points:{{NORMAL}}"
    @echo "  • Chezmoi scripts: run_* files for automatic execution"
    @echo "  • Package management via Brewfile and mise"
    @echo "  • Neovim configuration in private_dot_config/nvim/"
    @echo "  • Shell configuration: Zsh (primary), Fish (experimental)"
    @echo "  • CI/CD pipeline in .github/workflows/smoke.yml"

# ─────────────────────────────────────────────────────────────────────────────
# Build & Development  →  group: chezmoi
# ─────────────────────────────────────────────────────────────────────────────

# Apply dotfiles configuration to system
[group: "chezmoi"]
apply target="":
    @echo "{{BLUE}}Applying dotfiles configuration...{{NORMAL}}"
    chezmoi --source "{{ chezmoi_src }}" apply {{ if target != "" { target } else { "" } }} -v

# Check what changes would be made (alias for status)
[group: "chezmoi"]
check: status

# Show differences between current state and dotfiles
[group: "chezmoi"]
diff:
    @echo "{{BLUE}}Showing configuration differences...{{NORMAL}}"
    chezmoi --source "{{ chezmoi_src }}" diff

# Show status of dotfiles vs current system state
[group: "chezmoi"]
status:
    @echo "{{BLUE}}Checking dotfiles status...{{NORMAL}}"
    chezmoi --source "{{ chezmoi_src }}" status

# Verify dotfiles configuration integrity
[group: "chezmoi"]
verify:
    @echo "{{BLUE}}Verifying configuration integrity...{{NORMAL}}"
    chezmoi --source "{{ chezmoi_src }}" verify .

# Drift = `chezmoi status` FIRST column M (target modified since chezmoi last
# wrote it). A second-column-only change is a pending SOURCE edit, NOT drift —
# keying on column 1 avoids flagging (and later reverting) un-applied source work.
# Non-template files: `chezmoi re-add` captures them. Templates: re-add SKIPS
# them, so they're listed for a manual `chezmoi merge`.
# Preview local target edits to capture back into source (read-only). [paths...]
[group: "chezmoi"]
capture-drift *targets:
    #!/usr/bin/env bash
    set -uo pipefail
    drift=$(chezmoi --source "{{ chezmoi_src }}" status {{targets}} 2>/dev/null | awk 'substr($0,1,1)=="M"{print substr($0,4)}')
    if [ -z "$drift" ]; then echo "{{GREEN}}No target drift — nothing to capture.{{NORMAL}}"; exit 0; fi
    plain=""; tmpl=""
    while IFS= read -r t; do
        [ -z "$t" ] && continue
        case "$(chezmoi --source "{{ chezmoi_src }}" source-path "$HOME/$t" 2>/dev/null || true)" in
            *.tmpl) tmpl+="    chezmoi merge ~/$t"$'\n' ;;
            *)      plain+="    ~/$t"$'\n' ;;
        esac
    done <<< "$drift"
    if [ -n "$plain" ]; then echo "{{BLUE}}Target edits re-add can capture:{{NORMAL}}"; printf '%s' "$plain"; fi
    if [ -n "$tmpl" ]; then echo "{{YELLOW}}Drifted templates — merge by hand (re-add skips these):{{NORMAL}}"; printf '%s' "$tmpl"; fi
    if [ -n "$plain" ]; then echo; echo "Capture non-templates: {{BOLD}}just capture-drift-apply{{NORMAL}} (append paths to scope)"; fi

# Passes the drifted paths EXPLICITLY to `chezmoi re-add` so a bare re-add can't
# also revert un-applied source edits. Skips templates (use `chezmoi merge`).
# Capture drifted non-template target edits into source via re-add. [paths...]
[group: "chezmoi"]
capture-drift-apply *targets:
    #!/usr/bin/env bash
    set -euo pipefail
    drift=$(chezmoi --source "{{ chezmoi_src }}" status {{targets}} 2>/dev/null | awk 'substr($0,1,1)=="M"{print substr($0,4)}')
    paths=()
    while IFS= read -r t; do
        [ -z "$t" ] && continue
        case "$(chezmoi --source "{{ chezmoi_src }}" source-path "$HOME/$t" 2>/dev/null || true)" in
            *.tmpl) ;;
            *) paths+=("$HOME/$t") ;;
        esac
    done <<< "$drift"
    if [ ${#paths[@]} -eq 0 ]; then echo "{{GREEN}}No non-template target drift to capture.{{NORMAL}}"; exit 0; fi
    echo "{{BLUE}}Capturing into source via re-add:{{NORMAL}}"; printf '  %s\n' "${paths[@]}"
    chezmoi --source "{{ chezmoi_src }}" re-add "${paths[@]}"
    echo "{{GREEN}}Done.{{NORMAL}} Drifted templates still need {{BOLD}}chezmoi merge{{NORMAL}} — see {{BOLD}}just capture-drift{{NORMAL}}."

# ─────────────────────────────────────────────────────────────────────────────
# Testing  →  group: test
# ─────────────────────────────────────────────────────────────────────────────

# Run all tests (linting + smoke test in Docker)
[group: "test"]
test: lint smoke

# The lint recipes delegate to the mise tasks of the same name, which are the
# one implementation: they fail when a linter is missing or finds something,
# lint only tracked files, and are covered by tests/test-mise-tasks.sh (#439).
# Do not re-implement a check here: a recipe that warns and exits 0 when its
# tool is missing is indistinguishable from a clean tree.

# Run all linters as used in CI
[group: "test"]
lint:
    @echo "{{BLUE}}Running all linters via mise...{{NORMAL}}"
    @mise run lint

# Lint shell scripts with shellcheck
[group: "test"]
lint-shell:
    @echo "{{BLUE}}Running shellcheck via mise...{{NORMAL}}"
    @mise run lint:shell

# Lint Neovim Lua configuration
[group: "test"]
lint-lua:
    @echo "{{BLUE}}Running luacheck via mise...{{NORMAL}}"
    @mise run lint:lua

# Lint GitHub Actions workflows
[group: "test"]
lint-actions:
    @echo "{{BLUE}}Running actionlint via mise...{{NORMAL}}"
    @mise run lint:actions

# Check docs for dangling repo-relative references
[group: "test"]
lint-docs:
    @echo "{{BLUE}}Checking doc references via mise...{{NORMAL}}"
    @mise run lint:docs

# Run the .pre-commit-config.yaml hooks on all files (prek, else pre-commit)
[group: "test"]
pre-commit:
    @echo "{{BLUE}}Running pre-commit hooks...{{NORMAL}}"
    @if command -v prek >/dev/null 2>&1; then \
        prek run --all-files; \
    elif command -v pre-commit >/dev/null 2>&1; then \
        pre-commit run --all-files; \
    else \
        echo "{{YELLOW}}Warning: neither prek nor pre-commit is installed{{NORMAL}}"; \
    fi

# Run full smoke test in Docker (reproduces CI)
[group: "test"]
smoke:
    @echo "{{BLUE}}Running smoke test in Docker...{{NORMAL}}"
    docker compose up --build --exit-code-from smoke smoke

# Run lint stage only in Docker
[group: "test"]
smoke-lint:
    @echo "{{BLUE}}Running lint stage in Docker...{{NORMAL}}"
    docker compose run --rm smoke lint

# Run build stage only in Docker
[group: "test"]
smoke-build:
    @echo "{{BLUE}}Running build stage in Docker...{{NORMAL}}"
    docker compose run --rm smoke build

# Start interactive shell for debugging smoke test failures
[group: "test"]
smoke-shell:
    @echo "{{BLUE}}Starting interactive smoke test shell...{{NORMAL}}"
    docker compose run --rm smoke-shell

# Clean up smoke test Docker resources
[group: "test"]
smoke-clean:
    @echo "{{BLUE}}Cleaning up smoke test containers...{{NORMAL}}"
    docker compose down --rmi local --volumes --remove-orphans

# Run CI checks locally
[group: "test"]
ci: lint
    @echo "{{BLUE}}Running CI checks locally...{{NORMAL}}"
    @echo "{{GREEN}}All CI checks completed{{NORMAL}}"

# ─────────────────────────────────────────────────────────────────────────────
# Environment Setup  →  group: setup
# ─────────────────────────────────────────────────────────────────────────────

# Complete initial environment setup
[group: "setup"]
setup: setup-brew setup-mise setup-nvim

# Install/update Homebrew packages
[group: "setup"]
setup-brew:
    @echo "{{BLUE}}Setting up Homebrew packages...{{NORMAL}}"
    @if [ -f Brewfile ]; then \
        brew bundle install --file=Brewfile; \
        brew cleanup; \
    else \
        echo "{{RED}}Error: Brewfile not found{{NORMAL}}"; \
        exit 1; \
    fi

# Install mise tool versions
[group: "setup"]
setup-mise:
    @echo "{{BLUE}}Setting up mise tools...{{NORMAL}}"
    @if command -v mise >/dev/null 2>&1; then \
        mise install; \
    else \
        echo "{{YELLOW}}Warning: mise not installed{{NORMAL}}"; \
    fi

# Install/update Neovim plugins and LSP tools (also the nvim step of `update`)
[group: "setup"]
setup-nvim:
    @echo "{{BLUE}}Setting up Neovim plugins...{{NORMAL}}"
    @if command -v nvim >/dev/null 2>&1; then \
        nvim --headless "+Lazy! sync" "+lua require('lazy').load({plugins={'mason.nvim'}})" "+MasonUpdate" +qa; \
    else \
        echo "{{YELLOW}}Warning: neovim not installed{{NORMAL}}"; \
    fi

# ─────────────────────────────────────────────────────────────────────────────
# Utilities & Maintenance  →  group: maintain
# ─────────────────────────────────────────────────────────────────────────────

# Update all tools and packages (nvim step reuses setup-nvim: Lazy sync + MasonUpdate)
[group: "maintain"]
update: update-claude-completion setup-nvim
    @echo "{{BLUE}}Updating all tools and packages...{{NORMAL}}"
    @echo "{{GREEN}}Updating Homebrew...{{NORMAL}}"
    @if command -v brew >/dev/null 2>&1; then \
        brew update && brew upgrade && brew cleanup; \
    else \
        echo "{{YELLOW}}Warning: brew not found{{NORMAL}}"; \
    fi
    @echo "{{GREEN}}Updating mise tools...{{NORMAL}}"
    @if command -v mise >/dev/null 2>&1; then \
        mise upgrade; \
    else \
        echo "{{YELLOW}}Warning: mise not found{{NORMAL}}"; \
    fi
    @echo "{{GREEN}}Updating uv tool packages...{{NORMAL}}"
    @if command -v uv >/dev/null 2>&1; then \
        uv tool upgrade --all; \
    else \
        echo "{{YELLOW}}Warning: uv not found{{NORMAL}}"; \
    fi

# Bump all tools to latest versions across all package managers
[group: "maintain"]
bump:
    @echo "{{BLUE}}🚀 Bumping all tools to latest versions...{{NORMAL}}"
    BUMP=1 chezmoi apply
    @echo "{{GREEN}}✅ Bump complete!{{NORMAL}}"

# One-off per-machine cleanups chezmoi apply cannot do (deleting ignored
# targets, uninstalling retired tools, unloading retired LaunchAgents). Each is
# a script in migrations/ traced to its commit and issue; see migrations/README.md.
# List pending per-machine migrations (read-only)
[group: "maintain"]
migrations:
    @migrations/migrate.sh list

# Describe each pending per-machine migration and prompt y/n/s
[group: "maintain"]
migrate:
    @migrations/migrate.sh run

# Update Claude CLI zsh completion
[group: "maintain"]
update-claude-completion:
    @echo "{{BLUE}}Updating Claude CLI completion...{{NORMAL}}"
    @if [ -x "./scripts/generate-claude-completion-simple.sh" ]; then \
        ./scripts/generate-claude-completion-simple.sh; \
    else \
        echo "{{YELLOW}}Warning: Claude completion generator not found{{NORMAL}}"; \
    fi

# Clean up temporary files and caches
[group: "maintain"]
clean:
    @echo "{{BLUE}}Cleaning up...{{NORMAL}}"
    @if command -v brew >/dev/null 2>&1; then \
        echo "{{GREEN}}Cleaning Homebrew cache...{{NORMAL}}"; \
        brew cleanup; \
    fi
    @echo "{{GREEN}}Removing temporary files...{{NORMAL}}"
    @find . -name "*.tmp" -delete 2>/dev/null || true
    @find . -name ".DS_Store" -delete 2>/dev/null || true

# Delegates to the mise task: the ripgrep fallback this recipe had matched every
# variable named token or key and could not fail, and a missing gitleaks only
# warned (#439).
# Scan for secrets in repository
[group: "maintain"]
secrets:
    @echo "{{BLUE}}Scanning for secrets via mise...{{NORMAL}}"
    @mise run security:scan
    @echo "{{GREEN}}Secret scan complete (no leaks){{NORMAL}}"

# Display terminal color capabilities
[private]
colors:
    @echo "{{BLUE}}Displaying terminal colors...{{NORMAL}}"
    @awk -v term_cols="${width:-$(tput cols)}" 'BEGIN{ \
        s="  "; \
        for (colnum = 0; colnum<term_cols; colnum++) { \
            r = 255-(colnum*255/term_cols); \
            g = (colnum*510/term_cols); \
            b = (colnum*255/term_cols); \
            if (g>255) g = 510-g; \
            printf "\033[48;2;%d;%d;%dm", r,g,b; \
            printf "\033[38;2;%d;%d;%dm", 255-r,255-g,255-b; \
            printf "%s\033[0m", substr(s,colnum%2+1,1); \
        } \
        printf "\033[1mbold\033[0m\n"; \
        printf "\033[3mitalic\033[0m\n"; \
        printf "\033[3m\033[1mbold italic\033[0m\n"; \
        printf "\033[4munderline\033[0m\n"; \
        printf "\033[9mstrikethrough\033[0m\n"; \
        printf "\033[31mred text\033[0m\n"; \
    }'

# ─────────────────────────────────────────────────────────────────────────────
# Documentation, Development & Information  →  group: info
# ─────────────────────────────────────────────────────────────────────────────

# Open documentation
[group: "info"]
docs:
    @echo "{{BLUE}}Available documentation:{{NORMAL}}"
    @echo "  README.md - Repository overview"
    @echo "  CLAUDE.md - AI assistant guidance"
    @echo "  docs/ - Detailed documentation"

# Start development environment
[group: "info"]
dev: status
    @echo "{{BLUE}}Starting development environment...{{NORMAL}}"
    @echo "{{GREEN}}Development environment ready{{NORMAL}}"
    @echo "{{YELLOW}}Run 'just apply' to apply changes{{NORMAL}}"

# Edit dotfiles configuration
[group: "info"]
edit:
    @echo "{{BLUE}}Opening dotfiles for editing...{{NORMAL}}"
    @if command -v nvim >/dev/null 2>&1; then \
        nvim .; \
    elif command -v code >/dev/null 2>&1; then \
        code .; \
    else \
        echo "{{YELLOW}}No preferred editor found, please edit manually{{NORMAL}}"; \
    fi

# Show system and tool information
[group: "info"]
info:
    @echo "{{BLUE}}System Information:{{NORMAL}}"
    @echo "OS: $(uname -s) $(uname -r)"
    @echo "Architecture: $(uname -m)"
    @echo "Shell: $SHELL"
    @echo ""
    @echo "{{BLUE}}Tool Versions:{{NORMAL}}"
    @echo -n "chezmoi: "; chezmoi --version 2>/dev/null || echo "not installed"
    @echo -n "brew: "; brew --version 2>/dev/null | head -1 || echo "not installed"
    @echo -n "mise: "; mise --version 2>/dev/null || echo "not installed"
    @echo -n "nvim: "; nvim --version 2>/dev/null | head -1 || echo "not installed"
    @echo -n "git: "; git --version 2>/dev/null || echo "not installed"
    @echo -n "just: "; just --version 2>/dev/null || echo "not installed"

# Diagnose common issues
[group: "info"]
doctor:
    @echo "{{BLUE}}Running diagnostics...{{NORMAL}}"
    @echo ""
    @echo "{{BLUE}}Required Tools:{{NORMAL}}"
    @for tool in chezmoi git zsh mise just; do \
        if command -v $tool >/dev/null 2>&1; then \
            echo "  {{GREEN}}✓{{NORMAL}} $tool"; \
        else \
            echo "  {{RED}}✗{{NORMAL}} $tool (not installed)"; \
        fi \
    done
    @echo ""
    @echo "{{BLUE}}Optional Tools:{{NORMAL}}"
    @for tool in nvim brew fish shellcheck luacheck actionlint prek pre-commit gitleaks rg fd; do \
        if command -v $tool >/dev/null 2>&1; then \
            echo "  {{GREEN}}✓{{NORMAL}} $tool"; \
        else \
            echo "  {{YELLOW}}○{{NORMAL}} $tool (not installed)"; \
        fi \
    done
    @echo ""
    @echo "{{BLUE}}Chezmoi Status:{{NORMAL}}"
    @if chezmoi verify . 2>/dev/null; then \
        echo "  {{GREEN}}✓{{NORMAL}} Configuration verified"; \
    else \
        echo "  {{YELLOW}}!{{NORMAL}} Configuration has uncommitted changes"; \
    fi
    @if [ -d ~/.local/share/chezmoi/.git ]; then \
        echo "  {{GREEN}}✓{{NORMAL}} Source directory is a git repo"; \
    else \
        echo "  {{YELLOW}}!{{NORMAL}} Source directory is not a git repo"; \
    fi
    @echo ""
    @echo "{{BLUE}}Environment:{{NORMAL}}"
    @if [ -n "$MISE_SHELL" ]; then \
        echo "  {{GREEN}}✓{{NORMAL}} mise is activated"; \
    else \
        echo "  {{YELLOW}}!{{NORMAL}} mise is not activated (run: eval \"\$(mise activate bash)\")"; \
    fi
    @if command -v fnox >/dev/null && [ -f ~/.config/fnox/config.toml ]; then \
        echo "  {{GREEN}}✓{{NORMAL}} fnox configured (API tokens from the OS keychain)"; \
    else \
        echo "  {{YELLOW}}○{{NORMAL}} fnox not set up (docs/adrs/0026-api-tokens-in-os-keychain-via-fnox.md)"; \
    fi
    @if [ -f ~/.api_tokens ]; then \
        echo "  {{YELLOW}}!{{NORMAL}} ~/.api_tokens still exists; migrate with scripts/migrate-api-tokens-to-fnox.sh, then delete it"; \
    fi
