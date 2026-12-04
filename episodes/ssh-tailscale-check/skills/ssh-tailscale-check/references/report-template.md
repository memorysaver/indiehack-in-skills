# Report template

Opened from [../SKILL.md](../SKILL.md) Step 2. Write in the reader's language. If they write Chinese, use plain Traditional Chinese with Taiwan wording, and explain each term the first time ([glossary.md](glossary.md)).

**Never include:** environment-variable values, file contents, private key contents, or full command output. Names, paths, key types, fingerprints, comments and conclusions are fine. If the reader may share the report, remind them to replace real host names, addresses, account names and key names with placeholders first.

## Certainty and priority are two separate things

- **Confirmed:** read directly, for example from `sshd -T`, or from a key that opened with an empty passphrase. Only confirmed items go under 「問題」.
- **Not confirmed (「不確定」):** the value could not be read, came only from the files without `sshd -T`, is a documented default, or rests on a † result alone. These go under 「先確認」. You may say one is worth confirming first, but you still write 「不確定」, and you do not suggest the fix as if the problem were real.
- A secret-looking variable name, or a file that *may* hold a secret, stays 「不確定」 until the reader confirms that a real secret was stored there. Suggest rotating (replacing) a secret only after that confirmation.

## Layout (in this order)

```
## 結論一句話
〔一句話。例如：「SSH 現在綁在 0.0.0.0，而且 sshd -T 確認還能打登入密碼進來，這是最該先處理的。」或「沒有確認到需要馬上處理的問題，但有三項要先確認。」〕

## 先確認（不確定的項目）
- 〔項目〕：〔為什麼看不出來〕——〔怎麼確認：例如請你自己在終端機跑 `sudo sshd -T | grep …`〕

## 沒有跑的步驟
- 需要 sudo、由你決定要不要自己跑：〔第幾項〕〔指令〕。它如果要你輸入密碼，在終端機裡打，不要貼進對話。
- 你要我略過的：〔項目〕

## 問題（已確認，依嚴重程度）
### 1.〔高／中／低〕〔問題，白話一句〕
- 怎麼確認的：〔例如 sshd -T 的實際值〕
- 為什麼要緊：〔一句〕
- 建議修法：〔一個具體做法，從下表挑〕（只是建議，我不會動手）
- 最壞會怎樣：〔一句〕
- 怎麼回復：〔一句〕
- 〔若動到 SSH 設定或防火牆：先做的防鎖門步驟，見下〕

## 沒有發現問題的項目
- 〔項目〕：〔一句結論〕
```

Order problems worst first, and leave out empty levels. Then go straight to [../SKILL.md](../SKILL.md) Step 3 and ask the one-time question. Do not wait for the reader to name a fix first.

## Severity guide (for confirmed problems)

A guide only; give one sentence of reasoning each time.

- **高 (do first):** a way in that others may reach directly. For example, `sshd` bound to `0.0.0.0` with password login confirmed on, or root login confirmed allowed. Or another program bound to `0.0.0.0` whose settings show no authentication.
- **中:** something that lets damage spread if one device is broken into. For example, a private key confirmed to have no passphrase, unrecognised keys or `.bak` files in `authorized_keys`, or a secret the reader confirms is stored in an environment variable or a file.
- **低 (tightening):** `AllowUsers` not set, `ListenAddress` not on the Tailscale address, a firewall that is off, or an older OpenSSH version.

## Fixes you may suggest

Suggest only these. Each one waits for the reader to name it. Then it goes through the lock-out safeguards (if it can affect SSH access or the firewall, including removing `authorized_keys` lines and updating OpenSSH) and the consent steps in [../SKILL.md](../SKILL.md). The guided step is in the file named.

| Confirmed finding | Suggested fix | Worst case | How to recover | Guided in |
|---|---|---|---|---|
| A program bound to `0.0.0.0` | If only this computer uses it, bind it to `127.0.0.1`. If other devices of yours need it, bind it to this computer's Tailscale address. How to change a program's binding depends on that program: 先查再說, the reader decides | Devices that used it can no longer reach it | Change the binding back | other-fixes.md H |
| Password login confirmed on, or root login confirmed allowed | Set `PasswordAuthentication no`, `KbdInteractiveAuthentication no` and `PermitRootLogin no`. Change the existing line wherever it is set, including `Include`d files; do not add a second copy. **Before turning off password login, confirm key login over a second connection, with the original kept open.** Then `sshd -t`, then have `sshd` reread its settings | Locked out of SSH | The original connection; restore the backup of the file you changed; reread | lockdown.md D |
| `ListenAddress` not on the Tailscale address (Linux) | Set it to the address from `tailscale ip -4`, after confirming Tailscale is running. Mac: not covered, 「不確定」 | SSH not reachable the way the reader expects | Same as above | lockdown.md E |
| `AllowUsers` not set | Set it to the account the reader logs in with | A typo can stop that account logging in | Same as above | lockdown.md F |
| Firewall off | Linux `ufw`: allow `tailscale0` first, confirm with `ufw status`, then `default deny incoming`, then `enable`. Mac: turn on the firewall following Apple's instructions | The firewall blocks the SSH you rely on | The original connection, or at the computer; undo the last firewall step | lockdown.md G |
| Private key confirmed without a passphrase | `ssh-keygen -p`, typed by the reader in their own terminal. On a Mac, optionally `ssh-add --apple-use-keychain` to keep the passphrase in the keychain | A forgotten passphrase leaves that key unusable | Make a new key and put its public key on the machines again | guided-setup.md B |
| Several devices sharing one key | One key per device | — | — | guided-setup.md B |
| Unrecognised keys or `.bak` files in `authorized_keys` | The reader decides. Removing each line is its own yes, after a confirmed way back in and a backup of the file, followed by a new-connection test with a key that stays | A device whose key was removed can no longer log in | Restore the backup | guided-setup.md B |
| A secret the reader **confirms** is stored in an environment variable or file | Replace (rotate) that password or key. Where to keep it instead is the reader's decision; the sources do not say | A program that relied on it stops working until set up again | Set it up again | other-fixes.md I |
| No Tailscale, or SSH not only on the Tailscale address | Put the devices on one Tailscale network (same account), then parts E and G | — | — | guided-setup.md A |
| Older OpenSSH | Keep both ends updated; see what the OpenSSH post-quantum page says. How to update depends on the system: 先查再說. An update touches SSH, so it needs the lock-out safeguards, a known scope and an acceptance test; otherwise it is left as not done | — | — | other-fixes.md J |

## Lock-out safeguards to list under any SSH or firewall fix

1. Have a confirmed way back in: you are at the computer, or another connection is already open and stays open. Without it, these changes are skipped.
2. Before turning off password login, confirm key login over a **second** connection.
3. Back up the exact file that holds the keyword (it may be in `/etc/ssh/sshd_config.d/`), then check the effective values with `sudo sshd -T`.
4. `sudo sshd -t` must show no error before `sshd` rereads its settings, using your system's service-management command. If you are not sure which command, ask first or check the system's documentation. Then test with a new connection.
5. `ufw`: `allow in on tailscale0` → confirm with `status` → `default deny incoming` → `enable`, each as its own step. Removing `22/tcp` comes last of all, only after testing SSH over the Tailscale address in a second window and checking the remaining rules. Whether SSH then works only over Tailscale depends on those rules.
