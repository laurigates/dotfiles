# Per-machine migrations

One-off cleanups that `chezmoi apply` cannot do, run once on each machine:
deleting a target chezmoi now ignores (chezmoi never removes an ignored
target), uninstalling a tool dropped from an install list (the install scripts
only add), unloading a retired LaunchAgent. Before this directory they lived as
"on each machine, run …" lines in PR bodies and issues, and got lost.

```sh
just migrations   # list what is pending on this machine (read-only)
just migrate      # describe each pending one and prompt y/n/s
```

Output is coloured on a terminal and plain when piped; `NO_COLOR=1` turns
colour off, `FORCE_COLOR=1` forces it on. Migrations print results with
`ok` / `err` from `lib.sh` so theirs match.

`chezmoi apply` prints one line when something is pending
(`run_after_90-pending-migrations.sh.tmpl`).

At the prompt: `y` applies and records it, `n` records a decline so this
machine is not asked again, `s` or Enter skips it until next time. The record
is `${XDG_STATE_HOME:-~/.local/state}/dotfiles/migrations.tsv` (id, status,
date), one per machine and not versioned.

## A migration

One script per migration, `YYYY-MM-DD-<slug>.sh`, dated by the commit that
required it. The header traces it and scopes it:

```bash
#!/usr/bin/env bash
# description: One line shown at the prompt: what is removed and why
# os: any            # any | darwin | linux
# commit: laurigates/dotfiles@<sha>   # the change that made the step necessary
# refs: laurigates/dotfiles#<issue> laurigates/dotfiles#<pr>
# added: 2026-11-29  # when the migration was written
# expires: 2027-05-29  # added + 6 months
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

migration_check() { found_paths "$HOME/stray-file"; }
migration_apply() { remove_paths "$HOME/stray-file"; }

migration_main "$@"
```

- `check` prints what is left and exits 0, or exits 1 when there is nothing to
  do. It is read-only and fast, because the apply nudge runs every check.
- `apply` is idempotent and does only what `check` reported.
- `commit` and `refs` take several space-separated values; a migration for
  another repo (repos-claude-config's LaunchAgents) names that repo.
- `lib.sh` has the shared helpers: `found_paths`, `remove_paths`,
  `rmdir_if_empty`, `uv_tool_installed`, `mise_tool_installed`,
  `launch_agent_loaded`.

The runner offers a migration only when its `os` matches, it has not expired,
the state file has no record of it, and `check` exits 0, so a machine that
never had the leftover is never asked.

When a PR leaves a per-machine step, add the migration in the same PR, with
a test case in `tests/test-migrations.sh`.

## Pruning

Each migration expires six months after it is added. After that date the
runner no longer offers it, and `tests/test-migrations.sh` fails until the
script is deleted from this directory, so none is kept forever. A machine
that has not run it by then gets the step by hand from the linked issue.
State rows for deleted migrations are inert.
