# Connect the phone and this computer (optional)

Opened from [../SKILL.md](../SKILL.md) Step 4, only after the reader said yes to 「要不要我一步步帶你把手機和這台電腦連起來？」.

In the tutorial's words, the device you hold is 「手上這台」 (here, the phone), and the device you connect to is 「要連的那台」 (this computer).

**Consent.** Every item marked **[同意點]** below changes something. Before each one, follow "How to ask before any change" in [../SKILL.md](../SKILL.md): say what changes, why, the worst case and how to recover, show the command, then wait for an explicit yes **for that item only**. The reader's 「好」 to pairing is not a yes to any item. Never ask about two items at once. If the reader says no to an item, skip it, put it on the "skipped by the reader" list, and continue only with what does not depend on it.

**Lock-out safeguards** (SKILL.md) apply before every change in parts D, E and F.

## Part A — Tailscale on both devices

Explain: Tailscale links your computer and phone into an encrypted private network. Both devices log in with **the same account**, and each gets a 100.x.y.z address.

1. **Computer.** If check 6 already found this computer connected with a 100.x.y.z address, this part is done. Otherwise:
   - **[同意點] Install Tailscale on the computer.** The reader installs it from tailscale.com, using the page for their system, and logs in. Do not run an installer or an install script for them.
   - Check its address with `tailscale ip -4` (read-only). On a Mac, this command exists only after the CLI integration is installed in the client's settings (Standalone version); otherwise the reader reads the address in the Tailscale app.
2. **Phone.** The reader installs the Tailscale app from the iOS or Android install page linked from tailscale.com, and logs in with **the same account**. iOS and Android have no Tailscale command line, so the phone's address is shown in the app, or on the Machines page of the admin console. The reader looks there; you do not open the admin console.
3. Confirm with the reader that both devices show up and that they know this computer's 100.x.y.z address.

## Part B — Keys: private key on the phone, public key on the computer

Explain: SSH login uses a pair of keys. The private key stays on the device you hold (the phone) and acts as the key. The public key goes on the computer you connect to, as the lock, in `~/.ssh/authorized_keys` (the list of public keys allowed to log in). The lock opens only for its matching key. Use one key per device: do not copy this computer's private key, or any other device's, to the phone. Give the phone's private key a passphrase (an extra password on the private key file). Note that the passphrase is not the computer's login password.

1. **Is SSH running on this computer?** Use check 2. If `sshd` is not running, or that is 「不確定」, say that the tutorial does not cover turning on the SSH service on this computer. The reader should confirm how for their own system. Stop parts B to F until it is running.
2. **The phone app.** Say exactly this: the phone needs an app that can make SSH connections. The tutorial does not name one. Create the key by following that app's own instructions, set a passphrase if it offers one, and get the **public** key. Do not name an app, and do not describe any screen or step inside an app.
3. **Getting the public key to the computer.** The tutorial puts the public key on the computer with `ssh-copy-id` from the device you hold, while the computer still accepts its login password. Whether a phone app can do that depends on the app, and the tutorial does not say. The other way is to add the public key to `~/.ssh/authorized_keys` on this computer. To do that, the reader gets only the public key (the `.pub` text, which does not need to be kept secret) onto this computer, by whatever way they like, and saves it as a file. **Never the private key.** Then they tell you the path.
4. Check the file with read-only commands:
   - `ssh-keygen -l -f <公鑰檔>` shows its type and fingerprint. If it fails, the file may not be a public key: stop.
   - `grep -c 'PRIVATE KEY' <公鑰檔>` prints only a count. If it is not 0, the file looks like a private key. Stop, and ask the reader to delete that copy and send only the public key.
   - If the app shows a fingerprint, ask the reader to compare the two.
5. **[同意點] Add the phone's public key to `~/.ssh/authorized_keys`.** Do this before password login is turned off; that is the tutorial's order.
   - What changes: one line is appended to the file, one key per line. Use `>>` (append), never `>` (which would replace the whole file):

     ```
     cat <公鑰檔> >> ~/.ssh/authorized_keys
     ```

   - Why: so that the phone's key can log in.
   - Worst case: if the wrong key is added, whoever holds the matching private key can log in. That is why step 4 compares fingerprints.
   - Recover: delete that line.
   - If `~/.ssh` or `authorized_keys` does not exist yet, creating it is part of this change; say so. The tutorial does not cover file permissions. Do not run `chmod` or `chown` on `~/.ssh` yourself. If key login fails later, mention permissions as one possible cause for the reader to check themselves (「不確定」).

## Part C — Test key login from the phone (a second connection)

1. The window or session the reader is using now stays open (lock-out safeguard 1).
2. In the phone app, the reader connects to this computer's 100.x.y.z address with their login account and the phone's key. This is the reader's own connection, a second one. You do not connect to anything.
3. Ask: did it log in with the key? If not, stop here. Do not go on to part D. Go back over part B (fingerprint, the file it was added to, and permissions as 「不確定」).

## Part D — Turn off password login (the three lines)

Only if part C succeeded. On this computer, `/etc/ssh/sshd_config` needs admin rights (`sudo`). Give the reader each command to run, or run one only when they explicitly ask you to run that command.

1. **[同意點] Back up and edit `/etc/ssh/sshd_config`.**
   - What changes: the three lines become `PasswordAuthentication no`, `KbdInteractiveAuthentication no` and `PermitRootLogin no`. That turns off typed-password login, accepts keys only, and stops root from logging in directly.
   - Back up first, as part of this agreed step, for example: `sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.backup-<日期>`.
   - If any of these keywords is already in the file, or in a file it pulls in with `Include`, change that line; do not add a second copy, because the first value read wins. Show the reader which file and keyword (keyword lines only).
   - Worst case: locked out of SSH. Recover: the original connection is still open; put the backup back and have `sshd` reread its settings.
   - **Do not reload yet.**
2. **[同意點] Check the effective values:** `sudo sshd -T`, filtered to the three keywords. If they are not all `no`, find out which file sets them before going on.
3. **[同意點] Check the syntax:** `sudo sshd -t`. If it reports any error, stop, and offer to put the backup back (a separate yes).
4. Remind the reader: open another window, or use the phone, and confirm key login still works, with the original connection still open.
5. **[同意點] Have `sshd` reread its settings.** Tell the reader: 「依你的系統，用服務管理指令讓 sshd 重讀設定；不確定指令是什麼，就先問我或查系統文件。」 Do not guess the command or the service name. If you are not sure, ask the reader or check the system's documentation first. Never stop the service.
6. The reader connects again from the phone with the key, with the original connection still open, and confirms it works.

## Part E — Keep SSH on the private network (Linux), and limit the account

Explain: joining the private network does not close the other routes in. To make SSH use the private network only, Linux also needs `ListenAddress` and a firewall (part F).

**Mac:** the tutorial gives `ListenAddress` for Linux only. On a Mac this is 「不確定」. Say so, and skip `ListenAddress`.

1. **[同意點] `ListenAddress` (Linux).** Set it to this computer's Tailscale address from `tailscale ip -4`.
   - Back up first, as part of this agreed step. Follow the same rules as part D step 1, then steps 2 to 6 with `listenaddress` as the keyword. Each of those steps gets its own yes.
   - Worst case: with a wrong address, or if that address is not available, SSH may not be reachable from anywhere. Recover: keep the original connection open, or work at the computer itself; put the backup back and have `sshd` reread its settings.
   - After the reload, the reader connects from the phone to the 100.x.y.z address again.
2. **[同意點] `AllowUsers` (optional).** Set it to the account the reader logs in with, so only that account can log in.
   - Same backup, effective-value check, syntax check, second-connection test and separate reload yes as above.
   - Worst case: a typo means no account can log in. Recover as above.

## Part F — Firewall

Explain: a firewall blocks connections coming in. Set it to block incoming connections by default **only after** the route SSH uses has been allowed, or it can lock the reader out.

**Linux (`ufw`).** One **[同意點]** for each command, in this order:

1. Check that the original connection is still open (lock-out safeguard 1).
2. **[同意點]** `sudo ufw allow in on tailscale0`. This allows everything coming in over Tailscale; `tailscale0` is the name of Tailscale's network interface on Linux. To show the change without making it, run `sudo ufw --dry-run allow in on tailscale0` first.
3. Confirm with `sudo ufw status` (status only) that there is a line like `Anywhere on tailscale0 ALLOW IN Anywhere`. If not, stop.
4. **[同意點]** `sudo ufw default deny incoming`.
5. **[同意點]** `sudo ufw enable`. This turns the firewall on now and also at boot.
6. The reader connects from the phone over Tailscale again, with the original connection still open.

Worst case: incoming SSH is blocked. Recover: from the original connection, or at the computer itself, turn the firewall back off.

If there is no Tailscale on this computer, or the allow rule cannot be confirmed, do not run steps 4 and 5. Write 「不確定」. For `nft` or `iptables`, the tutorial gives no commands: do not guide changes there.

**Mac.** **[同意點] Turn on the application firewall.** The reader does it themselves, following Apple's instructions. Before they start, explain that the "Block all incoming connections" option blocks incoming connections and could also block SSH, so do not suggest it by default. Afterwards, the reader connects from the phone again.

## Finishing

- If it fits, add one sentence from the tutorial: 有工具可以讓寫程式的 AI（coding agent）在終端機裡一直跑，就算 SSH 斷線了也不會停，例如 herdr、hc。 Do not describe how to install or use them.
- Go back to [../SKILL.md](../SKILL.md) Step 5: the skipped list, the tutorial link and the subscribe line.
