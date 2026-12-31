# Debugging

## Debugging PATH

To see how the `PATH` variable is constructed, especially with `mise` integration:

```bash
zsh -x -c 'printenv PATH' 2>&1 | rg PATH
```
Or use `mise`'s built-in debugging:
```bash
mise doctor
mise exec -- zsh -x -c 'printenv PATH' 2>&1 | rg PATH
```


## Debugging Neovim Configuration

-   **Start Neovim in a clean state:**
    ```bash
    nvim --clean
    ```
    *(Note: Modern Neovim often doesn't require `-u init.lua` if `init.lua` is standard)*

-   **Debug LSP configuration:**
    ```
    :checkhealth vim.lsp
    :lua vim.cmd('edit ' .. vim.lsp.log.get_filename())
    :checkhealth
    ```
    *(Note: `:LspInfo` and `:LspLog` come from nvim-lspconfig, which this config does not install; use the built-in equivalents above.)*

## Debugging Zsh Completions

If completions are not working correctly:

```bash
rm -f ~/.zcompdump* # Remove existing dump files
exec zsh # Restart Zsh to regenerate completions
```

## Mouse Clicks Ignored in Every Window (GNOME on X11)

**Symptom:** a window looks frozen and ignores clicks, while the keyboard still
works. Click in a second app before killing the first one. If that app ignores
clicks too, the problem is GNOME Shell or the input device, not the app.

**Fix:** press `Alt+F2`, type `r`, press Enter. This restarts GNOME Shell and
keeps open apps running. It works only on X11; on Wayland, log out instead.

**Checks, if the restart does not help:**

```bash
echo "$XDG_SESSION_TYPE"                                   # x11 or wayland
xinput list                                                # is the mouse detected?
xinput query-state <id> | grep down                        # is a button stuck?
journalctl --user --since "30 min ago" | grep gnome-shell  # shell errors
```

**Seen on 2026-12-31** (Pop!_OS, GNOME Shell 42.9). Files (Nautilus) appeared
stuck, and killing and reopening it changed nothing: the new process was idle and
answered D-Bus pings. kitty ignored clicks too, and `xinput` showed no button
held down. Before the report, GNOME Shell had logged a burst of `Attempting to
call back into JSAPI during the sweeping phase of GC` errors naming the
`grab-op-end`, `position-changed` and `hide-tile-preview` signals. Restarting the
shell fixed it.

The root cause is unconfirmed. The signals suggest a window drag that did not
end cleanly. If it recurs, test without the `pop-shell` tiling extension:

```bash
gnome-extensions disable pop-shell@system76.com            # "enable" restores it
```
