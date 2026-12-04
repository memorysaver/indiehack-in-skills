# Guided setup, parts A–C: Tailscale, keys, first test

Opened from [../SKILL.md](../SKILL.md) Step 4. The tutorial uses two names: "the device you hold" (a phone or another computer) and "the computer you connect to" (usually this computer).

**Every [Consent point] is its own consent point,** even when the reader carries it out themselves. Before each one, follow "How to ask before any change" in [../SKILL.md](../SKILL.md): say what changes, why, the worst case and how to recover. Show the command or the action, then wait for an explicit yes **for that point only**. If the reader says no, skip it, note it, and continue only with what does not depend on it. † marks implementation choices that the sources do not cover (see [checks.md](checks.md)).

## Part A — Tailscale on both devices

Explain: Tailscale links your own devices into an encrypted private network. Only devices on that private network can talk to each other over it, so both devices must log in with **the same account**. Each device gets a Tailscale address in 100.64.0.0/10, written here as 100.x.y.z.

If check 6 already found this computer's address with `tailscale ip -4`, skip A1 and A2.

1. **[Consent point A1] Install Tailscale on this computer.** The reader downloads and installs the Tailscale client from tailscale.com themselves. You do not run an installer or an install script.
   - Worst case: none for SSH yet.
   - Undo: remove it following Tailscale's own instructions ("Look it up first").
2. **[Consent point A2] Log in on this computer.** The reader signs up or logs in, in the client.
3. Check (read-only): `tailscale ip -4` prints this computer's 100.x.y.z address. If there is no `tailscale` command: "Look it up first". On a Mac in particular, the reader can read the address in the Tailscale app.
4. **[Consent point A3] Install Tailscale on the device you hold** (the phone, or another computer), from tailscale.com.
5. **[Consent point A4] Log in on that device with the same account.**
6. Check: the reader confirms that device shows a 100.x.y.z address. On a phone, the reader looks in the Tailscale app (this skill's process rule; it uses no phone command line). You may run `tailscale status`, which gets the status of the connections to other Tailscale devices, but only to tell the reader whether it ran. Do not paste other devices' names or addresses, and do not read conclusions into it.

## Part B — Keys: one per device, with a passphrase

Explain: SSH login can use a key pair. The private key stays on the device you hold and is the key. The public key goes on the computer you connect to and is the lock, in `~/.ssh/authorized_keys` (one key per line). Each device gets its own key: never copy a private key from one device to another. The private key gets a passphrase (an extra password that encrypts the private part of the key file). The passphrase is not the computer's login password.

### B, when the device you hold is a computer

The reader runs these on that computer (it may be this one, if this computer is "the device you hold").

1. Look first (read-only): does check 3 (or the same check on that computer) show a key this device already uses? If it does, and it is this device's own key, skip to step 3.
2. **[Consent point B1] Create a key:**

   ```
   ssh-keygen -t ed25519 -C "<comment>"
   ```

   - `-t ed25519` chooses the key type. `-C` adds a comment; suggest one that tells the reader which device this is.
   - The reader runs it in their own terminal and types the passphrase there, never in the chat.
   - Worst case: if a key file of the same name already exists in `~/.ssh`, stop and let the reader pick another name. Never overwrite a key.
   - Undo: the new key is not used anywhere yet.
3. **[Consent point B2] Put the public key on the computer you connect to,** while that computer still accepts its login password:

   ```
   ssh-copy-id -i <public-key-file> <account>@<100.x.y.z>
   ```

   - `ssh-copy-id` logs in to the other machine, normally with its login password, so password login must still be on at that point. The reader runs it and types the login password in their own terminal.
   - `-i` means "use only the key(s) in this file". Point it at the `.pub` file.
   - Worst case: the wrong key is installed. Undo: remove that line from `authorized_keys` (see "Tidying `authorized_keys`" below: its safeguards and its own yes).
4. **[Consent point B3, only if the report found a key without a passphrase] Add a passphrase:** `ssh-keygen -p`. It asks for the private key file, the old passphrase, and the new one twice. The reader types them in their own terminal.
   - Worst case: the private part of the key is encrypted with the passphrase, so if it is forgotten, that key cannot be used. Undo: make a new key and put its public key on the machines again.
5. **[Consent point B4, Mac, optional] Let the keychain remember the passphrase:**

   ```
   ssh-add --apple-use-keychain ~/.ssh/id_ed25519
   ```

   This option is in Apple's standard `ssh-add`. It stores the passphrase in the keychain when the key is added to the ssh-agent. Use the reader's real key path; `id_ed25519` is the common default name.

### B, when the device you hold is a phone

1. **[Consent point B5] An SSH app on the phone.** Say exactly this: the phone needs an app that can make SSH connections, and the tutorial does not name one. The reader chooses and installs it. Do not name an app.
2. **Before creating the key: can the app protect it with a passphrase?** The private key must have a passphrase. Do not name an app or describe its screens. Ask the reader to check **that app's own documentation** and confirm that it can set a passphrase on the private key it creates. If the reader cannot confirm this, **stop the phone key steps here** (B6–B9). Record "phone key: not done (passphrase not confirmed)" on the skipped list, and do not say the key setup is finished.
3. **[Consent point B6] Create the phone's own key in that app, with a passphrase,** following the app's own instructions. The reader types the passphrase only in the app. Afterwards, the reader confirms that the passphrase was set. If they cannot, treat it as in step 2: stop and record it as not done.
4. **[Consent point B7] Get the phone's public key onto this computer.** Whether the app can do this itself, the sources do not say. Otherwise the reader moves **only the public key** to this computer by a way of their choosing, saves it as a file, and tells you the path. Never the private key.
5. Before anything is added, the reader must confirm the file:
   - The reader opens the file themselves (not in the chat). They confirm it holds exactly one key, the public key they copied from the app, and nothing else.
   - `ssh-keygen -l -f <public-key-file>` shows the fingerprint of a public key file. If the app shows a fingerprint, the reader compares the two.
   - These steps do not prove anything by themselves. If the reader cannot confirm the file, **stop**: add nothing.
   - **[Consent point B8, only if the reader finds a private key was copied]** The reader deletes that copy themselves. You do not delete files.
6. **[Consent point B9] Add the phone's public key to `~/.ssh/authorized_keys` on this computer.** Do this before password login is turned off.
   - As part of this step, back up `authorized_keys` if it exists, for example `cp ~/.ssh/authorized_keys ~/.ssh/authorized_keys.backup-<date>` (†).
   - Append, never replace: `cat <public-key-file> >> ~/.ssh/authorized_keys` (†; `>>` appends, `>` would replace the whole file).
   - If `~/.ssh` or `authorized_keys` does not exist yet, creating it is part of this change; say so. File permissions are not covered by the sources. Do not run `chmod` or `chown`. If key login fails later, permissions are one thing the reader may check ("Not sure").
   - Worst case: a wrong key added. Undo: restore the backup, or remove that line (its own yes).

### Tidying `authorized_keys` (only if the reader names it)

Removing a key can lock the reader out, so the lock-out safeguards in [../SKILL.md](../SKILL.md) apply here too.

1. **A confirmed way back in first (safeguard 1).** The reader confirms that they are at this computer, or that another connection is already open and stays open. If neither is confirmed, skip tidying entirely and record it as "skipped: no way back in".
2. **Keep a working key.** Before removing anything, the reader names the key they will use to test afterwards. It must not be a key that is about to be removed.
3. Show each line as type and comment only (check 3). The reader says which keys they no longer use.
4. **[Consent point B10] Remove one line.** Back up the file first, as part of this step (for example `cp ~/.ssh/authorized_keys ~/.ssh/authorized_keys.backup-<date>`, †). Remove only the line the reader picked, then show the type and comment of what remains. **Each line removed is its own yes.**
5. **Acceptance:** after each removal, the reader opens a **new** connection and logs in with the key named in step 2, with the original still open. If it fails, **[Consent point B11]** restore the backup (its own yes), and test again.
   - Worst case: a device that still needed that key can no longer log in. Undo: restore the backup.

## Part C — Test key login over a second connection

1. The window or connection the reader is using now stays open.
2. The reader opens a **second** connection to `<account>@<100.x.y.z>` and logs in with the key: from the other computer (`ssh <account>@<100.x.y.z>`), or from the phone app. This is the reader's own connection. You make no connection.
3. Ask: did key login succeed? If it did not, stop here. Do not go on to part D. Go back over part B (which key, which file it was added to, and permissions as "Not sure").

Next: [lockdown.md](lockdown.md), which is also not loaded on its own. The lock-out safeguards in [../SKILL.md](../SKILL.md) apply to every SSH or firewall change: tidying `authorized_keys` (above), parts D–G and Z, and updating OpenSSH (other-fixes.md J1).
