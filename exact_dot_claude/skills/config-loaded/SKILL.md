---
name: config-loaded
description: Verify which of Lauri's Claude config this session really loaded (user CLAUDE.md, rules, hooks, skills, plugins) against what this surface should load. Use when asked "is my config loaded", "are my dotfiles used here", or when a rule or hook seems to be missing in a cloud session or project thread.
---

# Config Loaded

Files on disk do not prove a session loaded them. `cloud-env loaded` compares
expected, on disk and loaded. It needs your view of your own context for the
parts no script can see.

1. **Before opening any file**, collect tokens from the context you already have:
   - each word after `Config marker:` in your instructions. Do not read or grep
     for them: a marker found in a file proves nothing. None visible is a valid
     answer.
   - each distinct plugin prefix in your skill list (`git-plugin:…` gives
     `git-plugin`)
   - each skill in that list without a prefix
2. Probe plugin hooks with exactly this Bash command. `hooks-plugin` rejects it
   where plugin hooks run:

   ```sh
   timeout 5 echo config-probe
   ```

   Rejected: add `plugin-hook-blocked`. Printed `config-probe`: add
   `plugin-hook-silent`.
3. Run it with every token, space-separated:

   ```sh
   ~/.local/bin/cloud-env loaded --seen "TOKEN TOKEN ..."
   ```

4. Report the table. `known gap` means the surface does not load it, whatever is
   on disk. `FAIL` means it should have loaded. Exit codes: 0 as expected,
   1 something expected is missing, 3 not enough evidence.

Repo `CLAUDE.md` and rules have no marker: name the ones in your context by
their path headings, and say that this part is your own reading.

In a terminal, `/context`, `/memory` and `/hooks` show the same directly.

| Surface | User CLAUDE.md, rules | Hooks | User skills, plugins |
|---|---|---|---|
| Local terminal | yes | yes | yes |
| Cloud session | yes, per the docs | untested | untested |
| Project thread | no | no | yes |
| Project chat | no | no | no: no dotfiles there, this skill included |

The table's source is `expected()` in `cloud-env`; change both together.
