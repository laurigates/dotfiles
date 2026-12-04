---
reviewed: 2026-12-04
---

# Check the Chrome Profile Before Acting in the Browser

Several Chrome profiles can run the Claude extension at once, each signed into
a different account. The extension names them "Browser 1", "Browser 2", not by
profile, and a page cannot see which profile it runs in. Acting in the wrong
profile reads or changes the wrong account.

Before the first navigate, click, type or script call of a browser task, and
again after any `select_browser` or `switch_browser`:

1. Call `list_connected_browsers` and take the `deviceId` marked `inUse`.
2. Run `chrome-profile <deviceId>`. It prints the profile name and the account
   signed into it, read from Chrome's own profile files.
3. Check the account against the task: work for Forum Virium Helsinki needs the
   `FVH` profile (forumvirium.fi), personal work the `Personal` profile.
4. If it does not match, `select_browser` the other `deviceId` and check again.
   If `chrome-profile` fails, ask Lauri which browser to use; do not guess.

Name the profile and account in the reply when the task touches an account.

Evidence (2026-12-04): a Cloud Billing report opened in the Personal profile
returned "You need additional access" for the FVH billing account. Both
browsers report the same Chrome version and window, so only the profile files
tell them apart.
