# My Dotfiles

[![Smoke Test CI](https://github.com/laurigates/dotfiles/workflows/Smoke%20Test%20CI/badge.svg)](https://github.com/laurigates/dotfiles/actions/workflows/smoke.yml)
[![SBOM Generation](https://github.com/laurigates/dotfiles/workflows/SBOM%20Generation/badge.svg)](https://github.com/laurigates/dotfiles/actions/workflows/sbom.yml)
[![Link Checker](https://github.com/laurigates/dotfiles/workflows/Link%20Checker/badge.svg)](https://github.com/laurigates/dotfiles/actions/workflows/link-checker.yml)
[![Performance Benchmarks](https://github.com/laurigates/dotfiles/workflows/Performance%20Benchmarks/badge.svg)](https://github.com/laurigates/dotfiles/actions/workflows/benchmarks.yml)
[![Test Coverage](https://github.com/laurigates/dotfiles/workflows/Test%20Coverage/badge.svg)](https://github.com/laurigates/dotfiles/actions/workflows/coverage.yml)

## Overview

This repository contains my personal dotfiles, managed using [chezmoi](https://www.chezmoi.io/). It sets up my development environment, including configurations for Zsh, Neovim, Git, and various development tools. Tool versions are managed using [mise-en-place](https://mise.jdx.dev/).

## Installation

1.  **Install chezmoi:** Follow the instructions on the [chezmoi installation guide](https://www.chezmoi.io/install/).
2.  **Initialize chezmoi with this repository:**
    ```bash
    chezmoi init https://github.com/laurigates/dotfiles.git
    ```
3.  **Review the changes:** Check which files chezmoi plans to create or modify.
    ```bash
    chezmoi diff
    ```
4.  **Apply the changes:**
    ```bash
    chezmoi apply -v
    ```

## Tool Management with mise-en-place

This setup uses [mise-en-place](https://mise.jdx.dev/) (formerly `rtx`) to manage development tool versions (like Node.js, Python, Go, etc.).

- Tool versions are defined in the `.config/mise/config.toml` file (managed by chezmoi).
- After cloning or updating the dotfiles, run `mise install` in your shell to install the specified tool versions.
- `mise` automatically activates the correct tool versions when you enter a directory containing a `mise.toml` or `.tool-versions` file.

## Claude Code Plugins 🔌

This repository includes **Claude Code plugins** for easy installation and management of AI agents and slash commands.

### Quick Start

```bash
# Add the marketplace
claude /plugin marketplace add laurigates/claude-plugins

# Install and enable all plugins via justfile
just plugins-install
just plugins-enable
```

Or install individually:

```bash
claude plugin install git-plugin@laurigates-claude-plugins
```

### Bulk Plugin Management

```bash
just plugins-install     # Install all plugins from marketplace
just plugins-enable      # Enable all installed plugins
just plugins-update      # Update all plugins to latest
just plugins-reinstall   # Full cycle: uninstall → install → enable
just plugins-list        # Show installed plugins and status
```

📖 **Full guide**: See [CLAUDE.md](./CLAUDE.md) for complete documentation.

## AI Tools & MCP Configuration

MCP (Model Context Protocol) servers are managed **per-project** via each project's `.mcp.json`. A curated registry of available servers lives in `.chezmoidata.toml` under `[mcp_servers]`. Nothing installs from it globally, so a server adds context only to the projects that install it.

### MCP Server Configuration

The `[mcp_servers]` registry in `.chezmoidata.toml` records each server's metadata:

- **Mark servers for cleanup**: `enabled = true` selects which servers `cleanup-mcp-servers.sh` removes; it does not turn a server on
- **Add new servers**: Create a new `[mcp_servers.name]` section with required fields
- **Configure options**: `scope`, `command`, `args`, and optional `transport`

Example configuration:

```toml
[mcp_servers.my-server]
  enabled = false
  scope = "project"
  command = "npx"
  args = ["-y", "my-mcp-package"]
  transport = "stdio"  # optional
```

**Installing servers into a project**: run the `/configure-mcp` command for interactive, project-scoped selection — it writes the chosen servers to that project's `.mcp.json`.

**Pruning user scope on an existing machine**: `~/.claude.json` keeps whatever was once added with `-s user`. `just -g mcp-user-prune` lists each user-scope server as KEEP (remote http/sse, not localhost) or REMOVE, and `--apply` removes the REMOVE set; close other Claude Code sessions first (ADR-0008, #646).

**Removing servers** (WARNING: disrupts active Claude sessions):

```bash
./cleanup-mcp-servers.sh  # Run only when no Claude sessions are active
```

> **Note**: `cleanup-mcp-servers.sh` removes only the registry entries marked `enabled = true`, each from its configured scope; with every entry `enabled = false` it removes nothing. Run it only when no Claude Code sessions are active. Afterwards, reinstall per-project with `/configure-mcp`.

## Claude Code Configuration

Plugins are managed externally in [laurigates/claude-plugins](https://github.com/laurigates/claude-plugins). See the [Claude Code Plugins](#claude-code-plugins-) section above for installation.

Two `.claude`-shaped trees live in this repo:

- `exact_dot_claude/` is the chezmoi source for the user-global `~/.claude/` directory, with chezmoi's exact-match semantics (orphaned files auto-removed). Run `chezmoi apply -v ~/.claude` after editing it.
- `.claude/` at the repo root is project-scoped config for working inside this repo. It is tracked in plain git; `chezmoi apply` does not touch it.

Full guide: See [CLAUDE.md](./CLAUDE.md)

### Skills

Project-scoped skills in `.claude/skills/` provide contextual guidance when working in this repo:

- **chezmoi-expert** - Dotfiles management, templates, cross-platform configs
- **neovim-configuration** - Lua config, plugin management, LSP setup
- **obsidian-bases** - Obsidian Bases database feature for YAML-based views

User-global skills are sourced from `exact_dot_claude/skills/` and applied to `~/.claude/skills/`. Skills activate automatically based on your work context. See [CLAUDE.md](./CLAUDE.md) for details.

## Further Documentation

- [Components and Workflow Tools](./docs/components.md) - Detailed breakdown of tools and components
- [Platform Specific Notes](./docs/platform_specific.md)
- [Pop!_OS Boot](./docs/pop-os-boot/README.md) - rEFInd entry, initramfs compression, boot timing
- [Container Testing](./docs/container_testing.md)
- [Debugging Guide](./docs/debugging.md)
- [Verifying Environment Setup](./docs/verifying_environment.md)
