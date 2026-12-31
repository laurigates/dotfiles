# Pop!_OS boot: rEFInd entry and initramfs compression

Boot setup of the Pop!_OS workstation (`pop-os`: Pop!_OS 22.04, XFS root
without a separate `/boot`, ESP at `/boot/efi`). The files live in `/etc` and on
the ESP, outside chezmoi's `$HOME` scope, so they are described here and changed
by hand.

**Status:** both changes were applied on 2026-12-29. As of 2026-12-31 the
machine has not been rebooted, so neither is verified by a boot. See
[Verify after a reboot](#verify-after-a-reboot).

## rEFInd dropped to an initramfs prompt

Booting Pop!_OS from rEFInd ended at `(initramfs)`; systemd-boot worked.

- `/boot` is on XFS. rEFInd 0.13.2 ships no XFS driver, so it never reads
  `/boot/refind_linux.conf`, which has the correct `root=`.
- rEFInd can read the kernel copy that `kernelstub` keeps on the ESP in
  `EFI/Pop_OS-<root UUID>/`, but there is no `refind_linux.conf` there. The
  kernel then starts without the right `root=`, and the initramfs cannot find
  the root filesystem.

This is inferred from the files and rEFInd's documentation. The text above the
prompt was not captured.

### Fix

Appended to `/boot/efi/EFI/refind/refind.conf`:

```
dont_scan_dirs + EFI/Pop_OS-<root UUID>

menuentry "Pop!_OS" {
    icon    /EFI/refind/icons/os_linux.png
    loader  /EFI/Pop_OS-<root UUID>/vmlinuz.efi
    initrd  /EFI/Pop_OS-<root UUID>/initrd.img
    options "root=UUID=<root UUID> ro quiet loglevel=0 systemd.show_status=false splash nvidia-drm.modeset=1"
    submenuentry "Previous kernel" {
        loader /EFI/Pop_OS-<root UUID>/vmlinuz-previous.efi
        initrd /EFI/Pop_OS-<root UUID>/initrd.img-previous
    }
}
```

- `dont_scan_dirs` hides the auto-detected entry that fails.
- `kernelstub` reuses these filenames, so the entry needs no edit after a kernel
  update.
- Kernel options are copied, not shared. After changing them with `kernelstub`,
  change them here too.
- Read the root UUID from `/etc/fstab`, and the options from
  `/boot/efi/loader/entries/Pop_OS-current.conf` (needs root).

The alternative is an XFS driver from
[efifs](https://github.com/pbatard/efifs) in `EFI/refind/drivers_x64/`. It would
list every kernel in `/boot`, but it adds a third-party driver to the boot path.

### Undo or recover

- A timestamped backup, `refind.conf.bak-*`, is next to `refind.conf`. Copy it
  back to undo the change.
- If rEFInd's entry fails, pick "Pop!_OS 22.04 LTS" (systemd-boot) in the
  firmware boot menu. Its old-kernel entry still has an `xz` initramfs, until
  that image is next rebuilt.

## initramfs: xz to zstd

`COMPRESS=xz` was set in `/etc/initramfs-tools/initramfs.conf`. An override
replaces it without editing the package's file:

```
echo COMPRESS=zstd | sudo tee /etc/initramfs-tools/conf.d/compress && sudo update-initramfs -u -k "$(uname -r)"
```

To undo it, delete `/etc/initramfs-tools/conf.d/compress` and run
`update-initramfs` again.

Trial images for kernel 7.2.15 on 2026-12-29, unpacked to disk once each with
`unmkinitramfs`. This compares the formats; it is not the kernel's own unpack
time:

| Image | Size | Unpack |
|---|---|---|
| `MODULES=most`, `xz` (before) | 168 MiB | 12.7 s |
| `MODULES=most`, `zstd` | 221 MiB | 3.9 s |
| `MODULES=dep`, `zstd` | 237 MiB | 3.4 s |

`MODULES=dep` is larger because it pulls in the NVIDIA GSP firmware, so
`MODULES=most` stays. The ESP holds two initramfs images and had 526 MiB free
after the switch; check `df -h /boot/efi` if images grow.

**Booting without an initramfs** needs a custom kernel: `CONFIG_BLK_DEV_NVME`
and `CONFIG_XFS_FS` are modules in Pop's kernel, so it cannot mount root by
itself.

## Boot times

[`boot-times`](../../dot_local/bin/executable_boot-times) prints the phases of
recent boots. Extra arguments are searched for in each boot's kernel log:

```
boot-times 10 CSR8510
```

Before the changes, in seconds:

| Boot | Firmware | Loader | Kernel | Userspace | CSR8510 dongle |
|---|---|---|---|---|---|
| 2026-11-14 | 20.7 | 1.1 | 12.1 | 7.2 | no |
| 2026-12-26 | 27.0 | 1.1 | 12.0 | 13.1 | yes |
| 2026-12-27 | 29.7 | 1.1 | 12.1 | 13.3 | yes |
| 2026-12-29 | 30.0 | 1.1 | 12.1 | 13.1 | yes |

- **Kernel:** 5.7 s of it is one gap in the kernel log that ends at `Freeing
  initrd memory`, attributed to `xz` unpacking. The estimated saving from `zstd`
  is about 4 s.
- **Firmware:** the 6–9 s increase coincides with a CSR8510 Bluetooth dongle.
  The cause is not established. Linux detects the dongle in about 0.16 s without
  USB errors, and the first slow boot came six weeks after the last fast one, so
  a BIOS setting is also possible.
- **Userspace:** `gdm.service` was active about 2 s into this phase on
  2026-12-29. Later services lengthen the total without delaying the login
  screen.

## Verify after a reboot

1. Shut down, unplug the Bluetooth dongle, and start "Pop!_OS" from rEFInd.
2. Run `boot-times 3 CSR8510`. `kernel` should be about 8 s. `firmware` near
   21 s points to the dongle; 27–30 s rules it out.
3. rEFInd starts the kernel without systemd-boot, so `firmware` and `loader` may
   be blank, or `loader` may include time in the rEFInd menu. If so, take those
   numbers from a systemd-boot start.
4. Update the status and the table above.
