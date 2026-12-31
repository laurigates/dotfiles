# Platform Specific Notes

## zkbd Configuration

Run `zkbd` after installation to configure Zsh key bindings if needed.

## macOS Specific Notes

### Key Bindings

Ensure macOS key bindings are configured to allow focus switching between windows if desired.

### Jumping Between Words (Terminal)

To use `Ctrl+Left Arrow` and `Ctrl+Right Arrow` for word jumping in Zsh/terminal applications, you may need to disable the default macOS Mission Control shortcuts for these key combinations in System Settings > Keyboard > Keyboard Shortcuts > Mission Control.

![macOS ctrl+arrow shortcuts to disable](../images/macos_ctrlarrow.png)

### Touch ID for sudo

`/etc/pam.d/sudo_local` is outside chezmoi's reach (root-owned, under `/etc`), so
it is set up by hand. This machine uses
[macos-sudo-touchid-context](https://github.com/laurigates/macos-sudo-touchid-context)
instead of Apple's `pam_tid.so`: its Touch ID dialog names the command and the
process that asked (for example a background `brew upgrade` installing a cask
`.pkg`). Install with `just install` from a clone, with a root shell open: a
module named in `sudo_local` that fails to load locks sudo.

## Linux Specific Notes

### Mounting a VHDX Image

Attach the image with `qemu-nbd`, then mount its NTFS partition with the kernel
`ntfs3` driver. `uid`/`gid` make the files belong to the normal user. `qemu-nbd`
comes from Homebrew's `qemu`; `sudo` usually does not search Homebrew's
directory, hence the `$(command -v …)`.

Attach read-only and list the partitions:

```sh
sudo modprobe nbd max_part=16
sudo "$(command -v qemu-nbd)" -r -f vhdx -c /dev/nbd0 /path/to/image.vhdx
lsblk -f /dev/nbd0
```

Mount the data partition. On a GPT disk made by Windows it is often `p2`, after
the Microsoft reserved partition:

```sh
sudo mkdir -p /mnt/vhdx
sudo mount -t ntfs3 -o ro,uid=$(id -u),gid=$(id -g) /dev/nbd0p2 /mnt/vhdx
```

Detach before moving the image or unmounting the disk it is on:

```sh
sudo umount /mnt/vhdx
sudo "$(command -v qemu-nbd)" -d /dev/nbd0
```

- The mount does not survive a reboot.
- To write, drop `-r` and use `rw` instead of `ro`. Nothing else may have the
  image open. If the volume is reported dirty, run `chkdsk` from Windows instead
  of forcing the mount.
- `guestmount` can do this without root in principle, but libguestfs failed here
  as a normal user, probably because `/boot/vmlinuz-*` is readable only by root.

The read-only attach and mount were checked on 2026-12-31 (kernel 7.2.15, 250 GB
image). Detaching and writing were not.
