# Report template

Opened from [../SKILL.md](../SKILL.md) Step 2. Write in the reader's language, in plain words and short sentences. Translate the headings and markers (Not sure, Check first) into that language, and keep command names, file paths and keyword names exactly as they are. Explain each term the first time ([glossary.md](glossary.md)).

**Never include:** environment-variable values, file contents, private key contents, or full command output. Names, paths, key types, fingerprints, comments and conclusions are fine. If the reader may share the report, remind them to replace real host names, addresses, account names and key names with placeholders first.

## Certainty and priority are two separate things

- **Confirmed:** read directly, for example from `sshd -T`, or from a key that opened with an empty passphrase. Only confirmed items go under "Problems".
- **Not confirmed ("Not sure"):** the value could not be read, came only from the files without `sshd -T`, is a documented default, or rests on a † result alone. These go under "Check first". You may say one is worth confirming first, but you still write "Not sure", and you do not suggest the fix as if the problem were real.
- A secret-looking variable name, or a file that *may* hold a secret, stays "Not sure" until the reader confirms that a real secret was stored there. Suggest rotating (replacing) a secret only after that confirmation.

## Layout (in this order)

```
## In one sentence
[One sentence. For example: "SSH is bound to 0.0.0.0 right now, and sshd -T confirms that a typed login password still gets in. Deal with this first." Or: "No problem was confirmed that needs fixing right away, but three items need checking first."]

## Check first (Not sure)
- [Item]: [why it could not be seen] — [how to confirm: for example, run `sudo sshd -T | grep …` in your own terminal]

## Steps not run
- Need sudo, and you decide whether to run them yourself: [check number] [command]. If it asks you for a password, type it in the terminal. Do not paste it into the chat.
- Skipped at your request: [item]

## Problems (confirmed, worst first)
### 1. [High / Medium / Low] [the problem, in one plain sentence]
- How it was confirmed: [for example, the effective value from sshd -T]
- Why it matters: [one sentence]
- Suggested fix: [one concrete fix, picked from the table below] (only a suggestion; I will not apply it)
- Worst case: [one sentence]
- How to recover: [one sentence]
- [If it touches SSH settings or the firewall: the lock-out safeguards that come first, see below]

## No problem found
- [Item]: [one-sentence conclusion]
```

Order problems worst first, and leave out empty levels. Then go straight to [../SKILL.md](../SKILL.md) Step 3 and ask the one-time question. Do not wait for the reader to name a fix first.

## Severity guide (for confirmed problems)

A guide only; give one sentence of reasoning each time.

- **High (do first):** a way in that others may reach directly. For example, `sshd` bound to `0.0.0.0` with password login confirmed on, or root login confirmed allowed. Or another program bound to `0.0.0.0` whose settings show no authentication.
- **Medium:** something that lets damage spread if one device is broken into. For example, a private key confirmed to have no passphrase, unrecognised keys or `.bak` files in `authorized_keys`, or a secret the reader confirms is stored in an environment variable or a file.
- **Low (tightening):** `AllowUsers` not set, `ListenAddress` not on the Tailscale address, a firewall that is off, or an older OpenSSH version.

## Fixes you may suggest

Suggest only these. Each one waits for the reader to name it. Then it goes through the lock-out safeguards (if it can affect SSH access or the firewall, including removing `authorized_keys` lines and updating OpenSSH) and the consent steps in [../SKILL.md](../SKILL.md). The guided step is in the file named.

| Confirmed finding | Suggested fix | Worst case | How to recover | Guided in |
|---|---|---|---|---|
| A program bound to `0.0.0.0` | If only this computer uses it, bind it to `127.0.0.1`. If other devices of yours need it, bind it to this computer's Tailscale address. How to change a program's binding depends on that program: "Look it up first", the reader decides | Devices that used it can no longer reach it | Change the binding back | other-fixes.md H |
| Password login confirmed on, or root login confirmed allowed | Set `PasswordAuthentication no`, `KbdInteractiveAuthentication no` and `PermitRootLogin no`. Change the existing line wherever it is set, including `Include`d files; do not add a second copy. **Before turning off password login, confirm key login over a second connection, with the original kept open.** Then `sshd -t`, then have `sshd` reread its settings | Locked out of SSH | The original connection; restore the backup of the file you changed; reread | lockdown.md D |
| `ListenAddress` not on the Tailscale address (Linux) | Set it to the address from `tailscale ip -4`, after confirming Tailscale is running. Mac: not covered, "Not sure" | SSH not reachable the way the reader expects | Same as above | lockdown.md E |
| `AllowUsers` not set | Set it to the account the reader logs in with | A typo can stop that account logging in | Same as above | lockdown.md F |
| Firewall off | Linux `ufw`: allow `tailscale0` first, confirm with `ufw status`, then `default deny incoming`, then `enable`. Mac: turn on the firewall following Apple's instructions | The firewall blocks the SSH you rely on | The original connection, or at the computer; undo the last firewall step | lockdown.md G |
| Private key confirmed without a passphrase | `ssh-keygen -p`, typed by the reader in their own terminal. On a Mac, optionally `ssh-add --apple-use-keychain` to keep the passphrase in the keychain | A forgotten passphrase leaves that key unusable | Make a new key and put its public key on the machines again | guided-setup.md B |
| Several devices sharing one key | One key per device | — | — | guided-setup.md B |
| Unrecognised keys or `.bak` files in `authorized_keys` | The reader decides. Removing each line is its own yes, after a confirmed way back in and a backup of the file, followed by a new-connection test with a key that stays | A device whose key was removed can no longer log in | Restore the backup | guided-setup.md B |
| A secret the reader **confirms** is stored in an environment variable or file | Replace (rotate) that password or key. Where to keep it instead is the reader's decision; the sources do not say | A program that relied on it stops working until set up again | Set it up again | other-fixes.md I |
| No Tailscale, or SSH not only on the Tailscale address | Put the devices on one Tailscale network (same account), then parts E and G | — | — | guided-setup.md A |
| Older OpenSSH | Keep both ends updated; see what the OpenSSH post-quantum page says. How to update depends on the system: "Look it up first". An update touches SSH, so it needs the lock-out safeguards, a known scope and an acceptance test; otherwise it is left as not done | — | — | other-fixes.md J |

## Lock-out safeguards to list under any SSH or firewall fix

1. Have a confirmed way back in: you are at the computer, or another connection is already open and stays open. Without it, these changes are skipped.
2. Before turning off password login, confirm key login over a **second** connection.
3. Back up the exact file that holds the keyword (it may be in `/etc/ssh/sshd_config.d/`), then check the effective values with `sudo sshd -T`.
4. `sudo sshd -t` must show no error before `sshd` rereads its settings, using your system's service-management command. If you are not sure which command, ask first or check the system's documentation. Then test with a new connection.
5. `ufw`: `allow in on tailscale0` → confirm with `status` → `default deny incoming` → `enable`, each as its own step. Removing `22/tcp` comes last of all, only after testing SSH over the Tailscale address in a second window and checking the remaining rules. Whether SSH then works only over Tailscale depends on those rules.
