window.BENCHMARK_DATA = {
  "lastUpdate": 1796030634781,
  "repoUrl": "https://github.com/laurigates/dotfiles",
  "entries": {
    "Benchmark": [
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "43fd03dc0ff5c66d653a5fc2adb0e30f8f33b33d",
          "message": "fix(ci): point setup-homebrew at main, not the deleted master branch (#430)\n\n## What\n\nRepoint `Homebrew/actions/setup-homebrew` from `@master` to `@main` in\n`smoke.yml` (two jobs), `coverage.yml`, `sbom.yml` and `claude.yml`.\n\n## Why\n\nHomebrew/actions renamed its default branch to `main` and deleted\n`master`. Every job pinned to `@master` now fails during action\nresolution, before a single step runs:\n\n```\n##[error]Unable to resolve action `Homebrew/actions@master`, unable to find version `master`\n```\n\nThat is the entire cause of the three red checks on every recent PR —\nLinters, Generate SBOM, Generate Coverage Report. #426 was merged over\nexactly these three, and #428 currently carries the same set.\n\n`benchmarks.yml` already pointed at `@main` and stayed green throughout,\nwhich is the control that separates \"the action ref is stale\" from \"the\nrepo's checks are broken\".\n\n## Verification\n\n`gh api repos/Homebrew/actions --jq .default_branch` returns `main`, and\nthe branch listing contains only `main`. `actionlint` exits 0 on the\nedited tree. All four workflows trigger on `pull_request`, so this PR's\nown checks exercise the fixed refs.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01M3uSDgzvBymKnJWgmMy8u1\n\nCo-authored-by: Claude Opus 5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-21T09:15:07+03:00",
          "tree_id": "34fc073f035cb2090e4d251a00eab2d14e1908bc",
          "url": "https://github.com/laurigates/dotfiles/commit/43fd03dc0ff5c66d653a5fc2adb0e30f8f33b33d"
        },
        "date": 1790053484842,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.0057703449533333335,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00126368534,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.00099338154,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.00806625634,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0740ac28b26d237e81b2f0ccf6febcb483f5af9f",
          "message": "refactor(claude): promote four zsh rules into tools-plugin:zsh-gotchas (#431)\n\n## What\n\nReplace four always-loaded zsh rules with one pointer stub, and record\nthe measurement in the budget script's ledger.\n\n```\nexact_dot_claude/rules/zsh-colon-modifiers-after-variables.md   2,123  deleted\nexact_dot_claude/rules/zsh-equals-expansion.md                  1,846  deleted\nexact_dot_claude/rules/zsh-no-word-splitting.md                 2,455  deleted\nexact_dot_claude/rules/zsh-special-variables-path.md            2,819  deleted\nexact_dot_claude/rules/zsh-gotchas.md                           1,486  new stub\n```\n\nFull content moves to `tools-plugin:zsh-gotchas` —\nlaurigates/claude-plugins#2709, which must merge first.\n\n## Why\n\n#428 took the always-loaded surface to **105,649 of 104,000**, so\n`origin/main` is currently red on the `claude-context-budget` pre-commit\nhook (`Linters` job in Smoke Test CI). The three options were bump,\ndistil in place, or promote.\n\n`tests/test-claude-context-budget.sh`'s own ledger argues against the\nbump: it records the 2026-08-09 entry as justified \"on a premise that\nwas false\", and the 2026-09-12 entry as deferring 6,091 bytes of\nuntriaged debt with `NO cleanup is claimed here`. This PR repays that\ndebt rather than adding to it.\n\nThe four are one family — expansions with no bash equivalent that\nrewrite an ordinary command, three of them silently — so they promote as\na unit.\n\n## What stays always-loaded, and why that much\n\nThe stub keeps the **symptom → mechanism routing table** and nothing\nelse. That is the part which cannot be on-demand: three of the four\nmisattribute, so the error text never names the cause, and an agent that\nhas only seen `command not found: tail` has no reason to reach for a\nskill about `path`. The evidence, the fixes and the probes are what\nmove.\n\n## Measurement\n\nMeasured on disk in a clean worktree off `origin/main`:\n\n```\nbefore = 105,649   (44 unconditional rules)    FAIL, -1,649 over\nafter  =  97,892   (41 unconditional rules)    PASS, 6,108 free\npath_scoped_bytes = 58,140  (unchanged; not counted)\n```\n\n`TOTAL_BUDGET_BYTES` stays **104,000**. The 6,108 bytes free is 6.2% —\nthe margin the last two ledger entries chose deliberately (5,537 / 6.4%\nand 5,401 / 5.9%) for the stated reason that a razor-thin margin\ndestroys the gate's signal. Ratcheting to ~103,800 would move the number\nwithout changing what the gate does, so the entry records the cleanup\ninstead.\n\n## Verification\n\n- `tests/test-claude-context-budget.sh` → `PASS=4 FAIL=0 STATUS=PASS`\n- `scripts/check-doc-references.py` → `DANGLING_COUNT=0`. All\ncross-references to the four deleted files were *among* the four\nthemselves; the surviving `zsh-pattern-expansion-extended-glob.md`\n(path-scoped, unaffected) is still referenced by the new stub and by the\nbudget script's allowlist.\n- `shellcheck tests/test-claude-context-budget.sh` clean.\n\n## Follow-up\n\n`~/.claude/rules/` is a plain subdirectory of `exact_dot_claude/`, so it\ndoes not purge: the four deleted sources leave orphaned targets that\nkeep loading. They need deleting by hand after apply, which I'll do on\nthis machine once this merges.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01M3uSDgzvBymKnJWgmMy8u1\n\nCo-authored-by: Claude Opus 5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-21T14:45:40+03:00",
          "tree_id": "0bbff2f6e544efff8ed7f3998737cec07edb5b47",
          "url": "https://github.com/laurigates/dotfiles/commit/0740ac28b26d237e81b2f0ccf6febcb483f5af9f"
        },
        "date": 1790053645122,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.008173731173333332,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00152591446,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012617038600000003,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.01098115358,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a95de74b73f975b2a78e3b402040eb0f1ff2469c",
          "message": "feat(zsh): shadow macOS bsdtar with GNU tar for Linux/CI parity (#432)\n\n## What\n\nPrepends Homebrew's `gnu-tar` gnubin directory to `PATH` on macOS, so\n`tar` resolves to GNU tar 1.35 instead of the system bsdtar.\n\n## Why\n\nmacOS ships bsdtar (libarchive) as `/usr/bin/tar`. I probed the\ninstalled `bsdtar 3.5.3` directly and cross-checked every result against\nits man page — these GNU flags are simply absent:\n\n| Capability | GNU flags | Present in bsdtar 3.5.3 |\n|---|---|---|\n| Tarbomb guard | `--one-top-level` | no |\n| Reproducible archives | `--sort=name`, `--mtime=`, `--clamp-mtime` |\nno |\n| Archive surgery | `--delete`, `--concatenate` | no |\n| Incremental backups | `--listed-incremental` | no |\n| Overwrite policy | `--overwrite`, `--skip-old-files`, `--backup` | no\n|\n\nThe immediate motivation was the first row. Extracting an archive whose\nmembers sit at the root spills them into the current directory, and the\nflag that prevents it doesn't exist here. The broader motivation is that\nubuntu runners have GNU tar, so a `tar` invocation that works in CI can\nfail locally and vice versa.\n\nNot gaps, and worth recording so nobody \"fixes\" them later:\n`--transform` has a bsdtar equivalent in `-s`, and `-u`/`--update` and\n`--no-recursion` are both supported.\n\n## How\n\nTwo placement details, both load-bearing:\n\n- **Prepended, not appended.** `path+=(...)` would land gnubin behind\n`/usr/bin` and the shadow would silently do nothing.\n- **Above `mise activate`**, per the rule this file already documents,\nso the established order holds: `mise > gnubin > brew > system`. mise\ndoes not manage tar, so nothing contends.\n\nGuarded on the directory existing, so a machine without `gnu-tar`\ninstalled is unaffected.\n\n## Trade-off accepted\n\nGNU tar drops the macOS xattrs/ACLs that bsdtar stores in pax headers,\nand cannot read zip/7z/iso. `/usr/bin/tar` stays available for those,\nand the comment in the file says so. I checked the tree first: nothing\nuses `tar -s`, `--mac-metadata`, `COPYFILE_DISABLE`, or reads a zip\nthrough `tar`, so nothing regresses.\n\n## Verification\n\n- Fresh `zsh -ic` resolves `tar` to `.../gnu-tar/libexec/gnubin/tar`,\nreporting `tar (GNU tar) 1.35`\n- `tar --one-top-level=out -xzf <tarbomb>.tar.gz` wraps correctly end to\nend\n\n`tests/test-shell-precedence.sh` reports 29 failures on this branch, all\npre-existing and unrelated: every one is `~/.cargo/bin` shadowing a\nmise-managed Rust tool. `.cargo/bin` sits at PATH index 8, interleaved\ninside mise's own entries, while gnubin lands at index 77 — and gnubin\ncontains exactly two symlinks, `tar` and `man`, neither of which appears\nin the failure list. Worth a separate look, since `.cargo/bin` is not\nadded by this file at all.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_013G6Px3PdxeXEjihCjyQCKp\n\nCo-authored-by: Claude Opus 5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-22T17:11:28+03:00",
          "tree_id": "f6d36a35133965a9dcfef1211c97a0e8ed494b92",
          "url": "https://github.com/laurigates/dotfiles/commit/a95de74b73f975b2a78e3b402040eb0f1ff2469c"
        },
        "date": 1790086326213,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.008287842420000002,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00151497472,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012512151200000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.012547189019999998,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "be2fd3bdbd2436517d623673082bb10ecdfa4a7a",
          "message": "fix(scripts): use portable sed -i.bak in update-command-references (#433)\n\n## What\n\n`scripts/update-command-references.sh` rewrites references with `sed -i\n'' \"s|…|…|g\"`. That spelling is BSD-only. This switches it to `sed\n-i.bak` plus an immediate `rm -f`.\n\n## Why\n\nGNU sed's `-i` takes an *optional suffix that must be attached*, so `-i\n''` parses as `-i` with no suffix and the `''` becomes the script. The\nreal script is then read as a filename:\n\n```\n$ sed -i '' 's|a|b|g' file     # GNU sed 4.9\nsed: can't read s|a|b|g: No such file or directory\nexit=2\n```\n\nThe script runs under `set -euo pipefail`, so on a Linux machine it\naborts rather than doing the rewriting it exists to do. Dotfiles are the\none repo most likely to be cloned onto a Linux box, which is what makes\nthis worth fixing rather than noting.\n\n`-i.bak` is the only in-place spelling both implementations accept.\nMeasured on both:\n\n| Invocation | BSD sed (macOS) | GNU sed 4.9 |\n|---|---|---|\n| `sed -i '' 's/a/b/' f` | works | exit 2, file unchanged |\n| `sed -i 's/a/b/' f` | exit≠0, file unchanged | works |\n| `sed -i.bak 's/a/b/' f` | works | works |\n\n## Why not `perl -i -pe`\n\nIt is the tidier one-liner and is equally portable, but this call site\nbuilds its pattern from shell-escaped content (`$old_escaped`,\n`$new_escaped`, escaped for sed's BRE by the two lines directly above\nit). Perl's regex dialect has different escaping rules, so swapping\nengines would mean re-deriving that escaping. `-i.bak` changes only the\nflag spelling and leaves the substitution byte-identical.\n\n## Verification\n\n- `bash -n scripts/update-command-references.sh` passes\n- Both spellings exercised against real GNU sed 4.9 in a container and\nBSD sed on macOS\n- Repo pre-commit suite passes\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_013G6Px3PdxeXEjihCjyQCKp\n\nCo-authored-by: Claude Opus 5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-22T17:12:07+03:00",
          "tree_id": "6e65174ccdf6aee163921603c96a7d26af617f78",
          "url": "https://github.com/laurigates/dotfiles/commit/be2fd3bdbd2436517d623673082bb10ecdfa4a7a"
        },
        "date": 1790086371539,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.008254833833333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00152961462,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012411460200000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011070930980000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a00191306f42c2b83630a263f502eca5603a2483",
          "message": "fix(ci): authenticate pre-commit hook installs against the GitHub API (#435)\n\n## What\n\nCI jobs that run pre-commit now give it an authenticated path to the\nGitHub REST API. A new regression check fails any workflow job that\ncalls api.github.com through a tool without a credential that tool\nreads.\n\nFixes #434\n\n## Why\n\nStyLua's `stylua-github` hook (`.pre-commit-config.yaml`, rev v2.1.0) is\n`language: python`, and its wheel is built by release-gitter.\nrelease-gitter lists releases with\n`requests.get(remote.get_releases_url(), headers={\"Accept\":\n\"application/json\"})` (release_gitter.py:233-238) and reads no token\nvariable. Nothing caches `~/.cache/pre-commit`, so every Linters run\nmakes this call anonymously and it counts against the runner IP's 60/h\nlimit, which hosted runners share. 3 of 432 Smoke runs since the hook\nlanded failed with `403 Client Error: rate limit exceeded for url:\nhttps://api.github.com/repos/JohnnyMorganz/StyLua/releases`, most\nrecently 35728723228.\n\nThe fix proposed in the issue, setting `GITHUB_TOKEN`, has no effect.\nThe triage ran release-gitter 3.1.3's own `fetch_release` with\n`GITHUB_TOKEN`, `GH_TOKEN`, `GITHUB_API_TOKEN` and\n`HOMEBREW_GITHUB_API_TOKEN` set. The response still reported\n`X-RateLimit-Limit=60` and no `Authorization` header was sent. The\nfailing step in 35728723228 already had `HOMEBREW_GITHUB_API_TOKEN` in\nits env. requests does read `$NETRC` (else `~/.netrc`) when no auth is\npassed. The triage then ran an end-to-end A/B of the `stylua-github`\ninstall with a fresh `PRE_COMMIT_HOME`. With `NETRC` set, the install\nmade 1 authenticated API call. Without it, the install made only\nanonymous calls. So the variable reaches release-gitter through pip's\nisolated build.\n\n## How\n\n- `.github/scripts/github-api-netrc.sh` writes `machine api.github.com\nlogin x-access-token password <token>` to\n`$RUNNER_TEMP/github-api.netrc` under `umask 077`, which gives mode 600\noutside the workspace. It then appends `NETRC=<path>` to `$GITHUB_ENV`.\nThe token is written with the `printf` builtin, so it never appears in a\nprocess argv or in the log.\n- The script then calls `/rate_limit` through the netrc and fails the\nstep unless `.resources.core.limit > 60`. That call does not count\nagainst the limit. A rejected credential does not produce an HTTP error\nhere: locally, an invalid token returned 200 with limit 60. The limit is\ntherefore the check, and a failure stops the job before pre-commit can\nfall back to anonymous calls.\n- `smoke.yml` (Linters) and `claude.yml` (agent job) run the script with\n`GITHUB_TOKEN: ${{ github.token }}` before installing pre-commit. In\n`claude.yml` this adds no exposure: setup-homebrew already exports the\nsame token to every later step as `HOMEBREW_GITHUB_API_TOKEN`\n(setup-homebrew main.sh:172-174), and `allowed_non_write_users` is\nunset, so claude-code-action does not scrub subprocess env.\n- `tests/test-ci-github-api-auth.py` is wired as a local pre-commit hook\n(`language: python`, `additional_dependencies: [pyyaml]`, scoped to\n`.github/workflows/`, `.github/scripts/` and itself). It therefore runs\nin CI through the Linters job's `pre-commit run --all-files`. It parses\nevery workflow and fails when a job:\n- R1: runs or installs pre-commit (`pre-commit\nrun|install|install-hooks|try-repo|autoupdate`, `uses:\npre-commit/action`, or pip/pipx/uv/brew install) without `NETRC` in env\nor exported by an earlier step;\n- R2: runs `mise` without an earlier `jdx/mise-action` or a\n`MISE_GITHUB_TOKEN`/`GITHUB_API_TOKEN`/`GITHUB_TOKEN`;\n- R3: calls api.github.com with curl or wget and no\n`-u`/`-n`/`--netrc*`/`Authorization` on the command.\n\nRepo shell scripts invoked by a run step are scanned with it, so the\nhelper counts as the auth step. A 16-fixture self-test runs before every\nscan.\n\nThe check lives in `tests/`, which `.chezmoiignore` lists, so it never\ndeploys to `$HOME`. No pre-commit environment cache was added: a cache\nmiss, which happens on any hook bump, still needs the netrc. The cache\nis listed under Follow-ups.\n\n## Tests\n\nRED: the check run against the unfixed tree (be2fd3b plus the test\nfile):\n\n```\npython3 tests/test-ci-github-api-auth.py            # exit 1\nPASS self-test: 16 fixtures\nWORKFLOWS=13 JOBS=15 CONSUMERS=4\nFAIL R1 .github/workflows/claude.yml job `claude` step 5 `Install pre-commit`: runs or installs pre-commit without NETRC; ...\nFAIL R1 .github/workflows/smoke.yml job `lint` step 4 `Install Dependencies`: runs or installs pre-commit without NETRC; ...\nFAIL R1 .github/workflows/smoke.yml job `lint` step 5 `Run pre-commit`: runs or installs pre-commit without NETRC; ...\nSTATUS=FAIL\n```\n\nGREEN, after the fix:\n\n```\npython3 tests/test-ci-github-api-auth.py            # exit 0\nPASS self-test: 16 fixtures\nWORKFLOWS=13 JOBS=15 CONSUMERS=6\nPASS every GitHub-API consumer in CI carries a credential its tool reads\nSTATUS=PASS\n```\n\nThrough pre-commit, with only `smoke.yml` swapped back to its be2fd3b\ncontent: `pre-commit run ci-github-api-auth --all-files --verbose` exits\n1 with the two `smoke.yml` R1 lines. With the fixed file restored it\nexits 0.\n\nControls for the negatives:\n\n- A planted workflow (`pip install pre-commit && pre-commit\ninstall-hooks`, then `mise install` after mise-action, then an anonymous\n`curl -fsSL https://api.github.com/...` split over a `\\` continuation)\nis flagged R1 and R3, and not R2, via `--root`.\n- Mutating the check makes the self-test fail. A `pre-commit` subcommand\nregex that matches nothing gives 4 fixture failures. A `GITHUB_ENV`\nexport regex that matches nothing gives 2 fixture failures.\n- `github-api-netrc.sh` was run locally with scratch\n`RUNNER_TEMP`/`GITHUB_ENV` and a user token. It printed\n`{\"limit\":5000,...}`, exited 0, and wrote the netrc as `-rw-------`.\n  - With an invalid token it exits 1 with `core limit <= 60`.\n- With the netrc `machine` mutated to another host it exits 1 with `core\nlimit <= 60`.\n- requests, reading the netrc the script wrote, sent Basic auth and got\nlimit 5000. With `NETRC=/nonexistent` it sent no auth and got limit 60.\n\n## Other instances\n\n- `claude.yml` job `claude`: installs pre-commit for the agent\n(`claude-tools-config.json` allows `Bash(pre-commit:*)`). R1 flagged it\nat be2fd3b. Fixed in this PR.\n- `auto-fix-ci-failures.yml` calls `laurigates/.github`\n`reusable-auto-fix.yml@main`. At its current main that workflow installs\nneither pre-commit nor pip packages. The check skips `jobs.<id>.uses`\njobs because their steps live in another repo.\n- `jdx/mise-action@v4` in `smoke.yml` (Build jobs) and `benchmarks.yml`\nis already authenticated: `github_token` defaults to `github.token` and\nthe action exports `MISE_GITHUB_TOKEN`. R2 pins this.\n- Not in the check: brew. The api.github.com calls in its auto-update\n(`Library/Homebrew/cmd/update.sh`) run `--silent --max-time 3` and fall\nthrough on failure. They also read `HOMEBREW_GITHUB_API_TOKEN`, which\nsetup-homebrew sets on every Linux job. The triage's proposed R4 (Linux\nbrew without setup-homebrew) was dropped because no failure mode was\nshown for it.\n- Other hooks do not call the API: pre-commit-hooks and\nconventional-pre-commit install from PyPI, and actionlint and gitleaks\nbuild through the Go module proxy.\n\n## Verification\n\n- `shellcheck .github/scripts/github-api-netrc.sh`: clean.\n- `actionlint .github/workflows/smoke.yml .github/workflows/claude.yml`:\nclean.\n- `pre-commit run --all-files`: exit 0, including the new\n`ci-github-api-auth` hook, StyLua, actionlint and gitleaks. Both commits\nalso passed the commit hooks.\n- `ruff check --select E,F,W,B,UP tests/test-ci-github-api-auth.py`:\nclean.\n- Verified in this PR's Smoke Test CI (run 35829214635): with the\nActions `GITHUB_TOKEN`, the Linters step printed `api.github.com core\nrate limit via netrc: {\"limit\":5000,\"used\":0,\"remaining\":5000,...}`, and\nthe StyLua hook environment installed and passed. api.github.com accepts\nthe installation token through Basic auth.\n\n## Follow-ups\n\n- #447: exercise `claude.yml` once after merge; it has no `pull_request`\ntrigger, so this PR's CI does not run its new netrc step.\n- #440: cache `~/.cache/pre-commit` in the Linters job, with the other\nCI tools still resolved at run time.\n- IamTheFij/release-gitter#6: asks release-gitter to send `GITHUB_TOKEN`\n/ `GH_TOKEN` itself.\n- The \"Cache mise tools\" key in `smoke.yml` hashed files that do not\nexist; the chezmoi pin PR (#416, #418) removes those cache steps.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01Q6aDMonZX35gYM9ZsKUfPv\n\n---------\n\nCo-authored-by: Claude Opus 5.5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-23T10:02:23+03:00",
          "tree_id": "9331040b4898362add4c11ea3f839ee8f8d3cdb1",
          "url": "https://github.com/laurigates/dotfiles/commit/a00191306f42c2b83630a263f502eca5603a2483"
        },
        "date": 1790146983737,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.006337221053333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00123410598,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009983925800000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.00914222206,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d6d19c814d877e8700b0c5b91ec9272c7b81c25c",
          "message": "ci: pin chezmoi via .mise.toml and branch-ref actions to release SHAs (#449)\n\n## What\n\nCI stops taking chezmoi, mise and third-party actions from whatever\nupstream publishes at run time:\n\n- A new repo-root `.mise.toml` pins chezmoi to `2.72.2`. Every CI job\nthat needs chezmoi installs it with `jdx/mise-action`, and mise itself\nis pinned with `version: 2026.9.12`. The Docker smoke image installs the\nsame mise release (`MISE_VERSION=v2026.9.12`) and chezmoi from the same\nfile.\n- The smoke Build jobs no longer run their own `actions/cache` of\n`~/.local/share/mise`. Its prefix fallback would have restored main's\ncached mise over the pinned one.\n- `private_dot_config/mise/config.toml.tmpl` reads the pin through\n`include \".mise.toml\"`, so every machine runs the version CI tested.\n- Renovate's `mise` manager proposes chezmoi bumps as their own PR, with\nautomerge off.\n- `Homebrew/actions/setup-homebrew@main` and\n`benchmark-action/github-action-benchmark@v1` are both branches. They\nare pinned to release SHAs with a `# <version>` comment.\n- `tests/test-ci-pins.sh` fails when any of this regresses. It runs as a\npre-commit hook, in the smoke Linters job (`--self-test`, `--online`),\nand as an assertion step in each job that installs chezmoi.\n\n## Why\n\n#416 and #418 share one root cause: no string in this repo chose the\nversion, so an upstream change could turn main red without a commit\nhere.\n\n- `brew install chezmoi` took the version from the runner image's\nHomebrew snapshot. chezmoi 2.72.0, a minor release, broke main from\n2026-08-04 to 2026-08-18. In the green run 35738657555, Linux still got\n2.72.2 and macOS got 2.72.1.\n- The deletion of `Homebrew/actions@master` failed every job that used\nit from run 34810028957 until #430. #430 moved the ref to `@main`, which\nis still a branch. benchmark-action's `v1` is a branch too;\n`refs/tags/v1` does not exist.\n- mise-action without `version:` took mise from cache age. In the same\nrun, Ubuntu used 2026.6.1, restored from mise-action's constant cache\nkey `mise-v1-linux-x64-ubuntu24-no-config`, and macOS used 2026.9.12.\nmise carries the aqua registry that resolves the chezmoi download. With\n`version:` set, mise-action self-updates a restored binary to the pinned\nversion and includes the version in its cache key.\n- The Build jobs' extra \"Cache mise tools\" step keyed on\n`hashFiles('**/.mise.toml', ...)`. With no `.mise.toml` on main, that\nkey was `Linux-mise-` / `macOS-mise-`, and `gh cache list` shows both\nentries on `refs/heads/main` (29,729,800 and 30,769,345 bytes), each\nwithin 2 KB of mise-action's own mise-binary cache for that OS. Once\n`.mise.toml` exists the exact key misses, and the `<os>-mise-`\nrestore-key extracts main's entry after mise-action has installed\n2026.9.12.\n- Locally, chezmoi was `latest`, so a breaking release reached machines\non their next `mise upgrade` before any CI run saw it.\n\n## How\n\nEleven commits, one theme each:\n\n1. `ci(chezmoi)`: adds `.mise.toml` and replaces the six workflow\ninstalls with mise-action. Linters and SBOM drop Homebrew because it\nexisted only to install chezmoi, and SBOM never ran chezmoi. claude.yml\nkeeps Homebrew because the agent may run `brew bundle check`. The Docker\nsmoke image and script now install through mise instead of brew or the\nupstream installer script. chezmoi skips dot-prefixed files at the\nsource root, so `.mise.toml` is not deployed to `$HOME`. The commit also\ncorrects the chezmoi-conventions rule, which said CI installs chezmoi\nunpinned.\n2. `feat(mise)`: `chezmoi = \"{{ (fromToml (include\n\".mise.toml\")).tools.chezmoi }}\"`. It also added `trusted_config_paths =\n[\"{{ .chezmoi.sourceDir }}\"]` on the premise that mise would skip or\nprompt for the new `.mise.toml` without it. That premise is wrong\n(commit 8), and commit 10 removes the setting.\n3. `chore(renovate)`: adds `mise` to `enabledManagers`. Its default\npatterns already match `.mise.toml`. The chezmoi packageRule sets\n`groupName: chezmoi` and `automerge: false`, because the repo-wide rule\nautomerges minor updates and 2.72.0 was a minor release. The `schedule`\nline is unchanged.\n4. `ci`: pins `setup-homebrew` to\n`848c272c7bfe984a197bd4d16383f4c106ec61e6 # 2026.09.21.1`, the commit\n`@main` resolves to today. Pins `github-action-benchmark` to\n`4322e5726e6334590d251fc4f92bec0efafc45dc # v1.22.2`, the commit the\n`v1` branch points at today. Behaviour does not change until a bump. The\nfirst-party `laurigates/.github` reusable workflows stay on `@main` so\norg workflow fixes still propagate.\n5. `test(ci)`: `tests/test-ci-pins.sh`, the always-run `ci-pins`\npre-commit hook, the CI steps, the Docker smoke assertion, and a\n`test:ci-pins` mise task.\n6. `ci(smoke)`: deletes both \"Cache mise tools\" steps. mise-action\nalready caches `~/.local/share/mise` under a key built from the mise\nversion and the config hash. The old `Linux-mise-` / `macOS-mise-`\nentries age out on their own.\n7. `build(docker)`: `MISE_VERSION=v2026.9.12` on the mise.run install,\nso the local smoke runs the mise CI runs.\n8. `docs(mise)`: rewrites the template and Dockerfile comments on trust.\nmise's `mise trust` docs say: \"In normal mode, safe config files do not\nrequire trust: files that only contain `min_version`, `[tools]` entries\nwith plain version strings\". The setting's actual effect is that every\nmise config under the source dir is trusted, including worktrees checked\nout from PR branches, so their `[env]`, hooks and templates apply on\n`cd` without a prompt. It renders to the source dir of the last apply,\nso `just apply` from a worktree moves the trust to that worktree.\n9. `test(ci)`: closes the gaps review found. Details are under Tests.\n10. `fix(mise)`: removes `trusted_config_paths` from the global mise\nconfig. The pin does not need it, and it would have trusted every mise\nconfig under the source dir, including PR-branch worktrees.\n11. `test(ci)`: after rebasing onto #435, check B flagged a `brew\ninstall chezmoi` line inside a self-test fixture of\n`tests/test-ci-github-api-auth.py`. The line was incidental context\ncopied from the old `smoke.yml`, so the fixture now installs shellcheck;\nthe fixture still tests the unauthenticated `pip install pre-commit`.\n\nThe test checks four things offline:\n\n- **A.** A third-party `uses:` on a branch-named ref fails, as does a\n40-hex SHA without a `# <tag>` comment. It reads workflows and composite\nactions under `.github/actions/`, and matches `uses:` only as a step or\njob key.\n- **B.** `.mise.toml` pins chezmoi to an exact X.Y.Z. No tracked\nnon-Markdown file installs chezmoi another way: brew install, upgrade or\nreinstall, apt and similar, the installer script, a release download,\n`mise use`, `chezmoi@<v>`, a `.tool-versions`-style `chezmoi latest`, or\n`MISE_CHEZMOI_VERSION`. A mise tool entry for chezmoi must `include\n\".mise.toml\"`. Any explicit chezmoi version must equal the pin.\n- **C.** A job that runs chezmoi sets up mise-action. A job that\ninstalls or runs chezmoi runs `--assert-installed`. A job that runs\n`chezmoi apply` also runs `--assert-installed --rendered`, which checks\nthe global mise config that apply wrote.\n- **D.** Every mise-action step pins the same `version:`. A job with\nmise-action does not also cache `~/.local/share/mise`. A mise.run\ninstall sets `MISE_VERSION` to that same version.\n\n`--online` adds a `git ls-remote` lookup per remaining ref. This is the\nonly check that can tell the tag `codelytv/pr-size-labeler@v1` from the\nbranch `benchmark-action/...@v1`. It also verifies that each SHA comment\nnames a tag pointing at that SHA.\n\nKnown limits, recorded in the script header: C sees chezmoi only as a\nliteral `chezmoi <subcommand>` in a step, so a job that reaches it\nthrough `just apply` is caught only if it already runs\n`--assert-installed`. C and D do not parse composite actions.\n\nRenovate can bump the `.mise.toml` pin without the `workflows`\npermission, because the file is not a workflow. The SHA pins and mise\n`version:` inputs live in workflow files, so Renovate can bump them only\nafter the laurigates-renovate App is granted Workflows access. That\nchange is handled separately.\n\n## Tests\n\nRED, at `be2fd3b` with only the test file added:\n\n```\n$ tests/test-ci-pins.sh\nFAIL: .github/workflows/smoke.yml: job lint runs chezmoi but has no jdx/mise-action step\nFAIL: .github/workflows/smoke.yml:72: jdx/mise-action step has no version: input\nFAIL: .github/workflows/smoke.yml: job build runs chezmoi apply but never runs tests/test-ci-pins.sh --assert-installed --rendered\nFAIL: .github/workflows/smoke.yml:31: Homebrew/actions/setup-homebrew@main is a branch; pin a release SHA with a '# <tag>' comment\nFAIL: .mise.toml is missing; it must pin chezmoi = \"X.Y.Z\"\nFAIL: chezmoi installed outside the .mise.toml pin: .github/workflows/smoke.yml:35:          brew install chezmoi\nFAIL: chezmoi installed outside the .mise.toml pin: Dockerfile:53:RUN brew install chezmoi neovim\nFAIL: chezmoi installed outside the .mise.toml pin: scripts/smoke-test-docker.sh:73:            sh -c \"$(curl -fsSL https://www.chezmoi.io/get)\" -- -b \"$HOME/.local/bin\"\nFAIL: mise tool entry names its own chezmoi version instead of including .mise.toml: private_dot_config/mise/config.toml.tmpl:143:chezmoi = \"latest\"\n...\n27 failure(s). See tests/test-ci-pins.sh for what each check guards (#416, #418).\nexit=1\n\n$ tests/test-ci-pins.sh --online      # the 27 above, plus:\nFAIL: .github/workflows/benchmarks.yml:141: benchmark-action/github-action-benchmark@v1 is a branch, not a tag; pin a release SHA with a '# <tag>' comment\n28 failure(s).\n```\n\nRED for the review gaps (commit 9). First, the nine new self-test cases\nagainst the unchanged checks:\n\n```\n$ tests/test-ci-pins.sh --self-test\nnot ok - A: third-party ref on a branch in a composite action fails (expected fail, exit 0, wanted message: is a branch)\nnot ok - A: 'uses:' inside a run string is not a ref (expected pass, exit 1, wanted message: none)\n    FAIL: .github/workflows/ci.yml:29: uses: nothing has no @ref\nnot ok - B: brew upgrade chezmoi fails (expected fail, exit 0, wanted message: installed outside)\nnot ok - B: .tool-versions with chezmoi latest fails (expected fail, exit 0, wanted message: installed outside)\nnot ok - B: mise-action tool_versions input with chezmoi latest fails (expected fail, exit 0, wanted message: installed outside)\nnot ok - B: MISE_CHEZMOI_VERSION override fails (expected fail, exit 0, wanted message: installed outside)\nnot ok - D: actions/cache of the mise data dir in a mise-action job fails (expected fail, exit 0, wanted message: restores ~/.local/share/mise)\nnot ok - D: mise.run install without MISE_VERSION fails (expected fail, exit 0, wanted message: mise.run install does not pin MISE_VERSION)\nnot ok - D: mise.run install at another mise version fails (expected fail, exit 0, wanted message: but jdx/mise-action pins 2026.9.12)\nself-test: 27/36 cases behaved as expected\n```\n\nThen the new checks against the tree before commits 6 and 7:\n\n```\n$ tests/test-ci-pins.sh\nFAIL: .github/workflows/smoke.yml:94: job build restores ~/.local/share/mise with actions/cache, which can replace the mise that jdx/mise-action pinned; mise-action caches that dir itself\nFAIL: .github/workflows/smoke.yml:220: job build-macos restores ~/.local/share/mise with actions/cache, which can replace the mise that jdx/mise-action pinned; mise-action caches that dir itself\nFAIL: mise.run install does not pin MISE_VERSION: Dockerfile:56:RUN curl https://mise.run | sh\n3 failure(s).\n```\n\nGREEN, at the branch head:\n\n```\n$ tests/test-ci-pins.sh\nPASS: CI toolchain pins hold (chezmoi 2.72.2, online=0)\n$ tests/test-ci-pins.sh --online\nPASS: CI toolchain pins hold (chezmoi 2.72.2, online=1)\n$ tests/test-ci-pins.sh --self-test\nself-test: 36/36 cases behaved as expected\n```\n\nIn `--self-test`, 28 planted static fixtures must each fail with their\nspecific message, 3 runtime cases must fail, and 5 cases (3 static, 2\nruntime) must pass. It passed on macOS with bash 5.3 and BSD awk, on\n`/bin/bash` 3.2, and in an Ubuntu 24.04 container with mawk 1.3.4 and\nGNU grep 3.11.\n\nNegative controls:\n\n- A copy of the branch head with the pre-repair `smoke.yml` and\n`Dockerfile` (from `524d4aa`) fails with exactly the two cache steps and\nthe mise.run line. The unmodified copy passes.\n- The review's planted inputs, replayed on a copy of the branch head:\nall eight bypass attempts outside the documented limits fail offline,\nfive of them newly (`.tool-versions`, the `tool_versions:` input, `brew\nupgrade`, `MISE_CHEZMOI_VERSION`, the composite action). `run: echo\n\"this step uses: nothing\"` passes. `just apply` in a new job still\npasses, as documented. A SHA commented `# main` passes offline and fails\nunder `--online`, as before.\n- A copy without `.github/` (the Docker build context) passes, and fails\nonce `MISE_VERSION` is removed from the Dockerfile.\n- A `RUN brew install chezmoi` planted in the Dockerfile makes\n`pre-commit run ci-pins --all-files` fail (exit 1). Restoring the file\npasses.\n- An online fixture with `github-action-benchmark@v1`, a SHA commented\n`# v1.22.1`, and `actions/checkout@v999` fails all three: branch,\n\"resolves to 52576c9…, not the pinned 4322e57…\", and \"matches no tag or\nbranch\". `actions/checkout@v4` and the Homebrew SHA pin pass.\n- Mutation checks on scratch copies of the test each broke the self-test\nas intended: attributing failures to the wrong file, counting\n`Bash(chezmoi diff *)` in a reusable-workflow `with:` as a chezmoi run,\nand breaking the brew-install regex.\n- The online run found a bug in the test itself: an annotated tag lists\nits peeled commit only when `refs/tags/<t>^{}` is also requested. That\nis fixed.\n\n## Other instances\n\nFound and fixed:\n\n- chezmoi installs at `smoke.yml:35,70,185`, `benchmarks.yml:33`,\n`sbom.yml:33`, `claude.yml:78`, `Dockerfile:53` and\n`scripts/smoke-test-docker.sh:70,73`.\n- `config.toml.tmpl:143` `chezmoi = \"latest\"`.\n- mise-action without `version:` at `smoke.yml:73,188` and\n`benchmarks.yml:36`.\n- The Linters job ran chezmoi without mise.\n- `setup-homebrew@main` at six sites. Two were deleted with their jobs'\nHomebrew setup and four are SHA-pinned.\n- `github-action-benchmark@v1`.\n- The \"Cache mise tools\" steps in smoke.yml Build (Ubuntu) and Build\n(macOS).\n- The unversioned mise.run install in the Dockerfile.\n\nLeft, with reasons:\n\n- `.chezmoidata/packages.toml:14`, the Homebrew `chezmoi` in the core\nprofile. It bootstraps a machine before any mise config exists, and\n`mise activate` puts the pinned chezmoi ahead of it on PATH\n(`tests/test-shell-precedence.sh`). The test header records this\nexclusion.\n- `laurigates/.github/...@main` at `auto-fix-ci-failures.yml:25`,\n`claude-code-review.yml:18` and `renovate.yml:39`. These are first-party\nand allowlisted on purpose.\n- The same failure class outside this PR's scope: `python-version:\n'3.x'` and an unpinned `pip install pre-commit` in Linters and\nclaude.yml, `bun-version: latest`, an unpinned `npm install -g\n@anthropic-ai/claude-code`, and third-party actions on major tags\n(`actions/checkout@v4` and similar). Major tags are tags, not branches,\nso check A allows them.\n\n## Verification\n\n- `actionlint .github/workflows/*.yml`: exit 0. `shellcheck\ntests/test-ci-pins.sh scripts/smoke-test-docker.sh`: exit 0.\n- `pre-commit run --all-files`: exit 0, every hook passed, including\n`check CI toolchain pins`.\n- `gitleaks git --log-opts=origin/main..HEAD`: no leaks found.\n- `chezmoi managed` with the worktree source, a scratch destination,\nconfig and state: 369 targets, none of them `.mise.toml`. The controls\n`.config/mise/config.toml` and `.zshrc` are present.\n- Rendering the global mise template gives `chezmoi = \"2.72.2\"` and\nvalid TOML.\n- Trust, with mise 2026.9.11 in untrusted scratch dirs: a `.mise.toml`\nwith only `[tools] chezmoi = \"2.72.2\"` is read without a prompt (`mise\nls --current chezmoi` names it as the source). Adding `[env] FOO =\n\"bar\"` makes the same command fail with \"Config files ... are not\ntrusted\".\n- A read-only `chezmoi diff ~/.config/mise/config.toml` on this machine\nshows `chezmoi = \"latest\"` → `\"2.72.2\"` and the `test:ci-pins` task.\n- Docker smoke image, built from the branch head:\n- The mise.run layer installed `2026.9.12 linux-arm64`, and `mise --cd\n/tmp/dotfiles install chezmoi` installed `chezmoi@2.72.2`.\n- In the container, `chezmoi` resolves to the mise shim, reports\nv2.72.2, and `--assert-installed` passes.\n- From the earlier build of this branch, before commits 6 to 9: after\napplying `~/.config/mise/config.toml`, `--rendered` passed, and a\nplanted `chezmoi = \"latest\"` in the rendered config failed.\n- A full `chezmoi apply` in the container stops at\n`.claude/settings.json` because the image has no `jq`. That predates\nthis PR: the Dockerfile on main has no jq, and\n`exact_dot_claude/modify_settings.json` calls it.\n- Renovate 44.108.2:\n- `renovate-config-validator renovate.json5` exits 0. A planted unknown\nmanager exits 1.\n- `renovate --platform=local --dry-run=extract` lists the `mise` manager\non `.mise.toml` with `depName: chezmoi`, `packageName: twpayne/chezmoi`,\n`datasource: github-tags`, `currentValue: 2.72.2`. It also lists the\n`jdx/mise` `version:` inputs.\n- Not run: a lookup dry-run that would show the chezmoi update moving to\n`renovate/chezmoi` with automerge off. It needs a token, and the\npermission system denied it.\n- Not exercised by this PR's CI: claude.yml, which runs only on\n`@claude` comments and issues, and the SHA-pinned \"Store benchmark\nresults\" step, which runs only on push to main.\n\n## Follow-ups\n\n- #448: apply the updated global mise config on each machine after\nmerge.\n- #447: `claude.yml` runs only on `@claude` comments, so this PR's CI\ndoes not exercise its new \"Setup mise\" and \"Assert chezmoi matches the\n.mise.toml pin\" steps or the SHA-pinned setup-homebrew.\n- #446: vet the first `renovate/chezmoi` PR (runs Smoke Test CI, not\nautomerged, `--assert-installed` passes).\n- #440: the tools CI still resolves at run time (Python `3.x`, unpinned\npre-commit, bun, the Claude CLI) and the docs that claim a committed\n`mise.lock`.\n- #441: the Docker smoke image lacks jq, `benchmarks.yml` times a\nfailing apply, and `DOCKER.md` describes a container that no longer\nexists.\n- The SHA-pinned \"Store benchmark results\" step runs only on push to\nmain; the first post-merge Performance Benchmarks run is checked right\nafter merge.\n\nFixes #416\nFixes #418\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01Q6aDMonZX35gYM9ZsKUfPv\n\n---------\n\nCo-authored-by: Claude Opus 5.5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-23T10:09:50+03:00",
          "tree_id": "aa65af5f2013bbf89dc4d76903b362f3204d8557",
          "url": "https://github.com/laurigates/dotfiles/commit/d6d19c814d877e8700b0c5b91ec9272c7b81c25c"
        },
        "date": 1790147444021,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.008009507260000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00102470086,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.00086628506,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.06484195164,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3f296f414e303c16b0df964b5cc5e90072863833",
          "message": "chore(claude): document why scheduled-tasks/ stays unversioned (#436)\n\n## What\n\n- `exact_dot_claude/.chezmoiignore`: `scheduled-tasks/` moves out of the\ngeneric \"Runtime directories created by Claude Code\" block into its own\ncommented block. The comment names the owner (Claude Desktop), what\n`SKILL.md` holds and does not hold, and why the line must stay (`exact_`\nparent). The directory stays deliberately unversioned.\n- The same file registers two runtime entries that were neither managed\nnor ignored: `state/` (Claude Code) and `settings.json.bak` (writer\nunknown, and the comment says so).\n- New `tests/test-claude-runtime-ignored.sh`, wired as a local\npre-commit hook, fails when any known app-written entry under\n`~/.claude` would be deleted by `chezmoi apply`.\n\nFixes #399\n\n## Why\n\n`~/.claude` is an `exact_` directory, so apply deletes every entry that\nis neither in the source nor in `.chezmoiignore`. `scheduled-tasks/`\ncame in as a drive-by in #190 with no comment of its own, so a later\nreader could not tell a deliberate exclusion from an oversight (#399).\n\nOption 3 of #399 (app-owned, deliberately unversioned) follows from the\nDesktop docs (code.claude.com/docs/en/desktop-scheduled-tasks):\n\n- The Desktop app creates, edits (Edit form, `update_scheduled_task` MCP\ntool) and deletes `scheduled-tasks/<name>/SKILL.md`.\n- \"Schedule, folder, model, and enabled state are not in this file.\"\nThey live in the app's registry outside `~/.claude`, so a versioned\n`SKILL.md` could not recreate a task on another machine.\n- Tracking the directory under an `exact_` parent would either delete\napp-created tasks (`exact_scheduled-tasks/`) or leave them unmanaged\n(plain subdir), and app edits would show up as drift.\n\n`chezmoi status ~/.claude` at `be2fd3b` also listed ` D .claude/state`\nand ` D .claude/settings.json.bak`. Both would have been deleted by the\nnext apply, and the exact-guard hook blocks every apply until they are\nhandled.\n\n## How\n\nThe test seeds a scratch destination with one fixture per known runtime\nentry, runs `chezmoi status --source=<repo> --destination=<tmp>` with\nscratch `--config`, `--cache` and `--persistent-state` and\n`--exclude=scripts,externals`, and fails on any ` D` line. The\ndestination holds only fixtures, so every ` D` line names one.\n\n- **Canary control:** a deliberately unregistered canary must be\nreported as ` D`. If it is not, the harness could not see a deletion and\nthe test fails.\n- **chezmoi errors:** a non-zero exit fails the test.\n- **Fixture list:** kept separate from `.chezmoiignore`, so removing an\nignore line cannot also remove its fixture.\n- **Dependencies:** `exact_dot_claude/modify_settings.json` still runs\nduring status. It reads stdin, writes stdout, and needs `jq`.\n\nThe hook runs on changes to `exact_dot_claude/.chezmoiignore` or the\ntest. It also runs in the Linters CI job, which installs chezmoi before\n`pre-commit run --all-files` (`.github/workflows/smoke.yml:35-39`).\n\n## Tests\n\nRED at `be2fd3b` (test file only, ignore file unchanged), exit 1:\n\n```\n$ tests/test-claude-runtime-ignored.sh\nFAIL: chezmoi apply would DELETE these runtime entries under ~/.claude.\n      Register each in exact_dot_claude/.chezmoiignore with an owner comment:\n        .claude/settings.json.bak\n        .claude/state\n```\n\nRED at `be2fd3b` with the `scheduled-tasks/` line deleted (scratch\ncopy), exit 1:\n\n```\n        .claude/scheduled-tasks\n        .claude/settings.json.bak\n        .claude/state\n```\n\nGREEN at branch tip, exit 0:\n\n```\nPASS: 45 runtime entries survive chezmoi apply (canary deletion detected)\n```\n\nNegative controls, each on a scratch copy of the fixed tree, all exit 1:\n\n| Planted change | Output |\n|---|---|\n| delete `scheduled-tasks/` | `FAIL: ... .claude/scheduled-tasks` |\n| delete `state/` | `FAIL: ... .claude/state` |\n| append `/bogus` (fatal ignore pattern) | `FAIL: chezmoi status exited\n1` / `.chezmoiignore:79: /bogus: invalid path` |\n| ignore the canary | `FAIL: control: the unregistered canary ... was\nnot reported as a pending deletion` |\n\nHook wiring, in a scratch clone of the branch: with `scheduled-tasks/`\ndeleted, `pre-commit run claude-runtime-ignored --files\nexact_dot_claude/.chezmoiignore` reports `Failed` and lists\n`.claude/scheduled-tasks`. On the unmodified clone, `pre-commit run\nclaude-runtime-ignored --all-files` reports `Passed`.\n\nClean environment: `env -i HOME=<empty dir> PATH=<chezmoi dir>:<jq\ndir>:/usr/bin:/bin /bin/bash tests/test-claude-runtime-ignored.sh`\nprints `PASS` (exit 0) under macOS `/bin/bash` 3.2, and the empty `HOME`\nis still empty afterwards. The test reads nothing from the real\n`~/.claude` or chezmoi config.\n\n## Other instances\n\n- `~/.claude/state/` holds `mcp-discover-verdicts.json`, a filename that\nappears in the Claude Code CLI binary's strings. Registered.\n- `~/.claude/settings.json.bak` has no known writer: nothing in this\nrepo, the plugin cache, or the CLI binary's strings names it. Registered\nwith a comment saying the writer is unknown.\n- The other entries in the generic runtime blocks keep their shared\nheader. They are now all fixtures in the test, so removing any of them\nfails the hook. `scheduled-tasks/` was the only one owned by a different\napp and holding user-authored content.\n- `private_repos/CLAUDE.md:41` says the Claude scheduled tasks'\n\"schedule and run history live at claude.ai/code/routines\". That holds\nfor cloud routines, but Desktop local tasks keep both in the Desktop\napp. This PR does not change it because the rendered `~/repos/CLAUDE.md`\nis also tracked in another repository, so an edit here would diverge\nfrom that copy. See Follow-ups.\n\n## Verification\n\n- `shellcheck tests/test-claude-runtime-ignored.sh`: exit 0.\n- `pre-commit run --files tests/test-claude-runtime-ignored.sh\n.pre-commit-config.yaml exact_dot_claude/.chezmoiignore`: all hooks\nPassed (trailing-whitespace, end-of-file, check-yaml, the new hook, doc\nreferences, gitleaks).\n- `chezmoi --source <worktree> status ~/.claude`: before, ` D\n.claude/settings.json.bak` and ` D .claude/state`. After, only `MM\n.claude/settings.json`, which is existing runtime drift in the `modify_`\ntarget and unrelated to this change.\n- `chezmoi --source <worktree> ignored` lists `.claude/scheduled-tasks`,\n`.claude/settings.json.bak` and `.claude/state`.\n- Not verified: the new hook inside the Linters CI job on Ubuntu. It\nruns there on the next push.\n\n## Follow-ups\n\n- #444: correct `private_repos/CLAUDE.md:41` on where Desktop local task\nschedules live (the file is also tracked in another repository), and\nname the writer of `~/.claude/settings.json.bak` once identified.\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01Q6aDMonZX35gYM9ZsKUfPv\n\n---------\n\nCo-authored-by: Claude Opus 5.5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-23T10:11:52+03:00",
          "tree_id": "38a3b037fa51d0f4398989d34ba842d8610dbe21",
          "url": "https://github.com/laurigates/dotfiles/commit/3f296f414e303c16b0df964b5cc5e90072863833"
        },
        "date": 1790147552333,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.00980133774,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00149343536,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.00122533536,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011367556000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0de4b160e9693138b5c6b6141f4e1803ccc559c3",
          "message": "test(git): pin per-location identity and fix the includeIf location comment (#437)\n\n## What\n\n- `private_dot_config/git/personal.inc:1` now says the `includeIf` rules\nlive in `~/.gitconfig`. It used to say `~/.config/git/config`.\n- New `tests/test-git-identity.sh` runs\n`run_onchange_after_10-git-identity.sh` under a scratch `HOME` and\nchecks which file the script writes and which identity each location\nresolves.\n- New local pre-commit hook `git-identity` runs the test when the\nidentity script, `personal.inc`, or the test changes. CI already runs\n`pre-commit run --all-files` in `smoke.yml`, so the test runs there too.\n\nRefs #290\n\n## Why\n\n#290 was closed with option A (additive `git config --global` writes).\nThe triage traced its option B to a wrong assumption: that the scripted\nglobal config is `~/.config/git/config`. `git config --global` writes\n`~/.gitconfig` unless that file is absent and\n`$XDG_CONFIG_HOME/git/config` already exists (git-config(1),\n`--global`). On a fresh machine neither file exists, so the first write\nin `run_once_before_00-initial-setup.sh.tmpl` creates `~/.gitconfig` and\nall later writes go there. `personal.inc:1` recorded the same wrong\nassumption, and no check covered which file the identity script writes\nor whether the `includeIf` routing resolves.\n\nThe file matters for more than the comment. git reads the XDG file\nbefore `~/.gitconfig`, so an `includeIf` rule placed in the XDG file is\noverridden by the default `[user]` block in `~/.gitconfig`. The\n`includeif-written-to-xdg` mutation below shows this: all four personal\nlocations then resolve the work address.\n\n## How\n\nThe test copies `personal.inc` into `$HOME/.config/git/`, the same order\nchezmoi uses (files before `run_after` scripts). It then runs the\nidentity script under `env -i PATH=… HOME=<scratch>\nGIT_CONFIG_NOSYSTEM=1 GIT_CEILING_DIRECTORIES=<scratch>`. `env -i` also\ndrops the `GIT_DIR`/`GIT_INDEX_FILE` a calling git hook exports, and\n`XDG_CONFIG_HOME`/`GIT_CONFIG_GLOBAL` are unset. Assertions:\n\n1. Every config entry the script writes has origin `$HOME/.gitconfig`,\nand `includeIf.gitdir` entries are among them.\n2. `$HOME/.config/git/config` does not exist.\n3. Any `~/.gitconfig` or `~/.config/git/config` mention in\n`personal.inc` or the identity script names the file git actually wrote.\n4. New repos at `~/repos` (umbrella, exact `.git` match),\n`~/repos/laurigates/probe`, `~/.local/share/chezmoi` and\n`~/Documents/LakuVault` resolve `personal.inc`'s `user.email`.\n5. New repos at `~/work/probe` and `~/repos/other-org/probe` resolve the\ndefault `user.email`. The second one checks that the umbrella rule does\nnot widen to a `~/repos/` prefix.\n\nThe expected emails are not repeated in the test. The personal one is\nread with `git config --file personal.inc`, and the default is read from\nthe config the script wrote. A guard fails the run if either is empty or\nif they are equal, because the routing checks would then prove nothing.\n\nConfig reads use no scope flag and run outside any repo. On git 2.43,\n2.54 and 2.55, `git config --global --list` reads only `~/.gitconfig`\nonce that file exists and hides the XDG file, so a `--global` read would\nmiss entries written there. git-config(1) says `--global` reads both\nfiles. The hook's `files:` regex covers only the three files the test\nreads or executes. The triage suggested including\n`run_once_before_00-initial-setup.sh.tmpl`, but the test does not run\nit. There is no mise task because another PR is moving repo tasks into a\nrepo `.mise.toml`.\n\nTwo commits: the comment fix, then the test plus hook.\n\n## Tests\n\nIn the output below, `<default>` and `<personal>` stand for the two\naddresses.\n\nRED: the final test run against `be2fd3b`'s\n`run_onchange_after_10-git-identity.sh` and `personal.inc`, copied into\na scratch layout:\n\n```\ntests/test-git-identity.sh      # exit 1\n✗ FAIL: Comment names a file other than ~/.gitconfig:\n    private_dot_config/git/personal.inc:1:~/.config/git/config\nPassed: 5\nFailed: 1\n```\n\nThe same RED through the hook, with `be2fd3b`'s `personal.inc`\ntemporarily in the worktree:\n\n```\npre-commit run git-identity --files private_dot_config/git/personal.inc      # exit 1\ncheck per-location git identity routing..................................Failed\n✗ FAIL: Comment names a file other than ~/.gitconfig:\n    private_dot_config/git/personal.inc:1:~/.config/git/config\n```\n\nAt `be2fd3b` the behaviour was already correct, so assertions 1, 2, 4\nand 5 were checked against mutations. Each mutation is an exact-string\nedit of a scratch copy of the fixed files, and the harness first checks\nthat the edit string matched the expected number of times:\n\n| Mutation | Exit | Failing assertion(s) |\n|---|---|---|\n| none (control) | 0 | none |\n| script plants an empty `~/.config/git/config` before its first write |\n1 | 1 (all 6 entries in the XDG file), 2, 3 |\n| the four `includeIf` writes use `--file ~/.config/git/config` | 1 | 1\n(4 entries), 2, 4 (all four personal locations resolve `<default>`) |\n| umbrella `includeIf.gitdir:~/repos/.git` line removed | 1 | 4:\n`~/repos resolves '<default>', want personal` |\n| `~/repos/laurigates/` line removed | 1 | 4: `~/repos/laurigates/probe\nresolves '<default>'` |\n| trailing slash dropped (`gitdir:~/repos/laurigates`) | 1 | 4:\n`~/repos/laurigates/probe resolves '<default>'` |\n| umbrella widened to `gitdir:~/repos/` | 1 | 5:\n`~/repos/other-org/probe resolves '<personal>', want default` |\n| catch-all `includeIf.gitdir:~/` added | 1 | 5: both default locations\nresolve `<personal>` |\n| default `user.email` set to the personal address | 1 | guard (`Default\nand personal user.email are the same`), 5 |\n| `email` line removed from `personal.inc` | 1 | guard (`No user.email\nin …personal.inc`), 4 |\n| `personal.inc:1` comment reverted to `~/.config/git/config` | 1 | 3 |\n\nGREEN on the fixed tree:\n\n```\ntests/test-git-identity.sh      # exit 0\n✓ PASS: default=<default> personal=<personal>\n✓ PASS: 6 entries, all in ~/.gitconfig\n✓ PASS: ~/.config/git/config absent\n✓ PASS: 1 mention(s), all ~/.gitconfig\n✓ PASS: 4 personal locations resolve <personal>\n✓ PASS: 2 default locations resolve <default>\nPassed: 6\nFailed: 0\n```\n\n## Other instances\n\n`rg --hidden -g '!.git' -e '\\.config/git/config' -e\n'XDG_CONFIG_HOME[}]?/git/config' -e 'git/config\\b'` found only\n`personal.inc:1`, which is fixed. The control search for `personal.inc`\nfound its references in the identity script, so the search was reading\nthe tree. A wider search (`config/git`, `gitconfig`, `global git\nconfig`, `includeIf`, `git identity`) found no other wrong claims. The\nidentity script's own header names `~/.config/git/personal.inc`, which\nis correct, and assertion 3 now covers both files.\n\n## Verification\n\n- `shellcheck tests/test-git-identity.sh`: exit 0.\n- `tests/test-git-identity.sh` on macOS (git 2.55.0): exit 0, 6 passed.\n- Ubuntu 24.04 container (git 2.43.0), scratch copies: control exit 0.\nThe `removed-laurigates`, `planted-xdg-config`, `umbrella-widened` and\n`comment-reverted` mutations each exit 1 with the same failures as on\nmacOS.\n- `pre-commit run --all-files`: exit 0, including `check per-location\ngit identity routing ... Passed`.\n- `git commit` of the test ran the hook in the commit-hook environment:\n`Passed`.\n- Scoping: `pre-commit run git-identity --files README.md` reports `(no\nfiles to check) Skipped`.\n\n## Follow-ups\n\n- None. This PR needs no post-merge manual action. The next `chezmoi\napply` updates the comment in `~/.config/git/personal.inc`. The identity\nscript is unchanged, so its `run_onchange` hash does not change and it\ndoes not re-run.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01Q6aDMonZX35gYM9ZsKUfPv\n\n---------\n\nCo-authored-by: Claude Opus 5.5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-23T10:16:18+03:00",
          "tree_id": "692a0d7a3acbe2dc3f995962c4abc1329bd35233",
          "url": "https://github.com/laurigates/dotfiles/commit/0de4b160e9693138b5c6b6141f4e1803ccc559c3"
        },
        "date": 1790147817034,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.010892340833333333,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0016312093000000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013479191000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.01193512596,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3b2f2be1a4a428b7f9f20d7026d820fc14d5ae23",
          "message": "fix(mise): run repo tasks in the checkout and make lint tasks fail on findings (#450)\n\n## What\n\n- Moves the 24 tasks that read the dotfiles repo from the global mise\ntemplate (`private_dot_config/mise/config.toml.tmpl`) into the repo-root\n`.mise.toml`: `apply`, `diff`, `status`, `verify`, `check`, `edit`,\n`test` and the six `test:*` tasks, `lint` and the four `lint:*` tasks,\n`docker`, `qa`, `ci`, `clean`, `security:audit` and `security:scan`. The\nglobal template keeps the 13 tasks that do not read the repo (`setup*`,\n`update*`, `dev`, `info`, `doctor`, `docs`).\n- `lint:shell` runs shellcheck on every tracked `*.sh` and fails on\nfindings. Every lint task fails, and names the tool, when its linter is\nmissing or cannot run. `lint` runs all four linters and fails if any\nfailed.\n- Pins shellcheck 0.11.0 in `.mise.toml`, so a local `mise run\nlint:shell` and CI report the same findings. jdx/mise-action therefore\ninstalls it in the Build jobs too, and Renovate's mise manager will\npropose bumps. The Linters step runs on each bump PR, so a bump that\nadds findings fails before it can automerge.\n- Clears the 29 existing shellcheck findings and the 7 luacheck\nwarnings.\n- Adds `tests/test-mise-tasks.sh` and runs it in the smoke Linters job.\n\nBuilds on #449, which added the repo-root `.mise.toml` and the Linters\njob's \"Setup mise\" step.\n\n## Why\n\n`mise run lint:shell` never ran shellcheck (#398). The task block had\nthree causes:\n\n1. **Over-escaping.** The `lint:shell` run string is a TOML literal\nstring, which does no escape processing, so it kept `\\\\;`. find received\na stray `\\` and aborted with `find: -exec: no terminating \";\" or \"+\"`.\n2. **Lint tasks that cannot fail.** `find -exec shellcheck {} \\;`\ndiscards shellcheck's exit status, even once the escaping is fixed. The\naggregate `lint` also wrapped every linter in `|| { echo warning; }`.\n3. **Tasks ran in `$HOME`.** mise runs a task in the root of the config\nthat defines it, and for the global config that root is `$HOME`.\n`lint:actions` exited 3 with \"no project was found\". `lint:docs` ran the\nchezmoi-deployed copy `~/scripts/check-doc-references.py`, which crashed\non `git rev-parse` outside a repo. `clean` ran `find . -name \"*.tmp\"\n-delete` over the home directory. The #397\n`apply`/`diff`/`status`/`verify` guard resolved the chezmoi source from\n`$HOME`, so from a worktree those tasks acted on the main checkout. The\n`test:*` tasks ran the main checkout's copy of `tests/`.\n\nLauri chose to move the repo tasks into `.mise.toml`, to fix the\nexisting shellcheck findings in a separate commit, and to fold in\n`clean` and the #397 guard.\n\n## How\n\n1. `c445968 fix(mise)`: the move.\n- `apply`/`diff`/`status`/`verify` run `chezmoi --source \"$PWD\" …`,\nwhere `$PWD` is the root of the checkout running the task. `verify`\ndrops its `.` argument, which meant every target only while the task ran\nin `$HOME`.\n- `lint:shell` runs `git ls-files -z '*.sh' | xargs -0 shellcheck`.\nUnlike `find .`, it skips `.claude/worktrees/` and `tmp/`.\n- Each lint task runs `<linter> --version` first. `lint:lua` also prints\nthe Lua 5.5 crash (lunarmodules/luacheck#147) and the build that fixes\nit.\n- `lint` runs `mise run --continue-on-error --jobs 1 lint:shell :::\nlint:lua ::: lint:actions ::: lint:docs`. Its Brewfile step is gone: the\nrepo has no Brewfile, and the step checked `~/Brewfile` only because the\ntask ran in `$HOME`.\n   - The `test:*` tasks call `tests/…` by relative path.\n- `clean` excludes `.git` and `.claude/worktrees` with `-not -path`.\n`-prune` does not work here, because `-delete` implies `-depth` and\n`-prune` has no effect under `-depth`.\n- The global `dev` hint says `chezmoi apply` instead of `mise run\napply`. `CLAUDE.md` and `docs/mise-quick-reference.md` say where the\ntasks live.\n- `.mise.toml` contains no mise templates, so mise reads it without\n`mise trust`.\n2. `a9f7292 style(scripts)`: the 29 shellcheck findings, all\nbehaviour-preserving.\n- SC2155 is split into declaration and assignment where the command\ncannot fail on its input. Three sites keep the combined form with a\ndisable and a reason, because under `set -e` a split would abort where\nthe script now carries on: jq over the organize-stars state file,\norganize-stars' `gh api user/starred`, and `mktemp` in the unwired\n`generate-claude-completion.sh`.\n- Other disables, where a fix would change behaviour: SC2016 on GraphQL\nqueries, SC2153 for the `$NAME` that sketchybar sets, and SC1003 on an\nawk printf.\n3. `39cf76f style(nvim)`: the 7 luacheck warnings are six over-long\ncomments and the `MiniIcons` global, which is now listed in\n`.luacheckrc`. This is Claude's default; Lauri's decision covered only\nthe shellcheck findings.\n4. `8d3d935 ci(smoke)`: a Linters step runs `tests/test-mise-tasks.sh\n--require shellcheck,python3`.\n5. `14f306e docs(mise)`: the `Dockerfile` comment from #449 now says\nthat `.mise.toml` also holds template-free tasks. (Its second hunk\nedited the `trusted_config_paths` comment, which #449 removed before\nmerging, so the rebase dropped it.)\n6. `ffe566f test(mise)`: adds a second mise ceiling, so the test's\nscratch `$HOME` cannot load the real `~/.config/mise/config.toml` when\n`$TMPDIR` is under the real home.\n7. `9df58a7 test(mise)`: `${extra[@]+\"${extra[@]}\"}` for the optional\ntask args, because `\"${extra[@]}\"` on an empty array is an\nunbound-variable error under `set -u` before bash 4.4 (macOS `/bin/bash`\n3.2). Both bashes now report `passed=24 failed=0 skipped=2`.\n\nBehaviour changes:\n\n- These tasks exist only inside the dotfiles checkout or one of its\nworktrees. Outside it, use `chezmoi apply` and friends; outside the\nrepo, the old tasks also fell back to the pinned source dir.\n- A worktree whose branch predates this change has no tasks of its own.\nmise then loads the main checkout's `.mise.toml` as a parent config and\nruns its tasks there, so `mise run apply` applies main. That matches the\nbehaviour before this PR.\n\n## Tests\n\n`tests/test-mise-tasks.sh` checks six things:\n\n- **Static.** It renders the global template with chezmoi. No decoded\nrun string may hold `\\\\` or `-exec … \\;`. The 25 repo tasks must be in\n`.mise.toml` and not global. No global task may read the repo: the\nsource tree, a tracked top-level path, `.` as an input, a repo linter,\nor a dependency on a non-global task.\n- **Dir.** Every `.mise.toml` task runs in the repo root, from the root\nand from `tests/`. This runs with fresh mise state and no trust.\n- **Source.** A stub chezmoi confirms that apply/diff/status/verify pass\n`--source <this checkout>`.\n- **Clean.** `clean` deletes only inside the fixture checkout.\n- **Lint.** Each lint task must fail on a broken linter, pass a clean\nfixture, fail a planted finding and name its file, and pass this repo.\n- **Aggregate.** `lint` must show every available linter's finding.\n\nmise runs under `env -i` with an empty `HOME`.\n\nRED, the final test against the unfixed tree (a copy of 750463e):\n\n```\nMISE_TASKS_REPO=<copy of 750463e> tests/test-mise-tasks.sh\n  ✗ global task lint:shell: decoded run string holds a double backslash (TOML over-escaping): find . -name \"*.sh\" -not -path \"./node_modules/*\" -exec shellcheck {} \\;\n  ✗ global task lint: `-exec shellcheck ... \\;` discards shellcheck's exit status (use + or xargs)\n  ✗ global task clean runs in $HOME but reads `.` (the cwd): find . -name \"*.tmp\" -delete 2>/dev/null || true\n  ✗ status: chezmoi ran without --source <this checkout>: --source  status\n  ✗ clean deleted files outside this checkout: home/zz.tmp\n  ✗ lint:shell: rc=1 but zz-fixture.sh never named; it errored before checking: find: -exec: no terminating \";\" or \"+\"\n  ✗ lint:actions: rc=3 but zz-fixture.yml never named; it errored before checking: no project was found in any parent directories of \".../home\"\n  ✗ lint: exit 0 on the bad fixture (a linter failure was swallowed)\npassed=0 failed=100 skipped=0\n```\n\nGREEN:\n\n```\ntests/test-mise-tasks.sh                                   passed=24 failed=0 skipped=2   (macOS; Homebrew luacheck crashes, so lint:lua and lint-on-repo skip)\nPATH=<luarocks --dev luacheck>:$PATH tests/test-mise-tasks.sh   passed=28 failed=0 skipped=0\nubuntu:24.04, mise 2026.9.12, GNU find/xargs 4.9.0, no actionlint/luacheck:\ntests/test-mise-tasks.sh --require shellcheck,python3      passed=21 failed=0 skipped=3\ntests/test-mise-tasks.sh --require luacheck (macOS)        failed=1: \"luacheck is missing or cannot run here ... (--require luacheck)\"\n```\n\nControls: each regression was planted in a scratch copy and the\nunmodified test run against it. The clean copy passes (24/0/2), and\nevery planted copy fails:\n\n| Planted regression | Failing check |\n|---|---|\n| `clean` with `-prune` (the first version of this PR) | `clean deleted\nfiles outside this checkout: …/other/zz.tmp …/.git/zz.tmp` |\n| `lint:shell` as `find … -exec shellcheck {} \\;` | static `-exec … \\;`\n+ `exit 0 on a planted finding` |\n| `lint` ending in `\\|\\| true` | `lint: exit 0 on the bad fixture` |\n| `lint` without `--continue-on-error` | `these findings never appeared\n(it stopped early?): zz-fixture.yml zz-fixture-missing.md` |\n| `apply` as bare `chezmoi apply -v` | `apply: chezmoi ran without\n--source <this checkout>` |\n| global `shellcheck scripts/*.sh`, `nvim .`, `depends = [\"lint\"]` | one\nstatic failure each |\n| `clean` put back in the global template | `clean is a global task` +\nreads `.` |\n| `{{config_root}}` in a `.mise.toml` task | `mise tasks ls fails …\nConfig files … are not trusted` |\n| `lint:shell` without its `--version` check | `with a broken\nshellcheck, rc=1 and no 'shellcheck is missing or cannot run'` |\n| `xargs -0 shellcheck \\|\\| true` | `exit 0 on a planted finding` |\n| a new `.sh` with SC2086 / a doc with a dead link | `lint:shell: this\nrepo fails` / `lint:docs: this repo fails` |\n\n## Other instances\n\nFound and fixed:\n\n- The over-escaped `lint:shell`.\n- `lint`'s `-exec … \\;` and its warning-only wrappers.\n- `lint:actions`, `lint:docs`, `lint:lua` and `lint:shell` running in\n`$HOME`.\n- `clean` running in `$HOME`.\n- The four #397 tasks.\n- The `test:*` tasks that ran the main checkout's `tests/`.\n- `verify .`.\n- The 29 shellcheck findings and the 7 luacheck warnings.\n\nLeft, and why:\n\n- The justfile's `lint-shell`/`lint-lua`/`lint-actions`/`lint-brew`\nrecipes are the same \"cannot fail\" class. They print a warning and exit\n0 when the tool is missing, and `lint-shell`'s `find .` also walks\n`.claude/worktrees/` and `tmp/`. They are a second implementation\noutside the mise tasks this issue covers, so they are listed as a\nfollow-up.\n- `coverage.yml`'s shellcheck step reports to a step summary and never\nfails. It is a report by design; the Linters step is now the gate.\n- `[tasks.check] alias = \"status\"` defines `check` with the extra name\n`status` rather than aliasing `status`, so `mise run check` runs nothing\nand `qa`'s `check` dependency is a no-op. It moved unchanged.\n- `test:gh-completion` is not in `test`'s depends, and\n`tests/test-configure-makefile.sh` has no task. Both moved unchanged.\n- The Linters job does not install actionlint or luacheck, so those\nfixture checks skip in CI. Pre-commit already runs actionlint there.\n\n## Verification\n\n- `pre-commit run --all-files`: exit 0, every hook Passed or Skipped.\n- `actionlint .github/workflows/*.yml`: exit 0.\n- `git ls-files -z '*.sh' | xargs -0 shellcheck`: exit 0.\n- `tests/test-ci-pins.sh`: `PASS: CI toolchain pins hold (chezmoi\n2.72.2, online=0)`.\n- `bash tests/test-chezmoi-exact-guard.sh`: `Passed: 4, Failed: 0`.\n- `gitleaks git --log-opts=750463e..HEAD`: no leaks found.\n- Old vs new `generate-claude-completion-simple.sh`: byte-identical\n`dot_zfunc/_claude`, both with the real `claude` and with a stubbed\n`claude config --help`, so both brace-grouped sections ran.\n- The exact-guard hook's stderr is byte-identical old vs new on a\nstubbed pending deletion, scoped and unscoped. The replacement for `sed\n's/^/ /'` matches it on 6 inputs under bash 5.3 and `/bin/bash` 3.2.\n- On this machine, with the stale global config that still holds the old\ntasks, `mise tasks info lint:shell` from the worktree's `tests/`\nresolves to the worktree's `.mise.toml`, and `mise run lint:shell` exits\n0. `mise run test:ci-pins`, `test:context-budget` and `test:plugin-refs`\npass from `private_dot_config/`.\n- The global template renders to valid TOML. `tools.chezmoi` is 2.72.2\nthrough `include \".mise.toml\"`, and 13 tasks remain.\n- Not run: the new Linters step on a GitHub runner. The Ubuntu container\nrun above is the closest check.\n\n## Follow-ups\n\n- #448: apply the updated global mise config on each machine after\nmerge. Until then the stale global tasks remain, and outside the repo\n`mise run clean` still runs the old task that deletes `*.tmp` under\n`$HOME`.\n- #439: the remaining instances of this class: justfile lint recipes\nthat pass without their tool, the no-op `check` alias, tests no task\nruns, `security:audit` that cannot fail, and a luacheck that runs on Lua\n5.5 locally (`luarocks install --dev luacheck`; Homebrew's 1.2.0\ncrashes, lunarmodules/luacheck#147).\n- #443: `organize-stars.sh` reports success when `gh api` fails; the\nshellcheck commit kept that behaviour on purpose.\n\nFixes #398\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01Q6aDMonZX35gYM9ZsKUfPv\n\n---------\n\nCo-authored-by: Claude Opus 5.5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-23T10:16:45+03:00",
          "tree_id": "700386fe2c598e4ce5683bb74856e23553d29cc6",
          "url": "https://github.com/laurigates/dotfiles/commit/3b2f2be1a4a428b7f9f20d7026d820fc14d5ae23"
        },
        "date": 1790147862872,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.0077561909066666684,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00107036972,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0008966791200000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.018692997760000003,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f603d54aedf6a9f5aa24afd27de1dce0b11b3f44",
          "message": "ci(renovate): retire the per-repo Renovate runner in favour of the account-wide App (#438)\n\n> **Pre-merge requirement.** The `laurigates-renovate` App permissions\nare granted: since 2026-09-23 `GET /apps/laurigates-renovate` lists\n`\"statuses\":\"write\"` and `\"workflows\":\"write\"`, and Lauri accepted them\non the installation. Still to confirm: the account-wide runner's next\nscheduled pass completes on this repo. Its log has no `Repository has\nchanged during renovation - aborting (repository=laurigates/dotfiles)`\nline, and #379's body is updated (its Detected Dependencies still list\n`Homebrew/actions master`, which #430 changed to `main`). The runner\nlogs that line at info level, so no dispatch is needed. Merge only after\nthat pass. If the abort persists, removing the per-repo runner leaves\nthe repo with no working Renovate.\n\n## What\n\n- Deletes `.github/workflows/renovate.yml`, the per-repo Renovate\nrunner.\n- Changes `renovate.json5` from `schedule:weekly` to\n`schedule:weekends`.\n- Adds `tests/test-renovate-single-owner.sh`, a guard that fails when a\nworkflow runs Renovate, and wires it into `.pre-commit-config.yaml`.\n\n## Why\n\nTwo Renovate identities process this repo, and neither completes:\n\n- The per-repo workflow calls `reusable-renovate.yml@main` without an\n`app-id`, so it runs on `GITHUB_TOKEN` as `github-actions[bot]` and\nmaintains dashboard #373.\n- The account-wide runner uses the `laurigates-renovate` App and\nmaintains dashboard #379.\n\nRenovate treats commits by another author on its branch as manual edits.\n`renovate/pre-commit` was last written by `laurigates-renovate[bot]`, so\n#373 lists it as \"PR Edited (Blocked)\" and never opens its PR. The App\nrebases the same branch on each pass, then aborts with\n`repository-changed`, so the App has not edited #379's body since it\ncreated the issue on 2026-08-20. `GITHUB_TOKEN` also has no `workflows`\nscope. The \"Pin dependencies\" and major GitHub Actions branches only\nedit `.github/workflows/*.yml`, so they were never created. #375 and\n#376, the two PRs this runner did open, show no CI checks.\n\nLauri decided that the account-wide App owns this repo, rather than\nkeeping the per-repo runner and excluding this repo from the App.\n\nUnder that runner, `schedule:weekly` also blocks every update. It\nresolves to `* 0-3 * * 1` in `Europe/Helsinki`, Monday 00:00-03:59. The\naccount-wide runner is scheduled twice a day, but GitHub starts it hours\nlate. Its 199 scheduled starts from 2026-06-15 to 2026-09-22 fell\nbetween 03:02Z and 08:59Z or between 12:45Z and 23:46Z, and none was on\na Monday before 04:00 Helsinki time. Renovate's docs on `schedule`\ndescribe this failure: a window that the runner rarely reaches means\nupdates are regularly skipped.\n\n## How\n\n- **Runner.** The workflow file is deleted. The App's global config\nalready includes this repo through autodiscovery.\n- **Schedule.** `schedule:weekends` is `* * * * 0,6`, the whole of\nSaturday and Sunday in Helsinki time (checked in Renovate's\n`lib/config/presets/internal/schedule.preset.ts`). It matches the App's\naccount-wide default. Keeping it explicit in `renovate.json5` makes the\nrepo config readable without the global one. `timezone`,\n`enabledManagers` and `vulnerabilityAlerts` are unchanged.\n- **Account-wide defaults.** Under the App, the account-wide defaults\nalso apply: updates wait 3 days after release (security updates\nexcepted), and major updates need approval on the Dependency Dashboard.\n- **Guard.** `tests/test-renovate-single-owner.sh` scans the `uses:`\nvalues of `.github/workflows/*.y{a,}ml` for the two runner shapes used\nin this account: `renovatebot/github-action` and callers of\n`reusable-renovate.yml`. Commented-out lines, step names and trailing\ncomments that mention a runner are not flagged. The pre-commit hook runs\nit when a workflow file changes, and CI runs it through `pre-commit run\n--all-files` in `smoke.yml`. A per-repo runner can come back without\nanyone choosing it: the claude-plugins configure-workflows skill lists\n`renovate` as a required workflow for each of its project types, and the\nfoundryvtt-module template emits one. Each run also checks the pattern\nagainst planted fixtures (two runner shapes that must be flagged, and\ntwo non-runner workflows that must not be), so a broken pattern fails\nthe test instead of passing silently. A missing workflows directory also\nfails. The guard does not detect a Renovate container image or `npx\nrenovate` in a `run:` step.\n\nNo repo docs describe the per-repo runner. A grep of `docs/`, `README*`,\nevery `CLAUDE.md` and `.github/` for `renovate.yml`, `reusable-renovate`\nand Renovate `workflow_dispatch` instructions matches only the deleted\nfile. `scripts/check-doc-references.py` reports `DANGLING_COUNT=0`.\n\n## Tests\n\nRED, the guard run against the unfixed tree (be2fd3b's\n`.github/workflows`, extracted with `git archive`):\n\n```\n$ tests/test-renovate-single-owner.sh .github/workflows\nFAIL: per-repo Renovate runner found in .github/workflows:\n  .github/workflows/renovate.yml:39:    uses: laurigates/.github/.github/workflows/reusable-renovate.yml@main\nexit=1\n```\n\nGREEN, at this branch's HEAD, under bash 5 and macOS `/bin/bash` 3.2:\n\n```\n$ tests/test-renovate-single-owner.sh\nPASS: no per-repo Renovate runner in .github/workflows\nexit=0\n```\n\nThe commit `test(renovate): flag only uses: values in the runner guard`\nnarrows the pattern to `uses:` values. Its new fixture, a step named\n`Validate renovatebot/github-action inputs`, failed against the previous\npattern before the change:\n\n```\nFAIL: control fixture name-mention.yml was flagged; the patterns match non-runner lines\nexit=1\n```\n\nControls:\n\n- Four mutated copies of the script were each run against an empty\ndirectory, which the unmutated script passes. Each substitution was\nchecked to occur exactly once before it was applied.\n- Breaking `RUNNER_RE`: `FAIL: control fixture reusable-caller.yml was\nnot flagged` and `... action.yaml was not flagged`.\n- Dropping the `^[^#]*` comment filter: `FAIL: control fixture\nvalidator-only.yml was flagged`.\n- Reverting to the previous unanchored pattern: `FAIL: control fixture\nname-mention.yml was flagged`.\n- Letting the `uses:` value run into a trailing comment: `FAIL: control\nfixture name-mention.yml was flagged`.\n  - All four exit 1.\n- Planted workflows: a SHA-pinned `renovatebot/github-action`, a\nsingle-quoted `reusable-renovate.yaml@v1` caller, a double-quoted\naction, a local `./.github/workflows/reusable-renovate.yml` caller, and\na flow-mapping `- { uses: renovatebot/github-action@v46 }` are flagged\n(exit 1). A step name and a trailing comment that mention a runner pass\n(exit 0).\n- The pre-commit hook with a planted\n`.github/workflows/zz-planted-renovate.yml` (a copy of the deleted\nworkflow) fails: `hook id: renovate-single-owner`, `exit code: 1`.\n- The pre-#369 version of the workflow, `git show\n1166447^:.github/workflows/renovate.yml`, is flagged on the action\nshape: `renovate.yml:40: uses: renovatebot/github-action@v41.0.22`.\n\nFor the schedule, both configs were evaluated with Renovate's own code\n(renovate 44.108.2): `resolveConfigPresets` followed by\n`isScheduledNow`, with luxon's clock set to each of the runner's 199\nscheduled start times. The account-wide runner currently uses 43.288.0.\n`schedule.preset.ts` and\n`lib/workers/repository/update/branch/schedule.ts` are byte-identical at\nboth tags.\n\n```\nold  schedule=[\"* 0-3 * * 1\"]  timezone=Europe/Helsinki  in_schedule=0/199   weeks_with_in_schedule_run=0/15\nnew  schedule=[\"* * * * 0,6\"]  timezone=Europe/Helsinki  in_schedule=56/199  weeks_with_in_schedule_run=14/15\n```\n\nEvery complete week gets 4 in-schedule starts. The one week with 0 is\nthe current one, which has only reached Tuesday. As a control on the\nevaluator, Mon 01:30 and Mon 03:31 Helsinki are in schedule under the\nold config and out under the new one, and Sat 13:00 is the reverse. The\ntwo resolved configs differ only in the schedule cron and its preset\ndescription.\n\n## Other instances\n\nThe same pairing of the App with a per-repo `reusable-renovate.yml`\ncaller exists outside this repo, so this PR cannot fix it. The guard\nflags all three when pointed at their workflow files:\n\n- `laurigates/foundryvtt-mediasoup-webrtc` (`renovate.yml:26`,\ndashboards #134 and #139)\n- `laurigates/foundryvtt-render-on-demand` (`renovate.yml:26`,\ndashboards #2 and #7)\n- `laurigates/claude-plugins`\n`foundryvtt-plugin/templates/foundryvtt-module/.github/workflows/renovate.yml:26`,\nthe template both repos were generated from\n\nA schedule window the runner does not reach also exists for lock file\nmaintenance. `laurigates/claude-plugins` `renovate.json:115-118` and the\nApp's account-wide default both set `lockFileMaintenance.schedule` to\n`before 4am on the first day of the month`. One of the 199 starts fell\nbefore 04:00 Helsinki (a Friday, 02:46), and the six first-of-month\nstarts fell between 08:34 and 20:48 Helsinki. `isScheduledNow` puts 0 of\n199 starts in that window, so no pass in that period could run lock file\nmaintenance. This repo is not affected: its enabled managers\n(`github-actions`, `pre-commit`, `custom.regex`) have no lock files.\n\n## Verification\n\n- `shellcheck tests/test-renovate-single-owner.sh`: exit 0.\n- `actionlint`: exit 0.\n- `pre-commit run --from-ref origin/main --to-ref HEAD`: all hooks pass,\nincluding `check no per-repo Renovate runner workflow`. `pre-commit run\nrenovate-single-owner --all-files`, the CI shape, passes.\n- The guard runs from pre-commit, both on commit and in CI. It is not a\n`mise run test` task.\n- `renovate-config-validator --strict` passes on the old and the new\n`renovate.json5`. It also passes a planted `schedule:weekendz`, so it\ndoes not check preset names. That is why the validator is not added as a\npre-commit hook: it does not detect this class of problem, and it would\nadd the full `renovate` npm package to pre-commit.\n`resolveConfigPresets` rejects the planted typo with `Cannot find\npreset's package (schedule:weekendz)`.\n- `chezmoi managed` with an isolated config and state:\n`tests/test-renovate-single-owner.sh` is not managed, because `tests/`\nis in `.chezmoiignore`.\n\n## Follow-ups\n\n- **Pre-merge:** confirm from the next scheduled run's log that the pass\non this repo has no `repository-changed` abort (permissions granted\n2026-09-23).\n- #446: post-merge handover checks (#379 refreshes, #373 closed by hand,\n`renovate/pre-commit` rebuilt, the first App PR carries CI checks, the\nfirst `renovate/chezmoi` PR is not automerged).\n- laurigates/claude-plugins#2708: the `foundryvtt-module` scaffold emits\nthe same per-repo runner; two generated repos carry it (evidence comment\nadded there).\n- laurigates/claude-plugins#2745: the `configure-workflows` skill still\nrequires a per-repo Renovate workflow, and claude-plugins'\n`lockFileMaintenance` window is never reached by the account runner.\n- #442: `renovate.json5` is not in `.chezmoiignore`, so `chezmoi apply`\nwrites it to `~/renovate.json5`.\n\nRefs #373, #379\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01Q6aDMonZX35gYM9ZsKUfPv\n\n---------\n\nCo-authored-by: Claude Opus 5.5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-23T10:59:21+03:00",
          "tree_id": "9790a04c1b398e4192af893b122fabe5d2c87289",
          "url": "https://github.com/laurigates/dotfiles/commit/f603d54aedf6a9f5aa24afd27de1dce0b11b3f44"
        },
        "date": 1790150392187,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.010369372993333332,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015415704400000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.00125654184,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011669722000000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b8f9fccaead99438404111aa3adc7a7d731cbb31",
          "message": "chore(deps): Pin dependencies (#451)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n| [actions/cache](https://redirect.github.com/actions/cache) | action |\npin | `v4` → `v4.3.0` |\n| [actions/checkout](https://redirect.github.com/actions/checkout) |\naction | pin | `v4` → `v4.4.0` |\n|\n[actions/github-script](https://redirect.github.com/actions/github-script)\n| action | pin | `v7` → `v7.1.0` |\n| [actions/labeler](https://redirect.github.com/actions/labeler) |\naction | pin | `v5` → `v5.0.0` |\n| [actions/setup-node](https://redirect.github.com/actions/setup-node) |\naction | pin | `v4` → `v4.4.0` |\n|\n[actions/setup-python](https://redirect.github.com/actions/setup-python)\n| action | pin | `v5` → `v5.6.0` |\n|\n[actions/upload-artifact](https://redirect.github.com/actions/upload-artifact)\n| action | pin | `v4` → `v4.6.2` |\n| [anchore/sbom-action](https://redirect.github.com/anchore/sbom-action)\n| action | pin | `v0` → `v0.24.2` |\n| [anchore/scan-action](https://redirect.github.com/anchore/scan-action)\n| action | pin | `v4` → `v4.1.2` |\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | pin | `v1` → `v1.0.232` |\n|\n[codelytv/pr-size-labeler](https://redirect.github.com/codelytv/pr-size-labeler)\n| action | pin | `v1` → `v1.10.4` |\n| [jdx/mise-action](https://redirect.github.com/jdx/mise-action) |\naction | pin | `v4` → `v4.3.0` |\n| [laurigates/.github](https://redirect.github.com/laurigates/.github) |\naction | pinDigest | → `308861c` |\n|\n[lycheeverse/lychee-action](https://redirect.github.com/lycheeverse/lychee-action)\n| action | pinDigest | → `e747777` |\n| [oven-sh/setup-bun](https://redirect.github.com/oven-sh/setup-bun) |\naction | pin | `v2` → `v2.2.0` |\n\n---\n\n> [!WARNING]\n> Some dependencies could not be looked up. Check the [Dependency\nDashboard](../issues/379) for more information.\n\nAdd the preset `:preserveSemverRanges` to your config if you don't want\nto pin your dependencies.\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-09-23T18:24:18Z",
          "tree_id": "5b95859056a80a1a30b445c0bf4ca04a18aba877",
          "url": "https://github.com/laurigates/dotfiles/commit/b8f9fccaead99438404111aa3adc7a7d731cbb31"
        },
        "date": 1790187898209,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.008493268126666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00108274282,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009237776200000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.007971688680000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "45f075c38d9cc8d3aae01e827d22654468a6f54f",
          "message": "chore(deps): update pre-commit hooks (#452)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n|\n[JohnnyMorganz/StyLua](https://redirect.github.com/JohnnyMorganz/StyLua)\n| repository | minor | `v2.1.0` → `v2.5.2` |\n|\n[compilerla/conventional-pre-commit](https://redirect.github.com/compilerla/conventional-pre-commit)\n| repository | minor | `v4.2.0` → `v4.4.0` |\n| [gitleaks/gitleaks](https://redirect.github.com/gitleaks/gitleaks) |\nrepository | patch | `v8.30.0` → `v8.30.1` |\n| [rhysd/actionlint](https://redirect.github.com/rhysd/actionlint) |\nrepository | patch | `v1.7.7` → `v1.7.12` |\n\n---\n\n> [!WARNING]\n> Some dependencies could not be looked up. Check the [Dependency\nDashboard](../issues/379) for more information.\n\nNote: The `pre-commit` manager in Renovate is not supported by the\n`pre-commit` maintainers or community. Please do not report any problems\nthere, instead [create a Discussion in the Renovate\nrepository](https://redirect.github.com/renovatebot/renovate/discussions/new)\nif you have any questions.\n\n---\n\n### Release Notes\n\n<details>\n<summary>JohnnyMorganz/StyLua (JohnnyMorganz/StyLua)</summary>\n\n###\n[`v2.5.2`](https://redirect.github.com/JohnnyMorganz/StyLua/releases/tag/v2.5.2)\n\n[Compare\nSource](https://redirect.github.com/JohnnyMorganz/StyLua/compare/v2.5.1...v2.5.2)\n\n*There were no code changes in this release, it was just a fix to npm\npublishing, see\n<https://github.com/JohnnyMorganz/StyLua/releases/tag/v2.5.0> for the\nmain updates*\n\n#### \\[2.5.2] - 2026-05-16\n\n##### Fixed\n\n- Fixed npm publishing failing provenance validation due to\nnormalization of repository URL\n\n**Full Changelog**:\n<https://github.com/JohnnyMorganz/StyLua/compare/v2.5.1...v2.5.2>\n\n###\n[`v2.5.1`](https://redirect.github.com/JohnnyMorganz/StyLua/releases/tag/v2.5.1)\n\n[Compare\nSource](https://redirect.github.com/JohnnyMorganz/StyLua/compare/v2.5.0...v2.5.1)\n\n*There were no code changes in this release, it was an attempt to fix\nnpm publishing, see\n<https://github.com/JohnnyMorganz/StyLua/releases/tag/v2.5.0> for the\nmain updates*\n\n#### \\[2.5.1] - 2026-05-16\n\n##### Fixed\n\n- Fixed npm publishing by bumping Node.js from 22 to 24 in CI workflows\nto support npm trusted publishing\n\n**Full Changelog**:\n<https://github.com/JohnnyMorganz/StyLua/compare/v2.5.0...v2.5.1>\n\n###\n[`v2.5.0`](https://redirect.github.com/JohnnyMorganz/StyLua/releases/tag/v2.5.0)\n\n[Compare\nSource](https://redirect.github.com/JohnnyMorganz/StyLua/compare/v2.4.1...v2.5.0)\n\n#### \\[2.5.0] - 2026-05-16\n\n##### Added\n\n- Luau: Added support for `const` variable assignments (`const x = 1`)\nand `const function` declarations\n([#&#8203;1102](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1102))\n\n##### Changed\n\n- The npm package `@johnnymorganz/stylua-bin` now ships pre-built\nbinaries via platform-specific optional packages\n(`@johnnymorganz/stylua-bin-linux-x64`, `-linux-arm64`, `-darwin-x64`,\n`-darwin-arm64`, `-win32-x64`) instead of downloading the binary at\ninstall time. This makes the packages self-contained with no extra\ndependencies.\n\n##### Fixed\n\n- Fixed npm publishing by bumping Node.js from 16 to 22 in CI workflows\nto support npm trusted publishing\n- Luau: Fixed union/intersection type definitions not being hung when\nthe type alone fits within the column width but the full line (including\n`=`) exceeds it\n([#&#8203;1104](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1104))\n- Luau: Fixed stray leading newlines not being removed from `local\nfunction` and `const function` declarations that have attributes (e.g.\n`@native`) at the start of a block\n([#&#8203;1109](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1109))\n\n***\n\n**Full Changelog**:\n<https://github.com/JohnnyMorganz/StyLua/compare/v2.4.1...v2.5.0>\n\n###\n[`v2.4.1`](https://redirect.github.com/JohnnyMorganz/StyLua/releases/tag/v2.4.1)\n\n[Compare\nSource](https://redirect.github.com/JohnnyMorganz/StyLua/compare/v2.4.0...v2.4.1)\n\n#### \\[2.4.1] - 2026-04-06\n\n##### Fixed\n\n- Luau: Fixed panic when formatting explicit type instantiation\n(`f<<T>>()`) inside a nested function call argument (e.g. as a callback)\n([#&#8203;1088](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1088))\n- Luau: Fixed parentheses being incorrectly removed from single-element\ntype packs in explicit type instantiation, e.g. `f<<(number)>>(10)`\nbecoming `f<<number>>(10)`\n([#&#8203;1089](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1089))\n\n***\n\n**Full Changelog**:\n<https://github.com/JohnnyMorganz/StyLua/compare/v2.4.0...v2.4.1>\n\n###\n[`v2.4.0`](https://redirect.github.com/JohnnyMorganz/StyLua/releases/tag/v2.4.0)\n\n[Compare\nSource](https://redirect.github.com/JohnnyMorganz/StyLua/compare/v2.3.1...v2.4.0)\n\n#### \\[2.4.0] - 2026-03-07\n\n##### Added\n\n- Added flag `--no-ignore-vcs` to continue formatting files listed in a\n`.gitignore` file, instead of skipping over them\n([#&#8203;895](https://redirect.github.com/JohnnyMorganz/StyLua/issues/895))\n- Support `call_parentheses = Input` in editorconfig\n([#&#8203;1057](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1057))\n- Luau: Support formatting explicit type instantiations (`f<<T>>()`,\n`obj:method<<T>>()`)\n- Support `stylua_syntax` and `stylua_block_newline_gaps` properties in\neditorconfig\n([#&#8203;1054](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1054))\n\n##### Fixed\n\n- Fixed syntax error in output when a single-line comment appears\nbetween an index suffix and a table call argument, e.g. `foo.bar --\ncomment { }`\n([#&#8203;873](https://redirect.github.com/JohnnyMorganz/StyLua/issues/873))\n- Fixed malformed formatting when a binary expression inside of a\nfunction call with comments around the operators is incorrectly\ncollapsed onto one line\n([#&#8203;996](https://redirect.github.com/JohnnyMorganz/StyLua/issues/996))\n- Fixed repeated unary minus on long lines being collapsed into a\ncomment, e.g. `- - - - -5` becoming `-----5`\n([#&#8203;1075](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1075))\n- Fixed `--preserve-block-newline-gaps` CLI flag not being applied as a\nconfig override\n- Fixed LSP not respecting `.stylua.toml` on Windows due to incorrect\nfile URI to path conversion\n([#&#8203;1051](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1051))\n\n***\n\n#### External Contributions\n\n- Remove WASM build workaround by\n[@&#8203;magic-akari](https://redirect.github.com/magic-akari) in\n[#&#8203;1060](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1060)\n- Fix `call_parentheses = Input` don't work in editorconfig by\n[@&#8203;phanen](https://redirect.github.com/phanen) in\n[#&#8203;1057](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1057)\n- Fix path conversion on Windows by\n[@&#8203;8LWXpg](https://redirect.github.com/8LWXpg) in\n[#&#8203;1068](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1068)\n\n#### New Contributors\n\n- [@&#8203;8LWXpg](https://redirect.github.com/8LWXpg) made their first\ncontribution in\n[#&#8203;1068](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1068)\n\n**Full Changelog**:\n<https://github.com/JohnnyMorganz/StyLua/compare/v2.3.1...v2.4.0>\n\n###\n[`v2.3.1`](https://redirect.github.com/JohnnyMorganz/StyLua/releases/tag/v2.3.1)\n\n[Compare\nSource](https://redirect.github.com/JohnnyMorganz/StyLua/compare/v2.3.0...v2.3.1)\n\n#### \\[2.3.1] - 2025-11-01\n\n##### Fixed\n\n- Use character-wised diff instead of byte-wise diff in the LSP server\nso that it can handle multi-byte characters\n([#&#8203;1042](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1042),\n[#&#8203;1043](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1043)).\n\n***\n\n#### External Contributions\n\n- fix: Handle Unicode characters in LSP formatting by\n[@&#8203;Davidyz](https://redirect.github.com/Davidyz) in\n[#&#8203;1044](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1044)\n\n#### New Contributors\n\n- [@&#8203;Davidyz](https://redirect.github.com/Davidyz) made their\nfirst contribution in\n[#&#8203;1044](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1044)\n\n**Full Changelog**:\n<https://github.com/JohnnyMorganz/StyLua/compare/v2.3.0...v2.3.1>\n\n###\n[`v2.3.0`](https://redirect.github.com/JohnnyMorganz/StyLua/releases/tag/v2.3.0)\n\n[Compare\nSource](https://redirect.github.com/JohnnyMorganz/StyLua/compare/v2.2.0...v2.3.0)\n\n#### \\[2.3.0] - 2025-09-27\n\n##### Added\n\n- The language server has an initialization option called\n`respect_editor_formatting_options`.\nIf it's true, the formatting handler will override the configurations\n`indent-width` and `indent-type` with values from\n[FormattingOptions](https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/#formattingOptions)\n\n##### Changed\n\n- In language server mode, compute the difference between the\nunformatted and formatted document and only respond with the changes,\nrather than sending an edit for the whole file\n- Include `serverInfo` in the language server's\n[`InitializeResponse`](https://microsoft.github.io/language-server-protocol/specifications/lsp/3.17/specification/#initializeResult)\n\n##### Fixed\n\n- Fixed comments lost from expression after parentheses are removed when\nwe are attempting to \"hang\" the expression.\n([#&#8203;1033](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1033))\n- Fixed `document_range_formatting_provider` capability missing from\n`ServerCapabilities` in language server mode\n- Fixed current working directory incorrectly used as config search root\nin language server mode -- now, the root of the opened workspace is used\ninstead\n([#&#8203;1032](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1032))\n- Language server mode now correctly respects `.styluaignore` files\n([#&#8203;1035](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1035))\n- Luau: Fixed parentheses incorrectly removed on a single type that is\nthe default for a variadic generic parameter\n([#&#8203;1038](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1038))\n\n***\n\n#### External Contributions\n\n- Smaller text edits in lsp formatting handler by\n[@&#8203;TungstnBallon](https://redirect.github.com/TungstnBallon) in\n[#&#8203;1031](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1031)\n\n#### New Contributors\n\n- [@&#8203;TungstnBallon](https://redirect.github.com/TungstnBallon)\nmade their first contribution in\n[#&#8203;1031](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1031)\n\n**Full Changelog**:\n<https://github.com/JohnnyMorganz/StyLua/compare/v2.2.0...v2.3.0>\n\n###\n[`v2.2.0`](https://redirect.github.com/JohnnyMorganz/StyLua/releases/tag/v2.2.0)\n\n[Compare\nSource](https://redirect.github.com/JohnnyMorganz/StyLua/compare/v2.1.0...v2.2.0)\n\n#### \\[2.2.0] - 2025-09-14\n\n##### Added\n\n- Added option `block_newline_gaps` to determine whether newline gaps at\nthe start / end of blocks should be preserved. Defaults to `Never`,\nwhich is the original behaviour.\n([#&#8203;857](https://redirect.github.com/JohnnyMorganz/StyLua/pull/857))\n- StyLua can now run in a language server mode. Start StyLua with\n`stylua --lsp` and connect with a language client.\n([#&#8203;936](https://redirect.github.com/JohnnyMorganz/StyLua/issues/936))\n\n##### Changed\n\n- Luau: Improved union of tables formatting to hang the union type\nrather than attempt to hug all the tables together\n([#&#8203;958](https://redirect.github.com/JohnnyMorganz/StyLua/issues/958))\n\n##### Fixed\n\n- Fixed formatting of index containing brackets string in parentheses\n([#&#8203;992](https://redirect.github.com/JohnnyMorganz/StyLua/pull/992))\n- Fixed goto not being recognised for LuaJIT\n([#&#8203;986](https://redirect.github.com/JohnnyMorganz/StyLua/issues/986))\n- Fixed semicolon removed after a statement ending with an if-expression\nleading to ambiguous syntax when the next line begins with parentheses\n([#&#8203;1010](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1010))\n- Luau: Fixed malformed formatting when there is a comment after a type\nspecifier in a local assignment\n([#&#8203;995](https://redirect.github.com/JohnnyMorganz/StyLua/issues/995))\n- Luau: Fixed long type union formatted onto a single line if there is a\ncomment in between the equals sign and the type union in a type\ndeclaration\n([#&#8203;1007](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1007))\n- Fixed StyLua installation via pip / uv for Windows\n([#&#8203;1018](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1018))\n\n***\n\n#### External Contributions\n\n- Fix formatting of index containing brackets string in parentheses by\n[@&#8203;phanen](https://redirect.github.com/phanen) in\n[#&#8203;992](https://redirect.github.com/JohnnyMorganz/StyLua/pull/992)\n- Fix goto not being recognised for LuaJIT by\n[@&#8203;Sainan](https://redirect.github.com/Sainan) in\n[#&#8203;998](https://redirect.github.com/JohnnyMorganz/StyLua/pull/998)\n- Add option to preserve newline gaps for blocks by\n[@&#8203;InoUno](https://redirect.github.com/InoUno) in\n[#&#8203;857](https://redirect.github.com/JohnnyMorganz/StyLua/pull/857)\n- feat: Stylua LSP server by\n[@&#8203;PolyMeilex](https://redirect.github.com/PolyMeilex) in\n[#&#8203;970](https://redirect.github.com/JohnnyMorganz/StyLua/pull/970)\n- fix(release-gitter): correct Windows asset name for pip build by\n[@&#8203;izzalDev](https://redirect.github.com/izzalDev) in\n[#&#8203;1018](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1018)\n\n#### New Contributors\n\n- [@&#8203;Sainan](https://redirect.github.com/Sainan) made their first\ncontribution in\n[#&#8203;998](https://redirect.github.com/JohnnyMorganz/StyLua/pull/998)\n- [@&#8203;InoUno](https://redirect.github.com/InoUno) made their first\ncontribution in\n[#&#8203;857](https://redirect.github.com/JohnnyMorganz/StyLua/pull/857)\n- [@&#8203;PolyMeilex](https://redirect.github.com/PolyMeilex) made\ntheir first contribution in\n[#&#8203;970](https://redirect.github.com/JohnnyMorganz/StyLua/pull/970)\n- [@&#8203;izzalDev](https://redirect.github.com/izzalDev) made their\nfirst contribution in\n[#&#8203;1018](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1018)\n\n**Full Changelog**:\n<https://github.com/JohnnyMorganz/StyLua/compare/v2.1.0...v2.2.0>\n\n</details>\n\n<details>\n<summary>compilerla/conventional-pre-commit\n(compilerla/conventional-pre-commit)</summary>\n\n###\n[`v4.4.0`](https://redirect.github.com/compilerla/conventional-pre-commit/releases/tag/v4.4.0)\n\n[Compare\nSource](https://redirect.github.com/compilerla/conventional-pre-commit/compare/v4.3.0...v4.4.0)\n\n#### What's Changed\n\n- chore(pre-commit): autoupdate hooks by\n[@&#8203;pre-commit-ci](https://redirect.github.com/pre-commit-ci)\\[bot]\nin\n[#&#8203;141](https://redirect.github.com/compilerla/conventional-pre-commit/pull/141)\n- feat: allow # in scope by\n[@&#8203;aeyoll](https://redirect.github.com/aeyoll) in\n[#&#8203;148](https://redirect.github.com/compilerla/conventional-pre-commit/pull/148)\n- chore(pre-commit): autoupdate hooks by\n[@&#8203;pre-commit-ci](https://redirect.github.com/pre-commit-ci)\\[bot]\nin\n[#&#8203;144](https://redirect.github.com/compilerla/conventional-pre-commit/pull/144)\n- chore(deps): bump actions/checkout from 5 to 6 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;143](https://redirect.github.com/compilerla/conventional-pre-commit/pull/143)\n\n#### New Contributors\n\n- [@&#8203;aeyoll](https://redirect.github.com/aeyoll) made their first\ncontribution in\n[#&#8203;148](https://redirect.github.com/compilerla/conventional-pre-commit/pull/148)\n\n**Full Changelog**:\n<https://github.com/compilerla/conventional-pre-commit/compare/v4.3.0...v4.4.0>\n\n###\n[`v4.3.0`](https://redirect.github.com/compilerla/conventional-pre-commit/releases/tag/v4.3.0)\n\n[Compare\nSource](https://redirect.github.com/compilerla/conventional-pre-commit/compare/v4.2.0...v4.3.0)\n\n#### What's Changed\n\n- fix: scope now allows usage of dots by\n[@&#8203;ddluke](https://redirect.github.com/ddluke) in\n[#&#8203;140](https://redirect.github.com/compilerla/conventional-pre-commit/pull/140)\n- chore(deps): bump actions/setup-python from 5 to 6 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;138](https://redirect.github.com/compilerla/conventional-pre-commit/pull/138)\n- chore(deps): bump actions/checkout from 4 to 5 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;137](https://redirect.github.com/compilerla/conventional-pre-commit/pull/137)\n- chore(pre-commit): autoupdate hooks by\n[@&#8203;pre-commit-ci](https://redirect.github.com/pre-commit-ci)\\[bot]\nin\n[#&#8203;136](https://redirect.github.com/compilerla/conventional-pre-commit/pull/136)\n\n#### New Contributors\n\n- [@&#8203;ddluke](https://redirect.github.com/ddluke) made their first\ncontribution in\n[#&#8203;140](https://redirect.github.com/compilerla/conventional-pre-commit/pull/140)\n\n**Full Changelog**:\n<https://github.com/compilerla/conventional-pre-commit/compare/v4.2.0...v4.3.0>\n\n</details>\n\n<details>\n<summary>gitleaks/gitleaks (gitleaks/gitleaks)</summary>\n\n###\n[`v8.30.1`](https://redirect.github.com/gitleaks/gitleaks/releases/tag/v8.30.1)\n\n[Compare\nSource](https://redirect.github.com/gitleaks/gitleaks/compare/v8.30.0...v8.30.1)\n\n#### Changelog\n\n-\n[`83d9cd6`](https://redirect.github.com/gitleaks/gitleaks/commit/83d9cd684c87d95d656c1458ef04895a7f1cbd8e)\nupdate goreleaser\n-\n[`8d1f98c`](https://redirect.github.com/gitleaks/gitleaks/commit/8d1f98c7967eb1e79cb44ac6241a124e145d2165)\nRemoved unnecessary functions from report template\n([#&#8203;2040](https://redirect.github.com/gitleaks/gitleaks/issues/2040))\n-\n[`ca20267`](https://redirect.github.com/gitleaks/gitleaks/commit/ca20267a84aa1fa2c2a9c1a13cdb50cafb48eeb0)\nits the simple things\n([#&#8203;2020](https://redirect.github.com/gitleaks/gitleaks/issues/2020))\n-\n[`b66ac75`](https://redirect.github.com/gitleaks/gitleaks/commit/b66ac75e4fa93d86d78fccd6e2f36d2c0698b2a2)\nbuild: switch to Go 1.24\n([#&#8203;2002](https://redirect.github.com/gitleaks/gitleaks/issues/2002))\n\n</details>\n\n<details>\n<summary>rhysd/actionlint (rhysd/actionlint)</summary>\n\n###\n[`v1.7.12`](https://redirect.github.com/rhysd/actionlint/blob/HEAD/CHANGELOG.md#v1712---2026-03-30)\n\n[Compare\nSource](https://redirect.github.com/rhysd/actionlint/compare/v1.7.11...v1.7.12)\n\n- Support the [`timezone` configuration in\n`on.schedule`](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#onschedule)\nwith checks for IANA timezone string. See the\n[documentation](https://redirect.github.com/rhysd/actionlint/blob/main/docs/checks.md#check-cron-syntax-and-timezone)\nfor more details. Note that actionlint starts to embed the timezone\ndatabase in the executables from this version so the binary sizes\nslightly increase.\n([#&#8203;641](https://redirect.github.com/rhysd/actionlint/issues/641),\nthanks\n[@&#8203;martincostello](https://redirect.github.com/martincostello))\n  ```yaml\n  on:\n    schedule:\n      # ERROR: The timezone is not a valid IANA timezone string\n      - cron: '*/5 * * * *'\n        timezone: 'Asia/Somewhere'\n  ```\n- Support the [`jobs.<job_name>.environment.deployment`\nconfiguration](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments#using-environments-without-deployments).\n([#&#8203;639](https://redirect.github.com/rhysd/actionlint/issues/639),\nthanks [@&#8203;springmeyer](https://redirect.github.com/springmeyer))\n- Support the [`macos-26-intel` runner\nlabel](https://github.blog/changelog/2026-02-26-macos-26-is-now-generally-available-for-github-hosted-runners/).\n([#&#8203;629](https://redirect.github.com/rhysd/actionlint/issues/629),\nthanks [@&#8203;hugovk](https://redirect.github.com/hugovk))\n- Fix the [table of webhook activity\ntypes](https://redirect.github.com/rhysd/actionlint/blob/main/all_webhooks.go)\nare outdated by rebuilding the [script to scrape the\ntable](https://redirect.github.com/rhysd/actionlint/tree/main/scripts/generate-webhook-events)\nfrom scratch.\n- Support Go 1.26 and drop the support for Go 1.24. Now supported\nversions are 1.25 and 1.26.\n- Tests are run on arm64 Windows in CI.\n- Update the popular actions data set to the latest.\n\n\\[Changes]\\[v1.7.12]\n\n<a id=\"v1.7.11\"></a>\n\n###\n[`v1.7.11`](https://redirect.github.com/rhysd/actionlint/blob/HEAD/CHANGELOG.md#v1711---2026-02-14)\n\n[Compare\nSource](https://redirect.github.com/rhysd/actionlint/compare/v1.7.10...v1.7.11)\n\n- Support the [`case()`\nfunction](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#case)\nin `${{ }}` expressions which was recently added to GitHub Actions.\n([#&#8203;612](https://redirect.github.com/rhysd/actionlint/issues/612),\n[#&#8203;614](https://redirect.github.com/rhysd/actionlint/issues/614),\nthanks [@&#8203;heppu](https://redirect.github.com/heppu))\n  ```yaml\n  env:\n    # ERROR: case() requires an odd number of arguments\n    ENVIRONMENT: |-\n      ${{ case(\n        github.ref == 'refs/heads/main', 'production',\n        github.ref == 'refs/heads/staging', 'staging'\n      ) }}\n  ```\n- Support new `macos-26-large` and `windows-2025-vs2026` runner labels.\nSee the [GitHub's\nannounce](https://github.blog/changelog/2026-02-05-github-actions-early-february-2026-updates/)\nfor more details.\n([#&#8203;615](https://redirect.github.com/rhysd/actionlint/issues/615),\nthanks [@&#8203;hugovk](https://redirect.github.com/hugovk) and\n[@&#8203;muzimuzhi](https://redirect.github.com/muzimuzhi))\n- Enable [Artifact\nattestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations)\nfor the released binaries. From v1.7.11 [`gh`\ncommand](https://cli.github.com/) can verify the integrity of the\ndownloaded binaries as follows. The verification is highly recommended\nin terms of supply chain security.\n([#&#8203;608](https://redirect.github.com/rhysd/actionlint/issues/608),\nthanks [@&#8203;takaram](https://redirect.github.com/takaram))\n  ```console\n$ gh release download --repo rhysd/actionlint --pattern\n'*_darwin_amd64.tar.gz' v1.7.11\n$ gh attestation verify --repo rhysd/actionlint\nactionlint_1.7.11_darwin_amd64.tar.gz\nLoaded digest\nsha256:17ffc17fed8f0258ef6ad4aed932d3272464c7ef7d64e1cb0d65aa97c9752107\nfor file://actionlint_1.7.11_darwin_amd64.tar.gz\n  Loaded 1 attestation from GitHub API\n\n  The following policy criteria will be enforced:\n- Predicate type must match:................\nhttps://slsa.dev/provenance/v1\n  - Source Repository Owner URI must match:... https://github.com/rhysd\n- Source Repository URI must match:.........\nhttps://github.com/rhysd/actionlint\n- Subject Alternative Name must match regex:\n(?i)^https://github.com/rhysd/actionlint/\n- OIDC Issuer must match:...................\nhttps://token.actions.githubusercontent.com\n\n  ✓ Verification succeeded!\n\n  The following 1 attestation matched the policy criteria\n\n  - Attestation #&#8203;1\n    - Build repo:..... rhysd/actionlint\n    - Build workflow:. .github/workflows/release.yaml@refs/tags/v1.7.11\n    - Signer repo:.... rhysd/actionlint\n    - Signer workflow: .github/workflows/release.yaml@refs/tags/v1.7.11\n  ```\n- Report path filters with `./` as error because they never match\nanything.\n([#&#8203;521](https://redirect.github.com/rhysd/actionlint/issues/521))\n  ```yaml\n  on:\n    push:\n      paths:\n        # ERROR: This never matches anything. `foo/bar.txt` is correct.\n        - ./foo/bar.txt\n  ```\n- Fix comparing matrix items when an item is a super set of another\nitem.\n([#&#8203;523](https://redirect.github.com/rhysd/actionlint/issues/523),\n[#&#8203;613](https://redirect.github.com/rhysd/actionlint/issues/613),\nthanks\n[@&#8203;michaelgruenewald](https://redirect.github.com/michaelgruenewald))\n- Fix stack overflow crash by a recursive anchor in matrix items.\n([#&#8203;610](https://redirect.github.com/rhysd/actionlint/issues/610))\n- Fix an unassigned variable false positive from shellcheck by disabling\nSC2153 rule.\n([#&#8203;573](https://redirect.github.com/rhysd/actionlint/issues/573))\n- Reduce the number of memory allocations on resolving anchors.\n- Update the popular actions data set to the latest.\n- Update Go dependencies to the latest.\n- Remove legacy Homebrew formula in rhysd/actionlint repository in favor\nof the [cask\npackage](https://redirect.github.com/rhysd/actionlint/blob/main/Casks/actionlint.rb).\nNote that this change does not affect Homebrew's official formula.\n- Add a link to the release page of the version in the\n[playground](https://rhysd.github.io/actionlint/).\n\n\\[Changes]\\[v1.7.11]\n\n<a id=\"v1.7.10\"></a>\n\n###\n[`v1.7.10`](https://redirect.github.com/rhysd/actionlint/blob/HEAD/CHANGELOG.md#v1710---2025-12-30)\n\n[Compare\nSource](https://redirect.github.com/rhysd/actionlint/compare/v1.7.9...v1.7.10)\n\n- Support [YAML anchors and\naliases](https://yaml.org/spec/1.2.2/#&#8203;71-alias-nodes) (`&anchor`\nand `*anchor`) in workflow files. In addition to parsing YAML anchors\ncorrectly, actionlint checks unused and undefined anchors. See the\n[document](https://redirect.github.com/rhysd/actionlint/blob/main/docs/checks.md#yaml-anchors)\nfor more details.\n([#&#8203;133](https://redirect.github.com/rhysd/actionlint/issues/133),\nthanks [@&#8203;srz-zumix](https://redirect.github.com/srz-zumix) for\nthe initial implementation at\n[#&#8203;568](https://redirect.github.com/rhysd/actionlint/issues/568)\nand [@&#8203;alexaandru](https://redirect.github.com/alexaandru) for\ntrying another approach at\n[#&#8203;557](https://redirect.github.com/rhysd/actionlint/issues/557))\n  ```yaml\n  jobs:\n    test:\n      runs-on: ubuntu-latest\n      services:\n        nginx:\n          image: nginx:latest\n          credentials: &credentials\n            username: ${{ secrets.user }}\n            password: ${{ secrets.password }}\n      steps:\n        - run: ./download.sh\n          # OK: Valid alias to &credentials\n          env: *credentials\n        - run: ./check.sh\n          # ERROR: Undefined anchor 'credential'\n          env: *credential\n        - run: ./upload.sh\n          # ERROR: Unused anchor 'credentials'\n          env: &credentials\n  ```\n- Remove support for `*-xl` macOS runner labels because they were\n[dropped](https://github.blog/changelog/2024-08-19-notice-of-upcoming-deprecations-and-breaking-changes-in-github-actions-runners/).\n([#&#8203;592](https://redirect.github.com/rhysd/actionlint/issues/592),\nthanks [@&#8203;muzimuzhi](https://redirect.github.com/muzimuzhi))\n- Remove support for the macOS 13 runner labels because they were\n[dropped on Dec 4,\n2025](https://github.blog/changelog/2025-09-19-github-actions-macos-13-runner-image-is-closing-down/).\n([#&#8203;593](https://redirect.github.com/rhysd/actionlint/issues/593),\nthanks [@&#8203;muzimuzhi](https://redirect.github.com/muzimuzhi))\n  - `macos-13`\n  - `macos-13-large`\n  - `macos-13-xlarge`\n- Increase the maximum number of inputs in the `workflow_dispatch` event\nfrom 10 to 25 because the limitation [was recently\nrelaxed](https://github.blog/changelog/2025-12-04-actions-workflow-dispatch-workflows-now-support-25-inputs/).\n([#&#8203;598](https://redirect.github.com/rhysd/actionlint/issues/598),\nthanks [@&#8203;Haegi](https://redirect.github.com/Haegi))\n- Support [`artifact-metadata`\npermission](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#defining-access-for-the-github_token-scopes)\nfor workflow permissions.\n([#&#8203;602](https://redirect.github.com/rhysd/actionlint/issues/602),\nthanks\n[@&#8203;martincostello](https://redirect.github.com/martincostello))\n- Detect more complicated constants at `if:` conditions as error. See\nthe [rule\ndocument](https://redirect.github.com/rhysd/actionlint/blob/main/docs/checks.md#if-cond-constant)\nfor more details.\n- Refactor the workflow parser with [Go\niterators](https://pkg.go.dev/iter#hdr-Iterators). This slightly\nimproves the performance and memory usage.\n- Fix parsing extra `{` and `}` characters in format string of\n`format()` function call. For example v1.7.9 didn't parse `\"{{0} {1}\n{2}}\"` correctly.\n- Detect an invalid value at `type` in workflow call inputs as error.\n- Report [YAML merge key](https://yaml.org/type/merge.html) `<<` as\nerror because GitHub Actions doesn't support the syntax.\n- Check available contexts in expressions at\n`jobs.<job_id>.snapshot.if`.\n  ```yaml\n  snapshot:\n    image-name: my-custom-image\n    # ERROR: `env` context is not allowed here\n    if: ${{ env.USE_SNAPSHOT == 'true' }}\n  ```\n- Fix the instruction to install actionlint with `mise` in the\ninstallation document.\n([#&#8203;591](https://redirect.github.com/rhysd/actionlint/issues/591),\nthanks [@&#8203;risu729](https://redirect.github.com/risu729))\n- Update the popular actions data set to the latest to include new major\nversions of the actions.\n\n\\[Changes]\\[v1.7.10]\n\n<a id=\"v1.7.9\"></a>\n\n###\n[`v1.7.9`](https://redirect.github.com/rhysd/actionlint/blob/HEAD/CHANGELOG.md#v179---2025-11-21)\n\n[Compare\nSource](https://redirect.github.com/rhysd/actionlint/compare/v1.7.8...v1.7.9)\n\n- Add support for [`ubuntu-slim`\nrunner](https://github.blog/changelog/2025-10-28-1-vcpu-linux-runner-now-available-in-github-actions-in-public-preview/)\nlabel.\n([#&#8203;585](https://redirect.github.com/rhysd/actionlint/issues/585),\nthanks [@&#8203;cestorer](https://redirect.github.com/cestorer))\n- Check input deprecation in action by checking [`deprecationMessage`\nproperty](https://docs.github.com/en/actions/reference/workflows-and-actions/metadata-syntax#inputsinput_iddeprecationmessage).\nUsing a deprecated input is reported as error if it is not marked as\n`required`. See [the\ndocument](https://redirect.github.com/rhysd/actionlint/blob/main/docs/checks.md#deprecated-inputs-usage)\nfor more details.\n([#&#8203;580](https://redirect.github.com/rhysd/actionlint/issues/580))\n  ```yaml\n  - uses: reviewdog/action-actionlint@v1\n    with:\n      # ERROR: Using a deprecated input\n      fail_on_error: true\n  ```\n- Add support for the [Custom\nimages](https://docs.github.com/en/actions/how-tos/manage-runners/larger-runners/use-custom-images)\nfeature.\n- Support [`image_version` workflow\ntrigger](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#image_version).\n    ```yaml\n    on:\n      image_version:\n        names:\n          - \"MyNewImage\"\n          - \"MyOtherImage\"\n        versions:\n          - 1.*\n          - 2.*\n    ```\n- Support [`jobs.<job_id>.snapshot`\nsyntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idsnapshot).\nTo make actionlint recognize your own image generation runner, use\n[`self-hosted-runner.labels`\nconfig](https://redirect.github.com/rhysd/actionlint/blob/main/docs/config.md).\n    ```yaml\n    jobs:\n      build:\n        runs-on: my-image-generation-runner\n        snapshot:\n            image-name: my-custom-image\n            version: 2.*\n    ```\n- Report constant conditions at `if:` like `if: true` as error. Only\nvery simple expressions like `true` or `false` are detected for now. See\nthe\n[document](https://redirect.github.com/rhysd/actionlint/blob/main/docs/checks.md#if-cond-constant)\nfor more details.\n- Check unexpected keys in inputs in [action\nmetadata](https://docs.github.com/en/actions/reference/workflows-and-actions/metadata-syntax).\n  ```yaml\n  inputs:\n    some_input:\n      # Error: `type` is not supported for inputs in action metadata\n      type: boolean\n  ```\n- Fix some invalid permissions are not reported as error in `id-token`\nand `models` scopes.\n([#&#8203;582](https://redirect.github.com/rhysd/actionlint/issues/582),\nthanks [@&#8203;holtkampjs](https://redirect.github.com/holtkampjs))\n- Fix `args` and `entrypoint` inputs are not recognized at `uses:` when\nit's not a Docker action.\n([#&#8203;550](https://redirect.github.com/rhysd/actionlint/issues/550))\n- Set correct column in source position of YAML parse error.\n- Fix `credentials` cannot be configured with `${{ }}`.\n([#&#8203;590](https://redirect.github.com/rhysd/actionlint/issues/590))\n- Improve messages in syntax errors on parsing steps (`run:` and\n`uses:`). Available keys suggestion is now more accurate and unexpected\nkeys are detected more accurately.\n- Fix the order of errors can be non-deterministic when multiple errors\nare caused at the same source positions.\n- Improve error messages showing suggestions on detecting invalid\npermissions.\n- Add instruction for installing actionlint with [mise package\nmanager](https://mise.jdx.dev/getting-started.html).\n([#&#8203;589](https://redirect.github.com/rhysd/actionlint/issues/589),\nthanks [@&#8203;jylenhof](https://redirect.github.com/jylenhof))\n- Fix outdated URLs in the document.\n- Add new [`actionlint.AllContexts` map\nconstant](https://pkg.go.dev/github.com/rhysd/actionlint#pkg-variables)\nin Go API that contains the information about all context availability.\n- Update popular actions data set to the latest with several major\nversions of actions and the following new actions.\n  - `anthropics/claude-code-action`\n  - `openai/codex-action`\n  - `google-github-actions/run-gemini-cli`\n- Add `make cov` task to easily generate a code coverage report.\n- Make installing the formula version of `actionlint` pacakge from tap\nof this repository with Homebrew a hard error. Install the cask version\ninstead following the instruction in the error message.\n\n\\[Changes]\\[v1.7.9]\n\n<a id=\"v1.7.8\"></a>\n\n###\n[`v1.7.8`](https://redirect.github.com/rhysd/actionlint/blob/HEAD/CHANGELOG.md#v178---2025-10-11)\n\n[Compare\nSource](https://redirect.github.com/rhysd/actionlint/compare/v1.7.7...v1.7.8)\n\n- Support `models` permission in `permissions` section.\n([#&#8203;531](https://redirect.github.com/rhysd/actionlint/issues/531),\nthanks [@&#8203;muzimuzhi](https://redirect.github.com/muzimuzhi))\n- Support [`job.check_run_id`\nproperty](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#job-context).\n([#&#8203;576](https://redirect.github.com/rhysd/actionlint/issues/576),\nthanks [@&#8203;muzimuzhi](https://redirect.github.com/muzimuzhi) for\nfixing the type at\n[#&#8203;577](https://redirect.github.com/rhysd/actionlint/issues/577))\n- Support `node24` runtime at `using` section in action metadata.\n([#&#8203;561](https://redirect.github.com/rhysd/actionlint/issues/561),\nthanks [@&#8203;salmanmkc](https://redirect.github.com/salmanmkc))\n- Add support for the following runner labels.\n- [`macos-26` and\n`macos-26-xlarge`](https://github.blog/changelog/2025-09-11-actions-macos-26-image-now-in-public-preview/)\n([#&#8203;572](https://redirect.github.com/rhysd/actionlint/issues/572),\nthanks [@&#8203;muzimuzhi](https://redirect.github.com/muzimuzhi))\n-\n[`macos-15`](https://github.blog/changelog/2025-09-19-github-actions-macos-13-runner-image-is-closing-down/#what-you-need-to-do)\n([#&#8203;572](https://redirect.github.com/rhysd/actionlint/issues/572),\nthanks [@&#8203;muzimuzhi](https://redirect.github.com/muzimuzhi))\n- Drop support for the following runner labels which are no longer\nsupported by GitHub.\n-\n[`ubuntu-20.04`](https://redirect.github.com/actions/runner-images/issues/11101)\n([#&#8203;534](https://redirect.github.com/rhysd/actionlint/issues/534),\nthanks [@&#8203;shogo82148](https://redirect.github.com/shogo82148))\n-\n[`windows-2019`](https://github.blog/changelog/2025-04-15-upcoming-breaking-changes-and-releases-for-github-actions/#windows-server-2019-is-closing-down)\n([#&#8203;572](https://redirect.github.com/rhysd/actionlint/issues/572),\nthanks [@&#8203;muzimuzhi](https://redirect.github.com/muzimuzhi))\n- Support\n[`deprecationMessage`](https://docs.github.com/en/actions/reference/workflows-and-actions/metadata-syntax#inputsinput_iddeprecationmessage)\nin action inputs metadata.\n([#&#8203;540](https://redirect.github.com/rhysd/actionlint/issues/540),\nthanks [@&#8203;saansh45](https://redirect.github.com/saansh45))\n- Support [`windows-11-arm`\nrunner](https://github.blog/changelog/2025-04-14-windows-arm64-hosted-runners-now-available-in-public-preview/).\n([#&#8203;542](https://redirect.github.com/rhysd/actionlint/issues/542),\nthanks [@&#8203;trim21](https://redirect.github.com/trim21))\n- Handle `ubuntu-latest` runner label as `ubuntu-24.04` and\n`macos-latest` runner label as `macos-15`.\n- Report mixing Intel Mac labels and Arm Mac labels as error.\n- Add new types to `issues` and `pull_request_target` webhooks.\n- Update the popular actions data set to the latest and add more actions\nto it. (thanks\n[@&#8203;sethvargo](https://redirect.github.com/sethvargo) for fixing\nthe `go generate` scripts)\n  - `actions/create-github-app-token`\n  - `actions/attest-sbom`\n  - `actions/ai-inference`\n  - `peter-evans/create-or-update-comment`\n  - `release-drafter/release-drafter`\n  - `SamKirkland/FTP-Deploy-Action`\n- Fix the version value in `actionlint -version` output can be empty.\n- Fix outdated URL links in some error messages and documents.\n- [Homebrew formula in this\nrepository](https://redirect.github.com/rhysd/actionlint/blob/main/HomebrewFormula/actionlint.rb)\nis deprecated and [Homebrew\ncask](https://redirect.github.com/rhysd/actionlint/blob/main/Casks/actionlint.rb)\nis newly added instead because [GoReleaser no longer supports Homebrew\nformula update](https://goreleaser.com/deprecations/#brews). Note that\nHomebrew's official `actionlint` formula is still maintained. Please\nread the\n[documentation](https://redirect.github.com/rhysd/actionlint/blob/main/docs/install.md#homebrew)\nfor more details.\n- Drop support for Go 1.23 and earlier because they are no longer\nmaintained officially. Go 1.24 and later are supported to build\nactionlint.\n- Replace [`go-yaml/yaml@v3`](https://redirect.github.com/go-yaml/yaml)\npackage with\n[`yaml/go-yaml@v4`](https://redirect.github.com/yaml/go-yaml) package.\n`go-yaml/yaml` was used for parsing workflow files however it was\nunmaintained. `yaml/go-yaml` is a successor of the library officially\nmaintained by YAML organization.\n([#&#8203;575](https://redirect.github.com/rhysd/actionlint/issues/575))\n- Improve error messages on parsing workflow and action metadata files.\n\n\\[Changes]\\[v1.7.8]\n\n<a id=\"v1.7.7\"></a>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-09-23T18:25:03Z",
          "tree_id": "3e961ca131e72dc9f21632a5d330e1f2cabd5d23",
          "url": "https://github.com/laurigates/dotfiles/commit/45f075c38d9cc8d3aae01e827d22654468a6f54f"
        },
        "date": 1790187977893,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.00964763144,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0014947495999999998,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012518694,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.01107282754,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7b39ac51b6ebcad3339c4964d59b84ceaac2a672",
          "message": "docs(claude): wave 1 context diet — react-slot rule, podio skill, ~/repos stub repoint (#455)\n\nPart of wave 1 of the Claude context diet. Always-loaded instructions\nmeasured 278k chars against a 150k limit; wave 1 brings it to about\n211k.\n\n## Changes\n\n- **`duplicate-stateful-module.md`**: `react-slot` is reclassified from\nharmless to harmful. `Slot` inspects its child's element identity, which\ndoes not survive two copies of the module. One paragraph records the\nthelma 2026-08-19 incident (`<Button asChild>` 500 on `/admin/users`).\n- **`skills/podio-ticket-updates`**: moved here from\n`~/repos/ForumViriumHelsinki/.claude/skills/`. Skills are not discovered\nabove a repo root, so the old copy was never offered in subrepo\nsessions. Because this repo is public, the skill was sanitised with the\n`public-export-sanitization` tripwire. Board and space labels, the\nresponsible person and the org now come from `PODIO_ORG_LABEL`,\n`PODIO_SPACE_LABEL`, `PODIO_APP_LABEL`, `PODIO_RESPONSIBLE` and\n`PODIO_GITHUB_ORG`; the skill asks for them when they are unset.\n-\n**`private_repos/.../rules/{ci-cd-multirepo,tool-migration-cutover}.md`**:\nsame one-line repoint as laurigates/repos-claude-config#60 (bare skill\nnames to `github-actions-plugin:multirepo-ci-cd` /\n`migration-patterns-plugin:tool-migration-cutover`). chezmoi owns these\ntwo files, so without this edit the next `chezmoi apply` reverts #60 and\nleaves `~/repos` dirty.\n\n## Merge order\n\n1. laurigates/claude-plugins#2810 and this PR\n2. ForumViriumHelsinki/.github#144\n3. laurigates/repos-claude-config#60 (deletes the portfolio copies of\nthe skills)\n\n## Follow-up\n\n- Set the five `PODIO_*` variables in `~/.api_tokens`.\n\n## Verification\n\n- `check-public-export.sh` over the skill: clean. The control run on the\noriginal FVH copy flagged the internal identifiers.\n- pre-commit on every commit: no failures.\n- `chezmoi --source <worktree> diff` shows only the intended hunks.\n- Not verified: skill discovery after `chezmoi apply`.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01Sdq9pGAa4Fe2KhFdQPrnbm\n\n---------\n\nCo-authored-by: Claude Opus 5.5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-24T13:45:24+03:00",
          "tree_id": "ba7772e64cef7e5e92bda3980166619a3821dc6e",
          "url": "https://github.com/laurigates/dotfiles/commit/7b39ac51b6ebcad3339c4964d59b84ceaac2a672"
        },
        "date": 1790246761246,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.008115565966666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00131015416,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.00107491196,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.00967093972,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7c0b211c14d3cd83fc2ffebac4cc856c152a0776",
          "message": "docs(claude): wave-2 context diet — promote four user rules to plugin skills (#456)\n\nWave 2 of the Claude context diet. Four user-tier rules that load into\nevery session become stubs. Each stub keeps the gate lines that apply\nwhile a decision is being made and names the plugin skill that now\ncarries the body.\n\n| Rule | Bytes before → after | Skill home |\n|---|---:|---|\n| `tool-use-patterns.md` | 9,447 → 1,455 |\n`agent-patterns-plugin:harness-tool-errors` (Read/Edit errors),\n`code-quality-plugin:ast-grep-search` (reference ladder),\n`git-plugin:gh-cli-agentic` (`gh api -f`/`-F`),\n`agent-patterns-plugin:tool-result-traps` (parseFloat control example) |\n| `git-hazards.md` | 7,727 → 1,316 | `git-plugin:git-local-hazards` |\n| `never-fabricate-test-identifiers.md` | 6,917 → 904 |\n`agent-patterns-plugin:probe-input-integrity` |\n| `diagnose-at-the-failure-point.md` | 4,901 → 669 |\n`code-quality-plugin:debugging-methodology` |\n\nThese stay inline: the Bash-permission-denial rule, the\ncontrol-test-negatives line, the existing WebFetch pointer, and the\nper-rule gates (cut PR branches from `origin/main`, `gh pr list --head`\nbefore the second push, one pathspec per `git add`, list before you get,\n`chmod +x` a stub and assert it, verify that a zero/default identifier\ncame from a real success, read the resource at the failing call).\n\n**Budget.** The always-loaded surface measured on disk goes from 97,892\nto 73,244 bytes. `TOTAL_BUDGET_BYTES` ratchets down from 104,000 to\n77,700, which leaves 6.1% headroom. The dated history note in\n`tests/test-claude-context-budget.sh` cites the measured bytes.\n\n**Dependency.** `harness-tool-errors`, `git-local-hazards` and\n`probe-input-integrity` are new skills, and the other homes gain\nsections. All of them land in the claude-plugins wave-2 PR. Merge this\nPR after that release is installed, then run `chezmoi apply`. The\ndoc-reference checker does not resolve `plugin:skill` names, so its\nclean result says nothing about whether those skills exist.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_014iSXiKVfiBKcxGsSX1WnnH\n\n---------\n\nCo-authored-by: Claude Opus 5.5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-24T23:11:42+03:00",
          "tree_id": "55f70a7a9947226db8d85791ddf4e0c739750977",
          "url": "https://github.com/laurigates/dotfiles/commit/7c0b211c14d3cd83fc2ffebac4cc856c152a0776"
        },
        "date": 1790280750948,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.007078163346666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00099205172,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.00085230732,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.02321595082,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "631791eac6c438b7d92854073e0bc69caa6cddac",
          "message": "chore(deps): update GitHub Actions (major) (#453)\n\n> ℹ️ **Note**\n> \n> This PR body was truncated due to platform limits.\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n| [actions/cache](https://redirect.github.com/actions/cache) | action |\nmajor | `v4.3.0` → `v6.1.0` |\n| [actions/checkout](https://redirect.github.com/actions/checkout) |\naction | major | `v4.4.0` → `v7.0.1` |\n|\n[actions/github-script](https://redirect.github.com/actions/github-script)\n| action | major | `v7.1.0` → `v9.0.0` |\n| [actions/labeler](https://redirect.github.com/actions/labeler) |\naction | major | `v5.0.0` → `v7.0.0` |\n| [actions/setup-node](https://redirect.github.com/actions/setup-node) |\naction | major | `v4.4.0` → `v7.0.0` |\n|\n[actions/setup-python](https://redirect.github.com/actions/setup-python)\n| action | major | `v5.6.0` → `v7.0.0` |\n|\n[actions/upload-artifact](https://redirect.github.com/actions/upload-artifact)\n| action | major | `v4.6.2` → `v7.0.1` |\n| [anchore/scan-action](https://redirect.github.com/anchore/scan-action)\n| action | major | `v4.1.2` → `v7.4.2` |\n\n---\n\n> [!WARNING]\n> Some dependencies could not be looked up. Check the [Dependency\nDashboard](../issues/379) for more information.\n\n---\n\n### Release Notes\n\n<details>\n<summary>actions/cache (actions/cache)</summary>\n\n###\n[`v6.1.0`](https://redirect.github.com/actions/cache/releases/tag/v6.1.0)\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v6.0.0...v6.1.0)\n\n##### What's Changed\n\n- Bump\n[@&#8203;actions/cache](https://redirect.github.com/actions/cache) to\nv6.1.0 - handle read-only cache access by\n[@&#8203;jasongin](https://redirect.github.com/jasongin) in\n[#&#8203;1768](https://redirect.github.com/actions/cache/pull/1768)\n\n**Full Changelog**:\n<https://github.com/actions/cache/compare/v6...v6.1.0>\n\n###\n[`v6.0.0`](https://redirect.github.com/actions/cache/releases/tag/v6.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v6.0.0...v6.0.0)\n\n##### What's Changed\n\n- Update packages, migrate to ESM by\n[@&#8203;Samirat](https://redirect.github.com/Samirat) in\n[#&#8203;1760](https://redirect.github.com/actions/cache/pull/1760)\n\n**Full Changelog**:\n<https://github.com/actions/cache/compare/v5...v6.0.0>\n\n###\n[`v6`](https://redirect.github.com/actions/cache/compare/v5.1.0...v6.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v5.1.0...v6.0.0)\n\n###\n[`v5.1.0`](https://redirect.github.com/actions/cache/releases/tag/v5.1.0)\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v5.0.5...v5.1.0)\n\n##### What's Changed\n\n- Bump\n[@&#8203;actions/cache](https://redirect.github.com/actions/cache) to\nv5.1.0 - handle read-only cache access by\n[@&#8203;jasongin](https://redirect.github.com/jasongin) in\n[#&#8203;1775](https://redirect.github.com/actions/cache/pull/1775)\n\n**Full Changelog**:\n<https://github.com/actions/cache/compare/v5...v5.1.0>\n\n###\n[`v5.0.5`](https://redirect.github.com/actions/cache/releases/tag/v5.0.5)\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v5.0.4...v5.0.5)\n\n##### What's Changed\n\n- Update ts-http-runtime dependency by\n[@&#8203;yacaovsnc](https://redirect.github.com/yacaovsnc) in\n[#&#8203;1747](https://redirect.github.com/actions/cache/pull/1747)\n\n**Full Changelog**:\n<https://github.com/actions/cache/compare/v5...v5.0.5>\n\n###\n[`v5.0.4`](https://redirect.github.com/actions/cache/releases/tag/v5.0.4)\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v5.0.3...v5.0.4)\n\n##### What's Changed\n\n- Add release instructions and update maintainer docs by\n[@&#8203;Link-](https://redirect.github.com/Link-) in\n[#&#8203;1696](https://redirect.github.com/actions/cache/pull/1696)\n- Potential fix for code scanning alert no. 52: Workflow does not\ncontain permissions by\n[@&#8203;Link-](https://redirect.github.com/Link-) in\n[#&#8203;1697](https://redirect.github.com/actions/cache/pull/1697)\n- Fix workflow permissions and cleanup workflow names / formatting by\n[@&#8203;Link-](https://redirect.github.com/Link-) in\n[#&#8203;1699](https://redirect.github.com/actions/cache/pull/1699)\n- docs: Update examples to use the latest version by\n[@&#8203;XZTDean](https://redirect.github.com/XZTDean) in\n[#&#8203;1690](https://redirect.github.com/actions/cache/pull/1690)\n- Fix proxy integration tests by\n[@&#8203;Link-](https://redirect.github.com/Link-) in\n[#&#8203;1701](https://redirect.github.com/actions/cache/pull/1701)\n- Fix cache key in examples.md for bun.lock by\n[@&#8203;RyPeck](https://redirect.github.com/RyPeck) in\n[#&#8203;1722](https://redirect.github.com/actions/cache/pull/1722)\n- Update dependencies & patch security vulnerabilities by\n[@&#8203;Link-](https://redirect.github.com/Link-) in\n[#&#8203;1738](https://redirect.github.com/actions/cache/pull/1738)\n\n##### New Contributors\n\n- [@&#8203;XZTDean](https://redirect.github.com/XZTDean) made their\nfirst contribution in\n[#&#8203;1690](https://redirect.github.com/actions/cache/pull/1690)\n- [@&#8203;RyPeck](https://redirect.github.com/RyPeck) made their first\ncontribution in\n[#&#8203;1722](https://redirect.github.com/actions/cache/pull/1722)\n\n**Full Changelog**:\n<https://github.com/actions/cache/compare/v5...v5.0.4>\n\n###\n[`v5.0.3`](https://redirect.github.com/actions/cache/releases/tag/v5.0.3)\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v5.0.2...v5.0.3)\n\n##### What's Changed\n\n- Bump `@actions/cache` to v5.0.5 (Resolves:\n<https://github.com/actions/cache/security/dependabot/33>)\n- Bump `@actions/core` to v2.0.3\n\n**Full Changelog**:\n<https://github.com/actions/cache/compare/v5...v5.0.3>\n\n###\n[`v5.0.2`](https://redirect.github.com/actions/cache/releases/tag/v5.0.2):\nv.5.0.2\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v5.0.1...v5.0.2)\n\n##### v5.0.2\n\n##### What's Changed\n\nWhen creating cache entries, 429s returned from the cache service will\nnot be retried.\n\n###\n[`v5.0.1`](https://redirect.github.com/actions/cache/releases/tag/v5.0.1)\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v5...v5.0.1)\n\n> \\[!IMPORTANT]\n> **`actions/cache@v5` runs on the Node.js 24 runtime and requires a\nminimum Actions Runner version of `2.327.1`.**\n>\n> If you are using self-hosted runners, ensure they are updated before\nupgrading.\n\n***\n\n##### v5.0.1\n\n##### What's Changed\n\n- fix: update\n[@&#8203;actions/cache](https://redirect.github.com/actions/cache) for\nNode.js 24 punycode deprecation by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;1685](https://redirect.github.com/actions/cache/pull/1685)\n- prepare release v5.0.1 by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;1686](https://redirect.github.com/actions/cache/pull/1686)\n\n##### v5.0.0\n\n##### What's Changed\n\n- Upgrade to use node24 by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;1630](https://redirect.github.com/actions/cache/pull/1630)\n- Prepare v5.0.0 release by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;1684](https://redirect.github.com/actions/cache/pull/1684)\n\n**Full Changelog**:\n<https://github.com/actions/cache/compare/v5...v5.0.1>\n\n###\n[`v5.0.0`](https://redirect.github.com/actions/cache/releases/tag/v5.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v5...v5)\n\n> \\[!IMPORTANT]\n> **`actions/cache@v5` runs on the Node.js 24 runtime and requires a\nminimum Actions Runner version of `2.327.1`.**\n>\n> If you are using self-hosted runners, ensure they are updated before\nupgrading.\n\n***\n\n##### What's Changed\n\n- Upgrade to use node24 by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;1630](https://redirect.github.com/actions/cache/pull/1630)\n- Prepare v5.0.0 release by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;1684](https://redirect.github.com/actions/cache/pull/1684)\n\n**Full Changelog**:\n<https://github.com/actions/cache/compare/v4.3.0...v5.0.0>\n\n###\n[`v5`](https://redirect.github.com/actions/cache/compare/v4.3.0...v5)\n\n[Compare\nSource](https://redirect.github.com/actions/cache/compare/v4.3.0...v5)\n\n</details>\n\n<details>\n<summary>actions/checkout (actions/checkout)</summary>\n\n###\n[`v7.0.1`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v701)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v7...v7.0.1)\n\n- Skip running unsafe pr check if input is default by\n[@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2518](https://redirect.github.com/actions/checkout/pull/2518)\n- Trim only ascii whitespace for branch by\n[@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2521](https://redirect.github.com/actions/checkout/pull/2521)\n- Escape values passed to --unset by\n[@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2530](https://redirect.github.com/actions/checkout/pull/2530)\n- Various dependency updates\n\n###\n[`v7.0.0`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v700)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v7...v7)\n\n- Block checking out fork PR for pull\\_request\\_target and workflow\\_run\nby [@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2454](https://redirect.github.com/actions/checkout/pull/2454)\n- Various dependency updates\n\n###\n[`v7`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v701)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v6.1.0...v7)\n\n- Skip running unsafe pr check if input is default by\n[@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2518](https://redirect.github.com/actions/checkout/pull/2518)\n- Trim only ascii whitespace for branch by\n[@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2521](https://redirect.github.com/actions/checkout/pull/2521)\n- Escape values passed to --unset by\n[@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2530](https://redirect.github.com/actions/checkout/pull/2530)\n- Various dependency updates\n\n###\n[`v6.1.0`](https://redirect.github.com/actions/checkout/releases/tag/v6.1.0)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v6.0.3...v6.1.0)\n\n##### What's Changed\n\n- **\\[BREAKING]** backport `allow-unsafe-pr-checkout` to v6 by\n[@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2500](https://redirect.github.com/actions/checkout/pull/2500)\n- backport fixes to releases-v6 by\n[@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2527](https://redirect.github.com/actions/checkout/pull/2527)\n\n\n<https://github.blog/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout/>\nfor more details about this breaking change\n\n**Full Changelog**:\n<https://github.com/actions/checkout/compare/v6.0.3...v6.1.0>\n\n###\n[`v6.0.3`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v603)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v6.0.2...v6.0.3)\n\n- Fix checkout init for SHA-256 repositories by\n[@&#8203;yaananth](https://redirect.github.com/yaananth) in\n[#&#8203;2439](https://redirect.github.com/actions/checkout/pull/2439)\n- fix: expand merge commit SHA regex and add SHA-256 test cases by\n[@&#8203;yaananth](https://redirect.github.com/yaananth) in\n[#&#8203;2414](https://redirect.github.com/actions/checkout/pull/2414)\n\n###\n[`v6.0.2`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v602)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v6.0.1...v6.0.2)\n\n- Fix tag handling: preserve annotations and explicit fetch-tags by\n[@&#8203;ericsciple](https://redirect.github.com/ericsciple) in\n[#&#8203;2356](https://redirect.github.com/actions/checkout/pull/2356)\n\n###\n[`v6.0.1`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v601)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v6...v6.0.1)\n\n- Add worktree support for persist-credentials includeIf by\n[@&#8203;ericsciple](https://redirect.github.com/ericsciple) in\n[#&#8203;2327](https://redirect.github.com/actions/checkout/pull/2327)\n\n###\n[`v6.0.0`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v600)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v6...v6)\n\n- Persist creds to a separate file by\n[@&#8203;ericsciple](https://redirect.github.com/ericsciple) in\n[#&#8203;2286](https://redirect.github.com/actions/checkout/pull/2286)\n- Update README to include Node.js 24 support details and requirements\nby [@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;2248](https://redirect.github.com/actions/checkout/pull/2248)\n\n###\n[`v6`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v603)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v5.1.0...v6)\n\n- Fix checkout init for SHA-256 repositories by\n[@&#8203;yaananth](https://redirect.github.com/yaananth) in\n[#&#8203;2439](https://redirect.github.com/actions/checkout/pull/2439)\n- fix: expand merge commit SHA regex and add SHA-256 test cases by\n[@&#8203;yaananth](https://redirect.github.com/yaananth) in\n[#&#8203;2414](https://redirect.github.com/actions/checkout/pull/2414)\n\n###\n[`v5.1.0`](https://redirect.github.com/actions/checkout/releases/tag/v5.1.0)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v5.0.1...v5.1.0)\n\n##### What's Changed\n\n- **\\[BREAKING]** backport `allow-unsafe-pr-checkout` to v5 by\n[@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2501](https://redirect.github.com/actions/checkout/pull/2501)\n- backport fixes to releases-v5 by\n[@&#8203;aiqiaoy](https://redirect.github.com/aiqiaoy) in\n[#&#8203;2523](https://redirect.github.com/actions/checkout/pull/2523)\n\n\n<https://github.blog/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout/>\nfor more details about this breaking change\n\n**Full Changelog**:\n<https://github.com/actions/checkout/compare/v5.0.1...v5.1.0>\n\n###\n[`v5.0.1`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v501)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v5...v5.0.1)\n\n- Port v6 cleanup to v5 by\n[@&#8203;ericsciple](https://redirect.github.com/ericsciple) in\n[#&#8203;2301](https://redirect.github.com/actions/checkout/pull/2301)\n\n###\n[`v5.0.0`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v500)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v5...v5)\n\n- Update actions checkout to use node 24 by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;2226](https://redirect.github.com/actions/checkout/pull/2226)\n\n###\n[`v5`](https://redirect.github.com/actions/checkout/blob/HEAD/CHANGELOG.md#v501)\n\n[Compare\nSource](https://redirect.github.com/actions/checkout/compare/v4.4.0...v5)\n\n- Port v6 cleanup to v5 by\n[@&#8203;ericsciple](https://redirect.github.com/ericsciple) in\n[#&#8203;2301](https://redirect.github.com/actions/checkout/pull/2301)\n\n</details>\n\n<details>\n<summary>actions/github-script (actions/github-script)</summary>\n\n###\n[`v9.0.0`](https://redirect.github.com/actions/github-script/releases/tag/v9.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/github-script/compare/v9.0.0...v9.0.0)\n\n**New features:**\n\n- **`getOctokit` factory function** — Available directly in the script\ncontext. Create additional authenticated Octokit clients with different\ntokens for multi-token workflows, GitHub App tokens, and cross-org\naccess. See [Creating additional clients with\n`getOctokit`](https://redirect.github.com/actions/github-script#creating-additional-clients-with-getoctokit)\nfor details and examples.\n- **Orchestration ID in user-agent** — The `ACTIONS_ORCHESTRATION_ID`\nenvironment variable is automatically appended to the user-agent string\nfor request tracing.\n\n**Breaking changes:**\n\n- **`require('@&#8203;actions/github')` no longer works in scripts.**\nThe upgrade to `@actions/github` v9 (ESM-only) means\n`require('@&#8203;actions/github')` will fail at runtime. If you\npreviously used patterns like `const { getOctokit } =\nrequire('@&#8203;actions/github')` to create secondary clients, use the\nnew injected `getOctokit` function instead — it's available directly in\nthe script context with no imports needed.\n- `getOctokit` is now an injected function parameter. Scripts that\ndeclare `const getOctokit = ...` or `let getOctokit = ...` will get a\n`SyntaxError` because JavaScript does not allow `const`/`let`\nredeclaration of function parameters. Use the injected `getOctokit`\ndirectly, or use `var getOctokit = ...` if you need to redeclare it.\n- If your script accesses other `@actions/github` internals beyond the\nstandard `github`/`octokit` client, you may need to update those\nreferences for v9 compatibility.\n\n##### What's Changed\n\n- Add ACTIONS\\_ORCHESTRATION\\_ID to user-agent string by\n[@&#8203;Copilot](https://redirect.github.com/Copilot) in\n[#&#8203;695](https://redirect.github.com/actions/github-script/pull/695)\n- ci: use deployment: false for integration test environments by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;712](https://redirect.github.com/actions/github-script/pull/712)\n- feat!: add getOctokit to script context, upgrade\n[@&#8203;actions/github](https://redirect.github.com/actions/github) v9,\n[@&#8203;octokit/core](https://redirect.github.com/octokit/core) v7, and\nrelated packages by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;700](https://redirect.github.com/actions/github-script/pull/700)\n\n##### New Contributors\n\n- [@&#8203;Copilot](https://redirect.github.com/Copilot) made their\nfirst contribution in\n[#&#8203;695](https://redirect.github.com/actions/github-script/pull/695)\n\n**Full Changelog**:\n<https://github.com/actions/github-script/compare/v8.0.0...v9.0.0>\n\n###\n[`v9`](https://redirect.github.com/actions/github-script/compare/v8.0.0...v9.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/github-script/compare/v8.0.0...v9.0.0)\n\n###\n[`v8.0.0`](https://redirect.github.com/actions/github-script/compare/v8.0.0...v8.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/github-script/compare/v8.0.0...v8.0.0)\n\n###\n[`v8`](https://redirect.github.com/actions/github-script/releases/tag/v8):\n.0.0\n\n[Compare\nSource](https://redirect.github.com/actions/github-script/compare/v7.1.0...v8.0.0)\n\n##### What's Changed\n\n- Update Node.js version support to 24.x by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;637](https://redirect.github.com/actions/github-script/pull/637)\n- README for updating actions/github-script from v7 to v8 by\n[@&#8203;sneha-krip](https://redirect.github.com/sneha-krip) in\n[#&#8203;653](https://redirect.github.com/actions/github-script/pull/653)\n\n##### ⚠️ Minimum Compatible Runner Version\n\n**v2.327.1**\\\n[Release\nNotes](https://redirect.github.com/actions/runner/releases/tag/v2.327.1)\n\nMake sure your runner is updated to this version or newer to use this\nrelease.\n\n##### New Contributors\n\n- [@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) made their\nfirst contribution in\n[#&#8203;637](https://redirect.github.com/actions/github-script/pull/637)\n- [@&#8203;sneha-krip](https://redirect.github.com/sneha-krip) made\ntheir first contribution in\n[#&#8203;653](https://redirect.github.com/actions/github-script/pull/653)\n\n**Full Changelog**:\n<https://github.com/actions/github-script/compare/v7.1.0...v8.0.0>\n\n</details>\n\n<details>\n<summary>actions/labeler (actions/labeler)</summary>\n\n###\n[`v7.0.0`](https://redirect.github.com/actions/labeler/releases/tag/v7.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/labeler/compare/v7.0.0...v7.0.0)\n\n#### What's Changed\n\n##### Enhancements:\n\n- Migrate to ESM and update dependencies by\n[@&#8203;chiranjib-swain](https://redirect.github.com/chiranjib-swain)\nin [#&#8203;949](https://redirect.github.com/actions/labeler/pull/949)\n\n**Full Changelog**:\n<https://github.com/actions/labeler/compare/v6...v7.0.0>\n\n###\n[`v7`](https://redirect.github.com/actions/labeler/compare/v6.2.0...v7.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/labeler/compare/v6.2.0...v7.0.0)\n\n###\n[`v6.2.0`](https://redirect.github.com/actions/labeler/releases/tag/v6.2.0)\n\n[Compare\nSource](https://redirect.github.com/actions/labeler/compare/v6.1.0...v6.2.0)\n\n#### What's Changed\n\n##### Bug Fix\n\n- Improve PR number validation and warning messages in input handling by\n[@&#8203;chiranjib-swain](https://redirect.github.com/chiranjib-swain)\nin [#&#8203;939](https://redirect.github.com/actions/labeler/pull/939)\n\n##### Dependency Updates\n\n- Bump js-yaml to 4.2.0, apply npm audit fix, and add undici override by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;943](https://redirect.github.com/actions/labeler/pull/943)\n- Bump\n[@&#8203;typescript-eslint/eslint-plugin](https://redirect.github.com/typescript-eslint/eslint-plugin)\nfrom 8.59.1 to 8.61.1 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;942](https://redirect.github.com/actions/labeler/pull/942)\n\n**Full Changelog**:\n<https://github.com/actions/labeler/compare/v6.1.0...v6.2.0>\n\n###\n[`v6.1.0`](https://redirect.github.com/actions/labeler/releases/tag/v6.1.0)\n\n[Compare\nSource](https://redirect.github.com/actions/labeler/compare/v6.0.1...v6.1.0)\n\n#### Enhancements\n\n- Add changed-files-labels-limit and max-files-changed configuration\noptions to cap the number of labels added by\n[@&#8203;bluca](https://redirect.github.com/bluca) in\n[#&#8203;923](https://redirect.github.com/actions/labeler/pull/923)\n\n#### Bug Fixes\n\n- Improve Labeler Action documentation and permission error handling by\n[@&#8203;chiranjib-swain](https://redirect.github.com/chiranjib-swain)\nin [#&#8203;897](https://redirect.github.com/actions/labeler/pull/897)\n- Preserve manually added labels during workflow runs and refine label\nsynchronization logic by\n[@&#8203;chiranjib-swain](https://redirect.github.com/chiranjib-swain)\nin [#&#8203;917](https://redirect.github.com/actions/labeler/pull/917)\n\n#### Dependency Updates\n\n- Upgrade brace-expansion from 1.1.11 to 1.1.12 and document breaking\nchanges in v6 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;877](https://redirect.github.com/actions/labeler/pull/877)\n- Upgrade minimatch from 10.0.1 to 10.2.3 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;926](https://redirect.github.com/actions/labeler/pull/926)\n- Upgrade dependencies\n([@&#8203;actions/core](https://redirect.github.com/actions/core),\n[@&#8203;actions/github](https://redirect.github.com/actions/github),\njs-yaml, minimatch,\n[@&#8203;typescript-eslint](https://redirect.github.com/typescript-eslint))\nby [@&#8203;Copilot](https://redirect.github.com/Copilot) in\n[#&#8203;934](https://redirect.github.com/actions/labeler/pull/934)\n\n#### New Contributors\n\n- [@&#8203;chiranjib-swain](https://redirect.github.com/chiranjib-swain)\nmade their first contribution in\n[#&#8203;897](https://redirect.github.com/actions/labeler/pull/897)\n- [@&#8203;bluca](https://redirect.github.com/bluca) made their first\ncontribution in\n[#&#8203;923](https://redirect.github.com/actions/labeler/pull/923)\n- [@&#8203;Copilot](https://redirect.github.com/Copilot) made their\nfirst contribution in\n[#&#8203;934](https://redirect.github.com/actions/labeler/pull/934)\n\n**Full Changelog**:\n<https://github.com/actions/labeler/compare/v6...v6.1.0>\n\n###\n[`v6.0.1`](https://redirect.github.com/actions/labeler/releases/tag/v6.0.1)\n\n[Compare\nSource](https://redirect.github.com/actions/labeler/compare/v6...v6.0.1)\n\n#### What's Changed\n\n- Upgrade publish-action from 0.2.2 to 0.4.0 by\n[@&#8203;aparnajyothi-y](https://redirect.github.com/aparnajyothi-y) in\n[#&#8203;901](https://redirect.github.com/actions/labeler/pull/901)\n\n#### New Contributors\n\n- [@&#8203;aparnajyothi-y](https://redirect.github.com/aparnajyothi-y)\nmade their first contribution in\n[#&#8203;901](https://redirect.github.com/actions/labeler/pull/901)\n\n**Full Changelog**:\n<https://github.com/actions/labeler/compare/v6.0.0...v6.0.1>\n\n###\n[`v6.0.0`](https://redirect.github.com/actions/labeler/releases/tag/v6.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/labeler/compare/v6...v6)\n\n#### What's Changed\n\n- Add workflow file for publishing releases to immutable action package\nby [@&#8203;jcambass](https://redirect.github.com/jcambass) in\n[#&#8203;802](https://redirect.github.com/actions/labeler/pull/802)\n\n##### Breaking Changes\n\n- Upgrade Node.js version to 24 in action and dependencies\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;891](https://redirect.github.com/actions/labeler/pull/891)\nMake sure your runner is on version v2.327.1 or later to ensure\ncompatibility with this release. [Release\nNotes](https://redirect.github.com/actions/runner/releases/tag/v2.327.1)\n\n##### Dependency Upgrades\n\n- Upgrade eslint-config-prettier from 9.0.0 to 9.1.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;711](https://redirect.github.com/actions/labeler/pull/711)\n- Upgrade eslint from 8.52.0 to 8.55.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;720](https://redirect.github.com/actions/labeler/pull/720)\n- Upgrade [@&#8203;types/jest](https://redirect.github.com/types/jest)\nfrom 29.5.6 to 29.5.11 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;719](https://redirect.github.com/actions/labeler/pull/719)\n- Upgrade\n[@&#8203;types/js-yaml](https://redirect.github.com/types/js-yaml) from\n4.0.8 to 4.0.9 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;718](https://redirect.github.com/actions/labeler/pull/718)\n- Upgrade\n[@&#8203;typescript-eslint/parser](https://redirect.github.com/typescript-eslint/parser)\nfrom 6.9.0 to 6.14.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;717](https://redirect.github.com/actions/labeler/pull/717)\n- Upgrade prettier from 3.0.3 to 3.1.1 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;726](https://redirect.github.com/actions/labeler/pull/726)\n- Upgrade eslint from 8.55.0 to 8.56.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;725](https://redirect.github.com/actions/labeler/pull/725)\n- Upgrade\n[@&#8203;typescript-eslint/parser](https://redirect.github.com/typescript-eslint/parser)\nfrom 6.14.0 to 6.19.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;745](https://redirect.github.com/actions/labeler/pull/745)\n- Upgrade eslint-plugin-jest from 27.4.3 to 27.6.3 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;744](https://redirect.github.com/actions/labeler/pull/744)\n- Upgrade\n[@&#8203;typescript-eslint/eslint-plugin](https://redirect.github.com/typescript-eslint/eslint-plugin)\nfrom 6.9.0 to 6.20.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;750](https://redirect.github.com/actions/labeler/pull/750)\n- Upgrade prettier from 3.1.1 to 3.2.5 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;752](https://redirect.github.com/actions/labeler/pull/752)\n- Upgrade undici from 5.26.5 to 5.28.3 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;757](https://redirect.github.com/actions/labeler/pull/757)\n- Upgrade braces from 3.0.2 to 3.0.3 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;789](https://redirect.github.com/actions/labeler/pull/789)\n- Upgrade minimatch from 9.0.3 to 10.0.1 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;805](https://redirect.github.com/actions/labeler/pull/805)\n- Upgrade\n[@&#8203;actions/core](https://redirect.github.com/actions/core) from\n1.10.1 to 1.11.1 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;811](https://redirect.github.com/actions/labeler/pull/811)\n- Upgrade typescript from 5.4.3 to 5.7.2 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;819](https://redirect.github.com/actions/labeler/pull/819)\n- Upgrade\n[@&#8203;typescript-eslint/parser](https://redirect.github.com/typescript-eslint/parser)\nfrom 7.3.1 to 8.17.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;824](https://redirect.github.com/actions/labeler/pull/824)\n- Upgrade prettier from 3.2.5 to 3.4.2 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;825](https://redirect.github.com/actions/labeler/pull/825)\n- Upgrade [@&#8203;types/jest](https://redirect.github.com/types/jest)\nfrom 29.5.12 to 29.5.14 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;827](https://redirect.github.com/actions/labeler/pull/827)\n- Upgrade eslint-plugin-jest from 27.9.0 to 28.9.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;832](https://redirect.github.com/actions/labeler/pull/832)\n- Upgrade ts-jest from 29.1.2 to 29.2.5 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;831](https://redirect.github.com/actions/labeler/pull/831)\n- Upgrade [@&#8203;vercel/ncc](https://redirect.github.com/vercel/ncc)\nfrom 0.38.1 to 0.38.3 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;830](https://redirect.github.com/actions/labeler/pull/830)\n- Upgrade typescript from 5.7.2 to 5.7.3 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;835](https://redirect.github.com/actions/labeler/pull/835)\n- Upgrade eslint-plugin-jest from 28.9.0 to 28.11.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;839](https://redirect.github.com/actions/labeler/pull/839)\n- Upgrade undici from 5.28.4 to 5.28.5 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;842](https://redirect.github.com/actions/labeler/pull/842)\n- Upgrade\n[@&#8203;octokit/request-error](https://redirect.github.com/octokit/request-error)\nfrom 5.0.1 to 5.1.1 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;846](https://redirect.github.com/actions/labeler/pull/846)\n\n##### Documentation changes\n\n- Add note regarding `pull_request_target` to README.md by\n[@&#8203;silverwind](https://redirect.github.com/silverwind) in\n[#&#8203;669](https://redirect.github.com/actions/labeler/pull/669)\n- Update readme with additional examples and important note about\n`pull_request_target` event by\n[@&#8203;IvanZosimov](https://redirect.github.com/IvanZosimov) in\n[#&#8203;721](https://redirect.github.com/actions/labeler/pull/721)\n- Document update - permission section by\n[@&#8203;harithavattikuti](https://redirect.github.com/harithavattikuti)\nin [#&#8203;840](https://redirect.github.com/actions/labeler/pull/840)\n- Improvement in documentation for pull\\_request\\_target event usage in\nREADME by\n[@&#8203;suyashgaonkar](https://redirect.github.com/suyashgaonkar) in\n[#&#8203;871](https://redirect.github.com/actions/labeler/pull/871)\n- Fix broken links in documentation by\n[@&#8203;suyashgaonkar](https://redirect.github.com/suyashgaonkar) in\n[#&#8203;822](https://redirect.github.com/actions/labeler/pull/822)\n\n#### New Contributors\n\n- [@&#8203;silverwind](https://redirect.github.com/silverwind) made\ntheir first contribution in\n[#&#8203;669](https://redirect.github.com/actions/labeler/pull/669)\n- [@&#8203;Jcambass](https://redirect.github.com/Jcambass) made their\nfirst contribution in\n[#&#8203;802](https://redirect.github.com/actions/labeler/pull/802)\n- [@&#8203;suyashgaonkar](https://redirect.github.com/suyashgaonkar)\nmade their first contribution in\n[#&#8203;822](https://redirect.github.com/actions/labeler/pull/822)\n-\n[@&#8203;HarithaVattikuti](https://redirect.github.com/HarithaVattikuti)\nmade their first contribution in\n[#&#8203;840](https://redirect.github.com/actions/labeler/pull/840)\n- [@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) made their\nfirst contribution in\n[#&#8203;891](https://redirect.github.com/actions/labeler/pull/891)\n\n**Full Changelog**:\n<https://github.com/actions/labeler/compare/v5...v6.0.0>\n\n###\n[`v6`](https://redirect.github.com/actions/labeler/compare/v5.0.0...v6)\n\n[Compare\nSource](https://redirect.github.com/actions/labeler/compare/v5.0.0...v6)\n\n</details>\n\n<details>\n<summary>actions/setup-node (actions/setup-node)</summary>\n\n###\n[`v7.0.0`](https://redirect.github.com/actions/setup-node/releases/tag/v7.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v7.0.0...v7.0.0)\n\n##### What's Changed\n\n##### Enhancements:\n\n- Add cache-primary-key and cache-matched-key as outputs by\n[@&#8203;gowridurgad](https://redirect.github.com/gowridurgad) in\n[#&#8203;1577](https://redirect.github.com/actions/setup-node/pull/1577)\n- Migrate to ESM and upgrade dependencies by\n[@&#8203;gowridurgad](https://redirect.github.com/gowridurgad) in\n[#&#8203;1574](https://redirect.github.com/actions/setup-node/pull/1574)\n\n##### Bug fixes:\n\n- Remove dummy NODE\\_AUTH\\_TOKEN export by\n[@&#8203;gowridurgad](https://redirect.github.com/gowridurgad) in\n[#&#8203;1558](https://redirect.github.com/actions/setup-node/pull/1558)\n- Only use `mirrorToken` in `getManifest` if it's provided by\n[@&#8203;deiga](https://redirect.github.com/deiga) in\n[#&#8203;1548](https://redirect.github.com/actions/setup-node/pull/1548)\n\n##### Documentation updates:\n\n- Add documentation for publishing to npm with Trusted Publisher (OIDC)\nby\n[@&#8203;chiranjib-swain](https://redirect.github.com/chiranjib-swain)\nin\n[#&#8203;1536](https://redirect.github.com/actions/setup-node/pull/1536)\n- docs: Update restore-only cache documentation by\n[@&#8203;priya-kinthali](https://redirect.github.com/priya-kinthali) in\n[#&#8203;1550](https://redirect.github.com/actions/setup-node/pull/1550)\n- docs: Update caching recommendations to mitigate cache poisoning risks\nby\n[@&#8203;chiranjib-swain](https://redirect.github.com/chiranjib-swain)\nin\n[#&#8203;1567](https://redirect.github.com/actions/setup-node/pull/1567)\n\n##### Dependency update:\n\n- Upgrade\n[@&#8203;actions/cache](https://redirect.github.com/actions/cache) to\n5.1.0, log cache write denied by\n[@&#8203;jasongin](https://redirect.github.com/jasongin) in\n[#&#8203;1569](https://redirect.github.com/actions/setup-node/pull/1569)\n\n##### New Contributors\n\n- [@&#8203;chiranjib-swain](https://redirect.github.com/chiranjib-swain)\nmade their first contribution in\n[#&#8203;1536](https://redirect.github.com/actions/setup-node/pull/1536)\n- [@&#8203;deiga](https://redirect.github.com/deiga) made their first\ncontribution in\n[#&#8203;1548](https://redirect.github.com/actions/setup-node/pull/1548)\n- [@&#8203;jasongin](https://redirect.github.com/jasongin) made their\nfirst contribution in\n[#&#8203;1569](https://redirect.github.com/actions/setup-node/pull/1569)\n\n**Full Changelog**:\n<https://github.com/actions/setup-node/compare/v6...v7.0.0>\n\n###\n[`v7`](https://redirect.github.com/actions/setup-node/compare/v6.5.0...v7.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v6.5.0...v7.0.0)\n\n###\n[`v6.5.0`](https://redirect.github.com/actions/setup-node/releases/tag/v6.5.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v6.4.0...v6.5.0)\n\n##### What's Changed\n\n- Update\n[@&#8203;actions/cache](https://redirect.github.com/actions/cache) to\n5.1.0 and add security overrides for undici and fast-xml-parser by\n[@&#8203;HarithaVattikuti](https://redirect.github.com/HarithaVattikuti)\nin\n[#&#8203;1579](https://redirect.github.com/actions/setup-node/pull/1579)\n\n**Full Changelog**:\n<https://github.com/actions/setup-node/compare/v6.4.0...v6.5.0>\n\n###\n[`v6.4.0`](https://redirect.github.com/actions/setup-node/releases/tag/v6.4.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v6.3.0...v6.4.0)\n\n##### What's Changed\n\n##### Dependency updates:\n\n- Upgrade [@&#8203;actions](https://redirect.github.com/actions)\ndependencies by [@&#8203;Copilot](https://redirect.github.com/Copilot)\nin\n[#&#8203;1525](https://redirect.github.com/actions/setup-node/pull/1525)\n- Update Node.js versions in versions.yml and bump package to v6.4.0 by\n[@&#8203;priya-kinthali](https://redirect.github.com/priya-kinthali) in\n[#&#8203;1533](https://redirect.github.com/actions/setup-node/pull/1533)\n\n##### New Contributors\n\n- [@&#8203;Copilot](https://redirect.github.com/Copilot) made their\nfirst contribution in\n[#&#8203;1525](https://redirect.github.com/actions/setup-node/pull/1525)\n\n**Full Changelog**:\n<https://github.com/actions/setup-node/compare/v6...v6.4.0>\n\n###\n[`v6.3.0`](https://redirect.github.com/actions/setup-node/releases/tag/v6.3.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v6.2.0...v6.3.0)\n\n##### What's Changed\n\n##### Enhancements:\n\n- Support parsing `devEngines` field by\n[@&#8203;susnux](https://redirect.github.com/susnux) in\n[#&#8203;1283](https://redirect.github.com/actions/setup-node/pull/1283)\n\n> When using node-version-file: package.json, setup-node now\nprefers devEngines.runtime over engines.node.\n\n##### Dependency updates:\n\n- Fix npm audit issues by\n[@&#8203;gowridurgad](https://redirect.github.com/gowridurgad) in\n[#&#8203;1491](https://redirect.github.com/actions/setup-node/pull/1491)\n- Replace uuid with crypto.randomUUID() by\n[@&#8203;trivikr](https://redirect.github.com/trivikr) in\n[#&#8203;1378](https://redirect.github.com/actions/setup-node/pull/1378)\n- Upgrade minimatch from 3.1.2 to 3.1.5 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1498](https://redirect.github.com/actions/setup-node/pull/1498)\n\n##### Bug fixes:\n\n- Remove hardcoded bearer for mirror-url\n[@&#8203;marco-ippolito](https://redirect.github.com/marco-ippolito) in\n[#&#8203;1467](https://redirect.github.com/actions/setup-node/pull/1467)\n- Scope test lockfiles by package manager and update cache tests by\n[@&#8203;gowridurgad](https://redirect.github.com/gowridurgad) in\n[#&#8203;1495](https://redirect.github.com/actions/setup-node/pull/1495)\n\n##### New Contributors\n\n- [@&#8203;susnux](https://redirect.github.com/susnux) made their first\ncontribution in\n[#&#8203;1283](https://redirect.github.com/actions/setup-node/pull/1283)\n\n**Full Changelog**:\n<https://github.com/actions/setup-node/compare/v6...v6.3.0>\n\n###\n[`v6.2.0`](https://redirect.github.com/actions/setup-node/releases/tag/v6.2.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v6.1.0...v6.2.0)\n\n##### What's Changed\n\n##### Documentation\n\n- Documentation update related to absence of Lockfile by\n[@&#8203;mahabaleshwars](https://redirect.github.com/mahabaleshwars) in\n[#&#8203;1454](https://redirect.github.com/actions/setup-node/pull/1454)\n- Correct mirror option typos by\n[@&#8203;MikeMcC399](https://redirect.github.com/MikeMcC399) in\n[#&#8203;1442](https://redirect.github.com/actions/setup-node/pull/1442)\n- Readme update on checkout version v6 by\n[@&#8203;deining](https://redirect.github.com/deining) in\n[#&#8203;1446](https://redirect.github.com/actions/setup-node/pull/1446)\n- Readme typo fixes\n[@&#8203;munyari](https://redirect.github.com/munyari) in\n[#&#8203;1226](https://redirect.github.com/actions/setup-node/pull/1226)\n- Advanced document update on checkout version v6 by\n[@&#8203;aparnajyothi-y](https://redirect.github.com/aparnajyothi-y) in\n[#&#8203;1468](https://redirect.github.com/actions/setup-node/pull/1468)\n\n##### Dependency updates:\n\n- Upgrade\n[@&#8203;actions/cache](https://redirect.github.com/actions/cache) to\nv5.0.1 by [@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;1449](https://redirect.github.com/actions/setup-node/pull/1449)\n\n##### New Contributors\n\n- [@&#8203;mahabaleshwars](https://redirect.github.com/mahabaleshwars)\nmade their first contribution in\n[#&#8203;1454](https://redirect.github.com/actions/setup-node/pull/1454)\n- [@&#8203;MikeMcC399](https://redirect.github.com/MikeMcC399) made\ntheir first contribution in\n[#&#8203;1442](https://redirect.github.com/actions/setup-node/pull/1442)\n- [@&#8203;deining](https://redirect.github.com/deining) made their\nfirst contribution in\n[#&#8203;1446](https://redirect.github.com/actions/setup-node/pull/1446)\n- [@&#8203;munyari](https://redirect.github.com/munyari) made their\nfirst contribution in\n[#&#8203;1226](https://redirect.github.com/actions/setup-node/pull/1226)\n\n**Full Changelog**:\n<https://github.com/actions/setup-node/compare/v6...v6.2.0>\n\n###\n[`v6.1.0`](https://redirect.github.com/actions/setup-node/releases/tag/v6.1.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v6...v6.1.0)\n\n##### What's Changed\n\n##### Enhancement:\n\n- Remove always-auth configuration handling by\n[@&#8203;priyagupta108](https://redirect.github.com/priyagupta108) in\n[#&#8203;1436](https://redirect.github.com/actions/setup-node/pull/1436)\n\n##### Dependency updates:\n\n- Upgrade\n[@&#8203;actions/cache](https://redirect.github.com/actions/cache) from\n4.0.3 to 4.1.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1384](https://redirect.github.com/actions/setup-node/pull/1384)\n- Upgrade actions/checkout from 5 to 6 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1439](https://redirect.github.com/actions/setup-node/pull/1439)\n- Upgrade js-yaml from 3.14.1 to 3.14.2 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1435](https://redirect.github.com/actions/setup-node/pull/1435)\n\n##### Documentation update:\n\n- Add example for restore-only cache in documentation by\n[@&#8203;aparnajyothi-y](https://redirect.github.com/aparnajyothi-y) in\n[#&#8203;1419](https://redirect.github.com/actions/setup-node/pull/1419)\n\n**Full Changelog**:\n<https://github.com/actions/setup-node/compare/v6...v6.1.0>\n\n###\n[`v6.0.0`](https://redirect.github.com/actions/setup-node/releases/tag/v6.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v6...v6)\n\n##### What's Changed\n\n**Breaking Changes**\n\n- Limit automatic caching to npm, update workflows and documentation by\n[@&#8203;priyagupta108](https://redirect.github.com/priyagupta108) in\n[#&#8203;1374](https://redirect.github.com/actions/setup-node/pull/1374)\n\n**Dependency Upgrades**\n\n- Upgrade ts-jest from 29.1.2 to 29.4.1 and document breaking changes in\nv5 by [@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot]\nin\n[#&#8203;1336](https://redirect.github.com/actions/setup-node/pull/1336)\n- Upgrade prettier from 2.8.8 to 3.6.2 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1334](https://redirect.github.com/actions/setup-node/pull/1334)\n- Upgrade actions/publish-action from 0.3.0 to 0.4.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1362](https://redirect.github.com/actions/setup-node/pull/1362)\n\n**Full Changelog**:\n<https://github.com/actions/setup-node/compare/v5...v6.0.0>\n\n###\n[`v6`](https://redirect.github.com/actions/setup-node/compare/v5.0.0...v6)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v5.0.0...v6)\n\n###\n[`v5.0.0`](https://redirect.github.com/actions/setup-node/releases/tag/v5.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v5.0.0...v5.0.0)\n\n##### What's Changed\n\n##### Breaking Changes\n\n- Enhance caching in setup-node with automatic package manager detection\nby [@&#8203;priya-kinthali](https://redirect.github.com/priya-kinthali)\nin\n[#&#8203;1348](https://redirect.github.com/actions/setup-node/pull/1348)\n\nThis update, introduces automatic caching when a valid `packageManager`\nfield is present in your `package.json`. This aims to improve workflow\nperformance and make dependency management more seamless.\nTo disable this automatic caching, set `package-manager-cache: false`\n\n```yaml\nsteps:\n- uses: actions/checkout@v5\n- uses: actions/setup-node@v5\n  with:\n    package-manager-cache: false\n```\n\n- Upgrade action to use node24 by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;1325](https://redirect.github.com/actions/setup-node/pull/1325)\n\nMake sure your runner is on version v2.327.1 or later to ensure\ncompatibility with this release. [See Release\nNotes](https://redirect.github.com/actions/runner/releases/tag/v2.327.1)\n\n##### Dependency Upgrades\n\n- Upgrade\n[@&#8203;octokit/request-error](https://redirect.github.com/octokit/request-error)\nand [@&#8203;actions/github](https://redirect.github.com/actions/github)\nby [@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1227](https://redirect.github.com/actions/setup-node/pull/1227)\n- Upgrade uuid from 9.0.1 to 11.1.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1273](https://redirect.github.com/actions/setup-node/pull/1273)\n- Upgrade undici from 5.28.5 to 5.29.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1295](https://redirect.github.com/actions/setup-node/pull/1295)\n- Upgrade form-data to bring in fix for critical vulnerability by\n[@&#8203;gowridurgad](https://redirect.github.com/gowridurgad) in\n[#&#8203;1332](https://redirect.github.com/actions/setup-node/pull/1332)\n- Upgrade actions/checkout from 4 to 5 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1345](https://redirect.github.com/actions/setup-node/pull/1345)\n\n##### New Contributors\n\n- [@&#8203;priya-kinthali](https://redirect.github.com/priya-kinthali)\nmade their first contribution in\n[#&#8203;1348](https://redirect.github.com/actions/setup-node/pull/1348)\n- [@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) made their\nfirst contribution in\n[#&#8203;1325](https://redirect.github.com/actions/setup-node/pull/1325)\n\n**Full Changelog**:\n<https://github.com/actions/setup-node/compare/v4...v5.0.0>\n\n###\n[`v5`](https://redirect.github.com/actions/setup-node/compare/v4.4.0...v5.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v4.4.0...v5.0.0)\n\n</details>\n\n<details>\n<summary>actions/setup-python (actions/setup-python)</summary>\n\n###\n[`v7.0.0`](https://redirect.github.com/actions/setup-python/releases/tag/v7.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-python/compare/v7.0.0...v7.0.0)\n\n#### What's Changed\n\n##### Enhancements\n\n- Migrate to ESM and upgrade dependencies by\n[@&#8203;priyagupta108](https://redirect.github.com/priyagupta108) in\n[#&#8203;1330](https://redirect.github.com/actions/setup-python/pull/1330)\n- Pin SHA commits and update docs with latest versions by\n[@&#8203;HarithaVattikuti](https://redirect.github.com/HarithaVattikuti)\nin\n[#&#8203;1338](https://redirect.github.com/actions/setup-python/pull/1338)\n- Remove the pip-install input by\n[@&#8203;gowridurgad](https://redirect.github.com/gowridurgad) in\n[#&#8203;1336](https://redirect.github.com/actions/setup-python/pull/1336)\n\n##### Bug Fix\n\n- Fix to Classify stderr warning messages as warnings instead of errors\nin annotations by\n[@&#8203;lmvysakh](https://redirect.github.com/lmvysakh) in\n[#&#8203;1335](https://redirect.github.com/actions/setup-python/pull/1335)\n- Validate and retry manifest fetch to prevent silent failures by\n[@&#8203;priyagupta108](https://redirect.github.com/priyagupta108) in\n[#&#8203;1332](https://redirect.github.com/actions/setup-python/pull/1332)\n\n##### Dependency Upgrade\n\n- Bump certifi from 2020.6.20 to 2024.7.4 in /**tests**/data by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1328](https://redirect.github.com/actions/setup-python/pull/1328)\n- Remove EOL Python versions and Bumps numpy text fixture by\n[@&#8203;priya-kinthali](https://redirect.github.com/priya-kinthali) in\n[#&#8203;1333](https://redirect.github.com/actions/setup-python/pull/1333)\n- Upgrade\n[@&#8203;actions/cache](https://redirect.github.com/actions/cache) to\n6.2.0 by [@&#8203;philip-gai](https://redirect.github.com/philip-gai) in\n[#&#8203;1337](https://redirect.github.com/actions/setup-python/pull/1337)\n\n#### New Contributors\n\n- [@&#8203;lmvysakh](https://redirect.github.com/lmvysakh) made their\nfirst contribution in\n[#&#8203;1335](https://redirect.github.com/actions/setup-python/pull/1335)\n- [@&#8203;philip-gai](https://redirect.github.com/philip-gai) made\ntheir first contribution in\n[#&#8203;1337](https://redirect.github.com/actions/setup-python/pull/1337)\n\n**Full Changelog**:\n<https://github.com/actions/setup-python/compare/v6...v7.0.0>\n\n###\n[`v7`](https://redirect.github.com/actions/setup-python/compare/v6.3.0...v7.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-python/compare/v6.3.0...v7.0.0)\n\n###\n[`v6.3.0`](https://redirect.github.com/actions/setup-python/releases/tag/v6.3.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-python/compare/v6.2.0...v6.3.0)\n\n#### What's Changed\n\n##### Enhancement\n\n- Add RHEL support and include Linux distro in cache keys by\n[@&#8203;priyagupta108](https://redirect.github.com/priyagupta108) in\n[#&#8203;1323](https://redirect.github.com/actions/setup-python/pull/1323)\n- Fix pip cache error handling on Windows by\n[@&#8203;priyagupta108](https://redirect.github.com/priyagupta108) in\n[#&#8203;1040](https://redirect.github.com/actions/setup-python/pull/1040)\n\n##### Dependency update\n\n- Upgrade minimatch from 3.1.2 to 3.1.5 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1281](https://redirect.github.com/actions/setup-python/pull/1281)\n- Upgrade actions dependencies by\n[@&#8203;gowridurgad](https://redirect.github.com/gowridurgad) with\n[@&#8203;Copilot](https://redirect.github.com/Copilot) in\n[#&#8203;1303](https://redirect.github.com/actions/setup-python/pull/1303)\n- Upgrade\n[@&#8203;actions/cache](https://redirect.github.com/actions/cache) to\n5.1.0, log cache write denied by\n[@&#8203;jasongin](https://redirect.github.com/jasongin) in\n[#&#8203;1324](https://redirect.github.com/actions/setup-python/pull/1324)\n- Upgrade dependency versions and test workflow configuration by\n[@&#8203;HarithaVattikuti](https://redirect.github.com/HarithaVattikuti)\nin\n[#&#8203;1322](https://redirect.github.com/actions/setup-python/pull/1322)\n\n##### Documentation\n\n- Update advanced-usage.md by\n[@&#8203;Dunky-Z](https://redirect.github.com/Dunky-Z) in\n[#&#8203;811](https://redirect.github.com/actions/setup-python/pull/811)\n\n#### New Contributors\n\n- [@&#8203;gowridurgad](https://redirect.github.com/gowridurgad) with\n[@&#8203;Copilot](https://redirect.github.com/Copilot) made their first\ncontribution in\n[#&#8203;1303](https://redirect.github.com/actions/setup-python/pull/1303)\n- [@&#8203;jasongin](https://redirect.github.com/jasongin) made their\nfirst contribution in\n[#&#8203;1324](https://redirect.github.com/actions/setup-python/pull/1324)\n- [@&#8203;Dunky-Z](https://redirect.github.com/Dunky-Z) made their\nfirst contribution in\n[#&#8203;811](https://redirect.github.com/actions/setup-python/pull/811)\n\n**Full Changelog**:\n<https://github.com/actions/setup-python/compare/v6.2.0...v6.3.0>\n\n###\n[`v6.2.0`](https://redirect.github.com/actions/setup-python/releases/tag/v6.2.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-python/compare/v6.1.0...v6.2.0)\n\n#### What's Changed\n\n##### Dependency Upgrades\n\n- Upgrade dependencies to Node 24 compatible versions by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;1259](https://redirect.github.com/actions/setup-python/pull/1259)\n- Upgrade urllib3 from 2.5.0 to 2.6.3 in `/__tests__/data` by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1253](https://redirect.github.com/actions/setup-python/pull/1253)\nand\n[#&#8203;1264](https://redirect.github.com/actions/setup-python/pull/1264)\n\n**Full Changelog**:\n<https://github.com/actions/setup-python/compare/v6...v6.2.0>\n\n###\n[`v6.1.0`](https://redirect.github.com/actions/setup-python/releases/tag/v6.1.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-python/compare/v6...v6.1.0)\n\n#### What's Changed\n\n##### Enhancements:\n\n- Add support for `pip-install` input by\n[@&#8203;gowridurgad](https://redirect.github.com/gowridurgad) in\n[#&#8203;1201](https://redirect.github.com/actions/setup-python/pull/1201)\n- Add graalpy early-access and windows builds by\n[@&#8203;timfel](https://redirect.github.com/timfel) in\n[#&#8203;880](https://redirect.github.com/actions/setup-python/pull/880)\n\n##### Dependency and Documentation updates:\n\n- Enhanced wording and updated example usage for `allow-prereleases` by\n[@&#8203;yarikoptic](https://redirect.github.com/yarikoptic) in\n[#&#8203;979](https://redirect.github.com/actions/setup-python/pull/979)\n- Upgrade urllib3 from 1.26.19 to 2.5.0 and document breaking changes in\nv6 by [@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1139](https://redirect.github.com/actions/setup-python/pull/1139)\n- Upgrade typescript from 5.4.2 to 5.9.3 and Documentation update by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1094](https://redirect.github.com/actions/setup-python/pull/1094)\n- Upgrade actions/publish-action from 0.3.0 to 0.4.0 & Documentation\nupdate for pip-install input by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1199](https://redirect.github.com/actions/setup-python/pull/1199)\n- Upgrade requests from 2.32.2 to 2.32.4 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1130](https://redirect.github.com/actions/setup-python/pull/1130)\n- Upgrade prettier from 3.5.3 to 3.6.2 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1234](https://redirect.github.com/actions/setup-python/pull/1234)\n- Upgrade [@&#8203;types/node](https://redirect.github.com/types/node)\nfrom 24.1.0 to 24.9.1 and update macos-13 to macos-15-intel by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1235](https://redirect.github.com/actions/setup-python/pull/1235)\n\n#### New Contributors\n\n- [@&#8203;yarikoptic](https://redirect.github.com/yarikoptic) made\ntheir first contribution in\n[#&#8203;979](https://redirect.github.com/actions/setup-python/pull/979)\n\n**Full Changelog**:\n<https://github.com/actions/setup-python/compare/v6...v6.1.0>\n\n###\n[`v6.0.0`](https://redirect.github.com/actions/setup-python/releases/tag/v6.0.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-python/compare/v6...v6)\n\n#### What's Changed\n\n##### Breaking Changes\n\n- Upgrade to node 24 by\n[@&#8203;salmanmkc](https://redirect.github.com/salmanmkc) in\n[#&#8203;1164](https://redirect.github.com/actions/setup-python/pull/1164)\n\nMake sure your runner is on version v2.327.1 or later to ensure\ncompatibility with this release. [See Release\nNotes](https://redirect.github.com/actions/runner/releases/tag/v2.327.1)\n\n##### Enhancements:\n\n- Add support for `pip-version` by\n[@&#8203;priyagupta108](https://redirect.github.com/priyagupta108) in\n[#&#8203;1129](https://redirect.github.com/actions/setup-python/pull/1129)\n- Enhance reading from .python-version by\n[@&#8203;krystof-k](https://redirect.github.com/krystof-k) in\n[#&#8203;787](https://redirect.github.com/actions/setup-python/pull/787)\n- Add version parsing from Pipfile by\n[@&#8203;aradkdj](https://redirect.github.com/aradkdj) in\n[#&#8203;1067](https://redirect.github.com/actions/setup-python/pull/1067)\n\n##### Bug fixes:\n\n- Clarify pythonLocation behaviour for PyPy and GraalPy in environment\nvariables by\n[@&#8203;aparnajyothi-y](https://redirect.github.com/aparnajyothi-y) in\n[#&#8203;1183](https://redirect.github.com/actions/setup-python/pull/1183)\n- Change missing cache directory error to warning by\n[@&#8203;aparnajyothi-y](https://redirect.github.com/aparnajyothi-y) in\n[#&#8203;1182](https://redirect.github.com/actions/setup-python/pull/1182)\n- Add Architecture-Specific PATH Management for Python with --user Flag\non Windows by\n[@&#8203;aparnajyothi-y](https://redirect.github.com/aparnajyothi-y) in\n[#&#8203;1122](https://redirect.github.com/actions/setup-python/pull/1122)\n- Include python version in PyPy python-version output by\n[@&#8203;cdce8p](https://redirect.github.com/cdce8p) in\n[#&#8203;1110](https://redirect.github.com/actions/setup-python/pull/1110)\n- Update docs: clarification on pip authentication with setup-python by\n[@&#8203;priya-kinthali](https://redirect.github.com/priya-kinthali) in\n[#&#8203;1156](https://redirect.github.com/actions/setup-python/pull/1156)\n\n##### Dependency updates:\n\n- Upgrade idna from 2.9 to 3.7 in /**tests**/data by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;843](https://redirect.github.com/actions/setup-python/pull/843)\n- Upgrade form-data to fix critical vulnerabilities\n[#&#8203;182](https://redirect.github.com/actions/setup-python/issues/182)\n&\n[#&#8203;183](https://redirect.github.com/actions/setup-python/issues/183)\nby [@&#8203;aparnajyothi-y](https://redirect.github.com/aparnajyothi-y)\nin\n[#&#8203;1163](https://redirect.github.com/actions/setup-python/pull/1163)\n- Upgrade setuptools to 78.1.1 to fix path traversal vulnerability in\nPackageIndex.download by\n[@&#8203;aparnajyothi-y](https://redirect.github.com/aparnajyothi-y) in\n[#&#8203;1165](https://redirect.github.com/actions/setup-python/pull/1165)\n- Upgrade actions/checkout from 4 to 5 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1181](https://redirect.github.com/actions/setup-python/pull/1181)\n- Upgrade\n[@&#8203;actions/tool-cache](https://redirect.github.com/actions/tool-cache)\nfrom 2.0.1 to 2.0.2 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;1095](https://redirect.github.com/actions/setup-python/pull/1095)\n\n#### New Contributors\n\n- [@&#8203;krystof-k\n\n> ✂ **Note**\n> \n> PR body was truncated to here.\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-09-25T17:29:23+03:00",
          "tree_id": "9a86546ca8e93da029f62ea70905d617b03514d8",
          "url": "https://github.com/laurigates/dotfiles/commit/631791eac6c438b7d92854073e0bc69caa6cddac"
        },
        "date": 1790346601768,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.01046013368666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015840160000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012671882,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.01152479386,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "75a2747d3e9b667e4ae356d0e321d834bde1b358",
          "message": "fix(mise): approve low-download npm:ocx so mise upgrade stops failing (#457)\n\nmise refuses to install npm packages with fewer than 1000 weekly\ndownloads unless they are approved explicitly. `ocx` has 487 per week,\nso `mise upgrade` exited 1. That aborted the `01-update-packages.sh`\nrun_onchange script, and `chezmoi apply` stopped partway.\n\nThis PR sets `allow_low_downloads = true` on `npm:ocx` in\n`private_dot_config/mise/config.toml.tmpl`. The version stays pinned at\n2.0.14.\n\nVerification:\n- `mise install npm:ocx` using the new entry installed 2.0.14, and `ocx\n--version` printed `2.0.14`.\n- The rendered template parses as TOML and resolves to `{version =\n\"2.0.14\", allow_low_downloads = true}`.\n- Pre-commit hooks passed.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nCo-authored-by: Claude Opus 5.5 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-09-25T17:29:37+03:00",
          "tree_id": "50e3295db69bcf2dd275a46114fd8884012fd62e",
          "url": "https://github.com/laurigates/dotfiles/commit/75a2747d3e9b667e4ae356d0e321d834bde1b358"
        },
        "date": 1790346640760,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.010351790346666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012134417200000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.00104965792,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.00965613812,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "444a04d962093bd700f1e330e9991c1f4dd09b77",
          "message": "chore(deps): update anthropics/claude-code-action action to v1.0.233 (#458)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n|---|---|---|---|---|\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.232` → `v1.0.233` | `v1.0.235` (+1) |\n\n---\n\n> [!WARNING]\n> Some dependencies could not be looked up. Check the [Dependency\nDashboard](../issues/379) for more information.\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.233`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.233)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.232...v1.0.233)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.232...v1.0.233>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-09-27T18:21:54Z",
          "tree_id": "f26cdad0cadae24a41e78449bafdfb4f1c5904a3",
          "url": "https://github.com/laurigates/dotfiles/commit/444a04d962093bd700f1e330e9991c1f4dd09b77"
        },
        "date": 1790533350583,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.007907382333333336,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013040071400000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010405385400000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009444356880000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e3879db9e0e66ea51a41fe3eb7fff2f0033cab8f",
          "message": "chore(claude): context diet wave 3 — promote, consolidate, and lean always-loaded rules (#459)\n\n## What\n\nContext diet, wave 3 (`meta-context-diet` audit). Cuts ~24.1k chars\n(~6.0k tokens) from the every-turn context: ~21.5k from `~/.claude`\nrules (applies in every project) and ~2.6k from this repo's own\n`CLAUDE.md` and `.claude/rules/`.\n\n**Global rules (`exact_dot_claude/rules/`)**\n- Promoted to skills, rule left as a pointer stub:\n`verify-license-position-before-declaring-blocked` →\n`code-quality-plugin:code-license-position`; `workflow-agent-scale` →\n`workflow-orchestration-plugin:workflow-scale-budget`\n- Consolidated and deleted: `mise-stale-tool-copies` (now in\n`configure-mise` REFERENCE), `orbstack-gui-quit-orphans-helper`\n(`macos-performance-triage`)\n- Leaned, invariant wording kept: `communication`,\n`offload-to-deterministic-substrate`, `skill-and-agent-catalog-check`,\n`agent-and-tool-selection`, `front-load-executive-decisions`,\n`copy-paste-commands`, `dependency-management`. The three-tics and\nend-on-the-fact sections of `communication.md` are unchanged because\n`prose-plugin:prose-check` names that file as canonical.\n- Path-scoped: `local-ci-parity` (CI workflows, justfiles, pre-commit,\nmise, Makefile)\n\n**Project context**\n- `CLAUDE.md` § Linting points at `.claude/rules/testing.md` (which\ngains the `lint:docs` and gitleaks rows); § Tools dropped; § Blueprint\ncut to one line\n- `development.md` trimmed to the commit type/scope list; its bare\n`chezmoi apply` advice contradicted the worktree guidance\n- `document-management.md` deleted\n(`blueprint-plugin:document-detection` covers it)\n\n## Depends on\n\nlaurigates/claude-plugins#2860 — the new skills and the consolidation\ntargets. Merge that first.\n\n## After merge\n\n`just apply`: `exact_dot_claude/` removes the two deleted rules from\n`~/.claude/rules/`.\n\n## Checks\n\nPre-commit passed on both commits (context-budget and doc-reference\nhooks included). `mise run lint` passes except `lint:lua`, which fails\nlocally because luacheck 1.2.0 crashes on Lua 5.5\n(lunarmodules/luacheck#147); no Lua files changed.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01Juiaf9kfaYKgrm7gYYCNk4\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-09-29T10:41:02+03:00",
          "tree_id": "52594e7fe13a2641e188c175ec788445e2963860",
          "url": "https://github.com/laurigates/dotfiles/commit/e3879db9e0e66ea51a41fe3eb7fff2f0033cab8f"
        },
        "date": 1790667723963,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.010745521786666665,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0017590429400000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012938193400000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011584583240000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a60a24f477780d72b1031d79785dbf20225b0625",
          "message": "fix(zsh): make ccd cd in the current shell instead of spawning a subshell (#460)\n\n`ccd` was `chezmoi cd`, which starts a child `$SHELL` in the source\ndirectory because a subprocess cannot change its parent shell's working\ndirectory. Each use stacked a nested shell that had to be left with\n`exit`.\n\nThe alias now resolves the path with `chezmoi source-path` and runs a\nplain `cd`, so it moves the current shell and `cd -` returns to the\nprevious directory.\n\nThe alias no longer accepts a target-path argument (`chezmoi cd\n<target>`); `ccd` always goes to the source root.\n\nVerified: `cd \"$(chezmoi source-path)\" && pwd` prints\n`/Users/lgates/.local/share/chezmoi`; `mise run lint:shell` exits 0.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01LGcuLvq4b6uf6X5oMQBSiU\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-09-29T12:58:14+03:00",
          "tree_id": "ee07a6f4329c187d3c3053d6bb885b4273b28a1d",
          "url": "https://github.com/laurigates/dotfiles/commit/a60a24f477780d72b1031d79785dbf20225b0625"
        },
        "date": 1790675947598,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.00948788622,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015233585200000004,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012602765200000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.01085487962,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6ef9020eb550b16353cdc107841a27c4d752bd5b",
          "message": "chore(claude): enable documentation-plugin at user scope (#461)\n\nChanges `documentation-plugin@laurigates-claude-plugins` from `false` to\n`true` in the `enabledPlugins` overlay of\n`exact_dot_claude/modify_settings.json`.\n\nThree always-loaded global rules point at skills in this plugin:\n`documentation-authoring.md`,\n`verify-machine-facts-before-publishing.md` and `tool-use-patterns.md`.\nThey name `docs-single-source`, `docs-verify-machine-facts` and\n`docs-fetch-fallbacks`. `public-export-sanitization` also moved into\nthis plugin in laurigates/claude-plugins#2810. While the plugin is\ndisabled, none of those pointers resolve outside thelma, which enables\nthe plugin itself.\n\nVerified by piping the live `~/.claude/settings.json` through the modify\nscript: the rendered\n`enabledPlugins[\"documentation-plugin@laurigates-claude-plugins\"]` is\n`true`.\n\nTakes effect after `chezmoi apply` and a new session.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_018X1UhPee6LFXJK7L5Awinj\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-09-29T14:01:42+03:00",
          "tree_id": "00b96bfb4cfaa8e12f4796fa5a983e13f55f2e47",
          "url": "https://github.com/laurigates/dotfiles/commit/6ef9020eb550b16353cdc107841a27c4d752bd5b"
        },
        "date": 1790679757503,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.009653642873333335,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015067633599999998,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012568655600000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0114310703,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1b7ea784ae5294c639a9686a72f673033a5a3bf3",
          "message": "docs(claude): replace the Opus-only subagent floor with per-task model selection (#462)\n\n## What\n\nReplaces the \"Opus is the floor\" section of\n`agent-and-tool-selection.md` with per-task model selection, and records\nthe evidence behind it.\n\nThe Opus-only rule came from one comparison: Opus 4.8 at low effort beat\nSonnet 4.6 at high effort (#237). The rule text dropped the model\nversions, so it read as a permanent law, and it kept ruling Sonnet out\nafter Sonnet 5.5 shipped.\n\nNew section:\n- **Opus stays the default** for delegates that edit, verify facts, or\nreturn analysis the main loop builds on, and **stays the choice for\nopen-ended review and audit**.\n- **Sonnet 5.5 is allowed** for well-specified work (a bounded\ndiagnosis, an implementation against an explicit brief) when an\nindependent check stands behind it: a mechanical gate, or an Opus re-run\nof its claims. It is also allowed whenever Lauri asks for it.\n- \"Remove Sonnet suggestions on sight\" becomes \"don't hard-code a\ncheaper model as a blanket cost default; choose per task\".\n- **Sonnet 5.5 specifics** from the\n[announcement](https://www.anthropic.com/claude-sonnet-5-5): set effort\nexplicitly where it can be set (Claude Code defaults Sonnet to Medium);\ncap it at `high`/`xhigh` for scoped edits, never `max`; send security\nreview to Opus; re-run the comparison for the Haiku cold-read exception\nwhen Haiku 5.5 ships.\n- The Haiku cold-read exception, `inherit`, effort as a cost lever, and\nthe `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` note are unchanged in substance.\n\n`multi-model-delegation.md` pointed at the rule as \"(always Opus)\" and\nnow says \"(model selection)\".\n\n## Evidence\n\nA comparison ran on 2026-09-30 in the FVH `infrastructure` repo. Both\nmodels got identical read-only briefs against a frozen snapshot\n(`3c8767ba`), at the same default effort, and were graded against\ndefects verified before the runs:\n\n| Task | Sonnet 5.5 | Opus 5.5 | Tokens (S / O) |\n|---|---|---|---|\n| Diagnosis: why a classifier resolves nothing (4 known causes) | 4/4 |\n4/4 | 178k / 180k |\n| Review of three justfile recipes (12 known defects) | 10/12 | 12/12 |\n156k / 161k |\n\nEach model's unique claims were checked against the repo and live data,\nand neither run made a false claim. Separately, a Sonnet 5.5\nimplementation task (infrastructure #2517–#2519) held on every claim\nre-run against the pushed branches.\n\nThe Sonnet 5.5 specifics come from the announcement rather than these\nruns. On FrontierCode, Sonnet 5.5 at Max scored below Xhigh because it\nran the code-review skill's subagents more often, which led to timeouts\nand out-of-scope edits. Higher-risk cyber tasks fall back to Sonnet 5,\nwhich is why security review stays on Opus.\n\n**Limits:** four graded runs, scored by an Opus session, at default\neffort only. The Agent tool can't set effort per call, so this doesn't\nretest the old low-vs-high pairing. The rule says to re-run the\ncomparison when either model changes.\n\n## Not in this PR\n\n`laurigates/claude-plugins` may still restate the Opus-only standard,\nfor example `agents-plugin:agents-analyze` (\"auditing agents against the\nalways-Opus standard\"). Aligning it is a separate change in that repo.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01RWYU5hjKTtT37CkLELMimM\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-01T14:13:11+03:00",
          "tree_id": "44d9ecc040edb7f1d7a9e51f8f2f74ccb7a1dc7e",
          "url": "https://github.com/laurigates/dotfiles/commit/1b7ea784ae5294c639a9686a72f673033a5a3bf3"
        },
        "date": 1790853260458,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.010832734886666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015265302000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.001260196,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.01209552702,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1bc53527ca99d5278e719171361b5f2e5aded91b",
          "message": "feat(pi): local web search for local models via SearXNG, pi-lean-search, pi-smart-fetch, ketch (#463)\n\n## Summary\n\nKeyless, self-hosted web search for pi when running local models.\nReplaces the need for Ollama's hosted web search (account + API key).\n\n| Layer | Component | Config |\n|---|---|---|\n| Backend | SearXNG (Docker, loopback only) |\n`~/.config/searxng/{compose.yaml,settings.yml,.env}` |\n| pi search tool | `pi-lean-search@0.6.0` (`web-search`) | `searxng.url`\nin `~/.pi/agent/settings.json` |\n| pi fetch tools | `pi-smart-fetch@0.3.17` (`web_fetch`,\n`batch_web_fetch`) | `smartFetchDefaultMaxChars: 12000` |\n| CLI | `ketch` 0.18.1 | `KETCH_BACKEND=searxng`, `KETCH_SEARXNG_URL` in\nmise env |\n\n## Changes\n\n- **mise**: `@earendil-works/pi-coding-agent` 0.84.1 → 0.99.2 (breaking\nchanges in between are SDK/extension-API only);\n`github:1broseidon/ketch` = 0.18.1; ketch env pinned to SearXNG so\n`auto` never falls back to hosted providers.\n- **SearXNG**: derived from the [official compose\nfile](https://docs.searxng.org/admin/installation-docker.html), with\nthese deviations:\n  - published on `127.0.0.1` only;\n  - limiter and valkey dropped;\n- `search.formats: [html, json]`\n([settings_search](https://docs.searxng.org/admin/settings/settings_search.html));\n  - image tag pinned;\n- `settings.yml` mounted read-only as a single file, because the\nentrypoint `chown -R`s a mounted config dir;\n- `GRANIAN_HOST=0.0.0.0`, because the image's `::` default aborts when\nDocker IPv6 is off.\n- `SEARXNG_SECRET`\n([settings_server](https://docs.searxng.org/admin/settings/settings_server.html))\nis generated once by a chezmoi `create_` template and never committed.\n- **pi**: `private_dot_pi/agent/modify_settings.json.tmpl` deep-merges\nan overlay\n([settings](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/settings.md),\n[packages](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md)):\n- pi-owned runtime keys (`defaultModel`, `lastChangelogVersion`, …) pass\nthrough unchanged;\n- `packages` is unioned by package identity, so packages added with `pi\ninstall` survive;\n  - pi installs declared or re-pinned packages on its next start.\n- **just**: `searxng-up`, `searxng-down`, `searxng-check` in\n`maint.just`. The port is read from the running container.\n- **Single source of truth**: port and image tag in `.chezmoidata.toml`\n`[searxng]`.\n\n## Testing\n\n- `tests/test-pi-settings-modify.sh` (`mise run test:pi-settings`, added\nto `mise run test`): 9/9 pass. Covers an empty target, pass-through of\npi-owned keys, replacing a stale pin, keeping unmanaged and object-form\npackages, and idempotence.\n- `chezmoi apply` into a scratch `$HOME`, then `docker compose up`:\n  - `/healthz` returns 200;\n  - `format=json` returns 200;\n  - `format=csv` returns 403, which confirms the settings are applied;\n  - no secret error;\n  - host file ownership is unchanged;\n  - a second `chezmoi status` is clean and the secret stays stable.\n- pi 0.99.2 with the rendered settings: both packages installed on\nstartup, `/searxng-status` reports \"search pipeline is working\", and\n`web_fetch`/`batch_web_fetch` are registered.\n- `mise install github:1broseidon/ketch@0.18.1` resolves the release\nasset. `ketch config` shows `backend=searxng` coming from the env.\n- Other checks pass: shellcheck (tracked scripts plus the rendered\n`modify_`), `check-doc-references --strict`, `test-ci-pins`,\n`test-mise-tasks` (21 pass, 3 skip for missing luacheck/actionlint), and\ngitleaks.\n\n## Notes\n\n- `pi-smart-fetch@0.3.17` triggers a pi warning: it lists\n`@earendil-works/pi-tui` and `@sinclair/typebox` under `dependencies`\ninstead of `peerDependencies`. This is an upstream packaging issue and\ndoes not stop it loading.\n- SearXNG upstream engines can rate-limit or CAPTCHA a single IP.\nEnabling several engines is the mitigation.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01LhfqduwVxbM2KoJJM9nG8i\n\n---\n_Generated by [Claude\nCode](https://claude.ai/code/session_01LhfqduwVxbM2KoJJM9nG8i)_\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-10-01T17:29:19+03:00",
          "tree_id": "77965266645227c9f1fdd514e7c81fa85b56a124",
          "url": "https://github.com/laurigates/dotfiles/commit/1bc53527ca99d5278e719171361b5f2e5aded91b"
        },
        "date": 1790865023252,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.009560469786666666,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015169339000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012531407,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.01146814996,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7634207217411f43b0745f75dfd3e8e703069cb4",
          "message": "chore: lazy-lock refresh, atuin history filters, pi superseded-package prune (#464)\n\n## Summary\n\nThree independent tidying changes bundled as one PR:\n\n1. **`lazy-lock.json` refresh** — routine plugin pin bump across 11\nplugins (blink-ripgrep, fzf-lua, gitsigns, kitty-scrollback, kulala,\nmini, neoconf, nvim-treesitter, opencode, render-markdown, schemastore).\n\n2. **atuin history filters** — extend `history_filter` for commands\ntouching `/mnt/sabrent` (external SSD with models), `.safetensors` paths\n(large model files), and piped `gcloud secrets` output.\n\n3. **pi `modify_settings` pruning** — the `modify_settings` overlay that\npins `pi-lean-search`/`pi-smart-fetch` now also removes\n`npm:@ollama/pi-web-search` when present in the live file, so the two\ndon't fight over `web_fetch`. Adds `is_pruned` to the jq filter with a\ncomment naming the supersession, and a test case asserting survival of\nunmanaged entries.\n\n## Testing\n- `bash tests/test-pi-settings-modify.sh` — 10/10 pass (includes the new\n`@ollama/pi-web-search` prune assertion).\n- `just status` confirms the only remaining local drift is\n`.config/mise/config.toml` and `.pi/agent/settings.json` (already\ncovered by earlier issues #448/#447 family).\n- `just lint` advisory flagged the \"safetensors → safe tensor\" typo\nsuggestion as info-level; cosmetic only and pre-committed as-is.\n- Pre-commit hooks pass on all three commits.",
          "timestamp": "2026-10-02T14:32:12+03:00",
          "tree_id": "ada536898fd3ef4443a0b497af749464eee4c205",
          "url": "https://github.com/laurigates/dotfiles/commit/7634207217411f43b0745f75dfd3e8e703069cb4"
        },
        "date": 1790940786271,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.008983698533333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0010900858000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0008606170000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.007818286800000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "911ef2270ed500fb0ebc319acc98d5a818683789",
          "message": "chore(deps): update GitHub Actions (#465)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n|---|---|---|---|---|\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.233` → `v1.0.237` | `v1.0.240` (+2) |\n|\n[codelytv/pr-size-labeler](https://redirect.github.com/codelytv/pr-size-labeler)\n| action | minor | `v1.10.4` → `v1.11.1` | `v1.12.0` |\n\n---\n\n> [!WARNING]\n> Some dependencies could not be looked up. Check the [Dependency\nDashboard](../issues/379) for more information.\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.237`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.237)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.236...v1.0.237)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.236...v1.0.237>\n\n###\n[`v1.0.236`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.236)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.235...v1.0.236)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.235...v1.0.236>\n\n###\n[`v1.0.235`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.235)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.234...v1.0.235)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.234...v1.0.235>\n\n###\n[`v1.0.234`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.234)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.233...v1.0.234)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.233...v1.0.234>\n\n</details>\n\n<details>\n<summary>codelytv/pr-size-labeler (codelytv/pr-size-labeler)</summary>\n\n###\n[`v1.11.1`](https://redirect.github.com/CodelyTV/pr-size-labeler/releases/tag/v1.11.1)\n\n[Compare\nSource](https://redirect.github.com/codelytv/pr-size-labeler/compare/v1.11.0...v1.11.1)\n\n#### What's Changed\n\n- fix: preserve labels added by other automations by\n[@&#8203;JavierCane](https://redirect.github.com/JavierCane) in\n[CodelyTV#110](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/110)\n\n**Full Changelog**:\n<https://github.com/CodelyTV/pr-size-labeler/compare/v1.11.0...v1.11.1>\n\n###\n[`v1.11.0`](https://redirect.github.com/CodelyTV/pr-size-labeler/releases/tag/v1.11.0)\n\n[Compare\nSource](https://redirect.github.com/codelytv/pr-size-labeler/compare/v1.10.5...v1.11.0)\n\n#### What's Changed\n\n- docs: clarify `files_to_ignore` path matching by\n[@&#8203;JavierCane](https://redirect.github.com/JavierCane) in\n[CodelyTV#108](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/108)\n- feat: improve DX when required permissions are missing and reduce the\nnumber of required permissions by\n[@&#8203;JavierCane](https://redirect.github.com/JavierCane) in\n[CodelyTV#109](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/109)\n\n**Full Changelog**:\n<https://github.com/CodelyTV/pr-size-labeler/compare/v1.10.5...v1.11.0>\n\n###\n[`v1.10.5`](https://redirect.github.com/CodelyTV/pr-size-labeler/releases/tag/v1.10.5)\n\n[Compare\nSource](https://redirect.github.com/codelytv/pr-size-labeler/compare/v1.10.4...v1.10.5)\n\n#### What's Changed\n\n- ci: pin checkout action to v7.0.1 by\n[@&#8203;JavierCane](https://redirect.github.com/JavierCane) in\n[CodelyTV#104](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/104)\n- fix(ci): use current bashunit installer by\n[@&#8203;JavierCane](https://redirect.github.com/JavierCane) in\n[CodelyTV#105](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/105)\n- build(deps): upgrade bashunit to 0.51.0 by\n[@&#8203;JavierCane](https://redirect.github.com/JavierCane) in\n[CodelyTV#106](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/106)\n- ci: configure Dependabot for GitHub Actions by\n[@&#8203;JavierCane](https://redirect.github.com/JavierCane) in\n[CodelyTV#107](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/107)\n- fix: paginate PR files when counting changes by\n[@&#8203;caugner](https://redirect.github.com/caugner) in\n[CodelyTV#102](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/102)\n- fix(labeler): generate comment after XL label is added by\n[@&#8203;scastd](https://redirect.github.com/scastd) in\n[CodelyTV#99](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/99)\n\n#### New Contributors\n\n- [@&#8203;caugner](https://redirect.github.com/caugner) made their\nfirst contribution in\n[CodelyTV#102](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/102)\n- [@&#8203;scastd](https://redirect.github.com/scastd) made their first\ncontribution in\n[CodelyTV#99](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/99)\n\n**Full Changelog**:\n<https://github.com/CodelyTV/pr-size-labeler/compare/v1.10.4...v1.10.5>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-03T17:57:04Z",
          "tree_id": "2e95a5a5185db272c9e5a72857a014d8c874fc0e",
          "url": "https://github.com/laurigates/dotfiles/commit/911ef2270ed500fb0ebc319acc98d5a818683789"
        },
        "date": 1791050294520,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.01061858542,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00153047124,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.00123500844,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011110848,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "df3d35d60d00f899cd2cd61ae34f236fcbf66ce7",
          "message": "docs(macos): point to macos-sudo-touchid-context for sudo Touch ID (#468)\n\nAdds a short **Touch ID for sudo** note to `docs/platform_specific.md`,\npointing to\n[laurigates/macos-sudo-touchid-context](https://github.com/laurigates/macos-sudo-touchid-context).\nThat's the PAM module this machine uses instead of Apple's `pam_tid.so`,\nso the Touch ID dialog names the command and the requesting process.\n\n`sudo_local` is root-owned under `/etc`, so chezmoi doesn't manage it.\nThe note records the manual install and the lockout caveat.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_014K1A7GNV5GDcQyJdbazbG7\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-05T14:01:53+03:00",
          "tree_id": "e5bb1c373a5c23cb53c0f1d231798be58ff452fd",
          "url": "https://github.com/laurigates/dotfiles/commit/df3d35d60d00f899cd2cd61ae34f236fcbf66ce7"
        },
        "date": 1791198170360,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.00889988454,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0014963980199999998,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012505486199999999,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011078179440000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c6e04ab6de653db651cc7680d4fe6c38453f792b",
          "message": "chore(deps): update GitHub Actions (#467)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n|---|---|---|---|---|\n| [anchore/sbom-action](https://redirect.github.com/anchore/sbom-action)\n| action | patch | `v0.24.2` → `v0.24.3` | |\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.237` → `v1.0.240` | `v1.0.241` |\n|\n[codelytv/pr-size-labeler](https://redirect.github.com/codelytv/pr-size-labeler)\n| action | minor | `v1.11.1` → `v1.12.0` | |\n| [laurigates/.github](https://redirect.github.com/laurigates/.github)\n([changelog](https://redirect.github.com/laurigates/.github/compare/308861c8c7ab920bd60c05d7f562960c3a6dd02d..6b009f6e3a319852d3efcb4794bdaaa3c5a6772c))\n| action | digest | `308861c` → `6b009f6` | |\n\n---\n\n> [!WARNING]\n> Some dependencies could not be looked up. Check the [Dependency\nDashboard](../issues/379) for more information.\n\n---\n\n### Release Notes\n\n<details>\n<summary>anchore/sbom-action (anchore/sbom-action)</summary>\n\n###\n[`v0.24.3`](https://redirect.github.com/anchore/sbom-action/releases/tag/v0.24.3)\n\n[Compare\nSource](https://redirect.github.com/anchore/sbom-action/compare/v0.24.2...v0.24.3)\n\n##### Added Features\n\n- bump type-fest from 5.9.0 to 5.10.0 \\[PR\n[#&#8203;742](https://redirect.github.com/anchore/sbom-action/pull/742)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump [@&#8203;types/node](https://redirect.github.com/types/node) from\n26.5.1 to 26.6.1 \\[PR\n[#&#8203;741](https://redirect.github.com/anchore/sbom-action/pull/741)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump [@&#8203;types/node](https://redirect.github.com/types/node) from\n26.4.1 to 26.5.1 \\[PR\n[#&#8203;737](https://redirect.github.com/anchore/sbom-action/pull/737)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump typescript-eslint from 8.69.0 to 8.70.0 \\[PR\n[#&#8203;736](https://redirect.github.com/anchore/sbom-action/pull/736)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump type-fest from 5.8.0 to 5.9.0 \\[PR\n[#&#8203;732](https://redirect.github.com/anchore/sbom-action/pull/732)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump eslint from 10.9.1 to 10.10.0 \\[PR\n[#&#8203;733](https://redirect.github.com/anchore/sbom-action/pull/733)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump typescript-eslint from 8.68.0 to 8.69.0 \\[PR\n[#&#8203;730](https://redirect.github.com/anchore/sbom-action/pull/730)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump [@&#8203;types/node](https://redirect.github.com/types/node) from\n26.2.0 to 26.4.0 \\[PR\n[#&#8203;727](https://redirect.github.com/anchore/sbom-action/pull/727)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump typescript-eslint from 8.67.0 to 8.68.0 \\[PR\n[#&#8203;726](https://redirect.github.com/anchore/sbom-action/pull/726)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n\n##### Bug Fixes\n\n- bump github.com/anchore/go-make from 0.8.0 to 0.8.1 in /.make \\[PR\n[#&#8203;738](https://redirect.github.com/anchore/sbom-action/pull/738)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump anchore/go-make/.github/actions/setup from 0.8.0 to 0.8.1 in\n/.github/actions/bootstrap \\[PR\n[#&#8203;740](https://redirect.github.com/anchore/sbom-action/pull/740)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump zizmorcore/zizmor-action from 0.6.3 to 0.6.4 \\[PR\n[#&#8203;739](https://redirect.github.com/anchore/sbom-action/pull/739)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump zizmorcore/zizmor-action from 0.6.2 to 0.6.3 \\[PR\n[#&#8203;734](https://redirect.github.com/anchore/sbom-action/pull/734)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump [@&#8203;types/node](https://redirect.github.com/types/node) from\n26.4.0 to 26.4.1 \\[PR\n[#&#8203;731](https://redirect.github.com/anchore/sbom-action/pull/731)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump tsx from 4.23.12 to 4.23.13 \\[PR\n[#&#8203;729](https://redirect.github.com/anchore/sbom-action/pull/729)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump eslint from 10.9.0 to 10.9.1 \\[PR\n[#&#8203;728](https://redirect.github.com/anchore/sbom-action/pull/728)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n- bump [@&#8203;humanfs/node](https://redirect.github.com/humanfs/node)\nfrom 0.16.7 to 0.16.8 \\[PR\n[#&#8203;725](https://redirect.github.com/anchore/sbom-action/pull/725)\n[@&#8203;dependabot](https://redirect.github.com/dependabot)]\n\n**[(Full\nChangelog)](https://redirect.github.com/anchore/sbom-action/compare/v0.24.2...v0.24.3)**\n\n</details>\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.240`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.240)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.239...v1.0.240)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.239...v1.0.240>\n\n###\n[`v1.0.239`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.239)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.238...v1.0.239)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.238...v1.0.239>\n\n###\n[`v1.0.238`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.238)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.237...v1.0.238)\n\n##### What's Changed\n\n- ci: security hardening for GitHub Actions workflows that call Claude\nby [@&#8203;qing-ant](https://redirect.github.com/qing-ant) in\n[#&#8203;1867](https://redirect.github.com/anthropics/claude-code-action/pull/1867)\n\n##### New Contributors\n\n- [@&#8203;qing-ant](https://redirect.github.com/qing-ant) made their\nfirst contribution in\n[#&#8203;1867](https://redirect.github.com/anthropics/claude-code-action/pull/1867)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.237...v1.0.238>\n\n</details>\n\n<details>\n<summary>codelytv/pr-size-labeler (codelytv/pr-size-labeler)</summary>\n\n###\n[`v1.12.0`](https://redirect.github.com/CodelyTV/pr-size-labeler/releases/tag/v1.12.0)\n\n[Compare\nSource](https://redirect.github.com/codelytv/pr-size-labeler/compare/v1.11.1...v1.12.0)\n\n#### What's Changed\n\n- perf: stop fetching PR files at XL threshold by\n[@&#8203;caugner](https://redirect.github.com/caugner) in\n[CodelyTV#111](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/111)\n- fix: label pull requests from forks with a writable token by\n[@&#8203;JavierCane](https://redirect.github.com/JavierCane) in\n[CodelyTV#112](https://redirect.github.com/CodelyTV/pr-size-labeler/pull/112)\n\n**Full Changelog**:\n<https://github.com/CodelyTV/pr-size-labeler/compare/v1.11.1...v1.12.0>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-05T21:29:32Z",
          "tree_id": "6edf37c91fd1060b01bea501a0ff0273d42f09a3",
          "url": "https://github.com/laurigates/dotfiles/commit/c6e04ab6de653db651cc7680d4fe6c38453f792b"
        },
        "date": 1791235844025,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.009811647533333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00123403902,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.00116886582,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009741851800000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ac8c2981ce8f7d9601d854a65887a288272df570",
          "message": "chore(mise): capture pin bumps from the live global config (#469)\n\nPorts pins that were bumped in place in `~/.config/mise/config.toml`\nback into `private_dot_config/mise/config.toml.tmpl`, so the next\n`chezmoi apply` keeps them instead of downgrading them.\n\n| Tool | Old | New |\n|---|---|---|\n| go | 1.23 | 1.27 |\n| opentofu | 1.11.2 | 1.13.0 |\n| @gradient-tools/surface | 0.8.0 | 0.9.0 |\n| @dotenvx/dotenvx | 2.21.0 | 2.32.3 |\n| @google/gemini-cli | 0.55.1 | 0.62.0 |\n| @mermaid-js/mermaid-cli | 11.16.0 | 12.0.0 |\n| @playwright/test | 1.62.1 | 1.63.0 |\n| ocx | 2.0.14 | 2.0.15 |\n| opencode-ai | 1.17.16 | 1.18.34 |\n| vitest | 4.1.10 | 5.0.3 |\n| chezmoi (repo `.mise.toml`, read by the template) | 2.72.2 | 2.73.0 |\n\nThe in-place bump wrote ocx's `allow_low_downloads` as the string\n`\"true\"`. The template keeps the boolean.\n\nVerified: `chezmoi --source <worktree> diff ~/.config/mise/config.toml`\nnow shows only the chezmoi pin, comment alignment, and the ocx boolean.\n`tests/test-ci-pins.sh` passes.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01HHJxZ7gHUWusPaUpZ81xXn\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-06T08:29:57+03:00",
          "tree_id": "9d662587f786f3f6b54950788603bbd2dfb3359b",
          "url": "https://github.com/laurigates/dotfiles/commit/ac8c2981ce8f7d9601d854a65887a288272df570"
        },
        "date": 1791264654768,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.00805416902,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013448087400000004,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010613497400000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.00954113302,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ec3ed89c5fc6f19eda430491a42b6f98869d1687",
          "message": "docs(claude): route code-triggered follow-ups to a tripwire test (#470)\n\nAdds an exception to the Git Workflow rule in\n`exact_dot_claude/CLAUDE.md`. A post-merge follow-up that waits on a\ncondition visible in the source (a list outgrowing a limit, an enum\ngaining a member, a version bump) goes in the same PR as a tripwire\ntest, not as a GitHub issue.\n\nWithout it, the global rule keeps sending those follow-ups to issues and\noverrides the skill routing added in laurigates/claude-plugins#2911\n(`testing-plugin:test-tripwire`, plus the `session-wrap`, `git-issue`\nand `git-triage` rows).\n\nThe pre-commit suite passes, including the global context budget check.\nThe change adds one line.\n\nAfter merge, `chezmoi apply ~/.claude/CLAUDE.md` installs it.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01CpsxEu51MKyvB5otaHs1mr\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-06T12:55:27+03:00",
          "tree_id": "4c0e63204ac7feab2e1406355fb794678fccbeda",
          "url": "https://github.com/laurigates/dotfiles/commit/ec3ed89c5fc6f19eda430491a42b6f98869d1687"
        },
        "date": 1791280571821,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.007331854233333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.00118312152,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.00093359392,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009208145380000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8aad5eb7913b51a8b63b21bdee15a62eeabb70b4",
          "message": "docs(claude): reduce promoted-rule stubs to their triggers (#471)\n\nReduces 21 `exact_dot_claude/rules/*.md` \"Promoted to a skill\" stubs to\nthe skill name and when to invoke it.\n\n## Why\n\nEach stub carried a hand-written list of what its skill contains (\"it\ncarries the …\", \"it diagnoses the three …\"), and nothing kept those\nlists in step with the skills. The `pr-merge-hazards.md` list had\nalready drifted. It never mentioned the skill's §4 or §5, and it missed\n§6 (serial merge chains, laurigates/claude-plugins#2957) the day that\nsection was added. Two other stubs stated counts (\"four categories\",\n\"three silent layers\") that would drift the same way. The skills' own\nheadings are now the only list of their contents.\n\n## Kept on purpose\n\n- **`pr-merge-hazards.md`:** the two inline gates (merged-ness authority\norder, merge over red). You read them while making the merge decision,\nand the skill notes the two copies must be edited together.\n- **`taskwarrior-tracking.md`:** the `project:` prefix-match fact. You\nneed it at the moment of filing, so it stays inline as its own sentence;\nonly the inventory around it went.\n- **`multi-model-delegation.md`:** \"it sets `user-invocable: false`\",\nwhich explains how the skill loads.\n- **`zsh-gotchas.md`:** the symptom table, which is how you know to\nreach for the skill. Only its lead-in lost the \"all four mechanisms\"\ncount.\n- **`tool-use-patterns.md`:** maps moments to skills, which is trigger\nrouting.\n- **`tui-markdown-rendering.md`:** \"it carries two behaviors\" is\nordinary prose, not a skill inventory. Unchanged.\n\n## Checks\n\n| Test | Result |\n|---|---|\n| `bash tests/test-claude-context-budget.sh` | `PASS=4 FAIL=0\nSTATUS=PASS` |\n| `bash tests/test-claude-plugin-references.sh` | all plugin-reference\nchecks passed |\n| `bash tests/test-claude-runtime-ignored.sh` | PASS |\n\n- No `it carries` / `carries the` skill inventory remains under\n`exact_dot_claude/rules/`.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01EdVb2NcqENVQXagb1qBNjE\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-08T13:05:06+03:00",
          "tree_id": "96897c9cbc4c49b691261eab929e2c917f3f8d66",
          "url": "https://github.com/laurigates/dotfiles/commit/8aad5eb7913b51a8b63b21bdee15a62eeabb70b4"
        },
        "date": 1791453972018,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "da882153c4812171bbe32d31bcc2126dc286422d",
          "message": "feat(zsh): add completion for ImageMagick's magick command (#472)\n\nAdds `dot_zfunc/_magick`, a zsh completer for ImageMagick 7's `magick`.\n\nImageMagick has no completion generator, so this can't be a line in\n`.chezmoidata/completions.toml`. zsh's bundled `_imagemagick` predates\nIM7: it registers `convert`, `identify` and the other standalone tools,\nbut not `magick`. The registry now has a comment pointing to the\nhand-written file, as it does for `just`.\n\nThe completer reads the installed binary:\n\n- **Option names, descriptions and argument names:** parsed from `magick\n-help`, or from `magick <tool> -help` after a tool word (`identify`,\n`mogrify`, …). The result is cached for the rest of the shell session.\n- **Argument values:** come from `magick -list <type>` at TAB time. That\ncovers colorspace, filter, gravity, compose, colour names, `-limit`\nresources, `-ordered-dither` threshold maps, and so on.\n- **Not covered:** `+option` forms, since `-help` doesn't list them.\n\nChanging `completions.toml` (a comment only) changes the hash\n`run_onchange_02-generate-completions` watches, so the next full apply\nregenerates all completions once.\n\n## Testing\n\nA zpty harness (kept out of the commit) drove an interactive `zsh -f`\nwith this file on `fpath` and pressed TAB on 12 cases, with `echo $HOM`\nas a control.\n\n- **Results:** the control and all 11 `magick` cases complete correctly.\nThat includes `-colorspace sR` → `sRGB`, `-fill AliceB` → `AliceBlue`,\n`-limit me` → `memory`, `-ordered-dither o2` → `o2x2`, `magick identify\n-verb` → `-verbose`, and `magick mogrify -filter Lanc` → `Lanczos`.\n- **Lint:** `mise run lint` passes except `lint:lua`, which fails\nbecause the local luacheck 1.2.0 crashes on Lua 5.5. That's unrelated to\nthis change. gitleaks finds no leaks.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01E9JvWFK9DB8B1G3ubHrqrq\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-09T07:54:41+03:00",
          "tree_id": "a1c4a404477ab371534f35b830bbcc5dc84f26c7",
          "url": "https://github.com/laurigates/dotfiles/commit/da882153c4812171bbe32d31bcc2126dc286422d"
        },
        "date": 1791521746768,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "32424172c925267c00b28bfe220fdc4f48379497",
          "message": "fix(zsh): pull the base branch after ghsq/ghrb merges a PR into it (#473)\n\n## What\n\n`ghsq`/`ghrb` now `git pull --ff-only` when you run them from the base\nbranch of a PR they just merged, e.g. merging from the main checkout on\n`main` while the PR's branch lives in a worktree.\n\n## Why\n\nThe post-merge step `_gh_home_if_merged` only acted when the *current*\nbranch had a merged PR. On `main`, `gh pr view` reports `no pull\nrequests found for branch \"main\"`, so the helper returned before pulling\nand `main` stayed behind origin (observed after merging #472).\n\n## How\n\n`_gh_home_if_merged` falls back to a new `_gh_pull_if_base_of_merged`\nwhen the current branch has no merged PR. It checks each PR number the\nrun acted on (`gh pr view <n> --json state,baseRefName`) and pulls if\none is `MERGED` into the current branch, printing the same what/why\nlines as the existing go-home path. Selected-but-skipped PRs are still\nopen, so they never trigger a pull. The help text for `ghsq` and the\ncomment above it describe the new case.\n\n## Verification\n\n- Scratch test (not committed): the two helpers extracted from the\nsource with `sed`, `gh` stubbed, run in a temp repo whose `main` is one\ncommit behind origin. Acted PR not merged: stays behind=1. PR merged\ninto `main`: fast-forwards to behind=0 with the what/why output.\n- `zsh -n` on the rendered template: exit 0.\n- `mise run lint`: shell, actions and docs tasks pass; `lint:lua` fails\non a local luacheck 1.2.0 / Lua 5.5 crash unrelated to this change.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01TGefgXKy2wVF1V5jdSxBGk\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-09T10:30:14+03:00",
          "tree_id": "0dec20795fab09001ad73cfdb843d06c2498f904",
          "url": "https://github.com/laurigates/dotfiles/commit/32424172c925267c00b28bfe220fdc4f48379497"
        },
        "date": 1791531073108,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9c12ee731cbe9b4523eb17723a45e9e9086be7fc",
          "message": "feat(just): add worktree-audit recipe for stray and merged worktrees (#475)\n\nAdds `worktree-audit` to `git.just`, next to `branch-audit`, so `just -g\nworktree-audit [root]` lists which linked worktrees can be removed. With\nno argument it audits the current repo; with a directory it audits every\nrepo up to three levels below it.\n\nIt is read-only, like `branch-audit`: it prints `git worktree remove` /\n`git worktree prune` commands and runs nothing.\n\n**Columns**\n- `LOC=stray`: the worktree is outside `<repo>/.claude/worktrees/`. This\nis the `git worktree add ../<name>` pattern that left 41 worktrees next\nto their repos under `~/repos`.\n- `VERDICT`, first match wins:\n  - `PRUNE`: the directory is gone.\n  - `IN-USE`: a running process has its cwd inside it (`lsof`).\n  - `DIRTY`: uncommitted or untracked files.\n- `MERGED`: one of `branch-audit`'s signals, or a commit-to-PR lookup\n(`repos/{nwo}/commits/{sha}/pulls`) that finds the PR for a detached\nworkflow or agent worktree.\n- `REVIEW`: none of the above. This includes a merged PR whose worktree\nhas local commits past the PR head.\n\n**Tested** on `just -g worktree-audit ~/repos`, exit 0: 184 MERGED, 7\nDIRTY, 2 IN-USE, 4 REVIEW, 6 PRUNE. Spot-checked against `gh` while\nbuilding it:\n- `claude-plugins-lean-reader` and `-sedview` show as MERGED; #3047 and\n#3072 merged in the last hour.\n- Three detached mcu-tinkering-lab worktrees that previously showed as\nREVIEW resolve to merged PRs #630, #672 and #620.\n\nThe recipe body passes `shellcheck`. Pre-commit passes, including the\njustfile parse check and the context-budget check.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01SRgcMKH9btxScDXZPxczY1\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-13T10:38:02+03:00",
          "tree_id": "46218f4d96abf04b446f43b5f802cc392077619d",
          "url": "https://github.com/laurigates/dotfiles/commit/9c12ee731cbe9b4523eb17723a45e9e9086be7fc"
        },
        "date": 1791877139352,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "028c1356fb75229b277b46de6992c9db496fded6",
          "message": "chore(deps): update GitHub Actions (#474)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n| [actions/setup-node](https://redirect.github.com/actions/setup-node) |\naction | minor | `v7.0.0` → `v7.1.0` |\n|\n[actions/upload-artifact](https://redirect.github.com/actions/upload-artifact)\n| action | patch | `v7.0.1` → `v7.0.2` |\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.240` → `v1.0.248` |\n| [laurigates/.github](https://redirect.github.com/laurigates/.github)\n([changelog](https://redirect.github.com/laurigates/.github/compare/6b009f6e3a319852d3efcb4794bdaaa3c5a6772c..aad403be1e3d72f68f6536f212ed3a0339263d22))\n| action | digest | `6b009f6` → `aad403b` |\n\n---\n\n> [!WARNING]\n> Some dependencies could not be looked up. Check the [Dependency\nDashboard](../issues/379) for more information.\n\n---\n\n### Release Notes\n\n<details>\n<summary>actions/setup-node (actions/setup-node)</summary>\n\n###\n[`v7.1.0`](https://redirect.github.com/actions/setup-node/releases/tag/v7.1.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-node/compare/v7...v7.1.0)\n\n##### What's Changed\n\n##### Enhancements:\n\n- Add support for mise.toml file by\n[@&#8203;gperdomor](https://redirect.github.com/gperdomor) in\n[#&#8203;1421](https://redirect.github.com/actions/setup-node/pull/1421)\n- Support absolute paths in node-version-file by\n[@&#8203;v-mahabaleshwars](https://redirect.github.com/v-mahabaleshwars)\nin\n[#&#8203;1633](https://redirect.github.com/actions/setup-node/pull/1633)\n\n##### Bug fixes:\n\n- Add Node version validation and manifest fetch retry by\n[@&#8203;v-jitenderpalsingh](https://redirect.github.com/v-jitenderpalsingh)\nin\n[#&#8203;1580](https://redirect.github.com/actions/setup-node/pull/1580)\n\n##### Documentation updates:\n\n- README.md: bump actions/checkout to latest version 7 by\n[@&#8203;deining](https://redirect.github.com/deining) in\n[#&#8203;1578](https://redirect.github.com/actions/setup-node/pull/1578)\n- docs: add V7 ESM migration and NODE\\_AUTH\\_TOKEN behavior change by\n[@&#8203;v-gowridurgad](https://redirect.github.com/v-gowridurgad) in\n[#&#8203;1593](https://redirect.github.com/actions/setup-node/pull/1593)\n- Fixed cache recommendation syntax by\n[@&#8203;SubJunk](https://redirect.github.com/SubJunk) in\n[#&#8203;1603](https://redirect.github.com/actions/setup-node/pull/1603)\n\n##### Dependency updates:\n\n- Update workflow pins and migrate Node matrices to modern versions by\n[@&#8203;v-HarithaVattikuti](https://redirect.github.com/v-HarithaVattikuti)\nin\n[#&#8203;1583](https://redirect.github.com/actions/setup-node/pull/1583)\n- Upgrade\n[@&#8203;actions/cache](https://redirect.github.com/actions/cache) to\n6.2.0 by [@&#8203;philip-gai](https://redirect.github.com/philip-gai) in\n[#&#8203;1584](https://redirect.github.com/actions/setup-node/pull/1584)\n- Pin [@&#8203;types/node](https://redirect.github.com/types/node) to\nv24 by\n[@&#8203;v-priyagupta108](https://redirect.github.com/v-priyagupta108)\nin\n[#&#8203;1585](https://redirect.github.com/actions/setup-node/pull/1585)\n- Override brace-expansion to 5.0.8 by\n[@&#8203;v-priyagupta108](https://redirect.github.com/v-priyagupta108)\nwith [@&#8203;Copilot](https://redirect.github.com/Copilot) in\n[#&#8203;1599](https://redirect.github.com/actions/setup-node/pull/1599)\n- Upgrade actions/checkout from 7.0.0 to 7.0.1 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1598](https://redirect.github.com/actions/setup-node/pull/1598)\n- Upgrade prettier from 3.8.4 to 3.9.6 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1590](https://redirect.github.com/actions/setup-node/pull/1590)\n- Upgrade [@&#8203;vercel/ncc](https://redirect.github.com/vercel/ncc)\nfrom 0.44.0 to 0.45.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1610](https://redirect.github.com/actions/setup-node/pull/1610)\n- Upgrade pnpm/action-setup from 6.0.9 to 6.0.10 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1602](https://redirect.github.com/actions/setup-node/pull/1602)\n- Upgrade baseline-browser-mapping from 2.10.38 to 2.11.22 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1629](https://redirect.github.com/actions/setup-node/pull/1629)\n- Upgrade\n[@&#8203;types/semver](https://redirect.github.com/types/semver) from\n7.7.1 to 7.8.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1616](https://redirect.github.com/actions/setup-node/pull/1616)\n- Upgrade\n[@&#8203;typescript-eslint/parser](https://redirect.github.com/typescript-eslint/parser)\nfrom 8.62.0 to 8.70.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1615](https://redirect.github.com/actions/setup-node/pull/1615)\n- Upgrade pnpm/action-setup from 6.0.10 to 6.1.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1631](https://redirect.github.com/actions/setup-node/pull/1631)\n- Upgrade jest-each from 30.4.1 to 30.5.2 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1636](https://redirect.github.com/actions/setup-node/pull/1636)\n- Upgrade eslint-plugin-n from 18.1.0 to 18.3.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1638](https://redirect.github.com/actions/setup-node/pull/1638)\n- Update dependencies and add license files by\n[@&#8203;v-HarithaVattikuti](https://redirect.github.com/v-HarithaVattikuti)\nin\n[#&#8203;1642](https://redirect.github.com/actions/setup-node/pull/1642)\n- Upgrade eslint from 10.5.0 to 10.11.0 and package.json from 7.0.0 to\n7.1.0 by [@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1635](https://redirect.github.com/actions/setup-node/pull/1635)\n\n##### New Contributors\n\n-\n[@&#8203;v-jitenderpalsingh](https://redirect.github.com/v-jitenderpalsingh)\nmade their first contribution in\n[#&#8203;1580](https://redirect.github.com/actions/setup-node/pull/1580)\n- [@&#8203;philip-gai](https://redirect.github.com/philip-gai) made\ntheir first contribution in\n[#&#8203;1584](https://redirect.github.com/actions/setup-node/pull/1584)\n- [@&#8203;gperdomor](https://redirect.github.com/gperdomor) made their\nfirst contribution in\n[#&#8203;1421](https://redirect.github.com/actions/setup-node/pull/1421)\n- [@&#8203;SubJunk](https://redirect.github.com/SubJunk) made their\nfirst contribution in\n[#&#8203;1603](https://redirect.github.com/actions/setup-node/pull/1603)\n\n**Full Changelog**:\n<https://github.com/actions/setup-node/compare/v7.0.0...v7.1.0>\n\n</details>\n\n<details>\n<summary>actions/upload-artifact (actions/upload-artifact)</summary>\n\n###\n[`v7.0.2`](https://redirect.github.com/actions/upload-artifact/releases/tag/v7.0.2)\n\n[Compare\nSource](https://redirect.github.com/actions/upload-artifact/compare/v7.0.1...v7.0.2)\n\n##### What's Changed\n\n- Improves artifact download retries when the service returns HTTP 429\n(rate limiting), including honoring valid Retry-After headers.\n- Updates\n[@&#8203;actions/artifact](https://redirect.github.com/actions/artifact)\nto v6.3.1.\n\n##### New Contributors\n\n- [@&#8203;tunc-d](https://redirect.github.com/tunc-d) made their first\ncontribution in\n[#&#8203;821](https://redirect.github.com/actions/upload-artifact/pull/821)\n\n**Full Changelog**:\n<https://github.com/actions/upload-artifact/compare/v7.0.1...v7.0.2>\n\n</details>\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.248`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.248)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.247...v1.0.248)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.247...v1.0.248>\n\n###\n[`v1.0.247`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.247)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.246...v1.0.247)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.246...v1.0.247>\n\n###\n[`v1.0.246`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.246)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.245...v1.0.246)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.245...v1.0.246>\n\n###\n[`v1.0.245`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.245)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.244...v1.0.245)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.244...v1.0.245>\n\n###\n[`v1.0.244`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.244)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.243...v1.0.244)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.243...v1.0.244>\n\n###\n[`v1.0.243`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.243)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.242...v1.0.243)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.242...v1.0.243>\n\n###\n[`v1.0.242`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.242)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.241...v1.0.242)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.241...v1.0.242>\n\n###\n[`v1.0.241`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.241)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.240...v1.0.241)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.240...v1.0.241>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-13T09:25:38Z",
          "tree_id": "84201cc2a90a8bff4735e734459092fbff949f13",
          "url": "https://github.com/laurigates/dotfiles/commit/028c1356fb75229b277b46de6992c9db496fded6"
        },
        "date": 1791883598067,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ac14a33a9b3aefc2bf8711ea36e83fc285de93b9",
          "message": "fix(just): worktree-audit read gh's error body as a merged PR number (#476)\n\nFollow-up to #475. `worktree-audit` reported two worktrees as MERGED\nthat aren't: `claude-plugins-model-map` (open PR #3064, 1 commit not\npushed) and `pal-mcp-server/.claude/worktrees/dogfood`. When the\ncommit-to-PR lookup fails with HTTP 422 (the commit was never pushed),\n`gh api` exits 1 but still prints the JSON error body to stdout. The\nrecipe's `|| true` kept that body, and the non-empty check took it as a\nPR number.\n\nThe fix clears the variable when the call fails and accepts only a bare\nPR number.\n\n**Verified:** both worktrees now show as REVIEW. A control call on the\nmodel-map HEAD reproduces the 422 body on stdout with exit 1. The recipe\nbody passes shellcheck.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01SRgcMKH9btxScDXZPxczY1\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-13T16:26:51+03:00",
          "tree_id": "9805919320586ab423c8a75cb790e1f1fb0656ff",
          "url": "https://github.com/laurigates/dotfiles/commit/ac14a33a9b3aefc2bf8711ea36e83fc285de93b9"
        },
        "date": 1791898066562,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f4a9976fdf4dcdac6955e124718ad85b64e1d2dd",
          "message": "docs(claude): list the disk-reclaim recipes among the just -g examples (#478)\n\n## What\n\nAdds `reclaim-dry`/`reclaim` and `ollama-idle`/`ollama-prune` to the\nexample list in the global `CLAUDE.md` paragraph that points agents at\n`just -g` recipes.\n\n## Why\n\nIn a disk-full session the agent followed the public `macos-disk-usage`\nskill and hand-rolled cache, worktree and model cleanup; the existing\nrecipes were never consulted because the example list named no disk\nrecipes. The skill lives in the public claude-plugins marketplace and\ncannot reference these personal recipes, so the pointer belongs here.\nCompanion to #477, which fixes the uv and bun purges inside\n`reclaim.sh`.\n\nOne line in an always-loaded file; the global context budget pre-commit\ncheck passes.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01QrFmip3RSwzwi61bhj5Pdz\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-13T16:27:12+03:00",
          "tree_id": "d3ffada25330259ef13501939facc0b08f753c31",
          "url": "https://github.com/laurigates/dotfiles/commit/f4a9976fdf4dcdac6955e124718ad85b64e1d2dd"
        },
        "date": 1791898129381,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "eb4d38f5087987c1d79ed116d9ac00ec21741157",
          "message": "feat(zsh): update and re-test PRs mid-batch in ghsq/ghrb/ghrp (#480)\n\n## What\n\nThe shared batch-merge engine behind `ghsq`, `ghrb` and `ghrp` does two\nnew things:\n\n- **Update and re-test.** If the batch has already merged into a PR's\nbase this run, the engine runs `gh pr update-branch` on the PR\n(`--rebase` for `ghrb`) and waits for CI on the new head with `gh pr\nchecks --watch --fail-fast`. It then merges with `--match-head-commit`\nset to the head that passed. If CI fails, the PR is left open.\n- **Hand conflicts to Claude.** CONFLICTING PRs are collected and left\nopen. After the batch ends, the engine asks about each one in turn and,\non `y`, starts `claude --worktree` with a prompt to resolve it, run lint\nand tests, and push without merging. The handoff only runs once every\nmerge is done, so Claude resolves against the final base. PRs from a\nrepo other than the current checkout get a note instead of a handoff.\n\n## Why\n\nBefore a batch, each PR's green CI ran against the base as it was then.\nOnce an earlier PR in the batch merges, a later PR can still merge\ncleanly and break the base. Updating the branch and re-running CI\ncatches that. Each PR updated this way costs one CI wait.\n\n`gh pr update-branch` can't resolve a real conflict: gh refuses when\nGitHub reports CONFLICTING (`update_branch.go`). Those PRs need someone\nto resolve them, so they go to Claude instead of being skipped.\n\n## Notes\n\n- Only PRs whose base took a merge **in this run** are updated. A PR\nthat was already behind its base before the run merges as before.\n- `gh pr checks --watch` exits at once if no check is registered yet\n(`checks.go`: \"no checks reported\"). The engine therefore waits up to\n60s for the first check to appear. If none does, it merges without\nwaiting.\n- Tested against a stubbed `gh` in a pty: squash and rebase paths, the\nCI-failure path, and the conflict handoff with both `y` and `n`. It has\nnot yet been run against real PRs.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_014VQuCxyigibinKgmfkBfv2\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-17T08:19:52+03:00",
          "tree_id": "48ae91ba71ee99697116cb109b856bb1638dafaf",
          "url": "https://github.com/laurigates/dotfiles/commit/eb4d38f5087987c1d79ed116d9ac00ec21741157"
        },
        "date": 1792214448456,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7dee23bbbaab8743a92d935510b965f8861c0f93",
          "message": "docs(claude): record a Sonnet implement-and-verify run in model-selection evidence (#479)\n\nAdds one evidence entry to\n`exact_dot_claude/rules/agent-and-tool-selection.md` (Model Selection →\nEvidence).\n\nThe existing Sonnet evidence ends on a task that held on every claim. In\nlaurigates/claude-plugins#3088–#3090, three Sonnet 5.5 implementers at\n`high` effort were each followed by a fresh Sonnet verifier. A verifier\ncaught a new helper that reported an unrunnable gate (exit 127) as a\ncaught mutation. One implementer follow-up put a hook's timeout headroom\nat about 1 s, when the worst case overran the 5 s budget by about 3 s;\nthe main loop found it while checking before filing\n(laurigates/claude-plugins#3093). The run had no Opus arm and was not\ngraded.\n\nThe always-loaded total is 50,986 bytes against a 78,400-byte budget\n(`tests/test-claude-context-budget.sh`).\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01CmJH662ikgdowBiW8126A4\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-17T16:45:55+03:00",
          "tree_id": "2034603bb7cddf89ca192d766394f1d6125495f0",
          "url": "https://github.com/laurigates/dotfiles/commit/7dee23bbbaab8743a92d935510b965f8861c0f93"
        },
        "date": 1792244805200,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e4e80f9e4dfe92e609dd93e57141d3a279edb721",
          "message": "chore(deps): update chezmoi to v2.73.1 (#482)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n| [chezmoi](https://redirect.github.com/twpayne/chezmoi) | tools | patch\n| `2.73.0` → `2.73.1` |\n\n---\n\n> [!WARNING]\n> Some dependencies could not be looked up. Check the [Dependency\nDashboard](../issues/379) for more information.\n\n---\n\n### Release Notes\n\n<details>\n<summary>twpayne/chezmoi (chezmoi)</summary>\n\n###\n[`v2.73.1`](https://redirect.github.com/twpayne/chezmoi/releases/tag/v2.73.1)\n\n[Compare\nSource](https://redirect.github.com/twpayne/chezmoi/compare/v2.73.0...v2.73.1)\n\n#### Changelog\n\n##### Fixes\n\n-\n[`41a618c`](https://redirect.github.com/twpayne/chezmoi/commit/41a618c046fc5f7bb47cfebcd485d022c9ed5eb8)\nfix: Don't double backslashes in shellQuote\n-\n[`c6778d6`](https://redirect.github.com/twpayne/chezmoi/commit/c6778d6771766daba702848b5a0f9b31bbbafa82)\nfix: Pass /dev/null to diff command for missing files in apply\n--interactive\n-\n[`6933f78`](https://redirect.github.com/twpayne/chezmoi/commit/6933f7858b0855f997d8b0c9d5c5218d44ea7911)\nfix: Fix panic in add when adding file in external\\_ explicit dir\n-\n[`2abb5f7`](https://redirect.github.com/twpayne/chezmoi/commit/2abb5f7d684166ec7110ca944aa2f0acb32b860e)\nfix: Fix panic in re-add with exact\\_ dirs with implicit parents\n-\n[`3cd47c5`](https://redirect.github.com/twpayne/chezmoi/commit/3cd47c524444ffa16038f18a7190b781f29ca5e6)\nfix: Fix panic in re-add with externals with implicit parents\n-\n[`56ef8a3`](https://redirect.github.com/twpayne/chezmoi/commit/56ef8a372e53e5cf5832ed8e867798fd3b7758b9)\nfix: Report correct line number for secrets found by add\n\n##### Documentation\n\n-\n[`7cd56b9`](https://redirect.github.com/twpayne/chezmoi/commit/7cd56b9caf96cd1606e860532a692ea0dbf10924)\ndocs: State that re-add command does not cover externals\n-\n[`544cb5b`](https://redirect.github.com/twpayne/chezmoi/commit/544cb5b4ef63080980c411191214e21161e2265d)\ndocs: Add link to article\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-17T16:46:23+03:00",
          "tree_id": "1b4d8bfe0abd611a18cbeedcf47eaf4fd0a18d7b",
          "url": "https://github.com/laurigates/dotfiles/commit/e4e80f9e4dfe92e609dd93e57141d3a279edb721"
        },
        "date": 1792244855684,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "noreply@anthropic.com",
            "name": "Claude",
            "username": "claude"
          },
          "committer": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "distinct": true,
          "id": "a2924a5a1e43d7cff4cfa2ae41b8ff7a64e4e0c4",
          "message": "test(mise): run the root-meta and organize-stars tests in `mise run test`\n\n#442 and #443 added test:chezmoi-root-meta and test:organize-stars but left\n[tasks.test].depends to the #439 change, whose wiring check in\ntests/test-mise-tasks.sh fails for a test:* task missing from it. Add both to\ndepends and to REPO_TASKS, and bring the test:ci-pins description and the\nci-pins hook comment up to the pins #440 added.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_0139fxxuAJxarrymWrUYf4QL",
          "timestamp": "2026-10-17T20:23:52+03:00",
          "tree_id": "7c5b7e59c2f28f2875c2bdacb7ca6f19645e7d9a",
          "url": "https://github.com/laurigates/dotfiles/commit/a2924a5a1e43d7cff4cfa2ae41b8ff7a64e4e0c4"
        },
        "date": 1792257885506,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12026963966666666,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015925016,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013253684000000003,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0113076956,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b85ea3802eaae26c3bbdaf9850447d492352fdac",
          "message": "chore(deps): update pre-commit hook JohnnyMorganz/StyLua to v2.6.0 (#484)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n|\n[JohnnyMorganz/StyLua](https://redirect.github.com/JohnnyMorganz/StyLua)\n| repository | minor | `v2.5.2` → `v2.6.0` |\n\nNote: The `pre-commit` manager in Renovate is not supported by the\n`pre-commit` maintainers or community. Please do not report any problems\nthere, instead [create a Discussion in the Renovate\nrepository](https://redirect.github.com/renovatebot/renovate/discussions/new)\nif you have any questions.\n\n---\n\n### Release Notes\n\n<details>\n<summary>JohnnyMorganz/StyLua (JohnnyMorganz/StyLua)</summary>\n\n###\n[`v2.6.0`](https://redirect.github.com/JohnnyMorganz/StyLua/releases/tag/v2.6.0)\n\n[Compare\nSource](https://redirect.github.com/JohnnyMorganz/StyLua/compare/v2.5.2-input.2...v2.6.0)\n\n#### \\[2.6.0] - 2026-10-10\n\n##### Added\n\n- Luau: Added support for `if local` / `if const` condition bindings in\nboth `if` statements and `if` expressions (e.g. `if local x = getValue()\nthen ... end`)\n- Added `Input` mode for `collapse_simple_statement`, preserving whether\nsimple statements are single-line or multi-line in the input while still\nformatting their contents\n([#&#8203;1112](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1112))\n\n##### Fixed\n\n- Fixed range formatting indenting statements one level too shallow when\nnested inside a function expression within a table constructor\n([#&#8203;1145](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1145))\n- Fixed `-- stylua: ignore start`/`end` ranges inside multiline tables\nreformatting the ignored fields\n([#&#8203;1134](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1134))\n- When using range formatting, semicolons outside of the provided range\nare no longer incorrectly formatted\n([#&#8203;1147](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1147))\n- Luau: Fixed sort requires not recognizing imports declared with\n`const`, e.g. `const Foo = require(path)`\n- Luau: Fixed the `read`/`write` access modifier merging into the\nelement type in array type shorthand, changing the meaning of the code\n(`{ read Foo }` was formatted as `{ readFoo }`)\n([#&#8203;1126](https://redirect.github.com/JohnnyMorganz/StyLua/issues/1126))\n- Fixed single-line comments in CRLF files gaining an extra carriage\nreturn (`\\r\\r\\n`) on every format when `line_endings = \"Windows\"`, and\nkeeping their original `\\r\\n` when formatting to Unix line endings\n([#&#8203;1167](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1167))\n\n***\n\n#### External Contributions\n\n- Mention conform.nvim as a Neovim formatter plugin that supports stylua\nby [@&#8203;alerque](https://redirect.github.com/alerque) in\n[#&#8203;1124](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1124)\n- Clarify the syntax for command-line formatting configuration by\n[@&#8203;kormide](https://redirect.github.com/kormide) in\n[#&#8203;1132](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1132)\n- Fix sort\\_requires not recognizing `const` imports in luau by\n[@&#8203;ddashdev](https://redirect.github.com/ddashdev) in\n[#&#8203;1123](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1123)\n- Fix Luau array access modifier formatting by\n[@&#8203;Companion](https://redirect.github.com/Companion) in\n[#&#8203;1148](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1148)\n- Keep out-of-range semicolons when formatting a range by\n[@&#8203;GhostCoder6969](https://redirect.github.com/GhostCoder6969) in\n[#&#8203;1158](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1158)\n- support if-local and if-const by\n[@&#8203;annieetang](https://redirect.github.com/annieetang) in\n[#&#8203;1160](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1160)\n- Add Input mode for collapse\\_simple\\_statement by\n[@&#8203;ddashdev](https://redirect.github.com/ddashdev) in\n[#&#8203;1112](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1112)\n\n#### New Contributors\n\n- [@&#8203;kormide](https://redirect.github.com/kormide) made their\nfirst contribution in\n[#&#8203;1132](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1132)\n- [@&#8203;ddashdev](https://redirect.github.com/ddashdev) made their\nfirst contribution in\n[#&#8203;1123](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1123)\n- [@&#8203;Companion](https://redirect.github.com/Companion) made their\nfirst contribution in\n[#&#8203;1148](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1148)\n- [@&#8203;GhostCoder6969](https://redirect.github.com/GhostCoder6969)\nmade their first contribution in\n[#&#8203;1158](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1158)\n- [@&#8203;annieetang](https://redirect.github.com/annieetang) made\ntheir first contribution in\n[#&#8203;1160](https://redirect.github.com/JohnnyMorganz/StyLua/pull/1160)\n\n**Full Changelog**:\n<https://github.com/JohnnyMorganz/StyLua/compare/v2.5.2...v2.6.0>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-18T17:21:17Z",
          "tree_id": "8465edd0c7038c37055e4bf92dbc53a91c9f44f7",
          "url": "https://github.com/laurigates/dotfiles/commit/b85ea3802eaae26c3bbdaf9850447d492352fdac"
        },
        "date": 1792344132112,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11300049066666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015482812,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012897768000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0129148814,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "252d497889864231e5184a86a65b67364a723cec",
          "message": "chore(deps): update GitHub Actions (#485)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n|---|---|---|---|---|\n| [Homebrew/actions](https://redirect.github.com/Homebrew/actions) | |\nminor | `2026.09.21.1` → `2026.10.12.1` | |\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.249` → `v1.0.250` | `v1.0.252` (+1) |\n\n---\n\n### Release Notes\n\n<details>\n<summary>Homebrew/actions (Homebrew/actions)</summary>\n\n###\n[`v2026.10.12.1`](https://redirect.github.com/Homebrew/actions/releases/tag/2026.10.12.1)\n\n[Compare\nSource](https://redirect.github.com/Homebrew/actions/compare/2026.09.28.1...2026.10.12.1)\n\n##### What's Changed\n\n- build(deps): bump the github-actions group across 1 directory with 2\nupdates by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;944](https://redirect.github.com/Homebrew/actions/pull/944)\n- build(deps-dev): bump\n[@&#8203;types/node](https://redirect.github.com/types/node) from\n24.13.5 to 24.13.6 in the npm group by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;943](https://redirect.github.com/Homebrew/actions/pull/943)\n- setup-ruby: drop `brew ruby` from input description by\n[@&#8203;p-linnane](https://redirect.github.com/p-linnane) in\n[#&#8203;945](https://redirect.github.com/Homebrew/actions/pull/945)\n- Synchronize shared configuration by\n[@&#8203;BrewTestBot](https://redirect.github.com/BrewTestBot) in\n[#&#8203;946](https://redirect.github.com/Homebrew/actions/pull/946)\n- build(deps): bump the npm group with 3 updates by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;947](https://redirect.github.com/Homebrew/actions/pull/947)\n- Suppress developer mode warnings by\n[@&#8203;p-linnane](https://redirect.github.com/p-linnane) in\n[#&#8203;948](https://redirect.github.com/Homebrew/actions/pull/948)\n\n**Full Changelog**:\n<https://github.com/Homebrew/actions/compare/2026.09.28.1...2026.10.12.1>\n\n###\n[`v2026.09.28.1`](https://redirect.github.com/Homebrew/actions/releases/tag/2026.09.28.1)\n\n[Compare\nSource](https://redirect.github.com/Homebrew/actions/compare/2026.09.21.1...2026.09.28.1)\n\n##### What's Changed\n\n- build(deps): bump the npm group with 3 updates by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;940](https://redirect.github.com/Homebrew/actions/pull/940)\n- build(deps): bump the github-actions group across 1 directory with 3\nupdates by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;941](https://redirect.github.com/Homebrew/actions/pull/941)\n\n**Full Changelog**:\n<https://github.com/Homebrew/actions/compare/2026.09.21.1...2026.09.28.1>\n\n</details>\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.250`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.250)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.249...v1.0.250)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.249...v1.0.250>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-18T17:22:04Z",
          "tree_id": "b856acf4a3348e7a704e23982538bb40a19fdc42",
          "url": "https://github.com/laurigates/dotfiles/commit/252d497889864231e5184a86a65b67364a723cec"
        },
        "date": 1792344193537,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11591618933333335,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015257726000000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012988898000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0109039432,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4312b06efa8215d45b2458089e7f1d16545cea9a",
          "message": "docs(claude): align Haiku guidance with Haiku 5.5 and claude-plugins tiers (#487)\n\n## What\n\nUpdates `exact_dot_claude/rules/agent-and-tool-selection.md` § Model\nSelection:\n\n- The Haiku bullet now lists the shapes claude-plugins sanctions: the\ncold-read reader, a lean read-only agent file (`omitClaudeMd: true`,\nRead/Grep/Glob only, explicit `effort:`), a mechanical workflow\n`agent()` stage with explicit effort whose output a stronger stage or\nscript checks (omission included), and `.github/workflows` use per\nworkflow after a replay. The rule that a Haiku reader's judgments are\nnever built on unchecked stays.\n- The \"When Haiku 5.5 ships\" bullet is replaced by a pointer to\nlaurigates/claude-plugins#3116 as the next re-run.\n- § Evidence gains the 2026-10-10 Haiku 5.5 audit result.\n\nThe Sonnet bullets and the cold-read exception section are unchanged.\n\n## Why\n\nHaiku 5.5 shipped on 2026-10-07 and is the `haiku` alias since Claude\nCode 2.1.293. The rule still waited for it and was narrower than\nlaurigates/claude-plugins#3117 (merged 2026-10-18), which states the\ntiers in `.claude/rules/agent-development.md` § Model Selection for\nAgents and enforces them in `scripts/check-agent-model.sh` and\n`scripts/check-workflow-js-model.sh`.\n\n## How the claims were checked\n\nEach claim in #486 was read against its source with `gh api` / `gh`:\n\n- `docs/audits/haiku-5.5-reevaluation-2026-10-10.md`: 16 Haiku 5.5\nclassifiers at `medium`; Opus confirmed 93 of 204 non-`keep` verdicts\n(46%), adjusted 38, rejected 73; all 49 control `keep` verdicts held.\nMatches.\n- One correction: #486 says the 16 classifiers were \"each checked by an\nOpus verifier\". The audit used 6 Opus 5.5 verifiers at `high`, one per\ngroup of batches. The Evidence entry follows the audit.\n- `agent-development.md` § Model Selection for Agents, the lean-reader\nshape in `check-agent-model.sh` (`lean_haiku_problems`), the haiku-stage\nrule in `check-workflow-js-model.sh`,\n`agents-plugin/agents/lean-reader.md`, and #3116 (open, Tier 2\nopus/sonnet/haiku matrix) all match the issue.\n\nFixes #486\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_018btNDJn8QVSHUwDLLkaaGK\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-19T10:27:19+03:00",
          "tree_id": "2e6749e35f7eb26f8fd8554b14ac423b8b9db7b6",
          "url": "https://github.com/laurigates/dotfiles/commit/4312b06efa8215d45b2458089e7f1d16545cea9a"
        },
        "date": 1792394888877,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.07988838433333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013270472,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010518883999999999,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009513590800000003,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "68ccc36f40531d3dd08f96b22b47bc13a4d9122c",
          "message": "chore(zsh): regenerate claude CLI completion (#491)\n\n## What\nRegenerated `dot_zfunc/_claude` from the installed claude CLI.\n\n## Why\nThe CLI replaced the `project` subcommand with `purge` and extended the\n`attach` help text, so the shipped completion offered a subcommand that\nno longer exists.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_018btNDJn8QVSHUwDLLkaaGK\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-19T10:27:47+03:00",
          "tree_id": "1b16658ac1936c67689c1a523cebfe05920fcac1",
          "url": "https://github.com/laurigates/dotfiles/commit/68ccc36f40531d3dd08f96b22b47bc13a4d9122c"
        },
        "date": 1792394938315,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.077699019,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0009488798000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0008544310000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0072320272,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7b597bbdf882ca88c1eb9cce31bf2edb0f8331f1",
          "message": "chore(claude): stop tracking ~/repos rules that repos-claude-config owns (#492)\n\n## What\nRemoves `private_repos/private_dot_claude/rules/` (four files) from the\nchezmoi source.\n\n## Why\n`ci-cd-multirepo.md`, `github-metadata-hygiene.md`, `justfile.md` and\n`tool-migration-cutover.md` were tracked byte-identically here and in\nlaurigates/repos-claude-config, which already owns the other 24 files in\n`~/repos/.claude/rules/`. With two owners, every edit had to land twice.\nSame split as #444/#490, where dotfiles kept `~/repos/CLAUDE.md`.\n\n## How\n`private_repos/` and `private_dot_claude/` are not `exact_` dirs, so\ndropping the source stops chezmoi from managing the files without\ndeleting the targets. `chezmoi status --source <worktree> ~/repos`\nreports nothing, and `chezmoi managed` now lists only `repos/CLAUDE.md`\nunder `~/repos`. No other file in this repo references the removed path\n(`git grep`). The rules are no longer published in this public repo.\n\nNo post-merge step: the targets stay on disk, owned by the\nrepos-claude-config checkout.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_018btNDJn8QVSHUwDLLkaaGK\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-19T12:40:39+03:00",
          "tree_id": "b115d4e22b32a89475736f92f166ac0b7eb968b8",
          "url": "https://github.com/laurigates/dotfiles/commit/7b597bbdf882ca88c1eb9cce31bf2edb0f8331f1"
        },
        "date": 1792402888384,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.07268001733333333,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012412752,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009977506,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0081966716,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "19516e83c7182c42b9757d7245004f90196543b4",
          "message": "chore(mise): capture pin bumps made on the target with mise upgrade --bump (#493)\n\n## What\nBumps eight exact pins in `private_dot_config/mise/config.toml.tmpl` to\nthe versions installed on one machine: opentofu 1.13.1, ketch 0.19.0,\ndotenvx 2.38.0, pi-coding-agent 1.3.0, gemini-cli 0.64.0,\n@playwright/test 1.64.1, opencode-ai 1.19.3, vitest 5.0.5.\n\n## Why\nThe bumps were made in `~/.config/mise/config.toml` with `mise upgrade\n--bump` and never reached the source. A forced `chezmoi apply` for #448\nreverted them. `mise where` confirms each of the eight versions is\ninstalled.\n\n## How\nLeft out on purpose:\n- chezmoi: rendered from `.mise.toml` (#418), so the target-side 2.73.2\nwould not hold.\n- `pi`, `ollama`, `opencode = \"latest\"`: these install second copies of\ntools the source already provides\n(`npm:@earendil-works/pi-coding-agent`, Homebrew `ollama`,\n`npm:opencode-ai`).\n\nThe rendered config parses as TOML (`tomllib`).\n\nRefs #448\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_018btNDJn8QVSHUwDLLkaaGK\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-19T12:52:21+03:00",
          "tree_id": "d488b62ff0d1dc9f75322aefa3ec03ac70b9b171",
          "url": "https://github.com/laurigates/dotfiles/commit/19516e83c7182c42b9757d7245004f90196543b4"
        },
        "date": 1792403597877,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.115671076,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015385226000000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013126944000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0110896278,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0e648e3a97a66cf04be719a062c18ceeb01c1bbb",
          "message": "fix(mise): track latest stable python for pipx tools (#494)\n\n`python = [\"3.11\", \"3.13\"]` made 3.11 the interpreter for every `pipx:`\ntool. mise runs `uv tool install --python\n~/.local/share/mise/installs/python/3.11/bin/python` (seen with\n`MISE_VERBOSE=1 mise install pipx:ansible@14.5.0`). ansible 14 requires\nPython >= 3.12, so `mise upgrade --global --bump` failed on\n`pipx:ansible@14.5.0`.\n\nThis replaces the list with `python = \"latest\"` (currently 3.15.0 per\n`mise latest python`). Nothing in the repo depends on 3.11.\n\nVerified: all 17 `pipx:` tools in the config install into throwaway\nPython 3.15.0 venvs. Ten resolve from wheels alone; ansible, pre-commit,\nesptool, ranger-fm, mlx-lm, jinjanator and yamllint need at least one\nsdist, which builds.\n\nAfter merge: `chezmoi apply ~/.config/mise/config.toml && mise install`.\nmise then rebuilds the pipx tools on 3.15.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01MTzgWGbUpTi14YdCkV6kas\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-19T15:31:27+03:00",
          "tree_id": "4a77891c80ac69cf81b5e48d2e76c6a39c70506c",
          "url": "https://github.com/laurigates/dotfiles/commit/0e648e3a97a66cf04be719a062c18ceeb01c1bbb"
        },
        "date": 1792413134628,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.084882332,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012282626000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010106212,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0082371048,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "666ddb8bd153284b21e25ef830e15a695d67e4c7",
          "message": "docs(mise): note how pipx tools pick their python and survive a prune (#495)\n\nAdds a short section to `docs/mise-quick-reference.md`. mise passes the\nfirst global `python` to `uv tool install --python` for every `pipx:`\ntool, and pruning an interpreter breaks the venvs built on it. Includes\nthe check-and-rebuild commands used before `mise prune python` in #494's\nfollow-up.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01MTzgWGbUpTi14YdCkV6kas\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-21T12:51:26+03:00",
          "tree_id": "ca27061466cf17e453b1f7f1fc93741d74164439",
          "url": "https://github.com/laurigates/dotfiles/commit/666ddb8bd153284b21e25ef830e15a695d67e4c7"
        },
        "date": 1792576346051,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12048102500000002,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015835122,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013402794000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0113766284,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "715d700935aca11d22cf1bbb62fb5b78791766d8",
          "message": "feat(claude): read AGENTS.md alongside CLAUDE.md (#496)\n\n## What\n\nSets Claude Code's **Project instructions** to `claude-md-and-agents-md`\nvia `pluginConfigs.\"cc-plugin-agents-md@builtin\"` in the\n`~/.claude/settings.json` overlay.\n\n## Why\n\nThe default mode (`claude-md-or-agents-md`) reads `AGENTS.md` only when\nno `CLAUDE.md` exists in the working directory or above it\n([docs](https://code.claude.com/docs/en/memory#choose-which-instruction-files-load)).\n`~/repos/CLAUDE.md` sits above every repo, so no `AGENTS.md` under\n`~/repos` loaded. 10 such files were being skipped, including skullcaps,\nComfyUI, ComfyUI_frontend and surface. Claude Code ignores this key in\nproject and local settings, so it has to be set user-wide.\n\nSide effect: 6 repos with both files that are not linked (FVH\ninfrastructure, pal-mcp-server, ollama, local-ai-testing, …) now load\n`AGENTS.md` after `CLAUDE.md`. Repos whose `CLAUDE.md` imports or\nsymlinks `AGENTS.md` are not double-loaded.\n\n## Verification\n\n- `chezmoi apply ~/.claude/settings.json`: the diff adds only\n`pluginConfigs`.\n- A fresh `claude -p` in `skullcaps-workbench` reported both the repo\nand workspace `AGENTS.md` as loaded, quoting the first lines correctly.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01TeZMmjPozaeAwz99UpohiH\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-21T12:53:33+03:00",
          "tree_id": "9960884c27b38d22baf913b90e71afbbcdfe4b3f",
          "url": "https://github.com/laurigates/dotfiles/commit/715d700935aca11d22cf1bbb62fb5b78791766d8"
        },
        "date": 1792576465501,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12308686366666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015972512000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013484112000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0112019324,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "599c0075384366a4cc4e755ba044eecb3d656037",
          "message": "docs(claude): correct enabledPlugins resolution to per-plugin (#497)\n\n## What\n\n`claude-plugins-freshness.md` said a project's `enabledPlugins` map\nreplaces the global one wholesale, so any globally enabled plugin the\nproject map omits would be disabled. The [`enabledPlugins` settings\nreference](https://code.claude.com/docs/en/settings-reference#enabledplugins)\nsays each `plugin@marketplace` key resolves on its own, highest scope\nfirst, and falls back to the manifest `defaultEnabled` when no scope\nsets it. Its example is a project `true` overriding a user `false`, with\n`.claude/settings.local.json` as the per-machine opt-out.\n\n## Changes\n\n- The rule section now states per-plugin resolution, plus a note\nrecording the earlier claim so an audit doesn't reintroduce it.\n- The consequence for exhaustive pins is kept, with the reason it\nactually holds: web and remote sessions have no user scope, so only the\nproject map applies there.\n- Two comments in `private_dot_config/just/plugins.just`\n(`plugins-reconcile-keys`, `plugins-audit`) repeated the claim and are\nreworded. Recipe code is unchanged.\n\n## How it surfaced\n\nWhile enabling 13 plugins in ForumViriumHelsinki/fvh-data-pipe#78, the\nrule implied that commit would switch off 31 other globally enabled\nplugins in that repo. The settings reference contradicts it.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01WDfr3HpmhC7t7hK32XNH5M\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-21T12:55:30+03:00",
          "tree_id": "79fce8b79f17df41c91df634d2927b6900cc6ada",
          "url": "https://github.com/laurigates/dotfiles/commit/599c0075384366a4cc4e755ba044eecb3d656037"
        },
        "date": 1792576588625,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11914731299999999,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.001553947,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013081770000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0106630068,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3984bbcae93dbb6652c5a345379a1f205b36c350",
          "message": "docs(claude): require a source command for numbers in PRs and summaries (#498)\n\n## What\n\nAdds one sentence to the \"Status Claims Point at Evidence\" section of\n`exact_dot_claude/rules/communication.md`: a number in a PR, issue,\ncommit, or summary names the command that produced it, or is labelled as\nan estimate.\n\n## Why\n\nThe usage report of 2026-10-14 found a PR table carrying an uncomputed\nhole count (397; the computed value was 422) and a time estimate given\nwithout a measurement. The section already covered ran/passed/pushed\nclaims but not numbers. Unverified negatives (\"no other instances\") stay\nwith `tool-use-patterns.md` § \"Control-test negatives\".\n\n## Checks\n\n- `mise run lint:shell`, `lint:actions`, `lint:docs`: exit 0. `mise run\nlint` exits 1 only on `lint:lua`, because Homebrew luacheck 1.2.0\ncrashes on Lua 5.5 on this machine. That is a local environment problem,\nand this PR touches no Lua.\n- `gitleaks dir . --config .gitleaks.toml`: exit 0, no leaks.\n- Pre-commit hooks passed on commit.\n\nAfter merge, run `chezmoi apply ~/.claude` to sync the rule.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01GhhDWA39zgDrq12SM1Nenv\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-21T12:57:50+03:00",
          "tree_id": "abd01b47361ca54268edbe76c346a5bdc0e7daa6",
          "url": "https://github.com/laurigates/dotfiles/commit/3984bbcae93dbb6652c5a345379a1f205b36c350"
        },
        "date": 1792576731311,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13054931400000003,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0017654418000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0014857334,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.012253960400000003,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "16c86a79ffe18eb7a3d9df6f6eeed2caaa018bf0",
          "message": "docs(claude): tighten communication rules, generalize actor labels (#499)\n\n## What\n\nRevises `exact_dot_claude/rules/communication.md`. It merges the\nimprovements from a proposed rewrite and keeps the parts of the current\nrule that the rewrite dropped.\n\nTaken from the proposal:\n- The duplicate \"ask clarifying questions\" bullet is gone from Proactive\nEngagement. Opening now asks only when no conventional default applies,\nwhich matches `decision-defaults.md`.\n- Actor labels cover any offered choice, not only `AskUserQuestion`, and\nadd a split-actor example (`Claude runs migrations; Lauri updates DNS`).\nThe heading is now \"Actor Labels in Options\", so the \"actor-label\nconvention\" reference in `front-load-executive-decisions.md` still\nmatches.\n- A check that was not run is marked as pending verification.\n- The footer label is `TL;DR:` instead of `TL;DR (ELI5):`.\n- Claude states its delegation rationale only when delegation was a\nplausible option.\n\nKept from the current rule:\n- the table of three closing-flourish forms, with their real examples\n- the \"position plus shape\" test, the Don't/Do pair, and \"never a\nmirrored or generalizing\" clause\n- \"chat responses\" in the End-on-the-Fact scope\n- \"don't also fix them unless asked\"\n- the TL;DR skip conditions and the one-per-turn limit\n- the number-sourcing sentence from #498\n\nMost of the size reduction comes from trimming rationale prose around\nthe table and folding bullets together.\n\n## Checks\n\n- `bash tests/test-claude-context-budget.sh`: PASS=4 FAIL=0.\nAlways-loaded total is 52,331 bytes against a budget of 78,400.\n- `python3 scripts/check-doc-references.py --strict`: DANGLING_COUNT=0,\nexit 0.\n- `wc -c exact_dot_claude/rules/communication.md`: 5,355 bytes before,\n4,665 bytes after.\n- `gitleaks` and `mise` are not installed in this session, so the\ngitleaks scan and `mise run lint` have not been run yet.\n\nAfter merge, run `chezmoi apply ~/.claude` to sync the rule.\n\n---\n_Generated by [Claude\nCode](https://claude.ai/code/session_01NBZbuTNv3DpqmNFiDqM2Jb)_\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-10-21T19:13:32+03:00",
          "tree_id": "570a4a850c18ffe7b00b62913edc6eabbb9bb6ab",
          "url": "https://github.com/laurigates/dotfiles/commit/16c86a79ffe18eb7a3d9df6f6eeed2caaa018bf0"
        },
        "date": 1792599268233,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09591190666666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013512416000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011416294,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009381918600000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ff72db2ab291d45562c39a9101f558ecded9d0cf",
          "message": "feat(macos): add noTunes to stop media keys launching Apple Music (#500)\n\nHeadphone play/pause launches Apple Music when no other app holds Now\nPlaying. This adds the \\`notunes\\` cask to the \\`gui\\` profile and a\n\\`com.lgates.notunes\\` RunAtLoad LaunchAgent so it starts at login.\n\nVerified locally: \\`launchctl print\\` shows last exit code 0, \\`pgrep -x\nnoTunes\\` finds it running, and Music started with \\`open -a Music\\` is\nno longer running 3 s later.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01SG98vnBanHD77dEZ8p8CNt\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-22T10:43:22+03:00",
          "tree_id": "2df0395afdd42263f9545afec9e2c6b70257f7aa",
          "url": "https://github.com/laurigates/dotfiles/commit/ff72db2ab291d45562c39a9101f558ecded9d0cf"
        },
        "date": 1792655051790,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.07045232133333335,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011881912000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009682315999999999,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0080149508,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fca6429ca55c6063bb4ead10d2e5786f1c67f90e",
          "message": "docs(zsh): explain cb alias vs pbcopy and xsel (#501)\n\nAdds a comment above the `cb` alias in `aliases.zsh` comparing it with\n`pbcopy` and `xsel -ib`. `pbcopy` and `xsel` write the clipboard of the\nhost they run on. `cb` (`kitty +kitten clipboard`) sends the text to\nkitty through the TTY, so it reaches the local clipboard from inside\nSSH, but it only works under kitty.\n\nComment only, no behaviour change. `zsh -n aliases.zsh` passes.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01VvQAs2GdfoPMhDrC9ChpvD\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-22T16:49:22+03:00",
          "tree_id": "56e1a2167643b94e58d708ad721f96a10fab9a93",
          "url": "https://github.com/laurigates/dotfiles/commit/fca6429ca55c6063bb4ead10d2e5786f1c67f90e"
        },
        "date": 1792677021995,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12789155966666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0016373952000000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013835342000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0125084064,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f9f4cd872ded846fb4a9d45bda84869ae42e1a30",
          "message": "chore(deps): update @anthropic-ai/claude-code to v2.1.306 (#506)\n\nThis PR contains the following updates:\n\n| Package | Change |\n[Age](https://docs.renovatebot.com/merge-confidence/) |\n[Confidence](https://docs.renovatebot.com/merge-confidence/) |\n|---|---|---|---|\n|\n[@anthropic-ai/claude-code](https://redirect.github.com/anthropics/claude-code)\n| `2.1.302` → `2.1.306` |\n![age](https://developer.mend.io/api/mc/badges/age/npm/@anthropic-ai%2fclaude-code/2.1.306?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/npm/@anthropic-ai%2fclaude-code/2.1.302/2.1.306?slim=true)\n|\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code\n(@&#8203;anthropic-ai/claude-code)</summary>\n\n###\n[`v2.1.306`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21306)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.305...v2.1.306)\n\n- Fixed `claude -p` inside cloud sessions reporting \"Not logged in\" when\nstarted without the session's environment variables\n- Fixed an API error being replaced by \"prompt is too long\", and an\nunneeded compaction, in sessions with many MCP tools\n\n###\n[`v2.1.305`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21305)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.304...v2.1.305)\n\n- Added `sandbox.allowNestedUserNamespaces` so sandboxed commands on\nLinux can create user namespaces (Chromium, rootless podman); this lets\nthem get around the sandbox's file protections\n- Added `CLAUDE_CODE_RETRY_WATCHDOG_USAGE_LIMIT_RECHECK_MS` so\nunattended retry mode (`CLAUDE_CODE_RETRY_WATCHDOG`) notices a usage\nlimit that was lifted before its reset\n- Fixed every request failing on Vertex, Bedrock and other providers\nwhen the endpoint or a gateway rejects tool search, and behind gateways\nwith ToolSearch disallowed or left out of `--tools` (a 2.1.304\nregression): Claude Code now retries without it\n- Fixed `/effort` and `/autocompact` settings not applying when the\nmodel name differed from a `modelOverrides` value by letter case or a\n`[1m]` tag\n- Fixed new worktrees in a bare repository sometimes starting from local\nHEAD instead of the default branch, and unchanged subagent worktrees\nsometimes not being cleaned up\n- Fixed Bash commands on a full disk failing with a raw `ENOSPC` file\npath: the error now says the disk is full and that nothing ran\n- Fixed an MCP server passed by a cloud session or by the SDK's\n`setMcpServers` being replaced later in the session by a same-named\nserver from your own settings\n- Fixed Claude naming the wrong model for a subagent's work after the\nsubagent switched to a fallback model\n- Fixed cloud sessions and teammates not telling Claude when a\ncompaction had to leave the oldest messages out of its summary to fit\n- Fixed more cases of scheduled Cowork cloud sessions waiting five\nminutes for each subagent whose WebFetch needed a URL approval that\nnobody was there to give\n- Fixed Workflow resume re-running already-completed `pipeline()` and\n`parallel()` agents instead of serving them from the run's journal\n- Fixed Remote Control leaving empty \"(session)\" entries in `/resume`\nafter switching conversations with `/resume`\n- Fixed `/usage` rows being cut off in narrow terminals\n- Fixed startup warnings printing as raw text above the logo: they now\ngo to the debug log, and permission rules that restrict nothing show as\nwarning rows under the banner\n- Fixed screen reader mode: search boxes now say \"Search:\" instead of a\nsymbol VoiceOver read as \"telephone recorder\", and highlighted prompt\ntext, such as Ctrl+R search matches and \"ultrathink\", no longer has\nspaces inside words\n- Self-hosted runner: Fixed a start script that shares only its stdout\nwith the runner or orchestrator failing with `Resource temporarily\nunavailable` when `TERM` is set (a 2.1.300 regression)\n- Self-hosted runner: Fixed repository access failing since 2.1.296 when\na git credential helper or askpass program reads its settings through\n`GIT_CONFIG`\n- Self-hosted runner: Fixed the orchestrator reporting a spawn-runner\nhook as timed out when a runner it started in the background kept its\noutput open\n- Improved `/usage`: each warning is now a one-line fix that names its\nsource, and `f` applies the fixes; the same fixes appear in VS Code and\n`/doctor`\n- Improved MCP consent dialogs so an Enter meant for the prompt is less\nlikely to be taken as Accept\n- Improved a mod's `Image` to draw its picture in iTerm2 3.5 and later\nwith fullscreen rendering, where it showed only its `alt` text\n- Remote Control: Improved the spawn-mode messages: pressing `w` now\nsays the new mode is saved for the folder, and a later `claude\nremote-control` start that uses the saved mode says where it came from\n- Changed `allowedMcpServers` to stop filtering `managed-mcp.json` stdio\nservers that use `${VAR}` only in `env`: one your allowlist left out now\nloads on upgrade; use `deniedMcpServers` to keep it off\n- Changed plugins that Claude Desktop mounts by path to no longer keep\ntheir `allowed-tools` when your organization's managed settings set\n`allowManagedPermissionRulesOnly`\n- Changed the `/artifacts` delete confirmation to take 1 or Enter to\nkeep, 2 to delete, and Esc to cancel; `y` and `n` no longer answer it\n- Changed a mod's docked pane to stay within 45% of the terminal's\nwidth, including a width kept from a wider terminal\n- \\[VSCode] Added a \"Running start-up hooks\" spinner status, with a\nscreen reader announcement, while SessionStart or Setup hooks run\n- \\[VSCode] Fixed the spinner cutting off \"Compacting...\" when your\n`spinnerVerbs` setting replaces the built-in verbs with short ones\n- \\[VSCode] Changed the message shown when a session does not start in\ntime and no hook is running: it now leads with the output logs and lists\ncauses instead of pointing to sign-in and network first\n- \\[Cloud sessions] Fixed the Cloud environments admin page wrongly\nrefusing to save an existing environment with an \"installs packages\"\nerror\n- \\[Cloud sessions] Improved deleting a self-hosted environment so the\ndialog and error messages say what blocks the delete and what it will\naffect\n- \\[Claude Tag] Added public Slack channels Claude hasn't joined to the\nClaude Tag admin Add place search, so admins can set one up from there\n- \\[Claude Tag] Fixed Claude Tag access bundles so a repository that\nmoved to another GitHub account can be added again\n- \\[Claude Tag] Fixed a routine set up in a Slack DM thread no longer\nposting after another routine in that thread restarted the conversation;\nboth now keep posting there\n- \\[Claude Tag] Fixed routines set up in a Slack thread reporting\nsuccess without posting after the conversation ended; those runs are now\nskipped and the creator is told\n- \\[Claude Tag] Improved Claude Tag admin pages in large organizations\nso plugin, skill and bundle edits work while the channel list is still\nloading\n- \\[Code Review] Fixed Code Review sometimes not reviewing the newest\ncommit when several pushes landed on a pull request during a review\n- \\[Code Review] Changed Code Review re-reviews so they no longer open\nwith LGTM while earlier blocking findings are still open\n\n###\n[`v2.1.304`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21304)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.303...v2.1.304)\n\n- Added a transcript line when a plugin that runs first skips one of\nyour mod's hooks, naming the event and the plugin\n- Added `decider: \"person\"` to a mod's `tool.check` answer: only the\npermission dialog or a host's callback can approve the ask, and it is\nrefused with the mod's reason where nobody can be asked\n- Added `e.isReadOnly` to a mod's `tool.check` event, set when the tool\ncall is read-only\n- Added `/auto-mode-setup`: a guided setup that reads your project and\nrecent sessions to teach auto mode about your environment, now also\navailable on Bedrock, Vertex, Foundry, Claude apps gateway and\ntelemetry-disabled sessions\n- Added `/claude-api managed-agents-secure`, which compares a Managed\nAgents agent's settings with Anthropic's published security guide,\nwithout changing anything\n- Added the names of the tools called earlier to the compaction summary\nin the transcript view (Ctrl+O)\n- Added a warning on Pro and Max plans when resuming an inactive\nconversation would use a noticeable share of your 5-hour usage limit:\nresume anyway, or start a new conversation and Claude can look up the\nprevious one if you refer to it\n- Fixed the organization policy not refreshing until the hourly check\nafter approving an `ANTHROPIC_API_KEY` at startup or switching \"Use\ncustom API key\" in `/config`\n- Fixed sandboxed commands failing to start on Linux when a\n`sandbox.filesystem.denyRead` glob contains brackets that are not a\ncharacter class, such as a `[user-id]` route folder\n- Fixed `rm -r` of a mounted drive or a folder at its top level\n(`/Volumes`, `/media`, WSL's `/mnt/c`) not getting the safety prompt\nthat `rm -rf /Applications` gets\n- Fixed `CLAUDE_CODE_TRANSCRIPT_LOCAL_GC` dropping messages from the\nsaved transcript when the disk filled up while the file was being\ntrimmed\n- Fixed a plugin keeping a headless run going past `--max-turns`, Stop,\nor ended input by spawning subagents or re-running a finished one\n- Fixed a failed mod reload removing the tools and commands of the\nversion that stays loaded, and its messages being wrong or silent about\nwhether the previous version is still loaded\n- Fixed a click on a mod's button being lost when buttons with the same\nlabel and no `key` were redrawn unchanged\n- Fixed mod sharing in the built-in `plugin-authoring` skill stopping at\nthe secret scan on machines with managed settings and on Team and\nEnterprise plans\n- Fixed scheduled Cowork cloud sessions waiting five minutes again for\neach subagent whose WebFetch needed a URL approval that nobody was there\nto give\n- Fixed Write results and rejected edits showing a file outside the\nworking directory as `../../…`; they now show `~/…` or the full path\n- Fixed a claude.ai Directory plugin's skills not running as commands\nwhen picked from the \"/\" menu in Cowork cloud sessions\n- Fixed Remote Control permanently withholding a desktop conversation's\nhistory when a different account was signed in to the terminal\n- Fixed Remote Control failing to start from Claude Desktop when\nDISABLE\\_TELEMETRY or DO\\_NOT\\_TRACK is set on a paid plan\n- Fixed model switches, messages and interrupts waiting behind a context\nusage check in SDK and desktop sessions\n- Fixed `context_management: Extra inputs are not permitted` errors\nbehind LLM gateways; Claude Code now resends the request without that\nfield\n- Fixed OpenTelemetry settings delivered through server-managed settings\nbeing ignored for the whole session after signing in during first-run\nsetup or the first start after /logout\n- Fixed unsandboxed Bash commands in Claude Desktop Code tab sessions on\nmacOS and Linux not seeing environment variables exported in shell\nstartup files such as \\~/.zshrc\n- Fixed the Consumer Terms notice being skipped for a day or longer\nafter a server error\n- Fixed `/privacy-settings` offering choices that may not apply to you\nafter a network or server error\n- Fixed a \"Context limit reached\" or \"Prompt is too long\" error after\nstopping a turn while Claude Code was compacting a conversation the API\nhad rejected as too long\n- Fixed subagents sometimes forgetting their most recent work when they\nwere messaged or resumed right after finishing\n- Fixed `claude --help` text for `--tools`, `--resume`, `--debug`,\n`--json-schema`, `--disable-slash-commands`, `--system-prompt-snapshot`\nand `claude update` to match actual behavior\n- Fixed `claude --worktree` removing the worktree and its branch without\nasking at exit when HEAD was detached or on another branch, which could\nlose commits\n- Fixed resumed and cloud sessions sending Claude the whole skill list\nagain each time plugins reloaded at startup\n- Fixed an interrupt not ending a Read that waits on an idle pipe or\ndevice named like an image\n- Fixed `/effort status`, `/effort ultracode` and the prompt's effort\nindicator showing a guessed effort level when `CLAUDE_CODE_EFFORT_LEVEL`\nis `auto` or `unset` and no level is sent\n- Fixed a PreToolUse hook's deny reason being replaced by a timeout\nerror when an Agent SDK callback hook on the same tool call timed out\n- Fixed Bash and PowerShell deleting a large command's output file when\nit could not be copied to the session's tool-results folder, unless the\ndisk is full\n- Fixed notes typed into a multiple-choice question with previews being\ncut off with \"…\" in terminals under about 100 columns, hiding what was\ntyped\n([#&#8203;82768](https://redirect.github.com/anthropics/claude-code/issues/82768))\n- Fixed self-paced `/loop` wakeups scheduled at the 1-hour maximum\nfiring just after the 1-hour prompt cache expired, so those wakeups no\nlonger re-read the conversation uncached\n- Fixed agent teams: approving a shutdown request from the main session\nno longer exits the whole CLI\n- Fixed a skill's `once` hook also removing another skill's identical\nhook after it ran\n- Fixed transcript mode's `{` and `}` landing the prompt on an\ninconsistent row, or off screen, instead of the transcript's first row\n- Fixed `CLAUDE_CODE_AUTO_COMPACT_WINDOW=200k` silently setting a 100K\nwindow: the variable now accepts `k` and `M` suffixes like\n`--autocompact`, and warns when a value is out of range or ignored\n- Fixed Ctrl+C in the agents view clearing a text selection without\ncopying it when pressed before the mouse button was released\n- Improved `/usage` to say when a rate limit on usage data ends instead\nof \"try again in a moment\"\n- Improved the lines shown when a mod written in the session loads,\nreloads or fails to load\n- Improved artifacts with several views: when you ask for links to them,\nClaude now writes out each view's link and explains that the address bar\nstays the same as you switch views\n- Improved cloud sessions: a new conversation's first turn no longer\nwaits for the local (stdio) MCP servers of plugins synced from\nclaude.ai, unless a server sets `alwaysLoad: true`\n- Improved how a remote session recovers its status when the server\nrefuses a status update that carried other session data\n- Improved session file size in auto mode: the safety classifier's\ncontext is no longer stored with every request\n- Improved the `claude -p` invalid-settings warning: a file that did not\nload lists only what stopped it, and long lists are capped per file\n- Improved resume of large compacted sessions in SDK and headless mode:\nthe first request after resuming is sent sooner\n- Improved responsiveness and throughput when many subagents are running\nat the same time\n- Improved memory use when sending requests in long or resumed\nconversations\n- Self-hosted runner: Improved the error shown when the git host answers\n\"not found\" for a session's repository: it now names the repository and\nwhom to ask\n- Windows: Improved git command start-up with a standard Git for Windows\ninstall by running its git.exe directly instead of through its cmd\nlauncher\n- Changed mods' `settings.read` hooks to receive each settings layer and\nrewrite the merged settings, so a managed mod can make an organization's\nsetting a ceiling, including the `cleanupPeriodDays` the retention sweep\nuses\n- Changed the `/artifacts` delete confirmation to show numbered choices:\n1 or Enter keeps the artifact, 2 deletes it, and y, n and Esc still work\n- Changed the question that turns on the mods Claude writes in a session\nto plain text with no link or session id; it stays up when a new turn\nstarts, and Claude tells you what loaded when you turn them on\n- Changed tool search to be on by default behind a custom\n`ANTHROPIC_BASE_URL`; a 400 or 422 from the gateway is retried without\nit\n- Changed compaction to send Claude the skill list again afterwards;\n`/reload-skills` now sends only new or changed skills\n- Changed skill hooks: the skills of one source (a repo, your own\nfolder, or a plugin) can register at most 1,024 hooks and 16,384 matcher\ncharacters per session\n- Changed skills under a policy that allows hooks from plugins only: a\nskill used in the main conversation whose hooks are kept out no longer\ngets its `allowed-tools`\n- Updated the /claude-api skill to use the `ant` CLI on Claude Platform\non AWS instead of falling back to the SDK or curl\n- Removed the notes from `claude plugin validate` that predicted where a\nmod's hooks would run\n- Removed the \"(research preview)\" label from the `/fast` dialog title\non Opus 5.5\n- \\[VSCode] Added mod drawing in the chat panel for sessions on Amazon\nBedrock, Google Vertex AI and Microsoft Foundry, behind an LLM gateway,\nor with telemetry turned off\n- \\[VSCode] Fixed one cause of sessions failing to start with\n\"Subprocess initialization did not complete within 60000ms\": time a\nSessionStart command hook spends running no longer counts toward the\nlimit, up to 10 minutes in total\n- \\[VSCode] Fixed a session closed while it was starting keeping its\nClaude Code process running until the start ended\n- \\[VSCode] Fixed a mod's drawings disappearing from a long-open panel\nuntil the next turn on machines that also run an older Claude Code\n- \\[VSCode] Fixed Past conversations hiding sessions when\n`claudeCode.claudeProcessWrapper` is set\n- \\[VSCode] Changed background sub-agents to show as one status line\nunder their Agent card instead of streaming every step into the chat;\nthe full transcript stays in /tasks\n- \\[Cloud sessions] Fixed folders in the composer's @&#8203; list\nshowing no name in cloud sessions, where picking one added only a space\ninstead of a mention\n- \\[Claude Tag] Fixed Claude going silent in a thread when its channel\nbecomes shared across Enterprise Grid workspaces mid-task; it now posts\na one-time note to @&#8203;-mention it in a new thread\n- \\[Claude Tag] Fixed `@Claude !fork` typed outside a thread getting no\nvisible reply; Claude now shows you a private note saying to run it from\ninside a thread\n- \\[Code Review] Added review levels to Code Review: Owners choose\nQuick, Standard (the default), or Deep for the organization, and can\ngive individual repositories their own level\n- \\[Code Review] Added an option in Code Review admin settings to review\nevery repository in a GitHub organization, including ones added later,\nwithout selecting them one by one\n- \\[Code Review] Fixed pull requests opened within a minute or two of an\nadmin turning on Code Review being silently skipped; they are now\nretried and reviewed\n\n###\n[`v2.1.303`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21303)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.302...v2.1.303)\n\n- Bug fixes and reliability improvements\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-24T17:26:00Z",
          "tree_id": "2985bf75d91698e75fc99696cfc7c330139f914e",
          "url": "https://github.com/laurigates/dotfiles/commit/f9f4cd872ded846fb4a9d45bda84869ae42e1a30"
        },
        "date": 1792862819808,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11816288233333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015258318000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012906202000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0109565388,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a9be74d27dbef9279d658e1354cce4eb4daa1ff5",
          "message": "feat(zshenv): keep Apptainer cache and temp on popos's data disk (#502)\n\nAdds a block to `dot_zshenv.tmpl` that, on hostname `pop-os` only, sets\n`APPTAINER_CACHEDIR` and `APPTAINER_TMPDIR` under\n`/mnt/sabrent/apptainer/` and creates the directories.\n\npopos's `/` has about 6 GB free. Apptainer's defaults\n(`~/.apptainer/cache` for image layers, `/tmp` for SIF assembly) would\nput a 3.4 GB CUDA image pull plus its 3.2 GB SIF on root. The background\nis in laurigates/claude-plugins#3182 (the new `tools-plugin:apptainer`\nskill).\n\nRendered with `chezmoi execute-template`: the block is present on popos\nand absent on the Mac (0 matching lines).\n\nPost-merge step tracked in laurigates/dotfiles#503.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01MSZ9jyVNVN8Xt7jjpUS8aB\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-24T22:45:28+03:00",
          "tree_id": "fdd116c239456694d8bf11eb11208650ca2a9150",
          "url": "https://github.com/laurigates/dotfiles/commit/a9be74d27dbef9279d658e1354cce4eb4daa1ff5"
        },
        "date": 1792871194034,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11508377033333335,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015581984000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012939516000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011622439600000003,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "17a5093f6483d1733d5241a93988ae0e7e4ecec2",
          "message": "chore(deps): update GitHub Actions (#508)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n|---|---|---|---|---|\n| [Homebrew/actions](https://redirect.github.com/Homebrew/actions) | |\npatch | `2026.10.12.1` → `2026.10.19.1` | |\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.250` → `v1.0.256` | `v1.0.261` (+4) |\n| [laurigates/.github](https://redirect.github.com/laurigates/.github)\n([changelog](https://redirect.github.com/laurigates/.github/compare/aad403be1e3d72f68f6536f212ed3a0339263d22..bbb33382f63e21fd7ef903ebf85883b2a82cda01))\n| action | digest | `aad403b` → `bbb3338` | |\n\n---\n\n### Release Notes\n\n<details>\n<summary>Homebrew/actions (Homebrew/actions)</summary>\n\n###\n[`v2026.10.19.1`](https://redirect.github.com/Homebrew/actions/releases/tag/2026.10.19.1)\n\n[Compare\nSource](https://redirect.github.com/Homebrew/actions/compare/2026.10.12.1...2026.10.19.1)\n\n##### What's Changed\n\n- git-try-push: only force push after a successful pull by\n[@&#8203;p-linnane](https://redirect.github.com/p-linnane) in\n[#&#8203;949](https://redirect.github.com/Homebrew/actions/pull/949)\n- Synchronize shared configuration by\n[@&#8203;BrewTestBot](https://redirect.github.com/BrewTestBot) in\n[#&#8203;950](https://redirect.github.com/Homebrew/actions/pull/950)\n- build(deps): bump the github-actions group across 3 directories with 5\nupdates by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;952](https://redirect.github.com/Homebrew/actions/pull/952)\n- build(deps): bump js-yaml from 5.4.2 to 5.4.3 in the npm group by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;951](https://redirect.github.com/Homebrew/actions/pull/951)\n\n**Full Changelog**:\n<https://github.com/Homebrew/actions/compare/2026.10.12.1...2026.10.19.1>\n\n</details>\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.256`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.256)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.255...v1.0.256)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.255...v1.0.256>\n\n###\n[`v1.0.255`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.255)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.254...v1.0.255)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.254...v1.0.255>\n\n###\n[`v1.0.254`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.254)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.253...v1.0.254)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.253...v1.0.254>\n\n###\n[`v1.0.253`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.253)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.252...v1.0.253)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.252...v1.0.253>\n\n###\n[`v1.0.252`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.252)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.251...v1.0.252)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.251...v1.0.252>\n\n###\n[`v1.0.251`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.251)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.250...v1.0.251)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.250...v1.0.251>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-24T22:46:18+03:00",
          "tree_id": "e27badb9d3ae527a9cbebc51af7bffb4a48c1e29",
          "url": "https://github.com/laurigates/dotfiles/commit/17a5093f6483d1733d5241a93988ae0e7e4ecec2"
        },
        "date": 1792871258304,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.121013624,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0016136294000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013334126,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0117313316,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f20ecf35fb0fa67494464e05b7c5dddeb65bec72",
          "message": "chore(deps): update @anthropic-ai/claude-code to v2.1.308 (#515)\n\nThis PR contains the following updates:\n\n| Package | Change |\n[Age](https://docs.renovatebot.com/merge-confidence/) |\n[Confidence](https://docs.renovatebot.com/merge-confidence/) |\n|---|---|---|---|\n|\n[@anthropic-ai/claude-code](https://redirect.github.com/anthropics/claude-code)\n| `2.1.306` → `2.1.308` |\n![age](https://developer.mend.io/api/mc/badges/age/npm/@anthropic-ai%2fclaude-code/2.1.308?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/npm/@anthropic-ai%2fclaude-code/2.1.306/2.1.308?slim=true)\n|\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code\n(@&#8203;anthropic-ai/claude-code)</summary>\n\n###\n[`v2.1.308`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21308)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.307...v2.1.308)\n\n- Bug fixes and reliability improvements\n\n###\n[`v2.1.307`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21307)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.306...v2.1.307)\n\n- Added `/claude-api api-version` to move Claude API code to API version\n`2026-10-21`\n- Added the `claude_code.safety_event` OpenTelemetry event for each tool\ncall a permission rule, auto mode, a safety check, a hook or the sandbox\nstopped, prompted or sent back\n- Fixed requests failing with a model-not-found error when\n`CLAUDE_CODE_DISABLE_1M_CONTEXT` is set and the model is an alias with\nthe `[1m]` suffix, such as `opus[1m]`\n- Fixed the `prompt-caching-scope` beta header being sent behind custom\n`ANTHROPIC_BASE_URL` gateways and on Foundry, where it has no effect\n- Fixed MCP servers showing \"needs authentication\" in `claude -p` on\nmacOS while the login keychain was locked; they now say why, and the\nnext run after an unlock connects without a new sign-in\n- Fixed MCP servers being reported as timed out, and staying failed in\nheadless runs, when a macOS or Linux computer went to sleep while they\nwere connecting\n- Fixed HTTP MCP tool calls being sent twice when the connection closed\nmid-call; only read-only or idempotent tools are now retried\n- Fixed a turn sometimes starting without an SDK MCP server's latest\ntools when a background task was running\n- Fixed some \"Autocompact is thrashing\" errors in turns that read many\nPDF pages, images or other large tool results\n- Fixed `/autocompact` in cloud sessions going back to the default\nwindow after the session restarted\n- Fixed a conversation cleared with `/clear` sometimes coming back when\na cloud or self-hosted runner session restarted\n- Fixed `CLAUDE_STREAM_FIRST_BYTE_TIMEOUT_MS` being ignored in Claude\napps gateway sessions\n- Fixed telemetry from Claude Desktop sessions behind a Claude apps\ngateway being rejected when `OTEL_EXPORTER_OTLP_HEADERS` is set\n- Fixed `/permissions` > Recently denied not showing the denied shell\ncommand, and auto mode's local classifier ignoring an approval from\nthere when it checks a retried command; approving a row now names the\ncommand, not its description\n- Fixed `/help` and the `/` command menu showing long model-facing\ndescriptions for bundled skills such as `/claude-api` instead of their\nshort descriptions\n- Fixed subagent transcripts recording placeholder token usage and an\nempty stop reason for streamed responses\n- Fixed model switches through the Agent SDK's `setModel()`, and apps\nbuilt on it, being refused when the API took more than 5 seconds to\nconfirm the model; Claude Code now waits up to 15 seconds\n- Fixed a background command stopped through a connected app (such as\nthe desktop app archiving an idle session) being reported to Claude as\nstopped by the user; the notice now names its output file\n- Fixed WebFetch in Cowork cloud sessions reporting a tool error when a\nsite answered with a 4xx status or a robots.txt refusal; it is now a\nnormal result, as in local sessions\n- Fixed write tools on a directly configured GitHub MCP server showing a\nform that closed without creating anything in the desktop app's Code tab\n- Fixed Artifact tool reads failing with a connection reset when the\nserver had closed a reused connection\n- Self-hosted runner: Fixed sessions with `--use-anthropic-git-proxy`\ncommitting a `.claude/settings.local.json` left in the clone by an\nearlier session\n- Self-hosted runner: Fixed archiving or requeueing a session, or\nstopping the runner, during its checkout hook leaving the hook's\nprocesses running and the runner's slot held\n- Improved recovery from unparseable tool calls: Claude Code now retries\nthe call up to twice before ending the turn with an error\n- Improved fork subagents launched together: each is now told which\nlaunch is its own, so forks are much less likely to try to start each\nother's work\n- Improved browser sign-in: the success page now appears as soon as\nsign-in completes, without waiting for your account profile to load\n- Improved web search errors in cloud and self-hosted runner sessions: a\nsearch refused with a 403 that gives a reason now shows that reason\ninstead of a generic \"Authentication error\"\n- Improved the time to the first reply in cloud sessions when one of the\ndesktop app's MCP servers can't connect\n- Improved Remote Control connect time for sessions whose transcript\ncontains large pasted images or PDF reads\n- Changed the notice Claude gets when the WebSearch budget is used up to\nalso tell it not to query search engines in a browser or through\ncomputer use\n- Changed the `axScreenReader` setting and `CLAUDE_AX_SCREEN_READER` in\na settings `env` block to apply only from user, managed or `--settings`\nsettings (since 2.1.305)\n- Self-hosted runner: Changed checkout hooks to be stopped after 30\nminutes by default, failing the session's setup; if yours needs longer,\nraise `--checkout-hook-timeout-min` or set it to `0`\n- Self-hosted runner: Changed the certificate file built for\nAnthropic-managed git to filter its trusted certificates as the CLI\ndoes; a `[runner:warn]` line gives the number left out\n- \\[VSCode] Added a notice on the microphone button when voice dictation\nstops by itself (15 seconds without recognized speech, or the 2-minute\nlimit), saying why and that the text so far is kept\n- \\[VSCode] Fixed a long prompt expanded with Show more covering the\nwhole chat panel: a pinned prompt is now capped at 40% of the panel and\nscrolls\n- \\[VSCode] Fixed part of a list item or table cell with LaTeX math\npasting as a new list or table in rich text editors\n- \\[VSCode] Fixed dictation failing behind a TLS-inspecting proxy when\n`NODE_EXTRA_CA_CERTS` is set only in `~/.claude/settings.json`; it now\nalso follows `CLAUDE_CODE_CERT_STORE`\n- \\[VSCode] Changed the \"still open somewhere else\" notice to also cover\na Claude process left over from an extension restart, which usually ends\non its own within about 10 minutes\n- \\[VSCode] Changed voice dictation to filter its trusted certificates\nas the CLI does\n- \\[VSCode] Changed the extension's own requests to filter their trusted\ncertificates as the CLI does, and to trust the `NODE_EXTRA_CA_CERTS`\nfile named in the environment or in user settings\n- \\[Cloud sessions] Fixed the repository picker saying \"No repositories\nmatch\" while a search was still running; it now shows \"Searching…\" until\nthe results arrive\n- \\[Cloud sessions] Fixed the \"Waiting for a runner\" status on\nself-hosted environments being cut off; with on-demand runners it now\ncounts up from your last message and shows failed attempts\n- \\[Code Review] Added `@claude review stop` (also `off` and `pause`) to\nCode Review, ending an `@claude review always` subscription on a pull\nrequest without starting a new review\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-25T17:38:56Z",
          "tree_id": "cb894c9c7be594c765fa403f7ea528cf3a44d613",
          "url": "https://github.com/laurigates/dotfiles/commit/f20ecf35fb0fa67494464e05b7c5dddeb65bec72"
        },
        "date": 1792949990160,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09391455066666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011463140000000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009925712,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0082105066,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c4258a6446bff54c161f89c2aab2f3315897fa54",
          "message": "chore(deps): update GitHub Actions (#516)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n[Age](https://docs.renovatebot.com/merge-confidence/) |\n[Confidence](https://docs.renovatebot.com/merge-confidence/) |\n|---|---|---|---|---|---|---|\n|\n[actions/setup-python](https://redirect.github.com/actions/setup-python)\n| action | minor | `v7.0.0` → `v7.1.0` | |\n![age](https://developer.mend.io/api/mc/badges/age/github-tags/actions%2fsetup-python/v7.1.0?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/github-tags/actions%2fsetup-python/v7.0.0/v7.1.0?slim=true)\n|\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.256` → `v1.0.258` | `v1.0.262` (+3) |\n![age](https://developer.mend.io/api/mc/badges/age/github-tags/anthropics%2fclaude-code-action/v1.0.258?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/github-tags/anthropics%2fclaude-code-action/v1.0.256/v1.0.258?slim=true)\n|\n| [bun](https://bun.com)\n([source](https://redirect.github.com/oven-sh/bun)) | uses-with | patch\n| `1.4.3` → `1.4.4` | |\n![age](https://developer.mend.io/api/mc/badges/age/npm/bun/1.4.4?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/npm/bun/1.4.3/1.4.4?slim=true)\n|\n| [laurigates/.github](https://redirect.github.com/laurigates/.github)\n([changelog](https://redirect.github.com/laurigates/.github/compare/bbb33382f63e21fd7ef903ebf85883b2a82cda01..1ecad76523a79f59001c3cb2aff584de262c8fde))\n| action | digest | `bbb3338` → `1ecad76` | | | |\n\n---\n\n### Release Notes\n\n<details>\n<summary>actions/setup-python (actions/setup-python)</summary>\n\n###\n[`v7.1.0`](https://redirect.github.com/actions/setup-python/releases/tag/v7.1.0)\n\n[Compare\nSource](https://redirect.github.com/actions/setup-python/compare/v7...v7.1.0)\n\n#### What's Changed\n\n##### Enhancements\n\n- Add `mirror` and `mirror-token` inputs for custom Python distribution\nsources by [@&#8203;luhenry](https://redirect.github.com/luhenry) in\n[#&#8203;1302](https://redirect.github.com/actions/setup-python/pull/1302)\n- Improve error message clarity by\n[@&#8203;v-lmvysakh](https://redirect.github.com/v-lmvysakh) in\n[#&#8203;1351](https://redirect.github.com/actions/setup-python/pull/1351)\n\n##### Dependency Upgrade\n\n- Upgrade browserslist from 4.28.2 to 4.28.9 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1353](https://redirect.github.com/actions/setup-python/pull/1353)\n- Upgrade\n[@&#8203;typescript-eslint/parser](https://redirect.github.com/typescript-eslint/parser)\nfrom 8.62.0 to 8.70.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1343](https://redirect.github.com/actions/setup-python/pull/1343)\n- Upgrade eslint-plugin-jest from 29.15.2 to 29.16.6 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1342](https://redirect.github.com/actions/setup-python/pull/1342)\n- Upgrade [@&#8203;vercel/ncc](https://redirect.github.com/vercel/ncc)\nfrom 0.44.0 to 0.45.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1357](https://redirect.github.com/actions/setup-python/pull/1357)\n- Upgrade\n[@&#8203;types/semver](https://redirect.github.com/types/semver) from\n7.7.1 to 7.8.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1359](https://redirect.github.com/actions/setup-python/pull/1359)\n- Upgrade undici from 6.28.0 to 6.29.0 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1364](https://redirect.github.com/actions/setup-python/pull/1364)\n- Upgrade ts-jest from 29.4.11 to 29.4.14 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1361](https://redirect.github.com/actions/setup-python/pull/1361)\n- Upgrade brace-expansion from 5.0.9 to 5.0.12 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1365](https://redirect.github.com/actions/setup-python/pull/1365)\n- Upgrade prettier from 3.8.4 to 3.9.9 and package.json from 7.0.0 to\n7.1.0 by [@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1363](https://redirect.github.com/actions/setup-python/pull/1363)\n- Upgrade\n[@&#8203;typescript-eslint/eslint-plugin](https://redirect.github.com/typescript-eslint/eslint-plugin)\nfrom 8.62.0 to 8.71.1 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1369](https://redirect.github.com/actions/setup-python/pull/1369)\n- Upgrade actions/checkout from 7.0.0 to 7.0.1 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot) in\n[#&#8203;1345](https://redirect.github.com/actions/setup-python/pull/1345)\n- Upgrade cache to 6.3.0 by\n[@&#8203;v-HarithaVattikuti](https://redirect.github.com/v-HarithaVattikuti)\nin\n[#&#8203;1370](https://redirect.github.com/actions/setup-python/pull/1370)\n- Resolve Basic Validation audit failures by\n[@&#8203;v-HarithaVattikuti](https://redirect.github.com/v-HarithaVattikuti)\nin\n[#&#8203;1347](https://redirect.github.com/actions/setup-python/pull/1347)\n- Resolve npm audit failures by\n[@&#8203;v-HarithaVattikuti](https://redirect.github.com/v-HarithaVattikuti)\nin\n[#&#8203;1350](https://redirect.github.com/actions/setup-python/pull/1350)\n\n#### New Contributors\n\n- [@&#8203;luhenry](https://redirect.github.com/luhenry) made their\nfirst contribution in\n[#&#8203;1302](https://redirect.github.com/actions/setup-python/pull/1302)\n\n**Full Changelog**:\n<https://github.com/actions/setup-python/compare/v7.0.0...v7.1.0>\n\n</details>\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.258`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.258)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.257...v1.0.258)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.257...v1.0.258>\n\n###\n[`v1.0.257`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.257)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.256...v1.0.257)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.256...v1.0.257>\n\n</details>\n\n<details>\n<summary>oven-sh/bun (bun)</summary>\n\n###\n[`v1.4.4`](https://redirect.github.com/oven-sh/bun/releases/tag/bun-v1.4.4):\nBun v1.4.4\n\n[Compare\nSource](https://redirect.github.com/oven-sh/bun/compare/bun-v1.4.3...bun-v1.4.4)\n\nTo install Bun v1.4.4\n\n```bash\ncurl -fsSL https://bun.com/install | bash\n\n# or you can use npm\n# npm install -g bun\n```\n\nWindows:\n\n```bash\npowershell -c \"irm bun.com/install.ps1|iex\"\n```\n\nTo upgrade to Bun v1.4.4:\n\n```bash\nbun upgrade\n```\n\n##### [Read Bun v1.4.4's release notes on Bun's\nblog](https://bun.com/blog/bun-v1.4.4)\n\n##### Thanks to 39 contributors!\n\n- [@&#8203;0xh3x](https://redirect.github.com/0xh3x)\n- [@&#8203;1cedsoda](https://redirect.github.com/1cedsoda)\n- [@&#8203;alex-mextner](https://redirect.github.com/alex-mextner)\n- [@&#8203;alii](https://redirect.github.com/alii)\n- [@&#8203;Artoria2e5](https://redirect.github.com/Artoria2e5)\n- [@&#8203;bompus](https://redirect.github.com/bompus)\n- [@&#8203;C0casio45](https://redirect.github.com/C0casio45)\n- [@&#8203;cirospaciari](https://redirect.github.com/cirospaciari)\n- [@&#8203;davidhevn](https://redirect.github.com/davidhevn)\n- [@&#8203;deepshekhardas](https://redirect.github.com/deepshekhardas)\n- [@&#8203;Dex4Sure](https://redirect.github.com/Dex4Sure)\n- [@&#8203;dylan-conway](https://redirect.github.com/dylan-conway)\n-\n[@&#8203;EffortlessSteven](https://redirect.github.com/EffortlessSteven)\n- [@&#8203;eriklangille](https://redirect.github.com/eriklangille)\n- [@&#8203;filipesarturi](https://redirect.github.com/filipesarturi)\n- [@&#8203;fredluz](https://redirect.github.com/fredluz)\n- [@&#8203;gerardp](https://redirect.github.com/gerardp)\n- [@&#8203;gohryt](https://redirect.github.com/gohryt)\n- [@&#8203;himself65](https://redirect.github.com/himself65)\n- [@&#8203;hughescr](https://redirect.github.com/hughescr)\n- [@&#8203;Jarred-Sumner](https://redirect.github.com/Jarred-Sumner)\n- [@&#8203;jdjkelly](https://redirect.github.com/jdjkelly)\n- [@&#8203;jecquas](https://redirect.github.com/jecquas)\n- [@&#8203;jobansd](https://redirect.github.com/jobansd)\n- [@&#8203;kernoeb](https://redirect.github.com/kernoeb)\n- [@&#8203;KilianB](https://redirect.github.com/KilianB)\n- [@&#8203;MarshallOfSound](https://redirect.github.com/MarshallOfSound)\n- [@&#8203;Neekoras](https://redirect.github.com/Neekoras)\n- [@&#8203;nikeee](https://redirect.github.com/nikeee)\n- [@&#8203;nikelborm](https://redirect.github.com/nikelborm)\n- [@&#8203;ousamabenyounes](https://redirect.github.com/ousamabenyounes)\n- [@&#8203;pjb3](https://redirect.github.com/pjb3)\n- [@&#8203;RajeshKumar11](https://redirect.github.com/RajeshKumar11)\n- [@&#8203;ralyodio](https://redirect.github.com/ralyodio)\n- [@&#8203;robobun](https://redirect.github.com/robobun)\n- [@&#8203;RubenPari](https://redirect.github.com/RubenPari)\n- [@&#8203;sosukesuzuki](https://redirect.github.com/sosukesuzuki)\n- [@&#8203;steipete](https://redirect.github.com/steipete)\n- [@&#8203;SyMind](https://redirect.github.com/SyMind)\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-25T17:39:33Z",
          "tree_id": "83d8966b26c34d7aff0cb16ffca5a9db1b559205",
          "url": "https://github.com/laurigates/dotfiles/commit/c4258a6446bff54c161f89c2aab2f3315897fa54"
        },
        "date": 1792950051200,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12054954766666666,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015737666,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013647438000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011995565400000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9329946ddf5e31aed70712a342c2ef5f0f44c160",
          "message": "fix(zsh): update BEHIND PRs in ghsq and stop the Claude handoff crash (#520)\n\n## What\n\nTwo `ghsq`/`ghrb` failures seen on laurigates/gitops#277–#281:\n\n1. **BEHIND PRs refused.** `_gh_poll_merge` ran `gh pr update-branch`\nonly when the PR's base took a merge earlier in the same run. gitops now\nrequires up-to-date branches (`strict_required_status_checks_policy =\ntrue`), so the four PRs that were already `BEHIND` went straight to `gh\npr merge` and were refused with \"the head branch is not up to date with\nthe base branch\". `mergeStateStatus == BEHIND` now also triggers the\nupdate-and-wait-for-CI path. GitHub reports `BEHIND` only under that\nrule, so unprotected bases behave as before.\n2. **Claude handoff crash.** `claude --worktree … </dev/tty` died with\n`EINVAL: invalid argument, kqueue` (Bun v1.4.4). macOS kqueue rejects\nthe `/dev/tty` alias. The handoff loop now reads its list from fd 3, so\nstdin stays the real terminal device for both `read -k` and `claude`.\n\n## Verification\n\n- Pty repro (python `pty.fork`, Bun stdin reader standing in for\n`claude`): `</dev/tty` crashes with the same stack, `<$TTY` and\ninherited stdin print `OK no crash`.\n- Old vs new `_gh_conflict_handoff` in the same pty harness with `y`\ntyped: old crashes, new prompts and runs the child cleanly.\n- `chezmoi execute-template | zsh -n` passes;\n`tests/test-gh-completion.sh` 18/18.\n- Not exercised end to end: the BEHIND branch of `_gh_poll_merge`\nagainst a live merge run. The `mergeStateStatus` field it reads returned\n`BEHIND` for gitops#278–#281 via `gh pr list`.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01QTsvFFgo5mhLhLaQxW63Nn\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-26T12:10:19+02:00",
          "tree_id": "4b9c30df101d27d197f6b396045c4dec8842d054",
          "url": "https://github.com/laurigates/dotfiles/commit/9329946ddf5e31aed70712a342c2ef5f0f44c160"
        },
        "date": 1793009481296,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12374868300000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0017152340000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013677750000000003,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.012395869200000003,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8cf9a8c819435219a6af71166fd5e2a8c767a5ae",
          "message": "feat(zsh): add ghrr to tick Renovate rebase boxes from the terminal (#521)\n\n## What\n\n`ghrr` ticks Renovate's `<!-- rebase-check -->` box (\"If you want to\nrebase/retry this PR, check this box\") through `gh pr edit`, so mass\nrebase requests no longer need the browser.\n\n- `ghrr`: fzf multi-select of this repo's open PRs that still carry an\nunticked box (`^a` = all).\n- `ghrr 277 278`: those PRs directly; a PR without the box (not\nRenovate, or already ticked) is skipped with a note.\n- `ghrr -r`: also `gh workflow run renovate.yml` on\n`$GH_RENOVATE_RUNNER` (default `laurigates/gitops`). Without it, the box\nacts on the next scheduled run. That run covers every repo (~20 min,\nbilled), so it is opt-in.\n\nRegistered in the wrapper help tables, PR-number completion, and fzf-tab\npreview alongside the other `gh*` wrappers.\n\n## Verification\n\n- Live on laurigates/gitops: `ghrr 277` ticked the box (body now `- [x]\n<!-- rebase-check -->`); a rerun and a non-Renovate PR (#162) were\nskipped.\n- The picker's list query returned #278–#281 and excluded #277 (ticked)\nand #162. The fzf UI itself was not exercised (no TTY in the session).\n- `chezmoi execute-template | zsh -n` passes;\n`tests/test-gh-completion.sh` 18/18.\n\nIndependent of the ghsq fix PR; the two touch adjacent lines in the\nwrapper doc table, so the second to merge may need a trivial rebase.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01QTsvFFgo5mhLhLaQxW63Nn\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-26T10:15:06Z",
          "tree_id": "b4242be16f220ea4d042c2a423ec4c161955a11c",
          "url": "https://github.com/laurigates/dotfiles/commit/8cf9a8c819435219a6af71166fd5e2a8c767a5ae"
        },
        "date": 1793009766720,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11661961400000002,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015488960000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013090524,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0116757164,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e0ae003c1f73058e1f2912df25edaba7cd3736b3",
          "message": "chore(renovate): drop group:allNonMajor from the repo extends (#509)\n\n## What\n\nRemoves `group:allNonMajor` from `extends` in `renovate.json5`.\n\n## Why\n\nThe account-wide Renovate config in laurigates/gitops already applies\n`group:allNonMajor`. laurigates/gitops#298 moves the global presets to\n`globalExtends` and adds a rule that takes 0.x minor bumps out of\n`renovate/all-minor-patch` into their own approval-gated branch. A\nrepo's own `extends` resolves after the global packageRules, so the\n`group:allNonMajor` listed here would put those 0.x minors back into\n`all-minor-patch`. In scansift the same grouping bundled a breaking\nsharp 0.33 to 0.35 bump into its non-major PR (laurigates/scansift#72).\n\n## How\n\nOne line removed, plus a comment in its place saying why it stays out.\nThe preset still applies through the global config, both before and\nafter laurigates/gitops#298. Under the current gitops main config,\nglobal `extends` presets are prepended to this repo's `extends`. Under\n#298 they resolve into the global config.\n\nRenovate's resolved package rules, applied to synthetic updates\n(Renovate 43.288.0, the production runner's version):\n\n| Update | gitops#298, before this PR | gitops#298, after this PR |\n|---|---|---|\n| `shellcheck` 0.11.0 to 0.12.0 (mise), minor | `all-minor-patch`,\napproval true | its own `<upstream>-0.x` group, approval true |\n| `shellcheck` 0.11.0 to 0.11.1, patch | `all-minor-patch` |\n`all-minor-patch` |\n| `@anthropic-ai/claude-code` 2.1.306 to 2.2.0, minor |\n`all-minor-patch` | `all-minor-patch` |\n\nUnder the current gitops main config, all three rows read\n`all-minor-patch` with no approval, both before and after this PR.\n\nThis repo's own \"Automerge patch and minor updates\" rule still sets\n`automerge: true` on a 0.x minor. Once Lauri ticks it on the Dependency\nDashboard, the PR automerges when its checks pass.\n\n## Gates\n\n- `renovate-config-validator --strict` in repo mode: \"Config validated\nsuccessfully\". Control: an unknown key (`packageRulez`) gives \"Invalid\nconfiguration option\" and exit 1.\n- `renovate --platform=local --dry-run=lookup` before and after this\nchange, under both the gitops main config and the #298 config: the\nupdate and branch lists are identical in all four runs, 13 updates each.\nNothing currently pending is a 0.x minor, so the dry run shows only that\nnothing else moves. The table above comes from `applyPackageRules` on\nthe merged config, not from a live run.\n- Not run: a dry run with dashboard approval or branch creation. A\n`--dry-run=lookup` does not exercise either.\n\n## Merge notes\n\nCan merge before or after laurigates/gitops#298. Before #298 it changes\nnothing, as the identical dry runs above show.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-26T10:32:41Z",
          "tree_id": "0e5d4cb63aaa4f51713fad317fe44783ea3bf6bb",
          "url": "https://github.com/laurigates/dotfiles/commit/e0ae003c1f73058e1f2912df25edaba7cd3736b3"
        },
        "date": 1793010812009,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.07083623566666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011677712,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009820071999999999,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.008049283,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2610c09b72e9fa6eb1b7214b614bc795e6c0551d",
          "message": "ci: skip organize-stars while GH_STAR_TOKEN is missing and stop masking shellcheck in coverage (#510)\n\n## What\n\n- `organize-stars.yml` starts with a step that checks `GH_STAR_TOKEN`.\nWhen the secret is empty, the step emits a `::warning::` naming it and\nevery later step is skipped. Provisioning is tracked in #512.\n- `coverage.yml`'s \"Analyze shell scripts\" step now fails when\nshellcheck fails on any script. It previously reported every script as\npassing.\n\n## Why\n\n**organize-stars**: `GH_STAR_TOKEN` has never been created, so `gh api\nuser/starred` exits 4 and the weekly run on main is red\n(https://github.com/laurigates/dotfiles/actions/runs/39282372383).\nBefore #483 the same run was green with \"Found 0 repos to process\".\n\n**coverage**: the step tested `if shellcheck -f gcc \"$script\" 2>&1 | tee\nshellcheck.log`. The step shell is `bash -e` without pipefail, so the\n`if` saw tee's exit status.\nhttps://github.com/laurigates/dotfiles/actions/runs/39790279959 printed\n`./aliases.zsh:106:7: error: ... [SC2142]` and `./aliases.zsh:194:19:\nerror: ... [SC2068]`, then `Coverage: 100% (Color: brightgreen)`. 115\nruns in the audit window, 0 failures.\n\n## How\n\n- organize-stars: the guard writes `present=true|false` to\n`$GITHUB_OUTPUT`, and checkout, the organizer, the state commit and the\nlog upload all check it. Once the secret exists, the workflow runs as\nbefore.\n- coverage, for the case this change turns the job red:\n- Redirect instead of `| tee`, so the `if` tests shellcheck's own exit\nstatus.\n- Drop `*.zsh` from the `find`. shellcheck does not support zsh, and\n`aliases.zsh` was the only `.zsh` file in the set and the only failing\nfile.\n- End the step with `exit 1` and an `::error::` when `FAILED > 0`, and\nprint each failing script's shellcheck output.\n- Count every diagnostic level (`error|warning|note`) and replace `||\necho \"0\"`, which printed a second `0` when grep found nothing. That\nbranch was unreachable before this change.\n- The 42 remaining scripts are all in `lint:shell`'s set (`git ls-files\n'*.sh'`, 48 files), which the smoke Linters job already gates. Deleting\n`coverage.yml` would also remove the duplicate. This PR keeps the\nworkflow and fixes it; deletion is Lauri's call.\n\n## Gates\n\n- `actionlint` on both files: exit 0. Pre-commit hooks on commit,\nincluding `check CI GitHub API consumers are authenticated` and `Lint\nGitHub Actions workflow files`: passed.\n- `tests/test-organize-stars.sh` (42 checks),\n`tests/test-ci-github-api-auth.py` and `tests/test-ci-pins.sh`: PASS.\n- Coverage step, extracted from the workflow and run from the repo root\nwith shellcheck 0.11.0:\n  - New step on this tree: exit 0. All 42 `.sh` files pass.\n- New step with a planted script carrying SC2086 and SC2035 findings:\nexit 1, `::error::shellcheck failed on 1 of 43 script(s)`.\n  - Old step with the same planted script: exit 0.\n- Guard step, extracted from the workflow: `shellcheck -s bash` exit 0.\nRun under `bash -e`, it writes `present=false` and the warning when the\nsecret is empty, and `present=true` when it is set.\n\nRefs #512\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-26T10:48:48Z",
          "tree_id": "3a5a8f947ff3af490d3520a26ed83a85b0c3bcef",
          "url": "https://github.com/laurigates/dotfiles/commit/2610c09b72e9fa6eb1b7214b614bc795e6c0551d"
        },
        "date": 1793011780579,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12120738866666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015911378000000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012956252000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010992083,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9520ed2c9a9bd0188f36e59d0cb825ef82b0ed80",
          "message": "ci: review pull requests with the OpenCode reusable workflow (pilot) (#514)\n\n## What\n\nAdds `.github/workflows/opencode-review.yml`, a caller of\n`laurigates/.github`'s `reusable-opencode-review.yml@main`\n(laurigates/.github#99) on `pull_request` types `opened`, `synchronize`,\n`reopened` and `ready_for_review`. It passes `secrets: OPENCODE_API_KEY`\nand uses every input default, so the model is the reusable workflow's\ndefault free one.\n\nThis repo's default workflow permissions are `write`; the job grants\n`contents: read` and `pull-requests: write` explicitly anyway, so the\nscopes do not depend on that setting.\n\n## Why\n\nThis repo and loractl are the pilot for automatic PR review on a free\nOpenCode model. The rollout to the other repos waits for the first\nreview posted here or in loractl.\n\nIt replaces `claude-code-review.yml`, which is `disabled_manually` here\n(`gh api repos/laurigates/dotfiles/actions/workflows --paginate`), so\nthe two never review side by side. #511 deletes that file.\n\nWhat a PR here gets: a draft, a bot-authored PR, a bot push, a fork PR,\na PR whose every file is docs or a lockfile, and a diff over 2000\nchanged lines all skip with a notice. A missing or rejected\n`OPENCODE_API_KEY`, or a model OpenCode no longer lists, fails the check\nred. Otherwise one review is posted, with an inline comment per finding\non a diff line. Under this repo's default-branch ruleset\n(`required_review_thread_resolution: true`), each inline comment must be\nresolved before the PR can merge, auto-merge included.\n\n## Merge order\n\n1. laurigates/.github#99 merges first.\n2. laurigates/gitops#316 merges and is released, and the release's `tofu\napply` pushes `OPENCODE_API_KEY` to this repo.\n3. Then this PR.\n\nUntil step 1, this PR's `opencode-review.yml` run fails at startup\nbecause `reusable-opencode-review.yml` is not on `main` yet (run\n40171164536). A startup failure creates no check run, so the PR shows no\nred `opencode-review` check and its merge state is not blocked; the\nfailure is visible only in the Actions tab. Between steps 1 and 2 the\njob starts and fails red on the missing key.\n\n**Cutover signal:** the first OpenCode review (a `github-actions[bot]`\nreview whose body starts **OpenCode review** and ends with an\n`opencode-review:reviewed=` marker) posted on a human-authored PR that\nchanges more than workflow files, here or in loractl. That is the\ntrigger for laurigates/.github#100, the rollout to the other repos.\n\n## Verification\n\n- `actionlint` 1.7.12 on the new file: clean.\n- `git merge-tree` against every open PR in this repo: clean.\n- Startup run 40171164536: failure, as expected while the reusable is\nnot on `main`.\n- Not run: a review. It cannot run until the reusable is on `main` and\nthe key is applied.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-26T11:06:38Z",
          "tree_id": "91c061ea27b8998a509bf3bd5f7ce3d6687dddbd",
          "url": "https://github.com/laurigates/dotfiles/commit/9520ed2c9a9bd0188f36e59d0cb825ef82b0ed80"
        },
        "date": 1793012853456,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11616017533333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015503578,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013089199999999999,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0113331304,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ea995f92c6027f2c9f433a88985bdccd11648931",
          "message": "ci(claude): gate auto-fix on human actors and delete the disabled review workflow (#511)\n\n## What\n\n- `auto-fix-ci-failures.yml` skips Smoke failures started by a bot other\nthan `claude[bot]`/`claude`, and stops triggering on `main` completions.\n- `claude-code-review.yml` is deleted (separate commit).\n\n## Why\n\n**auto-fix**: the caller's `if:` checked only the failure and a PR. When\nSmoke failed on a Renovate PR, the reusable ran, and claude-code-action\nrefused the actor: `Workflow initiated by non-human actor:\nlaurigates-renovate (type: Bot)`\n(https://github.com/laurigates/dotfiles/actions/runs/35833478228). At\nthe pinned SHA, the reusable sets `allowed_bots: \"claude[bot],claude\"`.\nOf the 115 skipped runs in the audit window, 46 came from main pushes,\nwhich `pull_requests[0]` always skips.\n\n**claude-code-review**: `disabled_manually` since its last run on\n2026-04-12. It was later migrated to a `reusable-claude-review.yml`\ncaller that Renovate keeps bumping (#451, #467, #474) but that has never\nrun. It declares `pull_request: [opened, synchronize]` with no bot gate,\nand no issue tracks it. `@claude` mentions keep working through\n`claude.yml`.\n\n## How\n\n- The job condition gains the actor clause from\n`reusable-auto-fix.yml`'s example caller: `actor.type != 'Bot' ||\nactor.login == 'claude[bot]' || actor.login == 'claude'`. The existing\n`conclusion` and `pull_requests[0]` checks stay.\n- `on.workflow_run.branches-ignore: [main]` filters on the triggering\nrun's head branch, so main completions no longer create a run.\n- `private_dot_config/just/plugins.just` still lists\n`claude-code-review.yml` among the filenames its recipes scan in other\nrepos. That is unaffected.\n\n## Gates\n\n- `actionlint .github/workflows/auto-fix-ci-failures.yml`: exit 0.\nPre-commit hooks on commit: passed.\n- The auto-fix caller runs only on `workflow_run`, so no check on this\nPR exercises it. The first Smoke failure on a human PR after merge will.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-26T11:09:58Z",
          "tree_id": "66c36c872d86fc3964256fbeab11b36e72f1a1d5",
          "url": "https://github.com/laurigates/dotfiles/commit/ea995f92c6027f2c9f433a88985bdccd11648931"
        },
        "date": 1793013056370,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10339471833333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011999146,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010428262,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009287508000000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3528a682d2df134e275c0870029884fbf4dd7c0b",
          "message": "fix(chezmoi): capture target-side drift from Claude Code and mise (#522)\n\nResolves the drift prompts from `chezmoi apply`:\n\n- `exact_dot_claude/.chezmoiignore`: ignore new Claude Code runtime\nstate `daemon-auth-cooldown`, `daemon-auth-status.json`, `dev-mods/`.\n- `private_dot_config/git/ignore`: add `**/.claude/.cc-writes/`, which\nwas present on the target only.\n- `private_dot_config/mise/config.toml.tmpl`: replace `npm:opencode-ai`\n1.19.3 with `npm:@opencode/cli` 2.1.4 (`opencode-ai` latest is 1.19.4;\nthe `opencode` registry entry resolves to `npm:@opencode/cli`).\n\nVerified with `chezmoi --source <worktree> status`: the three `.claude`\nentries and `.config/git/ignore` no longer appear.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01K89idRM2Bc7R3oiaz3Mf8a\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-26T11:17:16Z",
          "tree_id": "e1af68f9f6739a433c1758fe8016b2844b1da666",
          "url": "https://github.com/laurigates/dotfiles/commit/3528a682d2df134e275c0870029884fbf4dd7c0b"
        },
        "date": 1793013506894,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12857740666666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015971576,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013920294000000003,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0123518036,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "distinct": true,
          "id": "31ad45501a6a07559e1fa4be6e45334932b80a8e",
          "message": "feat(just): add merge-method-rollout to add the caller to active repos\n\nDry run by default: lists every non-archived source repo of the owner with a\nPR merged in the last 90 days that lacks .github/workflows/merge-method.yml.\napply=true commits the caller to a ci/merge-method branch through the\ncontents API and opens a PR, skipping repos where that branch exists so a\nre-run resumes. Repo merge settings and the merge:* labels are gitops state\nand are deliberately not touched.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_019HRyi88qtUmT7BH6rKwUSb",
          "timestamp": "2026-10-26T15:16:53+02:00",
          "tree_id": "e97be2182f1ff5976c1a2def1edb7521b65cb14d",
          "url": "https://github.com/laurigates/dotfiles/commit/31ad45501a6a07559e1fa4be6e45334932b80a8e"
        },
        "date": 1793020677113,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11954031966666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015617806000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013214698,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011260122200000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "distinct": true,
          "id": "fe01ae7e853246dc5626497c6e04ae0843ff6b84",
          "message": "fix(zsh): enable bare glob qualifiers in _gh_merge_method\n\nClaude Code's shell, which also runs `!` commands, sets nobareglobqual, so\nthe (Nn) qualifier on the pr-merge-method.py glob was read as literal text.\nThe glob failed with \"no matches found\", and ghsq / ghrb / ghm fell back to\nthe merge:* label. Set bare_glob_qual function-locally.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD9CRWh2L98RviTXbaVw",
          "timestamp": "2026-10-27T10:06:04+02:00",
          "tree_id": "1417b769bb72f168e5211b11c9d4f8489ed04c51",
          "url": "https://github.com/laurigates/dotfiles/commit/fe01ae7e853246dc5626497c6e04ae0843ff6b84"
        },
        "date": 1793088428137,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11917704433333336,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015384542,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013026534,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010819605,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "055f18eafddfb679a87681bb13fef2867320b78a",
          "message": "docs(claude): rebuild after restoring a mutated file, not just after mutating it (#526)\n\nAdds a bullet to `validate-adversarial-constructions.md`. A `cp` restore\nusually lands in the same second as the mutant build, and make/CMake\ncompare one-second mtimes, so the object built from the mutant still\ncounts as current. The next run then reports the mutant's failure\nagainst restored source. The fix is to `touch` the restored file (or\nforce the target) before rebuilding.\n\nObserved three times in skullcaps-native on 2026-10-22. The edit was\nleft uncommitted in the main checkout by an earlier session and is moved\nhere unchanged.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99DhhasECZzSq8UdGn\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-27T12:34:26+02:00",
          "tree_id": "28fa1198f6588ea5cf3fb366f9d74e42fb937ed9",
          "url": "https://github.com/laurigates/dotfiles/commit/055f18eafddfb679a87681bb13fef2867320b78a"
        },
        "date": 1793097309671,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.08287851133333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0010478146,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009108572,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.007945628400000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "distinct": true,
          "id": "66fc53d12077ab77557d565dbdbfcf17a084101f",
          "message": "chore(nvim): update lazy-lock plugin pins\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD99DhhasECZzSq8UdGn",
          "timestamp": "2026-10-27T12:36:43+02:00",
          "tree_id": "3b8a59377fc731560d5b60e995c703eb9788573a",
          "url": "https://github.com/laurigates/dotfiles/commit/66fc53d12077ab77557d565dbdbfcf17a084101f"
        },
        "date": 1793097446666,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09406817566666666,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.001239611,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009856346000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011009608,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7f11ca9d1023cc2b3963081a827622a0aaf486f3",
          "message": "fix(chezmoi): ignore four new Claude Code runtime dirs under ~/.claude (#528)\n\n`chezmoi status` listed `.cc-writes/`, `bridge-spawn/`, `seed-admin/`\nand `ssh/` as pending deletions. `~/.claude` is an `exact_` dir and none\nof them were in `exact_dot_claude/.chezmoiignore`. #522 added\n`.cc-writes` to the git ignore only. All four are empty directories\ncreated this morning.\n\n`bridge-spawn`, `seed-admin` and `.cc-writes` appear as strings in the\nClaude Code 2.1.311 binary. `ssh` is too generic a string to find there;\nthe comment marks its writer as inferred from its creation alongside\n`seed-admin/`.\n\nVerified with `chezmoi --source <worktree> status`: none of the four\nentries remain.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99DhhasECZzSq8UdGn\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-27T12:39:07+02:00",
          "tree_id": "f84b4385e0e44262e267d986926ba700557ce053",
          "url": "https://github.com/laurigates/dotfiles/commit/7f11ca9d1023cc2b3963081a827622a0aaf486f3"
        },
        "date": 1793097594522,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.07259661866666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012915214,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010043898000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0102660952,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "713a6c78c9074a83a20f88aacb26d0de391d3b4c",
          "message": "fix(zsh): dispatch ghrr -r to the repo owner's Renovate runner (#534)\n\n`ghrr -r` always dispatched `laurigates/gitops` `renovate.yml`. Run in a\n`ForumViriumHelsinki` repo, it ticked the rebase box there and then\nstarted a full gitops run, which never scans FVH repos. Those PRs come\nfrom `fvh-renovate-bot`, run by `ForumViriumHelsinki/infrastructure`\n`renovate.yml`.\n\nThe runner is now picked from the current repo's owner:\n\n| Owner | Runner |\n|---|---|\n| `laurigates` | `laurigates/gitops` |\n| `ForumViriumHelsinki` | `ForumViriumHelsinki/infrastructure` |\n| anything else | no dispatch, message to set `GH_RENOVATE_RUNNER` |\n\n`GH_RENOVATE_RUNNER` still overrides the mapping.\n\nVerified by sourcing the rendered `ghrr` with a stubbed `gh` for all\nfour cases: each mapped owner dispatched to its runner, the unknown\nowner dispatched nothing, and the override won. `zsh -n` passes on the\nrendered `~/.zshrc`.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BXzMhX3oFG15DVshf\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-29T13:46:50+02:00",
          "tree_id": "de6a0d9a224c129711ffa26d36c8bc3840321290",
          "url": "https://github.com/laurigates/dotfiles/commit/713a6c78c9074a83a20f88aacb26d0de391d3b4c"
        },
        "date": 1793274472038,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12668014733333333,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015908604000000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013363794,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011397827199999998,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bac1b870ebb5913c77e8772d4c816b8660888d94",
          "message": "docs(claude): a time-series level names its aligner and resolution (#533)\n\nAdds one sentence to `communication.md` § Status Claims Point at\nEvidence: a level read off a time series names its aligner and\nresolution, because the max over a coarse bucket is a peak, not a level.\n\nThe case: in an fvh-data-pipe incident session, DB CPU from 3 h\n`ALIGN_MAX` buckets was reported as \"staying at ~65%\" after a deploy.\n15-minute `ALIGN_MEAN` showed it flat at 20–21% throughout, and the\nclaim was retracted before any issue was filed on it.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BHmbLzDhJ7J2WivHW\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-29T13:49:42+02:00",
          "tree_id": "9331185084925fb293f63ac7eb1198e046f52def",
          "url": "https://github.com/laurigates/dotfiles/commit/bac1b870ebb5913c77e8772d4c816b8660888d94"
        },
        "date": 1793274633557,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.07141294066666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011646084,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009806344000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0083569378,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7124bd2f596cfd5dbf4c13f3b730977944863882",
          "message": "fix(just): fail merge-method-rollout on misplaced named arguments (#530)\n\n`just` passes recipe arguments by position, so the documented `just -g\nmerge-method-rollout apply=true` set `owner` to `apply=true`. `gh repo\nlist` returned no repos, and the recipe printed `REPOS=0` and\n`STATUS=OK` without opening anything.\n\n- Exit 1 when the owner has no source repos, or when `apply` is neither\n`true` nor `false`.\n- The usage comment and the dry-run hint now show the positional form,\n`just -g merge-method-rollout laurigates 90 true`.\n\nChecked against this branch's `git.just`:\n\n| Invocation | Result |\n|---|---|\n| `merge-method-rollout apply=true` | rc=1, `no source repos for owner\n'apply=true' (arguments are positional: owner days apply)` |\n| `merge-method-rollout laurigates 90 yes` | rc=1, `apply must be true\nor false, got 'yes'` |\n| `merge-method-rollout` (dry run) | rc=0, `REPOS=49` |\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99DhhasECZzSq8UdGn\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-29T13:52:13+02:00",
          "tree_id": "bb1f6dc52589c4875d45706b3b56de022e376a2c",
          "url": "https://github.com/laurigates/dotfiles/commit/7124bd2f596cfd5dbf4c13f3b730977944863882"
        },
        "date": 1793274793907,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12503181300000002,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015834584,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013304940000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0114629546,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ebf840e1588543a2b941f03efe3c583f61acab1a",
          "message": "feat(just): add renovate-risk to write per-PR dossiers for risk review (#531)\n\n## What\n\nAdds the global recipe `just -g renovate-risk [out] [pattern] [owners]\n[authors] [jobs]`. It writes one markdown dossier per open Renovate PR\nwhose title matches `pattern` (default `(?i)security|vulnerab|cve`) into\n`out` (default `tmp/renovate-risk`). The recipe header in `justfile` and\nthe recipe list in `exact_dot_claude/CLAUDE.md` now name it.\n\nEach dossier holds:\n- whether the repo is archived or private;\n- the last commit on the default branch;\n- merge state and changed files;\n- every check with its conclusion;\n- the Renovate PR body: update table, release notes and advisories, with\nGitHub's truncation marker kept.\n\nPRs in archived repos go to `out/archived/`, because they cannot be\nmerged.\n\n## Why\n\n`renovate-triage` sorts PRs into SAFE and HOLD. The HOLD side, security\nPRs especially, still needs each PR's release notes, advisories and\nchecks read before anything merges. The dossiers are the input to that\nread. In the session that produced this, five Haiku `lean-reader` agents\nextracted CVEs and breaking changes from them verbatim, and the risk\nrating was done afterwards. The recipe only gathers; it makes no risk\njudgement.\n\n## Verification\n\n- On 2026-10-27 the session's prototype built dossiers for 41\nForumViriumHelsinki security PRs (14 in archived repos); 10 were merged\nas low risk afterwards.\n- `just --justfile private_dot_config/just/justfile renovate-risk <dir>\n\"(?i)security|vulnerab|cve\" ForumViriumHelsinki app/fvh-renovate-bot`\nfrom this branch gave `MATCHED=33 LIVE=19 ARCHIVED=14`. Diffed against\nthe prototype's file set: the 10 merged PRs are gone, and two new ones\nare present (FVHIoT-python#73, Spotted-Cesium-Viewer#47), opened by\nRenovate after CI resumed. 41 − 10 + 2 = 33.\n- With default arguments (both owners) it gave `MATCHED=72 LIVE=58\nARCHIVED=14`.\n- `just --list` parses the file and lists the recipe; the pre-commit\nhooks passed on the commit.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01LDMi9sT6VJh47Vur7G7cQ8\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-29T13:55:12+02:00",
          "tree_id": "fd180f7bade61abeb2174b04324a22e4036ff278",
          "url": "https://github.com/laurigates/dotfiles/commit/ebf840e1588543a2b941f03efe3c583f61acab1a"
        },
        "date": 1793274969103,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09533170366666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013509096000000004,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011347732,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009482345800000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "distinct": true,
          "id": "45bf06eee6097d9eb1be79c2f354fc1ce2441927",
          "message": "chore(mise): bump pi to 1.4.0\n\nA local `pi = \"latest\"` (aqua backend) had been added to this Mac's\nglobal mise config to get pi 1.4.0, but the pinned npm copy (1.3.0)\nstays ahead of it on PATH, so it never ran. Bump the existing pin\ninstead of adding a second backend; the next apply drops the local\nentry.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD9Cri25aUbmSpY3MgPJ",
          "timestamp": "2026-10-30T14:43:59+02:00",
          "tree_id": "2680526a17bc38c05efcf9c01cdde168c7e5777b",
          "url": "https://github.com/laurigates/dotfiles/commit/45bf06eee6097d9eb1be79c2f354fc1ce2441927"
        },
        "date": 1793364287518,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.085702543,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012965434000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011178262,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011547990000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0d01e65a9c877b09d29d5d345cabd7129dd97c77",
          "message": "fix(claude): keep computer-use.lock and uploads/ through chezmoi apply (#540)\n\nClaude Code writes `~/.claude/computer-use.lock` (`{sessionId, pid,\nacquiredAt}`) while a session holds the computer-use lock. Because\n`~/.claude` is an `exact_` directory, `chezmoi status` listed it as `\nD`: the next `chezmoi update` would have deleted it while the owning\nsession (pid 40962) was still running.\n\nThis adds it to the runtime files in `exact_dot_claude/.chezmoiignore`\nbeside `.update.lock`, and to the fixtures in\n`tests/test-claude-runtime-ignored.sh` (46 runtime entries survive;\ncanary deletion detected).\n\nSecond commit: `~/.claude/uploads/` (session attachments). On popos\n`chezmoi status` listed it as `AD`, so the next apply would have deleted\nit. Test now covers 47 entries.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9Cri25aUbmSpY3MgPJ\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-30T15:29:15+02:00",
          "tree_id": "6e179120408664748710443cfe574e1dec1c8a44",
          "url": "https://github.com/laurigates/dotfiles/commit/0d01e65a9c877b09d29d5d345cabd7129dd97c77"
        },
        "date": 1793367012255,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.15230299133333333,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.004184680200000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0030897544,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.013145255,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "00699de76e8a191f8d0603d16c6634aa0b534dc2",
          "message": "feat(claude): cloud-env bootstrap/check that fails loudly (#545)\n\nCloud setup scripts cannot read environment variables, so\n`chezmoi init --apply $GITHUB_USERNAME` ran as a bare `chezmoi init`\nthat applied nothing and exited 0.\n\n- cloud-env bootstrap/check: install missing commands, the\n  laurigates-claude-plugins marketplace and every enabled plugin at user\n  scope; check exits 1 on any gap.\n- plugins-install exits 1 on a failed install; cloud-env-check /\n  cloud-env-bootstrap just recipes.\n- .chezmoiignore: eight cloud-container files in ~/.claude that apply\n  would otherwise delete, including the setup-failure hook.\n- tests/test-cloud-env.sh (15 cases, bash 5 and 3.2); MISE_VERSION pinned\n  to the mise-action release.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD9DHqrfFhLLuY3VZFBv",
          "timestamp": "2026-10-30T16:53:53+02:00",
          "tree_id": "10c97c577cad8d228d672630960655a3c55b52cb",
          "url": "https://github.com/laurigates/dotfiles/commit/00699de76e8a191f8d0603d16c6634aa0b534dc2"
        },
        "date": 1793372086885,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12672066933333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015896562,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013467882000000003,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0110595626,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "aaab52ef49b6b20c1b973da41b50270df8196a8e",
          "message": "docs(claude): route disk-full-recovery to a per-platform skill (#541)\n\n`disk-full-recovery.md` sent every full-disk case to\n`macos-plugin:macos-disk-usage`, and `reclaim.sh` refuses to run on\nanything but Darwin, so on a Linux machine the rule had nowhere to point\nonce Bash worked again. It now routes by platform:\n\n- **macOS:** `macos-plugin:macos-disk-usage`, plus `just -g reclaim-dry`\n/ `reclaim`.\n- **Linux:** `linux-plugin:linux-disk-usage`, added in\nlaurigates/claude-plugins#3317.\n\nIt also corrects invariant 3. On a Linux workstation, `brew cleanup -s`\nleft 2.5 GB in `downloads/`, and `brew cleanup --prune=all -s` removed\nit.\n\nDepends on laurigates/claude-plugins#3317. Until that merges, the Linux\nskill name in this rule does not resolve.\n\n`just lint-docs`: `STATUS=OK`, `DANGLING_COUNT=0`. pre-commit passed.\n\nFollow-up, not done here: `reclaim.sh` has the same `brew cleanup -s`\nform (line 198) and refuses on Linux. A Linux path for it is a separate\nchange.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BHuXZpQfGpPZRXAp5\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-30T18:26:56+02:00",
          "tree_id": "5724b269e71ceb0d29f252cf48671dfa1cc03319",
          "url": "https://github.com/laurigates/dotfiles/commit/aaab52ef49b6b20c1b973da41b50270df8196a8e"
        },
        "date": 1793377673056,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12488457200000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0017236612,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0014713748,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.012228665400000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b917dfa0a80ede784385029b78bba5fabc1f8d29",
          "message": "fix(scripts): run reclaim.sh on Linux and prune all brew downloads (#546)\n\n`reclaim.sh` refused anything but Darwin, so `just -g reclaim` did\nnothing on a Linux workstation. This follows up laurigates/dotfiles#541.\n\n- **mtime lookup.** Lifting the guard alone would not have worked.\nDirectory mtimes were read with BSD `stat -f %m`, which GNU `stat` takes\nas \"filesystem status\". On Linux every artifact would have been skipped\nand the sweep would have reported nothing stale. A `dir_mtime` helper\nnow tries GNU `stat -c %Y` first and falls back to BSD.\n- **Homebrew.** The cache is measured at `$(brew --cache)/downloads` and\ncleaned with `brew cleanup --prune=all -s`. Plain `-s` left 2.5 GB of\ndownloads on the Linux machine. This changes macOS too: downloads for\ncurrent versions now go as well, and they re-download on the next\ninstall.\n- **npx.** `~/.npm/_npx` is purged; `npm cache clean --force` leaves it.\n\n## Verification\n\n- `tests/test-reclaim.sh` (new `test:reclaim` task, added to `test` and\nto `test-mise-tasks.sh`'s repo-task list) dry-runs against a scratch\nroot with a 2020 `target/` and a fresh one. It passes. Two mutations\neach fail their assertion:\n- mtime lookup restored to BSD-only: the 2020 dir disappears from the\nstale list.\n  - brew line reverted to plain `-s`: the brew check fails.\n- A dry run on the Linux workstation exited 0. It listed:\n  - a 592-day-old `.venv`;\n  - `~/.npm/_npx` at 448,052 KB;\n  - Homebrew at `~/.cache/Homebrew/downloads`.\n- shellcheck 0.11.0 is clean on the three changed scripts.\n- `tests/test-mise-tasks.sh`: 47 passed, 0 failed.\n- Not run on macOS by me; the BSD fallback is the code that ran there\nbefore.\n\nMerged `origin/main` into the branch to resolve a conflict with #545 in\n`.mise.toml`: the `test` task now depends on both `test:cloud-env` and\n`test:reclaim`. `test-reclaim.sh` and `test-mise-tasks.sh` (47 passed)\nre-run on the merge.\n\nWeekly unattended runs remain macOS-only (launchd plist); there is no\nsystemd timer.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BHuXZpQfGpPZRXAp5\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-30T18:33:07+02:00",
          "tree_id": "c845139a7a554d1579632dfb5628dfb76d918c79",
          "url": "https://github.com/laurigates/dotfiles/commit/b917dfa0a80ede784385029b78bba5fabc1f8d29"
        },
        "date": 1793378037239,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.08535762033333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013098840000000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010856098000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0115967428,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a9a0d675900ee6997ab437a55f1bd21aba4a5b1c",
          "message": "chore(claude): enable linux-plugin in the settings overlay (#547)\n\nEnables `linux-plugin@laurigates-claude-plugins` in\n`exact_dot_claude/modify_settings.json`. The plugin was added in\nlaurigates/claude-plugins#3317, now merged. Its `linux-disk-usage` skill\nis where `disk-full-recovery.md` sends Linux machines (#541). Without an\noverlay decision the plugin-audit SessionStart hook lists it as\nundecided, and it defaults off.\n\nVerification:\n- `echo '{}' | bash exact_dot_claude/modify_settings.json | jq\n'.enabledPlugins[\"linux-plugin@laurigates-claude-plugins\"]'` returns\n`true`.\n- `tests/test-claude-plugin-references.sh` passes after `claude plugin\nmarketplace update laurigates-claude-plugins`. Before the refresh it\nfailed, because the installed marketplace copy predated #3317's merge.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BHuXZpQfGpPZRXAp5\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-30T18:36:21+02:00",
          "tree_id": "e5b79d249fb5d96de31c1101e1c82f8f11cb23a4",
          "url": "https://github.com/laurigates/dotfiles/commit/a9a0d675900ee6997ab437a55f1bd21aba4a5b1c"
        },
        "date": 1793378227686,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.07665578966666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0020649732,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0025604601999999997,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.008406242000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "026bc98e47d2c20c6ca0b50ae2be06d2eac83891",
          "message": "docs(claude): say reclaim.sh runs on both platforms in disk-full-recovery (#548)\n\n#541 wrote that `reclaim.sh` refuses on anything but Darwin. #546 merged\nan hour later and made it run on Linux, so that sentence is now false.\n\nThe rule now lists `just -g reclaim-dry` / `reclaim` for both platforms.\nIt notes that only the weekly unattended run is macOS-only, because that\nrun is a launchd job.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BHuXZpQfGpPZRXAp5\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-10-30T18:40:13+02:00",
          "tree_id": "6c2238382644485e518d89585db4f4d085135ad4",
          "url": "https://github.com/laurigates/dotfiles/commit/026bc98e47d2c20c6ca0b50ae2be06d2eac83891"
        },
        "date": 1793378489489,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13977746366666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0017238561999999998,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0014017616,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.012123167,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a9a51503c5ef5f34bef4c19971854a250075194d",
          "message": "chore(deps): update GitHub Actions (#550)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n|---|---|---|---|---|\n| [Homebrew/actions](https://redirect.github.com/Homebrew/actions) | |\npatch | `2026.10.19.1` → `2026.10.26.1` | |\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.258` → `v1.0.264` | `v1.0.266` (+1) |\n| [laurigates/.github](https://redirect.github.com/laurigates/.github) |\naction | pinDigest | → `df99294` | |\n\n---\n\n### Release Notes\n\n<details>\n<summary>Homebrew/actions (Homebrew/actions)</summary>\n\n###\n[`v2026.10.26.1`](https://redirect.github.com/Homebrew/actions/releases/tag/2026.10.26.1)\n\n[Compare\nSource](https://redirect.github.com/Homebrew/actions/compare/2026.10.19.1...2026.10.26.1)\n\n##### What's Changed\n\n- Synchronize shared configuration by\n[@&#8203;BrewTestBot](https://redirect.github.com/BrewTestBot) in\n[#&#8203;954](https://redirect.github.com/Homebrew/actions/pull/954)\n- build(deps): bump the npm group with 4 updates by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;955](https://redirect.github.com/Homebrew/actions/pull/955)\n- build(deps): bump the github-actions group across 1 directory with 2\nupdates by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;956](https://redirect.github.com/Homebrew/actions/pull/956)\n\n**Full Changelog**:\n<https://github.com/Homebrew/actions/compare/2026.10.19.1...2026.10.26.1>\n\n</details>\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.264`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.264)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.263...v1.0.264)\n\n##### What's Changed\n\n- docs: use claude-plugins-official in plugin examples by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;1932](https://redirect.github.com/anthropics/claude-code-action/pull/1932)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.263...v1.0.264>\n\n###\n[`v1.0.263`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.263)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.262...v1.0.263)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.262...v1.0.263>\n\n###\n[`v1.0.262`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.262)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.261...v1.0.262)\n\n##### What's Changed\n\n- chore: bump Bun to 1.4.4 by\n[@&#8203;dylan-conway](https://redirect.github.com/dylan-conway) in\n[#&#8203;1916](https://redirect.github.com/anthropics/claude-code-action/pull/1916)\n\n##### New Contributors\n\n- [@&#8203;dylan-conway](https://redirect.github.com/dylan-conway) made\ntheir first contribution in\n[#&#8203;1916](https://redirect.github.com/anthropics/claude-code-action/pull/1916)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.261...v1.0.262>\n\n###\n[`v1.0.261`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.261)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.260...v1.0.261)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.260...v1.0.261>\n\n###\n[`v1.0.260`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.260)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.259...v1.0.260)\n\n##### What's Changed\n\n- Pin the PR version a run checks out by\n[@&#8203;OctavianGuzu](https://redirect.github.com/OctavianGuzu) in\n[#&#8203;1915](https://redirect.github.com/anthropics/claude-code-action/pull/1915)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.259...v1.0.260>\n\n###\n[`v1.0.259`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.259)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.258...v1.0.259)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.258...v1.0.259>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-31T08:32:54Z",
          "tree_id": "b9c22bf1d7b00f61ac46c7b2aa33eaa892720e3d",
          "url": "https://github.com/laurigates/dotfiles/commit/a9a51503c5ef5f34bef4c19971854a250075194d"
        },
        "date": 1793435632073,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12473578366666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015999661999999998,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013357686000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011573083000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "aea5ad4d44619e9c9d759f80b2157851dde254fd",
          "message": "chore(deps): update @anthropic-ai/claude-code to v2.1.312 (#549)\n\nThis PR contains the following updates:\n\n| Package | Change |\n[Age](https://docs.renovatebot.com/merge-confidence/) |\n[Confidence](https://docs.renovatebot.com/merge-confidence/) |\n|---|---|---|---|\n|\n[@anthropic-ai/claude-code](https://redirect.github.com/anthropics/claude-code)\n| `2.1.308` → `2.1.312` |\n![age](https://developer.mend.io/api/mc/badges/age/npm/@anthropic-ai%2fclaude-code/2.1.312?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/npm/@anthropic-ai%2fclaude-code/2.1.308/2.1.312?slim=true)\n|\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code\n(@&#8203;anthropic-ai/claude-code)</summary>\n\n###\n[`v2.1.312`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21312)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.311...v2.1.312)\n\n- Added `oidc.user_id_claim` to the Claude apps gateway, to identify\npeople by an id\\_token claim other than `sub`, such as Microsoft Entra\nID's `oid`\n- Added click to send: in fullscreen, clicking the \"to send now\" hint\nunder a queued message sends it right away, as its key does\n- Fixed managed settings and organization policy not being fetched for\nthe rest of the session after signing in from the VS Code extension\n- Fixed Claude overwriting a very large CLAUDE.md, rules file or\n@&#8203;-included file in a subdirectory after seeing only its start;\nWrite now asks Claude to read it all or edit in place\n- Fixed per-directory and `paths:` skills not being found after a Bash\n`cd` deeper into a git repository\n- Fixed a rare case where the first reply after resuming a session in\nthe terminal could be missing the next time the session was resumed\n- Fixed a command with an invalid name stopping all commands from\nloading, which could leave `claude -p` with no output\n- Fixed the Read tool sometimes failing on PDF pages with \"pdftoppm\nfailed: Could not write image\" when the clean-up of old session files\nran at the same time\n- Fixed the spinner, OpenTelemetry `effort` values and transcripts\nnaming a newly picked effort level during a task before the model\napplied it; they now show the level in force\n- Fixed the `/model` and `/effort` cache warning saying the re-read\nwaits for your next message; a change made while Claude is working can\ntrigger it sooner\n- Fixed some sessions showing as waiting on you when the last message\nonly mentioned items waiting on you mid-sentence\n- Fixed agent view restoring input text on the next launch after it was\ncleared with Ctrl+C just before exiting\n- Fixed agent view reopening in shell mode after exiting with Ctrl+D\nfrom an empty `!` input\n- Fixed vim mode `d`, `c` and `y` with a `gj` or `gk` count larger than\nthe lines left deleting or copying text; like Vim, they now only move\nthe cursor\n- Fixed `/verify` showing a long description meant for Claude in `/help`\nand the `/` command menu instead of a short one\n- Improved the prompt's effort indicator: a change made mid-task now\nsays it may wait for your next message, and the note clears when it no\nlonger applies\n- Improved WebFetch errors in cloud sessions: a host that does not\nresolve is now explained as possibly outside the allowed network\ndomains, so Claude names the host to allow\n- Changed Bedrock, Vertex, Foundry and Mantle to use the shorter system\nprompt for model names Claude Code doesn't recognize, such as custom\ndeployment names and inference profile ARNs, even when they front Sonnet\nor Haiku; set `CLAUDE_CODE_SIMPLE_SYSTEM_PROMPT=0` to keep the full\nprompt\n- Changed automatic model switches after a flagged message to also cover\nmodel names Claude Code doesn't recognize, such as custom deployment\nnames; set `CLAUDE_CODE_DISABLE_REFUSAL_FALLBACK=1` to turn them off\n- Changed usage limit messages to call the 5-hour window the \"5-hour\nlimit\" instead of the \"session limit\"\n- Changed cloud sessions started from the CLI to get their names and\nbranch names from the server\n- Changed prompt and agent hooks to run at most 24 at a time per\nsession, sub-agents included, plus at most 12 that have waited longer\nthan their event's timeout; a `timeout` under 1 second now counts as 1\nsecond\n- Changed a subagent's `autoCompactWindow` to lower the window set by\n`CLAUDE_CODE_AUTO_COMPACT_WINDOW`, where it had no effect before; it\nstill never raises that window\n- Changed OpenTelemetry `mcp_server.name` to report the real name of\nfixed-URL remote MCP servers declared by plugins from the official\nAnthropic marketplace, instead of `custom`\n- Changed Claude Code to stop sending the `claude_code.safety_event`\nOpenTelemetry event\n- \\[VSCode] Fixed sessions ending on a bare exit code when your\norganization's settings couldn't be loaded or were refused at startup;\nthe tab now says why and offers Retry or Sign in again\n- \\[VSCode] Changed usage limit resets to show a clock time (\"Resets at\n3:10 PM\") and to say \"5-hour limit\"\n- \\[Cloud sessions] Added an effort level to the model picker when you\ncreate or edit a routine that runs in the cloud\n- \\[Cloud sessions] Added a Bash editor with colors, line numbers and a\nCopy button to the setup script box in cloud environment settings\n- \\[Cloud sessions] Improved the step shown when Claude adds a\nrepository to a cloud session: opening it now shows a short table of\nwhat happened instead of raw JSON\n- \\[Cloud sessions] Fixed resending an unchanged message after a failed\nsend in a cloud session sometimes running it twice\n- \\[Cloud sessions] Fixed a failed cloud environment creation showing\nits error only as a toast outside the open dialog; it now appears inside\nthe dialog\n- \\[Cloud sessions] Fixed Edit in a routine's menu on the Routines page\ngoing to the routine's page without opening its edit dialog\n- \\[Remote Control] Fixed an unarchived Remote Control session showing\nas working until a computer reconnected; it now shows as idle\n- \\[Claude Tag] Improved Claude Tag's retry notice in Slack to name the\nmodel in use, or say rate limits were hit, instead of a generic API\nerror\n- \\[Claude Tag] Fixed a Claude Tag channel's on/off switch and agent\nsettings falling back to workspace defaults when an older private Slack\nchannel goes public and gets a new ID\n- \\[Claude Tag] Fixed Claude in Slack not replying in channels whose\nenvironment has network access set to None\n- \\[Claude Tag] Fixed Claude in Slack sometimes posting a file in the\nwrong thread when it was answering in another thread of the same channel\n- \\[Code Review] Fixed Code Review reviewing an outdated commit, or none\nat all, when GitHub delivered a push event late; it now reviews the pull\nrequest's current commit\n\n###\n[`v2.1.311`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21311)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.310...v2.1.311)\n\n- Added `--hold-idle-file` and `--max-hold-min` to `self-hosted-runner`,\nto keep an idle session while your host reports processes it left\nrunning\n- Added a tip for the Explanatory output style, shown when you ask\nClaude for explanations\n- Fixed long freezes at startup and after reading or editing files when\na CLAUDE.md file holds a very long list item\n- Fixed interrupting Claude not taking effect until a timeout while an\nMCP server had not answered a resource read or a skill was still\ndownloading\n- Fixed standard-context sessions stopping with \"Usage credits required\nfor 1M context\" when a request ran over 200K tokens; Claude Code now\ncompacts the conversation and continues\n- Fixed Write and Edit stalling for up to 5 seconds after they ran, and\nreporting 0 lines changed, when changing thousands of lines in a file\n- Fixed subagents being unable to use MCP tools from servers that finish\nconnecting after the subagent starts\n- Fixed Claude seeing stale MEMORY.md and CLAUDE.md content right after\nautomatic compaction when those files were edited earlier in the session\n- Fixed `claude -p` and SDK sessions saving transcript messages out of\norder or keeping messages that were taken back\n- Fixed `SubagentStop` hooks running about twice a minute for each\nrunning subagent instead of once when it finishes\n- Fixed the @&#8203; file picker ignoring `.ignore`/`.rgignore` negation\nrules that re-include git-ignored files\n- Fixed a subagent's isolated worktree being removed while a background\nsubagent it started was still working in it\n- Fixed background agents in auto mode that wait on their own shells\nstarting a new main conversation turn on every wake\n- Fixed the Bash tool description claiming the working directory always\npersists between calls\n- Fixed the environment block naming a shell commands don't run in, such\nas fish when the Bash tool uses zsh\n- Fixed `claude mcp add`, `claude mcp remove` and `/mcp` naming the\ncurrent folder instead of the project entry in `~/.claude.json` that\nholds a local-scope server when run below a repository root\n- Fixed `claude mcp list` and `claude mcp get` showing the error code\ntwice on failed-connection lines (for example `ENOENT: ENOENT: …`)\n- Fixed Remote Control sessions staying on \"Connecting\" for about two\nminutes when a network proxy blocks a startup request\n- Fixed messages that Claude sends to a cloud or Remote Control session\nappearing as your own message in the Claude mobile apps\n- Fixed Claude not being told the cause when a file attached to a\nmessage sent over Remote Control or to a cloud session could not be\nsaved because the disk was full, or that a message's attachments past\nthe first 20 were left out\n- Fixed WebFetch and WebSearch hanging on a stalled response in Cowork\ncloud sessions; an unfinished request now fails after 300 seconds\n- Fixed a background session that crashed between turns not being\nrestarted while it was attached, pinned, or had a scheduled task or\nwake-up set\n- Fixed the \"background service did not respond\" error suggesting the\ndisabled `claude daemon restart`; it now suggests `claude daemon stop\n--any` and says it ends background sessions\n- Fixed `claude respawn <id>` starting the background service before\nreporting that no background session matches the id\n- Fixed `/effort` not warning about a prompt cache miss in plan mode\nwhen the plan model differs from the session model\n- Fixed `/ide` saying the VS Code extension was installed before the\ninstall finished or when it failed\n- Fixed the Write tool's file preview skipping rows and miscounting\nhidden lines when a line is wider than the terminal\n- Fixed ↑ in an agent's chat tab recalling a message that was still\nwaiting to be delivered, so resending it sent a second copy\n- Fixed Cowork cloud sessions losing their connectors and most tools\nafter a restart when a plugin or your settings named an `agent`; Cowork\ncloud sessions now ignore that setting\n- Fixed agent teams sessions showing an empty task list when coming back\nwith `--resume`, `--continue`, `/resume` or `--session-id`, including\nafter `/clear` or a crash, and `/branch` writing to the original\nsession's list\n- Fixed pasting text that mentions an image file, such as `! open\n/tmp/shot.png` or `/review look at /tmp/shot.png`, attaching the image\nand dropping its path from the prompt\n- Fixed the feedback draft card showing its 1/2/0 and Esc shortcuts\nwhile the prompt has text, when those keys act on the prompt instead of\nthe card\n- Fixed a lone backslash in quotes or brackets, like `\"\\\"` or `(\\)`,\ndisappearing from Claude's responses\n- Fixed agent teammates compacting their history when `DISABLE_COMPACT`\nis set\n- Fixed the rewind menu offering \"Summarize from here\" and \"Summarize up\nto here\" when `DISABLE_COMPACT` is set\n- Fixed a finished `/code-review`, or another skill that runs in a\nsub-agent, running a second time when a cloud or background session\nrestarts\n- Fixed long hidden thinking being cut off as idle on Google Vertex AI,\nMicrosoft Foundry and Claude Platform on AWS, where the endpoint sends\nthinking progress updates\n- Fixed `/ide` saying it had installed the JetBrains plugin when nothing\nwas installed\n- Fixed Claude Pro and Max subscribers being told to ask their admin\nwhen their subscription can't be used; the message now points to billing\nsettings\n- Fixed the diff pane opening by itself after an edit in wide fullscreen\nterminals when it had nothing to show\n- Fixed `/mcp` showing a remote server as failed after \"Clear\nauthentication\" when the server works without sign-in\n- Fixed `/mcp` showing \"authenticated\" for a remote server that Claude\nCode sends no credentials to\n- Fixed a `--plugin-dir` folder of plugins loading as one plugin when an\nempty `.mcp.json` was at its top\n- Fixed `/usage` never showing large prompt-cache misses under \"What's\ncontributing to your limits usage?\"\n- Fixed status line links staying plain text in background sessions\nafter you open them from a terminal that supports links\n- Fixed the /rewind confirmation saying the conversation \"will be\nforked\" when the later messages are removed from the conversation\n- Fixed the /rewind warning that wrongly said manual and Bash edits are\nnever affected by a code restore\n- Fixed plan approval in screen reader mode sending feedback you had\ndismissed with Escape\n- Fixed Claude Code retrying requests the API marked not to retry, which\ncould hold a turn for minutes or, in unattended retry mode\n(`CLAUDE_CODE_RETRY_WATCHDOG`), indefinitely\n- Linux: Fixed sandboxed Bash commands failing with `bwrap: Can't create\nfile` when a `--plugin-dir` folder was also an added directory and\n`permissions.blockReadsOutsideWorkingDirectories` was on\n- Self-hosted runner: Fixed a session failing to start when a rate limit\n(HTTP 429, or a git wrapper that exits 75) blocks an added read-only\nrepository; it now starts without that repository\n- Improved startup time for Pro and Max accounts by skipping two network\nrequests on launches within an hour of the last check\n- Improved `/teleport` and `claude --teleport` to warn when a compacted\ncloud session loads from its last compaction, so the messages it\nsummarized aren't in the local copy\n- Improved the messages shown when a background session's process exits:\nthey no longer promise a restart that isn't coming, and they say how to\nresume the session\n- Improved artifacts with several views: Claude now routes each view on\nthe link's `#name` and no longer says the address bar stays the same as\nyou switch views\n- Improved shell commands that reach their timeout: the result now shows\nthe output so far and says the command is still running in the\nbackground\n- Improved compaction: when the model's reply has no summary in it,\nClaude Code now usually asks for the summary once more before it\nreplaces the conversation\n- Improved the Artifact tool's choice between a page and a document:\nexplainers and visual or interactive work become artifact pages;\ndocuments are for writing people keep editing or pass around\n- Improved startup time for launches whose only arguments are options\nand their values, such as `claude --model opus`\n- Improved the \"Connection dropped\" API error: it now says where to look\nfirst (the proxy or gateway in use, else VPN or firewall; Anthropic API\nonly, Bedrock, Vertex and Foundry are unchanged)\n- Improved screen reader mode: deleting a rule in /permissions says\n\"Deleted allow rule …\" right away\n- Improved the message shown when a pasted sign-in code is refused: it\nnow says the code may have expired or been used, and to sign in again\n- Improved Slack connector sends: Claude now checks a channel's topic\nfor posting rules before messaging a channel you didn't name\n- Improved screen reader mode: Claude's questions are listed as\n\"Questions: Color (answered), Pages\", without arrows or symbols\n- Changed `ultrathink` in the interactive terminal to run its turn at\nxhigh effort on Opus 5.5, Sonnet 5.5, Haiku 5.5 and Fable 5.1 through\nAnthropic's API; typed while Claude is working, it raises the rest of\nthat turn\n- Changed the `ultrathink` rainbow to appear only where the keyword can\nraise effort, and not when the word is quoted or part of a file path\n- Changed Ctrl+D in agent view to match the prompt: on an empty input,\npressing it twice exits\n- Changed `--output-format json` and `stream-json` output to write DEL,\nC1 control and Unicode format characters inside strings as `\\uXXXX`\nescapes; parsed values are unchanged\n- Changed model names and IDs to drop the `[1m]` suffix and its label on\nmodels where the suffix has no effect; the suffix is still accepted\n- Changed startup warnings about permission rules in settings files to\nshow once per user until the rule changes\n- Changed `/code-review` to tell Claude to put the effort level first\nand use max only when asked\n- Changed `DISABLE_COMPACT` in settings files and in a mod's `$.env.set`\nso they can only turn compaction off, not back on\n- Changed Claude Code on Bedrock, Mantle, Vertex, and Foundry to load\nmodel settings from a signed file on downloads.claude.ai; set\nCLAUDE\\_CODE\\_MODEL\\_CATALOG=off to turn this off\n- Changed sessions that set `CLAUDE_CODE_SYNC_SKILLS` with feature-flag\nfetching off to reuse a claude.ai skills list up to 10 minutes old that\nanother session on the machine fetched\n- Changed clicks on scrollbar arrows and bars in fullscreen lists to act\nwhen the mouse button is released, so moving off the scrollbar before\nletting go cancels the click\n- Changed `claude purge` to say it deletes data only on this computer,\nnot anything stored by Anthropic\n- \\[VSCode] Added syntax coloring to code blocks in Claude's replies, in\nlight, dark and high contrast dark themes\n- \\[VSCode] Added a \"Running UserPromptSubmit hooks\" spinner status and\nscreen reader announcement for slow UserPromptSubmit hooks\n- \\[VSCode] Fixed custom skills and custom slash commands sent from the\nVS Code or JetBrains panel leaving out the open file or selected lines\nthat ordinary messages include\n([#&#8203;102799](https://redirect.github.com/anthropics/claude-code/issues/102799))\n- \\[VSCode] Fixed the extension host freezing while the login shell ran\nits start-up files to read PATH on macOS and Linux\n- \\[VSCode] Fixed clicking an image in a tool result, or closing its\npreview, also opening the result's text in an editor tab\n- \\[VSCode] Fixed voice dictation continuing to record after a message\nwas sent with the Send button; sending now stops dictation first, as\npressing Enter already did\n- \\[VSCode] Changed the extension to start Claude Code sessions with\n`DISABLE_TELEMETRY` set while VS Code's telemetry setting is off, so\nthey send no usage metrics or error reports and fetch no feature flags\n- \\[VSCode] Changed the session list side bar to load Web sessions when\nthe Web tab is first opened, not at startup\n- \\[Cloud sessions] Fixed routines in Anthropic-hosted environments\nstaying locked after their owner left the organization and rejoined; the\nowner can now turn them back on\n- \\[Cloud sessions] Fixed a failed routine API token delete or\nregenerate showing nothing if the edit dialog had already closed; it now\nshows an error toast\n- \\[Cloud sessions] Fixed cloud environment dialogs, including the admin\ndialog, accepting duplicate names; they now refuse a name another listed\nenvironment already has\n- \\[Claude Tag] Added a Skills view to Claude Tag analytics showing how\noften Claude runs each attached skill in Slack channels and which go\nunused, with Usage links in admin settings\n- \\[Claude Tag] Improved Claude Tag routines that run in a new session:\na run with nothing to report can now end without posting a throwaway\nmessage to the channel\n- \\[Claude Tag] Changed Claude Tag admin settings to show a lock instead\nof # for private Slack channels that your own Slack account can see\n- \\[Code Review] Improved Code Review's check run to say no further\nautomatic review will start when the model still can't analyze a change\non the automatic retry\n- \\[Code Review] Improved Code Review reliability: a review whose\nsession fails to start because of a transient server fault is now\nretried once automatically, and its check run says so\n\n###\n[`v2.1.310`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21310)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.309...v2.1.310)\n\n- Added the Monitor tool and plugin monitors on Bedrock, Vertex, and\nFoundry, and when telemetry or nonessential traffic is disabled; long\nforeground sleeps are now blocked there too\n- Fixed requests failing behind some gateways and compatible servers\nthat reject the `effort-2025-11-24` beta value or mid-conversation\nsystem messages; Claude Code now retries without them\n- Fixed background cleanup deleting some recent files, such as pasted\nimages, when `cleanupPeriodDays` is set to a very large value\n- Fixed compaction after a \"Prompt is too long\" error keeping too much\nof a conversation with dense text, such as base64 or SVG, so the next\nrequest could fail again\n- Fixed file read permission prompts not showing where a symbolic link\nleads\n- Fixed a question's auto-continue timeout firing the moment the\nexternal editor closed after a long edit\n- Windows: Fixed PreToolUse and PermissionRequest hooks letting a tool\ncall through when Git Bash is missing and the hook's command is only\nquoted strings, such as a quoted path\n- Improved auto mode's prompt before the first read outside the working\ndirectories: it now says when blocking those reads makes shell commands\nask for permission\n- Improved memory use of non-interactive sessions (`-p`, Agent SDK)\nduring compaction when the transcript file is very large\n- Improved a mod's `Image` to draw inside tmux with `allow-passthrough`\nand `focus-events` on, in kitty, Ghostty, and iTerm2 3.5+ with\nfullscreen rendering, where it showed only its `alt` text\n- Linux: Improved `/sandbox` and the sandbox startup warning to name\nUbuntu's AppArmor restriction on user namespaces, and how to lift it,\nwhen it keeps bubblewrap from starting the sandbox\n- Changed the error for an MCP tool call that times out in a\nnon-interactive session while the server's elicitation is unanswered: it\nnow tells Claude that no answer came and not to repeat the call\n- \\[VSCode] Fixed pressing Enter on the plan review card's \"Send\nfeedback and keep planning\" button approving the plan instead of sending\nyour comments back\n- \\[VSCode] Fixed the panel showing \"Something went wrong\" after \"Switch\nbranch & continue\" on a cloud session opened from Session history's Web\ntab\n- \\[Cloud sessions] Added Claude Code cloud sessions and Remote Control\npermissions to Enterprise custom roles, so Owners can control access to\neach by role\n- \\[Cloud sessions] Added a Choose file button to load a cloud\nenvironment's setup script from a file\n- \\[Cloud sessions] Fixed failed saves and archives in the cloud\nenvironment edit dialog showing no error inside the dialog\n- \\[Cloud sessions] Fixed failed routine API token actions showing only\na toast; the error now appears in the routine edit dialog\n- \\[Cloud sessions] Improved the session start checklist to show a cloud\nenvironment's setup script output in a scrolling box\n- \\[Cloud sessions] Changed turning on Cloud sessions or Remote Control\nin admin settings to ask for confirmation and list the custom roles that\nhave that permission\n- \\[Cloud sessions] Changed the cloud environment dialog to open network\naccess, setup script and environment variables from rows instead of\nlisting every editor at once\n- \\[Claude Tag] Fixed Claude Tag treating `!` commands such as\n`!restart` and `!help` as ordinary messages when sent in bold, italic or\nstrikethrough\n- \\[Claude Tag] Fixed Claude Tag admin channel and workspace pages being\nreplaced by a load error when a background refresh of the bundle list\nfails\n- \\[Claude Tag] Fixed Claude Tag's spend limits page in admin settings\nreporting that no channels match a filter while channel names are still\nloading\n- \\[Code Review] Fixed the Code Review admin section hiding its\nrepositories and switches after a failed refresh of the repository list\n- \\[Code Review] Improved the Code Review admin section to retry the\nfirst load and show one Try again banner when it still fails\n\n###\n[`v2.1.309`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21309)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.308...v2.1.309)\n\n- Fixed sandboxed Bash commands on macOS and Linux running the shell's\nstartup files outside the sandbox before each command\n- Fixed macOS sandbox `denyWrite` glob patterns not applying at a path's\nreal location when the pattern's folder is reached through a symlink\n- Fixed sandboxed commands and auto-accepted edits being able to modify\nthe MCP config file passed with `--mcp-config`\n- Fixed a disabled MCP server being reconnected by a later permission\nprompt in print and SDK sessions\n- Fixed the Bash permission check trusting a variable set by a command\nwhose redirect can fail to open\n- Fixed Bash permission checks not prompting for some compound commands\nthat change directory before running git when the `cd` is wrapped or\nprefixed, as they do for a plain `cd`\n- Fixed an `Edit(path)` deny rule not blocking a Bash redirect to that\npath in some commands that also held a subshell\n- Fixed worktree-isolated sessions accepting some locale-prefixed\ncommands the isolation guard should refuse\n- Fixed worktree-isolated sessions on zsh accepting some arithmetic\ncommands that the isolation guard should refuse\n- Fixed worktrees and branch checkouts that Claude Code creates so they\nignore git replace refs, as its other git operations already do\n- Fixed profile store write protection not applying when the config\ndirectory is reached through a symlink\n- Fixed sessions compacting repeatedly after reading files under a very\nlarge nested CLAUDE.md; a nested CLAUDE.md over the size limit now loads\nonly its start\n- Fixed ctrl+enter (send now) only queuing a message when pressed before\nthe response had started, and restarting a prompt's hooks while leaving\nthe message queued when pressed while those hooks were running\n- Fixed key-bound slash commands running in the shell from `!` mode\n- Fixed ctrl+o not showing messages from other agents and sessions that\nare still waiting to be delivered; they now appear in full under the\ntranscript, marked as waiting\n- Fixed long tool output previews being cut through an emoji, leaving\nsession transcripts that `jq` could not parse\n- Fixed Read reporting \"File does not exist\" for PDF page ranges in\nLinux sandboxes that share the parent's `/proc`\n- Fixed messages from a Claude Desktop-hosted session sometimes being\nlost when its connection refreshed\n- Fixed features missing from Claude Code sessions in the Claude desktop\napp when the terminal on the same computer was signed in to a different\naccount or organization\n- Fixed the `claude remote-control` status line showing `HEAD` as the\nbranch for a folder that is not in a git repository\n- Fixed split-pane agent teammates not inheriting the tool deny and\n`--tools` rules given on the leader's command line\n- Fixed sessions renamed with `/rename` appearing to other sessions\nunder a generated name after a VS Code window reload or a\nnon-interactive `--resume`\n- Fixed the `/rewind` list showing \"No code changes\" for a turn that\nchanged checkpointed files through `/code-review --fix`, a subagent or a\nshell command\n- Fixed `/privacy-settings` showing an out-of-date \"Help improve our AI\nmodels\" value; it now also says when the setting can't be fetched\n- Fixed feedback saying \"try again later\" when your organization does\nnot accept feedback; it now shows the server's reason and where to\nreport a bug\n- Fixed oversized /feedback reports failing instead of being resent\nwithout the transcript\n- Fixed a skill in an `--add-dir` folder being unreachable when another\nskill already held its name; it is now offered as `<folder>:<name>`\n- Fixed `/verify` and `/code-review` not finding a nested package's own\nskill when its files were changed from the shell\n- Fixed the /claude-api skill saying that `ant beta:worker poll\n--on-work` passes trace context to the command\n- Fixed the /claude-api skill's C# tracing setup missing spans from the\ncloud platform clients\n- Fixed the /claude-api skill saying that API spans for requests to\nClaude Platform on AWS can't join the caller's trace\n- Fixed hooks that run in PowerShell not blocking when the hook's\nprogram exits with code 2, and on Windows `PreToolUse` and\n`PermissionRequest` hooks with `\"shell\": \"powershell\"` failing open when\nGit for Windows isn't installed\n- Fixed a mod's `turn.step` hook that names a model by alias, such as\n`haiku`, failing every request with a model error: the alias now\nresolves to its model\n- Fixed plugins and skills synced from claude.ai being removed,\nsometimes mid-session, after a disk read error\n- Fixed artifact publishes and updates being refused for some ordinary\npages, such as pages with certain minified scripts or artifacts Claude\ncould not read first\n- Fixed Claude asking for permission on each artifact update for the\nrest of a turn after the conversation was compacted in that turn\n- Fixed fine-grained tool streaming staying off on Amazon Bedrock when\n`ANTHROPIC_BEDROCK_BASE_URL` is set to the default\n`bedrock-runtime.<region>.amazonaws.com` endpoint\n- Fixed the \"Waiting for API response\" hint flickering behind gateways\nthat send only keepalive pings: routes off Anthropic's backend now wait\n45 seconds\n- Fixed Claude notifying unrelated GitHub users by writing role names\nand placeholders as mentions in PRs, issues and comments\n- Linux: Fixed sandbox write denies lifting when a background command\noutlived the session\n- Windows: Fixed PowerShell permission checks auto-approving some\n`Set-Location` or `cd` commands that target the current directory and\ncarry extra arguments; these now prompt for approval\n- macOS: Fixed the \"Install Command Line Developer Tools\" dialog opening\neach time Claude Code starts on a Mac without Xcode or the Command Line\nTools\n- Self-hosted runner: Fixed `--startup-timeout-min` stopping a session\nwhose first prompt, such as `/code-review`, was still working in a\nsubagent; a frozen process is still stopped\n- Improved the speed of many git commands Claude Code runs for itself on\nWindows; on every platform, errors from those commands now show in\nEnglish even when git is set to another language\n- Improved the error when a hooks module is nested too deep to load: it\nnow names the file instead of showing a bare stack-overflow message\n- Improved disk-full handling: a Bash command cut off by a full disk now\nsays so and names the folder to free up, and starting on a full temp\nvolume prints a clear message, not a raw ENOSPC error\n- Improved the /claude-api skill to offer API tracing alongside SDK\ntracing when asked to add OpenTelemetry\n- Improved the /claude-api skill to check the live docs before saying a\nfeature is unsupported\n- Self-hosted runner: Improved sessions that move to a new runner:\nClaude now sees the tool call that was interrupted, marked as outcome\nunknown\n- Updated the bundled dataviz skill to accept APCA as a text-contrast\nmeasure (keeping WCAG 2 ratios where AA conformance is required), add an\n`apca(text, background)` function to its palette validator scripts, and\nsay whether a label inside a colored chart fill should be white or\nnear-black\n- Updated the /claude-api skill: service account keys and Workload\nIdentity Federation tokens can now manage OpenTelemetry destinations\n- Changed `sed -i` to get the standard Bash prompt and run as written,\nnot a simulated file-edit preview; like other Bash edits, it is no\nlonger restored by `/rewind`\n- Changed `claude ultrareview` to require workspace trust: it asks on a\nterminal, else refuses; scripts pass `--trust-workspace`, which takes no\nvalue (put a PR number or base branch before it), or set\n`CLAUDE_CODE_DISABLE_ULTRAREVIEW_TRUST_CHECK=1`\n- Changed the dangerous `rm` and `rmdir` prompt in bypass permissions\nmode in the Desktop app and VS Code to deny the command at once with a\nrewrite hint, so unattended sessions keep going\n- Changed commands the settings exclude from the sandbox to ask before\nwriting to its write-list paths while the sandbox is enabled but cannot\nrun; the unsandboxed fallback is refused there\n- Changed worktree creation and reuse so git no longer fetches objects\non demand, in ordinary clones and in partial clones with a Bash sandbox\nconfigured; such a partial clone fetches them first\n- Changed the `/claude-api` skill to build Managed Agents subagent teams\non `multiagent_20261001` with dynamic workflows on by default, instead\nof `coordinator`\n- \\[VSCode] Added a log warning that says what to do when dictation or\nthe extension's own requests fail certificate verification, such as\nbehind a TLS-inspecting proxy\n- \\[VSCode] Fixed the Claude panel staying blank after the editor cached\nan incomplete copy of its files; it now recovers by itself, or says what\nwent wrong and how to fix it\n- \\[VSCode] Fixed Session history filling up with empty \"Untitled\"\nsessions each time you start a new session without sending a message\n- \\[VSCode] Fixed long slash-command messages such as `/goal` filling\nthe chat panel; they now fold behind Show more like other prompts\n([#&#8203;97469](https://redirect.github.com/anthropics/claude-code/issues/97469))\n- \\[VSCode] Fixed long messages not folding behind Show more after the\nchat panel is made narrower\n- \\[VSCode] Fixed Ctrl+J in the chat input always inserting a newline:\nit is now left to VS Code and the OS when \"ctrl+j\" is set to null in the\nChat context of \\~/.claude/keybindings.json\n- \\[VSCode] Fixed a mod's \"From the … plugin\" label above the prompt\nbeing drawn over the slash command and @&#8203;-mention menus\n([#&#8203;102981](https://redirect.github.com/anthropics/claude-code/issues/102981))\n- \\[VSCode] Fixed an empty list item, paragraph or code block, and list\nitems renumbered from 1, when pasting copied LaTeX math\n- \\[VSCode] Fixed the feedback error showing only an HTTP status when\nyour organization does not accept feedback\n- \\[VSCode] Improved Edit and Write speed in the chat panel: the wait\nfor new problems after each edit is now 0.75 seconds in most cases, down\nfrom 1 to 1.5 seconds\n- \\[Cloud sessions] Fixed the Add connector list in routine forms saying\nno connectors were available while they were still loading\n- \\[Cloud sessions] Fixed the cloud environment editor shuffling\nenvironment variables and adding backslashes to values that contain both\nkinds of quote\n- \\[Cloud sessions] Fixed the self-hosted environment details dialog in\nadmin settings so its title, tabs and buttons stay in view while only\nthe content scrolls\n- \\[Cloud sessions] Fixed the \"read documentation\" tool row in cloud\nsessions, which showed escaped JSON instead of a readable page\n- \\[Cloud sessions] Improved a cloud session's Changes pane, which now\nsays when it lists only pushed commits or only Claude's edits\n- \\[Claude Tag] Fixed Claude in Slack posting a draft you approved for a\nchannel into your DM by mistake; a post with no channel is now refused\nso it can go to the approved channel\n- \\[Claude Tag] Fixed Allow and Deny on Claude's approval cards in Slack\ndoing nothing when the session had stopped; your answer now restarts the\nsession\n- \\[Claude Tag] Fixed Claude ignoring untagged messages in a Slack\nchannel after its workspace moved to a different Claude organization,\nincluding unshared channels on Enterprise Grid\n- \\[Claude Tag] Fixed Claude in a Slack channel posting a threaded reply\nbefore reading a newer message someone had just added to that thread\n- \\[Claude Tag] Fixed the Slack page in Claude Tag admin settings saying\nno workspaces were connected when the list failed to load; it now shows\nan error with a Retry button\n- \\[Code Review] Fixed a finished review showing no check on the pull\nrequest when earlier tries to create it failed; a final try now adds a\ncompleted check\n- \\[Code Review] Fixed a push queued behind a running review still\nstarting a review after `@claude review stop`; its check now closes and\nsays why\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-10-31T18:40:56Z",
          "tree_id": "09d8283b7bfe4d33ff686efdac0c76bc906148d4",
          "url": "https://github.com/laurigates/dotfiles/commit/aea5ad4d44619e9c9d759f80b2157851dde254fd"
        },
        "date": 1793472101998,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09219535266666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0010530300000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0008929226000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0077674188,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ed5102d0126a2f9c1d952641c6b06505e255ca2c",
          "message": "feat(zsh): make ghm the only PR merge command, drop ghsq and ghrb (#552)\n\n`ghm` picks squash or rebase per PR from `pr-merge-method.py`, falling\nback to the PR's `merge:*` label; a human-applied label overrides.\n`ghsq` and `ghrb` had become `ghm` with a forced method behind a\nmismatch prompt, and a forced method leaves nothing on the PR. They are\nremoved; to force a method, label the PR.\n\n## Changes\n\n- **Ask when the method is unknown.** With no script result and no\nlabel, `ghm` prompts `r=rebase / s=squash / k=skip` instead of skipping\nthe PR (batch) or erroring (single PR). `a`=all at the batch prompt does\nnot answer it.\n- **Method column in the picker**, read from the `merge:*` label\n(`rebase` / `squash` / `?`). One `gh pr list` call; running the script\nfor every listed PR would stall the picker.\n- **Conflict handoff follows each PR's method.** It keyed on a\nbatch-wide `--rebase` flag, which `ghm` never passed, so a conflicting\nrebase PR was handed to Claude with merge-the-base instructions.\n- `ghsq`/`ghrb` functions, completion, help text and fzf-tab previews\nremoved. `ghm` added to the help tables, where it was missing. `ghrp`\nkeeps its explicit `--squash` and the mismatch warning.\n\n## Verification\n\n- Rendered template passes `zsh -n`.\n- `_gh_ask_method`, extracted from the rendered file and driven through\na pty: `r` gives rebase, `R` rebase, `s` squash, `k` skip.\n- Label jq run against this repo's last 6 PRs: all `squash`, matching\ntheir labels.\n- Picker extraction with the new column recovers the number and a\nmulti-word title.\n- `mise run lint:shell`, `lint:actions`, `lint:docs` pass. `lint:lua`\nfails locally because Homebrew luacheck is broken under Lua 5.5; this PR\ntouches no Lua.\n- Not yet exercised: a live `ghm` batch merge.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9CWLAtSQtygFvWKotK\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-02T09:47:25+02:00",
          "tree_id": "a1a853a2a8c76e97a9be2fd80cf8d546248ce245",
          "url": "https://github.com/laurigates/dotfiles/commit/ed5102d0126a2f9c1d952641c6b06505e255ca2c"
        },
        "date": 1793605699573,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12497121966666669,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015825723999999999,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013439662,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0111638454,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d95597167f018bd115d2f1e939cfe5a4bf65b61c",
          "message": "fix(zsh): name the worktree in ghm and ghpc Claude handoffs (#553)\n\n## What\n`ghm`'s conflict handoff and `ghpc -w` now pass a worktree name before\nthe prompt, and start Claude in the existing worktree when the PR's\nbranch is already checked out in one.\n\n## Why\n`claude --worktree` takes an optional name (`-w, --worktree [name]` in\n`claude --help`, 2.1.316), so `claude --worktree \"<prompt>\"` read the\nprompt as the name:\n\n```\nHand laurigates/shore-recon#111 to Claude to resolve? [y/N] y\nError creating worktree: Invalid worktree name: must be 64 characters or fewer (got 267)\n```\n\nWith a name the handoff would still have failed for that PR: its branch\nwas checked out in a leftover workflow worktree, and git refuses to\ncheck a branch out in a second worktree.\n\n## How\nA new `_claude_pr_worktree <n> <name> <prompt>` helper looks up the PR's\n`headRefName`, searches `git worktree list --porcelain` for it, and\neither runs `claude \"<prompt>\"` in that worktree or `claude --worktree\npr-<n>-<purpose> \"<prompt>\"`. The conflict prompt now says to run `gh pr\ncheckout` only when the checkout is not already on the branch.\n\nIf the matched worktree's directory was deleted without `git worktree\nremove`, the entry still reserves the branch (`fatal: 'feat' is already\nused by worktree at …`), so the helper runs `git worktree prune -v` and\nthen creates a new worktree. Prune removes only entries whose directory\nis gone; live and locked worktrees stay.\n\n## Testing\n- `chezmoi execute-template < dot_zshrc.tmpl | zsh -n` passes.\n- I extracted the helper with `sed` and ran it in shore-recon with stub\n`gh`/`claude` functions:\n- Branch already checked out in a worktree (`feat/splat-progress`):\nClaude runs in `.claude/worktrees/wf_7c45e7ce-a95-3` with the prompt as\nits only argument.\n- Branch not checked out: the stub receives `--worktree pr-999-conflicts\n<prompt>`.\n  - `gh` returns nothing: same as the previous case.\n- In a scratch repo, a worktree whose directory was deleted: the helper\nprunes it, and the stub receives `--worktree pr-5-conflicts <prompt>`.\n`git worktree list` no longer shows the entry.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9AdYSYUwZUZNDAThF3\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-02T11:23:58+02:00",
          "tree_id": "6b9fa91799a47b5367f1cac265a68ce0734cf4f3",
          "url": "https://github.com/laurigates/dotfiles/commit/d95597167f018bd115d2f1e939cfe5a4bf65b61c"
        },
        "date": 1793611474674,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09809945666666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013150514000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011200496000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010278942000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c634db21616373636bed7f734b5759ac2c4d2713",
          "message": "feat(git): configure git send-email through Gmail for personal repos (#556)\n\nAdds a `[sendemail]` block to `private_dot_config/git/personal.inc`, so\nrepos that include it (`~/repos`, `~/repos/laurigates/`, chezmoi,\nLakuVault) can run `git send-email` through `smtp.gmail.com` as\n`lauri.gates@gmail.com`. Work repos don't include `personal.inc`, so\nthey get no SMTP config.\n\nThe Gmail app password isn't in the repo: send-email prompts on the\nfirst send and the `osxkeychain` credential helper keeps it.\n\nAlready applied locally from this branch (`chezmoi --source <worktree>\napply ~/.config/git/personal.inc`). `git send-email --dry-run` on a test\nmessage returns `Result: OK` with `Server: smtp.gmail.com`. A real send\nis still to be tested.\n\nNeeded for sending a report to linux-xfs@vger.kernel.org, which rejects\nHTML mail.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99BFNrisDQHT1m7d9R\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-02T21:48:12+02:00",
          "tree_id": "bdd415b3d1cb4aad6dc8c887432326b3bfd12163",
          "url": "https://github.com/laurigates/dotfiles/commit/c634db21616373636bed7f734b5759ac2c4d2713"
        },
        "date": 1793648940131,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12579513433333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0017370150000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0014580300000000004,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0120441846,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "697eef74d8508cc1482781becf24b4399b569c44",
          "message": "docs(repos): add the nested-cwd route to the worktree instruction (#557)\n\n`private_repos/CLAUDE.md` § \"Work in a Worktree\" tells agents to enter a\nworktree before editing `~/repos`. `EnterWorktree` acts on the session's\ncurrent repo, so from a nested checkout (cwd under\n`~/repos/<org>/<repo>`) it creates a worktree of the nested repo with no\nwarning; the issue records one such case from thelma on 2026-09-22.\n\nThis adds one paragraph giving the `git -C /Users/lgates/repos worktree\nadd -b <branch> /Users/lgates/repos/.claude/worktrees/<name>\norigin/main` route for that case, worked by absolute path, and states\nthat the requirement is a clean main checkout, which is what\n`repos-sync-nudge.sh` checks.\n\nAfter merge, `chezmoi apply ~/repos/CLAUDE.md` renders it.\n\nCloses laurigates/repos-claude-config#57\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9AJRWMFZCtmxv4562z\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-02T22:35:38+02:00",
          "tree_id": "4c6086ea25c5f240bb43d3dd5539c6d0a2c9ebca",
          "url": "https://github.com/laurigates/dotfiles/commit/697eef74d8508cc1482781becf24b4399b569c44"
        },
        "date": 1793651787428,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.08135572266666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0009675922,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.000826783,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0065135722000000005,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b2c6642e1d76be2789660d04af49a8d8e69a4086",
          "message": "chore(claude): allow the pr-sweep Workflow without a prompt (#559)\n\nAdds `Workflow(pr-sweep)` to `permissions.allow` in the managed\n`~/.claude/settings.json` overlay.\n\nOn 2026-11-03 the `pr-sweep-laurigates` scheduled task stopped at its\nagent step. The Workflow tool asked for approval, and an unattended run\nhas nobody to give it ([sweep\nlog](https://github.com/laurigates/repos-claude-config/issues/99#issuecomment-6595258742)).\nThe Claude Code docs list a `permissions.allow` entry as the supported\npre-approval ([workflows: approve the plan before it\nruns](https://code.claude.com/docs/en/workflows.md#approve-the-plan-before-it-runs)),\nand desktop scheduled tasks read their allow rules from\n`~/.claude/settings.json`. The rule names the one saved workflow instead\nof allowing every workflow.\n\nThis complements #555, which adds `autoMode` classifier guidance for the\nsame routine but no `permissions.allow` rule.\n\n## Verification\n\n- `chezmoi --source <worktree> diff ~/.claude/settings.json` showed only\nthe added line.\n- The rule is already applied locally (`chezmoi --source <worktree>\napply ~/.claude/settings.json`). After it merges, run `chezmoi apply`\nfrom `main` so the live file stays in sync.\n- Pending: the docs don't say whether an allow rule skips auto mode's\nfirst-launch prompt. The next scheduled run, or **Run now** on the task,\nwill show it.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-03T10:06:53+02:00",
          "tree_id": "88482ad5057934fb0605f7e522d5d69552443003",
          "url": "https://github.com/laurigates/dotfiles/commit/b2c6642e1d76be2789660d04af49a8d8e69a4086"
        },
        "date": 1793693250142,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.07166903033333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.001351203,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009605368000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0076551242,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9b9da1d96833efce95824b56162b8b964e4746f8",
          "message": "fix(claude): retire rules on apply and guard shell writes into ~/.claude (#558)\n\n## What\n\n- Renames `exact_dot_claude/rules` to `exact_dot_claude/exact_rules`.\nWhen a rule's source is deleted, the next apply now removes it from\n`~/.claude/rules`. All references to the old source path are updated,\nincluding the `claude-context-budget` pre-commit `files:` pattern.\n- Adds `exact_dot_claude/hooks/chezmoi-deletion-check.sh`, a sourced\nhelper used by `chezmoi-exact-guard.sh` and\n`.claude/scripts/post-sync.sh`. It lets a ` D` line through only when\nchezmoi wrote the file and nobody has edited it since. That holds when\n`chezmoi state get --bucket=entryState --key=<target>` returns a `file`\nrecord whose `contentsSHA256` equals the sha256 of the current target.\nEverything else still blocks: strays (no record), `MD`, a hash mismatch,\na failing state read, or a missing helper.\n- `chezmoi-target-guard.sh` now also runs on `Bash`, wired in\n`modify_settings.json` next to the other Bash guards with `timeout: 10`.\nIt finds where `>`, `>>`, `tee`, `cp`, `mv`, `install`, `ln`, `sed -i`\nand `rm` write, and runs the existing decision table when the\ndestination is in `~/.claude/rules`, `~/.claude/skills` or\n`~/.claude/CLAUDE.md`. It recognises the `~`, `$HOME`, `${HOME}` and\nabsolute spellings of those paths. Read-only commands and\n`.chezmoiignore`d paths pass. `rm` of a managed rule is blocked with\n\"git rm the source, then `chezmoi apply ~/.claude`\". `rm` of an\nunmanaged stray passes, because the exact guard's block message tells\nthe reader to remove a stray by hand. The source path suggested for a\nnew file is now derived from the nearest managed ancestor, so it reads\n`exact_rules/`. Opt-out: `CLAUDE_HOOKS_DISABLE_CHEZMOI_TARGET_GUARD=1`.\n- Docs: a plain apply deletes unmanaged entries in an `exact_` dir\nsilently, with or without a TTY or `--force`. It prompts only when\nchezmoi wrote that path before and the target changed since. `chezmoi\ndiff <dir>` hid deletions because diff does not recurse by default, so\nthe pre-flight steps now say `chezmoi diff -r <tree>`.\n\n## Why\n\nTwo rules retired in #459 (`mise-stale-tool-copies.md` and\n`orbstack-gui-quit-orphans-helper.md`, per `git show --stat\n--diff-filter=DR e3879db -- exact_dot_claude/rules`) kept loading from\n`~/.claude/rules` for about five weeks: `rules/` was not `exact_`, so\napply never removed them. The file tools have been blocked from writing\ninto the target since `chezmoi-target-guard.sh` landed, which left shell\nwrites as the remaining way to change it directly.\n\n## How verified\n\n- Rename: against this tree, `chezmoi --source=<worktree> status\n~/.claude` printed nothing and `chezmoi unmanaged ~/.claude/rules` was\nempty. The managed rule set is identical before and after (53 files,\n`diff` of both `chezmoi managed ~/.claude/rules` outputs is empty). The\nrename deletes nothing today.\n- `chezmoi diff` recursion: against a scratch destination holding a\nstray rule, `chezmoi diff <dir>` printed 0 diffs and `chezmoi diff -r\n<dir>` printed 53, including the stray's `deleted file mode` hunk.\n- New tests stub `chezmoi` and `HOME`:\n- `tests/test-chezmoi-exact-guard.sh`: 10/10 pass. Against origin/main's\nhook: 9/10. The retired-clean case fails there with exit 2.\n- `tests/test-chezmoi-target-guard.sh`: 18/18 pass. Against\norigin/main's hook: 9/18. All Bash write cases fail there with exit 0,\nand the `exact_rules/` suggestion case fails too.\n- `tests/test-post-sync.sh`: 5/5 pass. Against origin/main's script:\n3/5. Both retired-clean apply cases fail there.\n- All three also pass under `/bin/bash` 3.2 and in a Debian container\nwith mawk.\n- Every `test:*` task that `mise run test` depends on exits 0, including\nthe new `test:chezmoi-target-guard` and `test:post-sync`. `pre-commit\nrun --files <changed>` passes, and the three test scripts are registered\nas pre-commit hooks.\n- `mise run lint`: `lint:shell`, `lint:actions` and `lint:docs` pass.\n`lint:lua` fails locally because luacheck is not installed (the mise\none-off reports \"cannot execute binary file\"). No Lua is touched.\n- `mise run docker` (smoke) exits 1 on `renovate-single-owner` and\n`ci-github-api-auth`, both reporting no `.github/workflows`.\n`.dockerignore` has excluded `.github/` since 2025-11-16; the same two\nhooks fail with the same messages when `mise run docker` runs on\norigin/main (control, exit 1). The three new guard hooks pass inside the\ncontainer.\n\nAfter merge: run `chezmoi apply ~/.claude`.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9AJRWMFZCtmxv4562z\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-03T10:16:58+02:00",
          "tree_id": "0a1ff5567d329c256a5679407a4428b49d866a47",
          "url": "https://github.com/laurigates/dotfiles/commit/9b9da1d96833efce95824b56162b8b964e4746f8"
        },
        "date": 1793693862669,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12160748166666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.001538415,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013175688000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011019752800000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "88c2d653ec44c23555e73884e8e54f87ab471c37",
          "message": "feat(claude): pre-authorize the pr-sweep routine's GitHub writes in auto mode (#555)\n\n## What\n\nAdds an `autoMode.allow` entry to the managed `~/.claude/settings.json`\noverlay that pre-authorizes the GitHub writes\n`.routines/pr-sweep/PROMPT.md` prescribes, and nothing else, when a\n`pr-sweep-*` scheduled task is running.\n\n## Why\n\nThe 2026-11-02 `pr-sweep-fvh` run stopped at its first write. The\nauto-mode classifier refused `python3 $SWEEP undraft` as an \"External\nSystem Writes\" action, so the run fell back to a read-only report: no\nagents ran, nothing merged, no log comment and no Telegram.\n\n`Bash(gh pr *)` and `Bash(gh issue *)` are already allowed. The\nroutine's writes go through `pr_sweep.py`, `merge-chain.sh` and the\n`pr-sweep.workflow.js` Workflow, called via `$SWEEP`/`$PLUGINS` paths\nunder a per-run temp dir and worktree. Bash allow rules can't match\nthose, so the classifier is the place to grant this.\n\n## Scope of the grant\n\n- Repos under `laurigates` and `ForumViriumHelsinki` only.\n- Covers only the writes the prompt names: the listed `pr_sweep.py`\nsubcommands, the sweep Workflow and its pushes to PR head branches,\n`merge-chain.sh` with literal PR numbers, release-please merges pinned\nwith `--match-head-commit`, the release-failure issue, the \"PR sweep\nlog\" comment, and `telegram-notify`.\n- Explicitly excludes `--admin`, force-push, pushes to a default branch,\nmerging PRs not authored by Lauri or a release-please bot, and any write\nthe prompt does not name.\n\n## Verification\n\nRendered the overlay against the live settings (`bash\nexact_dot_claude/modify_settings.json < ~/.claude/settings.json`). `jq`\nparses the output, and with `autoMode.allow` removed it is identical to\nthe live file.\n\nNot applied yet: Claude's `chezmoi apply` of `~/.claude/settings.json`\nwas refused as self-modification. After merging, run `chezmoi apply\n~/.claude/settings.json`. The next scheduled sweep is the end-to-end\ncheck.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-03T10:29:07Z",
          "tree_id": "6f677d6b274e53953af3a361dbe2063ad738b3b2",
          "url": "https://github.com/laurigates/dotfiles/commit/88c2d653ec44c23555e73884e8e54f87ab471c37"
        },
        "date": 1793701786787,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09717335766666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013562170000000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011386634,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009455364,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae0e07404378973e6bca9cd358135c0a3b637ccb",
          "message": "docs(ci): name gitops as the source of OPENCODE_API_KEY (#537)\n\n## What\nA comment above the `secrets:` block in\n`.github/workflows/opencode-review.yml` says `OPENCODE_API_KEY` is\nprovisioned by laurigates/gitops, and gives the rotation path: `just\nsecret-set opencode-api-key`, then re-run the latest `tofu-apply`.\n\n## Why\nFrom 2026-10-27 every OpenCode review failed with HTTP 401 on the key\ncheck. The first fix that came to mind was `gh secret set` on this repo,\nwhich gitops replaces the next time it writes the secret. The working\nfix was a new Secret Manager version pushed by re-running gitops\ntofu-apply run 40670980893. The comment records that path where the next\n401 will be read.\n\nComment-only change; `actionlint` passes.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD994hUoXKRfLx38NDoX\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-03T10:50:49Z",
          "tree_id": "8d607ee31bfb3e7d4480a587b2733f72cc6ee9c9",
          "url": "https://github.com/laurigates/dotfiles/commit/ae0e07404378973e6bca9cd358135c0a3b637ccb"
        },
        "date": 1793703091513,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10968864600000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012574780000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010659730000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010207726,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "290a898e6060fe6f59d55e5e2c239ce2283fe343",
          "message": "docs(claude): a full apply from a worktree repoints chezmoi's sourceDir (#544)\n\nThe \"Work in a Worktree\" section recommends `just apply` from a\nworktree. Without a target, that applies\n`private_dot_config/chezmoi/chezmoi.toml.tmpl`, which renders `sourceDir\n= {{ .chezmoi.sourceDir | quote }}`, and `--source` sets that value. The\nresult rewrites `~/.config/chezmoi/chezmoi.toml` to point at the\nworktree, so every later bare `chezmoi` command reads a directory that\nis about to be removed.\n\nReproduced from this branch's worktree:\n\n```\n$ chezmoi --source \"$PWD\" diff ~/.config/chezmoi/chezmoi.toml | grep sourceDir\n-sourceDir = \"/Users/lgates/.local/share/chezmoi\"\n+sourceDir = \"/Users/lgates/.local/share/chezmoi/.claude/worktrees/sourcedir-doc\"\n```\n\nThe added paragraph says to apply named targets from a worktree and to\nrun the full apply from the main checkout after the merge, and gives\nthat `diff` as the check. A code fix (rendering the canonical path\ninstead of `.chezmoi.sourceDir`) would remove the hazard instead; this\nPR only documents it.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9Cri25aUbmSpY3MgPJ\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-03T10:53:29Z",
          "tree_id": "c96b3d2c959554208171efa44178248d33c15769",
          "url": "https://github.com/laurigates/dotfiles/commit/290a898e6060fe6f59d55e5e2c239ce2283fe343"
        },
        "date": 1793703262623,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12451844500000002,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015835416000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013199770000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0110876596,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "94f5cec43186806aa2cffe5b3919aba9013f086d",
          "message": "chore(claude): allow podio-mcp tools, keep deletes and execute_code on ask (#560)\n\n## What\n\nAdds `mcp__podio-mcp` to `permissions.allow` in the\n`~/.claude/settings.json` overlay. Adds the server's four delete tools\nand `execute_code` to `permissions.ask`.\n\n## Why\n\nAuto mode's classifier refused a Podio comment the user had approved,\nciting External System Writes. With the allow rule, reads and ordinary\nwrites (comments, item updates) run without the classifier. An ask rule\nbeats an allow rule, so deletes and arbitrary code execution still\nprompt.\n\n## Verification\n\n- `chezmoi diff ~/.claude/settings.json` shows only these lines.\n- After `chezmoi apply`, `jq` confirms the rules in the live file.\n- A `create_item_comment` call on Podio #1047 then succeeded (comment\n2093960075).\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9DKAUtv14PkBCeupaS\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-03T12:56:13+02:00",
          "tree_id": "81cc41bfe49589e52ebde1e52c195b0c22fc9a28",
          "url": "https://github.com/laurigates/dotfiles/commit/94f5cec43186806aa2cffe5b3919aba9013f086d"
        },
        "date": 1793703417227,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13469197033333333,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0016255272000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013174768000000004,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011511571799999998,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "350708183+laurigates-claude-config-sync[bot]@users.noreply.github.com",
            "name": "laurigates-claude-config-sync[bot]",
            "username": "laurigates-claude-config-sync[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e61d4395f3eca413262a240cefb1794e88140986",
          "message": "chore(claude): reconcile Claude Code config with the repo baseline (#554)\n\nGenerated by `claude-config-reconcile` in laurigates/gitops\n(https://github.com/laurigates/gitops/actions/runs/41436796866).\nPolicy: `configure-plugin/policy/repo-baseline.json` in\nlaurigates/claude-plugins at `8859ee43baffe415cdc6cadf81b23a6427372cce`.\nThe policy is a floor: only the keys listed below change; everything\nelse in these files is untouched.\n\n### Changes\n- `schema` `.claude/settings.json`: added `$schema`\n`https://json.schemastore.org/claude-code-settings.json`\n- `marketplace` `.claude/settings.json`: added marketplace\n`laurigates-claude-plugins`\n- `mcp-approval` `.claude/settings.json`: approved `pal`, `context7`,\n`sequential-thinking` in `enabledMcpjsonServers`\n- `pal` `.mcp.json`: added pal env `CUSTOM_API_URL`, `CUSTOM_API_KEY`,\n`DEFAULT_MODEL`, `GEMINI_API_KEY`, `OPENAI_API_KEY`\n\n### Report-only findings (not changed)\n- `literal-env-var` `.mcp.json`: `github` env\n`GITHUB_PERSONAL_ACCESS_TOKEN` is `$GITHUB_PERSONAL_ACCESS_TOKEN`; only\n`${VAR}` expands, so this is passed literally\n\nTo skip a rule for this repo, add it to `claude-config-exceptions.json`\nin laurigates/gitops.\n\nCo-authored-by: laurigates-claude-config-sync[bot] <350708183+laurigates-claude-config-sync[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-03T10:58:16Z",
          "tree_id": "abda6b7aeebb8a1d9de7da58d01c2d7d196ea15d",
          "url": "https://github.com/laurigates/dotfiles/commit/e61d4395f3eca413262a240cefb1794e88140986"
        },
        "date": 1793703544325,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12621289066666666,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0017044273999999998,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0014414618,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0122090402,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f6d10e0696bd5cadf6f373a7eb0ea2e89c7eace9",
          "message": "docs(rules): require one action per Bash call and scripts for multi-step work (#535)\n\nExtends `exact_dot_claude/rules/copy-paste-commands.md` from commands\nClaude shows the user to the Bash tool calls Claude runs:\n\n- One action per call, with a plain `description`.\n- A one-liner stays a single pipeline; multi-step, looping or remote\n(`ssh`) work goes in a commented `#!/usr/bin/env bash` script written\nwith the Write tool and run by one command.\n- Links `tools-plugin:zsh-gotchas` for the zsh expansions instead of\nrestating them.\n\nThe H1 becomes \"Readable, Copy-Paste-Safe Shell Commands\" to cover both\nhalves. The evidence note records the 2026-10-28 session: a rejected\ncompound call (\"that command was too complex to understand or even\nread\"), four zsh hits from later compound one-liners, `rg -rn` reading\n`-r` as `--replace`, and a trailing `&` backgrounding an `&&` chain over\nssh.\n\nChecks: `mise run lint:docs` (DANGLING_COUNT=0) and the pre-commit hooks\non the changed file and commit, all passing, including the Claude global\ncontext budget check.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9AcGnt1yFN53gxksru\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-03T11:01:30Z",
          "tree_id": "99b1aa1ab0889a76d6f3eeda6ddef1050a550cbb",
          "url": "https://github.com/laurigates/dotfiles/commit/f6d10e0696bd5cadf6f373a7eb0ea2e89c7eace9"
        },
        "date": 1793703729431,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09207930800000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0010687703999999998,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009261676,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009298954600000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7810678de292d225b21e704cdf858fa769d4a9dc",
          "message": "fix: chezmoi Linux scoping, completion target, config validation, renovate-triage, telegram-check, doc drift (#561)\n\nSix independent issue fixes, one commit per issue (two have a follow-up\ncommit added by the independent verifier). Each unit was implemented\ntest-first in its own worktree, then re-verified by a fresh agent that\nre-ran its gates and confirmed each new test fails without the fix.\n\n## Changes\n\n- **#543**: `.chezmoiignore` ignores `Library/` on non-darwin hosts.\n`tests/test-chezmoi-root-meta.sh` now asserts nothing under `Library/`\nis managed on Linux. Refs only: chezmoi never removes an ignored target,\nso `~/Library/LaunchAgents/com.lgates.notunes.plist` on popos has to be\ndeleted by hand.\n- **#542**: `scripts/generate-claude-completion-simple.sh` writes\n`${CLAUDE_COMPLETION_FILE:-$HOME/.zfunc/_claude}` instead of the source\ntree and no longer runs `git add`. `dot_zfunc/_claude` is untracked and\n`.zfunc/_claude` is ignored. New test:\n`tests/test-claude-completion-target.sh`. Behaviour change: a machine\nwithout `claude` installed no longer gets a committed completion file;\nit is generated when `claude` is first on PATH.\n- **#513**: new `tests/test-claude-config.sh` checks skill frontmatter\nand settings JSON deterministically. `claude-config-validation.yml`\nscope is corrected to paths that exist.\n- **#538**: every `renovate-triage` PR search excludes archived repos.\nNew test: `tests/test-renovate-triage-archived.sh`.\n- **#518**: new `telegram-check`\n(`dot_local/bin/executable_telegram-check`) reports the bot and chat\nwithout ever printing the token, so troubleshooting passes the\nsecret-protection hook. The telegram skill's troubleshooting section\nuses it. New test: `tests/test-telegram-check.sh`.\n- **#551**: corrects the doc drift the 2026-11-01 sweep found (MCP\nregistry framing, migration scripts marked historical, blueprint command\nreferences).\n\nAll new tests are wired into `.mise.toml` (`test` depends) and, where\nthey need zsh/chezmoi, into `smoke.yml`.\n\n## Verification (integrated branch, Linux)\n\n| Gate | Result |\n|---|---|\n| `tests/test-chezmoi-root-meta.sh` | exit 0 |\n| `tests/test-claude-completion-target.sh` | exit 0 |\n| `tests/test-claude-config.sh` | exit 0, 13 passed |\n| `tests/test-renovate-triage-archived.sh` | exit 0 |\n| `tests/test-telegram-check.sh` | exit 0, 44 checks |\n| `tests/test-ci-pins.sh`, `tests/test-mise-tasks.sh` | exit 0\n(mise-tasks: 47 passed, 8 skipped for tools not installed) |\n| `scripts/check-doc-references.py --strict` | exit 0 |\n| actionlint, shellcheck 0.11.0 on tracked `*.sh` | exit 0 |\n\nNot run here: gitleaks, luacheck, the docker tier, and the darwin branch\nof the root-meta test (CI runs it on Ubuntu only).\n\n## Post-merge\n\n- #543: delete `~/Library/LaunchAgents/com.lgates.notunes.plist` on\npopos, then close the issue.\n\nFixes #542\nCloses #513\nFixes #538\nFixes #518\nResolves #551\nRefs #543\n\n---\n_Generated by [Claude\nCode](https://claude.ai/code/session_01JkCD9CpamcKQLqrqTATmuB)_\n\n---------\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-04T13:49:05Z",
          "tree_id": "2a4ddb46d42942bed60072d53c36b165d86218b8",
          "url": "https://github.com/laurigates/dotfiles/commit/7810678de292d225b21e704cdf858fa769d4a9dc"
        },
        "date": 1793800187702,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.08522193633333335,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012841754000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010716828,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0089647854,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a7e0366d7d815928f81d7a2f993cbca6fb131898",
          "message": "docs(rules): `!` commands cannot answer prompts, and chain sequential ones (#562)\n\nTwo additions to `copy-paste-commands.md`, both from 2026-11-04:\n\n- A `!` command has no TTY, so a prompt for hidden input reads empty\nstdin. `! gh secret set NAME -R <repo>` with no `--body` stored an empty\nsecret and nothing failed until a workflow read it. Hand such commands\nover for the user's own terminal, or pass the value with `--body-file`\nor piped stdin.\n- Several commands the user must run in sequence go in one `!` line\nchained with ` && `. Separate `!` lines reach Claude one result at a\ntime, and Claude answers the first before the rest have run. The chain\nstays on one line, per the rule's existing guidance on backslash\ncontinuations.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9CkB6vrtDwkbbPp27V\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-04T17:14:23+02:00",
          "tree_id": "e9bc429e359a24493a0ebaf38256c301e9307ca9",
          "url": "https://github.com/laurigates/dotfiles/commit/a7e0366d7d815928f81d7a2f993cbca6fb131898"
        },
        "date": 1793805319031,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12586227133333336,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0016081054,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013663636,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0111594558,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b1e81077178a2783dab01d4a56b57155bc71ec36",
          "message": "chore(claude): enable software-design-plugin, date the rules, trim release-please (#567)\n\nThis PR fixes three things `config-drift` reported against the global\nrules. The project-rule half is laurigates/mcu-tinkering-lab#973.\n\n## Changes\n\n- **Broken stub (error).** `prefer-diy-over-heavy-dependency` points at\n`software-design-plugin:design-diy-vs-dependency`. The plugin was never\ndecided in `enabledPlugins`, so it defaulted off and the stub resolved\nto nothing. `modify_settings.json` now enables it. The other undecided\nplugins (cloud, foundryvtt, kernel, video, youtube) are left undecided.\n- **`reviewed:` dates (info, 52/52 missing).** Each rule in\n`exact_dot_claude/exact_rules/` now has a `reviewed:` date: the date its\ncurrent content first appeared, following renames. #558's move from\n`rules/` to `exact_rules/` does not count. Plain `git log -1` would have\ndated 50 rules to 2026-11-03 for that move alone. Dates range from\n2026-02-16 (`code-quality.md`) to 2026-11-04. `release-please.md` gets\n2026-11-06 because it was rewritten here.\n- **`release-please.md` (info, 71% covered by\n`git-plugin:release-please-protection`).** It is now a pointer stub (91\nlines to 23) that keeps the no-hand-edit invariant inline. The old\n\"Emergency Override\" section told the reader to disable protection. The\nstub instead follows the skill: override steps are the operator's to\nrun, never Claude's.\n- **`tests/test-claude-context-budget.sh`.** The test treated any rule\nstarting with `---` as path-scoped. A `reviewed:`-only block would then\nhave moved an unconditional rule out of the budget total and failed\nCheck D for having no `paths:`. A rule now counts as path-scoped only\nwhen its frontmatter has a `paths:` key. Frontmatter without `paths:`\nmay hold only `created`, `modified` or `reviewed`, so a `path:` typo\nstill fails.\n\n## Verification\n\n- `bash tests/test-claude-context-budget.sh`: PASS=4. The unconditional\ntotal went from 56,454 to 57,594 bytes (+1,140 for the frontmatter)\nagainst a budget of 78,400.\n- The test was also run against a scratch rules directory: a `path:`\ntypo fails Check D, a `reviewed:`-only rule counts as unconditional, and\na `paths:` rule counts as path-scoped.\n- `bash tests/test-claude-plugin-references.sh`: 4 passed, 0 skipped.\n- `echo '{}' | bash exact_dot_claude/modify_settings.json | jq` returns\n`true` for the new key.\n- `pre-commit run --files <staged>`: all hooks pass with\n`SKIP=stylua-github`. That hook's environment fails to build in the\ncloud session (it downloads a release binary), and no Lua changed.\n- `config-drift.py` was re-run with these rules as `~/.claude/rules`.\nThe `frontmatter_coverage` and `release-please` findings are gone. The\nbroken-stub error remains in that environment because\n`software-design-plugin` is not installed there; clearing it needs\n`chezmoi apply` and the plugin install on a real machine. **Pending\nverification.**\n- shellcheck is not installed in the cloud session, so it was not run on\nthe edited test.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99q2jE1nfWcTmmRwXt\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-06T14:15:58+02:00",
          "tree_id": "27587c7989173484529daf8564b381c2d8d45834",
          "url": "https://github.com/laurigates/dotfiles/commit/b1e81077178a2783dab01d4a56b57155bc71ec36"
        },
        "date": 1793967412560,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11471503866666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013441638,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011436298,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009725133,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "73e621340eca71403da43741990c77fddf440bac",
          "message": "chore(deps): update @anthropic-ai/claude-code to v2.1.318 (#568)\n\nThis PR contains the following updates:\n\n| Package | Change |\n[Age](https://docs.renovatebot.com/merge-confidence/) |\n[Confidence](https://docs.renovatebot.com/merge-confidence/) |\n|---|---|---|---|\n|\n[@anthropic-ai/claude-code](https://redirect.github.com/anthropics/claude-code)\n| `2.1.312` → `2.1.318` |\n![age](https://developer.mend.io/api/mc/badges/age/npm/@anthropic-ai%2fclaude-code/2.1.318?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/npm/@anthropic-ai%2fclaude-code/2.1.312/2.1.318?slim=true)\n|\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code\n(@&#8203;anthropic-ai/claude-code)</summary>\n\n###\n[`v2.1.318`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21318)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.317...v2.1.318)\n\n- Added a record of your answer when Claude Code asks to turn on the\nmods it writes in a session\n- Added `assume_role` on `mantle` upstreams of the Claude apps gateway,\nfor a role in another AWS account and for per-developer AWS cost\nattribution\n- Added an `effort` option to a mod's `$.model.fork`, so a quick side\njob can run at `low` whatever effort the session uses; the result\nreports the effort sent\n- Added the date a stored claude.ai sign-in ends to `claude auth status`\n(`loginExpiresAt`) and to `claude -p` JSON results\n(`credential_expires_at`)\n- Added a one-line stderr warning to `claude -p` text output, starting\n10 days before a stored claude.ai sign-in ends\n- Fixed `--continue` sometimes losing the earlier conversation after a\nmalformed tool call's retries ran out (regression in 2.1.314)\n- Fixed macOS sessions with many running Bash commands stalling while\nmemory grew\n- Fixed permission prompts being answered by keys typed just after\nsending a message, or before a slow prompt appeared\n- Fixed `/logout`, `claude auth logout` and `claude mcp remove`\nreporting success, and changes to trust, consent or MCP settings being\ndropped with no word, when the config file could not be updated on a\nshared network home directory\n- Fixed jobs exiting with `Not logged in` when another terminal or host\nsigns in again to the same account and organization on the same home\n- Fixed `claude mcp add` and `remove` writing the config without its\nlock: they now wait for it or exit 1, though another job's save can\nstill replace a saved server\n- Fixed `claude plugin` commands exiting before a slow token refresh was\nsaved, which could sign you out on the next run\n- Fixed `claude plugin validate` passing a custom-named marketplace file\nthat `claude plugin marketplace add` rejects\n- Fixed stdio MCP servers that exit on the version probe being re-probed\non every start; a server that dies in under 3s for its own reason is\nalso pinned to the legacy handshake for 7 days\n- Fixed sessions being refused at startup by an `allowedProviders` list\nthat another login on the same machine had stored\n- Fixed idle compaction replacing a conversation with a reply that was\nnot a summary\n- Fixed the \"Now using usage credits\" notice reappearing about every 30\nseconds while a background subagent is running\n- Fixed custom slash commands that fail, or that only Claude can invoke,\nprinting nothing in `claude -p` and SDK sessions\n- Fixed `claude -p` and Agent SDK sessions reporting success when an API\nerror cut off a reply while a mod hooked `turn.step`\n- Fixed a message sent right after a model change still running after\nStop in headless sessions: Stop now cancels or stops it as it would a\nqueued message\n- Fixed a deleted session transcript being re-created with its last\nprompt when an idle non-interactive session exited\n- Fixed `claude remote-control` hosts, the background daemon and\nself-hosted runners failing to start new sessions (`spawn ENOENT`) after\nan update or version cleanup removed the binary of a still-running\nprocess\n- Fixed a running Claude Code process owned by another user (for example\none left by `sudo claude`) being treated as dead by version cleanup,\nwhich could delete its binary\n- Fixed `/remote-control` showing a session as available after a failed\nconnection\n- Fixed `/design revoke` reporting success when the request failed with\na 404\n- Fixed a shell command approved after a self-hosted runner or cloud\nsession restart running in the session's start folder, not the folder it\nwas asked in; if that folder can't be entered, it is not run\n- Fixed Claude not being told when an approved connector tool was\nunavailable after a cloud session restart\n- Fixed cloud sessions being stopped in the middle of a turn when the\nservice refuses uploads for several minutes\n- Fixed variables a `Setup` hook writes to `CLAUDE_ENV_FILE` not\nreaching the Bash tool in some cloud sessions\n- Fixed the iPhone app showing a cloud session's turn as finished while\nit kept running, after a response was cut off at a tool call or a\nrefused image or document was removed\n- Fixed a restarted session re-sending a message that failed with an API\nerror, ahead of the newer message waiting behind it\n- Fixed a restarted session dropping its interrupted turn when the\nrestart came right after Claude read a large image or retried a tool\ncall\n- Fixed every connection failing when the `NODE_EXTRA_CA_CERTS` file is\nempty, not PEM, or starts with a damaged certificate: readable\ncertificates are now used, with a warning on stderr\n- Fixed workflows re-running finished agents when resumed after a usage\nlimit\n- Fixed `/mcp` in cloud sessions counting tools the model can't use; a\nserver's row now shows how many of its tools are available\n- Fixed a duplicate notification when Claude left the status field out\nof a PushNotification call\n- Fixed the error for a too-large image in a request with more than 20\nimages always saying the limit was 2000px; it now shows the API's limit\n- Fixed the runtime in background shell details not updating while the\ndialog is open\n- Fixed a mod's `turn.step` hook making a stopped reply finish as a\nsuccess in headless runs\n- Fixed retention cleanup leaving a home that only runs `claude -p` with\nno `~/.claude.json` backup: it now takes a fresh backup before deleting\nthe last good one\n- Fixed the stored login being replaced by an empty file when a network\nhome directory has no room left for data but still takes new files\n- Fixed tokens from `setup-token` being refused at start on machines\nwith `forceLoginOrgUUID`, when the token belongs to a permitted\norganization\n- Fixed non-interactive launches replacing a `~/.claude.json` that isn't\nvalid JSON with defaults; the start now fails, says how to restore the\nfile, and leaves it as is\n([#&#8203;87551](https://redirect.github.com/anthropics/claude-code/issues/87551))\n- Fixed an empty `~/.claude.json` with no backup being reported as\ncorrupted; Claude Code now starts as it does when the file is missing\n- Fixed the restore command printed for a damaged or missing\n`~/.claude.json` naming an empty or cut-off backup, or failing on a\nread-only file\n- Fixed the sign-in failure when a stored claude.ai login reaches its\ntime limit: it now says so, and in `claude -p` names `claude auth login`\nand `claude setup-token`\n- Improved how `~/.claude.json`, settings files and the stored login\nsurvive saves on shared network home directories: they are less often\ndeleted, briefly emptied or replaced by a near-empty or older copy\n- Improved sessions on network file systems to look again when the\nconfiguration file is wrongly reported as missing, so fewer start\nwithout your MCP servers and trusted folders\n- Improved MCP tool errors: a call made before the tool is loaded now\nreturns its input schema\n- Improved the reliability of git commits and pull request creation when\nthe Bash tool runs macOS's built-in `/bin/bash`\n- Improved \"Ask your admin for more usage\" in the usage limit menu to\nsend the request in one step\n- Improved how fast remote sessions reconnect after a pause or sleep\n- Improved You should know toasts to say \"try again\" instead of \"press\n2\", which only works in the terminal\n- Improved auto-update reliability: a brief network failure while\nverifying a release is now retried right away instead of waiting for the\nnext check\n- Improved unattended runs (`claude -p`, SDK apps) to stop rewriting\n`~/.claude.json` on every run when nothing in it changed\n- Changed Claude Code to no longer install or update the IDE extension\nwhen started in an IDE terminal; use `/ide` from an outside terminal or\nyour editor's extensions view\n- Changed subagents to stop instead of switching models when \"Switch\nmodels when a message is flagged\" is set to \"Ask each time\"\n- Changed background subagents to move a shell command to the background\nafter 3 minutes on all providers, so the prompt cache doesn't expire\nwhile it runs\n- Changed subagent progress summaries on Bedrock, Vertex, Foundry, or\nwith telemetry off: on a cold prompt cache, one can now wait up to 5\nminutes for the subagent's pending response\n- Changed what a mod attaches at `prompt.submit` to stay in the user's\nturn rather than go out as a system message\n- Changed `deniedMcpServers` URL entries to also block\nAnthropic-provided servers whose upstream URL matches, and connectors in\ncloud sessions and on self-hosted runners, where the session is given\nthe connector's own URL; otherwise deny a connector by name\n- Changed the `/permissions` rule details, built-in rules and delete\nconfirmation views to use the standard dialog; pressing Ctrl+C twice\nthere now goes back or cancels instead of quitting\n- Changed `/claude-api managed-agents-onboard` to give a new agent's\nbuilt-in tools, and a quickstart template's MCP tools, the `auto`\npermission policy (\"Judge risky actions\") by default, matching the\nClaude Console; say \"run without asking\" to opt out\n- Removed the 2.1.288 fix that kept the model's earlier thinking when\nresuming a conversation started on 2.1.286 or earlier; that thinking can\nnow be dropped\n- Gateway: Added a log warning when the Google access token from a\nfederation (`external_account`) credentials file is about to expire\n- Gateway: Improved the log hints about `listen.trusted_proxies`: they\nnow say to list only a proxy that adds the connecting address to\n`X-Forwarded-For` itself\n- Gateway: Improved the warning when AWS CountTokens fails on Amazon\nBedrock: it says Claude Code, not the gateway, counts after the 501, and\npoints at IAM only when AWS denies access\n- Self-hosted runner: Added `CLAUDE_RUNNER_SPAWN_REASON` to the\norchestrator's spawn-runner hook environment: why Anthropic sent the\nrequest (e.g. `runner_lost`, `resumed`); unset when none was sent\n- Self-hosted runner: Added a startup warning when\n`--release-idle-session-min` is the last argument with no value (still\nignored) or has a value of only spaces (still read as `0`)\n- Self-hosted runner: Changed the orchestrator's log lines: `ok\nsession=…` now prints at every log level on stdout (was debug only,\nstderr) with `reason=…` after `jti=…`, and `nack session=…` ends its\nfields with `reason=…` after `retryable=…`; update scripts that match\n`retryable=true:` or `retryable=false:`\n- Remote Control: Fixed a misleading \"spawn error: ENOENT\" when a\nsession's working folder is missing; the error now names the folder\n- Remote Control: Improved the title a fork of a terminal fork is\ncreated with when the app doesn't set one: \"Name (fork 2)\"\n- \\[VSCode] Fixed a window whose sign-in the organization's settings\nrefuse starting a new Claude Code process in the background every minute\n- \\[VSCode] Fixed a long word in the chat panel's error banner pushing\nits close button out of view\n- \\[VSCode] Improved the sign-in screen to show what Claude Code printed\nwhen its sign-in status check fails\n- \\[Cloud sessions] Added a No repository option: a cloud session on an\nAnthropic-hosted environment can now start without picking a repository\n- \\[Cloud sessions] Added the usual Chrome names to cloud sessions, so\ntools other than Playwright can find the built-in Chromium through\ngoogle-chrome and CHROME\\_PATH\n- \\[Cloud sessions] Added a New session button to the card shown when a\ncloud session's environment was deleted, where the message box is hidden\n- \\[Cloud sessions] Fixed reading GitHub Actions logs in cloud sessions:\n`gh run view --log` and `gh api` log requests now get the log in most\nenvironments, not an unreachable redirect\n- \\[Cloud sessions] Improved most Create PR failure messages in cloud\nand Remote Control sessions: they now give the reason or a link to\nGitHub instead of saying Try again\n- \\[Cloud sessions] Changed connector search results to tell Claude that\nthe search covers only part of the connector directory\n- \\[Remote Control] Fixed side-by-side checkouts of one repository\nlooking identical in the environment menu's Remote Control rows; each\nnow shows its own folder name\n- \\[Claude Tag] Fixed keyboard focus and screen reader announcements in\nClaude Tag admin setup; pressing Escape in the connect form no longer\nalso closes the Add dialog\n- \\[Code Review] Improved the Code Review analytics page to retry once\nafter a server or network failure, then show a Try again banner instead\nof empty cards\n\n###\n[`v2.1.317`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21317)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.316...v2.1.317)\n\n- Added a warning to `/schedule` when a new cloud scheduled task gets\nconnectors you did not ask for, with how to remove them\n- Added a check that asks before a web or shell tool call sends your\naccount email address to the network\n- Added `onFailure: \"block\"` for Agent SDK hook callbacks, so a callback\nthat fails blocks the action instead of letting it run\n- Added a notice in Claude Desktop's Code tab when your organization's\nremote managed settings haven't loaded for the session, and another once\nthey do\n- Added a notice when auto mode's check has no answer for a subagent's\ntool call, which used to leave nothing in the main view\n- Added `anthropic.plan`, `anthropic.seat_type`, `anthropic.provider`\nand `anthropic.custom_base_url` to OTel metrics, events and spans\n- Added a cost report to the Claude apps gateway admin API, `GET\n/v1/organizations/analytics/cost`, for reading past spend over a date\nrange in total, per developer, per day or per IdP group\n- Added a daily record of each developer's IdP groups on Claude apps\ngateways with `admin:` set, kept for `admin.identity_retention_days`,\nwhich the cost report groups by\n- Added `CLAUDE_CODE_DISABLE_NESTED_SESSION_ID`: set it to `1` on a\nself-hosted runner to have `claude -p` run inside a session use that\nsession's ID and transcript, as in earlier versions\n- Fixed project and local MCP servers disconnecting after the first turn\nin some Claude desktop sessions\n- Fixed auto mode failing every turn when an LLM gateway set as the base\nURL answers 403 or 422 to its server-side safety check (a 403 with an\napiKeyHelper is unchanged)\n- Fixed `claude auth status` exiting before a slow token refresh was\nsaved, which could sign you out on the next run\n- Fixed a project's `effortLevel` setting being ignored by sessions that\nan app starts ahead of time and then opens in the project, such as new\nsessions in the desktop app's Code tab\n- Fixed `claude --from-pr` reporting \"No conversations found\" in\nprojects with many sessions when the linked session was older than the\nfirst page\n- Fixed the second of two simultaneous permission prompts showing no\nfile path or command on claude.ai and the mobile apps\n- Fixed Remote Control and SDK hosts offering \"don't ask again\" on a\nmod's tool calls\n- Fixed session titles being lost in cloud and SDK sessions when a new\nmessage or Stop arrived while the title was generating\n- Fixed self-paced `/loop` wakeups sometimes not being scheduled when\nClaude left a field out of its request\n- Fixed auto mode in cloud sessions stopping for approval when the\nArtifact tool uploaded, wrote to a database or saved a file through the\noutputs folder\n- Fixed skills synced from claude.ai being lost or downloaded again\nevery ten minutes when they can't be written to disk\n- Fixed `/schedule` leaving a cloud scheduled task's next run time and\nlink out of its results after creating or updating it\n- Fixed screen readers speaking a running subagent's elapsed time and\ntoken count on every change in screen reader mode\n- Fixed a region or network block (HTTP 403) being shown as a sign-in\nfailure; the error now explains the block\n- Fixed Claude saying a working claude.ai connector needed authorization\nor had failed in cloud sessions when a synced plugin included the same\nserver\n- Fixed `claude -p` exiting 0 when a full disk or quota lost its\ntranscript or \\~/.claude.json writes; it now prints an error and, in\ntext and json output, exits 1. Full NFS exports may be missed\n- Fixed edits to settings files made in the first second or so after\nlaunch not taking effect until a settings file changed again\n- Fixed old transcripts not being cleaned up on machines where some runs\nskip cleanup, such as runs using `--setting-sources`\n- Fixed deleted agent team inboxes being re-created by a teammate's late\nmessage\n- Fixed a re-created agent teammate being removed from its team by an\nearlier shutdown approval\n- Fixed stored scheduled tasks being impossible to list or delete after\nscheduled tasks were turned off\n- Fixed Claude deleting your most recently updated `/team-onboarding`\nguide when asked to delete one without naming which\n- Fixed Claude saying a `/team-onboarding` guide was deleted when the\nserver refused the delete\n- Fixed the Claude apps gateway hiding Amazon Bedrock's \"Input is too\nlong.\" error, which left sessions failing every turn with \"upstream\nrejected the request\" instead of compacting\n- Fixed self-hosted runner sessions losing recent turns or the whole\nconversation when restarted while a plan waited for approval\n- Fixed \"Prompt is too long\" after automatic compaction in sessions\nwhose very large CLAUDE.md changed since it was last sent\n- Fixed high memory use and slow startup in headless sessions with many\nplugins that register commands\n- Fixed stdio MCP servers receiving an empty `AWS_BEARER_TOKEN_BEDROCK`\nwhen their env config sets it to empty; the variable is now unset, so\nthe server can use the machine's own AWS credentials\n- Fixed API requests failing with \"unable to get local issuer\ncertificate\" behind some TLS-inspecting proxies after a root certificate\nrenewal\n- Fixed very long conversations losing their earlier summary when\ncompaction had to shorten its own request\n- Fixed a PDF's own metadata being able to make Read and\n@&#8203;-mentions under-count its pages\n- Fixed `DISABLE_PROMPT_CACHING_OPUS` and\n`DISABLE_PROMPT_CACHING_SONNET` having no effect on `[1m]`, other-region\nand undated spellings of the default model\n- Fixed `/artifacts` and the Artifact tool's shared list showing no\nshared artifacts when you have 200 or more of your own\n- Fixed Claude treating partial Grep and Glob results as complete when a\nsearch hit its time limit\n- Fixed OpenTelemetry exports to an `https://` endpoint through a proxy\nnever being sent when they started while another export was still in\nprogress\n- Fixed a flood of connection attempts to a proxy that blocks (HTTP 403)\nOpenTelemetry exports to an `http://` endpoint\n- Fixed OpenTelemetry exports hanging indefinitely behind a proxy that\nnever answers; they now time out after 10 seconds, or\n`OTEL_EXPORTER_OTLP_TIMEOUT` up to 30 seconds\n- Fixed resumed sessions telling Claude again about a file change it\nalready knew about\n- Fixed Claude sometimes not using a built-in tool in a resumed session\nafter an earlier call failed because the tool was switched off\n- Fixed `/remote-control` answering \"Unknown command\" instead of saying\nthat Remote Control is turned off by the `disableRemoteControl` setting\n- Fixed agent team teammates in tmux or iTerm2 panes starting in auto\nmode when the lead session was in manual mode\n- Fixed a background session sometimes losing a just-made change of\npermission mode when it was upgraded or retired\n- Fixed Ctrl+C stopping all running background agents when pressed to\nclear typed text at the prompt\n- Fixed /feedback showing \"Enter to confirm\" while a report is being\nsent\n- Fixed child processes of a stopped shell command sometimes being sent\nSIGTERM twice, which could make some programs skip their cleanup\n- Fixed `claude -p` run inside a cloud or self-hosted runner session\nsharing that session's ID: it wrote into the session's transcript, and a\nrestart could resume the wrong conversation\n- Fixed `claude -p` run inside a cloud or self-hosted runner session\ngenerating a title of its own and sending it to that session\n- Improved the error shown on Microsoft Foundry when Azure credentials\ncan't be loaded: it now says to check or refresh them, and reports as\n`cloud_credential_error`\n- Improved `/design-sync` to say up front when your design system has\nmoved to Claude, and stop before building instead of failing at upload\n- Improved the startup error when a required Claude apps gateway can't\nbe reached: it points to the network instead of a sign-in, and says when\nthe gateway's TLS certificate can't be verified\n- Improved the \"Resume this session with\" hint shown at exit to repeat\nthe flags you launched with (for example `--chrome --debug`) ahead of\n`--resume`\n- Improved how self-hosted runners recover from server errors: after a\n5xx other than 501 or 529, a runner's next poll now opens a new\nconnection instead of reusing the one that failed\n- Improved how self-hosted runner sessions recover from server errors:\nafter a 5xx other than 501 or 529, a session now opens new connections\ninstead of reusing the one that failed\n- Improved how self-hosted runner sessions recover when connections stop\nanswering: after a heartbeat gets no answer, a session now opens new\nconnections instead of trying each idle one in turn\n- Changed SendMessage so a message to a running background agent arrives\nearlier: its running command moves to the background, without being\nstopped\n- Changed subagents and teammates on a different model from the main\nconversation to use that model's saved effort level or its default,\ninstead of the session's effort level\n- Changed exit to skip the \"Background work is running\" prompt for\nplugin monitors\n- Changed the built-in `plugin-authoring` skill to offer once, after a\nmod you built works, to help share the mod\n- Removed the Read tool's \"file unchanged since your last Read\" stub:\nreading an unchanged file again returns its content\n- Windows: Fixed every tool call being refused on some volumes where the\nnative path lookup fails; the working-directory check now compares the\nfolder's identity instead\n- Windows: Fixed the session scratchpad and other temporary paths\ngrowing with your project's path length in sessions not started by\nClaude Desktop, which made repositories cloned into them hit the\n260-character path limit\n- Gateway: Fixed the status line and `/usage` showing a developer's own\nspend limit as 100% used after their group's pooled budget ran out\n- Self-hosted runner: Fixed Claude not seeing the interrupted tool call\nwhen a session moves to a new runner and the turn is older than\n`CLAUDE_CODE_RESUME_INTERRUPTED_TURN_MAX_AGE_MS`\n- Self-hosted runner: Fixed an MCP server that was switched off coming\nback on after the session moved to a new machine, when the session\nservice had refused to save the switch\n- Remote Control: Improved fork names when the app doesn't set one: a\nlong name keeps its \"(fork)\" ending, and in sessions started with\n`claude remote-control` a fork of \"Name (fork)\" is \"Name (fork 2)\"\n- \\[VSCode] Fixed forked conversations dropping messages: only one of\nthe tool calls Claude ran in parallel was kept, and the last messages a\ncompaction kept were lost, which could leave Claude's answer without the\nquestion it answered\n- \\[VSCode] Fixed a message being lost when Claude did not finish\nstarting in time: the extension now starts Claude once more before\nshowing the error\n- \\[VSCode] Fixed the sign-in screen opening when a request is blocked\nfor its region or network\n- \\[VSCode] Fixed the Account panel showing the plan name with a\nlower-cased second word\n- \\[VSCode] Fixed file links in a Claude tab opening on top of the chat\ninstead of in another editor group\n- \\[VSCode] Fixed attachment chips, menus, banners and dialogs in the\nClaude panel staying small when `chat.fontSize` is raised\n- \\[VSCode] Fixed `ultrathink` not raising effort for its turn or\nshowing its rainbow when telemetry is off\n- \\[Cloud sessions] Added a link card to cloud sessions, so you can open\nor decline a link an MCP server asks you to visit instead of the request\ngoing unseen\n- \\[Cloud sessions] Changed the organization environment dialog in admin\nsettings to the personal dialogs' short layout: each section opens from\na row, and unsaved input asks before closing\n- \\[Cloud sessions] Fixed adding a network secret for a host that\nalready has one silently replacing it; the Add secret form now refuses\nand points you to the existing secret\n- \\[Cloud sessions] Fixed new scheduled tasks ignoring your\norganization's default environment: the form now starts on the one an\nadmin chose instead of the Anthropic-hosted default\n- \\[Remote Control] Fixed the next message to an idle session going\nunanswered after you restart `claude remote-control`, when you sent it\nwithin a minute of your previous message\n- \\[Claude Tag] Changed newly pasted artifact links in Slack to show a\nsimpler card with an Open button that opens the artifact in Claude,\ninstead of Slack's side panel\n\n###\n[`v2.1.316`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21316)\n\n- Added `CLAUDE_CODE_DISABLE_ULTRATHINK`, which turns the `ultrathink`\nkeyword off\n- Added pooled group budgets to the Claude apps gateway: one monthly\nbudget that a group's members share, on top of each member's own limit,\nset with `pooled_budget` on the spend limits admin API\n- Added `CLAUDE_CODE_DISABLE_LOOPED_CROSS_CERT_DROP` to keep system\ncross-certificates that certify each other in a loop, for servers whose\nprivate CA needs one\n- Added `CLAUDE_CODE_SUBAGENT_EFFORT` to set the effort level subagents\nrun at when nothing else names one, instead of inheriting the session's\n- Added `managed.policy_mode: layered` to the Claude apps gateway: every\npolicy that matches a developer applies, each merged over the ones\nlisted below it, not only the first\n- Added `guardrail.input_tagging` on Claude apps gateway Bedrock\nupstreams, which wraps prompts in the input tags that an Amazon Bedrock\nguardrail's prompt attacks filter needs; `all_messages_and_system` also\ntags the system prompt\n- Deprecated fast mode for Opus 4.8 as of October 30, 2026; it will be\nremoved on November 30, 2026. After removal, fast mode requests on Opus\n4.8 return an error and do not fall back to standard Opus 4.8. Migrate\nto Opus 5.5 to keep the speedup\n- Fixed shell commands being left running on macOS and Linux when Claude\nCode exits by itself, for example when credentials are refused or a\ncloud session is archived\n- Fixed bash aliases with line breaks in their value (except in Git\nBash), and functions whose names start with a dash, being garbled or\nlost in the Bash tool's shell\n- Fixed bash scripts started from the Bash tool stopping after their\nfirst command when `SHELLOPTS` is exported\n- Fixed PowerShell hooks not blocking on exit code 2 when the command\nbegins with a type cast, `param`, `using` or an attribute\n- Fixed some network requests hanging when a compressed response was cut\noff or corrupted\n- Fixed `sonnet`, `opus` and `haiku` on Vertex AI and Amazon Bedrock\nshowing an error mid-session instead of switching to an older model when\nthe newest is not yet available to the account or region\n- Fixed the Claude apps gateway not checking every model a request names\nagainst `availableModels`, `deniedModels` and `models`; a request that\nnames a blocked model now gets a 400 naming the field\n- Fixed `claude auth login` refusing to run where managed settings\nrequire a Claude apps gateway; in a terminal it now shows the gateway\nsign-in\n- Fixed `--restricted` sessions uploading files from outside the working\ndirectories when a Read allow rule covered them\n- Fixed prompts containing invisible characters needing a second Enter\nto send; plain prompts now send cleaned on the first Enter, and commands\nstill wait for review\n- Fixed sub-agents that inherited a parent sub-agent's model moving to\nthe main model when a background job or message woke them\n- Fixed a managed `autoMode.allow` list without `\"$defaults\"` getting\nthe built-in exceptions back from a host app's `--settings`, a first\nrule added in `/permissions`, or `/auto-mode-setup`\n- Fixed cloud sessions and cloud scheduled tasks not being marked as\nfailed when auto mode stopped a turn because the server returned no\nsafety verdict\n- Fixed `claude -p` text output sometimes not saying why auto mode\nstopped a turn when a background agent was still running\n- Fixed `CLAUDE_CODE_AUTO_MODE_SERVER=1` being ignored in sessions\nstarted by a host application (such as Claude Desktop) behind a proxy or\nLLM gateway with experimental betas turned off\n- Fixed plugin MCP `headersHelper` scripts receiving a corrupted\n`CLAUDE_PLUGIN_ROOT` and server URL when a credential-named environment\nvariable was set to a switch value such as `1`\n- Fixed the SDK `register_repo_root` control request not loading the\nCLAUDE.md of a directory outside the working directory (with\n`CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1`)\n- Fixed the Artifact tool showing `?` for artifact database access rules\nat the `self` level, and not quoting those rules back when it refuses a\nrepublish that would drop them\n- Fixed `/model <id>` not warning when the model isn't recognized by\nthis version and auto-compact will assume a 200K context window\n- Fixed the \"hold space to speak\" hint using up its three showings in\none session, and showing an empty key when push-to-talk is unbound\n- Fixed Grep and Glob never returning when the search process is killed\nat the timeout but does not exit, seen on Windows\n- Fixed a rare case where resuming a conversation did not restore its\nplan, when `/clear` or `/resume` had been run while part of that\nconversation was still being saved\n- Fixed first-run setup dropping words from the security notes and the\nterminal-setup explanation in narrow terminals\n- Fixed the Enterprise survey card taking a typed 1 or 0 after a short\npause; a typed answer now needs Enter\n- Self-hosted runner: Fixed a message sent while Claude was working\nbeing answered after a Stop, once the session's process had been\nreplaced\n- Self-hosted runner: Fixed an MCP server's on/off switch sometimes\nbeing lost when a session moved to a new machine\n- Windows: Fixed the Bash tool losing your aliases and functions in Git\nBash when the rc file sets errexit and pipefail and only winpty aliases,\nor none, are defined\n- Improved `/code-review` started from the Code tab in Claude Desktop or\non the web: cloud and `claude remote-control` sessions now show the\nfindings card, not a plain-text list\n- Improved `/diff` on large repositories: each refresh usually runs one\nfewer full-repository git command, and refreshes are spaced out when git\nis slow\n- Improved the messages shown when `/ultrareview`, a cloud session or a\ncloud agent finds no GitHub remote: they now say to create a repository\nat <https://github.com/new>, and `/ultrareview` no longer suggests a\n`gh` command that `gh` rejects\n- Improved SSL certificate errors to name the likely causes, among them\na server that leaves out an intermediate certificate, and the fix for\neach\n- Changed auto mode so that an `autoMode.allow` list without\n`\"$defaults\"` no longer removes the built-in rule on scheduled-task\nprompts\n- Changed server-managed settings for Team and Enterprise logins:\nsettings fetched from Anthropic's API now apply without an approval\nprompt, and a stored copy that doesn't verify is refused\n- \\[VSCode] Added sign-in to a Claude apps gateway from the chat panel,\nwith no terminal needed\n- \\[VSCode] Changed `ultrathink` to run its turn at `xhigh` effort and\nshow in a rainbow in the chat box, as in the terminal\n- \\[VSCode] Fixed the missing Effort slider, Ultracode switch and model\nname when the model setting has the `[1m]` tag, such as `opus[1m]`\n- \\[VSCode] Fixed saved `/btw` side-question history being deleted too\nearly while a settings file has errors\n- \\[VSCode] Fixed a conversation coming back in Auto mode after a reload\nor restart when its plan was approved with \"Yes, and manually approve\nedits\"\n- \\[Cloud sessions] Added a form card to cloud sessions, so you can fill\nin or decline a form an MCP server asks for instead of the request being\ncanceled without you seeing it\n- \\[Cloud sessions] Added a \"Catching up…\" line that shows while a cloud\nor Remote Control session you switch back to is still bringing its\nmessages up to date\n- \\[Cloud sessions] Changed network secrets so Enterprise members can\nadd and delete them on their own cloud environments, instead of only\nviewing them\n- \\[Cloud sessions] Improved the Changes pane for cloud sessions: the\nnote about what the list leaves out is now a badge beside the branch\nname, not a row above the diff\n- \\[Cloud sessions] Fixed file search in a cloud session's Files pane\nshowing folders as ../.. paths after Claude changed directory; results\nnow show their path from the project's root\n- \\[Claude Tag] Fixed Claude refusing to edit or append to a canvas it\nmade in a Slack channel, from that channel, once the canvas was also\nshared to another channel or a DM\n- \\[Claude Tag] Fixed untagged replies going unanswered in a Slack\nConnect thread when both organizations have installed Claude and Slack\ndelivered the reply to the other organization's app\n- \\[Claude Tag] Fixed a cloud scheduled task's live status checklist in\nSlack staying half-done; a run can now edit the top-level messages it\nposted during that run\n- \\[Claude Tag] Changed a Slack channel's Respond automatically switch\nto a \"How Claude participates\" choice on the channel's Configure page\nand in Claude Tag admin settings\n- \\[Code Review] Added a findings-by-severity card to the Code Review\nanalytics page, showing the period's total findings, a daily chart\nstacked by severity, and each severity's count\n\n###\n[`v2.1.314`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21314)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.312...v2.1.314)\n\n- Added `permissions.blockWritesOutsideWorkingDirectories`: Write, Edit\nand NotebookEdit refuse paths outside the working directories in every\npermission mode\n- Added an optional `groups` list to Claude apps gateway upstreams: only\ndevelopers in the listed IdP groups are sent to that upstream, on\nfailover too\n- Added `guardrail_trace` to Claude apps gateway Bedrock upstreams, to\nlog which Amazon Bedrock guardrail filter fired on a request, without\nthe matched text\n- Added idle compaction to VS Code and Claude Desktop's Code tab: a\n200K+ token conversation left idle is summarized, and the summary is\nused on your next message if the prompt cache has expired\n- Fixed sessions failing turn after turn with \"Invalid effort level\"\nwhen an organization's admin caps a model's effort: Claude Code now\nlowers the effort, retries, and says which level it uses\n- Fixed `claude -p` exiting with code 0 and no output when startup\nfailed; it now prints the error and exits 1\n- Fixed Bedrock sessions with many images failing every turn and\n`/compact` with \"400 Input is too long.\" instead of removing older\nimages and compacting\n- Fixed Microsoft Foundry sessions failing when the resource has no\ndeployment for the default Sonnet, Opus or Haiku model: Claude Code now\nfalls back to an older model of that family\n- Fixed repeated refused requests behind a gateway that doesn't accept\ntool search's `tool_reference` blocks: the request is sent again once\nwithout tool search, and the session remembers\n- Fixed TLS connections failing with `UNABLE_TO_GET_ISSUER_CERT` when\nthe system certificate store holds a renewed root certificate that is\ncross-signed with its predecessor\n- Fixed MCP servers that also work without sign-in showing \"needs\nauthentication\" after their stored sign-in stopped working; they are now\nused signed out\n- Fixed `claude mcp logout` reporting success when the MCP sign-in was\nnot removed, for example while the macOS keychain is locked over SSH\n- Fixed extra sign-in renewals when several sessions share an Anthropic\nprofile login and the credentials lock is busy\n- Fixed `claude ultrareview` and `claude remote-control` asking the\nworkspace trust question in a CI job that has a terminal; with `CI` set\nthey now refuse an untrusted folder at once\n- Fixed an administrator's TLS trust settings in managed settings not\nbeing applied in Claude Desktop sessions\n- Fixed model switching being refused on machines with managed plugin\nsettings when one of your own `--plugin-dir` or `--plugin-url` plugins\nhad a broken manifest or failed to download\n- Fixed the Bedrock and Vertex model upgrade offer coming back at every\nstart when managed settings pin the model\n- Fixed `forceRemoteSettingsRefresh` set only in remote managed settings\nno longer applying once the stored copy had expired, which let sessions\nstart without policy when the server could not be reached\n- Fixed \"Continue automatically at usage limit\" continuing more than\nthree times without a prompt from you when a task restarted itself\nbetween waits (a /goal check-in, a background or scheduled task)\n- Fixed background and cloud sessions started with Ultracode turning it\nback on at their next start after it had been switched off\n- Fixed the last broken reply and its retry prompts staying in the\nconversation after Claude gave up on a tool call that could not be\nparsed\n- Fixed a PreCompact hook with very large output making compaction fail\nor repeat; each hook's output is now cut at 10,000 characters\n- Fixed background diff refreshes briefly taking the repository's index\nlock, which could make a git command run at the same moment fail with\n\"Unable to create '.git/index.lock': File exists\"\n- Fixed markdown tables jumping between grid and stacked layouts on\nhalf-typed rows while streaming, and long tables falling back to raw\npipes\n- Fixed the /resume picker showing the text of CLAUDE.md or\nCLAUDE.local.md as a session's title when the session only ran slash\ncommands\n- Fixed `/btw` answering from the main conversation when asked from a\nsubagent's open transcript\n- Fixed pasting an image over SSH to a Linux machine doing nothing\nsilently; the prompt now says to copy the file over and paste its path\n- Fixed `claude remote-control` sessions that failed to start when the\nsession service was slow for a moment: the worker's registration is now\nretried with growing waits\n- Fixed model switches over Remote Control that take over 8 seconds\ngetting a \"still pending\" error instead of the final result\n- Fixed the `sandbox.excludedCommands` setting description saying listed\ncommands always run outside the sandbox; it now says every command in a\ncall must match an entry\n- Fixed shell and MCP calls that auto mode, a deny rule or a PreToolUse\nhook blocked, or that otherwise did not run, reading as if they ran in a\ncollapsed tool group\n- Fixed sandbox protections not applying to a worktree entered by\n`claude -p --resume` or `--continue`\n- Fixed hooks matching Bash not running on shell commands started by the\nMonitor tool; such hooks can block or ask, but not approve or rewrite\nthose commands\n- Fixed a settings file excluded with `--setting-sources` still\nsupplying some settings, such as auto mode rules and saved permission\nconsents\n- Fixed auto mode reporting a call as blocked, and listing it in\n`/permissions`, when its safety check gave no verdict\n- Fixed a Claude apps gateway Vertex upstream hanging for minutes when a\nGoogle token endpoint accepts the connection and never answers\n- Fixed the Claude apps gateway's start-up warning for a deprecated\nClaude Desktop key that it still serves as written saying \"stops being\naccepted\" after the key's end date\n- Fixed `/upgrade` opening the browser and starting a new login for\nplans billed through the App Store or Google Play; it now says where to\nchange the plan\n- Fixed `--resume`, and rewinding past a switch to another model after a\nrefusal, moving a session on a model name Claude Code doesn't recognize\nto a different model\n- Fixed requests failing when a gateway or cloud provider refuses one of\nClaude Code's beta headers by name: the request is sent again without it\n- Fixed model IDs spelled with a dot behind an LLM gateway, such as\n`claude-opus-4.8`, being treated as an older model with the wrong\ncontext window, output limit, effort, thinking mode and cost\n- Fixed Remote Control clients showing a stray \"Compacted (ctrl+o to see\nfull summary)\" row after /compact\n- Fixed the cloud sessions tip and the Remote Control idle notice\nshowing when an organization's policy turns those features off\n- Fixed a resumed claude.ai cloud session making a model call nobody\nasked for when the previous worker stopped just after receiving a new\nchat's files\n- Fixed WebFetch in Cowork cloud sessions silently dropping a PDF's text\npast 100,000 characters; it now says how much was unread and where to\nread on\n- Fixed Claude being told only that a command was declined after you\nstopped it with Esc or Stop in a cloud session or the IDE; it now also\nhears that the command may have run\n- Fixed blank lines at the top of a code block disappearing when the\ncode block opens a quote\n- Fixed a blank line appearing above some `⎿` rows in the transcript\nview (Ctrl+O)\n- Fixed vim mode `dw`, `dW`, `yw` and `yW` carrying on past the end of\nthe line, and made `w` and `W` stop on empty lines\n- Fixed x and Enter in the agent panel sometimes acting on the wrong\nagent when another agent started or finished\n- Fixed pasted text and dragged-in files being lost in Claude's question\ndialog unless the \"Other\" row had focus\n- Fixed pasted text being lost when a row in the prompt footer was\nselected\n- Fixed vim mode `p` over a character selection ignoring whether the\nyanked text was whole lines\n- Fixed vim mode `aw` and `iw` taking the line break at the end of a\nline\n- Fixed ↓ selecting footer items hidden by the ? help menu, the command\nlist or a paste hint\n- Fixed Esc on a command's panel, such as `/btw`, also interrupting the\nsubagent whose transcript is open\n- Fixed the welcome header in fullscreen mode showing the session's\nmodel while viewing a subagent or teammate that runs on a different\nmodel\n- Fixed the fullscreen transcript being left mid-conversation after\n\"Restore conversation\" in the rewind menu while scrolled up\n- Fixed a rare case where a deleted session could reappear in the resume\nlist as an almost empty entry\n- Fixed prompts containing tags such as `<bash-stdout>` or\n`<local-command-stdout>` not being acknowledged to a local stream-json\nhost\n- Fixed sessions staying untitled when the first prompt failed (for\nexample on a usage limit) and the conversation continued afterward\n- Fixed the skill file watcher checking every removed skill kept in\n`~/.claude/skills/.trash`, which added file system load that grew with\neach removal\n- Fixed the session name from /rename disappearing while Claude asks for\npermission or a plan decision, so side-by-side sessions stay\nidentifiable\n- Fixed background sessions that fail to start being reported as a\ndeleted daemon binary when the binary is still on disk\n- Fixed the tip and idle reminder about push notifications appearing\nwhen the push settings in `/config` are hidden or your organization has\nturned off Remote Control\n- Fixed `~/.claude/skills/.trash` and `~/.claude/plugins/.trash` growing\nwithout limit: each now holds about 1024 entries, whatever\n`cleanupPeriodDays` says\n- Fixed the Bash edit diff listing a whole file as changed when a CRLF\nfile under git's line-ending conversion was re-saved unchanged or had\none line edited\n- Self-hosted runner: Fixed an idle session moving to another runner\ninstead of pausing when the runner's request to pause it lost its\nconnection before Anthropic answered\n- Improved memory use in long headless and SDK turns that run many\nsubagents: the parent session no longer keeps each subagent's tool\nresults until the turn ends\n- Improved prompt history: Ctrl+R now matches text inside collapsed\n`[Pasted text]` pills\n- Improved the `/design-sync` upload prompt to show the folder, the\nproject and the files it will upload or delete\n- Improved `/permissions` review tab, now called Recently blocked: the\nfooter says what Esc will do with marked rows\n- Improved auto mode's blocked calls: messages name the command, say\nClaude may retry and auto mode checks again, and point to `/permissions`\nto review\n- Improved permission prompts: a long reason takes fewer rows, so it\npushes the command being approved off the screen on fewer terminals\n- Improved the cloud session error shown while a request refused for\nyour claude.ai login is still being retried: it now also suggests\n`claude auth login`\n- Improved the behavior of stored claude.ai, Team, and Enterprise logins\nwhen MDM and remote settings differ on base URL or `apiKeyHelper`\n- Improved `/config` in agent view to say how to stop agent view opening\nby default\n- Improved session auto-titles: a session that starts with a skill or a\nprompt-based command such as `/security-review` now gets a title from it\ninstead of staying untitled\n- Improved `--resume` speed and memory use on damaged transcripts\n- Improved `/context` speed in sessions with ten thousand or more MCP\ntools\n- Self-hosted runner: Improved the error shown when a session's branch\nisn't on the git remote: it now covers a never-pushed branch, says how\nto fix each case, and no longer suggests retrying\n- Updated the `/claude-api` skill: its Datadog setup for API tracing now\nsends the `dd-llmobs-enabled: true` header, as the Console does, and its\n`ant` install instructions drop the outdated macOS `xattr` step\n- Updated the bundled dataviz skill to advise printing y-axis tick\nlabels in full under 10,000, and horizontal ones in full under a million\nwhere they fit\n- Updated the bundled dataviz skill to answer donut and pie chart\nrequests with ranked bars or a segmented bar that prints its values\n- Changed Claude's file tools to ask before editing the local copy of\nyour organization's server-managed settings, as they do for your\nsettings files\n- Changed `/ultrareview` to check workspace trust before it runs git, as\n`claude ultrareview` does\n- Changed the Bash tool's shell to clear any inherited `which` alias or\nfunction and to stop passing exported `which`/`unsetenv` functions to\ncommands, so `which` is the system command or zsh builtin\n- Changed `/permissions` Recently blocked to refuse approving a call you\ncan't read in full, including one the terminal is too short to show\n- Changed auto mode in Cowork cloud sessions: a hook's allow of an MCP\ntool call now counts as no answer, so the classifier or a permission\nprompt decides\n- Changed hook `if` conditions such as `Monitor(tail *)` to match the\nMonitor tool's shell commands as `Bash(tail *)` matches Bash's\n- Changed the `claude-api` skill to ask to read a Managed Agents\nworkflow run's workflow before changing the agent to improve that run\n- Changed flagged requests to retry on another model, not end in a\nrefusal, when `ANTHROPIC_DEFAULT_OPUS_MODEL`, `availableModels` or\n`deniedModels` leaves only an older Opus model, or none\n- Changed idle compaction to also run for subscribers with telemetry\nturned off, and on Bedrock, Vertex, Foundry and LLM gateways once the\none-hour prompt cache is on\n- Changed `FORCE_HYPERLINK=false` (also `no` and `off`) to turn\nhyperlinks off instead of on\n- macOS: Changed `git grep` in most commands that Claude runs to use the\nC locale, to avoid a reported memory leak in macOS's regex library on\nfiles that aren't valid UTF-8\n- \\[VSCode] Fixed \"Clear authentication\" for MCP servers reporting\nsuccess when the saved sign-in could not be removed\n- \\[VSCode] Fixed missing spinner and Stop button while a queued\nmessage's hooks run\n- \\[VSCode] Fixed session group changes that cannot be saved, such as a\ndelete, failing silently; an error notification now appears\n- \\[VSCode] Fixed Cmd+F / Ctrl+F not opening the find widget in the plan\npreview tab\n- \\[VSCode] Fixed the voice dictation shortcut (Ctrl+D) doing nothing\nunder non-Latin keyboard layouts such as Russian, Greek or Hebrew\n- \\[VSCode] Fixed missed one-time saved scheduled tasks being deleted\nwithout asking when the extension opened without a chat\n- \\[VSCode] Changed `CLAUDE_CODE_DISABLE_CFC_PROMPT` to also stop the\nextension adding the Claude in Chrome instructions to a session's\nmessages; the browser tools stay available\n- \\[Cloud sessions] Added an Include completed button to the Scheduled\ntasks page when finished one-off tasks are the only ones hidden, so you\ncan show them without opening the Sort menu\n- \\[Cloud sessions] Fixed recently used self-hosted environments never\nappearing among the recent environments on the new session card\n- \\[Cloud sessions] Fixed cloud sessions reporting uncommitted changes\nevery turn after Claude moved a branch to a commit it had pushed from\nanother worktree\n- \\[Cloud sessions] Fixed the self-hosted environment details dialog in\nadmin settings squeezing its content out of view in very short windows\nor at high zoom; the dialog now scrolls\n- \\[Cloud sessions] Fixed the permission mode picker staying on Auto\nafter a running cloud or Remote Control session refused the switch; it\nnow shows the mode in use and tells you\n- \\[Cloud sessions] Improved scheduled tasks: runs in Anthropic's cloud\nnow load the plugins enabled on your claude.ai account\n- \\[Cloud sessions] Improved Test connection for GitHub Enterprise in\nadmin settings to also connect the way cloud sessions do, and to warn\nyou when that second test fails\n- \\[Cloud sessions] Improved cloud session transcripts: a rename row now\nnames the new title, and repository and environment lists show as a\ntable instead of one line of JSON\n- \\[Cloud sessions] Changed cloud sessions from the web, desktop and\nmobile apps to start even when a setup script exits with an error,\ninstead of failing to start\n- \\[Remote Control] Fixed the permission mode button in Remote Control\nsessions showing the wrong mode until you typed; while your computer is\nonline it now shows the real mode on open\n- \\[Claude Tag] Added a dismissible link to the Claude Tag API docs on\nthe Bundles and Channels tabs in admin settings, for Enterprise\norganizations with Slack connected\n- \\[Claude Tag] Fixed `@Claude !restart` giving up after one failed\nworkspace check in channels shared across Enterprise Grid workspaces; it\nnow retries, then asks you to run it again\n- \\[Claude Tag] Fixed a second confirmation DM and channel note when you\nconnect your Claude account from Slack twice from the same link within a\nfew minutes\n- \\[Claude Tag] Fixed follow-up messages in Slack showing no sign of\nprogress while Claude's session waits for a self-hosted runner; Claude\nnow posts a wait notice in the thread\n- \\[Claude Tag] Fixed Claude sometimes not answering a tag in its own\nthread in Slack Connect channels where both organizations have installed\nClaude\n- \\[Claude Tag] Fixed Retry on plugin and skill pages in Claude Tag\nadmin settings discarding unsaved access changes after a failed load;\nyour edits now stay in place\n- \\[Claude Tag] Fixed the repositories control in Claude Tag admin\nsettings showing the same action twice; its menu now lists only what the\nbutton doesn't already do\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-07T08:57:14Z",
          "tree_id": "9c9fbf6c970a0e2bf3cab44752abc4652a12827f",
          "url": "https://github.com/laurigates/dotfiles/commit/73e621340eca71403da43741990c77fddf440bac"
        },
        "date": 1794041880684,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.120273366,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013654112,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011178692000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010733243400000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0c509557f2022da18be1d128c2f22911249b881e",
          "message": "chore(deps): update pre-commit hook compilerla/conventional-pre-commit to v4.5.0 (#571)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n|\n[compilerla/conventional-pre-commit](https://redirect.github.com/compilerla/conventional-pre-commit)\n| repository | minor | `v4.4.0` → `v4.5.0` |\n\nNote: The `pre-commit` manager in Renovate is not supported by the\n`pre-commit` maintainers or community. Please do not report any problems\nthere, instead [create a Discussion in the Renovate\nrepository](https://redirect.github.com/renovatebot/renovate/discussions/new)\nif you have any questions.\n\n---\n\n### Release Notes\n\n<details>\n<summary>compilerla/conventional-pre-commit\n(compilerla/conventional-pre-commit)</summary>\n\n###\n[`v4.5.0`](https://redirect.github.com/compilerla/conventional-pre-commit/releases/tag/v4.5.0)\n\n[Compare\nSource](https://redirect.github.com/compilerla/conventional-pre-commit/compare/v4.4.0...v4.5.0)\n\n#### What's Changed\n\n- chore(pre-commit): autoupdate hooks by\n[@&#8203;pre-commit-ci](https://redirect.github.com/pre-commit-ci)\\[bot]\nin\n[#&#8203;149](https://redirect.github.com/compilerla/conventional-pre-commit/pull/149)\n- chore(deps): bump actions/checkout from 6 to 7 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;152](https://redirect.github.com/compilerla/conventional-pre-commit/pull/152)\n- ci: bump py-cov-action to latest and use SHAs consistently by\n[@&#8203;jgravois](https://redirect.github.com/jgravois) in\n[#&#8203;156](https://redirect.github.com/compilerla/conventional-pre-commit/pull/156)\n- Parse breaking change footer by\n[@&#8203;mate-amargo](https://redirect.github.com/mate-amargo) in\n[#&#8203;158](https://redirect.github.com/compilerla/conventional-pre-commit/pull/158)\n- chore(pre-commit): autoupdate hooks by\n[@&#8203;pre-commit-ci](https://redirect.github.com/pre-commit-ci)\\[bot]\nin\n[#&#8203;151](https://redirect.github.com/compilerla/conventional-pre-commit/pull/151)\n- chore(deps): bump actions/setup-python from 6 to 7 by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;154](https://redirect.github.com/compilerla/conventional-pre-commit/pull/154)\n\n#### New Contributors\n\n- [@&#8203;jgravois](https://redirect.github.com/jgravois) made their\nfirst contribution in\n[#&#8203;156](https://redirect.github.com/compilerla/conventional-pre-commit/pull/156)\n- [@&#8203;mate-amargo](https://redirect.github.com/mate-amargo) made\ntheir first contribution in\n[#&#8203;158](https://redirect.github.com/compilerla/conventional-pre-commit/pull/158)\n\n**Full Changelog**:\n<https://github.com/compilerla/conventional-pre-commit/compare/v4.4.0...v4.5.0>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-07T18:54:33Z",
          "tree_id": "823734f0199d282baffefbc1a98bf85a11663d3b",
          "url": "https://github.com/laurigates/dotfiles/commit/0c509557f2022da18be1d128c2f22911249b881e"
        },
        "date": 1794077718383,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10620346166666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013236574000000004,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.001117799,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0091063902,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d4fbb90d96f61bf7f6aad4353cb0dbe186d55d9b",
          "message": "chore(deps): update GitHub Actions (#570)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n|---|---|---|---|---|\n| [Homebrew/actions](https://redirect.github.com/Homebrew/actions) | |\nminor | `2026.10.26.1` → `2026.11.02.1` | |\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.264` → `v1.0.268` | `v1.0.269` |\n| [laurigates/.github](https://redirect.github.com/laurigates/.github)\n([changelog](https://redirect.github.com/laurigates/.github/compare/df99294a8638532ea848320d106ff17210beccb9..675e01b419ac7574254290ef888418a633ebf5e1))\n| action | digest | `df99294` → `675e01b` | |\n\n---\n\n### Release Notes\n\n<details>\n<summary>Homebrew/actions (Homebrew/actions)</summary>\n\n###\n[`v2026.11.02.1`](https://redirect.github.com/Homebrew/actions/releases/tag/2026.11.02.1)\n\n[Compare\nSource](https://redirect.github.com/Homebrew/actions/compare/2026.10.26.1...2026.11.02.1)\n\n##### What's Changed\n\n- Synchronize shared configuration by\n[@&#8203;BrewTestBot](https://redirect.github.com/BrewTestBot) in\n[#&#8203;958](https://redirect.github.com/Homebrew/actions/pull/958)\n- build(deps): bump the github-actions group across 1 directory with 2\nupdates by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;959](https://redirect.github.com/Homebrew/actions/pull/959)\n\n**Full Changelog**:\n<https://github.com/Homebrew/actions/compare/2026.10.26.1...2026.11.02.1>\n\n</details>\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.268`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.268)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.267...v1.0.268)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.267...v1.0.268>\n\n###\n[`v1.0.267`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.267)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.266...v1.0.267)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.266...v1.0.267>\n\n###\n[`v1.0.266`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.266)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.265...v1.0.266)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.265...v1.0.266>\n\n###\n[`v1.0.265`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.265)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.264...v1.0.265)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.264...v1.0.265>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-08T09:10:36Z",
          "tree_id": "f40bbe1ca0102332be6b5bda46491b6730e7c5db",
          "url": "https://github.com/laurigates/dotfiles/commit/d4fbb90d96f61bf7f6aad4353cb0dbe186d55d9b"
        },
        "date": 1794129077343,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.08319324166666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011347736000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.000969647,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.007920806200000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1822d2660fee6b99abdf42b8e1c064255b90ecbe",
          "message": "docs(rules): prefer Claude Code schedulers over LaunchAgents (#572)\n\nAdds the global rule\n`exact_dot_claude/exact_rules/prefer-claude-schedulers.md`. Lauri wants\nworkflows that move between machines and operating systems. A\nLaunchAgent is macOS-only machine state that nothing restores on a new\nmachine.\n\nThe rule orders the substrates. A cloud routine comes first, then a\nDesktop local task, then a GitHub Actions `schedule:`. An OS scheduler\nis the last resort, and using one requires a recorded reason. The rule\nalso covers keeping a Claude task re-creatable: a versioned `PROMPT.md`\npointer, worktree on, permission mode auto, and the settings written\ndown next to the prompt. It says not to move a deterministic job onto an\nLLM unless the agent acts on the output.\n\nPlatform facts come from code.claude.com/docs (desktop-scheduled-tasks,\nroutines, desktop-linux), read 2026-11-09. Desktop runs on Linux in\nbeta. The Linux page does not list scheduled tasks among the beta\nexclusions, but it also does not confirm them explicitly.\n\nThe always-loaded context goes from 57,594 to 60,251 bytes against the\n78,400 budget (`tests/test-claude-context-budget.sh`, STATUS=PASS).\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9AiPu1TmJF23zZrpZS\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-09T08:22:30+02:00",
          "tree_id": "ab683e40b179d55017b89c04eb4031fdc177bd6c",
          "url": "https://github.com/laurigates/dotfiles/commit/1822d2660fee6b99abdf42b8e1c064255b90ecbe"
        },
        "date": 1794205390511,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.08768845900000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011838321999999997,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010406642,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0079159742,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b8f4add79f7a2407e1df8f456de13bee619f3de6",
          "message": "fix(claude): keep ~/.claude/workflows out of chezmoi's exact_ purge (#573)\n\n## What\nAdd `workflows/` to `exact_dot_claude/.chezmoiignore`, and a\n`workflows/` fixture to `tests/test-claude-runtime-ignored.sh`.\n\n## Why\nevaluate-plugin's SessionStart hook\n(`hooks/sync-evaluate-skill-workflow.sh` in claude-plugins) copies its\nbundled `evaluate-skill.workflow.js` into `~/.claude/workflows/` so the\nWorkflow tool can resolve it by name. `~/.claude` is an `exact_` dir and\n`workflows/` was unlisted, so `chezmoi apply` prompted\n`.claude/workflows has changed since chezmoi last wrote it?` (`chezmoi\nstatus`: `AD`). A forced apply deletes it, and `evaluate-plugin-batch`\ncannot find the workflow until the hook restores it next session. The\nplugin is the source of truth, so the directory is ignored rather than\nversioned here.\n\n## Verification\n- `bash tests/test-claude-runtime-ignored.sh` → `PASS: 48 runtime\nentries survive chezmoi apply`.\n- With the ignore line commented out, the same test fails with `chezmoi\napply would DELETE ... .claude/workflows`.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BFSh78SGx7EQCMbvY\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-09T12:52:51+02:00",
          "tree_id": "2b7dcb98062e4660824deffb13737d71da988964",
          "url": "https://github.com/laurigates/dotfiles/commit/b8f4add79f7a2407e1df8f456de13bee619f3de6"
        },
        "date": 1794221622089,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11151597,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013584584,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011026744000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010307963600000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "67340a1dcda11364d9c46d5f4293d78e37eee19c",
          "message": "chore(mise): track pi at latest via the mise registry instead of the npm pin (#574)\n\n## What\nIn `private_dot_config/mise/config.toml.tmpl`, replace\n`\"npm:@earendil-works/pi-coding-agent\" = \"1.4.0\"` with `pi = \"latest\"`.\n\n## Why\n`mise use -g pi` had written `pi = \"latest\"` into\n`~/.config/mise/config.toml` outside chezmoi, so `chezmoi apply`\nprompted to drop it. `mise registry pi` maps the short name to\n`aqua:earendil-works/pi`, the same agent as the npm pin. With both\ninstalled, `command -v pi` resolved to the npm 1.4.0 copy, so the\n`latest` entry had no effect. The template now keeps a single install\nthat tracks the latest release.\n\n## Verification\n`chezmoi --source <worktree> diff ~/.config/mise/config.toml` shows only\nthe moved `pi` line and the removed npm line. The `DOTFILES_DIR` line in\nthat diff comes from rendering from a worktree.\n\n## After merge\nThe old npm install stays on disk until `mise prune` removes it.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BFSh78SGx7EQCMbvY\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-09T12:55:09+02:00",
          "tree_id": "b719c57f1dc69e7b4ce7a2a2fb2cdd2cd0499cbe",
          "url": "https://github.com/laurigates/dotfiles/commit/67340a1dcda11364d9c46d5f4293d78e37eee19c"
        },
        "date": 1794221751166,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10682505766666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013209648,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011110005999999998,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009299344400000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "831aef97e8087ae966c2a2a2ee686b11407282bd",
          "message": "feat(maint): add downloads-tidy sweep for ~/Downloads (#564)\n\n## What\n\n`scripts/downloads-tidy.sh` assigns every top-level `~/Downloads` entry\none bucket and acts on it. It runs daily at 19:37 via\n`com.lgates.downloads-tidy`, with `just -g downloads-tidy-dry` /\n`downloads-tidy` recipes.\n\n| Bucket | Decided by | Action |\n|---|---|---|\n| secret | name (`*.private-key.pem`, `*.p12`, recovery codes, …) or PEM\n`PRIVATE KEY` label | `rm`, off-hours only, ≥ 2 h old |\n| cert | `.crt/.cer/.der`, cert-only PEM, zip of only certs | Trash,\noff-hours only |\n| secret-suspect | gitleaks hit not decided above | report only |\n| installer | `.dmg/.pkg/.mcpb/…`, `.app`, zip holding an `.app`/`.exe`\n| Trash, ≥ 24 h |\n| redundant | `X (N).ext` byte-identical to `X`; archive whose every\nmember exists extracted | Trash, ≥ 24 h |\n| junk | zero bytes, stale partial downloads | Trash, ≥ 24 h |\n| route | glob in `~/.config/downloads-tidy/routes.tsv` (ships empty) |\n`mv` |\n| unrouted | everything else | report only |\n\n## Why\n\nKeys and certs should only sit in Downloads until they are imported into\na secret manager. `home-audit.sh` excludes Downloads as a separate\nscope, and nothing covered it.\n\nNo tier prints file content. gitleaks runs with `--redact=100` into a\ntemp report, and only each finding's top-level path is read back before\nthe report is deleted. A gitleaks-only hit is reported rather than\ndeleted, so a document quoting a key is never removed. Age is\n`kMDItemDateAdded`, because browsers keep the server's `Last-Modified`\nas the file's mtime.\n\n`kitten notify` needs a kitty tty, so under launchd the summary goes\nthrough `osascript display notification`.\n\n## Verification\n\n- `tests/test-downloads-tidy.sh` (`mise run test:downloads-tidy`): 22\nchecks pass. A mutation that sends secrets to Trash instead of `rm`\nmakes it fail (`secret still on disk`).\n- `shellcheck` clean; `plutil -lint` OK; pre-commit (justfile parse,\ngitleaks) passed.\n- A dry run on the real `~/Downloads` classified 5 secrets, 4 certs, 8\ninstallers, 5 redundant copies, 2 junk files and 86 unrouted entries,\nand acted on none of them.\n\n## Follow-up\n\n- #563: load the LaunchAgent after merge (nothing in the repo runs\n`launchctl`).\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD98xdr5u4uVnRuy29KY\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>\nCo-authored-by: claude[bot] <41898282+claude[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-10T13:54:15+02:00",
          "tree_id": "69880a2278f28e16d9675a6f93467046a3723876",
          "url": "https://github.com/laurigates/dotfiles/commit/831aef97e8087ae966c2a2a2ee686b11407282bd"
        },
        "date": 1794311695737,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.102624639,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012810136,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010662244,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009153924400000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f8f4cab09c01f6b51b53f7a092047debc510ed70",
          "message": "docs(rules): run a clipboard-fed command once, in Lauri's own terminal (#576)\n\n## What\n\nAdds one bullet to `copy-paste-commands.md`: a command that reads the\nclipboard (`pbpaste | <cmd>`) is run once in Lauri's own terminal, and\nits result is confirmed with a word, not pasted back under `!`.\n\n## Why\n\nOn 2026-11-10 Claude handed over `! pbpaste | gh secret set\nPORTFOLIO_ACTIONS_READ … && pbcopy </dev/null && gh secret list …`. It\nwas run in a terminal, and the command plus its output was then pasted\ninto the prompt under `!`. The first pasted line ran the command again.\nThe clipboard then held the copied terminal text, so the secret was\nreplaced with that text, and the dispatched workflow failed at its sweep\nstep about 20 seconds later (laurigates/repos-claude-config run\n42782157522). No token leaked: the copied text had none.\n\nThe existing bullet about hidden-input prompts under `!` covers an empty\nstdin. This is the neighbouring case where stdin is the clipboard and\nits content changes between two runs.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BrPdq4Q5AyCSCjRvK\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-10T14:17:14+02:00",
          "tree_id": "6da42130b4cf2e04fa93ce68459162673c59114c",
          "url": "https://github.com/laurigates/dotfiles/commit/f8f4cab09c01f6b51b53f7a092047debc510ed70"
        },
        "date": 1794313082564,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11220479900000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013820388,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011647374,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010265397800000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "672963c2660333eab42f46121bfbeafbd20c5e01",
          "message": "feat(maint): downloads-tidy routes for finance, camera files, and a keep destination (#577)\n\n## What\n\nRouting rules for `downloads-tidy` (#564), plus a `keep` destination.\n\n| Glob | Destination |\n|---|---|\n| `Telegram Desktop` | `keep`: stays in `~/Downloads`, left out of the\ndaily report |\n| `Invoice-E4A9CCC2-*.pdf`, `Receipt-*.pdf`, `eFina*Invoice*` |\n`~/Documents/finance/anthropic` |\n| `Tiliote *.pdf` | `~/Documents/finance/bank` |\n| `FVH ICT Billing_Reports*.csv` | `~/Documents/finance/fvh-billing` |\n| `YYYYMMDD_HHMMSS*.jpg` / `.mp4` (camera names) | `~/Pictures` /\n`~/Videos` |\n\n## Why\n\nLauri chose these destinations on 2026-11-10. Telegram Desktop is\nmaintained by hand, so it should not appear as \"to review\" every\nevening. `keep` is the only route that applies to directories, and the\nscript counts these entries as `TIDY_KEPT`.\n\n## Verification\n\n- `tests/test-downloads-tidy.sh` passes, with new checks for `keep` and\nfor the shipped routes file (camera jpg → Pictures, camera mp4 → Videos,\nnon-camera jpg stays unrouted). `shellcheck` is clean.\n- The finance rules were applied by hand on 2026-11-10: 19 files moved,\n`TIDY_FAILED=0`.\n- A dry run on the real `~/Downloads` reports `TIDY_REPORT=0\nTIDY_KEPT=1`. The one remaining file is a key waiting for the off-hours\nwindow.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD98xdr5u4uVnRuy29KY\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-10T14:20:16+02:00",
          "tree_id": "85b83fb37e96e6b45eac9f28b65783ca7b45d46d",
          "url": "https://github.com/laurigates/dotfiles/commit/672963c2660333eab42f46121bfbeafbd20c5e01"
        },
        "date": 1794313265319,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10786780833333333,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013335390000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010936792,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.04580142820000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "de075c5b1ef003ce1a70fc9b8490d310dd062c63",
          "message": "docs(claude): file follow-ups as issues instead of only mentioning them (#578)\n\nFollow-ups discovered during work are now filed as GitHub issues before\nthe turn ends, and the PR body and report link them.\n\nNo linked issue: a standing preference stated in session on 2026-11-10.\n\n## Why\n\n`development-process.md` said pre-existing bugs \"go in the report as\nfollow-ups\", and `CLAUDE.md` required an issue only for post-merge\nactions. laurigates/claude-plugins#3570 followed both and ended up with\neleven follow-ups written as prose in the PR body and the chat. They\nwere filed only after being asked for.\n\n## What changed\n\n- `exact_dot_claude/exact_rules/development-process.md`: the\nscope-discipline bullet now only keeps pre-existing bugs out of the\ndiff. A new \"File follow-ups\" bullet covers what to file (pre-existing\nbugs, unverified claims, known limits, deferred work), when (before the\nturn ends, unasked), and how (duplicate search, mark unverified parts,\nthe repo's metadata and grouping rules).\n- `exact_dot_claude/CLAUDE.md` § Git Workflow: the issue-per-follow-up\nbullet covers every follow-up, not only post-merge actions. The tripwire\nexception under it is unchanged.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BuRTUP3Nwiwc3t92h\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-10T18:47:22+02:00",
          "tree_id": "fd988aa88bff4b5c3c55b2230014f2364557530e",
          "url": "https://github.com/laurigates/dotfiles/commit/de075c5b1ef003ce1a70fc9b8490d310dd062c63"
        },
        "date": 1794329288024,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10741962233333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013463862,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011037208,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009251373000000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0442878ab8c6d8576540741ad5d1880a3adebc06",
          "message": "docs(claude): move rule evidence and procedures off the always-loaded surface (#580)\n\n## What\n\nA context-diet pass over the every-turn rules and both CLAUDE.md files.\nDated incidents, graded-run tables and the scheduled-task setup\nprocedure move to `docs/rules-evidence.md` and `docs/scheduled-work.md`.\nEach rule keeps its invariant and links to the new doc.\n\n- `agent-and-tool-selection.md`: the § Evidence block becomes a pointer.\nAll model-tier bullets and § Sanctioned exception stay, because\nclaude-plugins scripts cite them.\n- `prefer-claude-schedulers.md`: keeps the 4-tier table and adds a\none-paragraph invariant. The machine-change and LLM-cost detail move to\n`docs/scheduled-work.md`.\n- `copy-paste-commands.md`: every bullet stays; the incident narratives\nmove to the evidence doc.\n- `disk-full-recovery.md`: drops the cleanup-command list, which\n`macos-disk-usage`, `linux-disk-usage` and `hf-downloads` already hold.\n- Global `CLAUDE.md` (PR Reviews incident, `just -g` recipe list) and\nproject `CLAUDE.md` (the mise.lock bullet, now a pointer to ADR-0002).\n\n## Why\n\nThese files load on every turn. The cut is about 3.7K chars (~900\ntokens) per turn net, measured from the `git diff` removed/added line\ncharacter counts.\n\n## Checks\n\n- `mise run lint:docs`: `DANGLING_COUNT=0`\n- `gitleaks dir .`: no leaks\n- `mise run lint`: fails only in `lint:lua`, because luacheck cannot run\non this machine. No Lua is changed.\n\n## Post-merge\n\nRun `chezmoi apply ~/.claude` from the main checkout. Run it as a full\napply, not from the worktree.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99EussZXCErBg8Vcqa\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-11T10:30:24+02:00",
          "tree_id": "a2abaf9b5f2d2784dfb84780a3b4ab9115db21e6",
          "url": "https://github.com/laurigates/dotfiles/commit/0442878ab8c6d8576540741ad5d1880a3adebc06"
        },
        "date": 1794385869057,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11072514200000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013474580000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011283596,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0095565466,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1d6a8e3ca1cd0e886a461423a750fb967430feba",
          "message": "chore(blueprint): record the PRD's Draft status in the manifest (#582)\n\n## What\n\nAdds `\"status\": \"Draft\"` to the PRD-001 entry in\n`docs/blueprint/manifest.json`.\n\n## Why\n\n`docs/prds/project-overview.md` already has `status: Draft` in its\nfrontmatter (line 5). The manifest entry lacked the field.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99EussZXCErBg8Vcqa\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-11T11:25:44+02:00",
          "tree_id": "4a29925052ef177fc89114fd1afe54a8657da36f",
          "url": "https://github.com/laurigates/dotfiles/commit/1d6a8e3ca1cd0e886a461423a750fb967430feba"
        },
        "date": 1794389195550,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09001515166666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0009568690000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0008378652,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0075268362,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "40100e3924983ca3923e98bfb36aab3a0e477a27",
          "message": "feat(zsh): let ghi hand several issues to one Claude session (#584)\n\n## What\n\n`ghi` can hand several issues to Claude at once.\n\n- The fzf picker is multi-select: Tab marks a row, `^a` selects all,\nEnter confirms. The header line lists the keys, as `ghm` does.\n- `ghi 12 34 '#56'` accepts several numbers as arguments. A leading `#`\nand the completion suffix (`123[title]`) are stripped from each.\n- All selected issues go to one session as `/git-issue 12 34 56`. The\n`git-issue` skill already takes several issue refs and groups them\nitself, so `ghi` does not start one session per issue.\n\nSelecting a single issue behaves as before.\n\n## Verification\n\n- A stubbed probe (`gh`, `fzf` and `claude` replaced by shell functions,\n`extended_glob` set, the function text extracted from `dot_zshrc.tmpl`\nwith `sed`) passed 6 of 6 cases: single and multi picker selection, a\ntitle containing a later `#418`, a cancelled picker, single and multiple\narguments.\n- `chezmoi execute-template < dot_zshrc.tmpl | zsh -n /dev/stdin` exits\n0.\n- `mise run lint`: every task passed except `lint:lua`, which fails on\nthis machine because `luacheck` is not installed. This PR changes no\nLua.\n- Not run: the live picker in an interactive shell.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BGPF6vuE13w7U1kpY\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-11T11:42:34+02:00",
          "tree_id": "e296a1878b3c14032308dac1c10e8f24f6a7abc6",
          "url": "https://github.com/laurigates/dotfiles/commit/40100e3924983ca3923e98bfb36aab3a0e477a27"
        },
        "date": 1794390199289,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.113520224,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013576446,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011704618,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0105221972,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9ddd7deffa5707343689077ebcb526851d432a59",
          "message": "refactor(zsh): move the gh wrappers to their own file, test them, and dedupe (#587)\n\n## What\n\nFour commits, meant to be rebase-merged so each stays visible:\n\n1. **Move.** The `gh*` wrappers (pickers, the `ghm`/`ghrp` merge engine,\n`ghi`, `ghpc`) were 1113 lines of `dot_zshrc.tmpl`. They move verbatim\nto `private_dot_config/zsh/gh-wrappers.zsh`\n(`~/.config/zsh/gh-wrappers.zsh`), which `~/.zshrc` sources. Completions\nand fzf-tab previews stay in `.zshrc` because they need `compinit`.\n2. **Tests.** `tests/test-gh-wrappers.zsh` sources the shipped file with\n`gh`, `git`, `fzf`, `claude` and the prompts replaced by functions. `gh`\nanswers from per-PR JSON fixtures through the wrappers' own `--jq`\nprograms, run by the real `jq`. It is wired as `mise run\ntest:gh-wrappers`, into `mise run test`, and into the macOS CI job under\n`/bin/zsh`.\n3. **Behaviour change: `ghm <number>` uses the merge engine.** It used\nto check trust and method itself and call `gh pr merge` directly. It now\ngoes through `_gh_poll_merge`, so it gets the draft prompt, the\nmergeability wait, the update of a `BEHIND` branch (with CI wait and\nhead pin) and the conflict handoff to Claude. It still skips the per-PR\ny/N prompt.\n4. **Dedupe.** The CI/review jq expression (three copies) becomes jq\nfunctions `ci` and `rev`. The TTY colour block (13 copies) becomes\n`local $_GH_COLORS; _gh_palette <fd>`. The `repo#num` / `#num` branch\n(seven copies) becomes `\"${repo}#${num}\"`.\n\n## Verification\n\n- `tests/test-gh-wrappers.zsh`: 72 assertions pass under mise's zsh and\nunder `/bin/zsh`.\n- Teeth: a script broke eight guards one at a time (trust gate, head\npin, update-on-moved-base, hiding external PRs, conflict check, draft\ncheck, CI result, per-PR method). The suite failed for all eight, before\nand after the dedupe.\n- The seven assertions for commit 3 failed against the old `ghm` and\npass now.\n- `zsh -n` passes on the new file and on the rendered `.zshrc`.\n- `tests/test-mise-tasks.sh` (51 passed, 6 skipped),\n`tests/test-chezmoi-root-meta.sh`, `mise run lint:shell`, `mise run\nlint:docs` and `actionlint` exit 0.\n- Not run: the wrappers against live GitHub in an interactive shell, and\n`chezmoi apply` of the new target. The stub's `gh pr update-branch`\nmessages are taken from the strings the wrapper matches, not from a\nrecorded `gh` run.\n\n## Follow-ups\n\n- #586: `ghpc`'s picker fails with `bad pattern: *#` under\n`extended_glob`, found by the new test. It predates this PR and is not\nfixed here; the test's `ghpc` case turns the option off until it is.\n- A second PR, stacked on this branch, simplifies `_gh_poll_merge`'s\nreturn contract.\n\n## After merge\n\nFrom the main checkout: `chezmoi apply ~/.config/zsh/gh-wrappers.zsh\n~/.zshrc`, then `exec zsh`.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BGPF6vuE13w7U1kpY\n\n---------\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-11T12:24:00+02:00",
          "tree_id": "5dd20e5dbeff0a3c9d88eafe0659ffde5c6bc8c8",
          "url": "https://github.com/laurigates/dotfiles/commit/9ddd7deffa5707343689077ebcb526851d432a59"
        },
        "date": 1794392690100,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.1385155856666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015539398000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.001363928,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010780305600000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8163196cb2b9ae94fee581f36e32781946f45ebe",
          "message": "refactor(zsh): give _gh_poll_merge one result channel (#588)\n\nStacked on #587 (base branch `refactor/gh-wrappers`). Merge #587 first.\n\n## What\n\n`_gh_poll_merge`, the per-PR step behind `ghm` and `ghrp`, reported its\noutcome four ways: an exit code, `REPLY` (the `repo:base` key, or empty\nto mean \"skipped\"), the global `_GH_POLL_METHOD`, and a rewritten `argv`\nin which `--auto-method` was replaced by the chosen flag. It also reused\n`REPLY` for the head SHA returned by `_gh_update_and_wait`.\n\nNow:\n\n- Signature: `_gh_poll_merge <repo|\"\"> <num> <moved>\n<auto|rebase|squash> [gh pr merge flags...]`.\n- Exit status: 0 merged, 1 failed, 2 conflicting, 3 skipped. A skip used\nto be status 0 with an empty `REPLY`.\n- For merged and conflicting it sets `reply=(<base branch> <method>)`.\n- `_gh_batch_merge` takes the method the same way. `ghm` passes `auto\n--delete-branch`, `ghrp` passes `squash`.\n\nNo behaviour change is intended. The batch summary line now prints `auto\n--delete-branch` where it printed `--auto-method --delete-branch`.\n\n## Verification\n\n- `tests/test-gh-wrappers.zsh`: 84 assertions pass under mise's zsh and\n`/bin/zsh`. The 72 from #587 are unchanged and pass against the new\ncode; 12 new ones pin each exit status, the `reply` array, the\nexplicit-method confirmation (`ghrp`'s path), and that a merge into one\nbase does not trigger an update of a PR on another base.\n- Teeth: breaking ten guards one at a time made the suite fail each\ntime, including \"a merge is not recorded as moving the base\" and\n\"explicit method not checked against the recommendation\".\n- Not run: `ghrp` end to end (its `gh search prs` listing is not\nstubbed), and the wrappers against live GitHub.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BGPF6vuE13w7U1kpY\n\n---------\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-11T12:27:06+02:00",
          "tree_id": "b16b7f9d1409ece3636e7c31ab5e66c52a66e8fd",
          "url": "https://github.com/laurigates/dotfiles/commit/8163196cb2b9ae94fee581f36e32781946f45ebe"
        },
        "date": 1794392868466,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.104831727,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.001338638,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011442078000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0102390324,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1fc574023f7ba7d2a0bb629a683e53473a16b06b",
          "message": "chore(blueprint): upgrade manifest format to 3.4.0 at autonomy level 1 (#583)\n\n## What\n\nUpgrades `docs/blueprint/manifest.json` from blueprint format 3.3.0 to\n3.4.0 with `/blueprint-plugin:blueprint-upgrade` (blueprint-plugin\n3.51.6).\n\n- Adds the `automation` block: `autonomy_level: 1`, `interaction_mode:\n\"normal\"`, `work_orders.auto_draft` and `work_orders.auto_execute` both\n`false`.\n- Bumps `format_version` and `updated_at`, and appends the 3.3.0 to\n3.4.0 entry to `upgrade_history`.\n\n## Why\n\nFormat 3.4 is the version in which `blueprint-autorun.sh` reads the\n`task_registry` `auto_run`/`schedule` fields. Level 1 (ambient\nbookkeeping) lets the SessionStart probe run due deterministic tasks.\nThe migration suggested level 0 because no task has `auto_run: true`;\nlevel 1 was chosen in the upgrade prompt.\n\n## Effect today\n\n`blueprint-autorun.sh --report` against the upgraded manifest reports\n`AUTONOMY_LEVEL=1`, `RAN_COUNT=0`, `STATUS=OK`: seven tasks skipped as\n`manual` and two as `disabled`. Nothing runs until a task's `auto_run`\nis set to `true`.\n\n## Checks\n\n- Post-migration assertion: `jq -r .format_version\ndocs/blueprint/manifest.json` returns `3.4.0`.\n- `migrate-generated-rules-keys.sh --dry-run`: `ENTRIES=0`,\n`ISSUE_COUNT=0`, so no key migration was needed.\n- No deprecated generated commands were present.\n- Pre-commit hooks passed on the commit (check json, gitleaks, CI pins,\ndoc references).\n- `mise run test`: `lint:lua` fails locally because Homebrew's luacheck\n1.2.0 crashes on Lua 5.5 (lunarmodules/luacheck#147), which the task's\nown error message documents. This PR changes no Lua.\n\n`created_by.blueprint_plugin` stays at `3.2.0`; the 3.3 to 3.4 migration\ndocument does not touch it.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99gUXXG2VVjiXfA24z\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-11T12:31:48+02:00",
          "tree_id": "e68dc99e5ed1a4d2441653d6a47716f4c35285d5",
          "url": "https://github.com/laurigates/dotfiles/commit/1fc574023f7ba7d2a0bb629a683e53473a16b06b"
        },
        "date": 1794393156598,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13202585233333333,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015196454,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012884252000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0109196534,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1c34cb25c11d0a31f0f0a1db548f500f7b1bc1a4",
          "message": "docs(blueprint): run overdue maintenance — ADR ids, index fix, ADR-0018 to ADR-0025 (#585)\n\nStacked on #583 (base branch `worktree-chore-blueprint-upgrade-3.4`).\nMerge #583 first.\n\n## What\n\nThe blueprint maintenance tasks that `/blueprint:status` reported as\nnever run or overdue, one commit each:\n\n1. **sync-ids** — the 17 existing ADRs had no frontmatter, so the id\nregistry held only PRD-001 and PRP-001..003. Each ADR now carries `id:\nADR-NNNN` and is registered in `docs/blueprint/manifest.json`.\n2. **adr-validate** — the README index listed ADR-0005 as Accepted; its\nown Status section says Superseded. Fixed.\n3. **derive-plans** — eight decisions made in the 377 commits since\n2026-04-08 had no ADR. They are written up as ADR-0018 to ADR-0025:\n\n   | ADR | Decision |\n   |---|---|\n   | 0018 | Byte budget for always-loaded Claude context |\n   | 0019 | Worktree-first changes and guard hooks around chezmoi |\n   | 0020 | Marketplace plugins with a project-level pin |\n   | 0021 | Call org reusable workflows instead of local copies |\n   | 0022 | Exact CI toolchain pins instead of a lockfile |\n   | 0023 | Global justfile built from shared modules |\n   | 0024 | The PR decides its merge method |\n| 0025 | Git identity by location and hooks from a template directory |\n\n4. **derive-rules** — run in gaps-only mode. It wrote no rule files; the\nlast commit message lists which existing rule or test covers each\nrepeated fix pattern.\n\n5. **Review fixes** — `/code-review` found that five new ADRs linked an\nADR in their Related ADRs section that the `relates-to` frontmatter\nomitted, and that the recorded adr-validate run covered 17 ADRs, not 25.\nThe last commit adds the missing `relates-to` entries (frontmatter and\nregistry) and re-records the validation over all 25.\n\n## For review\n\n- **Task-registry counters are per-run, as the blueprint skills write\nthem.** `stats.items_created` holds the last run's count (derive-rules\nwent from 2 to 0) while `runs_total` accumulates.\nlaurigates/claude-plugins#3553 tracks removing those counters.\n- **Registry `created` is the document date.** ADR-0001 to ADR-0010 are\nregistered as 2025-12-13, the day the files were added; the README index\nshows their 2024-12 decision date. Each of those ADRs states both\n(\"2024-12 (retroactively documented 2025-12)\").\n\n- **ADR-0020 reverses the reasoning in #286.** That PR made the plugin\npin exhaustive on the premise that a project `enabledPlugins` map\nreplaces the global one. The current configure-plugin reference (1.43.4,\n`references/settings-json.md`) describes per-key merging, and the pin\nlists 44 of the marketplace's 50 plugins while `linux-plugin`, one of\nthe six unlisted, still loads here. The ADR records the pin as\nnon-exhaustive and says the merge behaviour was not checked against\nClaude Code's own documentation.\n- **The eight ADRs are derived from commit messages and the current\ntree.** The Options Considered sections reconstruct alternatives from PR\nbodies. Where a PR did not state a rejected option, the rejection reason\nis my reading of it.\n- **ADR-0018 onward use the five-section blueprint template with\nfrontmatter.** ADR-0001 to ADR-0017 keep the Nygard format and gain only\nthe `id` frontmatter. The README says so.\n- **The README index stays hand-written.** `generate-adr-index.sh\n--check` reports `markers_absent`. Adopting the generated block would\ndrop the Date column and needs `status` in the frontmatter of the 17\nolder ADRs.\n\n## Checks\n\n- `check-adr-numbers.sh`: `ADR_COUNT=25`, `REGISTRY_ADR_COUNT=25`,\n`STATUS=OK`.\n- `blueprint-sync-ids.sh`: `ADR_WITH_ID=25`, `TOTAL_NEEDS_ID=0`,\n`STATUS=OK`.\n- `mise run lint:docs`: `DANGLING_COUNT=0`, `STATUS=OK`.\n- A script checked that 21 file paths and 15 identifiers cited in the\nnew ADRs exist in the tree. One did not: `worktree.baseRef` is set in no\ntracked file, so ADR-0019 calls it Claude Code's default.\n- `mise run test`: every test task passed. `lint:lua` fails locally\nbecause Homebrew's luacheck 1.2.0 crashes on Lua 5.5; this PR changes no\nLua.\n\n## Follow-up\n\n- laurigates/claude-plugins#3610 — the manifest schema rejects\n`structure.has_ai_docs`, which this repository's manifest has carried\nsince before the upgrade. `/blueprint:status` reports it as a schema\nviolation until that issue is resolved.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99gUXXG2VVjiXfA24z\n\n---------\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-11T12:34:27+02:00",
          "tree_id": "bc6b35250654050413b6c3c52b185d16a378e037",
          "url": "https://github.com/laurigates/dotfiles/commit/1c34cb25c11d0a31f0f0a1db548f500f7b1bc1a4"
        },
        "date": 1794393312311,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13162570733333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015410534,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012900163999999999,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0108191102,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b6e4f97a276f83d020b46f5a7fa61cc372ddc5f9",
          "message": "fix(zsh): take the PR number from the first column in ghpc's picker (#591)\n\n## What\n\n`ghpc` with no argument could not read the PR number from the row picked\nin fzf. The extraction was `${selection##*#}`:\n\n- With `extendedglob` set, as `.zshrc` does, `*#` is a repeat operator\nand the expansion failed with `bad pattern: *#` for every row.\n- With the option off it stripped up to the last `#` in the row, so a PR\nwhose title mentions another number was mistaken for that number.\n\nIt now strips the single leading `#` and cuts at the first space, the\nform `ghi` already uses.\n\n## Verification\n\n- `tests/test-gh-wrappers.zsh`: the `ghpc` case runs under\n`extended_glob` again, on a PR titled `fix #418 thing`, and expects PR\n6. Against the old line the script aborted at that case (exit 1); with\nthe fix all 84 assertions pass.\n- Not run: `ghpc` in a live interactive shell.\n\nFixes #586\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BGPF6vuE13w7U1kpY\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-11T13:26:30+02:00",
          "tree_id": "de6ef4695b8b0dfc706761c22d1206dea2d21c54",
          "url": "https://github.com/laurigates/dotfiles/commit/b6e4f97a276f83d020b46f5a7fa61cc372ddc5f9"
        },
        "date": 1794396435171,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11695883266666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0014297988000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011473568000000003,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0186580578,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d295defbf8ff86c81aeb24798d06ee8134e43ec4",
          "message": "fix(zsh): keep the own-login cache across a ghm run (#592)\n\n## What\n\n`_gh_me` caches the user's login so the trust check does not call `gh\napi user` per PR. Every caller ran it inside `$(...)`, so the cache was\nwritten in a subshell and lost. A `ghm` picker run looked the login up\nonce for the picker and once more for each PR.\n\n- `_gh_me` now prints nothing. Callers call it and read `$_GH_ME`.\n- `ghm` and `_gh_trust_gate` call it in their own shell, before the\nsubstitutions that need the login.\n\nThe trust verdicts do not change.\n\n## Verification\n\n- `tests/test-gh-wrappers.zsh`, 89 assertions pass under mise's zsh and\n`/bin/zsh`. New cases count `gh api user` calls: a two-PR picker run\nmakes 1 (3 before the fix), `ghm <number>` makes 1, and a failed lookup\nis also cached (1, was 3).\n- Not run: `ghrp`, which reads the login the same way but has no test\nyet (#589), and a live run against GitHub.\n\nFixes #590\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BGPF6vuE13w7U1kpY\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-11T13:29:00+02:00",
          "tree_id": "1fbef027726ace8edc75ccfdd0c59844d811e21a",
          "url": "https://github.com/laurigates/dotfiles/commit/d295defbf8ff86c81aeb24798d06ee8134e43ec4"
        },
        "date": 1794396589061,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11869895733333335,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013914738000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011941532000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0090979052,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "645c6a0160ae96d3bc475251eefa4d5a9f3c2bca",
          "message": "fix(zsh): complete just module recipes after a non-matching root prefix (#611)\n\n## What\n\n`just labels::<TAB>` offered nothing in a justfile with modules.\n\n## Why\n\n- `_just_recipes_grouped` reads only the root `.recipes` of `just\n--dump`; module recipes are under `.modules` and come only from just's\nnative completer.\n- The function set `added=1` after every `_describe` call, so it\nreturned success for any justfile with a recipe and the native completer\nnever ran. A group now counts only when `_describe` added a match.\n- `emulate -L zsh` turned off `extendedglob`, which `_describe` uses to\nsplit `name:description`. Outside fzf-tab the completer added no match\nfor anything. It is removed; the completion system already sets its own\noptions.\n\n## Verification\n\n- `tests/test-just-completion.sh` (new, `mise run\ntest:just-completion`): drives a bare interactive zsh over a pty in a\nfixture justfile with one root recipe and one module. Before the change\n0 of 3 passed; with only the `emulate` line removed the control passed\nand both module cases failed; with both changes 3 of 3 pass.\n- Under the real zshrc with fzf-tab, loading the fixed file ahead of\n`~/.zfunc` in `laurigates/mcu-tinkering-lab`: `just build-a<TAB>` gives\n`build-all`, `just labels::bla<TAB>` gives `labels::blade`, `just\nlabels::test-<TAB>` gives `labels::test-cut`. Before the change `just\nlabels::bla<TAB>` inserted nothing.\n- `mise run test` (the full suite) was not run.\n\n## Follow-up\n\n- #610: `just <module> <TAB>` still lists root recipes, and module names\nare not offered as a group.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9AH3eoKcUhnUnKZXc1\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-12T10:04:28+02:00",
          "tree_id": "dd3ce7a13756987ec2d2f63ba90898f209d7b1f4",
          "url": "https://github.com/laurigates/dotfiles/commit/645c6a0160ae96d3bc475251eefa4d5a9f3c2bca"
        },
        "date": 1794470710559,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13475306433333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015530548000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013054718,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010879277800000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "12147732e90aa2ecc4837bd309ec2f5c94ad82cf",
          "message": "chore(deps): update chezmoi to v2.74.0 (#569)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n| [chezmoi](https://redirect.github.com/twpayne/chezmoi) | tools | minor\n| `2.73.3` → `2.74.0` |\n\n---\n\n### Release Notes\n\n<details>\n<summary>twpayne/chezmoi (chezmoi)</summary>\n\n###\n[`v2.74.0`](https://redirect.github.com/twpayne/chezmoi/releases/tag/v2.74.0)\n\n[Compare\nSource](https://redirect.github.com/twpayne/chezmoi/compare/v2.73.3...v2.74.0)\n\n#### Changelog\n\n##### Features\n\n-\n[`e5ae319`](https://redirect.github.com/twpayne/chezmoi/commit/e5ae319347c3efa0acbc3d2ab2a01e5abf62b276)\nfeat: Remove deprecated remove command\n-\n[`1ff1bf6`](https://redirect.github.com/twpayne/chezmoi/commit/1ff1bf6bbefc24260ec7deeb397622e9d6ec6906)\nfeat: Add skip conflicts option to apply command choices\n-\n[`2871e65`](https://redirect.github.com/twpayne/chezmoi/commit/2871e65d104188da02da227b68f52a0e9a3b25e6)\nfeat: Mark builtin KeePassXC YubiKey support as no longer experimental\n-\n[`1ef68b6`](https://redirect.github.com/twpayne/chezmoi/commit/1ef68b6a68957ed4763cfb3e85aacdcc3aec937c)\nfeat: Mark builtin gopass support as no longer experimental\n-\n[`2942259`](https://redirect.github.com/twpayne/chezmoi/commit/2942259284f2c4db7e00da6cd979f41e44008e17)\nfeat: Mark 1Password Connect support as no longer experimental\n-\n[`d4283d3`](https://redirect.github.com/twpayne/chezmoi/commit/d4283d35849e2e1bdfe986b6e541ee840a065051)\nfeat: Mark ssh command as no longer experimental\n-\n[`8c0e205`](https://redirect.github.com/twpayne/chezmoi/commit/8c0e20531ee2c35b847f5316822496c13383cb5f)\nfeat: Mark docker command as no longer experimental\n-\n[`da3406f`](https://redirect.github.com/twpayne/chezmoi/commit/da3406f7aa2a114322334578639812684016d352)\nfeat: Check permissions of age identity files when using builtin age\n\n##### Fixes\n\n-\n[`05ff7ad`](https://redirect.github.com/twpayne/chezmoi/commit/05ff7ad9c11a44769b14dd4244ae3dd7ebbecce5)\nfix: Correct root group entries for keepassxc builtin mode\n\n##### Documentation\n\n-\n[`cdbbdc0`](https://redirect.github.com/twpayne/chezmoi/commit/cdbbdc0fbe0e1b80433c937640cfe8542eda269a)\ndocs: Miscellaneous tidy-ups\n-\n[`b4fc914`](https://redirect.github.com/twpayne/chezmoi/commit/b4fc914be8c870e34bdaa456b73e7851b2c029d9)\ndocs: Add links to articles and video\n-\n[`256e5de`](https://redirect.github.com/twpayne/chezmoi/commit/256e5de2ca6820077b69f51d925cbfae163d8687)\ndocs: Add more links to commands\n-\n[`cc35e8b`](https://redirect.github.com/twpayne/chezmoi/commit/cc35e8bc0716f33c2a6476305778dc95b2e0ed1d)\ndocs: Add link to article\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>\nCo-authored-by: Lauri Gates <lauri.gates@gmail.com>",
          "timestamp": "2026-11-12T12:50:53+02:00",
          "tree_id": "9d170bd1928f386462da338d85d0e8f819916dc2",
          "url": "https://github.com/laurigates/dotfiles/commit/12147732e90aa2ecc4837bd309ec2f5c94ad82cf"
        },
        "date": 1794480698635,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13681278700000002,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015799326000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013424134000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0116202982,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "noreply@anthropic.com",
            "name": "Claude",
            "username": "claude"
          },
          "committer": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "distinct": true,
          "id": "18e3285181659237ee382facf4870ed622977f56",
          "message": "docs(mcp): say what the registry's enabled field does\n\nThe [mcp_servers] comment said all servers are disabled by default to\nkeep context small, which reads as an on/off switch. Nothing installs\nfrom the registry. The only reader of `enabled` is\nexecutable_cleanup-mcp-servers.sh.tmpl, which removes the servers marked\n`enabled = true`. The comment now says that and points at the README\nsection that documents it.\n\nCloses #566\n\nCo-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD9AyWjT3fSXTDy1sNHi",
          "timestamp": "2026-11-12T13:02:41+02:00",
          "tree_id": "8f76a019d895662461922607ea7afec52384ae33",
          "url": "https://github.com/laurigates/dotfiles/commit/18e3285181659237ee382facf4870ed622977f56"
        },
        "date": 1794481411482,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.1313375476666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015387552,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013045196000000003,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011096823799999999,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9697a182880cd93a055a1afbaf8d2b0a0ed3ceef",
          "message": "docs(claude): move chezmoi-conventions reference detail to docs (#602)\n\n## What\n\n`.claude/rules/chezmoi-conventions.md` keeps its invariants and the same\n`paths:` globs. The three long reference sections (source-path command\ntable, source-root leak and `.chezmoiignore` anchoring, `just -g` search\npath) move verbatim to `docs/chezmoi-conventions.md`, each replaced by a\nshort bullet list and a pointer. This is the first option in #581 and\nfollows the existing `chezmoi-apply-hazards` rule and doc pair. Two\npointers in `docs/justfile-architecture.md` follow the move. Closes\n#581.\n\n## Evidence\n\n- `wc -c .claude/rules/chezmoi-conventions.md`: 9831 bytes on main, 5874\non this branch (40% smaller).\n- `mise run lint:docs` exits 0 (no dangling references). A reviewer\nchecked that each invariant of the original rule is still in the rule or\nthe doc.\n\n## Limits\n\n- How often the rule loads was inferred from its globs in #581, not\nmeasured. The commit body and the doc header state it as fact.\n- The second option in #581 (narrower globs per topic) is not applied;\nthe rule still loads about 1.5k tokens on the same edits.\n\n## Follow-ups\n\n#595: three hooks cite this rule for headings it does not contain\n(pre-existing).\n\n---\n_Generated by [Claude\nCode](https://claude.ai/code/session_01JkCD9AyWjT3fSXTDy1sNHi)_\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-12T13:34:07+02:00",
          "tree_id": "adc3f61bfdfbebb40d7c939c2dce887e175c8c04",
          "url": "https://github.com/laurigates/dotfiles/commit/9697a182880cd93a055a1afbaf8d2b0a0ed3ceef"
        },
        "date": 1794483289825,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.097038128,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0014945554000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012472097999999998,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0135180084,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ef030f4e5fa188fd9474ae9fab4c1ae3c17a4a3",
          "message": "chore(claude): switch kitty skill and rule to kitty-plugin (#603)\n\n## What\n\n- Enables `kitty-plugin@laurigates-claude-plugins` in\n`exact_dot_claude/modify_settings.json`.\n- Deletes the local `skills/kitty-show-image/` and the always-loaded\n`exact_rules/kitty-agent-interaction.md`. kitty-plugin 2.0.0 ships\n`kitty-show-image` with a byte-identical `show-image.sh`, and\n`kitty-remote-control` carries the rule's content as an on-demand skill.\n- Points `diagrams.md` and `copy-paste-commands.md` at\n`kitty-plugin:kitty-show-image`.\n- Lowers the budget in `tests/test-claude-context-budget.sh` by the\nmeasured change (56,631 to 54,984 bytes).\n\nRefs #575. The issue stays open for the per-machine steps below.\n\n## Behaviour change to accept\n\nThe \"never mutate the live terminal without an explicit ask\" guardrail\nstops being loaded on every turn; the plugin skill loads only when\ntriggered, and names \"an out-of-band channel\" where the rule named\n`telegram-notify`. #575 asks for this move.\n\n## After merge, on each machine (main checkout, not a worktree)\n\n1. `chezmoi status ~/.claude` and `chezmoi diff -r ~/.claude`, then\napply `~/.claude/settings.json` and `~/.claude/rules`. The apply removes\n`~/.claude/rules/kitty-agent-interaction.md`.\n2. `rm -r ~/.claude/skills/kitty-show-image`. `skills/` is not an\n`exact_` directory, so chezmoi leaves it, and two `kitty-show-image`\nskills are listed until it is gone.\n3. Check `/plugin` lists kitty-plugin as enabled.\n\n## Evidence\n\nThe Claude config tests and `lint:shell`/`lint:docs` pass in a Linux\ncontainer. No test checks that a plugin-qualified skill reference\nexists; the two references were checked by hand against the marketplace\nclone. Not run: `lint:lua`, `lint:actions`, the docker task, gitleaks.\n\nNo project pin was added to `.claude/settings.json`: ADR-0020 makes that\nlist non-exhaustive and no test requires it.\n\n---\n_Generated by [Claude\nCode](https://claude.ai/code/session_01JkCD9AyWjT3fSXTDy1sNHi)_\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-12T13:40:28+02:00",
          "tree_id": "8b3c43854e0a0846ec3e2b77380e95da5fcd7e6d",
          "url": "https://github.com/laurigates/dotfiles/commit/8ef030f4e5fa188fd9474ae9fab4c1ae3c17a4a3"
        },
        "date": 1794483671388,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10578419066666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012972014000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011236278000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0097673792,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d0e3a69ce655e139c0b6ca675a7ca0fb6ab8b19f",
          "message": "feat(scripts): hold platform charts and title-check-only PRs in renovate-triage (#604)\n\n## What\n\n`renovate-triage` in `private_dot_config/just/git.just`:\n\n- New `HOLD-platform` bucket, evaluated before SAFE: a PR whose title\nmatches the `platform` recipe parameter gets no merge line. The default\nlists public chart names (argo-cd, cert-manager, external-dns,\ningress-nginx, relay-proxy and others); `platform=''` turns it off.\n- SAFE now needs at least one passing check that is not a PR-title\ncheck, and the SAFE listing prints the passing check names.\n- A failing or pending PR-title check still holds the PR. The first\nversion of this branch dropped title checks from those tests as well,\nwhich made a PR with a red title job SAFE; a fresh review caught it and\ndeb25cb fixes it with fixtures that fail without the fix.\n\nCloses #532.\n\n## Evidence\n\n- `bash tests/test-renovate-triage-buckets.sh` (new, gh stub with\nfixtures): 16 PASS, exit 0. It failed on 5 of 7 default-run assertions\nbefore the change; the commit body of 6589f0d says 6, which is a\nmiscount.\n- `bash tests/test-renovate-triage-archived.sh`,\n`tests/test-mise-tasks.sh` (`passed=47 failed=0 skipped=8`),\n`shellcheck`, `mise run lint:shell`: exit 0.\n- Not run: the recipe against the real `gh`, gitleaks, the full `mise\nrun test`.\n\n## After merge\n\n`just apply ~/.config/just/git.just` from the main checkout, so `just -g\nrenovate-triage` picks up the change.\n\n## Follow-ups\n\n#599: the \"CI never installs the bumped pins\" case from #532 is not\nsolved, `renovate-risk` was not checked, and two test-pinning gaps.\n\n---\n_Generated by [Claude\nCode](https://claude.ai/code/session_01JkCD9AyWjT3fSXTDy1sNHi)_\n\n---------\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-12T13:50:33+02:00",
          "tree_id": "36ac7da6a325b0bad7151b70a4ab27416949b9da",
          "url": "https://github.com/laurigates/dotfiles/commit/d0e3a69ce655e139c0b6ca675a7ca0fb6ab8b19f"
        },
        "date": 1794484283355,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13995163466666669,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015848254,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013340474000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.012005961600000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ab2f6e003898a495dce33b13f7cf04b0243de902",
          "message": "feat(claude): add telegram-send-file and retire telegram-send (#605)\n\n## What\n\n- `dot_local/bin/executable_telegram-send-file` (`telegram-send-file\nFILE [caption]`): picks `sendPhoto`, `sendVideo` or `sendDocument` by\nMIME type, refuses a missing or oversized file before any network call,\nand never prints the token. Documented in the telegram skill. Closes\n#519.\n- Removes the third-party `telegram-send` from\n`.chezmoidata/uv_tools.toml` and the mise config, and rewrites the skill\nsection that compared against it. Refs #517, which stays open for the\nper-machine uninstall.\n\n## Evidence\n\n- `tests/test-telegram-send-file.sh` (curl stub on PATH, asserted to be\nthe one that ran): 81 checks pass, covering image, video, other,\noversize with curl never called, missing file, missing env, and no token\nin output.\n- `mise run test:ci-pins`, `mise run lint:shell`: exit 0.\n- Not verified: no live upload was made, so the first acceptance box of\n#519 (a video, an image and another file arrive in the chat) is open.\nMerging closes #519 through the commit message; the live send is step 2\nbelow.\n- Not run: gitleaks, the full `mise run test`.\n\n## After merge, on each machine\n\n1. From the main checkout: `chezmoi apply\n~/.local/bin/telegram-send-file ~/.claude/skills/telegram`\n2. Send one image, one video and one other file with\n`telegram-send-file` and confirm each arrives.\n3. `uv tool uninstall telegram-send ; mise uninstall --all\npipx:telegram-send ; rm -f \"$HOME/.config/telegram-send.conf\"\n\"$HOME/Library/Application Support/telegram-send.conf\"`. The `mise\nuninstall --all` form comes from `mise uninstall --help` and was not\nrun. The two `.conf` files hold a bot token and chat id.\n\n## Follow-ups\n\n#597: `telegram-notify`'s exit code on a config error, two test gaps,\nthe MB versus MiB limit assumption, stale tool counts in docs, and the\nmissing prune step for removed tools.\n\n---\n_Generated by [Claude\nCode](https://claude.ai/code/session_01JkCD9AyWjT3fSXTDy1sNHi)_\n\n---------\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-12T13:56:58+02:00",
          "tree_id": "98d9f48620bd239eff9b6d6df3d524a227c3c0ce",
          "url": "https://github.com/laurigates/dotfiles/commit/ab2f6e003898a495dce33b13f7cf04b0243de902"
        },
        "date": 1794484656766,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.115274114,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011861226,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.001040903,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0094104254,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2bbcddfedc0a34f40894cc660fe73dd9b89050bd",
          "message": "test(zsh): cover ghrp and commit the mutation check for the gh wrappers (#600)\n\n## What\n\n- `tests/test-gh-wrappers.zsh` now runs `ghrp`: the stub `gh` keeps the\n`--repo` value, stores fixtures per repo, and answers `api user/orgs`\nand `search prs`; the fzf stub accepts `<owner/repo>#<n>` picks. The\nsuite goes from 89 to 108 assertions. Closes #589.\n- `tests/test-gh-wrappers-teeth.py` runs the suite against 22\nsingle-line mutants of `gh-wrappers.zsh`, each written to a temp copy\nand passed through `GH_WRAPPERS_SRC`. A target that does not occur\nexactly once, a survivor, or a mutant killed by the wrong assertion\nexits non-zero. Closes #593.\n- A fresh review found the suite hung when stdin was a terminal or an\nopen pipe (the stub's `jq -s` read stdin when no fixture existed). Fixed\nin 5cc244f.\n\n## Evidence\n\nLinux container, zsh 5.9, `LC_ALL=C.UTF-8`:\n\n- `zsh tests/test-gh-wrappers.zsh` on main: `Passed: 89 Failed: 0`; on\nthis branch, also under a pty and with a fifo as stdin: `Passed: 108\nFailed: 0`.\n- `python3 tests/test-gh-wrappers-teeth.py`: `All 22 mutations killed.`,\nabout 95 s.\n- `tests/test-mise-tasks.sh`: `passed=47 failed=0 skipped=8`. `mise run\nlint:shell`: exit 0.\n\nNot run here: `actionlint` on the `smoke.yml` change, gitleaks, the full\n`mise run test`, and the new CI step on macOS with `/bin/zsh`. CI on\nthis PR is the first run of each.\n\n## Decision for the owner\n\n#593 left open whether the mutation check joins `mise run test`. This PR\nkeeps it out of the local tier (`test:gh-wrappers-teeth` is a separate\ntask, exempted in `tests/test-mise-tasks.sh`) and adds it as a step on\nthe macOS smoke job, which costs about 23 suite runs per CI run.\nDropping the `smoke.yml` step leaves it as an on-demand task.\n\n## Follow-ups\n\n#598: two existing assertions and one new one that cannot fail, the\nunverified `gh search prs` bot shape, and the missing `testing.md` row.\n\n---\n_Generated by [Claude\nCode](https://claude.ai/code/session_01JkCD9AyWjT3fSXTDy1sNHi)_\n\n---------\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-12T14:06:52+02:00",
          "tree_id": "e9d44cf5d0b4e67a7bde9dc9139a5520db100937",
          "url": "https://github.com/laurigates/dotfiles/commit/2bbcddfedc0a34f40894cc660fe73dd9b89050bd"
        },
        "date": 1794485259084,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13233297900000002,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015613562000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013063416000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011753104400000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "noreply@anthropic.com",
            "name": "Claude",
            "username": "claude"
          },
          "committer": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "distinct": true,
          "id": "1f7ededa13aaf5cf56ce162c8fef01436e42fb83",
          "message": "docs(ci): cite the earlier issue for the macOS clone failure\n\n#606 was filed for the same failure a minute before #608, which is now\nclosed as its duplicate.\n\nRefs #606\n\nCo-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD9AyWjT3fSXTDy1sNHi",
          "timestamp": "2026-11-12T14:11:42+02:00",
          "tree_id": "3e77ce28987659fcdb91aa62f1854aa7b62dfa4b",
          "url": "https://github.com/laurigates/dotfiles/commit/1f7ededa13aaf5cf56ce162c8fef01436e42fb83"
        },
        "date": 1794485545898,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12255675433333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011605072000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010243117999999998,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0089199584,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "354b4714bc4cd96c1ec64296dcecb23a9c2cab52",
          "message": "fix(zsh): name the gh wrappers' colour variables at each call site (#615)\n\n## What\n\nThe functions in `private_dot_config/zsh/gh-wrappers.zsh` that print\ncolours declared them with `local $_GH_COLORS`. Each call site now names\nthe nine variables:\n\n```\nlocal green red yellow cyan magenta dim bold rst alarm; _gh_palette 1\n```\n\nThe `_GH_COLORS` array is removed. Nothing else read it.\n\n## Why\n\nIn a shell that has the functions but not the array, `local $_GH_COLORS`\nis a bare `local`, and zsh prints every parameter in scope, exported\nvariables included (#612). With the names written out, the declaration\ndepends on no global.\n\nOf the three options in #612, this is the first. The issue records no\nchoice between them; Claude picked this one. The reasons:\n\n- The `:?` guard would stop the listing by aborting, so `ghm <pr>` would\nno longer work in the shell where the problem was seen. It merged there\nbefore.\n- An associative array owned by `_gh_palette` would change every\n`$green`-style reference in the file.\n\nThe cost is that the list of names is repeated at 13 call sites. The\nfirst new test below fails when one of them differs from what\n`_gh_palette` assigns.\n\n## Correction to #612\n\nThe issue counts 14 functions. `grep -n 'local $_GH_COLORS'` on `main`\nat 1f7eded returns 14 lines: 13 call sites and the usage comment on line\n10.\n\n## Tests\n\n`tests/test-gh-wrappers.zsh`:\n\n- Every `_gh_palette <fd>` call in the source follows a literal\ndeclaration of exactly the names `_gh_palette` assigns. This covers all\n13 call sites, including functions the suite does not run.\n- `ghm 5` run after `unset -m '_GH_*'` does not print an exported canary\nvariable, and still merges. This is the state from #612.\n\n`tests/test-gh-wrappers-teeth.py` gains one mutation for each check.\n\n| Command | Result |\n|---|---|\n| `LC_ALL=C.UTF-8 zsh tests/test-gh-wrappers.zsh`, new tests on the old\nsource | `Passed: 111 Failed: 2`; the two failures are the two new\nchecks |\n| same, on this branch | `Passed: 113  Failed: 0` |\n| `LC_ALL=C.UTF-8 python3 tests/test-gh-wrappers-teeth.py` | `All 24\nmutations killed.` |\n| `python3 scripts/check-doc-references.py --strict` (`lint:docs`) |\nexit 0 |\n| `zsh -n` on both zsh files | exit 0 |\n\nRun in a Linux cloud container with zsh 5.9.\n\nNot run locally: `mise run lint`, `mise run test`, `pre-commit` and\n`gitleaks`. Their tool installs need GitHub API access to other\nrepositories, which this session does not have. CI runs them.\n\n## Follow-ups\n\n- #616: apply the file on each machine after this merges.\n- #613: the pickers fail with a jq compile error in the same\nfunctions-only shell, because `_GH_JQ_PR_DEFS` is also absent there.\n- #614: the suite fails four assertions when no UTF-8 locale is set.\n\nFixes #612\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9DGRXqGUJ3jbPxnMhU\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-12T18:46:07+02:00",
          "tree_id": "7715348229f617495dee9096290be2f292e98842",
          "url": "https://github.com/laurigates/dotfiles/commit/354b4714bc4cd96c1ec64296dcecb23a9c2cab52"
        },
        "date": 1794502012728,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.090464474,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012256372000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010484048,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.008919831,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "96d72bfea0bc1c1fba85af4ca290afdfb6b8c44e",
          "message": "docs(claude): add the bare-declaration symptom to the zsh-gotchas rule (#617)\n\n## What\n\n`exact_dot_claude/exact_rules/zsh-gotchas.md` gains a fifth symptom row:\n\n| Symptom | Mechanism |\n|---|---|\n| A function prints hundreds of `NAME=value` lines before its real\noutput | `local $names` with `names` empty is a bare `local`, which\nlists every parameter in scope, exported tokens included |\n\nThe paragraph below the table now says which of the five are zsh-only,\nand names the hooks-plugin guard that blocks writing such a line.\n\n## Why\n\nThis rule is the always-loaded pointer to `tools-plugin:zsh-gotchas`;\nits symptom table is what sends a session to the skill. The listing from\n#612 had no row, so a session seeing it had nothing pointing at the\ndeclaration.\n\nThe rule is the recognition half. The prevention half is a hook in\nlaurigates/claude-plugins#3630, which blocks an Edit or Write that adds\nsuch a line to a shell file, and which also adds the matching section to\nthe skill.\n\n## Merge order\n\nMerge after laurigates/claude-plugins#3630 is merged and released. Until\nthen the rule names a hook and a skill section that the installed\nplugins do not have.\n\n## Tests\n\n| Command | Result |\n|---|---|\n| `bash tests/test-claude-context-budget.sh` | `PASS=4 FAIL=0`,\n`STATUS=PASS` |\n| `bash tests/test-claude-config.sh` | `13 passed, 0 failed` |\n| `python3 scripts/check-doc-references.py --strict` | exit 0 |\n\n## Follow-ups\n\n- #618: apply `~/.claude` on each machine after this merges.\n\nRefs #612\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9DGRXqGUJ3jbPxnMhU\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-12T21:12:11+02:00",
          "tree_id": "f9ac04962a4f6e7ea9805d2f7556a81dc9af6942",
          "url": "https://github.com/laurigates/dotfiles/commit/96d72bfea0bc1c1fba85af4ca290afdfb6b8c44e"
        },
        "date": 1794510785934,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.131579759,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015967479999999998,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013512806000000003,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0109762516,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a257bda23952942069147168388d3987948825d4",
          "message": "chore(deps): update @anthropic-ai/claude-code to v2.1.322 (#620)\n\nThis PR contains the following updates:\n\n| Package | Change |\n[Age](https://docs.renovatebot.com/merge-confidence/) |\n[Confidence](https://docs.renovatebot.com/merge-confidence/) |\n|---|---|---|---|\n|\n[@anthropic-ai/claude-code](https://redirect.github.com/anthropics/claude-code)\n| `2.1.318` → `2.1.322` |\n![age](https://developer.mend.io/api/mc/badges/age/npm/@anthropic-ai%2fclaude-code/2.1.322?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/npm/@anthropic-ai%2fclaude-code/2.1.318/2.1.322?slim=true)\n|\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code\n(@&#8203;anthropic-ai/claude-code)</summary>\n\n###\n[`v2.1.322`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21322)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.321...v2.1.322)\n\n- Added fast mode on Vertex in the global, us and eu regions, falling\nback to standard speed if Vertex refuses it\n\n###\n[`v2.1.321`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21321)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.319...v2.1.321)\n\n- Added Claude Fable 5.2 (`claude-fable-5-2`), now the default Fable\nmodel — 1M context, $8/$40 per Mtok with $0.20/Mtok cache reads\n- Added `--settings <file>` to `claude remote-control`, which applies a\nsettings file to every session it starts; if the file changes, no new\nsession starts until you restart `claude remote-control`\n- Fixed MCP OAuth requests sending secrets such as refresh tokens to\nanother host when a server redirected them\n- Fixed a case where a read-only Bash command ran outside the sandbox\nwithout a permission prompt\n- Fixed a case where Bash permission checks judged a file write from the\nwrong folder and didn't prompt\n- Fixed deny rules and protected-file prompts not applying to the file\nthat a `cp` or `mv` into a directory writes\n- Fixed the \"Draws from usage credits\" note showing after a switch to\nFable on Enterprise seats whose plan includes Fable\n- Fixed the fallback model sometimes declining a request or mentioning a\nstopped response when the first model was blocked before replying\n- Fixed `claude mcp login` printing a SEP-2352 issuer warning each time\nyou sign in again to a server that Claude Code registered with\n- Fixed `NotebookEdit` deleting or overwriting a notebook's first cell\nwhen the call named no cell, on network paths (UNC shares, WSL folders,\n`/net` mounts)\n- Fixed Edit changing the first of several matches, replacing a whole\nfile on an empty `old_string`, or editing a notebook as text, on network\npaths (UNC shares, WSL folders, `/net` mounts)\n- Fixed `/config` showing Manual as the default permission mode when new\nsessions start in auto mode; pressing Space on \"Auto (default)\" now\nsaves Don't Ask, not Plan\n- Windows: Fixed `FileChanged` hooks stopping for paths set through\n`watchPaths` after the first shell command, when the session's working\ndirectory had a lowercase drive letter\n- Fixed `--plugin-dir .` and `--plugin-dir ./builtin` writing generated\ntype files for Claude Code's built-in plugins into a `builtin` folder\n- Fixed context usage estimates overcounting tool definitions when exact\ntoken counts are unavailable\n- Fixed `/compact` showing twice in Remote Control on web and mobile\n- Fixed plugin auto-updates and `/plugin` marketplace updates\ndownloading a plugin again for each worktree or folder of a repository\n- Fixed auto mode losing a background subagent's report that had started\na turn when the conversation was compacted before Claude answered it\n- Fixed project skills, commands and agents staying missing after their\nfolder was removed and came back mid-session, such as with `git stash`,\nincluding after entering a worktree\n- Fixed `claude -p` sometimes telling Claude that background commands\nget 30 minutes when they are stopped after 10\n- Fixed `pkill`, `pgrep` and `pidwait` in cloud sessions matching the\nsession's own parent processes\n- Fixed Claude in Chrome and computer use server processes staying alive\nafter their parent exits behind a proxy that stalls connections\n- Fixed a large hook output pointing Claude to a file that held another\nhook's output from the same tool call\n- Fixed apps that embed Claude Code getting their own PreToolUse hook's\n`ask` reason instead of another hook's when both asked\n- Fixed a PreToolUse hook's `ask` being lost when another hook's `defer`\nfinished first and could not be honored\n- Fixed a rare crash on permission prompts and background tasks\n- Fixed project skills, commands and agents disappearing from the menu\nin SDK and desktop sessions after Claude entered a worktree\n- Fixed `/desktop` on macOS saying Claude Desktop is not installed when\nit is in `~/Applications`\n- Fixed OpenTelemetry repository attributes (`vcs.*`) missing from\nClaude Desktop sessions that start on a pre-started process\n- Fixed WebFetch passing \"No response from model\" to Claude as page\ncontent when the model reading the page returned no text; the call now\nfails with a clear error\n- Fixed screen reader mode delaying the prompt at startup when the\nsystem clock moved back while Claude Code was starting\n- Fixed a command's panel sometimes not coming back after a dialog\nclosed, leaving no panel or prompt on screen until the next redraw\n- Fixed a project's MCP server being disconnected after the first\nmessage in a Claude Desktop Code tab session when the desktop app has an\nMCP server or extension of the same name\n- Fixed a turn ending with \"API Error: EPROTO: The TLS handshake failed\"\nwhen the connection broke partway through a reply; the partial reply is\nkept or the request is retried, as before 2.1.302\n- Fixed high memory use in long sessions that repeatedly read single\nlines from large files\n- Fixed fast mode losing replies, switching models or retrying for\nminutes when fast serving is rate-limited, overloaded or failing; it now\ntries standard speed on the same model first\n- Fixed one request carrying far more background agent reports than\nintended after Claude was stopped while several were waiting\n- Fixed messages from a Claude Desktop Code tab session to your other\nsessions staying paused after you typed while Claude was still working\n- Fixed `claude agents` ignoring `--permission-mode`,\n`--dangerously-skip-permissions`, `--model`, `--effort` or `--agent`\ntyped before `agents` when a flag such as `--verbose` was also on the\nline\n- Fixed a case where Remote Control showed as off with \"login expired\"\nin the desktop app while its connection was still up, because the app\nwas briefly unable to hand over a sign-in token\n- Fixed a Remote Control message sent with \"Queue for later\" reaching\nClaude in the middle of the running turn\n- Fixed the git status given to Claude at session start reading as clean\nwhen git status failed; it now reads as unavailable\n- Fixed the git status given to Claude at session start showing the\nfirst listed file as staged when its changes were not staged\n- Fixed a hang or out-of-memory crash when a connector in a cloud\nsession lists resources with very long names\n- Fixed Remote Control showing as connected after its connection closed\nfor good while the session's history was still uploading\n- Fixed screen reader mode turning off when you return to a conversation\nfrom agent view\n- Fixed screen reader mode y/n questions taking as yes a stray \"y\" at\nthe end of text typed as the question opened\n- Fixed cloud sessions telling Claude that a host is probably not\nallowed when it is allowed and the network proxy could not connect to it\n- Fixed an MCP server sometimes showing as connected with no tools after\nit was reconnected or the session's directory changed while its tools\nwere still loading\n- Fixed Bash commands sometimes running in the wrong folder when Claude\nsent several at once and an earlier one changed folders\n- Fixed files Claude sends from cloud and Remote Control sessions\nfailing at once when an upload gets an HTTP 507 from a proxy; the upload\nnow gets a second try\n- Fixed new messages not being saved, and `claude -p`, SDK and VS Code\nsessions hanging, when memory ran out while the transcript was being\nread\n- Fixed sign-in, token refresh and logout waiting indefinitely when\nsomething on the network accepts the connection but never answers the\nTLS handshake\n- Fixed a sent file showing under a different name in the Claude apps\nwhen its name hid text-direction or control characters; Claude now\nrefuses to send such a file\n- Fixed sub-agent progress summaries running a request to its end after\nthe model replied with a tool call\n- Fixed Bash reads such as `grep -r foo \"$PWD/src\"` asking for\npermission when the same command with the path typed out runs without\nasking\n- Fixed Claude apps gateway refusing to start when a `desktop` setting\nholds a field newer than the gateway, such as a managed MCP server's\n`oauth.omitResource`; it now warns and serves it\n- Fixed Bash commands coming back empty for zsh users whose `.zshrc`\nsets `KSH_OPTION_PRINT`\n- macOS: Fixed \"Unable to read managed policy settings\" at startup when\na valid MDM profile was slow to read: the read is retried once, and a\ntimeout is now reported as a timeout\n- Fixed agent view erasing another agent view's saved input text when it\nrestarted for an update with nothing typed\n- Fixed remote sessions giving no reply after a restart when a\n`UserPromptSubmit` hook blocked a replayed permission answer; these\nhooks no longer run on that replay\n- Fixed `claude remote-control` accepting a `y` typed without Enter at\nits first-run question when the terminal's input ended\n- Fixed Claude Desktop not showing spend limit warnings behind a Claude\napps gateway whose policy has no `code:` rules\n- Fixed fullscreen sessions with some plugins ending with an error when\na tool result that had got shorter scrolled off the top of the screen\n- Fixed prompt suggestions making extra API requests when the model\nreplied with a tool call\n- Fixed `PreToolUse` `mcp_tool` hooks on stdio and HTTP MCP servers\nbeing skipped when their answer was over 16 MiB; the tool call is now\nrefused\n- Fixed skill and command names holding a Bamum letter that some fonts\ndraw as blank: they are now refused\n- Fixed `claude -p` on Linux exiting 0 in silence when a full NFS export\nor a used-up NFS quota lost transcript lines: it now prints an error\nand, in text and json output, exits 1\n- Fixed background agents being reported as stopped by the user, and\nrefused a resume, when a service interrupted a cloud session and nobody\npressed Stop\n- Fixed NotebookEdit reporting success to hooks and telemetry when the\nedit failed, for example when the notebook changed while the permission\nprompt was open\n- Fixed a blank screen or no answer at startup, and empty `claude mcp\nlist` output, when a stored MCP sign-in record was null\n- Fixed the Artifact tool telling Claude to add filters when an\nartifact's database collection is too large to sort; it now says to read\nthe collection page by page and sort the results\n- Fixed a restarted cloud session dropping a message with a large image\nwhen the restart came before Claude's first reply to it\n- Fixed a restarted cloud session leaving a subagent's message to the\nmain conversation unanswered\n- Fixed Claude not being told when you stop or pause a running workflow,\nso it no longer says the workflow is still running\n- Improved the `/model` picker: \"More models\" is now an unnumbered row\nbelow every other, and older models open under it without renumbering\nthe rest\n- Gateway: Improved spend limits on a busy replica, which now skips\nfewer checks and records spend sooner\n- Improved the Claude apps gateway's sign-in limit messages in Claude\nCode and on the `/device` page: they no longer name gateway settings,\nwhich the gateway's own log still names\n- Improved `claude install` and the install scripts: they finish 2 to 4\nseconds sooner\n- Improved how soon a Remote Control session whose process crashed can\npick up a new message\n- Windows: Improved startup and first-command time by finding programs\non PATH without starting a helper process\n- Improved auto mode in headless sessions, the desktop app and VS Code:\nreports from background subagents that wait together are answered in one\nmodel call, as in the terminal\n- Improved the agent view's row for a `claude --bg --worktree` session\nthat couldn't set up its worktree: it now shows the error from its\nbeginning, not an internal tag or its last 200 characters\n- Improved the messages shown when an artifact is in another\norganization: `/login` is offered only if it's one of yours, and Claude\nnow says where a copy may be after an account move\n- Improved sessions with more images than fit in one request: Claude is\ntold whether it has already seen a dropped image, and repeat reads of an\nunchanged image are limited\n- Improved `claude remote-control`'s messages for an unanswered\nfirst-run question: each now says what to do next\n- Improved start-up time by loading trusted TLS certificates faster\n- Improved Claude apps gateway error messages to show the gateway's\naddress without any user name or password\n- Improved the Claude apps gateway's spend limit error: the reset now\nshows in your local time, such as \"resets 4pm (America/Los\\_Angeles)\"\n- Windows: Improved startup time with a standard Git for Windows install\nby no longer checking which git.exe to run on every launch\n- Updated the session-feedback message and the `allowedProviders`\nsetting description to name Ultra alongside Pro and Max, and the\n`forceLoginMethod` description to cover every paid Claude plan\n- Updated the bundled dataviz skill to suggest a list of meters, one row\nper item, for several ratios that each have their own limit\n- Updated the \"Upgrade to Max\" options to say \"Upgrade to Max or Ultra\"\n- Changed mods Claude writes to turn on without asking in auto and\nbypass modes, even with managed `allowUnsandboxedCommands: false` or\n`allowManagedDomainsOnly`, and not to load in `dontAsk` mode\n- Changed mods' own tool calls (`$.tool.call`, `$.mcp.call`) to raise no\npermission prompt, even under your own ask rules or in `dontAsk` and\n`-p` runs; deny rules and organization policy still apply\n- Changed saved Fable 5.1 model picks to move to `fable`: on Pro and Max\nplans at once, on Team and Enterprise plans once your organization\nallows it; use `/model claude-fable-5-1` to switch back\n- Changed the fast mode labels in `/fast`, `/config` and `/model` to\nname your current model when it supports fast mode, and removed \"(Opus\nonly)\" from the VS Code row\n- Changed nested skill loading: `.claude/skills` folders inside\n`~/.claude/plugins` no longer load when Claude works on files there\n- Self-hosted runner: Changed an on-demand runner that the server\nrefuses because it is not needed (session ended or paused, work order\nsuperseded) to exit 0 instead of 1\n- Windows: Changed how Claude Code finds programs it starts itself, such\nas git, to skip relative and UNC PATH entries and links onto a network\nshare, and to pick up PATH changes from settings\n- Changed OpenTelemetry hook events in non-interactive sessions to leave\ntwo built-in hooks out of `num_hooks` and `num_success` after Bash and\nPowerShell calls\n- Changed the number of messages a Claude Desktop Code tab session can\nsend to your other sessions before it waits for you to type again from\n10 to 20\n- Changed `AskUserQuestion` in `claude -p` and SDK sessions to deny a\nhost's permission answer that sets the undocumented `afkTimeoutMs` input\nfield\n- Changed managed `extraKnownMarketplaces`: a declared name can't be\nadded from another source, an entry from elsewhere is hidden, and\nplugins the declared marketplace lists are reinstalled from it\n- Changed Claude in Chrome tools that an app running Claude Code\nprovides, such as the Claude desktop app's Code tab, to follow your\norganization's Claude in Chrome policy\n- Changed `policy_mode: layered` in the Claude apps gateway: managed MCP\nservers now add up over every matching policy, `match: {}` included, so\na gateway already on it serves more after the upgrade\n- Gateway: Changed Bedrock, Vertex and Foundry upstreams to ignore the\n`ANTHROPIC_*_BASE_URL` variables in the gateway's environment. Set\n`base_url` on the upstream to use another endpoint\n- Changed headless sessions to reload mods in `.claude/skills` when\ntheir files change; set `CLAUDE_CODE_PLUGIN_DIR_WATCH=0` to turn this\noff\n- Changed the Cyber Verification Program sentence on a cyber safeguard\nblock to use the same words as claude.ai\n- Changed Cowork cloud sessions: a PostToolUse hook can no longer\nreplace the answer to AskUserQuestion or the plan in ExitPlanMode's\nresult; Claude reads the originals\n- Changed `cp` and `mv` spelled by a path, such as `/bin/cp`, to get the\nsame path checks as `cp` and `mv`\n- Changed background command notifications and TaskStop results to show\nClaude only the start and end of a command over 1,000 characters, which\nsaves context\n- Changed artifact design guidance to treat Inter and Space Grotesk as\ngood default typefaces\n- Changed the account email check to refuse only a shell command that\nholds your email and names a User-Agent, without asking, so other\ncommands and scheduled runs no longer stop at its prompt\n- Changed Remote Control sessions to keep the folder they were started\nin: a connected client can no longer move a session to another folder\n- Changed managed `extraKnownMarketplaces` take-overs from an undeclared\nsource: saved data is set aside for `cleanupPeriodDays`, and options and\nsecrets until `claude plugin restore-set-aside`\n- \\[VSCode] Added a warning above the prompt box when both an auth token\nand an API key are set, matching the terminal's startup warning\n- \\[VSCode] Fixed a plugin's permission request showing a name with\nhidden characters: it now reads \"a plugin\"\n\n###\n[`v2.1.319`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21319)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.318...v2.1.319)\n\n- Changed auto mode with telemetry or feature flags off, including\nbehind LLM gateways: calls the server can't check are asked about or\ndenied, with no fallback to the built-in classifier; set\n`CLAUDE_CODE_AUTO_MODE_SERVER=0` to keep using it (Bedrock, Vertex and\nFoundry are unchanged)\n- Changed auto mode behind an LLM gateway:\n`CLAUDE_CODE_AUTO_MODE_SERVER=1` turns on the server-side check even\nwith `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS` set; if managed settings\nset the latter, they must set the `1` too\n- Added support for MCP tasks in the terminal: when an MCP server runs a\ntool call as a task, Claude Code moves it to the background right away\nand tells Claude the result when it finishes\n- Added the `CLAUDE_CODE_DISABLE_MCP_TASK_BACKGROUND` environment\nvariable to make Claude Code wait for an MCP task inside its tool call\ninstead of moving it to the background right away\n- Added `permissions.denyInsteadOfPrompting` setting: a tool call that\nwould wait on a permission prompt is denied and the turn continues, in\nterminal sessions, subagents and teammates\n- Added `/claude-api latency-optimize` to find where your Claude API\ncode makes people wait and try faster settings against your eval\n- Added the `CLAUDE_CODE_DISABLE_FEATURE_FLAGS` environment variable,\nwhich stops feature-flag fetching without turning off telemetry; every\nflag then uses its built-in default\n- Added spend for today, this week and this month to `/usage` for\ndevelopers behind a Claude apps gateway who have no spend limit, when\nthe gateway runs this version or later\n- Added `admin.pooled_conflict_rule` and `admin.pooled_priority_order`\nto the Claude apps gateway, to set which pooled group budget pays first\nfor a developer in several groups\n- Added an optional `login_notice` setting to the Claude apps gateway\nthat shows an operator-defined message on the gateway's browser\nverification page and on Claude Code's sign-in screen\n- Added `CLAUDE_GATEWAY_LOG_FORMAT=json` to the Claude apps gateway:\noperational log lines become JSON with `severity`, `time` and `message`,\nfor log collectors that read the level from a field\n- Added a Claude apps gateway boot warning for a case where another\npolicy's `availableModels` also allows a custom model id that one policy\nlists by name\n- Added start-up warnings to the Claude apps gateway for policies with\nno `desktopHome` that rely on `coworkTabEnabled: false` or\n`chatSessionRetentionDays`, ahead of Claude Desktop's November 10 change\n- Added a warning when your claude.ai login ends and Claude Code\ncontinues on the sign-in from `ant auth login`, which bills usage to\nyour Claude Console organization\n- Added a line at startup naming the Claude Console organization that is\nbilled in a case where Claude Code uses the sign-in from `ant auth\nlogin`\n- Added an \"Earlier in this session\" row to `/tasks` that lists finished\nsubagents, so you can reopen one and message it even after it leaves the\nlist or you restart\n- Added a note to `/loop` confirmations in cloud sessions that a timer\nstops with its container, with an offer of a loop that survives\n- Fixed MCP servers on the older handshake failing to connect, or\nreturning empty results, because Claude Code declared an extension that\nit only uses with newer servers\n- Fixed a long-running MCP tool call on a claude.ai connector sometimes\nnever reporting its result after `--resume`\n- Fixed a session's diff failing to load on claude.ai and the mobile\napps when the folder Claude Code runs in has a file or folder named\n`HEAD`\n- Fixed `/diff` showing \"Diff unavailable\" when a git repository has a\nfile or folder named `HEAD` at its top level\n- Fixed the `/diff` pane opening blank in sessions where 64 or more\nturns edited files\n- Fixed slash commands typed after a leading space, tab or newline being\nsent to Claude as plain text instead of running\n- Fixed a request that kept failing with a 401 refreshing your login on\nevery retry and causing 401s in your other sessions\n- Fixed `/context` sending its full visual grid to Claude on every later\nturn; Claude now reads only the table\n- Fixed `claude -p` exiting 0 in auto mode when its actions were refused\nbecause no safety check was available: text and JSON output now exit 1\n- Fixed a case where Claude Code listed every project file at start on\nLinux for projects on a network file system (NFS, SMB, Lustre and\nsimilar)\n- Fixed a case where auto mode was wrongly refused when a client sent a\nmodel change and a request for auto mode back to back\n- Fixed `/status` showing \"Auto mode server: Enabled\" when the\nserver-side review isn't reaching the session, for example behind an LLM\ngateway that drops it\n- Fixed Claude-drafted feedback, surveys and `/feedback` continuing to\nappear after the server refused feedback for your organization\n- Fixed Claude drafting feedback on third-party gateways, where it can't\nbe sent\n- Fixed auto mode refusing actions without saying why when permission\nrules or `autoMode` settings are very large: it now explains and, unless\n`autoMode` deny rules are set, asks you in the terminal\n- Fixed a case where Bash deny and ask rules missed commands written\nwith quoted words\n- Fixed subagent hand-back reports showing an internal marker and\nprovenance note when expanded outside verbose mode\n- Fixed `claude -p --resume` with a prompt losing a deferred tool call\nwhen its MCP server is missing: the run now exits 1, keeps the call and\nrefuses later input\n- Fixed a case where text was dropped from informational messages sent\nto SDK clients\n- Fixed a case where Agent SDK hosts got a generic exit-code error\ninstead of a failed run's own error message when the disk was full\n- Fixed `CLAUDE_CODE_RESUME_INTERRUPTED_TURN` re-running a turn that was\ninterrupted in plan mode when the session resumes in another permission\nmode\n- Fixed edits to a settings file being ignored when made within a few\nseconds of Claude Code writing that file\n- Fixed a config file left at the legacy name hiding your setup with no\nwarning: Claude Code now says on stderr when a home holds two config\nfiles, and which is in use\n- Fixed `~/.claude.json`, settings and edited files ending up empty or\ncut off when the disk fills during a save in a read-only folder or to a\nbind-mounted file (one session saving at a time)\n- Fixed Write ending the turn as a refusal when it couldn't read the\nfile to overwrite\n- Fixed background Bash commands that finish almost instantly losing\ntheir output while being reported as completed\n- Fixed the Bash tool's diff of changed files missing a file that the\ncommand wrote just before it ended\n- Fixed a mistyped model name, such as `opus-5-5`, telling you to update\nClaude Code instead of suggesting the model you meant\n- Fixed a case where `NotebookEdit` changed the wrong cell when the\nnotebook changed while a permission prompt was open\n- Fixed a \\~0.5s hang after pressing Enter on the `/login` success\nscreen: the dialog now dismisses immediately and the post-login refresh\nruns in the background\n- Fixed Ctrl+G not opening the external editor while typing an \"Other\"\nanswer to a question in screen reader mode\n- Fixed Monitor's WebSocket watch failing with \"could not resolve\"\nbehind a proxy when `CLAUDE_CODE_PROXY_RESOLVES_HOSTS` is set and the\nmachine has no DNS of its own\n- Fixed `claude plugin eval` warnings suggesting `max: 0` for a tool\nthat must not be called, which could never pass\n- Fixed background plugin auto-update not installing a dependency added\nby the updated plugin version\n- Fixed Cmd+click not opening links in Ghostty over tmux in sessions\nopened from the agents view\n- Fixed a mod's hot reload in `.claude/skills` missing a file that was\ndeleted just after it appeared, and missing its return\n- Fixed `/rewind` failing with \"No files were restored\" when restoring\ncode to a checkpoint from before `/branch`\n- Fixed the `/claude-api` skill saying Console web settings don't apply\nto Managed Agents sessions, and tightened its credential and permission\nexamples\n- Fixed needless permission prompts for read-only commands wrapped in a\nplain `timeout DURATION`, such as `timeout 30 rg foo`\n- Fixed WebFetch describing claude.ai shared-chat links as empty pages;\nit now says shared chats can't be read and to paste the conversation\ninstead\n- Fixed Artifact database calls being re-sent to artifacts without a\ndatabase; errors now say whether republishing helps\n- Fixed a case where artifact database reads that save to a folder\n(`out_dir`) were refused\n- Fixed detailed beta tracing not presenting `CLAUDE_CODE_CLIENT_CERT`\nto collectors that require a client certificate\n- Fixed the OpenTelemetry `claude_code.session.count` metric counting\nAgent SDK `prewarm()` processes that were never claimed; a pre-started\nprocess now counts once, when it is claimed\n- Fixed `/clear` killing running commands of background agents,\nteammates and workflows that keep running, and foreground subagents of\nbackground agents and teammates\n- Fixed a terminal whose Claude apps gateway sign-in had expired sending\ntelemetry and managed-settings requests that the gateway refused and\nlogged as `invalid_token`\n- Fixed the agents view appearing to send a reply to a background\nsession waiting on a permission prompt; the reply now stays in the box\nwith a hint to open the session and answer\n- Fixed agent view removing a draft saved by another agent view in the\nsame directory when exiting\n- Fixed a case where agent view came back with another agent view's\ninput text after restarting itself for an update\n- Fixed the agents view preview cutting off long commands, results and\nstatus lines without an ellipsis, and dropping `**`, backticks and tags\nfrom commands waiting for approval\n- Fixed Claude in Chrome reporting the extension as not connected when\nthe connection dropped mid-action; Claude now checks the page before\nrepeating an action that may have run\n- Fixed Remote Control sessions still showing \"Limit reached\" on other\ndevices after a usage limit was lifted outside the session\n- Fixed the file card sometimes missing in the Claude iOS app when\nClaude sent a single file\n- Fixed self-hosted runner sessions failing with no explanation when the\nserver keeps refusing to renew model access: the runner now retries\nsooner and posts a warning in the session\n- Fixed `/permissions` in cloud sessions replying only that it isn't\navailable; it now says where the session's rules live and how to change\nthem\n- Fixed cloud sessions losing session-scoped deny and ask permission\nrules, such as those a PermissionRequest hook adds, when the session\nmoves to a new worker\n- Fixed mod hot-reloading turning off for the session when you typed\nthree messages instead of answering its question in a cloud session\n- Fixed background tasks that keep running after `/clear` disappearing\nfrom the task list in Claude Code on the web until another task started\nor ended\n- Fixed hidden commands appearing in the slash command menu of cloud\nsessions on mobile and web\n- Fixed a case where `/rewind` could restore or delete a file through a\ndirectory symlink\n- Fixed a case where a `sed` command could skip the permission check in\naccept-edits and auto mode\n- Fixed a case where `CLAUDE_CODE_AUTO_MODE_SERVER=1` in managed\nsettings was ignored behind an LLM gateway when the gateway's URL is set\nonly there and server-managed settings can't be fetched\n- Fixed a Bash permission bypass where a crafted environment prefix\ncould hide part of a command from permission checks\n- Fixed a case where deny and ask rules, hook matchers and\n`disallowedTools` entries written with a claude.ai connector's terminal\nname (`mcp__claude_ai_Slack`) were ignored in Claude Desktop (takes\neffect once Claude Desktop includes this version)\n- Fixed a sandbox escape when creating a worktree\n- Fixed self-hosted runners: `--trust-workspace false` now also stops\nhooks in the repository's settings files and skills from running\n- Fixed a case where idle background sessions started through a\nshell-exported LLM gateway left the gateway after an update\n- Fixed help links in `/status` and the auto mode billing notice opening\nonly part of the address when they wrap\n- Fixed a case where certificate errors behind a TLS-inspecting proxy\npersisted when `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` was set. With\nit set, Claude Code now makes a TLS handshake with the configured API\nhost after a certificate failure, through your http\\:// proxy if one is\nset; it sends no API request\n- Fixed `claude remote-control` exiting silently with status 0 when a\nfirst-run question gets no answer (scripts, services, batch jobs,\nCtrl+C); it now says why and exits 1\n- Fixed `claude remote-control` ignoring a piped `y` that has no newline\nafter it at the first-run question; it now counts as a yes\n- Fixed `/rename` reporting plain success when the new name could not be\nsaved to the session transcript; it now warns that the new name may not\nlast\n- Fixed `${CLAUDE_PLUGIN_ROOT}` not being substituted in a\nplugin-provided `subagentStatusLine` command, which can now reference\nthe plugin's own scripts\n- Fixed `claude plugin update` and `/plugin` \"Update now\" not installing\ndependencies added by the new plugin version\n- Fixed subagents being told after compaction to expect a completion\nnotice for background agents they neither started nor took over\n- Fixed a case where a background agent's later report was lost\nsilently: the notification now says it was refused and how to ask for it\n- Improved config saves on Windows: Claude Code waits longer for a file\nanother program has open, so a kill during a save is less likely to\nleave `~/.claude.json` empty\n- Improved Claude in Chrome after a brief disconnect: it waits up to 6\nseconds for the session's own browser to return before picking another\n- Improved Claude in Chrome: `javascript_tool` results of up to 60,000\ncharacters now stay in the conversation instead of being saved to a file\n- Improved `claude purge` and the clean-up of old sessions to retry a\nfolder that could not be fully deleted, and to report it as an error if\nit remains\n- Improved the refusal for a path outside the working directories on\nmacOS and Windows: when only its letter case differs from a path inside\nthem, the message names that spelling\n- Improved the contrast of faint gray secondary text, such as hints,\ndetails in `/stats`, `/model` and `/sandbox`, and rejected-action\nmessages\n- Improved the artifact database error when an update targets a document\nthat does not exist, and when the service pauses repeated refused writes\n- Improved the Claude apps gateway's warnings about a failed upstream\ncall: each now names the upstream, not only its provider\n- Improved the Claude apps gateway's spend limit error: it reads \"spend\nlimit reached · resets Dec 1\", then `admin.blocked_message` if one is\nset\n- Improved the `/model` picker: older models are now grouped under a\n\"More models\" row instead of being listed after the current ones\n- Improved `/context` at the terminal so the table Claude reads stays\nshort: each list keeps its 10 largest rows, and MCP tools that load on\ndemand share one row per server until they're called\n- Improved `/usage` in cloud sessions: it now links to Settings → Usage\non claude.ai in a case where plan limits can't be shown\n- \\[VSCode] Improved the confirmation for removing a plugin marketplace:\nit now checks which of its plugins are installed at that moment\n- Changed MCP tasks to work in the terminal without feature-flag\nfetching (Bedrock, Vertex, Foundry, LLM gateways, `DISABLE_TELEMETRY`);\nset `CLAUDE_CODE_DISABLE_MCP_TASKS=1` to turn them off\n- Changed auto mode so that a project's settings files or a plugin can\nno longer switch its server-side check back on once you have switched it\noff outside the project\n- Changed Monitor's WebSocket watch to follow a rule on every Bash\ncommand: a deny refuses it, and under an ask rule an allow on Monitor,\nbypass mode or auto mode no longer skips the prompt\n- Changed `CLAUDE_CODE_PROXY_RESOLVES_HOSTS` so that settings files can\nno longer set it where the host manages the network; set it in the\nprocess environment\n- Changed a session's exact Bash or PowerShell ask rule to be refused,\nnot asked about, when a broader deny rule covers the command\n- Changed the Bash tool to ask for permission before running `which`\nwith flags outside a lookup/display set\n- Changed `--add-dir` directories to register plugin marketplaces only\nonce that directory's own trust dialog has been accepted\n- Changed nested skill loading: with the Bash sandbox on, skills in\n`.claude/skills` folders below the starting folder load only if you\nstart Claude Code there or `/cd` there\n- Changed self-paced `/loop` to end when a turn finishes without\nrescheduling, instead of scheduling a fallback wakeup; set\n`CLAUDE_CODE_LOOP_KEEPALIVE=1` to keep the old behavior\n- Changed PostToolUse hooks to run, with up to 10 seconds to finish, on\ntool calls that finish after a new message interrupts the turn\n- Changed what Claude is told after safeguards stop a subagent: retry\nwith a narrower prompt or tell you, instead of doing the work itself\n- Changed cloud sessions to drop session-scoped allow rules at a move to\na new worker when their deny and ask rules can't all be kept, so you may\nbe asked again\n- Changed the automatic certificate repair behind a TLS-inspecting\nproxy: it no longer runs when `ALL_PROXY` is the only proxy variable\nset. Set `HTTPS_PROXY` to the proxy's http\\:// URL instead\n- Changed artifact database saves of rows others may have written: each\nfile gets a hidden marker file, and existing files without one, earlier\nversions' exports among them, are left alone and reported\n- Updated `/claude-api managed-agents-onboard` templates to match the\nClaude Console: removed Performance tuner, renamed two, and turned off\nweb search and fetch in five whose prompts don't use them\n- Removed `shortcuts_list` and `shortcuts_execute`, which listed and\nstarted shortcuts saved in the extension, from Claude Code's built-in\nClaude in Chrome tools\n- Gateway: Added startup warnings for upstreams that mix AWS GovCloud\nwith other upstreams, and for base URL variables in the gateway's\nenvironment\n- Gateway: Added a start-up log warning when managed settings name an\nAmazon Bedrock guardrail in a header, which the gateway doesn't forward,\nand no `bedrock` upstream sets a `guardrail`\n- Gateway: Fixed Claude Desktop offering a web search tool that always\nfailed when every upstream is Amazon Bedrock\n- Self-hosted runner: Fixed a runner started with\n`--use-anthropic-git-proxy` or `--configure-git` registering before a\nfailed startup check made it exit; it now exits first\n- Self-hosted runner: Changed `CLAUDE_RUNNER_CHECKOUT_PATH` so that each\nrepository in a session gets its own folder: a folder name already taken\nin the session gets `-2`, `-3`, … at the end\n- Self-hosted runner: Removed the end-of-session upload of a session's\ndebug log; a failed session's log stays on the runner host unless\n`--remove-session-state` is set\n- \\[VSCode] Fixed prompts over 50,000 characters being cut off silently:\nthe prompt now stays in the chat box with a notice, and a paste over the\nlimit is refused with a notice\n- \\[VSCode] Fixed a click on the survey or \"Report a problem\" buttons\nsending the unfinished prompt\n- \\[VSCode] Fixed cloud sessions opened from the extension's Web tab\nbringing back turns that `/clear`, or Retry or Edit of a typed prompt,\nhad removed\n- \\[VSCode] Fixed a deleted session's file coming back when that session\nwas renamed in the extension\n- \\[VSCode] Fixed Claude carrying out an unapproved plan after a window\nreload: a step interrupted in plan mode now stops with a notice when the\nsession comes back in another permission mode\n- \\[VSCode] Improved the \"not signed in\" message behind a Claude apps\ngateway: it now looks like an error and has a Sign in link\n- \\[VSCode] Changed links in Claude's replies that point at Claude\nsign-in, connector or API addresses to show as text with the address,\ninstead of opening in the browser\n- \\[VSCode] Fixed a possible chat panel freeze when a dropped item's\npath contains a very long run of \"/\" characters\n- \\[VSCode] Fixed the `claude-vscode.toggleDictation` command starting\ndictation in every open Claude view at once; it now acts only in the\nview you are using, and a second press stops it\n- \\[VSCode] Fixed the chat panel slowing down while a reply with many\nunclosed `$$` math fences, each shorter than the last, streams in\n- \\[VSCode] Improved the chat panel's diagnostics tool for large\nworkspaces: it leaves out files with no problems, returns compact JSON,\nand accepts an optional minimum severity\n- \\[Cloud sessions] Fixed scheduled tasks silently dropping a connector\nnamed memory: runs now keep it, mounted under that name plus a short\nsuffix\n- \\[Cloud sessions] Fixed Send now on a waiting message in cloud\nsessions ending running background agents; they now keep running\n- \\[Cloud sessions] Improved the stalled-setup warning on self-hosted\nenvironments: its link now prefers your organization's default or an\nenvironment with a live runner, and names it\n- \\[Code Review] Changed unlinking a GitHub organization to also turn\noff its All repositories setting in Code Review; it stays off after you\nrelink until you turn it back on\n- \\[Claude Tag] Fixed Claude Tag setup blocking launch when the channel\nlist couldn't fully load; admins can now launch without picking a\nchannel\n- \\[Claude Tag] Added a Claude Tag row to the Models admin page for\nEnterprise orgs with Claude Tag connected, linking to where its model\ndefaults are managed\n- \\[Claude Tag] Fixed saving auto mode allow rules in Claude Tag admin\nsettings overwriting another admin's changes; the save is now refused\nwith a message\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-14T07:46:35Z",
          "tree_id": "a74fb1e253866f1f7062eae30340e36d499fd2e9",
          "url": "https://github.com/laurigates/dotfiles/commit/a257bda23952942069147168388d3987948825d4"
        },
        "date": 1794642434057,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.07859816233333333,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011271946000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009444974000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.007443701600000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4259fe8ab0223880c790a319628d601f442ae7e9",
          "message": "chore(deps): update GitHub Actions (#622)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n|---|---|---|---|---|\n| [Homebrew/actions](https://redirect.github.com/Homebrew/actions) | |\npatch | `2026.11.02.1` → `2026.11.09.1` | `2026.11.14.1` |\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.268` → `v1.0.271` | `v1.0.276` (+4) |\n| [laurigates/.github](https://redirect.github.com/laurigates/.github)\n([changelog](https://redirect.github.com/laurigates/.github/compare/675e01b419ac7574254290ef888418a633ebf5e1..a883da808f2141006d9ee58ce7b8e444e0f8fec6))\n| action | digest | `675e01b` → `a883da8` | |\n\n---\n\n### Release Notes\n\n<details>\n<summary>Homebrew/actions (Homebrew/actions)</summary>\n\n###\n[`v2026.11.09.1`](https://redirect.github.com/Homebrew/actions/releases/tag/2026.11.09.1)\n\n[Compare\nSource](https://redirect.github.com/Homebrew/actions/compare/2026.11.02.1...2026.11.09.1)\n\n##### What's Changed\n\n- Synchronize shared configuration by\n[@&#8203;BrewTestBot](https://redirect.github.com/BrewTestBot) in\n[#&#8203;960](https://redirect.github.com/Homebrew/actions/pull/960)\n- build(deps): bump argparse from 3.0.3 to 3.0.4 in the npm group by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;961](https://redirect.github.com/Homebrew/actions/pull/961)\n- build(deps): bump Homebrew/actions/setup-homebrew from 2026.10.26.1 to\n2026.11.02.1 in the github-actions group across 1 directory by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;962](https://redirect.github.com/Homebrew/actions/pull/962)\n- api-commit-and-push: omit parent directory entries by\n[@&#8203;liby](https://redirect.github.com/liby) in\n[#&#8203;957](https://redirect.github.com/Homebrew/actions/pull/957)\n\n##### New Contributors\n\n- [@&#8203;liby](https://redirect.github.com/liby) made their first\ncontribution in\n[#&#8203;957](https://redirect.github.com/Homebrew/actions/pull/957)\n\n**Full Changelog**:\n<https://github.com/Homebrew/actions/compare/2026.11.02.1...2026.11.09.1>\n\n</details>\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.271`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.271)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.270...v1.0.271)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.270...v1.0.271>\n\n###\n[`v1.0.270`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.270)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.269...v1.0.270)\n\n##### What's Changed\n\n- release: push tags with the release deploy key (enables tag-ruleset\nenforcement) by [@&#8203;chrnorm](https://redirect.github.com/chrnorm)\nin\n[#&#8203;1650](https://redirect.github.com/anthropics/claude-code-action/pull/1650)\n\n##### New Contributors\n\n- [@&#8203;chrnorm](https://redirect.github.com/chrnorm) made their\nfirst contribution in\n[#&#8203;1650](https://redirect.github.com/anthropics/claude-code-action/pull/1650)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.269...v1.0.270>\n\n###\n[`v1.0.269`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.269)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.268...v1.0.269)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.268...v1.0.269>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-14T09:09:44Z",
          "tree_id": "53f3397eaec834a837d34214352f9e715e330ac4",
          "url": "https://github.com/laurigates/dotfiles/commit/4259fe8ab0223880c790a319628d601f442ae7e9"
        },
        "date": 1794647433041,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.14345094633333336,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.001599872,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013451132,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011370713,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "821b0c3c470353c17e698f3a7dbefb0c76d9b68d",
          "message": "chore(deps): update laurigates/.github digest to 77007a7 (#623)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n| [laurigates/.github](https://redirect.github.com/laurigates/.github)\n([changelog](https://redirect.github.com/laurigates/.github/compare/a883da808f2141006d9ee58ce7b8e444e0f8fec6..77007a7fb1a39bf7fa800c02416cfe2cd187215d))\n| action | digest | `a883da8` → `77007a7` |\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-14T19:19:12Z",
          "tree_id": "a31fc1fe50b7b982839a89d88d941c81d6adc7ca",
          "url": "https://github.com/laurigates/dotfiles/commit/821b0c3c470353c17e698f3a7dbefb0c76d9b68d"
        },
        "date": 1794683999276,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10954979433333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013587406000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011044688,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0099433416,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fb094b190ad4d2fa05696a83fa3ca7bd29121f5a",
          "message": "chore(deps): update laurigates/.github digest to dbc1c7f (#625)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n| [laurigates/.github](https://redirect.github.com/laurigates/.github)\n([changelog](https://redirect.github.com/laurigates/.github/compare/77007a7fb1a39bf7fa800c02416cfe2cd187215d..dbc1c7f628d547f1d327afcb26a8a62433ffd8b0))\n| action | digest | `77007a7` → `dbc1c7f` |\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-15T09:40:00Z",
          "tree_id": "31bdb98365da770189cf172332d307b81c22cea1",
          "url": "https://github.com/laurigates/dotfiles/commit/fb094b190ad4d2fa05696a83fa3ca7bd29121f5a"
        },
        "date": 1794735643426,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10528101566666666,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013207356,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011127228,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0091610602,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bb21ec0e3e3715978f726907fc4c3b9675ad241d",
          "message": "fix(mise): unblock mise upgrade on Linux (atuin, surface, mermaid-cli) (#624)\n\n## What\n\nThree entries in `private_dot_config/mise/config.toml.tmpl` that make\n`mise upgrade` exit 1 on a Linux machine with mise 2026.11.8:\n\n1. Remove `exe = \"atuin\"` from the Linux `github:atuinsh/atuin` entry.\n2. Add `allow_low_downloads = true` to `npm:@gradient-tools/surface`.\n3. Add `trust_policy_excludes = [\"chromium-bidi@157.0.8090-0\"]` to\n`npm:@mermaid-js/mermaid-cli`.\n\n## Why\n\n`mise upgrade` reports:\n\n```\ngithub:atuinsh/atuin@latest: github:atuinsh/atuin: option `exe` is not used by the github backend\nnpm:@gradient-tools/surface@0.9.0: aube install failed: refusing to add @gradient-tools/surface: only 55 weekly downloads (threshold: 1000)\n```\n\nIt then exits 1, `run_onchange_01-update-packages.sh` fails under `set\n-e`, and `chezmoi apply` stops there. The later `run_onchange_*` scripts\nnever run.\n\nThe download gate applies to a first, unlocked install, which is why a\nmachine that already has surface installed does not hit it.\n`allow_low_downloads` exempts this one package; the threshold is\nunchanged for everything else ([mise npm backend\ndocs](https://mise.jdx.dev/dev-tools/backends/npm.html)).\n\n## Verification\n\nOn a Pop!_OS 22.04 x86-64 machine (glibc 2.35, mise 2026.11.8), each new\nentry was installed with `mise install` against a throwaway global\nconfig:\n\n- atuin: exit 0, asset `atuin-x86_64-unknown-linux-musl.tar.gz`, GitHub\nartifact attestations verified, `atuin --version` prints `atuin\n18.24.8`, `ldd` reports `statically linked`.\n- surface: exit 0, `mise ls` lists `npm:@gradient-tools/surface 0.9.0`.\n\nNot exercised: the aarch64 arm of the atuin regex, and a full `chezmoi\napply` from this branch. The macOS atuin branch of the template is\nunchanged.\n\n`mise run lint` on the authoring Mac: `lint:lua` fails because\n`luacheck` is not installed there; the other lint tasks pass. The\npre-commit hooks passed on both commits.\n\n## The chromium-bidi exemption\n\n`npm:@mermaid-js/mermaid-cli@12.0.0` failed with:\n\n```\ntrust downgrade for chromium-bidi@157.0.8090-0 (trustPolicy=no-downgrade): earlier published version 10.4.0 had trusted publisher but this version has no trust evidence\n```\n\nFrom the npm registry document for `chromium-bidi` (`curl\nhttps://registry.npmjs.org/chromium-bidi`, read 2026-11-15):\n\n- The last release with attestations is 17.0.2 (2026-07-06), published\nby GitHub Actions.\n- All 168 releases in majors 157–160, starting 2026-09-30, are published\nby `chrome-devtools-npm`, a listed maintainer, with no attestations.\n- The [upstream\nREADME](https://github.com/GoogleChromeLabs/chromium-bidi) states the\nsource moved into the Chromium tree.\n\nThe tarball contents were not compared against the Chromium source. The\nexemption names the single version `chromium-bidi@157.0.8090-0`, so a\nmermaid-cli bump that pulls another chromium-bidi version will hit the\ncheck again.\n\nWith the exemption, `mise install` on the same Linux machine exits 0 and\n`mmdc --version` prints `12.0.0`.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9C5vDkC7HdzASJWoan\n\n---------\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-15T09:53:18Z",
          "tree_id": "b285d8c02afc35da9e4920962f2610690ef82028",
          "url": "https://github.com/laurigates/dotfiles/commit/bb21ec0e3e3715978f726907fc4c3b9675ad241d"
        },
        "date": 1794736443167,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11920859700000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012494762,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010273782,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010944136400000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d4e7ab434c31950847d2efa891106233ddecce39",
          "message": "chore(deps): update chezmoi to v2.74.1 (#621)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change |\n|---|---|---|---|\n| [chezmoi](https://redirect.github.com/twpayne/chezmoi) | tools | patch\n| `2.74.0` → `2.74.1` |\n\n---\n\n### Release Notes\n\n<details>\n<summary>twpayne/chezmoi (chezmoi)</summary>\n\n###\n[`v2.74.1`](https://redirect.github.com/twpayne/chezmoi/releases/tag/v2.74.1)\n\n[Compare\nSource](https://redirect.github.com/twpayne/chezmoi/compare/v2.74.0...v2.74.1)\n\n#### Changelog\n\n##### Fixes\n\n-\n[`2cae8ab`](https://redirect.github.com/twpayne/chezmoi/commit/2cae8abd4b295bde02d9dd15aae605c244d7d641)\nfix: Make chezmoi init --apply really run chezmoi apply\n-\n[`27c52c8`](https://redirect.github.com/twpayne/chezmoi/commit/27c52c88a1b468549fa8c1b3c451ce23990fc74c)\nfix: Ensure config template data is reloaded in chezmoi init --apply\n-\n[`595c769`](https://redirect.github.com/twpayne/chezmoi/commit/595c769ac8b07dfe85fa1fa6775e474350e60c55)\nfix: Fix WinGet config read in Windows upgrade command\n\n##### Documentation\n\n-\n[`effc262`](https://redirect.github.com/twpayne/chezmoi/commit/effc2627d47c472e67cb3e315ec55d4050eeeeec)\ndocs: Add link to video\n-\n[`7c93096`](https://redirect.github.com/twpayne/chezmoi/commit/7c930960105960084177ef67060bbb4be65ac350)\ndocs: Add link to github.com/dirichy/vimoi.nvim\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>\nCo-authored-by: Lauri Gates <lauri.gates@gmail.com>",
          "timestamp": "2026-11-15T10:21:17Z",
          "tree_id": "61ec163b7cb95a88bacdccc19ba4b4ae3d7c54d9",
          "url": "https://github.com/laurigates/dotfiles/commit/d4e7ab434c31950847d2efa891106233ddecce39"
        },
        "date": 1794738115331,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09328938366666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.001303362,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010866212,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0089417816,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b042ec850c06f3b77d71464caf0265d35b1a6d4a",
          "message": "fix(zsh): complete just module recipes in the space form and offer modules (#626)\n\n## What\n\n`dot_zfunc/_just` handles both gaps from #610:\n\n1. **Space form.** The positional words before the cursor are walked as\na module path and resolved against `.modules` of `just --dump\n--dump-format json`. When they resolve, the completer lists that\nmodule's recipes, grouped as at the root. When a prefix matches nothing\ninside a resolved module, completion ends there. Previously it fell back\nto the native completer, which offers root recipes. A word that is not a\nmodule (a recipe argument) still goes to the native completer.\n2. **Modules group.** At the recipe slot, module names appear in a\n`modules` group, placed last as in `just --list`. At the top level an\nentry inserts `labels::` with no trailing space, and the native\ncompleter continues from there. Inside a space-form path an entry\ninserts `sub ` (the name plus a space), because just rejects a mixed\nform: `just labels sub::deep` errors with `justfile does not contain\nrecipe`.\n\nA word containing `::` skips the grouped path and goes straight to the\nnative completer. Without that, `labels::` would match its own entry in\nthe modules group.\n\n## Tests\n\n`tests/test-just-completion.sh` (pty-driven zsh, zsh 5.9, just 1.59.0)\nnow uses a fixture with a nested submodule. Result: 7/7 pass.\n\n- New: `just lab<TAB>` gives `just labels::`. `just labels stick<TAB>`\ncompletes the module recipe. `just labels rootb<TAB>` does **not** offer\nthe root recipe. `just labels su<TAB>` gives `just labels sub `. `just\nlabels sub deep<TAB>` completes the nested recipe.\n- `just labels rootb` failed before the fallback fix (it offered\n`rootbuild`), so the test catches the original bug.\n- `shellcheck` (via `uvx --from shellcheck-py`) is clean on the test\nscript. `mise run lint` could not run in this session: a mise plugin\ninstall failed in the sandbox.\n\n## Follow-ups\n\n- #627: recipe arguments after a space-form module recipe, and\n`[private] mod` still listed. `just --dump` exposes no private flag for\nmodules.\n- Not checked: whether a newer just than 1.59.0 completes the space form\nnatively.\n\nCloses #610\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9Bmh7Co4FWdLNwMbmE\n\n---------\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-15T21:17:17+02:00",
          "tree_id": "a459ec51f48a5ab2ff5aa56ce40759298aade410",
          "url": "https://github.com/laurigates/dotfiles/commit/b042ec850c06f3b77d71464caf0265d35b1a6d4a"
        },
        "date": 1794770288482,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13286319933333332,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0016964666,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.001452488,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0117569332,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7e0064435d29302d9590cf1d44216206c33ae3a5",
          "message": "chore(deps): update anthropics/claude-code-action action to v1.0.273 (#628)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n|---|---|---|---|---|\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.271` → `v1.0.273` | `v1.0.276` (+2) |\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code-action\n(anthropics/claude-code-action)</summary>\n\n###\n[`v1.0.273`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.273):\n(breaking changes)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.272...v1.0.273)\n\n##### What's Changed\n\n##### ⚠️ Breaking changes\n\n- Deny code-running commands on PRs from authors without write access by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2001](https://redirect.github.com/anthropics/claude-code-action/pull/2001)\n- Run sessions in auto mode by default by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2004](https://redirect.github.com/anthropics/claude-code-action/pull/2004)\n- Keep the token out of .git/config when bots are allowed by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2005](https://redirect.github.com/anthropics/claude-code-action/pull/2005)\n- Stop a session from leaving programs for later steps to run by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2003](https://redirect.github.com/anthropics/claude-code-action/pull/2003)\n- Keep fork branch names away from this repository's branches by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2007](https://redirect.github.com/anthropics/claude-code-action/pull/2007)\n- Stop forced pushes and file reads through the git allow rules by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2006](https://redirect.github.com/anthropics/claude-code-action/pull/2006)\n- Only trust text and runs from the person who passed the write check by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2002](https://redirect.github.com/anthropics/claude-code-action/pull/2002)\n\n##### Other changes\n\n- Call out breaking changes in release notes and titles by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2013](https://redirect.github.com/anthropics/claude-code-action/pull/2013)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.272...v1.0.273>\n\n##### ⚠️ Upgrade notes: new security defaults\n\nThis release tightens what a Claude session can do, especially on\ncontent from people without write access. Workflows on `@v1` get these\nchanges automatically. Most keep working as they are, but check the\nitems below if yours runs tests on outside pull requests, uses later\nsteps after the action, or relies on `--allowedTools` as a strict list.\n\n##### Sessions start in auto mode\n\nA safety review now decides tool calls that no allow rule covers. Calls\nthat used to be denied can run if the review passes, so `--allowedTools`\nis no longer a strict list. Workflows with a `prompt` can also edit\nworkspace files without an allow rule.\n\n**Opt out:** set the earlier mode in `claude_args`: `--permission-mode\nacceptEdits` for `@claude` mentions, or `--permission-mode default` for\nworkflows with a `prompt`.\n\nSessions keep the earlier defaults if you set `allowed_non_write_users`,\n`allowed_bots`, a custom `ANTHROPIC_BASE_URL` or\n`path_to_claude_code_executable`. The same applies if your `settings`\ninput is a file path, or sets a base URL or another permission mode.\n\n##### Code-running commands are denied on outside pull requests\n\nIf a pull request's author doesn't have write access, common commands\nsuch as `npm test` and `bun install` are denied, even if `claude_args`\nallows them. The run still succeeds, so check the log for a warning.\n\n**Opt out:** `restrict_untrusted_prs: false`. This lets code from that\npull request run in a job that holds your workflow's tokens.\n\n##### Only trusted text and runs start a session\n\n- Slash commands and the trusted request come only from text the person\nwho triggered the run wrote. Claude still reads a labeled or assigned\nissue's body for context.\n- Editing or deleting someone else's comment or review no longer starts\na run.\n- With `prompt` and `track_progress`, `label_trigger` and\n`assignee_trigger` now apply.\n- `workflow_run` also checks the owner of the fork the run came from.\n- A run started by a bot's activity on a pull request also needs that\npull request's author to have write access or be an allowed bot.\n\n**Adjust:**\n\n- If your workflow filters labels itself, set `label_trigger` to your\nlabel, or to `\"\"` to accept any label.\n- For `workflow_run` on outside contributions, add those users to\n`allowed_non_write_users` and pass `github_token`.\n\nThere's no opt-out for the rest.\n\n##### A session can't leave anything behind for later steps\n\n`GITHUB_ENV`, `GITHUB_PATH` and git config are restored when the session\nends, so a session's changes to them no longer reach later steps. Token\nrevocation also ignores `~/.curlrc`, including a proxy set there.\n\nGit hooks are also off from before the checkout on pull requests covered\nby `restrict_untrusted_prs`, so a push Claude makes on one of those\nwon't upload Git LFS objects.\n\n**Adjust:** pass values to later steps with `GITHUB_OUTPUT` or\n`--json-schema`. There's no opt-out.\n\n##### No token in `.git/config` when `allowed_bots` is set\n\nThese workflows now use the same credential helper as\n`allowed_non_write_users`, and it only answers for your GitHub server.\n\n**Adjust:** a later step that pushes through `origin`, or fetches from\nit on a private repository, needs its own credentials: `GH_TOKEN`,\n`GIT_ASKPASS`, a credential saved for the username `x-access-token`, or\nits own remote URL. There's no opt-out.\n\n##### Stricter git commands in `@claude` runs\n\n- Commits go through a wrapper that rejects flags outside a short list,\nincluding `--amend`, `--no-verify`, `--author` and flags that read a\nfile.\n- Pushes can't be forced and only update the branch the session was set\nup on: a new branch, or the open pull request's branch.\n- A deny rule for `git commit` or `git push` must be in `claude_args` to\ncover these wrappers. One in a settings file doesn't.\n\n**Opt out:** add your own rule in `claude_args`, such as `Bash(git\ncommit:*)` or `Bash(git push:*)`. This brings back what the wrappers\nblock for that workflow.\n\n##### Signed commits from `prompt` runs go to their own branch\n\nWith `use_commit_signing`, a run on an issue now commits to `issue-N`. A\nrun on a pull request commits to its branch, or to `pr-N` if that branch\nisn't known to be in this repository. They used to reach the default\nbranch or a branch named by a fork.\n\n**Opt out:** set `CLAUDE_BRANCH` in the step's `env` to choose the\nbranch.\n\n###\n[`v1.0.272`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.272)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.271...v1.0.272)\n\n##### What's Changed\n\n- Pass structured output to shell steps through env by\n[@&#8203;bogini](https://redirect.github.com/bogini) in\n[#&#8203;1963](https://redirect.github.com/anthropics/claude-code-action/pull/1963)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.271...v1.0.272>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend\nRenovate](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0My4yODguMCIsInVwZGF0ZWRJblZlciI6IjQzLjI4OC4wIiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-15T19:55:10Z",
          "tree_id": "14e7d8180b88328388cba7a1d2fa5187145f8911",
          "url": "https://github.com/laurigates/dotfiles/commit/7e0064435d29302d9590cf1d44216206c33ae3a5"
        },
        "date": 1794772551608,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.134550121,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015197022,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013104798,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0111684534,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9b46b7487f85bc9a3b937bf0912de009655c5c9d",
          "message": "feat(claude): track skill-usage log and enable prose-check hook flags (#630)\n\n## What\n\nAdds `CLAUDE_HOOKS_ENABLE_SKILL_USAGE_LOG` and\n`CLAUDE_HOOKS_ENABLE_PROSE_CHECK` to the env overlay in\n`exact_dot_claude/modify_settings.json`, and to `RECOMMENDED_ENV_FLAGS`\nin `exact_dot_claude/hooks/executable_claude-plugins-audit.sh` (kept in\nsync with the overlay).\n\n## Why\n\nThe skill-usage flag existed only in the live `~/.claude/settings.json`:\nthe `modify_` deep-merge kept it across applies, but a fresh machine\nwould not get it. Prose-check is newly enabled; its sibling\n`prose-plugin` is already enabled at user scope.\n\n## Verification\n\n- `chezmoi --source <worktree> diff` on the two targets showed only the\nadded lines; applied as named targets, `chezmoi status` clean\nafterwards.\n- `shellcheck` on both files: clean. Pre-commit hooks passed.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9AUqKGKGsgWrbFVHzJ\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-17T10:25:33+02:00",
          "tree_id": "ed2e9e55025081f423fce7babe8a3c394122af0e",
          "url": "https://github.com/laurigates/dotfiles/commit/9b46b7487f85bc9a3b937bf0912de009655c5c9d"
        },
        "date": 1794903984887,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10479317833333335,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013419808,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.001101707,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0099580168,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8946c70c3be88fdf2f00063aee38b01d092c712e",
          "message": "fix(zsh): gh pickers no longer depend on a global for their jq defs (#632)\n\n## What\n\nThree changes to the gh wrappers and their tests, one commit each:\n\n1. **#613**: `_GH_JQ_PR_DEFS`, a global holding the jq functions `ci`\nand `rev`, is replaced by the function `_gh_jq_pr_defs`. The three\npicker `--jq` sites now call `$(_gh_jq_pr_defs)`.\n2. **#614**: `tests/test-gh-wrappers.zsh` exports `LC_ALL` as C.UTF-8\nwhen `locale -a` lists it (`C.utf8` on Linux). Otherwise it uses the\nfirst UTF-8 locale listed. When there is none, it skips with a message,\nas it already does for a missing `jq` or `column`.\n3. **#598 (items 1, 2, 4)**: the `read` stub now logs every prompt as\n`PROMPT <text> <- ...`, using `UNANSWERED` when no answer was queued, so\nthe three `uncalled ... 'PROMPT'` assertions can fail. ghrp's \"nothing\npicked\" case now queues `a`. Four mutations aimed at those assertions\nare added to `tests/test-gh-wrappers-teeth.py`.\n`.claude/rules/testing.md` gets a row for `test:gh-wrappers-teeth`.\n\n## Why\n\nA shell can have the wrapper functions without the file's globals; #612\nsaw this in Claude Code's `!` shell. In such a shell the jq prefix was\nempty, the program failed to compile with `ci/0 is not defined`, and\n`ghm`, `ghpc` and the `_gh_*_pick` helpers showed no PRs. With no locale\nset on Linux, four assertions failed that were not regressions. The\nprompt assertions and the ghrp empty-pick case stayed green even when\nthe behaviour they name was broken.\n\n## How\n\n- I added a `_gh_pr_pick` call to the \"without the file's globals\" case.\nBefore the fix it failed (113 passed, 2 failed) with the jq compile\nerror #613 reports.\n- #614 reproduced in an `ubuntu:24.04` container: 111 passed and 4\nfailed with `LANG`/`LC_ALL` unset, and 115 passed after the change.\nmacOS passes either way. I did not narrow down which step mishandles the\nbytes (`column`, `_gh_paint`'s awk, or zsh). The skip path was checked\nby putting a fake `locale` that lists only C and POSIX first on PATH.\n- Each of the four new mutations was also run against the origin/main\nsuite. In every case the assertion it targets still passed, so those\nassertions could not fail before this change. All four are killed now.\n- #598 item 3, comparing the stub's `gh search prs` App-bot author shape\nwith a live `gh`, needs an authenticated machine and is not done here.\nFor that reason the PR uses `Refs #598` rather than closing it.\n\nCloses #613\nCloses #614\nRefs #598\n\n## Gates\n\n| Command | Exit | Result |\n|---|---|---|\n| `zsh tests/test-gh-wrappers.zsh`, new case, before fix | 1 | 113\npassed, 2 failed (RED) |\n| `/bin/zsh tests/test-gh-wrappers.zsh` | 0 | 115 passed, 0 failed |\n| `mise run test:gh-wrappers` | 0 | 115 passed, 0 failed |\n| `python3 tests/test-gh-wrappers-teeth.py --zsh /bin/zsh` | 0 | All 28\nmutations killed |\n| ubuntu:24.04, no locale, before / after | 1 / 0 | 111+4 failed / 115\npassed |\n| `pre-commit run --files <changed files>` | 0 | passed |\n| `mise run lint:shell` | 0 | passed |\n\n## Follow-ups\n\n- #631: check the real pickers render without a UTF-8 locale (the open\nhalf of #614)\n- #598 item 3 (live `gh search prs` bot shape) stays on #598\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-19T12:05:20+02:00",
          "tree_id": "d60067622868650150defa5829e2b90525a2ab4d",
          "url": "https://github.com/laurigates/dotfiles/commit/8946c70c3be88fdf2f00063aee38b01d092c712e"
        },
        "date": 1795082765885,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.08938412400000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0009499086000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0008930392,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.006641732,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "15758b3534d65d046e383af74af78f5babb63d09",
          "message": "feat(zsh): ghm --auto, reject unknown options, and say why a merge is blocked (#634)\n\n## What\n\n- `ghm -a/--auto` passes `--auto` to `gh pr merge`, on both the picker\npath and `ghm <n>`. A PR still waiting on required checks gets GitHub\nauto-merge enabled and is reported as `⏳ auto-merge enabled`, not as\nmerged. `_gh_poll_merge` returns 4 for that case. A BEHIND branch is\nstill updated, because auto-merge doesn't do that, but the CI wait on\nthe new head is skipped.\n- Unknown options, a second positional argument, and a non-numeric PR\nargument now error out with a usage line (exit 2). Previously `ghm\n--auto 633` treated `--auto` as the PR number: the trust gate couldn't\nread an author for PR \"--auto\" and skipped it.\n- A failed or queued merge lists why GitHub is holding it, which `gh pr\nmerge` does not say (\"the base branch policy prohibits the merge\"):\n  - required checks that aren't passing yet (`gh pr checks --required`)\n  - `REVIEW_REQUIRED` / `CHANGES_REQUESTED`\n- unresolved review threads (GraphQL; the `main` ruleset requires thread\nresolution)\n  - a BEHIND / DIRTY / draft merge state\n\nIf none of these apply, it prints the merge state. A failure without\n`--auto` also suggests re-running with it.\n\n## Verification\n\n- `zsh tests/test-gh-wrappers.zsh`: 137 passed, 0 failed. The new cases\ncover the options, the queued exit status, BEHIND with `--auto`, and the\nblock reasons.\n- `mise run test:gh-wrappers-teeth`: all 34 mutations killed. Six of\nthem are new and target the new code. The #612 colour mutation was\nre-pointed past the new `queue` line.\n- Live, read-only: `_gh_block_reason` against #633 printed `merge state:\nUNSTABLE` (correct, since that PR is now mergeable). The review-thread\nGraphQL query returned `0` with exit 0. `ghm --bogus 5` and `ghm abc`\nexit 2 with the usage line.\n- Not exercised against GitHub: a real `ghm --auto` on a PR with pending\nchecks. After a successful `gh pr merge --auto`, the code reads the PR's\n`state`, so it reports correctly whether gh merged at once or only\nenabled auto-merge.\n- `mise run lint`: shell, actions and docs pass. `lint:lua` fails\nlocally because Homebrew luacheck crashes on Lua 5.5; no Lua files\nchanged.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BLXXsPUAHWV3uni4T\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-19T13:47:30+02:00",
          "tree_id": "45e69bd7c2f7f21917a5ddc2906382b0af532b6b",
          "url": "https://github.com/laurigates/dotfiles/commit/15758b3534d65d046e383af74af78f5babb63d09"
        },
        "date": 1795088888955,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09820293066666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013070109999999998,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011033456000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009283504000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "47bc71ee3d7e0b3a336452458ec752733ee65a2f",
          "message": "docs(rules): say Claude creates routines itself via the schedule skill (#635)\n\nSessions have kept telling Lauri to create routines by hand. They didn't\nknow the `schedule` skill (the deferred `RemoteTrigger` tool) creates\nroutines from the session, including in a **bridge** environment that\nruns on the local machine with its files.\n\nChanges to `exact_dot_claude/exact_rules/prefer-claude-schedulers.md`:\n\n- The substrate table gains row **1b**, a routine in a bridge\nenvironment, for local-file jobs Claude should create. Row 2 (Desktop\nlocal task) now says Lauri creates it, since no agent tool does.\n- A new section, **Claude creates routines itself**: offer to create the\nroutine, create it once Lauri approves, and don't hand over the steps.\nDeleting is the one action left to claude.ai/code/routines.\n\nUnverified: whether bridge runs succeed unattended (permission mode, Mac\nasleep). The first one is `context-diet` on 2026-11-24, tracked in\nlaurigates/repos-claude-config#162. The row says so.\n\nThe `check Claude global context budget` pre-commit hook passed.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99RwfCWYtKg2cynBHT\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-19T13:59:07+02:00",
          "tree_id": "68f5d57d69557e4db155ab3c81b5e16c884a8d2c",
          "url": "https://github.com/laurigates/dotfiles/commit/47bc71ee3d7e0b3a336452458ec752733ee65a2f"
        },
        "date": 1795089589269,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10800521766666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013412046,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011332824000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0093329014,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dde5a09ad3efab2e783a4bc0d775e571580c6322",
          "message": "feat(zsh): show failing checks and their logs in the ghm picker preview (#633)\n\n## What\n\nThe `ghm` / `ghrp` picker preview now shows CI detail:\n\n- **Overview pane** (default): PR body, then a `── Checks ──` section\nlisting the non-passing checks (failed, cancelled, pending, skipped)\nwith their descriptions and one `✓ N passed` line, then the diffstat.\n- **`^l`**: swaps the pane to each failing GitHub Actions job's log (`gh\nrun view --job <id> --log-failed`), cut to the 40 lines ending at the\nlast `##[error]`. A failed check outside Actions (Vercel, other apps)\nshows its link. **`^o`** swaps back.\n\n## Why\n\nA `✗CI` row gave no hint of what failed without leaving the picker. The\nplain tail of `--log-failed` is post-job cleanup (checkout credential\nremoval), so the excerpt is anchored on the error line instead.\n\nThe logic is in a new script, `~/.local/bin/gh-pr-checks`, because fzf\nruns previews in a fresh shell that doesn't have the wrapper functions.\n\n## Verification\n\n- `zsh tests/test-gh-wrappers.zsh`: Passed 113, Failed 0\n- `mise run lint:shell`: exit 0; `shellcheck` clean on the new script\n- Ran by hand against real PRs: `summary` on a PR with a Vercel failure\nplus a skipped check; `logs` on laurigates/foundryvtt-mcp#285, where the\nexcerpt ends at the `bun audit` failure and `##[error]Process completed\nwith exit code 1.`\n- The fzf key bindings themselves have not been exercised interactively\nyet.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD98c9oBf71a578oiGpM\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-19T12:43:26Z",
          "tree_id": "cc2491c476a4917307da90e907f153076dbbac0d",
          "url": "https://github.com/laurigates/dotfiles/commit/dde5a09ad3efab2e783a4bc0d775e571580c6322"
        },
        "date": 1795092242952,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11035654266666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013435746,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.001116878,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0133407452,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0ec1bafd29fe1f468419eb1694707500b8c7762d",
          "message": "fix(zsh): say why ghm updates a branch instead of always \"base moved this run\" (#636)\n\n## What\n\n`_gh_update_and_wait` printed `base moved this run` for every branch\nupdate. That included a PR that was simply BEHIND its base when the run\nstarted, as `ghm --auto 633` showed. The caller now passes the reason,\nwhich goes on the `⟳` line:\n\n- `main took a merge earlier in this run`: another PR in the batch\nmerged into the same base.\n- `branch is behind main`: the ruleset requires up-to-date branches and\nthe head is stale.\n\n## Verification\n\n- `zsh tests/test-gh-wrappers.zsh`: 139 passed, 0 failed, including two\nnew assertions, one per wording.\n- `mise run test:gh-wrappers-teeth`: all 35 mutations killed. The new\nmutation swaps the BEHIND wording for the moved-base one.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BLXXsPUAHWV3uni4T\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-20T13:18:26+02:00",
          "tree_id": "173c6e5e991a7ffe0b044167584268b7660e69ba",
          "url": "https://github.com/laurigates/dotfiles/commit/0ec1bafd29fe1f468419eb1694707500b8c7762d"
        },
        "date": 1795173547942,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10938648133333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.001358794,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.001110917,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011521420000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b49d709dd80fa6419ad6278afceada0aab6b9f9b",
          "message": "chore(deps): update GitHub Actions (#640)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n|---|---|---|---|---|\n| [Homebrew/actions](https://redirect.github.com/Homebrew/actions) | |\npatch | `2026.11.09.1` → `2026.11.14.1` | |\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.273` → `v1.0.281` | `v1.0.286` (+4) |\n\n---\n\n### Release Notes\n\n<details>\n<summary>Homebrew/actions</summary>\n\n###\n[`v2026.11.14.1`](https://redirect.github.com/Homebrew/actions/releases/tag/2026.11.14.1)\n\n[Compare\nSource](https://redirect.github.com/Homebrew/actions/compare/2026.11.09.1...2026.11.14.1)\n\n#### What's Changed\n\n- pre-build: make core and cask taps have better defaults by\n[@&#8203;shivammathur](https://redirect.github.com/shivammathur) in\n[#&#8203;964](https://redirect.github.com/Homebrew/actions/pull/964)\n- build(deps): bump the github-actions group across 1 directory with 2\nupdates by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;968](https://redirect.github.com/Homebrew/actions/pull/968)\n- build(deps): bump the npm group with 2 updates by\n[@&#8203;dependabot](https://redirect.github.com/dependabot)\\[bot] in\n[#&#8203;967](https://redirect.github.com/Homebrew/actions/pull/967)\n- setup-homebrew: support shallow taps by\n[@&#8203;MikeMcQuaid](https://redirect.github.com/MikeMcQuaid) in\n[#&#8203;969](https://redirect.github.com/Homebrew/actions/pull/969)\n- create-or-update-issue: add `skip-if-unchanged` by\n[@&#8203;bevanjkay](https://redirect.github.com/bevanjkay) in\n[#&#8203;966](https://redirect.github.com/Homebrew/actions/pull/966)\n- remove-disabled-packages: don't remove partially disabled packages by\n[@&#8203;bevanjkay](https://redirect.github.com/bevanjkay) in\n[#&#8203;965](https://redirect.github.com/Homebrew/actions/pull/965)\n\n#### New Contributors\n\n- [@&#8203;shivammathur](https://redirect.github.com/shivammathur) made\ntheir first contribution in\n[#&#8203;964](https://redirect.github.com/Homebrew/actions/pull/964)\n\n**Full Changelog**:\n<https://github.com/Homebrew/actions/compare/2026.11.09.1...2026.11.14.1>\n\n</details>\n\n<details>\n<summary>anthropics/claude-code-action</summary>\n\n###\n[`v1.0.281`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.281)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.280...v1.0.281)\n\n<!-- Release notes generated using configuration in .github/release.yml\nat v1.0.281 -->\n\n#### What's Changed\n\n##### Other changes\n\n- Apply the session's git settings to the action's own commands by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2093](https://redirect.github.com/anthropics/claude-code-action/pull/2093)\n- Skip fork pull requests in claude.yml by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2092](https://redirect.github.com/anthropics/claude-code-action/pull/2092)\n- Add an allow_fork_prs input to skip pull requests from forks by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2094](https://redirect.github.com/anthropics/claude-code-action/pull/2094)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.280...v1.0.281>\n\n###\n[`v1.0.280`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.280)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.279...v1.0.280)\n\n<!-- Release notes generated using configuration in .github/release.yml\nat v1.0.280 -->\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.279...v1.0.280>\n\n###\n[`v1.0.279`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.279)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.278...v1.0.279)\n\n<!-- Release notes generated using configuration in .github/release.yml\nat v1.0.279 -->\n\n#### What's Changed\n\n##### Other changes\n\n- Use the default branch's config on pull requests from authors without\nwrite access by [@&#8203;mhegazy](https://redirect.github.com/mhegazy)\nin\n[#&#8203;2088](https://redirect.github.com/anthropics/claude-code-action/pull/2088)\n- Skip images when a description or comment has been edited by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2091](https://redirect.github.com/anthropics/claude-code-action/pull/2091)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.278...v1.0.279>\n\n###\n[`v1.0.278`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.278)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.277...v1.0.278)\n\n<!-- Release notes generated using configuration in .github/release.yml\nat v1.0.278 -->\n\n#### What's Changed\n\n##### Other changes\n\n- Read the run step's script whole and turn off Bun's transpiler cache\nby [@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2060](https://redirect.github.com/anthropics/claude-code-action/pull/2060)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.277...v1.0.278>\n\n###\n[`v1.0.277`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.277):\n(breaking changes)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.276...v1.0.277)\n\n<!-- Release notes generated using configuration in .github/release.yml\nat v1.0.277 -->\n\n#### What's Changed\n\n##### ⚠️ Breaking changes\n\n- Use the base branch's AGENTS.md on pull requests by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2059](https://redirect.github.com/anthropics/claude-code-action/pull/2059)\n\n##### Other changes\n\n- Use the base branch's npm and Bun config on outside pull requests by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2020](https://redirect.github.com/anthropics/claude-code-action/pull/2020)\n- Start Bun with the action's own tsconfig again by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2058](https://redirect.github.com/anthropics/claude-code-action/pull/2058)\n- Close gaps in using the base branch's npm and Bun config by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2026](https://redirect.github.com/anthropics/claude-code-action/pull/2026)\n- Keep deny rules that hold commas or parentheses by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2033](https://redirect.github.com/anthropics/claude-code-action/pull/2033)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.276...v1.0.277>\n\n###\n[`v1.0.276`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.276)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.275...v1.0.276)\n\n<!-- Release notes generated using configuration in .github/release.yml\nat v1.0.276 -->\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.275...v1.0.276>\n\n###\n[`v1.0.275`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.275)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.274...v1.0.275)\n\n<!-- Release notes generated using configuration in .github/release.yml\nat v1.0.275 -->\n\n#### What's Changed\n\n##### Other changes\n\n- Make the git wrappers independent of the session's environment by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2018](https://redirect.github.com/anthropics/claude-code-action/pull/2018)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.274...v1.0.275>\n\n###\n[`v1.0.274`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.274)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.273...v1.0.274)\n\n<!-- Release notes generated using configuration in .github/release.yml\nat v1.0.274 -->\n\n#### What's Changed\n\n##### Other changes\n\n- Let Claude read CI results on outside pull requests by\n[@&#8203;qing-ant](https://redirect.github.com/qing-ant) in\n[#&#8203;2009](https://redirect.github.com/anthropics/claude-code-action/pull/2009)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.273...v1.0.274>\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend Renovate\nCLI](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0NC4yNTcuNyIsInVwZGF0ZWRJblZlciI6IjQ0LjI1Ny43IiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-21T10:04:13Z",
          "tree_id": "8ffd2c9b8490c070a84fbe36e997ec8aedbb8671",
          "url": "https://github.com/laurigates/dotfiles/commit/b49d709dd80fa6419ad6278afceada0aab6b9f9b"
        },
        "date": 1795255494776,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11549849533333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011962000000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010634020000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0093736572,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6782a74a215e409e950e71a48003c2e602c32e7f",
          "message": "chore(deps): update @anthropic-ai/claude-code to v2.1.327 (#639)\n\n> [!NOTE]\n> This PR body was truncated due to platform limits.\n\nThis PR contains the following updates:\n\n| Package | Change |\n[Age](https://docs.renovatebot.com/merge-confidence/) |\n[Confidence](https://docs.renovatebot.com/merge-confidence/) |\n|---|---|---|---|\n|\n[@anthropic-ai/claude-code](https://redirect.github.com/anthropics/claude-code)\n| `2.1.322` → `2.1.327` |\n![age](https://developer.mend.io/api/mc/badges/age/npm/@anthropic-ai%2fclaude-code/2.1.327?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/npm/@anthropic-ai%2fclaude-code/2.1.322/2.1.327?slim=true)\n|\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code\n(@&#8203;anthropic-ai/claude-code)</summary>\n\n###\n[`v2.1.327`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21327)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.326...v2.1.327)\n\n- Added a confirmation before `/install-github-app` changes a repository\n- Added `claude mcp add-json <name> -` to read the server's JSON from\nstdin, so tokens can stay off the command line; not available inside a\nClaude Code session\n- Added a line when a resumed session's earlier messages can't be loaded\n- Added a list in `/status` of broken agent, skill, command and output\nstyle files, keybinding errors, an unavailable sandbox, ignored\npermission settings and hook matchers that never match\n- Added a note in `/config` when other settings override a row\n- Added `x-claude-code-managed-settings-checksum` to the gateway hint\nheaders; sent where managed settings set\n`CLAUDE_CODE_GATEWAY_HINT_HEADERS=1`, including where they already do\n- Added support for naming a session's billing group with the\n`attributionProject` setting, for Claude apps gateways that set\n`admin.billing_group_tag`\n- Added `/tui classic` as the name for the non-fullscreen renderer;\n`/tui default` still works\n- Remote Control: Fixed stopping the server in worktree mode deleting a\nrunning session's git-ignored files, such as `.env`\n- Fixed self-hosted runners with `--use-anthropic-git-proxy` deleting a\nnon-empty directory named by `GIT_CONFIG_GLOBAL` at startup: the runner\nnow keeps it, ignores the variable and warns\n- Fixed `claude mcp add` and `claude mcp remove` with project scope\ndeleting other top-level keys from `.mcp.json`, such as `$schema` or\nanother tool's `servers`\n- Fixed `/export` overwriting an existing file without asking: the\ndialog now asks, and `/export <name>` keeps the file and says to run\n`/export`\n- Fixed a command you had allowed still running after you pressed Stop,\nwhen the approval arrived after a restart, in cloud and self-hosted\nrunner sessions with no feature flags loaded\n- Fixed Enter closing `/teleport`'s load error screen\n- Fixed a click followed by Enter in `/plugin` installing or disabling a\nplugin\n- Fixed a half-typed `!` command running on an extra Enter after the\nusage limit menu\n- Fixed some `--disallowedTools` rules with parentheses in their content\n- Fixed auto mode ignoring some wildcard PowerShell allow rules that\nname a script with `.\\`, such as `PowerShell(.\\scripts\\build.ps1 *)`\n- Fixed a running Code Mode script in auto mode getting permission\nprompts and denials once Claude started a second script that auto mode\nalso allowed\n- Changed some pre-started background sessions to be discarded after an\naccount change\n- Changed a workflow paused at a usage limit in the terminal to stay\npaused after a login, until the earlier login returns or you type a\nprompt\n- Fixed a nested `claude` with its own token being refused by\n`forceLoginOrgUUID`: commands that don't get the session's token no\nlonger get its `CLAUDE_CODE_OAUTH_SCOPES`; set it on any that need it\n- Fixed headless sessions losing stored messages on resume when a\nmessage was sent again with the same UUID after the process was killed\n- Fixed cases where a session resumed after an empty reply or a killed\ncommand lost an answer, or brought back a rewound prompt, after another\ncrash or a move to the background\n- Fixed a remote session forgetting messages sent after Stop was pressed\nduring a restart, if Claude Code then crashed\n- Fixed tasks created after `/clear` being lost, and cleared tasks\ncoming back, when a cloud or self-hosted runner session with no feature\nflags loaded resumed later\n- Fixed a compaction right after a reply cut at the output token limit\nlosing that reply's tool call and its result\n- Fixed a settings change from `/config` and similar commands failing to\nsave with no warning; a line under the prompt now says so\n- Fixed `/rewind` closing without a word when some files could not be\nrestored\n- Fixed pasted images being dropped when the prompt starts with a file\npath such as `/tmp/a.txt`\n- Fixed agents passed with `--agents` being lost once plugins loaded or\nreloaded\n- Fixed a plugin's agent being dropped when resuming a session from the\n`--resume` picker\n- Fixed Claude Code refusing to start when `https_proxy` or\n`HTTPS_PROXY` is a bare `host:port` and neither its input nor its output\nis a terminal (the desktop app, an SDK, cron)\n- Fixed Claude Code on Linux sometimes returning to the shell while\nrestarting itself at startup, such as after the first sign-in to a\nClaude apps gateway or when turning on Code Mode\n- Fixed `claude -p` hanging before its first request when the fetch of a\nmodel's settings stalled, such as at a proxy; it now goes on without\nthem after 10 seconds\n- Fixed the screen staying blank or frozen after a brief out-of-memory\nerror\n- Fixed a rare display fault that could freeze the screen or end the\nsession\n- Fixed cloud sessions breaking when a program left thousands of\nconnections open to the session's network proxy\n- Fixed a turn hanging when a mod's `$.model.complete` or\n`$.model.classify` call met a usage limit: the call now gets the API's\nerror at once; mods should handle that error\n- Fixed stalls on a compaction reply with thousands of unclosed tags and\non some very long WebFetch URLs; WebFetch now refuses a URL over 2,000\ncharacters before any permission prompt\n- Fixed a message with thousands of `@` mentions stalling before Claude\nreplies; only the first 100 mentions are now looked up as files\n- Fixed the prompt freezing after rejecting a write to a very large\nfile; a rejected write now shows a short preview\n- Fixed a crash when a burst of keys reached the search box in `/plugin`\n- Fixed a false crash report and exit code when a suspended session\nresumes, or at exit, where a Linux security policy blocks a process from\nsignalling itself\n- Fixed remote MCP servers staying disconnected after a longer outage\nsuch as a VPN drop: most servers on other machines reached by hostname\nover https are now retried in the background for about a day\n- Fixed Edit refusing with \"File has not been read yet\" after a\ncompaction on unchanged files outside the project that Claude had\nalready read in full\n- Fixed Grep repeating or skipping results when paging with `head_limit`\nand `offset`; content and count results are now sorted by file path\n- Fixed Read failing on Jupyter notebooks that contain an output of an\nunknown type\n- Fixed NotebookEdit removing the notebook file's final newline\n- Fixed the Read tool reporting 512KB instead of the real size when a\nfile of 10 MB or more is too large to read at once\n- Fixed the Bash tool's diff of changed files not naming files that are\nbinary, too large or too many to show\n- Fixed artifact publishes failing with \"the source file changed between\napproval and publish\" when a synced or remote-backed folder had only\nchanged the file's timestamp\n- Fixed a new artifact that you approved being refused in a cloud\nscheduled task's session, in organizations that require approval of each\nnew artifact\n- Fixed a new artifact being refused after an app built on the Agent SDK\napproved it, in organizations that require approval of each new artifact\n- Fixed `/artifacts` showing part of your list, or \"No artifacts yet\",\nwhen a request for more of the list failed: it now tries again, then\nwarns if it can't load the whole list\n- Fixed in-process agent teammates on a different model from the lead\ncompacting at the lead's context limit and on the wrong model; they now\nuse their own limit and model, at that model's rate\n- Fixed a finished subagent resuming on the model and effort of a\nsibling subagent that messaged it\n- Fixed the main conversation not being told a background agent had\nfinished when the subagent that started it ended by itself without\nreading the result, outside auto mode\n- Fixed Claude reporting a background agent as still running when it had\nwaited 30 seconds or more on a permission prompt in the desktop app, on\nthe web and in the SDK\n- Fixed Claude not being told in auto mode when a background agent's\nreply to a follow-up message was dropped, and reduced repeat wake-ups\nthere from agents waiting on background commands\n- Fixed the desktop app, Claude Code on the web and VS Code showing a\nraw task notification as a subagent's prompt after its background task\nwoke it\n- Fixed messages sent from another session with \"later\" priority joining\nthe running turn, instead of waiting for it to end, in Remote Control\nand Claude Desktop sessions\n- Fixed messages to cloud and Remote Control sessions being reported as\nfailed with a stale address after a timeout or rate limit; Claude now\nsays when a message may have arrived\n- Fixed cloud sessions giving no error when a `UserPromptSubmit` hook\nblocks a message sent while Claude works\n- Fixed failing hooks showing nothing: SubagentStop in background\nagents, SessionEnd at `/clear` and `/resume`, and CwdChanged and\nFileChanged in fullscreen\n- Fixed a Stop hook that failed to run being shown as having reported a\nproblem\n- Fixed focus view keeping a finished reply hidden while a Stop hook was\nrunning\n- Fixed Claude getting a long managed PostToolUse hook output twice when\na mod added context to the tool call\n- Fixed `/model` listing the wrong models in some terminal sessions when\na project's `.claude/settings.json` sets `ANTHROPIC_BASE_URL` to an LLM\ngateway\n- Fixed `/statusline` writing to `~/.claude/settings.json` when\n`CLAUDE_CONFIG_DIR` points to another folder\n- Fixed `claudeMdExcludes` patterns on Windows not matching a path whose\ndrive letter is written in the other case\n- Fixed `claude agents` and `claude rm` refusing to remove a fully\npushed session (\"The worktree has unpushed commits\") when its worktree\nhas a file or folder named `HEAD` at the top level\n- Fixed long ListAgents results hiding most sessions on accounts with\nmany cloud or Remote Control sessions: long lists now come in pages\n- Fixed slow turns in resumed sessions for organizations with tens of\nthousands of connector tool permissions\n- Self-hosted runner: Fixed `claude -p` started by a session's script or\nhook waiting out rate limits, because it inherited the session's own\nretry setting\n- Fixed the spend limit menu reporting a changed limit when the server\nrefused it\n- Fixed a second `x` on a task's details in `/tasks` stopping the next\ntask too\n- Fixed Esc being ignored on a permission prompt that had just appeared\n- Fixed lists that load their rows late sometimes ignoring Enter and the\narrow keys\n- Fixed `/autofix-pr` holding the keyboard after Esc while it stopped\nthe cloud session; the dialog now closes at once, and a stop that fails\nis reported afterwards with a link\n- Fixed a blank screen and stray mouse codes in the shell after quitting\nwith ctrl+c just after ← opens the agents view\n- Fixed Ctrl+C right after the trust question leaving the terminal in\nfullscreen\n- Fixed the shell flashing on screen when ← opens the agents view in\nfullscreen mode\n- Fixed terminal display faults: most scrambled scrollback in Ghostty on\nresize, link addresses hidden in Windows Terminal under old tmux and in\nVTE 0.50.0, and no selection highlight with 16 colors\n- Fixed some garbled rows in tmux with `allow-passthrough` on inside\nkitty, Ghostty or iTerm2\n- Fixed `/mcp` saying no servers were configured after one was added\nduring a session or declined; it now says what to do\n- Fixed `/hooks` leaving out hooks given by `--settings`\n- Fixed the `/` menu listing a row for each skill of the same name,\nthough every row ran the first\n- Fixed `/teleport` showing no message when the chosen session failed to\nresume\n- Fixed n and N in transcript search skipping matches\n- Fixed cancelling a transcript search (ctrl+o, then /) in a long\nsession landing far from where the search started\n- Fixed up and down losing the cursor's column over a short or blank\nline\n- Fixed Tab in shell mode filling in a file name after `&&`, `;` or `|`,\nwhere a command goes\n- Fixed the selected session leaving the screen in `claude --resume` and\n`/resume` when branch names or folder paths are long\n- Fixed the MCP tool list in `/mcp` and `/plugin` losing your place when\ngoing back from a tool\n- Fixed `/resume` listing one session fewer than the window has room\nfor, and a 'Resend your message' hint after most spend caps, where\nresending can't help\n- Fixed an MCP server's long question being cut off after one row, text\nfields hiding long pastes with no sign, and a doubled divider line in\n`/plugin`'s options and `/login`'s Bedrock and Vertex steps\n- Fixed the \"+N lines\" count being too high for command output with\nlinks or colors, and the transcript's `?` help hiding how to exit in a\nshort window\n- Fixed Ctrl+C twice not closing `/chrome` from its browser list\n- Fixed a number and Enter typed too early at an agent's plan approval\nin screen reader mode causing the next number to be dropped too\n- Fixed Claude trying to read design system token files that do not\nexist when starting a deck or design\n- Fixed exit not saying that a worktree was kept\n- Fixed `/hooks` help naming input fields that do not exist\n- Fixed question dialogs naming ctrl+g after the external editor key was\nrebound\n- Fixed two sign-in error messages that pointed to the Claude\nsubscription option on computers where `forceLoginMethod` is set to\n`console`\n- Fixed `/config` saying the dialog was dismissed instead of \"Set theme\nto …\" after changing the theme\n- Bug fixes and reliability improvements\n- Improved the speed of a session's first Bash command: shell start-up\nfiles may now run before it's approved, even if it's refused; set\n`CLAUDE_CODE_DISABLE_SHELL_HEAD_START=1` to turn this off\n- Improved commits on newer models and in PowerShell: Claude is now told\nnot to commit files that likely contain secrets\n- Improved sandboxed shell commands: Claude now sees when a command\nexempt from the sandbox stayed in it because its permission check relied\non the sandbox\n- Improved the refusal for shell commands with no `rm` that the\ndangerous `rm` check can't parse, so Claude can resend harmless ones in\nplain syntax instead of giving up\n- Improved resuming very long sessions: a transcript read that ends\nearly is now retried once, so messages are lost less often\n- Improved subagent answers that hit the output token limit twice: they\nnow more often come back whole or say up front that they are partial\n- Improved long replies on unrecognized models: a reply cut at 32,000\noutput tokens now continues with a limit of 128,000\n- Improved the reminder about a completed subagent after compaction: if\nClaude can't read the agent's output file, it is now told to ask the\nagent with `SendMessage`\n- Improved the warning shown when an API key and an Anthropic profile\nare both set: it now says which one is in use and how to switch to the\nprofile\n- Improved `/plugin`: the question before removing a marketplace now\nsays that its plugins' settings and saved data are deleted, and a\nmarketplace's page no longer shows another marketplace's error\n- Windows: Improved start-up time with no Git Bash and no `pwsh` on PATH\nby checking PowerShell's standard install locations at once; System32's\n`powershell.exe` now wins over one earlier on PATH\n- Improved startup time on Windows when PATH points to Git for Windows'\nbin folder, by starting git.exe directly instead of through its launcher\n- Windows: Improved PowerShell tool speed by up to about half a second\nper command\n- Improved how soon the Bash tool's diff of changed files is ready in\nauto and bypass permissions modes\n- Improved speed of the Bash permission check on very deeply nested\nmissing paths on macOS and Linux, and of secret masking on very long\ntext with a URL\n- Improved transcript search to find text in edits and written files\n- Improved speed of reading large PNG images, and the quality of the\nJPEG sent in their place\n- Improved the Artifact tool to read an uploaded file by the address the\nartifact's page shows; other forms still fail, most with a message that\nsays to read uploads one per call, by id\n- Improved the Artifact tool to ignore `prompt`, `limit` and `label` on\nsome calls that do not use them instead of failing the call\n- Improved MCP server pages in `/mcp`: local, remote and agent servers\nshare one layout, menus end in Back, and actions are no longer numbered\noutside screen reader mode; use the arrow keys and Enter\n- Improved narrow terminals: `/status`, forms and detail screens lay out\nbetter, `/model` and `/effort` fit at about 40 columns, and key hints\nsuch as `←/→ to adjust` stay\n- Improved `/install-github-app`: the repository, secret and API key\nsteps use the standard list and keys, with shorter messages, a spinner\nand clearer errors\n- Improved `/desktop`: the download question is a standard list instead\nof y/n\n- Changed `ExitWorktree` to ask before removing a worktree that may hold\nunsaved work; refused in don't-ask mode or with nobody to answer, unless\nan allow rule, auto or bypass permissions mode allows it\n- Changed `claude mcp add --scope project` to stop, instead of\noverwriting the file, when `.mcp.json` lists its servers at the top\nlevel with no `mcpServers` key\n- Changed the arrow keys on most permission prompts to stop at No\ninstead of wrapping around; a number past the last answer moves to No\n- Changed path checks to refuse some symbolic links\n- Changed what counts as inside a working directory, so some paths now\nask for permission\n- Changed `permissions.blockReadsOutsideWorkingDirectories` to ask about\nmore Bash commands in bypass and auto modes, and to deny some in auto\nmode\n- Changed `permissions.blockReadsOutsideWorkingDirectories` to refuse\nmore Bash commands that name a path under a Read or Edit deny rule,\nwhere it used to ask\n- Changed auto mode's notice about falling back to billed classifier\nrequests to say that an upcoming release removes the fallback; each\naction it would have checked will be asked about or denied\n- Changed auto mode to ignore more allow rules that run any package,\nlike `Bash(pnpm dlx *)`, and path or version forms of ones it already\nignored (`/usr/bin/npm run:*`); the safety check decides those\n- Changed `/sandbox` and most `/config` value lists to be unnumbered\noutside screen reader mode; use the arrow keys and Enter\n- Changed Bash commands whose variables expand to very long text to be\ndenied, with a message that says to use shorter values or a file\n- Changed the PowerShell tool to ask before one more command, even under\na rule naming it; if nothing answers, it's refused unless a whole-tool\nrule, auto mode or bypass permissions mode allows it\n- Changed a subagent resumed by a sibling's message to follow the\nsession's permission settings; it may now ask, or be refused where\nnobody can answer\n- Changed `--worktree` with a relative `--add-dir` beside the launch\nfolder to give the Bash sandbox that folder, not one beside the worktree\n- Changed some `--worktree` starts with a relative `--add-dir` above the\nlaunch folder, such as `..`, to give the Bash sandbox, and a `--bg`\nsession, only the worktree\n- Changed Claude in Chrome to refuse uploading some credential files;\nattach those to the page yourself\n- Changed artifact approval in organizations that require it for each\nnew artifact: an artifact that only a plugin created or allowed can be\nrefused\n- Changed sessions with nobody to ask to refuse a new artifact at once,\nwith no permission prompt, in organizations that require approval of\neach one\n- Changed the Artifact tool to refuse calls once settings turn Artifacts\noff, in sessions already running too\n- Changed the Artifact publish prompt to stop offering \"don't ask again\"\nin subagents and after a background task result, someone else's message\nor a compaction\n- Changed `claude plugin eval` to keep its deny rules over a plugin's\npermission hook, and to flag calls the hook let through\n- Changed MCP server logs to record the mode, action, and field names of\nelicitation requests and hook answers, not their full contents\n- Changed most prompts to ignore answers other than Esc for a moment\nafter resuming with `fg`\n- Changed Code Mode to no longer refuse to start when an installed mod\nhooks tool calls; an administrator can still keep Code Mode off in\nmanaged settings\n- Changed subagents launched without a model to stay on the model they\nstarted on when resumed, including after `/model`\n- Changed the first subagent on a model to wait up to 1.5 seconds (10 in\n`claude -p`) for that model's settings from Anthropic, instead of\nstarting without them\n- Changed restarted background subagents, and turns that start by\nthemselves, to wait for plugins to load\n- Changed prompt history to leave out most launch prompts of sessions\nthat another Claude Code session started, such as `claude --bg` run by\nClaude\n- Changed subagent progress summaries in terminal sessions on Amazon\nBedrock, Google Vertex AI and Microsoft Foundry to be written from short\nnotes, not the whole conversation, using far fewer tokens\n- Changed non-interactive (`-p`) mode to run fewer git commands before\nthe first request\n- Changed first-run setup to skip terminal setup in remote VS Code,\nCursor and Devin Desktop sessions, where it cannot change settings\n- Changed fullscreen text selection to leave out the glyph of system,\nthinking and inbound message lines\n- Changed Anthropic-hosted cloud sessions to ignore more of a\nrepository's flag and plugin delivery settings; its\n`CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` now acts at most as\n`DISABLE_TELEMETRY`\n- \\[VSCode] Added \"Claude Code: Add to Chat\" to the Explorer's\nright-click menu, which @&#8203;-mentions the selected files and folders\nin the chat\n- \\[VSCode] Fixed the permission prompt not showing the reason that a\nPreToolUse hook gives when it asks for confirmation\n([#&#8203;85950](https://redirect.github.com/anthropics/claude-code/issues/85950))\n- \\[VSCode] Fixed long tool and file names being cut off in a permission\nprompt's title\n- \\[VSCode] Fixed a terminal session's diff showing the previous\nproposed edit after you typed in it and Claude edited the same file\nagain\n- \\[VSCode] Fixed Escape also stopping Claude's response when it closes\nthe feedback or \"Build a custom style\" dialog, the @&#8203;-mention\nmenu, the model, mode or \"+\" menu, or another popup\n- \\[VSCode] Improved speed when Claude makes several edits in a row:\nqueued edits share one wait for new problems; a problem may be reported\nwith a later edit\n- \\[VSCode] Improved @&#8203;-mention file search speed in large\nworkspaces when `rg` is on your `PATH`; results now rank much as in the\nterminal, with less tolerance for typos\n- \\[VSCode] Improved startup: the model picker is ready at once in\nfolders opened for the first time, empty windows and worktrees, except\non third-party providers\n- \\[VSCode] Changed a chat edit's diff to stay open and keep asking for\napproval when a terminal session in the same window sends a prompt\n- \\[VSCode] Removed unused tools from the IDE connection (openFile,\nsaveDocument, getOpenEditors and related)\n\n###\n[`v2.1.326`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21326)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.325...v2.1.326)\n\n- Added support for turning on Code Mode while agent teams are enabled;\nif you already turned it on, sessions with teams on now start in Code\nMode\n- Added a startup warning when an `--allowedTools`, `--disallowedTools`\nor `--tools` value has an entry that doesn't look like a complete rule\n- Added a message explaining why MCP servers stop loading when an\nadministrator adds `managed-mcp.json` during a session\n- Added a row to `/status` that says when your provider or an\nenvironment variable such as `DISABLE_TELEMETRY` turns features off\n- Added a note in `/plugin` and `claude plugin list` when a malformed\n`plugin.json` field such as `author` or `homepage` is ignored\n- Added Ctrl+O to show hidden startup notices\n- Added a hint in the empty prompt that says what to do after a request\nfails\n- Added an `esc to stop` footer hint in a subagent's view where Esc\nwould stop it\n- Added `OTEL_RESOURCE_INCLUDE_HOST` to include `host.name` and\n`host.id` in OpenTelemetry resource attributes (off by default)\n- Added `overflowX=\"scroll\"` on a mod's `Box`, and `maxLines` and\n`wrap=\"clip\"` on its `Text`\n- Fixed `cp` of a file being refused when only its source was covered by\nan `Edit` deny rule\n- Fixed Bash commands that delete or overwrite files (`find -delete`,\n`cat a > b`, `sort -o`) being summed up in the transcript as a search or\na read\n- Fixed a misleading \"Dangerous rm operation\" warning in the Bash\npermission prompt on some commands with no rm that Claude Code can't\nread reliably\n- Fixed background sessions losing the LLM gateway your shell exported\nafter a crash, after a reopen from another folder, or when the\nbackground service lacks it: they now stop before any model request\n- Fixed the background service ending your own processes, such as an SSH\nlogin, when a process number on its list had been reused by another\nuser's process\n- Fixed rules added in `/permissions` or at a main-conversation tool\nprompt, and `/add-dir` folders, looking saved when the settings file\ncouldn't be written; the terminal now warns and names it\n- Fixed a failed MCP `headersHelper`, or one not run in an untrusted\nfolder, making other sessions start without that server, for most\nservers with no stored OAuth refresh token\n- Fixed managed settings with certain key names stopping Claude Code\nfrom starting or affecting other managed files\n- Fixed settings files with values nested thousands of levels deep\ncrashing Claude Code or applying only some of the time; values past 64\nlevels are now dropped with a warning\n- Fixed a settings file saved with an error mid-session being skipped\nsilently; a warning now names the file\n- Fixed the subagent model set in managed settings not applying in\nClaude Desktop's Code tab; it now overrides your own, as in a terminal,\nunless those settings also pick a provider or gateway\n- Fixed sandboxed commands failing to start on Linux when the home or\nconfig directory is reached through a symlink into `/net` and sandbox\nsettings deny reads of it\n- Fixed empty placeholder files, including `.git/config.lock`, sometimes\nbeing left in the project on Linux when Claude Code was stopped during a\nsandboxed command\n- Fixed Up then Enter answering Yes at the folder trust prompt shown\nunder an already trusted parent folder\n- Fixed an extra Enter at the end of setup accepting the offer to make\nauto mode the default\n- Fixed a message typed over the startup auto mode offer being lost, and\nits Enter accepting the offer\n- Fixed a note typed on a permission prompt being sent to Claude after\nTab had hidden it\n- Fixed PreToolUse hooks in managed settings leaving no OpenTelemetry\n`tool_decision` event or `permission_denials` entry when they refused a\ndirect tool call\n- Fixed letters typed over `/sandbox` or a delete question in\n`/permissions` moving the selection\n- Fixed resumed sessions losing recent turns after a crash when the\nprevious turn ended with an empty reply\n- Fixed resumed sessions losing earlier conversation history when Claude\nCode ran low on memory\n- Fixed a re-sent file overwriting Claude's changed copy in Remote\nControl and cloud sessions on Linux with no feature flags loaded: the\ncopy moves to a `.kept-` folder, or the new file isn't saved\n- Fixed a background session being killed and its request lost when you\nopened, stopped or removed the older session whose conversation it had\nresumed\n- Fixed `claude purge` hiding its prompts when stdout is redirected,\nwhere one unseen Enter could delete a project's data; they now show on\nthe terminal\n- Fixed the spend limit menu removing the monthly limit without asking\nwhen Backspace and Enter were pressed as it opened\n- Fixed `/rewind` restoring only some files after running `/branch`\ntwice while a slow backup copy was still running\n- Fixed `/rewind` saying \"No code changes\" when a shell command changed\nfiles it can't restore; a turn whose changes weren't tracked now reads\n\"Code changes unknown\"\n- Fixed `/rewind`: Esc now cancels its summary, its list shows more than\none past prompt in fullscreen, and a long prompt no longer hides its\nwarning about losing later file changes\n- Fixed Ctrl+C or Ctrl+D twice in `/skills` quitting Claude Code and\ndropping changes; it now saves and closes the panel\n- Fixed the usage limit menu erasing your draft and opening while you\nwere typing\n- Fixed pasted text and images being dropped when ↑ recalls a draft\ncleared with Esc Esc\n- Fixed an edited typed answer to Claude's question sending the old text\nwhen you moved on without pressing Enter\n- Fixed going back to a question you answered from its list putting the\ncursor on the first option, where Enter replaced your answer\n- Fixed `/feedback` and `/bug` sending the report when you typed a space\non the confirmation screen, and losing the typed report after Ctrl+O or\nCtrl+Z\n- Fixed a prompt typed after `--add-dir`, `--allowedTools` or another\nlist option being dropped without a message\n- Fixed `/plan <description>` ignoring the description when plan mode\nwas already on\n- Fixed valid PDFs being dropped from the conversation after the API\nrejected a different PDF read in the same batch\n- Fixed a session ending after a single failed memory allocation while\ndrawing the screen\n- Fixed compaction on Bedrock, Vertex and Foundry, and with telemetry\nturned off, sometimes replying to one of your messages instead of\nsummarizing, or leaving Claude's last reply out of the summary\n- Fixed image-heavy sessions on Vertex AI getting stuck on a 400 error\nabout the request size exceeding a 30 MB limit, instead of compacting\nand retrying\n- Fixed an error when `max_tokens` exceeded the model's limit: Claude\nCode now retries the request with the maximum the Anthropic API reports\n- Fixed `grep` in the Bash tool silently skipping some text files\n- Fixed a crashed Node or Python hook showing only the first line of its\nstack trace; the error is now shown, and Ctrl+O shows up to 10,000\ncharacters of the output\n- Fixed `/goal clear` or a new `/goal` not sticking when typed while\nStop hooks were running and background work was still in progress\n- Fixed the automatic session recap being sent after a reply billed to\nusage credits; `/recap` still works\n- Fixed auto mode staying on its local classifier, which counts toward\nusage, because of a stale saved value, such as one from an older Claude\nCode\n- Fixed \"Sign in with your Console account\" in `/login` replacing your\nClaude subscription login when the browser sign-in used your Claude plan\ninstead of a Console organization\n- Fixed `/login` ending on \"Login successful\" while an approved\n`ANTHROPIC_API_KEY` was still used; it now says requests still use the\nkey\n- Fixed \"Not logged in\" staying after turning on the API key in\n`/config`; \"Not logged in\", `/login` and `/status` now name an unused\n`ANTHROPIC_API_KEY`\n- Fixed `claude auth logout` leaving credentials behind, and token\nrefresh failing, when only a Console profile's credentials are on a\ndrive that rejects folder timestamps\n- Fixed a past conversation resumed from agent view being sent on the\nbackground service's sign-in when the service doesn't have the\nterminal's API key or token\n- Fixed model requests failing on a one-off authentication error (401)\nin Claude Desktop's Code tab: they are now sent once more first\n- Fixed `forceLoginOrgUUID` and `forceRemoteSettingsRefresh` startup\nerrors telling you to sign in again when a network block page (HTTP 403)\nwas the cause\n- Fixed `claude auth login` not showing a pasted sign-in code, so a\nwrong paste couldn't be seen or corrected before Enter\n- Fixed `/login` and `claude setup-token` showing nothing after you\nsubmit a pasted code; they now show \"Finishing sign-in…\"\n- Fixed Esc doing nothing while the first-run sign-in waits for the\nbrowser or a pasted code; it now goes back one screen\n- Fixed `/logout` in fullscreen mode exiting without leaving the\nlogged-out message on screen\n- Fixed the shell prompt being drawn over the last screen after quitting\nwith Ctrl+C or Ctrl+D at a sign-in or first-run step\n- Fixed Ctrl+C twice doing nothing on the first-run theme choice, and\nfreezing the terminal on setup screens or a background session at its\nstartup question\n- Fixed your OFF answer to the updated terms being replaced when keys\nwere typed while it was saving, at startup and in `/privacy-settings`\n- Fixed the `/privacy-settings` toggle sometimes saving the opposite of\nwhat the screen showed on a quick double press, changing your setting on\nkeys pressed after Esc, and not saying when a save failed\n- Fixed `/privacy-settings` saving your choice on the wrong account\nafter signing in to a different account in another terminal\n- Fixed `/privacy-settings` saying \"set to true\" when you picked OFF\nright after ON\n- Fixed skills and slash commands failing to load in Code Mode under\nauto mode when an inline `!` command needs approval; Claude is now asked\nto run it\n- Fixed background subagents started in Code Mode failing when they\npreload a skill with an inline `!` command\n- Fixed mods being unable to use Bash, Read and other tools through\n`$.tool.call` and `$.tool.check` in Code Mode\n- Fixed parallel MCP tool calls reading another call's saved result when\ntwo long results arrived in the same millisecond\n([#&#8203;105138](https://redirect.github.com/anthropics/claude-code/issues/105138))\n- Fixed tool search sometimes loading another MCP server's tool when\nasked for a tool by its exact name; you may be asked again for that tool\n- Fixed MCP prompts disappearing when two servers have nearly identical\nnames\n- Fixed a tool call to an MCP server that an SDK host had just removed\nreconnecting to it, or reporting that it needs authentication\n- Fixed Claude not being told that a remote MCP server's question was\ndeclined when the server then failed the tool call\n- Fixed MCP tools with a root `anyOf` or `oneOf` showing Claude only the\nfirst branch's form of an argument; text such as `42` can now arrive as\na number where another branch takes one\n- Fixed Claude not being told when an approved MCP resource tool was\nunavailable after a cloud session's worker was replaced\n- Fixed `/mcp` not showing why a local (stdio) MCP server failed to\nstart\n- Fixed Esc doing nothing while an MCP server reconnects: Esc, or Ctrl+C\npressed twice, now closes the wait and the reconnect continues in the\nbackground\n- Fixed Enable in `/mcp` showing no progress for a slow server, and a\nsecond Enter disabling it again\n- Fixed `claude mcp add-json` answering most mistakes with \"Invalid\nconfiguration: : Invalid input\"; it now says what to change\n- Fixed the Ctrl+C hint on a background MCP task's question saying\n\"cancel\" when the second press leaves the question to answer later\n- Fixed pressing `c` to copy an MCP sign-in URL leaving a stray `c` in\nthe paste field\n- Fixed Tab and Shift+Tab not moving between fields in an MCP server's\ninput form, and a required field there keeping its tick after being\nemptied\n- Remote Control: Fixed a session disconnecting mid-reply when the\nserver was briefly unavailable\n- Remote Control: Fixed the QR code in `/remote-control` being cut off\nin short terminal windows such as 80×24\n- Remote Control: Fixed terminal sessions showing as idle on your phone\nwhile background subagents were still running; Stop on your phone or the\nweb now ends them together with the turn\n- Fixed Remote Control showing a session as running while it waited on a\nprompt that can only be answered in the terminal, and as idle when\nturned on while a tool was running\n- Fixed a reply in a remote session running again after a restart when\nStop had been pressed while Claude Code was restarting\n- Fixed Stop in cloud and self-hosted runner sessions sometimes waiting\nfor slow MCP servers to connect before taking effect\n- Fixed files Claude sends from cloud and Remote Control sessions\nfailing at once when a proxy answers an upload with its own HTTP 502,\n504 or 520 to 524; the upload now gets a second try\n- Fixed claude.ai chats and Cowork tasks sometimes not sending a file\nafter you chose \"Send it\" at the check for secret keys\n- Fixed claude.ai chats and Cowork tasks asking about a plugin file only\nbecause it holds a Word, Excel or other zip-type file; such files are\nnow read for secret keys first\n- Fixed `claude self-hosted-runner` asking for new tokens nonstop when a\nrefreshed token was already due, such as when the machine's clock runs\nahead\n- Fixed `/autofix-pr` reporting a run as cancelled when its cloud\nsession could not be stopped; it now links the session so you can stop\nit\n- Fixed `/teleport` hiding a session from its list in narrow terminals\n- Fixed artifact publishing refusing files in a background session's\ntemporary folder\n- Fixed subagents whose `disallowedTools` lists `Artifact` still being\noffered artifact tools in some cloud sessions\n- Fixed Claude calling a just-published artifact private when people\nwith access to its folder can open it\n- Fixed the terminal not showing an artifact's link after Claude\npublishes or updates it\n- Fixed the main conversation of a terminal session waiting in silence\nfor a background subagent that another subagent had messaged: it's now\ntold which agent the subagent reports to\n- Fixed background agents being told you refused their tool call when a\nsession ended by Ctrl+C twice at the exit dialog, or after an interface\ncrash\n- Fixed Up and Esc moving the main conversation's queued messages into\nthe prompt box of a subagent or teammate you are viewing\n- Fixed the agent rows under the prompt showing an agent as busy after\nits turn ended: the row now says what it is waiting on, and `/tasks`\nnames the subagent behind each background command\n- Fixed stopped and failed agents looking like running ones in the agent\nrows under the prompt, or showing \"Done\" when run in parallel, and a\nstopped agent's last command still showing \"Running…\"\n- Fixed an opened background agent showing a normal spinner while its\nrequests were being retried\n- Fixed the \"background agents launched\" line stopping at two when\nClaude starts three or more agents in one reply\n- Fixed every earlier turn's \"done\" line showing \"1 shell still running\"\nwhile a background task ran\n- Fixed subagent tool counts in auto mode including the call that\ndelivers the agent's final report\n- Fixed the welcome header outside fullscreen mode showing the session's\nmodel while viewing a subagent or teammate that runs on a different\nmodel\n- Fixed images pasted while viewing a background agent arriving as the\ntext `[Image #&#8203;1]`\n- Fixed long background agent and background command results wrapping\nunder the bullet instead of lining up with their text\n- Fixed `claude --worktree` showing nothing while a slow worktree is set\nup\n- Fixed the worktree exit dialog counting a new folder as one\nuncommitted file\n- Fixed workflow resume telling Claude every finished agent would be\nreused after a call failed; Claude is now told how many results were\nreused and where reuse stopped\n- Fixed a hang on malformed glob patterns in settings, plugin\nmarketplace entries and Grep file filters\n- Fixed plugin and marketplace requests waiting forever when `ALL_PROXY`\nis the only proxy set and the proxy never answers; they now fail after\n25 seconds\n- Fixed the `/` menu, `/skills` and `/plugin` repeating rows and losing\nthe cursor when two skills or commands in one place share a name\n- Fixed search in `/resume`, `/plugin`, `/permissions` and `/config`\nignoring IME input, dictation and fast typing\n- Fixed the cursor disappearing after clearing a search on the `/plugin`\nInstalled tab\n- Fixed a mod's `Text` with `wrap=\"truncate-end\"` losing rows on the\nterminal when it holds a line feed\n- Fixed `/model` showing your saved model as \"Default (recommended)\":\nDefault now names your plan's default model, and choosing it in the\nterminal switches you back to that default\n- Fixed a first skill, command or agent created during a session not\nbeing found right away\n- Fixed `/clear --help` and other built-in commands running at an idle\nprompt instead of showing usage; added `/help <command>`\n- Fixed a half-written reply sitting frozen with no spinner while Claude\nCode retried after a mid-response server error\n- Fixed the API retry notice sitting at \"Retrying in 0s\" during the next\nattempt, now \"retrying…\", and the \"will retry in\" countdown freezing\nwhen a reply stalled or with Reduce motion on\n- Fixed the transcript dropping a few rows, or the prompt jumping up, as\na reply started streaming\n- Fixed a line of a long list or code block going missing from\nscrollback, and text jumping a row, while a response streams\n- Fixed a long queued message hiding Claude's reply while it streams,\nand erasing it from scrollback in the classic renderer\n- Fixed fullscreen text jumping when a reply finishes while you're\nscrolled up or after answering an Edit or Write prompt, and losing your\nplace or jumping turns when resizing\n- Fixed the fullscreen transcript going blank when searching or jumping\nfar back, and freezing partway through a fast scroll, in long sessions\n- Fixed the pinned prompt in fullscreen showing an older question while\na reply streams, and being copied with the reply when you drag a\nselection past the top\n- Fixed the screen going blank and dropping keys after picking a model\nin `/model`, and `/model <alias>` and `/effort <level>` briefly hiding\nthe prompt and dropping letters typed right after\n- Fixed the screen scrambling after `/tui default` in a long\nconversation, or when the `tui` setting changed in another window\n([#&#8203;94879](https://redirect.github.com/anthropics/claude-code/issues/94879))\n- Fixed the screen freezing for seconds when showing long newly created\nfiles in the permission prompt and the Ctrl+O transcript\n- Fixed some very long Bash or PowerShell commands freezing the session\nfor seconds\n- Fixed Shift+Enter or Option+Enter pressed right after a paste sending\nthe prompt instead of adding a new line\n- Fixed Up, Down, End and mouse clicks putting the cursor on the wrong\nrow of a prompt that wraps\n- Fixed undo (Ctrl+\\_) losing the last words typed when pressed after\ndeleting a line or word\n- Fixed code or a diff pasted into a prompt losing its indentation in\nthe transcript, and a pasted diff's added lines showing as removed\n- Fixed `[Image #N]` landing in the middle of a word when typing right\nafter pasting, and a pasted image not being sent after deleting its\nplaceholder and pasting it back with Ctrl+Y\n- Fixed asterisks disappearing from your own prompts in the transcript,\nsuch as `src/**/*.ts` or `2*3*4`\n- Fixed `claude -p` showing nothing in the terminal while it retried an\noverloaded or failing API request, or when it failed with its text\noutput redirected or captured\n- Fixed Windows paths in Claude's responses losing the backslash before\nfolders like `.claude` or `_build`\n- Fixed bold text showing as raw `**` in Japanese, Chinese and Korean\nreplies when it starts or ends with punctuation\n- Fixed `/memory` opening a read-only file with no warning that changes\nmay not save\n- Fixed Claude editing `~/.claude/keybindings.json`, which has no effect\nin Claude Desktop, when asked to change a shortcut there\n- Fixed Claude saying that an administrator can turn on Claude in Chrome\nwhen your organization's policy disables it, in apps that provide its\ntools such as Claude Desktop's Code tab\n- Fixed the suggested next prompt sometimes being a bare tag, such as\n`<signal type=\"empty\" />`\n- Fixed long command output ending mid-line in the expanded view with no\nsign it was cut; it now names the saved file\n- Fixed collapsed tool lines reading \"Ran\" or \"Called\" while still\nasking permission, and \"Running…\" or \"Reading…\" again when a panel\nopened after a call was stopped or refused\n- Fixed failed, blocked or refused commands looking like passing ones in\na collapsed tool line: it now shows \"· 1 failed\" or says they did not\nrun\n- Fixed the \"done\" line showing after a turn that failed or was refused\nat a permission prompt\n- Fixed failed or refused skill and agent calls still showing\n\"Initializing…\"\n- Fixed `/btw` showing only a lead-in such as \"Let me check that file.\"\nwith no notice when the model tried to use a tool\n([#&#8203;90314](https://redirect.github.com/anthropics/claude-code/issues/90314))\n- Fixed long `/btw` answers looking finished and ignoring PgUp, PgDn,\nHome, End and the mouse wheel\n- Fixed `/resume` search saying \"No sessions match\" for older sessions\nthat exist, and a typed number opening a session instead of searching\n- Fixed pressing Ctrl+R again in fullscreen prompt search not moving to\nthe next older match\n- Fixed Tab not completing file names without a slash in shell mode\n(`!`), and completed paths with spaces or shell characters not being\nquoted\n- Fixed a rebound `chat:submit` key doing nothing while the slash\ncommand or @&#8203; file menu was open\n- Fixed holding Esc over typed text opening Rewind after the text was\ncleared\n- Fixed Esc over typed text cancelling a pending `/loop`\n- Fixed \"Esc again to clear\" staying on screen after a second Esc would\nno longer clear the prompt\n- Fixed typing landing in the wrong place in a question's note after\ngoing back to it or editing it in an external editor\n- Fixed the \"paste again to expand\" hint hiding the mode and \"esc to\ninterrupt\" after a paste was sent or deleted\n- Fixed \"paste again to expand\" hiding the middle of a paste longer than\n10,000 characters in fullscreen mode, and a prompt collapsing while you\ntype past that length\n- Fixed the arrow keys and `q` not working in a pager that `claude\n--help` is piped to, as in `claude --help | less`\n- Fixed Claude Desktop's Code tab blaming the internet connection when a\ncertificate's signature couldn't be verified\n- Fixed Web Search showing nothing while its request was being retried\n- Fixed desktop notifications not being sent inside tmux (with\n`allow-passthrough` on), or to iTerm2 over SSH, on the default setting\n- Fixed `/copy` and `/export` saying \"copied to clipboard\" over SSH when\nthe terminal may not have copied anything\n- Fixed `/usage-credits` saying \"Request sent to your admin\" when the\nrequest was refused; people who have billing access themselves are now\npointed to the usage settings page\n- Fixed the transcript share question for Pro and Max users staying open\nafter the next message, `/clear` or `/resume`\n- Fixed an upgrade hint appearing under an old usage limit message after\nthe limit had reset\n- Fixed the effort level notice reappearing after every permission\nprompt or dialog, and the usage limit warning and other notices not\nappearing while the context warning showed\n- Fixed `/tui default` saying it had switched back to the classic\nrenderer when a setting kept fullscreen on; after a `/tui` that can't\nswitch, Claude Code now says what keeps the renderer\n- Fixed a new account's first session using a different renderer from\nlater ones\n- Fixed Reduce motion and Show tips in `/config` applying only to the\ncurrent folder\n- Fixed typing and spinners redrawing the whole pane in tmux 3.7\n- Fixed Option+T typing † instead of toggling thinking over SSH from\niTerm2 when Option isn't set as Meta\n- Fixed `/terminal-setup` not naming the tmux settings that Shift+Enter\nneeds, and promising Shift+Enter in Windows Terminal before 1.25, where\nit sends the prompt\n- Fixed Program Status Protocol (OSC 7501) terminals showing a finished\nturn after idle compaction, or no status for background sessions opened\nwith `claude agents`, `claude attach` or `--resume`\n- Fixed terminals that support the Program Status Protocol (OSC 7501)\nnot seeing Claude Code as waiting on you while the folder trust prompt\nis open\n([#&#8203;105801](https://redirect.github.com/anthropics/claude-code/issues/105801))\n- Fixed the terminal progress bar showing Claude as working while it\nwaited for your answer or was suspended with Ctrl+Z, and disappearing in\nGhostty after 15 seconds while Claude was still working\n- Fixed fullscreen giving no sign that a permission prompt or question\nwas waiting while you were scrolled up\n- Fixed the fullscreen tool group headline naming a finished or queued\ncall instead of the running one\n- Fixed finished tool groups in fullscreen counting a search or listing\nalso as a shell command, and the tool timer there counting time at a\npermission prompt or queued behind another command\n- Fixed a multi-line shell command filling the screen in fullscreen\nwhile it runs\n- Fixed `!` shell commands showing no output for their first three\nseconds\n- Fixed a running command showing no output or timer when its collapsed\nrow was clicked open in fullscreen mode\n- Fixed the jump-to-bottom pill disappearing in fullscreen while more of\nthe reply was still below\n- Fixed the prompt disappearing in short fullscreen windows while a\nsurvey or notice showed above it\n- Fixed the custom status line disappearing and the screen jumping on\nCtrl+C, in `!` shell mode and while pasting an image\n- Fixed a custom status line keeping its old width, folder and session\nname after a terminal resize, `/cd` or `/rename` ([#&#8203;107291](https\n\n> [!IMPORTANT]\n> ✂ PR body was truncated to here.\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-21T20:41:44Z",
          "tree_id": "9db8798b0396b9f702a382efb664280e71badc65",
          "url": "https://github.com/laurigates/dotfiles/commit/6782a74a215e409e950e71a48003c2e602c32e7f"
        },
        "date": 1795293749025,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.105864042,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013255228,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011494238,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009128586000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7c4324bc94fe11b30a7f4808a61825553f0251a7",
          "message": "chore(deps): update anthropics/claude-code-action action to v1.0.282 (#641)\n\nThis PR contains the following updates:\n\n| Package | Type | Update | Change | Pending |\n[Age](https://docs.renovatebot.com/merge-confidence/) |\n[Confidence](https://docs.renovatebot.com/merge-confidence/) |\n|---|---|---|---|---|---|---|\n|\n[anthropics/claude-code-action](https://redirect.github.com/anthropics/claude-code-action)\n| action | patch | `v1.0.281` → `v1.0.283` | `v1.0.286` (+2) |\n![age](https://developer.mend.io/api/mc/badges/age/github-tags/anthropics%2fclaude-code-action/v1.0.283?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/github-tags/anthropics%2fclaude-code-action/v1.0.281/v1.0.283?slim=true)\n|\n| [bun](https://bun.com)\n([source](https://redirect.github.com/oven-sh/bun)) | uses-with | patch\n| `1.4.4` → `1.4.5` | |\n![age](https://developer.mend.io/api/mc/badges/age/npm/bun/1.4.5?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/npm/bun/1.4.4/1.4.5?slim=true)\n|\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code-action</summary>\n\n###\n[`v1.0.283`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.283)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.282...v1.0.283)\n\n<!-- Release notes generated using configuration in .github/release.yml\nat v1.0.283 -->\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.282...v1.0.283>\n\n###\n[`v1.0.282`](https://redirect.github.com/anthropics/claude-code-action/releases/tag/v1.0.282)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code-action/compare/v1.0.281...v1.0.282)\n\n<!-- Release notes generated using configuration in .github/release.yml\nat v1.0.282 -->\n\n#### What's Changed\n\n##### Other changes\n\n- Send Bun commands in claude.yml to the safety review by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2096](https://redirect.github.com/anthropics/claude-code-action/pull/2096)\n- Remove the unused prepare entrypoint by\n[@&#8203;mhegazy](https://redirect.github.com/mhegazy) in\n[#&#8203;2097](https://redirect.github.com/anthropics/claude-code-action/pull/2097)\n- Keep prompt runs to the actor's own comments and the step's output\nfiles in place by [@&#8203;mhegazy](https://redirect.github.com/mhegazy)\nin\n[#&#8203;2098](https://redirect.github.com/anthropics/claude-code-action/pull/2098)\n\n**Full Changelog**:\n<https://github.com/anthropics/claude-code-action/compare/v1.0.281...v1.0.282>\n\n</details>\n\n<details>\n<summary>oven-sh/bun (bun)</summary>\n\n###\n[`v1.4.5`](https://redirect.github.com/oven-sh/bun/releases/tag/bun-v1.4.5):\nBun v1.4.5\n\n[Compare\nSource](https://redirect.github.com/oven-sh/bun/compare/bun-v1.4.4...bun-v1.4.5)\n\nTo install Bun v1.4.5\n\n```bash\ncurl -fsSL https://bun.com/install | bash\n\n# or you can use npm\n# npm install -g bun\n```\n\nWindows:\n\n```bash\npowershell -c \"irm bun.com/install.ps1|iex\"\n```\n\nTo upgrade to Bun v1.4.5:\n\n```bash\nbun upgrade\n```\n\n##### [Read Bun v1.4.5's release notes on Bun's\nblog](https://bun.com/blog/bun-v1.4.5)\n\n##### Thanks to 3 contributors!\n\n- [@&#8203;dylan-conway](https://redirect.github.com/dylan-conway)\n- [@&#8203;Jarred-Sumner](https://redirect.github.com/Jarred-Sumner)\n- [@&#8203;robobun](https://redirect.github.com/robobun)\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend Renovate\nCLI](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0NC4yNTcuOSIsInVwZGF0ZWRJblZlciI6IjQ0LjI1Ny45IiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-22T09:58:28Z",
          "tree_id": "5774bc8954d6d8f7f8868880d4ba6413bbe0fd75",
          "url": "https://github.com/laurigates/dotfiles/commit/7c4324bc94fe11b30a7f4808a61825553f0251a7"
        },
        "date": 1795341548943,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09304148733333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012823584,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010630212000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.008895173000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d7ae157e4f365d8ffe388dd4a9681d671ba4f7d5",
          "message": "chore(deps): update @anthropic-ai/claude-code to v2.1.328 (#642)\n\nThis PR contains the following updates:\n\n| Package | Change |\n[Age](https://docs.renovatebot.com/merge-confidence/) |\n[Confidence](https://docs.renovatebot.com/merge-confidence/) |\n|---|---|---|---|\n|\n[@anthropic-ai/claude-code](https://redirect.github.com/anthropics/claude-code)\n| `2.1.327` → `2.1.329` |\n![age](https://developer.mend.io/api/mc/badges/age/npm/@anthropic-ai%2fclaude-code/2.1.329?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/npm/@anthropic-ai%2fclaude-code/2.1.327/2.1.329?slim=true)\n|\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code\n(@&#8203;anthropic-ai/claude-code)</summary>\n\n###\n[`v2.1.329`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21329)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.328...v2.1.329)\n\n- Added a trust dialog warning that says where a folder's hooks are\ndeclared\n- Added a warning in the conversation, in Claude Desktop and other\nnon-interactive hosts, when hooks in managed settings fail to load\n- Added this session's scheduled tasks, `/loop` wakeups, the goal and\nthis conversation's forks to `/tasks`; x stops one after asking\n- Added a \"Server message\" row to a server's page in `/mcp` that shows\nthe JSON-RPC error message of a remote HTTP MCP server that refuses the\nconnection\n- Added a \"Marketplace auto-update\" row to `/status` that names managed\nmarketplaces that get no automatic updates, and why\n- Added support for turning on Code Mode while OpenTelemetry events and\nmetrics are enabled; each tool call the code makes sends its events;\ntracing still keeps it off\n- Fixed `~/.claude.json` sometimes being reset to defaults when a\nnetwork stall or file lock made it unreadable and cleared during a save\n- Fixed repeated sign-outs on macOS when Claude Code could read the\nKeychain but not save to it. That session now stops at expiry and says\nwhy, and other sessions stay signed in\n- Fixed `/terminal-setup` corrupting VS Code settings or keybindings\nfiles around block comments, and reporting success while losing the\nShift+Enter binding where keybindings.json has an unclosed string\n- Fixed files accepted through the IDE diff being saved without their\nlast newline, and losing their byte order mark (BOM) when an edit was\naccepted by saving the diff in VS Code\n- Fixed picking a cloud session in `/teleport` replacing your open\nconversation: the pick now starts a new session, as `/clear` does, and\n`/resume` brings the old one back\n- Fixed `/usage-credits` asking Pro and Max users to log in again after\nopening the browser, and the link disappearing after 8 seconds if the\nbrowser doesn't open and a task stops for usage credits\n- Fixed `/usage` saying usage credits are off when they had run out or\nreached the monthly limit, and `/model` not telling Pro and Max users\nwhen that limit blocks a model that runs on usage credits\n- Fixed the spend limit menu showing your spend as your monthly limit\nand wrapping its rows under the pointer in narrow windows\n- Fixed a status line script that prints without end freezing the prompt\nand using gigabytes of memory\n- Fixed an empty, frozen screen after approving managed settings while\nthe --resume picker, the trust dialog or another set-up screen was\nwaiting\n- Fixed choosing Default in `/model` replacing your saved model with\nyour organization's default when the Default row already showed your\nsaved model\n- Fixed an MCP server being signed in again after you cleared its\nauthentication while a token refresh was running\n- Fixed background MCP tasks that stalled after a slow reconnect: Claude\nCode now reconnects most HTTP MCP servers by itself when one is left on\nan older protocol version\n- Fixed PDFs, images and `.docx`, `.xlsx` or `.pptx` files that MCP\nservers or websites send as `application/octet-stream` being saved as\n.bin, which kept Claude from reading the PDFs and images\n- Fixed `/code-review <pr number>` sometimes reviewing the checked-out\nbranch instead of the pull request without saying so: it now reads the\npull request with `gh pr diff`, or says when it can't\n- Fixed `/code-review` stopping at a permission prompt, on most models,\nto look for a `~/.claude/CLAUDE.md` that doesn't exist\n- Self-hosted runner: Fixed `--push-outcome-on-release` sometimes\ndeleting a session's branch on the git host\n- Fixed Code Mode hiding a script's finished edits and the stopped\ncommand after Esc, and losing them on exit\n- Fixed a runaway loop in Code Mode filling the machine's memory; it is\nnow stopped at a limit\n- Fixed a background agent running on when it was stopped while it was\nbeing resumed\n- Fixed background shell commands using memory for the earlier\nconversation until they exit\n- Fixed Remote Control using memory for the earlier conversation after a\ncompaction or `/clear` in sessions run by Claude Desktop, IDEs or the\nSDK\n- Fixed Stop not ending a request in Claude Desktop sessions on Bedrock\nwhile it waits on a hung AWS credential_process or sign-in call\n- Fixed Claude sometimes failing to send you a file on its first try on\nOpus 4.8 and Opus 5\n- Fixed Claude not being told that a connected MCP server's tools could\nnot be loaded, and taking it for a server with no tools, in sessions\nwith tool search\n- Fixed `claude mcp login` and `/mcp` saying a service doesn't accept\nsign-ins from Claude Code when the service's client registration had\nbeen retired (HTTP 410 Gone)\n- Fixed another case of claude.ai-synced plugin hooks failing with\n\"Plugin directory does not exist\" while a session was still running on\nmacOS\n- Fixed auto mode asking for manual approval to `rm` a symlink that\npoints outside the working directory or at itself\n- Fixed `/sandbox` on Linux listing `allowUnixSockets` entries as\nallowed: they don't open those sockets there, and `/sandbox` now says so\n- Fixed pressing Esc twice to clear a mistyped code ending the sign-in\nin `/install-github-app`\n- Remote Control: Fixed sessions going back to their first effort level\nafter a restart while the app still showed the level you picked (not yet\nfor sessions that start in Ultracode)\n- Fixed a removed plugin's MCP server staying connected in headless\nsessions after `reload_plugins` or when the account's plugin list drops\nit\n- Fixed the Claude Docs connector's tools going missing when a plugin or\nMCP server at the same address failed to connect, and its error wrongly\nsuggesting `/login`\n- Fixed a new skills, commands or agents folder being missed when\n`--add-dir` names the working directory or Claude Code starts in the\nhome folder\n- Fixed sessions started from a pre-warmed process ignoring the\n`autoCompactWindow` setting in the project's `.claude/settings.json`\n- Fixed `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` staying in effect in a running\nsession after it is removed from settings.json\n- Fixed the Agent tool's `effort` parameter being ignored for named\nteammates in agent teams\n- Fixed `/auto-mode-setup` ignoring recent auto mode denials when it\nscans a project for rules to suggest; it may now offer allow rules from\nthem, and you review each before it's saved\n- Fixed a false \"Couldn't save this change\" warning after adding a\npermission rule or directory in a subfolder or worktree whose own\n`.claude/settings.local.json` is unreadable or malformed\n- Fixed cloud sessions telling Claude to run a network proxy check after\na failed request, which auto mode then blocked\n- Fixed headless rewind and fork going ahead while a message sent right\nafter a model change still waited on it\n- Fixed Claude not being told when a background task was stopped while a\ncloud session was restarting\n- Fixed `/team-onboarding` reporting a guide as shared on Team and\nEnterprise plans when the server refused the upload\n- Fixed panels and questions being cut off at the prompt in fullscreen,\n`/help`, history search and the background tasks list losing rows or\ntitles in short windows, and tables wrapping in dialogs\n- Fixed resumed sessions showing \"Rejected\" or \"Declined\" for edits,\nquestions and plans that were cut off when the session ended\n- Fixed `/passes` showing the wrong number of passes after a server\nerror, and offering usage credits for sharing when no guest passes are\nleft\n- Fixed `claude --help` output being cut short when piped to another\nprogram\n- Fixed `/terminal-setup` turning on \"Use Option as Meta key\" in\nTerminal.app on macOS 27, and tips there suggesting Option+Enter instead\nof Shift+Enter\n- Self-hosted runner: Fixed setup failing on Git LFS repositories cloned\nthrough Anthropic-managed git; sessions now start on pointer files, and\n`git lfs pull` fetches the content\n- Fixed sessions on self-hosted environments not starting from a git\nremote with an SSH host alias, GitHub SSH certificates or a GHE.com SSH\nuser; an unresolved alias's error gives two git commands\n- Fixed remote MCP servers in self-hosted runner sessions staying\nwithout tools, or (over https) disconnected, after a timeout or network\nerror\n- Fixed self-hosted runner sessions being shown as having stopped\nresponding while Claude Code was still starting\n- Fixed Code Mode keeping in memory every large text file that code\nread, and memory growing each time a background subagent was woken\n- Fixed Code Mode stopping a script at its ten-minute limit while an MCP\nform, an MCP link prompt or a prompt that always asks was waiting for an\nanswer\n- Fixed Code Mode scripts receiving a \"moved to the background\" message\nas data from most MCP calls over two minutes: the script now waits up to\nten minutes, then gets an error\n- Fixed mods that list only some tools silently turning Code Mode off;\nsuch a mod no longer keeps it off, so use managed settings for that\n- Fixed Code Mode ignoring an MCP tool's request to end the turn when\nthe tool was called from a script that Claude waits for\n- Fixed a Code Mode script's `let x;` keeping the value that an earlier\nscript gave `x`\n- Fixed a Code Mode script's call with no argument failing with a\nmissing-parameter error on tools that need none\n- Fixed Code Mode scripts losing access to tools through `tools` in\nsessions with more than 4,096 tools\n- Fixed the `/code-review` findings card often showing \"high\" for a\nreview that ran at medium, on most models\n- Fixed key hints in permission prompts, questions, `/model` and\n`/rewind` ignoring `keybindings.json`\n- Fixed auto-scroll, the PR status badge, the auto-compact warning and\nthe ultracode tag not following the `/config` switches that control them\nin a running session\n- Fixed a custom cancel key not working in `/add-dir`, `/tui` feedback\nand the save-workflow form\n- Fixed arrow keys in the save-workflow form moving the selection in the\nworkflow view behind it\n- Fixed `/config` saying nothing, or \"dismissed\", after changing many\nsettings\n- Fixed Read and @&#8203;-mentions showing one line too many for files\nthat end in a newline\n- Fixed `/status` not naming the model that opusplan and haiku use in\nplan mode\n- Fixed `claude doctor` advising a Keychain unlock inside a macOS\nsandbox, where unlocking can't help\n- Fixed the \"Jump to bottom\" pill staying hidden after copying text and\nscrolling away, the row under it going blank when its label changed, and\nquick PageUp presses scrolling too far in fullscreen\n- Fixed a screen update sometimes being skipped when memory is low\n- Fixed long code blocks losing a blank line and repeating another in\nscrollback\n- Fixed prompt suggestions sometimes showing placeholder text such as\n`_(no suggestion)_`\n- Fixed the line about earlier messages on resume blaming a damaged file\nwhen the file was intact\n- Fixed characters disappearing from the prompt when its text held a\ncolor code that sets several styles and a keyword or command was\nhighlighted\n- Fixed `/rename` and `UserPromptSubmit` hook titles in `claude\nremote-control` sessions not showing on claude.ai and mobile\n- Fixed the Remote Control diff listing a file twice when the branch\nrenamed it and it was then edited\n- Improved the automatic clean-up of old sessions on computers with\nmanaged settings\n- Improved `/tui` and other in-place restarts to wait briefly for a\nlogin refresh, so they are less likely to sign you out\n- Improved memory use in long sessions that edit many files, and in long\nClaude Desktop sessions on macOS and Linux with many large MCP tool\nresults\n- Windows: Improved start-up and the first search on PCs where Claude\nCode's search program starts slowly\n- Improved auto mode's handling of a short reply such as \"yes\" to\nClaude's question when telemetry is off, behind a gateway to the\nAnthropic API, or on Microsoft Foundry\n- Improved memory use of idle Claude Desktop and SDK sessions after a\nlong turn, and after `--resume` or `--continue` of a session that holds\nscreenshots or large tool results\n- Improved how fast a Claude Desktop Code session with Remote Control on\nis ready for the next message after an answer\n- Improved cloud sessions to retry plugins that failed to download at\nstartup\n- Improved Code Mode: the terminal freezes for far less time after a\nscript makes thousands of tool calls\n- Improved Code Mode: after starting a subagent, Claude now gets the\nsame guidance on waiting as outside Code Mode\n- Updated computer use on macOS to newer safety rules, so some actions\nare refused and some apps have less access\n- Changed saved scheduled tasks: in new signed-in sessions, most saved\nby earlier versions need scheduling again, though `--resume` of their\nown session still runs them\n- Changed `/code-review` with no target on most models to review the\nwhole branch against the default branch, and fixed it losing the diff on\nmulti-commit branches\n- Changed auto mode to run `git status` less often so most requests wait\nless in large repositories; a git command that discards changes may be\nblocked until the working tree is checked\n- Changed `/code-review <pr number> --fix`, and `/code-review` given a\npull request URL, to stop without reviewing when `gh pr diff` is refused\nor fails\n- Changed 'Exit and stop tasks' to end this session's scheduled tasks so\nthey don't run again on resume, unless you exit while Claude is\nresponding\n- Changed some teammate panes to start through /bin/sh, so they may not\nread shell start-up files\n- Changed computer use on macOS to give up on an app launch that has not\nfinished after 30 seconds\n- Gateway: Changed the start-up warning shown while\n`access_control.allow_cidrs` is empty to a notice at every start, boxed\nin text logs: never expose the gateway to the public internet\n- Self-hosted runner: Changed a second host name's clone of the same\nowner/name to go under `_repos/clones/<host>/` in the base folder; no\nclone moves\n- Self-hosted runner: Changed repositories with unusual characters in\ntheir address path to clone anew in a new folder; rules and volumes\nnaming the old one stop applying, and the old clone stays put\n- Self-hosted runner: Changed `--repository-folder` to take most folders\nin the base folder at `--capacity 1` (above 1, one there stops\nstart-up); another repository's session overlapping one is refused\n- Changed Code Mode so a PreToolUse hook that errors no longer refuses a\nscript's tool call, as outside Code Mode; set `\"onFailure\": \"block\"` on\na command, HTTP or MCP tool hook that must refuse\n- Changed Code Mode to refuse a script's read of a line range over 256\nMiB, which could use gigabytes of memory, and fixed reads of very long\nlines timing out\n- Changed Code Mode to also start when telemetry, nonessential traffic\nor feature flags are turned off; an administrator can keep it off in\nmanaged settings\n- Changed Code Mode to run a script that declares its own `log`,\n`preview` or `sleep`, which it used to refuse\n- Changed macOS login renewal to test the Keychain with a `Claude\nCode-write-check` item\n- Changed the `/tasks` header and the footer's background count to one\nnumber covering shells, monitors, MCP calls, agents, workflows and\nscheduled tasks\n- Changed Stop and SubagentStop hooks to list a Monitor's script as\n`monitor`, not `shell`, in `background_tasks`\n- Removed 2.1.326's automatic retry at the limit named in a `max_tokens`\nerror; behind a gateway whose model takes fewer output tokens, set\n`CLAUDE_CODE_MAX_OUTPUT_TOKENS` to that limit\n- \\[VSCode] Added a line above the message box after you decline the\ntrust prompt, with Review trust to bring the prompt back without\nreloading the window\n- \\[VSCode] Fixed being signed out of Claude Code in every window and\nterminal when the sign-in server took 10 to 30 seconds to answer the\nextension's token refresh\n- \\[VSCode] Fixed keys pressed while an input method (IME) is composing\nmoving focus on or declining a permission prompt, running menu rows and\nclosing dialogs\n([#&#8203;106358](https://redirect.github.com/anthropics/claude-code/issues/106358))\n- \\[VSCode] Fixed the permission prompt for Bash, Edit, Write and other\nbuilt-in tools not showing why a safety check asks\n- \\[VSCode] Fixed a half-written plan comment being lost or moved to\nanother passage, and an input method's Enter sending the comment, ending\na session rename or picking an @&#8203;-mentioned file\n- \\[VSCode] Fixed the limit banner not saying when usage credits are in\nuse, and the session survey covering that banner and the usage credits\ncard\n- \\[VSCode] Fixed screen readers not announcing a permission request\nthat arrived while the Account & Usage dialog was open until that dialog\nwas closed\n- \\[VSCode] Fixed a proposed-edit diff tab staying open, with an Accept\nbutton that did nothing, after its terminal Claude Code session\ndisconnected\n- \\[VSCode] Fixed short tool inputs and outputs cut off at the panel's\nedge with no way to read the rest (they now open in an editor tab), and\ndragging to select text also opening one\n- \\[VSCode] Fixed the Up key putting an earlier message over text that\nan input method (IME) is composing in the message box\n([#&#8203;101294](https://redirect.github.com/anthropics/claude-code/issues/101294))\n- \\[VSCode] Fixed dropping an Explorer folder onto the chat inserting\nnothing on VS Code 1.103 to 1.139 or in a floating chat window, and the\ndrop highlight vanishing with a false \"Hold Shift\" hint\n- \\[VSCode] Fixed a permission prompt moving keyboard focus away from\nthe details you were scrolling as its buttons switched on\n- \\[VSCode] Fixed file links in a Claude tab opening in another editor\ngroup when `claudeCode.lockEditorGroups` is off\n([#&#8203;108884](https://redirect.github.com/anthropics/claude-code/issues/108884))\n- \\[VSCode] Fixed ranges written with a single tilde (`3~5 … 7~10`)\nlosing their tildes and showing struck-through text between them; only\n`~~text~~` is struck through now\n- \\[VSCode] Fixed dictation errors wrapping into a narrow column, the\nspinner turning while a question card waits, and a NUL symbol after each\nletter in the output of a failed UTF-16 command\n- \\[VSCode] Changed Down to stop at the last item of a permission prompt\ninstead of wrapping to Yes\n- \\[VSCode] Changed command output to show hidden characters and control\nsequences other than plain colors as symbols, so Persian, Khmer, Lao,\nSinhala and Malayalam text can look broken or out of order\n\n###\n[`v2.1.328`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21328)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.327...v2.1.328)\n\n- Added auto mode for Claude Opus 4.6 and Sonnet 4.6 on Amazon Bedrock,\nGoogle Cloud's Agent Platform, Microsoft Foundry and Claude apps\ngateway; interactive sessions with no permission mode start in it\n- Added `\"onFailure\": \"block\"` for `mcp_tool` hooks, as for command and\nHTTP hooks: a hook whose call fails blocks the action\n- Added a warning when a message from a session that skips permission\nprompts may be held and dropped by a cloud session\n- Added a notice in `/status` and `claude doctor` when an OpenTelemetry\nexporter has no endpoint and its data would likely be lost\n- Added `CLAUDE_CODE_DISABLE_DEFERRED_TOOL_RESUME`, which lets a host\nstop `claude -p --resume` and `--continue` from running a tool call that\na hook deferred\n- Added support for apps that embed Claude Code to switch on the policy\nplugin's `allowManagedModsOnly` option; an admin's managed settings\nstill win\n- Added a startup warning to the Claude apps gateway when a policy's\n`maxEffortLevel` is not a valid effort level\n- Self-hosted runner: Added `--repository-folder` to name the folder\nthat sessions use for a repository at `--capacity 1`, in place of its\npath under the base folder, which can't be a symbolic link\n- Self-hosted runner: Added a start-up warning when the host's\nsettings.json sets a default permission mode that sessions ignore\n- Self-hosted runner: Added `--hook-label` to `claude self-hosted-runner\norchestrator`, to hand chosen session labels to the `spawn-runner` hook\n- Self-hosted runner: Added `--metadata key=value` to `claude\n--environment`, to label a session for the `spawn-runner` hook\n- Self-hosted runner: Added\n`claude_code_self_hosted_orchestrator_session_queue_wait_by_reason_seconds`\nto the orchestrator's `/metrics`, so a re-opened session's wait can be\ntold from a new one's\n- Self-hosted runner: Added an orchestrator metric,\n`claude_code_self_hosted_orchestrator_sessions_given_up_total`, that\ncounts by cause how often Anthropic gave up starting a runner for a\nsession\n- Fixed Bash commands in zsh stopping with a \"not found\" error at a word\nthat starts with `=`, such as `echo ====` or `[ a == b ]`; `=cmd` no\nlonger expands to a command's path\n- Fixed automatic compaction reusing the session's earlier system prompt\ninstead of rebuilding it the way `/compact` does\n- Fixed markdown rendering freezing on some very long or malformed input\n- Fixed rare screen freezes\n- Fixed Esc often being lost at a permission prompt or question when you\ntyped straight after it; in terminals that send Alt as Esc and a key, an\nunused Alt or Option key now declines there\n- Fixed a paste or a terminal's reply being typed into the prompt when a\nslow connection cut it in two\n- Fixed saving a scheduled task erasing the project's other saved tasks\nwhen the scheduled tasks file can't be read, on third-party providers or\nwith telemetry or feature flags turned off\n- Fixed a scheduled task with a typo in the project's scheduled tasks\nfile being deleted the next time that file was saved\n- Fixed a case where a resumed cloud session could lose its compaction\nsummary or recent messages when a message was saved late\n- Fixed the token counts on the spinner and for subagents counting a\nretried reply twice, missing replies that were not streamed, and\nstanding still while Claude thinks\n- Fixed the error shown when usage credits run out mid-response, which\nnamed a rate limit\n- Fixed auto mode failing every turn outside Claude Desktop with\n`CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS` set behind a gateway rejecting\nbetas, on Bedrock, Agent Platform, Foundry or Claude apps gateway\n- Fixed `CLAUDE_STREAM_IDLE_TIMEOUT_MS` not lengthening the 5-minute\nconnection limit on gateways, custom base URLs and cloud providers\n- Fixed some Claude Desktop sessions on third-party providers, other\nthan scheduled tasks, ending for good with \"Prompt is too long\" after\nlarge tool results; the largest are now left out\n- Fixed MCP tools whose input schema starts with `anyOf`, `oneOf` or\n`allOf` going missing on third-party providers or with telemetry or\nfeature flags turned off\n- Fixed an MCP tool with an invalid input schema failing requests on\nthird-party providers or with telemetry or feature flags turned off; the\ntool is now left out and Claude is told why\n- Fixed effort being turned off for a subagent's model for the session\nif Bedrock, Google Cloud's Agent Platform or Foundry refused its\nprogress summary's effort setting (regression in 2.1.327)\n- Fixed Code Mode stopping a script when a permission prompt outside\nauto or bypass mode, a plan approval or a question stayed open for ten\nminutes\n- Fixed Code Mode scripts in auto and bypass-permissions modes failing\nto call an MCP server that had connected while the previous script was\nrunning\n- Fixed Code Mode scripts not running in the background in auto or\nbypass permissions mode in a session chosen in the `claude --resume`\npicker\n- Fixed Code Mode losing a loaded skill, hook context or a note typed\nwith a permission approval when resuming a session in which one reply\nran several scripts\n- Fixed Claude not being told that a Code Mode script was cut off when\nthe session was resumed from the picker or in a mode that asks for\npermission\n- Fixed Code Mode silently using `undefined` for top-level variables\nthat an earlier failed script never set\n- Fixed Code Mode scripts not being told when a failing command's long\noutput was cut\n- Fixed Code Mode refusing valid scripts that start with a `{` block\n- Fixed Code Mode refusing scripts that use both a top-level `await` and\na top-level `return`\n- Fixed an @&#8203;-mentioned small file not being attached in Code Mode\nafter a script had read or written it\n- Fixed Code Mode offering `write()` and `edit()` to read-only subagents\nthat can't call them\n- Fixed Claude starting a turn by itself in Code Mode when Esc was\nfollowed by a command such as `/model`\n- Fixed Claude in Code Mode not being told to run workflows only when\nyou ask, or the workflow size you set in `/config`\n- Fixed Remote Control repeating the same disconnect message, and\ntelling you to retry a session that can't reconnect\n- Fixed a waiting permission prompt being lost, and its answer ignored,\nwhen a remote session restarted while the service was slow\n- Fixed cloud sessions resuming a cleared conversation after a rewind\nfollowed by `/clear`\n- Fixed a remote session losing a turn's tool calls and results when its\nrunner or worker was lost after a dropped model stream had been retried\n- Fixed cloud and Remote Control sessions that just started, or have an\n@&#8203; in their title, being unreachable in cross-session messaging\nfrom a session with Remote Control on\n- Fixed Claude being told that cloud sessions can never reply; it now\nlearns when a reply can come and how else to get the result\n- Fixed `/diff`, the Changes pane of Remote Control sessions and the\ndiff beside an edit leaving out committed work after a command moved\ninto another repository\n- Fixed Remote Control not showing a running workflow's agents when a\nsession run by an IDE extension or other SDK app is opened over an hour\nafter the workflow last made progress\n- Remote Control: Fixed an idle Desktop or VS Code session showing as\nrunning after Remote Control is turned on\n- Fixed the model saying background agents were still running after an\nSDK interrupt had stopped them\n- Fixed Send now in the desktop app and SDK hosts telling Claude that a\nstopped web search found no results\n- Fixed Cmd+letter being typed into the prompt in terminals that report\nCmd\n- Fixed Ctrl+click opening a link twice in GNOME Terminal, side mouse\nbuttons acting as clicks, and the first wheel notch in the other\ndirection being ignored after a pause, in fullscreen mode\n- Fixed Shift+Enter in Konsole outside tmux and ssh, and Alt shortcuts\non non-Latin keyboard layouts in terminals that speak the kitty keyboard\nprotocol\n- Linux: Fixed pasting in other apps freezing while Claude Code is\nsuspended with Ctrl+Z, when `xclip` or `wl-copy` is installed\n- Linux: Fixed Ctrl+V missing the clipboard image, pasting an old one or\nhanging\n- Fixed text copied in fullscreen mode including the quote bar, losing\nspaces at line wraps when a drag scrolled upward, or missing words under\nthe \"Jump to bottom\" pill\n- Fixed an image path pasted into a `!` command becoming an attachment\n- Fixed Ctrl+C showing no exit warning while the `?` shortcuts list is\nopen\n- Fixed Ctrl+R search in fullscreen mode and the `/theme` color editor\npicking the wrong row when keys arrive together, and keys being dropped\nthere and in the search of `/config` and `/plugin`\n- Fixed wrong or missing colors inside GNU screen\n- Fixed many background notifications cutting into the top border of\nopen dialogs in fullscreen mode\n- Fixed a message to a background agent showing a long file path in\nplace of a pasted image\n- Fixed `/goal` removing a skill's Stop hook, or ending early on another\nhook's result, when both had the same wording\n- Fixed `/bug` saying cancelled after the report was sent\n- Fixed Esc not dismissing the transcript share question for Pro and Max\nusers\n- Fixed `/hooks` losing your place when going back\n- Fixed `/export` writing a file named `.txt` when the name was left\nempty\n- Fixed `/terminal-setup` in Zed replacing a symlinked `keymap.json`\nwith a plain file\n- Fixed `/install-github-app` adding a code review workflow when asked\nto update the existing workflow file\n- Fixed `/plugin` reopening a skill, or closing the open page, when a\nslow save or removal finished after you went back\n- Fixed `/plugin` asking to uninstall the wrong plugin, or ignoring Esc,\nafter leaving a plugin while a change was still running\n- Fixed typing and arrow keys not working on the `/plugin` Installed tab\nafter a search with no results or a click on the tab row\n- Fixed holding Enter in `/plugin` turning off several installed plugins\n- Fixed the `/usage` plugin total stopping at 2,000 tokens on 1M context\nmodels, and low token estimates in `/usage` and `/plugin` when no model\nis picked\n- Fixed Esc on the Bedrock access keys step closing `/login` instead of\ngoing back\n- Fixed `/exit` and Ctrl+D describing running work differently, and\n`/exit` warning about a workflow that had stopped\n- Fixed Claude calling an artifact private after reading one in a shared\nfolder or publishing to another organization's, and saying only named\npeople can open one when its folder's people can too\n- Fixed a plugin's toast sometimes showing another plugin's text\n- Fixed a mod saved just after a turn began sometimes reloading mid-turn\ninstead of at the turn's end\n- Fixed one malformed `OTEL_RESOURCE_ATTRIBUTES` entry dropping the\nvariable's other labels from metric points, events, and spans. Now only\nthat entry is left off\n- Fixed agent hooks running past their timeout while compacting after a\nrequest was refused as too large\n- Fixed a crash at startup when `FORCE_COLOR` is set to a negative\nnumber\n- Fixed a crash in secret masking when the machine is almost out of\nmemory\n- Fixed the Bash sandbox on Linux renaming `.git/HEAD` after each\ncommand when the branch name is not valid UTF-8\n- Self-hosted runner: Fixed all running sessions being stopped when a\nproxy or web filter answered a poll with HTTP 200 and a body such as\n`{}`; the runner now retries such a poll\n- Self-hosted runner: Fixed deletion of a kept clone's objects or refs,\nand of commits that existed only there, after a temporary disk error;\nthat start now fails instead\n- Fixed self-hosted runners stopping when their token ran out on a host\nwhose clock is slow or was set back\n- Self-hosted runner: Fixed sessions with Anthropic-managed git losing\ngit access to GitHub after a script or hook in the session ran `claude`\nagain\n- Fixed self-hosted runners with Anthropic-managed git being unable to\nfetch or push where the machine's git config sets `http.proactiveAuth`\n- Self-hosted runner: Fixed a runner that exited without telling the\nserver when setup failed after it had registered; it now deregisters\nwith a reason, and an on-demand runner reports the failed start\n- Self-hosted runner: Fixed archiving or requeueing a session not taking\neffect while it waited for another session to prepare the same\nrepository (`--capacity` above 1)\n- Self-hosted runner: Fixed a session with a damaged `.claude.json`\nfailing every later start under `--trust-workspace false`; it now starts\non defaults, with MCP servers turned off there on again\n- Self-hosted runner: Fixed a failed start's message losing the words\nthat say what failed when a checkout hook or git printed a lot\n- Fixed the self-hosted runner skipping its post-session hook when a\ndisk stalled for a few seconds; on a dead disk a session's end can take\n25 seconds longer by default\n- Fixed self-hosted runners: a session that resumes in a new Claude\nconfig directory no longer loses its task list\n- Fixed Claude not being told when a self-hosted session starts without\none of its repositories, and why\n- Self-hosted runner: Fixed `--correlation-id` of `claude --environment`\nnot reaching the `spawn-runner` hook\n- Fixed the self-hosted runner setup wizard's key rotation advice, which\nnow warns that revoking a key stops the sessions running under it\n- Improved `claude -p` and SDK sessions to fetch managed-settings\nplugins that have their own git repository, in the background, for a\nlater session\n- Improved how soon managed-settings plugins from a git marketplace load\non a fresh machine in `claude -p`, SDK and Claude Desktop sessions; a\nshort run may exit up to 30 seconds later\n- Improved the time to resume large sessions\n- Improved memory use when resuming a session with many images\n- Improved memory use and response time in long SDK and desktop sessions\nthat run slow commands or tools\n- Improved Code Mode's speed in auto and bypass-permissions modes by\nremoving a 0.75 second pause after most scripts\n- Improved prompt caching for new Code Mode sessions that have MCP\nservers, and Claude is now told when a server is still connecting and\nwhen the list of servers changes\n- Improved Code Mode's token use with shorter tool descriptions\n- Improved Code Mode to show the command a script is running, and its\noutput, while it runs\n- Improved Code Mode edits: an edit that changes nothing no longer stops\na script, and Claude is told where a failed edit matches or comes\nclosest\n- Improved Code Mode: Claude is now told which tool calls were still\nrunning when a script failed\n- Improved how Claude starts dev servers in Code Mode's auto and bypass\nmodes: Claude is told to run them as background tasks that show in\n`/tasks`\n- Windows: Improved Code Mode by telling Claude that scripts' shell\ncommands run in Git Bash and that PowerShell aliases run instead of\nfunctions with the same name\n- Improved starting several in-process teammates at once: far fewer now\nfail with \"Lock file is already being held\"\n- Improved the computer use approval dialog: it now shows each app's\nlevel of access and plainer warnings\n- Improved cross-session messaging: Claude now explains that Remote\nControl is off when a cloud session or another computer is not listed\n- Improved `claude -p` text output to say on stderr when a message from\nanother session is held or dropped, and how to allow it\n- Improved Claude's answers on who can open an artifact it published:\nClaude is now told to check the artifact again instead of repeating the\nlast publish's answer\n- Improved resumed self-hosted runner sessions: Claude now checks\nwhether its earlier work is still there, and says what is missing\n- Changed plan mode and Bash prompts for Opus 4.6 and Sonnet 4.6 on\nthird-party providers to use and offer auto mode, as on newer models;\n`disableAutoMode` turns both off\n- Changed Code Mode to no longer run UserPromptSubmit hooks, managed\nones included, on scripts' output; to redact that output, use a\nPostToolUse hook with `updatedToolOutput`\n- Changed `/code-review` on most models to report only bugs and\nCLAUDE.md violations; run `/simplify` for reuse, simplification and\nefficiency cleanups\n- Changed `/code-review` to mark each finding Important, Pre-existing or\nNit on most models, and to end each summary with a suggested fix; a\nclean review's list now reads \"Code review found no issues.\"\n- Changed `deniedMcpServers` entries of the form `claude.ai <name>` to\napply to that connector in cloud and self-hosted runner sessions too\n- Changed managed `PostToolUse` hooks to no longer fire for calls\nrefused before they ran: no log entry, rewrite, block or stop there;\n`PostToolBatch` gets most, not marked as refused\n- Changed `/bug` to ask Yes or No before sending, so repeated Enters no\nlonger send a report or open GitHub\n- Changed subagents in `claude -p`, the Agent SDK, desktop and VS Code\nto wait for their own subagents by default when\n`CLAUDE_CODE_FORK_SUBAGENT=0` is set\n- Changed `claude -p` with `CLAUDE_CODE_FORK_SUBAGENT=0` to count a\nbackground subagent and those it waits for against one 10-minute wait;\nraise `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS` for longer chains\n- Changed a shell command rewritten by a PermissionRequest hook to a\nsandbox-excluded command to run outside the sandbox\n- Changed the Claude in Chrome welcome screen and `/chrome` to say that\nClaude Code asks before Claude acts on a site, unless your permission\nmode or a rule in `/permissions` answers\n- Changed Claude Desktop and Agent SDK sessions on third-party providers\nor with telemetry or feature flags off to end the turn when closed with\na question open, instead of continuing without an answer\n- Changed pasted text to be marked for Claude as pasted, on third-party\nproviders or with telemetry or feature flags turned off\n- Changed subagent progress summaries in terminal sessions on the\nAnthropic API to be written by the default small fast model from short\nnotes, also with telemetry off, using far fewer tokens\n- Changed how a sandbox that can't start is reported, unless\n`sandbox.failIfUnavailable` is set: the next sandboxed Bash command is\nrefused and says that the sandbox is off for the session\n- Changed `/list-agents` to show its list to you alone; Claude lists\nsessions itself when needed\n- Self-hosted runner: Changed the built-in `gh api` to be off by default\nwhere settings guard Claude's GitHub tools by name; `--use-anthropic-gh\ntrue` turns it on\n- Self-hosted runner: Changed a `claude` that a wrapper script runs\nbefore the session's own `claude` is up, or after it has ended, to have\nno Anthropic-managed git\n- Self-hosted runner: Changed `CLAUDE_RUNNER_SESSION_UUID` and\n`CLAUDE_CODE_REMOTE_SESSION_UUID` to both be set for the session and its\n`checkout`, `post-session` and `spawn-runner` hooks\n- Changed self-hosted runners at `--capacity 1` to refuse a session\nearlier when the path of a repository it pushes to is a symbolic link\n- \\[VSCode] Added a notice when a message from another session is held,\nwith a link to the settings file that can allow it\n- \\[VSCode] Fixed the permission prompt cutting off its No button, reply\nfield or title when the panel is low or a command, URL or description is\nlong\n- \\[VSCode] Fixed failed or blocked tool calls showing no reason or a\nreason cut short, and Glob and Grep counting an error as results\n\n</details>\n\n---\n\n- [ ] <!-- rebase-check -->If you want to rebase/retry this PR, check\nthis box\n\n---\n\nThis PR has been generated by [Mend Renovate\nCLI](https://redirect.github.com/renovatebot/renovate).\n\n<!--renovate-debug:eyJjcmVhdGVkSW5WZXIiOiI0NC4yNTcuOSIsInVwZGF0ZWRJblZlciI6IjQ0LjI1Ny45IiwidGFyZ2V0QnJhbmNoIjoibWFpbiIsImxhYmVscyI6WyJkZXBlbmRlbmNpZXMiLCJyZW5vdmF0ZSJdfQ==-->\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-22T20:51:45Z",
          "tree_id": "920f75d610b9a5a3e86fea6c7a4f5ccb13e167b7",
          "url": "https://github.com/laurigates/dotfiles/commit/d7ae157e4f365d8ffe388dd4a9681d671ba4f7d5"
        },
        "date": 1795380758034,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11526296600000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013909912000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011371532000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0104870108,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "178ce3124e1008f0520499055f82d5b46b884bb3",
          "message": "feat(claude): route Claude Code web search through local SearXNG via ketch (#653)\n\npi reaches the local SearXNG through `pi-lean-search`. Claude Code had\nnothing pointing it there, so it always used the hosted WebSearch. ketch\nis already installed by mise with `KETCH_BACKEND=searxng` and\n`KETCH_SEARXNG_URL=http://127.0.0.1:<port>`. Claude Code only needs\npermission to run it and an instruction to prefer it.\n\n- `exact_dot_claude/modify_settings.json`: allow `Bash(ketch search *)`.\n- `exact_dot_claude/CLAUDE.md`: under Development Environment, prefer\n`ketch search`. Fall back to WebSearch when results are thin or SearXNG\nis down. WebSearch stays allowed.\n\nVerified: `ketch search \"searxng json api\"` from a Claude Code session\nreturned 5 results with `backend: searxng`.\n`tests/test-claude-config.sh` passed 13/13, and\n`tests/test-claude-context-budget.sh` returned `STATUS=PASS`. Piping\n`{}` through the modify script yields an allow list that contains the\nnew rule.\n\nAfter merge: `chezmoi apply ~/.claude/settings.json\n~/.claude/CLAUDE.md`.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD98dxh7NqhUFr3Wvnkq\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-24T14:01:50+02:00",
          "tree_id": "af28e0f85efaf56facf342b3d9fd5467df0a7f23",
          "url": "https://github.com/laurigates/dotfiles/commit/178ce3124e1008f0520499055f82d5b46b884bb3"
        },
        "date": 1795521758138,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.137244226,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0017284566000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0015708322,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.012627062599999999,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5e0192529fa553b31cda827d72df1d8d9f8e6ece",
          "message": "fix(pi): bump pi-smart-fetch to 0.3.23 for peerDependencies fix (#654)\n\nBump `npm:pi-smart-fetch` pin in\n`private_dot_pi/agent/modify_settings.json.tmpl` from `0.3.17` to\n`0.3.23`.\n\n`pi-smart-fetch@0.3.17` declared host-provided packages\n(`@earendil-works/pi-tui`, `@sinclair/typebox`) under `dependencies`\ninstead of `peerDependencies: \"*\"`, triggering a Pi extension warning\nand installing duplicate copies under `~/.pi/agent/npm/node_modules/`.\nUpstream moved them to `peerDependencies` in `0.3.18+`.\n\nVerified with `bash tests/test-pi-settings-modify.sh` (10/10 pass),\n`shellcheck` on the rendered template, and `pi install\nnpm:pi-smart-fetch@0.3.23`.",
          "timestamp": "2026-11-24T12:39:12Z",
          "tree_id": "1b170423f95b4e2044f576edd2d227f116edba3a",
          "url": "https://github.com/laurigates/dotfiles/commit/5e0192529fa553b31cda827d72df1d8d9f8e6ece"
        },
        "date": 1795523994803,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.083124919,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0009426116,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0008147289999999999,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0065217668,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6ebf37a0acf3f9a0776ca6daa33e1ab84501dfd0",
          "message": "chore(packages): install PAL as palaver-mcp-server from PyPI (#659)\n\nPAL was renamed from `pal-mcp-server` to `palaver-mcp-server`\n(laurigates/palaver-mcp-server#95). The MCP server key stays `pal`, so\ntools stay `mcp__pal__*`. The root `.mcp.json` is updated separately by\nthe gitops reconciler.\n\n## Changed\n- `.chezmoidata/uv_tools.toml`: the global uv tool install moves from\n`git_tools` (`git+https://github.com/laurigates/pal-mcp-server`) to the\nPyPI `tools` list as `palaver-mcp-server`. `git_tools` is for tools not\non PyPI, and 13.0.0 is published there. The console script is\n`palaver-mcp-server` (`[project.scripts]` on palaver main).\n- `.chezmoidata.toml`: `mcp_servers.pal` args `pal-mcp-server@latest` →\n`palaver-mcp-server@latest`. Key `pal` unchanged.\n- `.github/workflows/claude.yml`: comment names the new package.\n\n## Not done here\nA machine that already ran the old install keeps a git-installed\n`pal-mcp-server` uv tool. The install loop only adds tools, so that one\nstays until removed by hand (`uv tool uninstall pal-mcp-server`).\nTracked in #658.\n\n## Checks\n- `pre-commit run --files <changed files>`: exit 0 (actionlint,\nconventional commit, doc references, secrets)\n- `chezmoi execute-template --source . <\nrun_onchange_01-update-packages.sh.tmpl`: renders `uv tool install\npalaver-mcp-server --force`\n- TOML files parse with `tomllib`\n- `chezmoi apply` not run\n\nRefs laurigates/palaver-mcp-server#266\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD98a52YAtukgeGpBaPP\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-25T14:17:41+02:00",
          "tree_id": "1a1efa5efc5b8c256bb13a4fe863b44c7016420c",
          "url": "https://github.com/laurigates/dotfiles/commit/6ebf37a0acf3f9a0776ca6daa33e1ab84501dfd0"
        },
        "date": 1795609116424,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.132058997,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0016243780000000003,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013161124,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0108204912,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "350708183+laurigates-claude-config-sync[bot]@users.noreply.github.com",
            "name": "laurigates-claude-config-sync[bot]",
            "username": "laurigates-claude-config-sync[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "49965a4728a85c2bbea6af287ba1b59d620c02f3",
          "message": "chore(claude): reconcile Claude Code config with the repo baseline (#660)\n\nGenerated by `claude-config-reconcile` in laurigates/gitops\n(https://github.com/laurigates/gitops/actions/runs/45613607571).\nPolicy: `configure-plugin/policy/repo-baseline.json` in\nlaurigates/claude-plugins at `82ef7690b2e7fade05ee0afe8104aaef1aa7859a`.\nThe policy is a floor: only the keys listed below change; everything\nelse in these files is untouched.\n\n### Changes\n- `pal` `.mcp.json`: normalized legacy pal launch (`uvx\npal-mcp-server@latest`, the pre-rename package) to `uvx\npalaver-mcp-server@latest`\n\n### Report-only findings (not changed)\n- `literal-env-var` `.mcp.json`: `github` env\n`GITHUB_PERSONAL_ACCESS_TOKEN` is `$GITHUB_PERSONAL_ACCESS_TOKEN`; only\n`${VAR}` expands, so this is passed literally\n\nTo skip a rule for this repo, add it to `claude-config-exceptions.json`\nin laurigates/gitops.\n\nCo-authored-by: laurigates-claude-config-sync[bot] <350708183+laurigates-claude-config-sync[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-25T21:54:46+02:00",
          "tree_id": "69af2f1669c3706a18b355f05dd8aecbe07a2b9b",
          "url": "https://github.com/laurigates/dotfiles/commit/49965a4728a85c2bbea6af287ba1b59d620c02f3"
        },
        "date": 1795636538181,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13611457500000002,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015748456,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013100718000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0121362736,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dfc16ddc24244611e200b5b7fa55d1dfb0458789",
          "message": "docs(claude): context diet 2026-11-24 (#647)\n\nAlways-loaded bytes: 59,985 → 57,328 (−2,657 B, ≈ −664 tokens at\nchars/4). Measured with `wc -c` over `exact_dot_claude/CLAUDE.md`, every\n`exact_dot_claude/exact_rules/*.md` without `paths:`, and\n`private_repos/CLAUDE.md`. The first two make up the\n`tests/test-claude-context-budget.sh` surface, which went 56,554 →\n54,454.\n\n| Unit | Size before → after (B) | Disposition | Reason | Consumer-sweep\nhits repointed |\n|---|---|---|---|---|\n| `exact_rules/prefer-claude-schedulers.md` | 2,918 → 1,533 | Keep but\nlean | The substrate ordering and \"Claude creates routines itself\" are\nthe invariant. The limits table, `RemoteTrigger` mechanics and\n2026-11-19 evidence are setup detail and move to\n`docs/scheduled-work.md`. | 1 (`docs/scheduled-work.md`, which now holds\nthe moved table; tier 1b renumbered to 2, no external references to the\nnumbering) |\n| `exact_rules/code-quality.md` | 2,078 → 1,459 | Keep but lean | Seven\nsections restated the same principles (single responsibility ×3, pure\nfunctions ×2, composition ×2, fail-fast and error handling overlapped).\nMerged into three sections; every distinct principle kept. | 0 (only\n`docs/adrs/0011` names the file historically; the path is unchanged) |\n| `exact_rules/communication.md` § Status Claims | 4,937 → 4,893 | Keep\nbut lean | The fvh-data-pipe `ALIGN_MAX` incident moves to\n`docs/rules-evidence.md` § communication.md, following the #580 pattern.\n| 0 (path unchanged) |\n| `exact_rules/copy-paste-commands.md` | 3,304 → 3,252 | Keep but lean |\nTwo inline incident dates already recorded in `docs/rules-evidence.md` §\ncopy-paste-commands.md are removed. The rule's existing link stays. | 0\n(path unchanged) |\n| `private_repos/CLAUDE.md` § Scheduled Routines | 3,431 → 2,874 | Lean\nto pointer | `.routines/README.md` (laurigates/repos-claude-config)\nalready documents where each substrate keeps its state, in its Claude\nscheduled tasks section and § Choosing a scheduler. The section keeps\nthe pointer and the `just routines` coverage note. | 0 (no citations of\nthe heading in either repo) |\n| `tests/test-claude-context-budget.sh` | — | Budget ratchet |\n`TOTAL_BUDGET_BYTES` 76,753 → 74,653, the measured −2,100. The 20,199 B\nmargin is unchanged. | — |\n| All other always-loaded units | — | Keep | These are hard invariants\nor existing promoted-skill pointer stubs. | — |\n\nNo unit was promoted to a skill, so there is no linked claude-plugins\nPR. The diet's promote candidates were either already pointers or have a\n`docs/` path consumer, and the skill prefers a `docs/` move in that\ncase.\n\n### Not changed: close calls\n\n- **`exact_rules/agent-and-tool-selection.md` (5,055 B):** the Haiku\nsanctioned-shapes sub-list, the Sonnet 5.5 specifics and the cold-read\nexception could lean to a `docs/` page. It was tuned recently (Haiku 5.5\nalias; evidence moved in #580), and claude-plugins#3116, which\nrecalibrates these tiers, is still open. Revisit after #3116 lands.\n- **`exact_rules/dependency-management.md` § uvx `@latest` (~650 B):**\nit is triggered by intent (writing uvx into `.mcp.json`), but it is also\na write-time invariant a skill would not fire for. A candidate for\n`paths: [\"**/.mcp.json\", ...]` or for consolidation into\n`agent-patterns-plugin:mcp-management`.\n- **`exact_rules/offload-to-deterministic-substrate.md` (2,606 B):** the\nrouting table could move to `docs/`, leaving the litmus test. Kept\nbecause the table rows are the actionable part.\n- **`private_repos/CLAUDE.md` § Work in a Worktree, \"The reason is\nmechanical\" paragraph (~550 B):** this is explanation rather than\ninvariant, but the reason probably drives compliance in the one repo\nwhere a dirty checkout disables the freshness auto-pull.\n- **`exact_dot_claude/CLAUDE.md` § Tool Installation Priority (~700\nB):** triggered by intent (\"when installing\"), but tool installs are\nfrequent and the fallback default (brew) is the wrong one, so it stays\nalways-loaded.\n\n### Merge order\n\nNo dependency. This PR stands alone.\n\nOpened by the context-diet routine (.routines/context-diet/PROMPT.md in\nlaurigates/repos-claude-config).\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-26T06:39:51Z",
          "tree_id": "480156bb3fbdc0bb932eda14e0a7ee1159cc3236",
          "url": "https://github.com/laurigates/dotfiles/commit/dfc16ddc24244611e200b5b7fa55d1dfb0458789"
        },
        "date": 1795675237247,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.08597708833333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0009567654,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0008232194,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0066612534,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ccf17e7e4a95a8af5d43ad8cfaf9067b90e1fa0a",
          "message": "feat(secrets): move API tokens to the OS keychain via fnox (#652)\n\n~/.api_tokens was sourced by .zshenv and mise's [env], so every process,\nincluding agents' non-interactive shells and every MCP server, inherited\nevery token. An environment dump on error or an agent's `env` put them in\ntranscripts.\n\nTokens now live in the macOS Keychain / Linux Secret Service through fnox\nand nothing exports them globally. Consumers get only what they name:\n- stdio MCP servers: `fnox exec --only ... --replace --` wrapper (pal)\n- github MCP server: token from `gh auth token`, failing closed under set -e\n- HTTP MCP servers: headersHelper via new fnox-mcp-header\n- telegram-* scripts: exported value, else `fnox get`\n\n~/.config/fnox/config.toml is chezmoi-managed with only names already\npublic in this repo; machine-local names go in local.toml (create_ once).\nscripts/migrate-api-tokens-to-fnox.sh moves the file's values into the\nkeychain without printing them, backs up ~/.claude.json and rewrites its\nMCP entries. Post-merge steps per machine: #649.\n\nDecision record: docs/adrs/0026-api-tokens-in-os-keychain-via-fnox.md\nRefs #579\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-26T14:52:09+02:00",
          "tree_id": "9e6f8b9d9a4197a897c99dceeaaa6e6b55e9698d",
          "url": "https://github.com/laurigates/dotfiles/commit/ccf17e7e4a95a8af5d43ad8cfaf9067b90e1fa0a"
        },
        "date": 1795697573317,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11753104600000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.001394433,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011260314000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.021311760000000003,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "63634ea38fcbc73cc3f21ac1e8e925084f248fc5",
          "message": "feat(claude): route follow-ups into one rollup per PR instead of one issue each (#662)\n\n<!-- claude-projects-attribution: {\"github_login\":\"laurigates\"} -->\n_Requested by **Lauri** · [project\nthread](https://claude.ai/code/project/chan_018KvTN8vq41Dta37DcHYeyV?thread=cmsg_018KvTN8vq41Dta37DcHYeyV24UhFyVuxR4eK4jF2pNyTd)_\n\nThe global \"file every follow-up as a GitHub issue\" rule was the main\ninflow in a tracker that reached 183 open issues while closing them in a\nmedian of 2 days. This replaces it with the routing used in the\nconvergence pass:\n\n- **`development-process.md`, `CLAUDE.md`:** check each follow-up once\nagainst the default branch; fix small ones in the PR; put hardware or\nmanual checks on the repo's verification-queue issue; file the rest as\none rollup issue per PR. Still recorded before the turn ends, still\nlinked from the PR, tripwire exception unchanged.\n- **`front-load-executive-decisions.md`:** new section for questions\nthat only appear mid-run: collect them, finish what does not depend on\nthem, ask together, one question per item with a recommended option; do\nnow / defer / drop for items that need Lauri's hands.\n- **`decision-defaults.md`:** batched issue fixes ship as one PR, one\ncommit per issue, merged by the repo's merge-method label.\n- **`docs/rules-evidence.md`:** the measurements behind the change.\n\n`tests/test-claude-context-budget.sh`,\n`test-claude-plugin-references.sh` and `test-claude-config.sh` pass.\n\nCompanion changes: laurigates/claude-plugins (`git-issue-converge`\nskill) and laurigates/repos-claude-config (portfolio `issue-inflow`\nrule).\n\n---\n_Generated by [Claude Code](https://claude.ai/code)_\n\n---------\n\nCo-authored-by: Claude <noreply@anthropic.com>\nCo-authored-by: claude[bot] <41898282+claude[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-26T22:27:34+02:00",
          "tree_id": "9dde5bf7778cb7e450e992b1db32c210f505d0fc",
          "url": "https://github.com/laurigates/dotfiles/commit/63634ea38fcbc73cc3f21ac1e8e925084f248fc5"
        },
        "date": 1795724915386,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.139525378,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0016032468,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013655284,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011834032800000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9a6d273bec122d650acea3f7a11d9c249a5ebc7e",
          "message": "docs(secrets): point remaining secret guidance at fnox (#661)\n\ndocs(secrets): point remaining secret guidance at fnox\n\nFollow-up sweep to ADR-0026. Docs, skills and the MCP registry still told\nreaders to keep workstation tokens in the environment or ~/.api_tokens:\n\n- chezmoi-expert REFERENCE: replace the `{{ env \"GITHUB_TOKEN\" }}` recipe\n  with fnox guidance (templating a token needs it exported and writes it\n  to disk)\n- mise migration guide: no API token loading; per-project secrets via\n  `fnox exec` in a task, not [env]\n- MCP registry: github entry takes its token from `gh auth token`;\n  consult7 gets its key through `fnox exec` and sh instead of a\n  `${OPENROUTER_API_KEY}` reference; package-registries rule says how\n  env_vars are resolved\n- ADR-0008: note that its ${VAR} pattern is superseded by ADR-0026\n- sketchybar PRP: the GitHub plugin already authenticates via gh\n- daily-catchup PRD: credentials from the keychain, MCP examples wrapped\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD9CgNR9s9Kir3RgGRoR",
          "timestamp": "2026-11-27T09:28:15+02:00",
          "tree_id": "209cd89b960f61ab19c53a02b8f39024d2744d4d",
          "url": "https://github.com/laurigates/dotfiles/commit/9a6d273bec122d650acea3f7a11d9c249a5ebc7e"
        },
        "date": 1795764533718,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.08329760933333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011793016,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009536880000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.007702416000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a56f16423d583a76c91b5a708e4f80e72987e125",
          "message": "docs(blueprint): complete ADR and PRP frontmatter for the schemas (#666)\n\ndocs(blueprint): complete ADR and PRP frontmatter for the schemas\n\nThe blueprint schema check fails 20 of 30 docs:\n\n- ADR-0001 to ADR-0017 had only `id`. Added `status` from each ADR's own\n  Status section, `created` from the commit that added the file and\n  `modified` from its latest commit. Their Date sections give months only\n  (\"2024-12 (retroactively documented 2025-12)\"), which the date format\n  does not accept.\n- The three PRPs used `status: Draft` (the PRP enum is lowercase) and\n  lacked `domain` and `reviewed`. `reviewed` is set to each PRP's created\n  date, since none has been refreshed against the code since. The\n  sketchybar PRP's unquoted `source:` value contained a colon, a YAML\n  parse error; it is now quoted, and its `modified` reflects the #661\n  edit.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD9CgNR9s9Kir3RgGRoR",
          "timestamp": "2026-11-27T09:50:19+02:00",
          "tree_id": "c321f88caaebd5d4510e7abb013dfab13e5373fb",
          "url": "https://github.com/laurigates/dotfiles/commit/a56f16423d583a76c91b5a708e4f80e72987e125"
        },
        "date": 1795765861569,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.112371944,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012993648,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010703164000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.008576964,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "26c7e64af96e1f531b0e4a05d82be66a19b4398a",
          "message": "docs(claude): name the single_concern squash case in pr-merge-hazards (#664)\n\n<!-- claude-projects-attribution: {\"github_login\":\"laurigates\"} -->\n_Requested by **Lauri** · [project\nthread](https://claude.ai/code/project/chan_0128epKDpwDeapa8XUyMe9W9?thread=cmsg_0128epKDpwDeapa8XUyMe9W9GphgtnBH9wSg37PoQRqNK8)_\n\n## Summary\n\nThe inline merge-method gate in\n`exact_dot_claude/exact_rules/pr-merge-hazards.md` said two or more\nconventional commits rebase. `pr-merge-method.py` squashes commits that\nall share one `type(scope)` (`single_concern`).\nlaurigates/claude-plugins#3811 added the clause to the\n`git-merge-hazards` skill; this adds it to the always-loaded rule copy.\n\n## Changes\n\n- One sentence added to § \"Rebase or squash\", matching the skill's\nwording.\n\n## Testing\n\n- `tests/test-claude-context-budget.sh`: PASS, always-loaded total\n56,825 of 74,653 bytes.\n\n## Related\n\nRefs laurigates/claude-plugins#3644 (that issue closes once this merges)\n\n---\n_Generated by [Claude Code](https://claude.ai/code)_\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-27T15:48:55Z",
          "tree_id": "0147ba16e123daec6082386bd4581bd256120ad6",
          "url": "https://github.com/laurigates/dotfiles/commit/26c7e64af96e1f531b0e4a05d82be66a19b4398a"
        },
        "date": 1795794584950,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13403985466666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015591072000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013064882,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.010725570600000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c707fb381a55b2b5eabeb4353b2c823544953c33",
          "message": "fix(just): require the branch tip inside a merged PR in branch-audit (#663)\n\n<!-- claude-projects-attribution: {\"github_login\":\"laurigates\"} -->\n_Requested by **Lauri** · [project\nthread](https://claude.ai/code/project/chan_0128epKDpwDeapa8XUyMe9W9?thread=cmsg_0128epKDpwDeapa8XUyMe9W9RNfDcJQaSbrTUFoxaJGtaq)_\n\nRefs laurigates/repos-claude-config#161\n\n`branch-audit` called a branch MERGED whenever any PR from its head name\nhad merged, without comparing the branch tip with the PR head. A commit\nmade after the merge was then listed on the `git branch -D` paste line.\nThe repo-cleanup routine (companion PR in\nlaurigates/repos-claude-config) is about to delete MERGED rows\nunattended, so this check has to come first.\n\nChanges to the recipe in `private_dot_config/just/git.just`:\n\n- MERGED by PR needs the tip to be the PR head, an ancestor of it, or\none of its commits. A tip past the head is REVIEW (or ONREMOTE).\n- PRs are matched by local name, then by upstream branch name (`git push\norigin fix-9:feat/nine`), then by `commits/{sha}/pulls` for renamed and\nfetched `pr-NN` heads.\n- New ONREMOTE verdict: not merged, but the tip is on a remote-tracking\nref, so deleting the local branch loses nothing.\n- Compares against `origin/<default>` instead of the local default\nbranch.\n- Output is now `BRANCH VERDICT TIP PR REASON`: TIP is the full SHA for\n`git branch <name> <sha>` restores, PR is one `#N:STATE` token.\n\n`tests/test-branch-audit.sh` (`mise run test:branch-audit`) builds an\norigin and clone, stubs `gh`, and pins each case. Against the previous\nrecipe it fails on `past-head`, `fix-9`, `pr-12`, `pushed` and the TIP\ncolumn; with this change all 15 checks pass. `tests/test-mise-tasks.sh`:\npassed=42 failed=0. Not run here: shellcheck (not installed in the\ncontainer), so CI's lint job is the first shellcheck pass.\n\nMeasured on the checkouts 2026-11-25 (read-only): 288 local branches\nwere unresolved by git alone; 72 of them had an upstream deleted after a\nPR under a different name, which the old name-only match could not see.\n\n---\n_Generated by [Claude Code](https://claude.ai/code)_\n\n---------\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-27T18:42:57Z",
          "tree_id": "c44eb433673e1f6180e3196b5ade80e2f5f93c6d",
          "url": "https://github.com/laurigates/dotfiles/commit/c707fb381a55b2b5eabeb4353b2c823544953c33"
        },
        "date": 1795805035575,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.11591804433333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011670834,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009993246000000002,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0086589202,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1e9dd54478d8e6fb2e3a1dd90630b442d61d5707",
          "message": "ci(workflows): bump the reusable opencode-review pin to pick up the new default model (#667)\n\n<!-- claude-projects-attribution: {\"github_login\":\"laurigates\"} -->\n_Requested by **Lauri** · [project\nthread](https://claude.ai/code/project/chan_0128epKDpwDeapa8XUyMe9W9?thread=cmsg_0128epKDpwDeapa8XUyMe9W9GphgtnBH9wSg37PoQRqNK8)_\n\n## Summary\n\n`opencode-review / review` fails on every PR: the caller pins\n`laurigates/.github` at `dbc1c7f`, whose default model\n`opencode/glm-5.3-flash-free` OpenCode no longer lists.\nlaurigates/.github#187 changed the default to\n`deepseek-v4.1-flash-free`; this bumps the pin to current `main`\n(`b242a4f`).\n\n## Changes\n\n- `.github/workflows/opencode-review.yml`: reusable workflow pin\n`dbc1c7f` → `b242a4f`. Between the two, the only change to\n`reusable-opencode-review.yml` is that default (`git diff dbc1c7f\nb242a4f -- .github/workflows/reusable-opencode-review.yml`: one line).\n\n## Testing\n\n- actionlint 1.7.12 on the file: clean.\n- `https://opencode.ai/inference/v1/models` lists\n`deepseek-v4.1-flash-free` (2026-11-27).\n- This PR's own `opencode-review` run is the live check.\n\n## Related\n\nFailure seen on #664 and on the `docs/blueprint-frontmatter` and\n`docs/fnox-secret-guidance-sweep` PR branches (2026-11-27).\n\nhttps://claude.ai/code/session_01JkCD9CWwNaRFjv7H8H9KGM\n\n---\n_Generated by [Claude Code](https://claude.ai/code)_\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-27T21:59:17+02:00",
          "tree_id": "a3da4828e0f1c7baad3c8b376b594191b9872633",
          "url": "https://github.com/laurigates/dotfiles/commit/1e9dd54478d8e6fb2e3a1dd90630b442d61d5707"
        },
        "date": 1795809623073,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.12070169766666666,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012157286000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009688022000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.008834456400000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e24a704a6ed356c23d5a9b469b7d652163f6149f",
          "message": "chore(ci): move organize-stars off link-checker's minute (#665)\n\n<!-- claude-projects-attribution: {\"github_login\":\"laurigates\"} -->\n_Requested by **Lauri** · [project\nthread](https://claude.ai/code/project/chan_0128epKDpwDeapa8XUyMe9W9?thread=cmsg_0128epKDpwDeapa8XUyMe9W9XLiFv7GdTjxcurL7ZMaBDe)_\n\n## Summary\n\n`organize-stars.yml` and `link-checker.yml` both fired Mondays at 09:00\nUTC. The routines registry in laurigates/repos-claude-config#201 reports\nthis as a same-clock collision. This PR moves organize-stars to 09:17\nUTC, which is also off the :00 scheduler surge.\n\n## Changes\n\n- `.github/workflows/organize-stars.yml`: cron `0 9 * * 1` becomes `17 9\n* * 1`.\n\n## Testing\n\n- `python3 .routines/registry.py check --root <tree with this branch>`\nin repos-claude-config: run once the registry entry is updated in #201\nto match.\n- actionlint was not available in this session; the change is to the\ncron string only.\n\n## Related\n\nRefs laurigates/repos-claude-config#201\n\n---\n_Generated by [Claude Code](https://claude.ai/code)_\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-27T22:07:56+02:00",
          "tree_id": "63583f1a26d3eafd54f838730b340307080161ef",
          "url": "https://github.com/laurigates/dotfiles/commit/e24a704a6ed356c23d5a9b469b7d652163f6149f"
        },
        "date": 1795810123287,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.145527759,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015564192000000001,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013200708000000003,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0112479152,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "777b03b1772738f8fce381c6e6d482979a7b5f72",
          "message": "docs(rules): bridge routines fire on schedule while the machine is awake (#657)\n\nUpdates row 1b of `prefer-claude-schedulers.md`. Bridge routines were\nmarked unverified until their first run. `context-diet`\n(`trig_01L4HWmQxsXr43jExQpiFkGQ`) started at its 09:00 Helsinki slot on\n2026-11-24: `RemoteTrigger list_runs` shows the session created at 07:02\nUTC. What happens to a fire while the machine sleeps is still\nunverified, and the row now says so.\n\nFour more bridge routines were created on 2026-11-24\n(laurigates/repos-claude-config#180). Their first runs are tracked in\nrepos-claude-config#177, #178 and #179.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-27T22:16:16+02:00",
          "tree_id": "1471b49509405af1d4cf0aa2d2acaa11de00b55f",
          "url": "https://github.com/laurigates/dotfiles/commit/777b03b1772738f8fce381c6e6d482979a7b5f72"
        },
        "date": 1795810631877,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.13210367266666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015103264,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0012740334,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0108760144,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c81f98951d0f2ade6bba3e3833f787772e00cf4e",
          "message": "docs(rules): capture the browser's request before replaying a web form (#656)\n\n## What\n\nAdds a user-global rule, `capture-the-real-web-request.md`: before\nwriting or fixing an HTTP client for a server-rendered web app, record\none real submission in the browser and copy its charset, script-added\nheaders and field set.\n\n## Why\n\nIn one session a hand-written client differed from the browser's request\nin three ways (body charset, a missing `X-Requested-With` header, and\nwhich fields were sent). The server answered each with HTTP 200 and\nsaved nothing. A fix inferred from the form's HTML made the request less\nlike the browser's. The fix copied from one recorded submission worked\non its first live run. The incidents are in `docs/rules-evidence.md` §\ncapture-the-real-web-request.md.\n\n## Notes\n\n- The rule is always loaded and is 30 lines (`wc -l`). The pre-commit\n\"check Claude global context budget\" hook passed. If it reads as too\nnarrow for an always-loaded rule, it is a candidate for a pointer stub\nplus a skill.\n- The evidence section is appended at the end of\n`docs/rules-evidence.md` so that it does not conflict with #655, which\nadds a section in the middle.\n- The repo is public: the evidence names no organisation, host or\nproduct beyond \"a server-rendered CakePHP 2.x app\".\n- Not verified: `chezmoi apply` was not run from this branch.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99yPWXdM4CwM4RjnnW\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-27T22:22:12+02:00",
          "tree_id": "ba6ffa3453cd1dea4efb92127f8cf369721eee50",
          "url": "https://github.com/laurigates/dotfiles/commit/c81f98951d0f2ade6bba3e3833f787772e00cf4e"
        },
        "date": 1795810977014,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10952017366666666,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012977645999999998,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010847086,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0095323272,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "24ab5b1f6cb71f7a2beebe2c6c8fa830b870412f",
          "message": "docs(rules): re-read the branch after a session restart (#655)\n\n## What\n\nAdds one gate to the user-global `git-hazards.md` rule: after a session\nrestart or resume, run `git branch --show-current` before committing and\nbefore reporting where commits landed.\n\n## Why\n\nA session was restarted eleven days into a task. The checkout had moved\nfrom the feature branch to `main` in the meantime, and the session made\nsix commits while reporting each as landing on the feature branch. The\nmismatch surfaced only at merge time. The incident is recorded in\n`docs/rules-evidence.md` § git-hazards.md.\n\n## Notes\n\n- The rule gains four lines; `reviewed:` is bumped to today because the\ntext changed.\n- The pre-commit hooks passed on commit, including \"check Claude global\ncontext budget\".\n- Not verified: `chezmoi apply` was not run from this branch.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99yPWXdM4CwM4RjnnW\n\nCo-authored-by: Claude Fable 5.2 <noreply@anthropic.com>",
          "timestamp": "2026-11-27T22:30:13+02:00",
          "tree_id": "b14e48ca430effb9c2db2cdfb0ed59bd66457839",
          "url": "https://github.com/laurigates/dotfiles/commit/24ab5b1f6cb71f7a2beebe2c6c8fa830b870412f"
        },
        "date": 1795811450143,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09017633900000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0009754778,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0008195518,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0066866726000000005,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5a77fcbb69a6c2308b8ea08060869f86d3592f5b",
          "message": "docs(repos): note that fd and rg from ~/repos skip nested checkouts (#648)\n\nAdds one paragraph to `private_repos/CLAUDE.md`: `~/repos/.gitignore`\nexcludes the nested checkouts, and `fd`/`rg` respect it, so a search by\nrepo name from `~/repos` finds nothing. The fix is `-I`/`--no-ignore` or\nthe direct path.\n\nChecked: `fd -t d -d 3 '^dust$' ~/repos` prints nothing; with `-I` it\nprints `~/repos/external/dust/`.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD9BsT8uMni2ee62httW\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-27T22:38:11+02:00",
          "tree_id": "3c3b4d888d904d2190cd49d0a6471ede6158f9f2",
          "url": "https://github.com/laurigates/dotfiles/commit/5a77fcbb69a6c2308b8ea08060869f86d3592f5b"
        },
        "date": 1795811933670,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.07888775233333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0011502166,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009714879999999998,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0075821476,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d82098ca81567a4d63adc7c20b33711ff0780c80",
          "message": "docs(rules): compare failing tests, not check names, before merging red (#638)\n\nMirrors laurigates/claude-plugins#3756 in the inline copy of\n`git-merge-hazards` §4 in `pr-merge-hazards.md`: merging over red needs\nthe same **tests** already failing on `main`, not just the same check,\nbecause a job already red on `main` hides a new failure inside it. The\nrule says to edit both copies together; this is the one-word edit to the\nrule copy.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99eM2h2rKZL22EGPUw\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-27T22:47:11+02:00",
          "tree_id": "595aacc52547f213678c1ad3c9d5efaae14207b9",
          "url": "https://github.com/laurigates/dotfiles/commit/d82098ca81567a4d63adc7c20b33711ff0780c80"
        },
        "date": 1795812477256,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.10538450966666668,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012968528,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0011104864,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.009603216000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "noreply@anthropic.com",
            "name": "Claude",
            "username": "claude"
          },
          "committer": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "distinct": true,
          "id": "8a283b00633ce75a58c1fd13c9a85568a8d90c3a",
          "message": "fix(claude): use ~/repos in the repos CLAUDE.md worktree command\n\nprivate_repos/CLAUDE.md renders to ~/repos/CLAUDE.md and loads into every\nsession under ~/repos. Its nested-checkout worktree command hardcoded the\nmacOS home directory, so on Linux an agent following it literally targeted a\npath that does not exist. The command runs in a shell, so ~/repos expands on\nboth platforms without turning the file into a template. No other line in\nthe file hardcodes a home directory.\n\nNo regression test: no harness covers private_repos/CLAUDE.md.\n\nFixes #645\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD9A2ubRCxndy4ivbByH",
          "timestamp": "2026-11-29T10:45:48+02:00",
          "tree_id": "464f88c52fdaf9f2e60b6db0f0016d0a142d8017",
          "url": "https://github.com/laurigates/dotfiles/commit/8a283b00633ce75a58c1fd13c9a85568a8d90c3a"
        },
        "date": 1795941989159,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.095788158,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012672146000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010722686000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0089601934,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ec46c978ddd88000794c83eef55d452b93895c5",
          "message": "fix(kitty): send Alt from the left Option key on macOS (#669)\n\nAlt+key combos outside a hand-picked list (Alt+M in agy, for one) typed\na unicode character, because `macos_option_as_alt` was off. Left Option\nnow sends Alt for every key; right Option keeps native input for the\nsymbols the Finnish layout types with Option. Per-letter `send_text`\nmaps removed as redundant; Alt+arrow maps kept for zsh word motion.\n\nApplied locally with `just apply ~/.config/kitty/kitty.conf`; a manual\nAlt+M check in agy after a kitty config reload is still pending.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n\nhttps://claude.ai/code/session_01JkCD99c6bp5n4hpkqprxaj\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T09:12:05Z",
          "tree_id": "b4ba9055e067639a60c4684b13bf5be62a1d43b7",
          "url": "https://github.com/laurigates/dotfiles/commit/8ec46c978ddd88000794c83eef55d452b93895c5"
        },
        "date": 1795943562477,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.08137416100000001,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.001170877,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0009892952,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.007435860000000001,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ffa1b7613321e8f9b56bd2cede85d4b84b105bc4",
          "message": "chore(claude): reject closing keywords in commit messages (#672)\n\n<!-- claude-projects-attribution: {\"github_login\":\"laurigates\"} -->\n_Requested by **Lauri** · [project\nthread](https://claude.ai/code/project/chan_0128epKDpwDeapa8XUyMe9W9?thread=cmsg_0128epKDpwDeapa8XUyMe9W99t1sxHKe4UCbQ5ZcywRjvb)_\n\n## Summary\n\nA closing keyword with an issue reference in a commit message closes the\nissue when the commit lands on `main`. The PR body has no say in this.\nlaurigates/claude-plugins#3801 was closed that way. This PR adds the\nshared `no-closing-keywords` commit-msg hook from laurigates/.github and\nstates the rule in the global Claude instructions.\n\n**Merge after laurigates/.github#199.** The pinned `rev` is that PR's\nhead commit. Once #199 merges, the rev should point at the merge commit\non `.github` main, either through a manual bump here or the Renovate PR\nthe new custom manager opens.\n\n## Changes\n\n- `.pre-commit-config.yaml` adds the `no-closing-keywords` hook.\n`commit-msg` is already in `default_install_hook_types`, so existing\nclones only need `pre-commit install` again if the commit-msg shim is\nmissing.\n- `renovate.json5` adds a `git-refs` custom manager that follows\n`.github` main, because that repo has no tags. It also adds a\n`packageRules` entry that keeps the pre-commit manager off this\ndependency. `custom.regex` is already in `enabledManagers`.\n- `exact_dot_claude/CLAUDE.md` § Git Workflow gets one bullet: closing\nkeywords go in PR bodies only, and commits use `Refs #N`.\n\n## Testing\n\n- `pre-commit run no-closing-keywords --hook-stage commit-msg`, with the\nhook fetched from GitHub at the pinned rev: Failed on a message carrying\na closing keyword with an issue number.\n- `renovate-config-validator renovate.json5`: OK. The custom manager\nregex extracts the pinned SHA from `.pre-commit-config.yaml`.\n- `tests/test-claude-context-budget.sh`: PASS=4 FAIL=0.\n- `pre-commit run` on the changed files with `SKIP=stylua-github`\npasses. The StyLua wheel does not build in this container, and the PR\ntouches no Lua.\n- `gitleaks` was not run locally because it is not installed here. CI\nruns it.\n\nThere is no server-side backstop here. dotfiles does not call\n`reusable-enforce-conventional-commits.yml`, so commits made without the\nhook (cloud sessions, bots) are not checked. A caller workflow with\n`closing-keyword-check: error` would add that check.\n\n## Related\n\nRefs laurigates/claude-plugins#3801\nRefs laurigates/.github#199\n\n\n---\n_Generated by [Claude Code](https://claude.ai/code)_\n\n---------\n\nCo-authored-by: Claude <noreply@anthropic.com>",
          "timestamp": "2026-11-29T12:25:05+02:00",
          "tree_id": "585c8a9ad43d4c2d891445eef8a28d67cbcd1239",
          "url": "https://github.com/laurigates/dotfiles/commit/ffa1b7613321e8f9b56bd2cede85d4b84b105bc4"
        },
        "date": 1795947955985,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.14123790866666666,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0016175088,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0013432114,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.012134348,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "293328251+laurigates-renovate[bot]@users.noreply.github.com",
            "name": "laurigates-renovate[bot]",
            "username": "laurigates-renovate[bot]"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a99ba2e194591ef7dd2cf2c735fc1b19176a2720",
          "message": "chore(deps): update @anthropic-ai/claude-code to v2.1.332 (#673)\n\n> [!NOTE]\n> This PR body was truncated due to platform limits.\n\nThis PR contains the following updates:\n\n| Package | Change |\n[Age](https://docs.renovatebot.com/merge-confidence/) |\n[Confidence](https://docs.renovatebot.com/merge-confidence/) |\n|---|---|---|---|\n|\n[@anthropic-ai/claude-code](https://redirect.github.com/anthropics/claude-code)\n| `2.1.329` → `2.1.332` |\n![age](https://developer.mend.io/api/mc/badges/age/npm/@anthropic-ai%2fclaude-code/2.1.332?slim=true)\n|\n![confidence](https://developer.mend.io/api/mc/badges/confidence/npm/@anthropic-ai%2fclaude-code/2.1.329/2.1.332?slim=true)\n|\n\n---\n\n### Release Notes\n\n<details>\n<summary>anthropics/claude-code\n(@&#8203;anthropic-ai/claude-code)</summary>\n\n###\n[`v2.1.332`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21332)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.331...v2.1.332)\n\n- Added skills from MCP servers (beta). They show as `server:skill` in\nthe `/` menu; other skills keep their names\n- Added a `PreSkillShellCommand` hook event that can refuse a skill or\ncommand's inline shell commands as it loads; on 2.1.331 and older, a\nsettings file naming it opens a dialog at start\n- Added \"Always deliver\" to the prompt for held messages from other\nsessions\n- Added a footer line that stays while a flagged message has your\nsession on a different model, until you pick one with `/model`\n- Added an OpenTelemetry `assistant_response` event for text Claude\nsends through SendUserMessage or Cowork's message tool, when response\nlogging is on\n- Added a warning in VS Code and Desktop's Code tab when part of a\nsession couldn't be saved, saying how to save it with `/compact`\n- Added a notice in VS Code and Desktop's Code tab when a resumed\nsession's earlier messages weren't loaded, as the terminal already shows\n- Added your Cyber Verification Program access tier to the startup\nheader, beside the model name when your tier applies to that model and\nyou're signed in with a claude.ai account\n- Fixed `claude auth login` reporting `Login successful.` when a\nclaude.ai login could not be saved: it now exits 1 and says what to\ncheck, such as a leftover lock file or a full disk\n- Fixed Read, @&#8203;-mentions and compaction hanging on a named pipe\nthat nothing writes to, such as a `.env` mounted by a locked secrets\nmanager; the read now fails after 20 seconds\n- Fixed turns ending in \"Prompt is too long\" after repeated\nauto-compaction failures when one more compaction at the context limit\ncould have kept them going\n- Fixed compaction failing when a summary kept running past the output\nlimit: after three cut-off replies, the last try now asks for a shorter\nsummary\n- Fixed a freeze when a permission rule or hook condition with several\nwildcards was checked against a long command\n- Fixed freezes and runaway memory use in most cases while a hook prints\noutput without end\n- Fixed a freeze and context overflow when a hook blocks or fails during\na turn, or after `/compact`, with a very large log; text over about\n50,000 characters is now shortened\n- Fixed the terminal freezing, and ignoring Ctrl+C, while a local MCP\nserver floods its standard output\n- Fixed a freeze when a prompt or piped input holds an `@` followed by a\nvery long unbroken string, such as minified CSS with an embedded font\n- Fixed a long freeze when opening a rewind point after a large tracked\nfile was rewritten\n- Fixed SSE MCP servers hanging or refusing every tool call after their\nevent stream was cut and came back on a new endpoint or not at all,\nuntil reconnected by hand\n- Fixed Remote Control showing a session in the desktop app, VS Code or\nthe Agent SDK as running while it waited there on a dialog or an MCP\nserver's question\n- Fixed a usage limit being reported as reached to Remote Control, IDE\nand SDK clients after it had already reset\n- Fixed CLAUDE.md and rules files being sent to the model a second time,\nin most cases, after a session moves into a worktree under\n`.claude/worktrees` with EnterWorktree or is resumed there\n- Fixed tool calls that never ran being counted as done in a claude.ai\nchat's summary line after you declined a permission prompt in a session\nthat had restarted\n- Linux: Fixed the Bash edit diff showing an unchanged symlink as edited\nafter Claude had read the file through it\n- Fixed resuming a session and `/stats` freezing for seconds when a\ntranscript holds many damaged lines\n- Fixed a family name such as `sonnet` in `--fallback-model` being\ndropped when `availableModels` allows only an older version of it\n- Fixed keys lagging for seconds while `/stats` reads large session\ntranscripts, also after the dialog is closed, and with debug logging on\nwhile a language server floods its stderr\n- Fixed a session failing when the cloud refused its default model and\nan `availableModels` list that isn't enforced named neither it nor an\nolder model of that family\n- Fixed an enforced list of older models failing on Google Cloud's Agent\nPlatform and Foundry when the first is refused: it now steps down to the\nnext in that family, if listed newest first\n- Fixed `opus` failing on Bedrock, Google Cloud's Agent Platform and\nFoundry behind a gateway that refuses a model in its own words: it now\nsteps down to an older model that answers\n- Fixed the start-up model upgrade offer on Bedrock and Google Cloud's\nAgent Platform naming a model that your `availableModels` list leaves\nout\n- Fixed Bedrock sub-agents failing when your account lists no profile\nfor their model in the parent's region: they now use the model's own\nprofile, which can be outside that region\n- Fixed Foundry sessions leaving a model family when an admin's list\nblocks the version `sonnet`, `opus` or `haiku` points to: they now use\nits newest allowed version under a built-in or mapped name\n- Fixed the `sonnet` alias on Bedrock Mantle resolving to Haiku 4.5: it\nnow means Sonnet 5, not Sonnet 5.5, and an account without Sonnet 5 gets\nan error, so enable it first\n- Fixed Ctrl+C at the prompt starting a new turn, and a double Ctrl+C\nnot exiting, when a background agent it stopped had an unread subagent\nreport\n- Fixed `/install-github-app` ticking a workflow again after going back\nwith Esc\n- Fixed dictated text past 10,000 characters being lost\n- Fixed raw \"JSON Parse error\" and \"The operation was aborted.\" API\nerrors when the non-streaming retry got a broken response or was\ninterrupted\n- Fixed Esc not stopping computer use between actions on macOS when\nClaude Code's window or an app you allowed is in front; an Esc meant for\nthat app's popup now stops computer use instead\n- Fixed a rare hang when a helper command, such as an API key helper,\nran past its time limit\n- Fixed selecting text in fullscreen pushing the footer's right-hand\nlabel onto a second row, which moved the text under the mouse and could\ncopy the wrong line\n- Fixed a PreToolUse hook's reason for asking not showing on terminal\nRead, Grep, Glob, Edit and Write prompts\n([#&#8203;102892](https://redirect.github.com/anthropics/claude-code/issues/102892),\n[#&#8203;105343](https://redirect.github.com/anthropics/claude-code/issues/105343))\n- Fixed `temp_*` folders piling up in `~/.claude/plugins/cache` when a\ndownloaded plugin couldn't be copied into place\n- Fixed `--effort` being ignored when starting an interactive session\nwith `--environment` while `CLAUDE_CODE_EFFORT_LEVEL` is set to the same\nlevel\n- Fixed headless and cloud sessions reporting a foreground fork's Agent\ncall as finished the moment the fork started\n- Fixed local MCP servers seeing a new session ID after a Remote Control\nsession's process restarts\n- Fixed idle compaction being skipped for subscribers still well under\ntheir weekly limit\n- Fixed an @&#8203;-mentioned text file with an extension being silently\ndropped when even its first 2,000 lines exceed the read limit; Claude is\nnow told its size and how to read it\n- Fixed the plugin \"not cached\" error pointing to `/plugin` instead of\n`/reload-plugins`, the command that reloads plugins\n- Fixed self-hosted runner sessions failing their first clone under\nAnthropic-managed git when the machine's git config has an `includeIf\n\"gitdir:\"` or (git 2.44 to 2.46) `\"onbranch:\"` section\n- Fixed replies that start with phrases like \"You've used\" or \"You've\nhit your\" showing as a red usage limit error\n- Fixed a resumed conversation sometimes missing its last messages after\na crash or kill on Bedrock, Google Cloud's Agent Platform, Foundry and\nother third-party providers\n- Fixed NotebookEdit saving an invalid notebook when an edit changes a\ncell's type; turning a cell with attachments into code is now refused\n- Fixed a long README in a design system moved from standalone Claude\nDesign losing its list of files to load when Claude starts a deck or\ndesign\n- Fixed MCP tool calls failing with \"malformed task handle\" when the\nserver's task ID is longer than 128 characters; IDs of up to 1,024\ncharacters now work\n- Self-hosted runner: Fixed `--configure-git` sometimes reporting a hung\n`git --version` as a git that isn't on PATH\n- Fixed task ids being reused and deleted tasks coming back when several\ntasks were deleted or updated at once, and TaskGet listing completed\ntasks as blockers\n- Fixed stale and repeated rows in the fullscreen Ctrl+R history picker\nwhen prompts share a timestamp\n- Fixed Code Mode silently skipping a tool call whose input has a list\nof over 4,096 items, and freezing on a very large typed array in a\ntool's input, which is now refused\n- Fixed Code Mode leaving a message unanswered when it was typed during\na command and Esc was pressed before Claude replied; the message now\nstarts a new turn, which a second Esc stops\n- Fixed Code Mode not telling Claude when a slow command moved to the\nbackground and left its script with empty output, or of the time limit\non background commands in `claude -p` and the Agent SDK\n- Fixed Code Mode sometimes waiting for minutes on a command that had\nalready been stopped\n- Fixed a typed slash command's inline shell commands not running in\nCode Mode after a background script's output arrived\n- Fixed Code Mode sessions in the Agent SDK and `claude -p` sometimes\nlosing Claude's last reply on resume after being stopped while a script\nwas running\n- Remote Control: Fixed sessions hosted by the desktop app or VS Code\nshowing as idle while /compact runs\n- Fixed a session sometimes losing its \"needs input\" status after a\nbackground task's report in Claude Desktop\n- Fixed Grep: -o missing an empty match at the end of a file with no\nlast newline, -o with multiline adding an empty line or misnumbering\nlines in non-UTF-8 files, and -A and -B ignored beside a zero -C\n- Fixed unbinding a chord in `keybindings.json` still leaving its first\nkey waiting for a second when it was spelled `meta` and bound as `alt`,\nor the reverse\n- Fixed moving an empty session to the background sometimes failing with\n\"Couldn't load transcript from file\"\n- Fixed OpenTelemetry reporting a failed `mcp_server_connection` event\nat each start for a built-in server that isn't turned on for the account\n- Fixed Esc not stopping a Bash command while it waited for its file\ndiff in large or slow git repositories, which held the next message\n- Fixed pasted links and relative paths ending in an image file name\nappearing late and swallowing an Enter pressed right after\n- Fixed `/mcp reconnect all` and `/mcp disable all` counting a built-in\nserver that isn't turned on for the account\n- Fixed interrupting a turn while a mod's `turn.step` hook was waiting\nshowing \"user-cancel\" as an error instead of \"Interrupted\"\n- Fixed `~/.claude.json` being reported as corrupted when another\nsession was in the middle of saving it\n- Fixed web searches failing with an API error when Claude's list of\nallowed or blocked domains was empty or had duplicates\n- Fixed resuming a paused workflow in Code Mode waiting for minutes\nwhile other background work was running\n- Fixed subagents in Code Mode failing with \"Agent stalled\" and losing\ntheir command when a script ran for more than 10 minutes\n- Improved `claude plugin marketplace add` on Windows to wait and try\nagain in some cases when another program, such as a virus scanner,\nbriefly holds the downloaded files\n- Windows: Improved stability on some company PCs, where Claude Code\ncould exit with no output shortly after start\n- Improved computer use setup: the Screen Recording permission prompt\ncan now restart Claude Code and resume the chat\n- Improved computer use to take less context until Claude uses it\n- Improved the error when a proxy or gateway cuts or damages a\ncompressed response: a turn now ends in plain words instead of raw\n\"ZlibError fetching\" text\n- Improved `/context`: shorter output in fullscreen, so the total is\nless likely to scroll off in a short window, and the legend names its\nunit once\n- Improved peak memory use and speed of `/usage` on machines with many\nrecent sessions\n- Improved `/permissions` to refuse a rule that would be skipped at the\nnext start, such as `rm -rf` with no tool name, and to show the reason\n- Improved resuming a session in Code Mode: Claude is now told up front\nthat its earlier script variables are gone\n- Improved Claude in Code Mode to confirm before discarding worktree\nchanges, to read artifact files before publishing them, and to update an\nexisting artifact instead of creating a second one\n- Improved Code Mode's tool search to show long MCP tool descriptions\nwhole where they fit, as a cut description could lead to wrong calls\n- Linux: Improved the Ctrl+V message to name the package to install\n(`wl-clipboard` or `xclip`) when images can't be read from the clipboard\n- Improved recovery for long conversations behind a proxy or gateway\nwith a request size limit, where every message and `/compact` failed\nwith a 413\n- Improved Glob speed in large local folders on Windows machines with 6\nor more CPUs: folders are walked in parallel, and a search stopped at\nits time limit now lists what it found\n- Improved memory use when resuming a long conversation\n- Improved memory use at startup with MCP servers that list many tools\n- Improved memory use of `claude -p` and SDK-hosted sessions at the\nstart of a conversation\n- Updated computer use on macOS to newer safety rules, so some actions\nare refused and typing can be slower\n- Changed terminal and VS Code sessions moved to Sonnet 5 or 5.5 on\nBedrock Mantle, Agent Platform and Foundry to start in auto mode if no\nmode is set; set `disableAutoMode` to `\"disable\"` to stop it\n- Changed the `sonnet` model alias on Google Cloud's Agent Platform and\nMicrosoft Foundry to Sonnet 5.5, and Foundry's `opus` alias to Opus 5.5;\n`sonnet` on Amazon Bedrock stays at Sonnet 4.5\n- Changed the default model on Microsoft Foundry to Sonnet 5.5: deploy\n`claude-sonnet-5-5`, or set `ANTHROPIC_DEFAULT_SONNET_MODEL` to a model\nyou have deployed\n- Changed `sonnet` and background requests on Google Cloud's Agent\nPlatform to read `VERTEX_REGION_CLAUDE_5_5_SONNET`; with only the `4_5`\nvariable set they go to `CLOUD_ML_REGION` or `us-east5`\n- Changed `--model default` and a Default pick to move to an older model\nwhen that model isn't available, instead of stopping with an error; in\nauto mode, only to a model auto mode accepts\n- Changed Microsoft Foundry: Claude Sonnet 4, Opus 4 and Opus 4.1 now\ncount as retired, so step-downs stop above them and a pin to one warns\nthat it was retired\n- Changed the Claude apps gateway's built-in model list: Sonnet 5.5\nreplaces Sonnet 4.5 as its second model, and Claude Desktop starts on it\nwhere a policy allows no Opus 4.6\n- Changed SDK and `claude -p` mid-turn messages to count as the user's\nwhere feature flags aren't fetched, as on clouds or with telemetry off,\nfrom Opus 4.8 on; mark relayed text `isSynthetic: true`\n- Changed `computer-use` to a reserved skill name on Macs with computer\nuse on: your own skill or command of that name stops loading, and a\nstart-up notice says to rename it\n- Changed the default OpenTelemetry `service.name` of desktop Code tab\nsessions to `claude-code-desktop`; update filters keyed on\n`claude-code`, or set `OTEL_SERVICE_NAME` to keep the old name\n- Changed OpenTelemetry `tool_input` to show only the length of text\nsent through SendUserMessage or Cowork's message tool, unless response\nlogging is on (`OTEL_LOG_ASSISTANT_RESPONSES=1`)\n- Self-hosted runner: Changed `CLAUDE_CODE_OAUTH_TOKEN`: its prefix can\nnow end in `oat02-` as well as `oat01-`. Update proxy rules and log\nscrubbers that match `oat01-`, and mask the whole value\n- Changed `claude self-hosted-runner setup` with no arguments on macOS\nand Linux to ask for the environment key in the terminal before Claude\nstarts, and to hide it as you paste\n- Changed Claude Desktop's Code tab on Anthropic's API to ignore\ndefault, side-request, alias and subagent model ids not starting with\n`claude` in your own settings beside a gateway address\n- Changed Claude Desktop's Code tab on Anthropic's API to ignore a\n`CLAUDE_CODE_AUTO_COMPACT_WINDOW` under 200K in your own settings beside\na gateway address; use `/autocompact` instead\n- Changed plan mode in the desktop app's Code tab and VS Code to ask for\napproval instead of refusing when no auto mode safety check can judge a\ncommand, for plans entered from Manual or Accept edits\n- Changed PgUp and Home to go to No on destructive questions, such as\n`/clear` from an agent's view\n- Changed `/feedback` drafts in the terminal to open on Not now, above\nseparate rows to send the report alone or with the transcript\n- Changed tap-mode voice dictation to keep the microphone on until 60\nseconds without new words or 10 minutes, up from 15 seconds and 2\nminutes, then keep the text unsent; the next tap adds to it\n- Changed tap-mode voice dictation to stop when you send the prompt, and\nto stop and say why when you edit it, a panel covers it, or the\nconnection or a separate recorder program is lost\n- Changed `/schedule`, permission prompts and `/loop`'s cloud offer to\nsay \"cloud scheduled task\" instead of \"routine\" or \"cloud schedule\";\n`/routines` still works\n- Changed model switches from the Claude mobile app or claude.ai to keep\nthe effort level you saved for the previous model when none is saved for\nthe new one\n- Changed the `hint` a mod's `PromptHint` hook receives to leave out the\nhint for selected text when the fullscreen footer has a label on its\nright\n- Changed `awsCredentialExport` to time out after 10 minutes instead of\nwaiting forever\n- \\[VSCode] Added a notification in more cases when closing a proposed\ndiff leaves the edit unapplied, and stopped the diff notifications on a\nsplit copy of an answered diff\n- \\[VSCode] Added a warning when restoring a conversation with `/rewind`\nin the side bar stops a self-paced `/loop`\n- \\[VSCode] Added the installed version to the rows of Manage plugins\n- \\[VSCode] Fixed Rewind staying on \"Checking code changes…\" while\nClaude's process hung at its start\n- \\[VSCode] Fixed the model picker's arrow keys starting from the wrong\nrow right after it opens, and screen readers not announcing its\nhighlighted model when opened with `/model` or the command menu\n- \\[VSCode] Fixed the diff view's \"Copy deleted line\" and \"Copy changed\nline\" copying a different line than they name, and a double-click near\nthe bottom copying unasked\n- \\[VSCode] Fixed the blocked microphone's tooltip being cut off, long\naddresses running out of Web Fetch rows, usage bars looking full in High\nContrast, and a Thinking row jumping away when clicked\n- \\[VSCode] Fixed a second Logout in the same window reporting success\nwhile the first was still running, and added a Show logs button to the\nerror when logout fails\n- \\[VSCode] Fixed the chat showing no notice when a background command,\nagent, workflow or monitor finished while Claude was idle\n- \\[VSCode] Fixed forking a conversation, opening and saving memories,\nand creating project output styles failing on NTFS drives in VS Code\n1.101 and 1.102 on Windows 11 24H2 and later\n- \\[VSCode] Fixed Web Fetch showing \"Fetched from\" with a success dot\nwhen the site returned an error or a redirect that wasn't followed\n- \\[VSCode] Fixed the compaction summary showing as your own prompt, and\nin Rewind and prompt history, after reloading, resuming or forking a\ncompacted conversation\n- \\[VSCode] Fixed `spinnerVerbs` from Claude Code user and managed\nsettings being ignored\n- \\[VSCode] Fixed right-to-left text from mods showing its punctuation\non the wrong side, and a mod's band or pane filling only part of its\nwidth when the panel font has no box-drawing characters\n- \\[VSCode] Fixed an empty, locked editor pane staying beside the next\nfile or Claude tab after the last Claude tab was closed\n- \\[VSCode] Fixed a session rename that cannot be saved reverting\nsilently, and screen readers not hearing a session's status, which\nsession is open or which groups are collapsed\n- \\[VSCode] Fixed a hidden panel's notice not naming the waiting\nsession, Hebrew and Arabic questions reading out of order, and a\nquestion cut off when Claude's process ended showing only a red dot\n- \\[VSCode] Fixed a sign-in that failed with no error message returning\nto the sign-in screen with nothing shown, and an authentication error\nstill looking current after you signed in again in that tab\n- \\[VSCode] Fixed the chat moving when a menu opened over some banners,\nand an agent's tool call count shrinking in long sessions; it now shows\nhow many of the calls are listed\n- \\[VSCode] Fixed most links to files without an extension, to folders,\nand with a line and column doing nothing\n- \\[VSCode] Fixed queued messages and attached files showing in reverse\norder after a conversation was reopened\n- \\[VSCode] Fixed a question that ended in an error showing \"Something\nwent wrong\" when its stored result had no text\n- \\[VSCode] Fixed redacted thinking showing as \"Unsupported content\ntype\"\n- \\[VSCode] Fixed the message box not underlining the word that an input\nmethod (IME) is composing\n- \\[VSCode] Fixed a held Up key replacing an unsent message with an\nearlier prompt, and Down not bringing the message back after the\nrecalled prompt got a new line or was cleared\n- \\[VSCode] Fixed `/model` completed with Tab sometimes switching the\nmodel, and closing the model picker right away when nothing is running\n- \\[VSCode] Improved the time it takes to open the Claude panel and long\nsessions, performance while long replies stream, and the speed of\nreading diagnostics in very large workspaces\n- \\[VSCode] Improved commands and one-line output opened in a plain text\ntab: they now wrap\n- \\[VSCode] Changed voice dictation to stop by itself after 60 seconds\nwithout recognized speech or 10 minutes, up from 15 seconds and 2\nminutes, so the microphone can stay on longer\n- \\[VSCode] Changed voice dictation to stop, and say why, when the\nmicrophone stops sending audio or the panel stays hidden\n\n###\n[`v2.1.331`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21331)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.330...v2.1.331)\n\n- Added Code Mode support in terminal sessions on Amazon Bedrock, Google\nCloud's Agent Platform, Microsoft Foundry and Claude Platform on AWS\n- Added `oidc.groups_jsonpath` to the Claude apps gateway, to read\ngroups from the matching entries of a list of objects with a small\nsubset of JSONPath (RFC 9535)\n- Added an API connectivity section to `claude doctor` that reports\nwhether the API can be reached, with the HTTP status or the error, or\nsays why it wasn't tested\n- Added a notice when tap-mode voice dictation stops by itself, after 15\nseconds without recognized speech or at its 2-minute limit\n- Added `CLAUDE_CODE_DISABLE_RESPONSE_COMPRESSION` to ask for\nuncompressed model responses behind a proxy that cuts compressed ones\noff; not advised yet for self-hosted runners or Remote Control\n- Added `CLAUDE_GATEWAY_IDP_CONNECT_BY_HOSTNAME=1` for Claude apps\ngateways: with `oidc.use_proxy: true`, sign-in requests hand the proxy\nan `https` IdP's hostname even with `NO_PROXY` set\n- Added `gen_ai.usage.*`, `gen_ai.response.model` and\n`gen_ai.operation.name` to `claude_code.llm_request` trace spans;\n`gen_ai.usage.input_tokens` includes prompt cache tokens\n- Added `optionalDependencies` to plugin manifests: plugins that install\nwith the plugin listing them and can be disabled or uninstalled on their\nown\n- Fixed MCP tool calls hanging for up to 30 minutes on some malformed\nreplies from a local or WebSocket server\n- Fixed PushNotification telling a headless run, such as a scheduled\none, that the terminal was active in its first minute, instead of saying\nwhether a mobile push was requested\n- Fixed `/install-github-app` skipping the repository step after setup\nwarnings when no repository was found, and Esc not going back from its\nworkflow list and sign-in steps\n- Fixed one-line tool results cut with no ellipsis in narrow windows,\nMarkdown stars in the Auto mode tab of /permissions, and a hook's reason\nto stop a forked skill showing twice\n- Fixed `/diff` hiding its key hints and not selecting files in windows\nof 24 to 26 rows, and leaving out files added with `git add -N` in a\nrepository with no commits\n- Fixed the first-run theme list showing too few themes in short\nwindows, and /usage and other tall screens coming out garbled there\n- Fixed `/bug` in fullscreen hiding its Yes and No answers behind a long\nreport, and Yes staying out of view in very short windows\n- Fixed /compact and auto-compact sometimes losing part of the\nconversation summary when the summary quoted certain XML tags\n- Fixed Claude not being told when permission rules on the Agent tool\ndropped its queued message to a subagent that had already ended\n- Fixed a Remote Control message sometimes showing above the reply that\nwas finishing when it was sent\n- Fixed Stop hooks that read the transcript missing the last reply in\nClaude Desktop; SubagentStop hooks now wait for it too\n- Fixed turns and subagents failing in cloud sessions, or timing out on\nlong replies elsewhere, when a reply went silent while Claude was still\nthinking; Claude Code now tries the request once more\n- Fixed Esc and Stop waiting about a minute or more when the contents of\na cloud or network file that Claude is reading stall\n- Fixed Code Mode sessions resumed with `--resume` or `--continue` in\nanother permission mode losing thinking and the prompt cache; one begun\nin a mode that asks keeps that mode's limits on scripts\n- Fixed Code Mode sending a request about every second when a `!` or\nslash command was typed while a script was running\n- Fixed an interrupted or failed plugin update leaving a partial plugin\nfolder that later loaded with skills or other components missing\n([#&#8203;102186](https://redirect.github.com/anthropics/claude-code/issues/102186))\n- Windows: Fixed file writes on FAT32 and exFAT drives asking for\npermission every time in some plugin sessions\n- Fixed Claude failing to read a notebook that has a null output or an\nerror output with no traceback\n- Fixed a rewind deleting files after a restore had failed\n- Fixed auto mode sometimes refusing Claude's call to stop a /loop,\nwhich left the next wake-up to fire\n- Fixed a Workflow agent's background shells and MCP servers sometimes\nbeing left running after it handed back its report\n- Windows: Fixed `/desktop` downloading the older Claude Desktop\ninstaller, and asking for an update when an older install's folder was\nleft behind\n- Fixed `claude plugin install`, `marketplace add` and similar commands\nhanging with no output when managed settings needed an approval that\ncould not be asked for\n- Fixed a permission rule on a subagent's model, such as\n`Agent(model:*)`, blocking Claude's follow-up message to a subagent\nstarted on this version with no model named\n- Fixed PermissionRequest hooks not saving `Skill(name:*)` allow rules\noutside local settings\n- Fixed \"Ask your admin\" asking to raise your own limit when your team's\npooled group budget blocked you, and saying \"Request sent\" when an admin\nhad approved your request in the last few minutes\n- Fixed Code Mode losing the middle of a long script output; Claude now\ngets a path to the uncut text\n([#&#8203;111373](https://redirect.github.com/anthropics/claude-code/issues/111373))\n- Fixed hold-to-talk dictation stopping early and losing words when\nClaude Code was busy\n- Fixed Code Mode with `--bare` not telling Claude what its scripts can\ncall\n- Fixed a crash when a custom API endpoint returned a tool call with no\ntool name; the call now fails with an error and the session continues\n- Windows: Fixed a possible crash when the machine is almost out of\nmemory\n- Fixed the CLI freezing on some replies, and quoted text sometimes\ngoing missing or showing twice\n- Windows: Fixed Claude Code refusing to start when managed settings in\nthe registry contain non-ASCII characters such as Japanese\n([#&#8203;93280](https://redirect.github.com/anthropics/claude-code/issues/93280))\n- Windows: Fixed Remote Control clients showing no steps for a new\nsubagent\n- Fixed @&#8203;-mentions written as `@file#10-12` attaching the whole\nfile instead of those lines\n- Fixed Claude misreading a pasted artifact invitation link; it now asks\nyou to accept the invitation and paste the artifact's own link\n- Fixed sandboxed Bash commands sometimes failing to start on a full\ntemp disk, for sandboxes whose file rules keep commands out of the temp\ndirectory\n- Improved typing speed in screen reader mode, most of all in long\nsessions\n- Improved start-up time: a session started soon after another no longer\nwaits for the model list, and one outside a git repository without\n`.claude/settings.local.json` no longer waits on git\n- Windows: Improved the speed of the first Bash command in a session on\nmachines with no custom shell start-up files\n- Improved the plugin auto-update notice to name plugins it newly\ninstalls as dependencies, separately from updated plugins\n- Improved Code Mode tool search to show more of an MCP tool's\ndescription, with its limits, formats and defaults\n- Improved the Console sign-in link shown by /login and `claude auth\nlogin --console`: it is now much shorter\n- Improved Claude's list of your artifacts: it now marks web pages, so\nClaude is less likely to try opening one with the Claude Docs connector\n- Improved the folder trust prompts in short terminals: fullscreen `/cd`\nand `/add-dir` show their choices in fewer rows, and the prompt at\nlaunch keeps the folder path in view when it has many warnings\n- Changed the questions for stopping auto-connect in `/ide` and for\n`/clear`, `/compact` or `/rewind` in a subagent's view to list Yes\nfirst; they still start on No, so Down then Enter now answers No\n- Changed what a `PermissionDenied` hook's `retry: true` tells Claude:\nmake the refused call again only if you asked for that call\n- Changed in a future release, on or after November 30, 2026: plugin\nmarketplaces in managed `extraKnownMarketplaces` will auto-update by\ndefault. To opt one out, set `\"autoUpdate\": false` on its entry\n- Windows: Changed start-up with managed settings in the registry: check\nthem before upgrading, as an `HKLM` policy outranks\n`managed-settings.json` and a broken value can stop the start\n- \\[VSCode] Added a warning and a link to the revoke page when you log\nout and the request to revoke your claude.ai login isn't confirmed\n- \\[VSCode] Added a notice before sending a very large selection or\nattached text file, and advice under \"Prompt is too long\" that names the\nlarge part and what to do next\n- \\[VSCode] Added \"Add Cell to Chat\" to the notebook cell menu, which\nattaches a cell with its outputs or error\n- \\[VSCode] Added \"Fix with Claude Code\" as a quick fix for errors and\nwarnings and to failed tests in the test peek and the Test Results view,\nwhich puts the problem into the chat box\n- \\[VSCode] Added \"Add to Chat\" to the right-click menu of changed files\nin the Source Control view\n- \\[VSCode] Added \"Resolve Merge Conflicts\" to the editor title of a\nfile with merge conflicts and to the Merge Changes group in Source\nControl\n- \\[VSCode] Fixed raw tags for selected code under a reworded prompt,\nthe mode button flashing Manual, the slash menu hiding its highlighted\nrow, a broken sign-in image, and a blinking Accept/Reject bar\n- \\[VSCode] Fixed a forked conversation overwriting the original\nconversation's plan file; a fork or rewind that can't copy the plan now\nshows a warning\n- \\[VSCode] Fixed voice dictation saying no speech was recognized when\nits connection closed or never opened; it now says the connection was\nlost or couldn't connect\n- \\[VSCode] Fixed an unsent side question being lost when its panel\ncloses\n- \\[VSCode] Fixed Escape stopping Claude after renaming a session, and\ntyping going nowhere after closing the session history with Escape\n- \\[VSCode] Fixed Rename, Mark as Unread and Add to Group saying \"still\nconnecting\" on a tab that resumed a session from its history\n- \\[VSCode] Fixed wide tables and long paths cut off, long errors hiding\ntheir close button, errors out of view in the Add MCP server form and\nChrome dialog, and plugin pictures ignoring the editor theme\n- \\[VSCode] Fixed later prompts and the message box covering the Rewind\ncode dialog, and focus jumping from \"Never mind\" to \"Rewind\" when it\nfinishes checking files\n- \\[VSCode] Fixed the command menu keeping an earlier match highlighted\nwhile you type more in its filter, so Enter could run the wrong row\n- \\[VSCode] Fixed the @&#8203; menu showing \"No files found\" before its\nfirst search results arrived, or when it couldn't search all files of a\nvery large workspace, which it now says\n- \\[VSCode] Fixed Escape stopping Claude at a Remove or Delete\nconfirmation in MCP, Hooks and Memory dialogs, on a side question\npanel's button or link, and on the Bookmarks button with its panel open\n- \\[VSCode] Fixed empty boxes showing instead of the + and − signs in\ndiffs\n([#&#8203;73069](https://redirect.github.com/anthropics/claude-code/issues/73069))\n- \\[VSCode] Fixed the chat no longer following Claude's reply after the\npanel was resized, or hidden and shown again\n- \\[VSCode] Fixed a chat left in bypass permissions mode reopening in\nAuto mode instead of your initial permission mode when settings disable\nbypass\n- \\[VSCode] Fixed the chat panel freezing on some CSS code blocks and\ndiffs\n- \\[VSCode] Fixed the context usage indicator disappearing after an API\nerror, \"Prompt is too long\", or a slash command\n- \\[VSCode] Fixed a message queued behind a queued /clear being lost\n- \\[VSCode] Fixed Manage Plugins losing its search box or showing no\nmessage when a search has no match, and not saying that the list of\navailable plugins failed to load\n- \\[VSCode] Fixed proposed changes to notebooks and files with a custom\neditor opening in a tab with no Accept or Reject that stayed open after\nthe answer\n- \\[VSCode] Fixed the spend limit message telling Team and Enterprise\nmembers to run `/usage-credits`, which can't send a request to their\nadmin from the panel\n- \\[VSCode] Fixed a written message being wiped by Tab on a command in\nthe \"/\" button's menu or by a click on an onboarding suggestion\n- \\[VSCode] Fixed Claude continuing to edit files after you rewind code\nwhile it is working\n- \\[VSCode] Fixed typed text being lost after /tasks, /copy, /export, a\nskipped /feedback, or /plan while already in plan mode\n- \\[VSCode] Fixed the question card dropping a typed \"Other\" answer on\nCtrl/Cmd+Enter, and sending the word \"Other\" when nothing was typed\n- \\[VSCode] Fixed the panel showing \"Something went wrong\" for a\nconversation in which a gateway sent a tool call with no name\n- \\[VSCode] Fixed unsaved changes being missed, and Claude's edit being\noverwritten by the next save, in a folder opened through a symlink\n- \\[VSCode] Fixed @&#8203;-mentions attaching nothing, or another file\nof the same name, after Claude changed folders with `cd`\n- \\[VSCode] Fixed the arrow keys replacing typed text with an old prompt\nwhile selecting, and dropping edits to a recalled prompt\n- \\[VSCode] Fixed an @&#8203;-mention added while a permission prompt\nwas open being lost\n- \\[VSCode] Fixed shortcuts such as Ctrl+1, Alt+1 or Ctrl+Space\nanswering an open dialog, which could restore files in the rewind\nconfirmation or switch the git branch\n- \\[VSCode] Fixed prompts that start with a file path or code comment\nbeing sent without the selected code and having no fork or rewind menu\n- \\[VSCode] Fixed file links in the chat ignoring your editor\nassociations for files in the workspace, except notebooks\n([#&#8203;81482](https://redirect.github.com/anthropics/claude-code/issues/81482))\n- \\[VSCode] Fixed selected lines staying attached to your next message\nafter their file's tab was closed\n- \\[VSCode] Fixed new sessions starting in Edit automatically after\npressing Shift+Tab through it to reach Plan mode\n- \\[VSCode] Fixed an edited command on the permission prompt running\nwithout the line breaks that were typed or pasted into it\n- \\[VSCode] Fixed a newly opened Claude tab not focusing its message\nbox, or taking the keyboard late from the terminal or command palette\nand sending the typed text as a prompt\n- \\[VSCode] Fixed Alt+K line ranges such as `@app.ts#5-10` sending the\nwhole file, or its first 2,000 lines, instead of the selected lines\n- \\[VSCode] Fixed diff tabs opening out of order when several subagents\nwait for approval, and a later edit to the same file cancelling an\nearlier one\n- \\[VSCode] Fixed Enter rewriting a message or running a menu action\nwhen a `/word` such as the path `/api` stands beside other text, and\nrunning a typed slash command without its arguments\n- \\[VSCode] Fixed Electron apps and extension tests failing to start\nfrom Claude, a hook or an MCP server; a wrapper, hook or server that\nruns VS Code as Node must now set `ELECTRON_RUN_AS_NODE=1`\n- \\[VSCode] Fixed Claude not being told when you reject part of a\nproposed edit or change it in the diff view before accepting\n- \\[VSCode] Fixed Escape on a permission prompt sending a half-typed\ninstruction to Claude instead of cancelling\n- \\[VSCode] Fixed Ctrl+J and Ctrl+O in the chat also opening VS Code's\nterminal or Open File dialog on Windows and Linux\n- \\[VSCode] Fixed the @&#8203; menu inserting the wrong file on a quick\nTab or Enter, and Enter not sending a prompt that ends in an\n[@&#8203;word](https://redirect.github.com/word) with no matching file\n- \\[VSCode] Fixed new Claude tabs staying blank and the side bar failing\nto load after closing a tab while Claude was still starting\n- \\[VSCode] Fixed a quick double click in the panel pressing a button or\nrow that appeared after the first click, or starting a second compaction\nfrom the context usage circle\n- \\[VSCode] Fixed switching models failing with \"Settings file is not\nvalid JSON\" when settings.json is empty or starts with a byte order mark\n- \\[VSCode] Fixed memory growing with each fork or rewind of a long\nconversation until the window was reloaded\n- \\[VSCode] Fixed plan comments not showing on the plan approval card in\nFocus view\n- \\[VSCode] Fixed file links without a line number moving the cursor of\nan open file to line 1\n- \\[VSCode] Fixed a missing notification when a conversation running\nbehind another one in the same panel needs a permission or an answer\n- \\[VSCode] Fixed Manage Plugins not loading when Claude Code is slow to\nstart or fails to start, so a plugin that blocks startup can be turned\noff\n- \\[VSCode] Fixed proposed diffs showing and saving garbled non-ASCII\ntext when `files.encoding` is not UTF-8\n- \\[VSCode] Fixed approved edits and writes saving right-to-left marks\nas literal `\\u200F` escapes on lines with Hebrew, Arabic or Persian text\n- \\[VSCode] Fixed a model pick being ignored for the next message when\nClaude's process had ended or was still starting\n- \\[VSCode] Fixed Rewind showing \"No active session\" after Claude's\nprocess had ended\n- \\[VSCode] Fixed typing @&#8203; leaving a helper process running per\ntab when no browser is connected, except when Claude in Chrome's service\ncan't be reached\n- \\[VSCode] Fixed the session list opening every transcript at once,\nwhich stalled the editor's extensions and could leave sessions out in\nprojects with many sessions\n- \\[VSCode] Improved the time to the first reply in a new folder when\nthe Python extension is installed and the folder has no Python\n- \\[VSCode] Improved the sign-in screen to say when it opened because a\nrequest was refused\n- \\[VSCode] Improved the speed of opening, restoring and switching back\nto long conversations, most of all with many file edits or where git is\nslow\n- \\[VSCode] Improved responsiveness in long chats: smooth typing and\nlarge file writes while a reply streams, faster permission prompts, and\nfar less freezing on send with accessibility support on\n- \\[VSCode] Improved startup and memory use: the panel and new chat tabs\nopen faster, a first message in a new tab is answered sooner, and on Pro\nand Max plans the folder trust dialog comes up sooner\n- \\[VSCode] Improved speed in remote windows (SSH, WSL, containers): the\npanel starts, replies appear and sessions reopen faster\n- \\[VSCode] Improved the time to a response for the first message after\na chat has been idle for a few minutes on a machine that is low on\nmemory\n- \\[VSCode] Improved how fast chats start, open from history and come\nback after a restart on slow or antivirus-scanned disks\n- \\[VSCode] Improved how fast diffs appear in reopened conversations,\nand removed diff menu entries that did not work\n- \\[VSCode] Improved the @&#8203; file menu to list the files of open\neditor tabs first, the most recently used on top\n- \\[VSCode] Changed saving a proposed diff to accept it only after you\nclick or type in its proposed (right) side; a notification says when a\nsave is refused or a close with Save applies nothing\n- \\[VSCode] Changed diffs from a terminal session to open without moving\nkeyboard focus, and beside a file with unsaved changes; to answer, click\nAccept or use the terminal\n- \\[VSCode] Changed permission cards to show only Yes and No when\n`allowManagedPermissionRulesOnly` is set and the card would offer an\nallow rule; key 2 on those cards now answers No\n- \\[VSCode] Changed a Claude tab to ignore Enter and show a notice when\nits Find box has lost the keyboard\n\n###\n[`v2.1.330`](https://redirect.github.com/anthropics/claude-code/blob/HEAD/CHANGELOG.md#21330)\n\n[Compare\nSource](https://redirect.github.com/anthropics/claude-code/compare/v2.1.329...v2.1.330)\n\n- Added sign-in to organizations managed in Anthropic's Enterprise Admin\nConsole: after `claude auth login`, Claude Code applies the\norganization's settings and uses its cloud provider or gateway\n- Added easel, a built-in mod that draws charts when asked and under MCP\nmetrics results, on Pro, Max and, where available, Team and Enterprise\non macOS and Linux; turn automatic charts off in `/config`\n- Added `CLAUDE_CODE_FULL_SIGN_IN_LINK=1` to print the full sign-in\nlink, if the short one shows an error or a script reads values from it\n- Self-hosted runner: Added `--start-dir` /\n`SELF_HOSTED_RUNNER_START_DIR` to have Claude start its work in a folder\nof a repository, while settings and hooks load as without it\n- Added a notice in cloud and self-hosted runner sessions when a plugin\nmarketplace can't be fetched because its repository isn't one of the\nsession's\n- Self-hosted runner: Added a notice when Anthropic-managed git refuses\na plugin's own repository, naming the plugin and what to do\n- Added `commandPrinted` to `claude plugin install --json` results, true\nwhen the plugin's install command wrote to stderr, and `commandFailed`\nwhen it exited with an error, was killed or timed out\n- Added `claude_code_self_hosted_runner_order_to_registered_seconds` to\nthe self-hosted runner's `/metrics`: seconds from work order issued to\nregistration accepted, on orchestrator-spawned runners\n- Added `claude_code_self_hosted_runner_order_to_first_session_seconds`\nto the self-hosted runner's `/metrics`: seconds from work order to first\nsession handed over, on runners started for a session\n- Fixed Claude Code freezing for up to several minutes right after\ncompacting a very long conversation\n- Fixed WebFetch freezing the session for minutes on some pages, and\nreturning an empty result for some others\n- Fixed `ExitWorktree` and the worktree exit dialog deleting a worktree\nthat another running Claude Code session was working in\n- Fixed changes to user settings being lost when several Claude Code\nprocesses saved them at the same time\n- Fixed `--continue` and `--resume` opening an empty session or failing\nwhen the last saved message had a missing or invalid timestamp\n- Fixed the first prompt after a sleep of two minutes or more waiting\nthree minutes on a connection that had died, on Linux and WSL\n- Fixed turns failing with \"JSON schema is invalid\", and session files\ngrowing by many megabytes, when many MCP tools have an input schema that\nthe API refuses\n- Linux: Fixed Bash commands waiting seconds and showing no file diff\nfor the rest of a session in slow repositories with large ignored\nfolders such as `node_modules`\n- Windows: Fixed Bash commands running slower for the rest of a session\nafter Git Bash took 10 to 60 seconds to start, on machines with no\ncustom start-up files\n- Fixed `/rewind` sometimes restoring an older version of a file when\ntwo queued prompts, or stacked skills, ran together right after a turn\nthat changed it\n- Fixed text and images added when approving a permission prompt being\ndropped when the approved command or tool then failed\n- Fixed MCP resources from claude.ai connectors and plugin servers not\nbeing attached when @&#8203;-mentioned in the terminal's prompt box\n- Fixed an MCP server that subagents declare being shut down when one of\nthem finished, while other subagents or the session were still using it\n- Fixed Claude in Chrome staying \"not connected\" after a brief\nconnection problem, even though Chrome was open and signed in\n- Fixed terminal sessions on Amazon Bedrock (Mantle) started with no\nmodel selected ignoring a pinned Opus model, and still calling an\nunavailable default model after announcing a fallback\n- Fixed the rest of what you were typing being lost when a plan arrived\nin fullscreen mode\n- Fixed claude.ai connectors with different names being dropped when\nthey share a server URL\n([#&#8203;101856](https://redirect.github.com/anthropics/claude-code/issues/101856))\n- Fixed plugins going missing from the installed list when several\n`claude plugin` commands ran at the same time\n- Fixed task dependencies and metadata being lost when several task\nupdates ran at the same time\n- Fixed incomplete backups of `~/.claude.json` being kept, and\ndisplacing good ones, when the disk was full\n- Fixed a long pause in Code Mode after code that read hundreds of files\nin projects with path-scoped rules or Read deny rules\n- Fixed the built-in chart tool failing when Claude called it in Code\nMode\n- Fixed Code Mode ignoring an MCP tool's request to end the turn from a\nscript in auto and bypass permissions modes\n- Fixed Code Mode in auto mode dropping earlier thinking and rewriting\nthe prompt cache when a mod added a note after a script loaded a skill\n- Fixed Code Mode not restoring a file that a script had read after Esc\nand `/compact`\n- Fixed `/context` undercounting system tools in Code Mode before\nClaude's first reply\n- Fixed a stopped background subagent sometimes not staying stopped\n- Fixed Claude still waiting for a background agent that was stopped\njust as it finished, in sessions run by an app or the SDK\n- Fixed background sessions sometimes waking in their previous\npermission mode after approving a plan\n- Remote Control: Fixed the note about background agents ended by a Stop\nfrom a phone or the web showing in the terminal as if you had typed it\n- Remote Control: Fixed the mobile apps hiding the Diff and pull request\nbuttons, or showing a stopped session as working, after turning it on\nmid-conversation\n- Fixed environment variables written by a SessionStart hook being lost\nwith `claude -p --continue`\n- Fixed `claude -p` exiting 0 with no message when its output went to a\nfile on a full disk: it now prints an error and exits 1, though a full\nNFS export may go unnoticed\n- Fixed the system prompt keeping the earlier model's instructions when\nthe model was changed after `/context` but before the first message\n- Fixed Claude sometimes replying to its commit attribution reminder and\nending the turn early after the model changed mid-turn; it can still\nhappen where managed settings set the PR attribution line\n- Fixed Esc not ending an LSP tool call that was waiting for a slow or\nstuck language server\n- Fixed LSP tool calls and diagnostics failing when several calls or\nedits arrived while a language server was still starting\n- Fixed `/mcp` listing plugin servers as built-in: they now stand under\n\"Plugin MCPs\", `--mcp-config` and built-in servers under \"Other MCPs\",\nand a server's page names its plugin\n- Fixed an \"MCP server blocked by enterprise policy: easel\" warning\nshowing at every start when an MCP allowlist or denylist excludes the\nbuilt-in chart tool, which stays blocked\n- Fixed `/stats` counting new activity in UTC days instead of your local\ntime zone\n- Fixed `/ultrareview` failing or reviewing the wrong code after the\nshell moved into another repository: it now stops and names both folders\n- Fixed Grep reporting no matches when the pattern held a line break\nwithout multiline mode; it now reports the rejected pattern\n- Fixed Jupyter notebooks saved with a byte order mark being reported as\ninvalid JSON by the Read and NotebookEdit tools\n- Fixed link reference definitions being dropped from CLAUDE.md and\nmemory files that contain an HTML comment\n- Fixed running Monitors keeping the earlier conversation in memory\nuntil they end\n- Fixed some Claude Desktop sessions on third-party providers, other\nthan scheduled tasks, ending a turn wi\n\n> [!IMPORTANT]\n> ✂ PR body was truncated to here.\n\nCo-authored-by: laurigates-renovate[bot] <293328251+laurigates-renovate[bot]@users.noreply.github.com>",
          "timestamp": "2026-11-29T10:37:34Z",
          "tree_id": "c2c7754bacc47d91a43e6e7cd64ee4519925a89c",
          "url": "https://github.com/laurigates/dotfiles/commit/a99ba2e194591ef7dd2cf2c735fc1b19176a2720"
        },
        "date": 1795948696416,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09564636633333334,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0012260826,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.0010195798000000001,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.008743338200000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4d11ddabb2d16fc6f06793773e83d8f4e9ee9c0b",
          "message": "feat(scripts): codify per-machine cleanups as traceable migrations (#671)\n\nSteps that `chezmoi apply` cannot do (deleting a target chezmoi now\nignores, uninstalling a tool dropped from an install list, unloading a\nretired LaunchAgent) lived only as \"on each machine, run ...\" lines in PR\nbodies and issues, and were lost.\n\nmigrations/ holds one script per step, YYYY-MM-DD-<slug>.sh, with a header\nnaming its commit(s), issue/PR refs, OS scope and an expiry six months out,\nand a read-only check / idempotent apply interface (helpers in lib.sh).\n`just migrations` lists what is pending on this machine; `just migrate`\ndescribes each and prompts y (apply, record), n (decline, never ask again)\nor s (ask next time). The record lives in\n~/.local/state/dotfiles/migrations.tsv. A run_after_ script prints one line\nafter every apply while anything is pending. An expired migration is never\noffered, and tests/test-migrations.sh fails until it is deleted.\n\nSeeded from #442 and #543 and backfilled from per-machine steps in\ndotfiles and repos-claude-config: kitty-show-image skill (#575),\ntelegram-send (#605), pal-mcp-server (#658), vectorcode (#402), the fnox\nmove (#649), and the retired routine LaunchAgents\n(repos-claude-config#185, #153).\n\nReview fixes: runs under macOS bash 3.2 (the macOS job runs the test under\n/bin/bash); a partial removal, failed bootout or unexpected mise status\nfails apply instead of being recorded; ~/nixos is removed only when every\nfile in it is identical to the repo's nixos/ copy.\n\nRefs #442, #543, #575, #658, #649, #597, #670\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD9AMQbExFbyohSqbdvQ",
          "timestamp": "2026-11-29T10:59:50Z",
          "tree_id": "391f4fee1c27a48eb87402927b144f0f35672f0d",
          "url": "https://github.com/laurigates/dotfiles/commit/4d11ddabb2d16fc6f06793773e83d8f4e9ee9c0b"
        },
        "date": 1795950047103,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.1339525196666667,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0015594932000000002,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.001306332,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.011030238600000002,
            "unit": "s"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "committer": {
            "email": "lauri.gates@gmail.com",
            "name": "Lauri Gates",
            "username": "laurigates"
          },
          "distinct": true,
          "id": "ccb91163c32522993f5f6920c4f36ad2f60232b6",
          "message": "feat(scripts): add migration uninstalling the global palaver-mcp-server\n\nThe previous commit drops it from the uv tool list, but the install loop only adds tools, so machines that had it keep it until removed.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01JkCD9AVAQeZVWZkzoLVz8M",
          "timestamp": "2026-11-30T11:23:11+02:00",
          "tree_id": "d5ba01c39c0e6ae9c4d96cb78f7ba06b24c327b2",
          "url": "https://github.com/laurigates/dotfiles/commit/ccb91163c32522993f5f6920c4f36ad2f60232b6"
        },
        "date": 1796030634318,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "chezmoi apply --dry-run",
            "value": 0.09871549533333335,
            "unit": "s"
          },
          {
            "name": "zsh startup",
            "value": 0.0013762226,
            "unit": "s"
          },
          {
            "name": "bash startup",
            "value": 0.001128497,
            "unit": "s"
          },
          {
            "name": "nvim startup",
            "value": 0.0098694894,
            "unit": "s"
          }
        ]
      }
    ]
  }
}