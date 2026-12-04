# Guided setup, parts D–G and Z: password login, ListenAddress, AllowUsers, firewall

Opened from [../SKILL.md](../SKILL.md) Step 4. Every part here changes SSH or the firewall, so **all six lock-out safeguards in SKILL.md apply**. (They also apply to removing a line from `authorized_keys`, guided-setup.md B10, and to updating OpenSSH, other-fixes.md J1.) Before each part, the reader must have confirmed a way back in: they are at this computer, or another connection is already open and stays open. Without it, skip parts D–G and Z, and list them as "skipped: no way back in".

Every **[Consent point]** gets its own explanation (what, why, worst case, recovery) and its own explicit yes. `sudo` commands: the reader runs them, or you run one only when they explicitly ask you to run that command. † marks implementation choices that the sources do not cover.

## Before every SSH settings edit: effective value, then which file

This shared procedure runs before **every** edit in parts D, E and F, even when a part is done on its own (for example, part E without part D). `sshd_config` can pull in other files with `Include`, and for each keyword the first value read is the one used. So the line to change may not be in `/etc/ssh/sshd_config`.

0. **[Consent point] Read the effective value of each keyword this edit will change:** `sudo sshd -T`, filtered to those keywords only (the filter is †). `sudo` means the reader runs it, or you run it only when they explicitly ask you to run that command. Show the reader the value(s) and have them confirm, in their own words, what they see and what they want it changed to. If the effective value cannot be read, say "Not sure" and do not edit.
1. **[Consent point] Read where the keyword is set.** Reading files under `/etc/ssh/` may need `sudo`.
   - In `/etc/ssh/sshd_config`, find `Include` lines. Files without an absolute path are in `/etc/ssh`, and wildcards are expanded in lexical order. List the files they name (paths only).
   - In the main file and every included file, find non-comment lines with the keyword. Show **path, keyword and value only** (†).
   - Note any `Match` line. Keywords after a `Match` line belong to a conditional block that can override the global settings for some connections.
2. **Pick the target, with the reader:**
   - If the keyword is set somewhere with the wrong value, the target is **each file** that sets it outside a `Match` block. Change the existing line; do not add a second copy. Edit one file per yes.
   - If the keyword is set nowhere, the target is `/etc/ssh/sshd_config`: add one line, **before** any `Match` line.
   - If a value sits inside a `Match` block, or anything is unclear, say "Not sure" and ask the reader before editing.
3. **Back up the target file itself** as part of that file's agreed edit. For example (†): `sudo cp <file> /etc/ssh/<file-name>.backup-<date>`. Make sure the backup's name does **not** match any `Include` wildcard, so that it is never read as settings. If you are not sure, ask the reader. Recovery always means copying **that** backup back over **that** file.

## Part D — Turn off password login

**Before starting:** a confirmed way back in (safeguard 1), and part C succeeded: key login over a second connection worked.

Explain: three keywords set to `no` stop typed-password login and stop root from logging in directly:

```
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
```

`PasswordAuthentication` controls password authentication, and `KbdInteractiveAuthentication` controls keyboard-interactive authentication. Both default to yes. `PermitRootLogin no` means root is not allowed to log in.

1. **[Consent point D1]** Run "Before every SSH settings edit" step 0 for the three keywords: read their effective values and have the reader confirm them.
2. Run steps 1–3 of that procedure for these three keywords.
3. **[Consent point D2] For one target file: back it up and edit it.** List exactly which lines in that file will change. Repeat D2 for the next file, with a new yes.
4. **[Consent point D3] Syntax check:** `sudo sshd -t`. If it reports an error, stop. Offer to restore the backup(s), each as its own yes.
5. **[Consent point D4] Acceptance check:** `sudo sshd -T`, filtered. It must show `passwordauthentication no`, `kbdinteractiveauthentication no` and `permitrootlogin no`. If any other value shows, do not reread yet; go back to "Before every SSH settings edit".
6. **[Consent point D5] Have sshd reread its settings.** Say: "Use your system's service-management command to have sshd reread its settings. If you are not sure which command, ask me first or check your system's documentation." Do not guess the command or the service name. `sshd` rereads its configuration file when it receives SIGHUP. If you cannot tell which system command does that on this computer, mark it "Look it up first" and ask the reader. Never stop the service.
7. The reader opens a **new** connection and logs in with the key, with the original still open. If it fails: from the original connection, or at the computer, restore the backup(s) (own yes), run `sshd -t` (own yes), and reread (own yes).

Worst case: locked out of SSH. Recovery: the original connection, or the computer itself, plus the backup of each file changed.

## Part E — `ListenAddress` on the Tailscale address (Linux, optional tightening)

Explain: `ListenAddress` sets the local addresses `sshd` listens on. By default it listens on all local addresses. Setting it to this computer's Tailscale address makes SSH wait for connections on the private network only. Joining Tailscale alone does not do this.

**Mac:** the tutorial gives this for Linux only. On a Mac it is "Not sure": say so and skip part E.

**Before starting:** safeguard 1. Tailscale must be running, and `tailscale ip -4` must print this computer's address (read-only). The reader confirms that this is the address to use. The sources do not say what `sshd` does if that address is not available (for example, if Tailscale is not up). Do not claim an outcome; check first and test afterwards.

1. Run "Before every SSH settings edit" for `ListenAddress`: step 0 (read its effective value with `sudo sshd -T`, reader confirms), then steps 1–3.
2. **[Consent point E1] Back up and edit one target file:** `ListenAddress <100.x.y.z>` (the confirmed address). Remove or change other `ListenAddress` lines only as listed and agreed in this step.
3. **[Consent point E2]** `sudo sshd -t`. On error, stop and offer a restore.
4. **[Consent point E3] Acceptance check:** `sudo sshd -T`, filtered to `listenaddress`. It must show the confirmed Tailscale address and no other address. The exact display format (for example, whether a port is shown with it) is not in the sources. If unsure, show the reader just the `listenaddress` lines.
5. **[Consent point E4] Have sshd reread its settings** (same wording as D5).
6. The reader opens a new connection to `<account>@<100.x.y.z>` and logs in, with the original still open. If it fails, restore and reread (each its own yes).
7. **After any restart of this computer:** first confirm Tailscale is connected (`tailscale ip -4` prints the address), then test SSH from a second connection. Restarting the computer to test is itself a change: **[Consent point E5]**, only if the reader is at the computer.

Worst case: SSH not reachable the way the reader expects. Recovery: the original connection, or the computer itself, plus the backup.

## Part F — `AllowUsers` (optional tightening)

Explain: if `AllowUsers` is set, login is allowed only for user names that match it. By default, all users may log in.

1. The reader states the account they log in with. Do not guess it.
2. Run "Before every SSH settings edit" for `AllowUsers`: step 0 (read its effective value with `sudo sshd -T`, reader confirms), then steps 1–3.
3. **[Consent point F1] Back up and edit one target file:** `AllowUsers <account>`.
4. **[Consent point F2]** `sudo sshd -t`.
5. **[Consent point F3] Acceptance check:** `sudo sshd -T`, filtered to `allowusers`. It must show exactly the account(s) the reader confirmed.
6. **[Consent point F4] Have sshd reread its settings** (same wording as D5).
7. The reader opens a new connection with that account and the key, with the original still open.

Worst case: a typo stops that account logging in. Recovery: as in part E.

## Part G — Firewall

### Linux (`ufw`)

Explain: `ufw` is Ubuntu's default firewall tool, and it is disabled by default. Setting the default for incoming traffic to deny blocks connections coming in that no rule allows. So the route SSH uses (Tailscale's interface, `tailscale0`) must be allowed **first**. Changing the default policy does not move existing rules for you; the `ufw` manual says they have to be migrated manually. Where `--dry-run` is available, preview first: it does not modify anything, it just shows the changes.

1. **[Consent point G1]** Look at the current state: `sudo ufw status verbose`. Write down the current defaults and rules (names only) for recovery.
2. **[Consent point G2]** Preview: `sudo ufw --dry-run allow in on tailscale0`.
3. **[Consent point G3]** Allow Tailscale's interface: `sudo ufw allow in on tailscale0`.
4. **[Consent point G4] Acceptance check:** `sudo ufw status verbose` must list a rule like `Anywhere on tailscale0 ALLOW IN Anywhere`. **If it does not, for any reason, stop.** Write "Not sure" and do not go on to G5–G8. Do not reason around it.
5. **[Consent point G5]** Preview: `sudo ufw --dry-run default deny incoming`.
6. **[Consent point G6]** `sudo ufw default deny incoming`.
7. **[Consent point G7]** Preview: `sudo ufw --dry-run enable`.
8. **[Consent point G8]** `sudo ufw enable`. This reloads the firewall and turns it on at boot as well.
9. The reader opens a new SSH connection to the Tailscale address, with the original still open.

Worst case: the firewall blocks the SSH the reader relies on. Recovery: from the original connection, or at the computer, put the default back to the value written down in G1 (`default allow|deny|reject` in the manual). How to turn `ufw` off is not in the sources: "Look it up first".

For `nft` or `iptables`, the sources give no commands: do not guide changes there.

### Mac

1. Explain the Apple settings in Apple's own words. "Turn on Firewall" turns the firewall on. The option "Block all incoming connections" is described by Apple as "Prevent incoming connections to nonessential services and apps." Whether SSH counts as nonessential, the sources do not say. Turning on the Mac firewall is **not** the same as "only Tailscale can come in".
2. **[Consent point G9] Turn on the firewall.** The reader does it, following Apple's own page (https://support.apple.com/guide/mac-help/block-connections-to-your-mac-with-a-firewall-mh34041/mac). Where the setting sits may differ between macOS versions, so go by that page and do not describe the screens. Afterwards, the reader tests SSH from a second connection.
3. Do not suggest "Block all incoming connections" by default. If the reader wants it anyway, it is a separate **[Consent point G10]**, after safeguard 1. Remind them first that it might affect SSH, then have them test SSH from a second connection, with the original still open.
4. **[Consent point G11] If SSH stops working after G10:** propose putting back exactly one value: "Block all incoming connections" off again, with the firewall itself left on as in G9. Explain what will change, then wait for an explicit yes. The reader does it, from the original connection or at the computer, following Apple's page. Then they test SSH from a new connection.

## Part Z — Last of all: SSH only over Tailscale (Linux `ufw`, optional)

Tailscale's guide to securing a Linux server shows a final step. In **its example**, the rules were cleaned up so that, after every `22/tcp` rule was deleted, only the "Anywhere on tailscale0" rule remained, and so SSH could happen only over Tailscale. That result holds on this computer **only if** its rules match that example. If any other remaining rule still lets SSH in, deleting `22/tcp` does not make SSH Tailscale-only. So check first, and describe the effect conditionally.

Do this **only** if all of these are true:

- every other change the reader wanted is finished;
- `sudo ufw status verbose` shows `22/tcp` rules and the `tailscale0` rule;
- **rule check:** list every rule from `sudo ufw status verbose` (rules only, †). Compare with Tailscale's example: apart from the `22/tcp` rules and the `tailscale0` rule, is there any rule whose effect on SSH you cannot tell? If so, write "Not sure" and tell the reader that deleting `22/tcp` may **not** leave SSH reachable only over Tailscale. The reader may still choose Z, but you make no "Tailscale-only" claim, and you do not add more delete commands of your own;
- after part G, the reader has logged in over SSH **to the Tailscale address from a second connection**;
- safeguard 1 still holds (they are at the computer, or the original connection is open);
- the reader gives a **fresh, explicit yes** to this step after hearing the worst case.

1. **[Consent point Z1]** Preview: `sudo ufw --dry-run delete 22/tcp` (written as in Tailscale's guide). If it reports an error, stop; do not rewrite the command yourself.
2. **[Consent point Z2]** `sudo ufw delete 22/tcp`.
3. **[Consent point Z3]** `sudo ufw status verbose`: list what remains. Report "only the `tailscale0` rule remains" only if that is what you see. If other rules remain whose effect on SSH you cannot tell, report "Not sure" for "SSH only over Tailscale".
4. The reader tests SSH to the Tailscale address from a new connection, with the original still open.

Worst case: where no other rule allows it, SSH from ordinary networks stops working (that is the aim), and if Tailscale is not connected, SSH cannot be reached that way. Recovery: at the computer, or from the original connection, add a `22/tcp` rule again. The exact form is not in the sources: "Look it up first", in the `ufw` manual.

**Order:** after part G, do any parts H–J the reader named ([other-fixes.md](other-fixes.md)). Do part Z only after those, as the very last change. Then go to SKILL.md Step 5.
