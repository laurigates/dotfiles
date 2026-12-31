# Scheduled Work — Prefer Claude Code's Schedulers Over LaunchAgents

Before adding a scheduled job (LaunchAgent, systemd timer, cron entry, Task
Scheduler job), or when touching an existing OS-level one, pick the substrate
from the ordered table in `~/.local/share/chezmoi/docs/scheduled-work.md`:
Claude Code routines first, an OS scheduler last.

**Claude creates routines itself** with the `schedule` skill once Lauri
approves; do not hand Lauri the steps or a claude.ai link.
