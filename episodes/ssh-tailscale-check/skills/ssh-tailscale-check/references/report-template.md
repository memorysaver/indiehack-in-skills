# Report template

Opened from [../SKILL.md](../SKILL.md) Step 2. Write the report in the reader's language. If they write Chinese, use plain Traditional Chinese with Taiwan wording, and explain each term the first time it appears ([glossary.md](glossary.md)).

**Never include:** environment-variable values, file contents, private key contents, or full command output. Names, paths, key types, fingerprints, comments and conclusions are fine.

## Layout (in this order)

```
## 結論一句話
〔一句話講最重要的結論。例如：「SSH 現在對所有網路開著，而且還能打登入密碼進來，這是最該先處理的。」或「沒有看到需要馬上處理的問題，但有三項不確定。」〕

## 哪些項目不確定／被跳過
- 不確定：〔項目〕——〔為什麼看不出來，一句話〕
- 需要 sudo、先跳過的步驟：〔第幾項〕〔指令〕——想自己查，可以在你自己的終端機執行；如果它要你輸入密碼，在終端機裡打，不要貼進對話。
- 你要我略過的：〔項目〕

## 依嚴重程度排列的問題
### 1.〔高／中／低〕〔問題，白話一句〕
- 為什麼要緊：〔一句〕
- 建議修法：〔一個具體做法，從下面的修法清單挑〕（只是建議，我不會動手，等你點名）
- 最壞會怎樣：〔一句〕
- 怎麼回復：〔一句〕
- 〔若這個修法會動到 SSH 設定或防火牆：先做的防鎖門步驟，見下〕

### 2. …

## 沒有發現問題的項目
- 〔項目〕：〔一句結論〕
```

Order the problems worst first. If nothing in a level applies, leave that level out.

## Severity guide

Use this as a guide, and give one sentence of reasoning for each item.

- **高 (do first):** a way in that others may reach directly. For example, `sshd` or another program listening on 0.0.0.0 or all interfaces while password login is on, root can log in directly, or it cannot be told whether the program requires authentication. Also a firewall that is off while such a program exists.
- **中:** something that makes the damage spread if one device is broken into. For example, a private key with no passphrase, `.bak` files or unrecognised keys in `authorized_keys`, or plaintext passwords and API keys in environment variables or files.
- **低 (tightening):** `AllowUsers` not set, `ListenAddress` not on the Tailscale address when the other layers are in place, or OpenSSH older than 9.0. The tutorial treats quantum as not the first thing to handle; "who can get in" comes first.

## Fixes you may suggest

Suggest only these. Each one is a suggestion; nothing is applied until the reader names it. Then it goes through the lock-out safeguards (if it touches SSH or the firewall) and the consent steps in [../SKILL.md](../SKILL.md).

| Finding | Suggested fix | Worst case | How to recover |
|---|---|---|---|
| A program (for example remote desktop) bound to 0.0.0.0 | Bind it only to the Tailscale address, or only to 127.0.0.1 (this computer only). How to change that depends on the program; the tutorial does not say, so it is 「不確定」 | Other devices can no longer reach it | Change the binding back |
| Password login on (`PasswordAuthentication` or `KbdInteractiveAuthentication` not `no`), or `PermitRootLogin` not `no` | Put these three lines in `/etc/ssh/sshd_config` (editing it needs admin rights): `PasswordAuthentication no`, `KbdInteractiveAuthentication no`, `PermitRootLogin no`. **Before you turn off password login, open another window and confirm your key really logs in, with the original connection still open.** Then check with `sshd -T` and `sshd -t`, and have `sshd` reread its settings | Locked out of SSH | Keep the original connection open; back up the file before editing; put the backup back and have `sshd` reread its settings |
| `ListenAddress` not on the Tailscale address (Linux) | In the same file, set `ListenAddress` to this computer's Tailscale address (from `tailscale ip -4`), so SSH waits for connections only on the private network. Mac: the tutorial gives this for Linux only, so on a Mac it is 「不確定」 | With a wrong address, SSH may not be reachable from anywhere | Same as above |
| `AllowUsers` not set | In the same file, set `AllowUsers` to the account you log in with, so only that one account can log in | A typo means nobody can log in | Same as above |
| Firewall off | Linux: `ufw`, set to block incoming connections by default, but only **after** the Tailscale route is allowed (lock-out safeguard 5 in SKILL.md). Mac: turn on the application firewall following Apple's instructions; do not suggest "Block all incoming connections" by default | The firewall blocks the SSH you are using | Keep the original connection open, or work at the computer itself; turn the firewall back off |
| Private key with no passphrase | Add one with `ssh-keygen -p`. The reader runs it in their own terminal and types the passphrase there, never in the chat. On a Mac, the keychain can remember it so it is not typed every time: Apple's standard `ssh-add` has `--apple-use-keychain` | A forgotten passphrase cannot be recovered | Make a new key and put its public key on the other machines again |
| Several devices sharing one key | One key per device. Public keys go in `authorized_keys` on the machine you connect to; regularly remove the ones no longer used | — | — |
| `.bak` files or unrecognised keys in `authorized_keys` | The reader decides; remove the keys they do not use | A device whose key was removed can no longer log in | Back up the file first; put the line back |
| Secret-looking environment-variable names | Move them out of environment variables, and replace (rotate) any password or key that was ever kept there | A program that relied on the variable stops working until it is set up another way | Set it up again the new way |
| Files that may contain plaintext secrets | Same principle: replace passwords and keys that were kept there. What to do with the file itself the tutorial does not say; the reader decides | — | — |
| No Tailscale, or SSH not only on the Tailscale address | Put every computer and phone on the same Tailscale network, then `ListenAddress` (Linux) and the firewall as above | — | — |
| OpenSSH older than 9.0 | From 9.0, OpenSSH uses post-quantum key exchange by default. How to update depends on the system; the tutorial does not say, so it is 「不確定」 | — | — |
| A check skipped because it needs `sudo` | Give the exact command so the reader can run it themselves | — | — |

## Lock-out safeguards to list with any SSH or firewall fix

When a suggested fix touches `sshd_config` or the firewall, list these under it, in plain words:

1. Keep the window or connection you are using now open; do not close it.
2. Before turning off password login, confirm key login over a **second** connection.
3. After editing, check the effective values with `sudo sshd -T`. Included files can override the main file, and for each keyword the first value read wins.
4. Check the syntax with `sudo sshd -t`. Only then have `sshd` reread its settings with your system's service-management command; if you are not sure of the command, ask or check the system's documentation first. Then test again over a new connection.
5. Firewall (Linux, `ufw`): first `sudo ufw allow in on tailscale0`, confirm it with `sudo ufw status`, and only then `sudo ufw default deny incoming` and `sudo ufw enable`, as separate steps.

## After the report

Wait for the reader to name a fix. Then go back to [../SKILL.md](../SKILL.md) Step 3 (offer phone pairing, once).
