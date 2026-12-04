# The six checks

Opened from [../SKILL.md](../SKILL.md) Step 1. There are exactly six checks: do not add a seventh, and do not drop one unless the reader asked you to skip it.

## Rules for every check

- **Read-only.** Do not change settings, restart or reload services, delete keys, or run scripts you find. Do not use `sudo`. If a command needs `sudo`, or fails for lack of permission, skip it. Write it on the skipped list with the exact command, and mark that part 「不確定」.
- **No connections.** Do not `ssh` anywhere, log in, or probe a port to see whether something answers. For the firewall and Tailscale, use only commands that show status: do not load rules, start or stop anything, or open the admin console.
- **Filter on the machine.** Pipe each command through a filter (for example `awk`, `cut` or `grep`) in the same command line, so that only the needed fields reach the conversation. Never let a full configuration, an environment-variable value, file contents or a private key appear.
- **Report conclusions and names,** not command output. Fingerprints and key types are fine.
- **Not sure means 「不確定」.** Do not fill a gap with a default, a version or a platform behaviour you remember. Where this file says "the tutorial does not give …", do not invent the missing step: write 「不確定」 and tell the reader to check it themselves.
- **Mac and Linux.** Where a check differs by platform, both are given below. Where the tutorial gives nothing for a platform, that is said too.

## Check 1 — Listening ports (正在監聽的 port)

**Goal:** list every port something is listening on. Flag the ones bound to 0.0.0.0 or to all interfaces. Name the service behind each one. Say whether this computer's own settings show that it requires authentication; if they do not, write 「不確定」.

**Commands (Mac and Linux):** use whichever of these exists; if both exist, use `ss`.

```
ss -ltnup
lsof -iTCP -sTCP:LISTEN
```

`ss -l` shows only listening sockets, and `-n` does not resolve service names. Filter the output to protocol, local address:port and program name.

**How to read it:**

- `0.0.0.0` means every IPv4 address on this computer, so anyone who can reach the computer may reach that program. A `*` or the IPv6 "all addresses" form also means all interfaces.
- `127.0.0.1` means only this computer itself can connect.
- A 100.x.y.z address means only the Tailscale private network can reach it.
- If a program name is missing because seeing it needs `sudo`, write 「不確定」 for the name and add the command to the skipped list.

**Authentication:** only answer this if a settings file you can read without `sudo` says so. Search for the relevant keyword only; do not print the file. Never connect to the port to test it. Otherwise write 「不確定」.

## Check 2 — SSH

**Is sshd running?** Use check 1: is a program named `sshd` listening? If you cannot tell, write 「不確定」.

**OpenSSH version:** `ssh -V` prints the version and connects to nothing. Report whether it is 9.0 or later. If you cannot confirm that this is the same OpenSSH that `sshd` uses, say so.

**Five settings:** `PasswordAuthentication`, `KbdInteractiveAuthentication`, `PermitRootLogin`, `ListenAddress`, `AllowUsers`.

1. Preferred: `sshd -T`, extended test mode, which prints the **effective** configuration. Filter it to those five keywords only, for example:

   ```
   sshd -T | grep -i -E '^(passwordauthentication|kbdinteractiveauthentication|permitrootlogin|listenaddress|allowusers) '
   ```

   If it needs `sudo` or fails for permission, do not retry with `sudo`. Add it to the skipped list (as `sudo sshd -T | grep …` with the same filter), and use the fallback below.
2. Fallback: read `/etc/ssh/sshd_config` with `grep` for those five keywords only, on lines that are not comments. If the file has `Include` lines, read the included files the same way. Relative paths in `Include` refer to `/etc/ssh`, and wildcards are expanded in name order. For each keyword the first value read wins, so report the first one and the file it came from. Anything you cannot read: 「不確定」.
3. When you used the fallback, say in the report that these are the values **written in the files**, and that the effective values can only be confirmed with `sudo sshd -T`.
4. A keyword that appears in no file: write that it is not set in the files, so its effective value is 「不確定」 until `sshd -T` is run. If `sshd -T` showed that `AllowUsers` is not set, the OpenSSH manual says login is allowed for all users.

The same path, `/etc/ssh/sshd_config`, is where the tutorial points on both Mac and Linux ("一般在").

## Check 3 — Keys (金鑰)

**Private keys in `~/.ssh`:**

1. List names only: `ls -a ~/.ssh`.
2. Candidates are files `X` that have a matching `X.pub` beside them. For any other file, decide only with the success/failure test in step 4 below, never by printing it.
3. Type and fingerprint: run `ssh-keygen -l -f ~/.ssh/X.pub` on the `.pub` file. With no `.pub` file, write 「不確定」 for the fingerprint.
4. Passphrase test, exactly this form, which throws the output away and reports only success or failure:

   ```
   ssh-keygen -y -P '' -f <私鑰檔> > /dev/null 2>&1 && echo 成功 || echo 失敗
   ```

   - 成功 (success): the key opened with an empty passphrase, so it has **no passphrase**.
   - 失敗 (failure): write 「不確定」. Do **not** say it has a passphrase.

**`authorized_keys`** (`~/.ssh/authorized_keys`, one key per line):

- For each key, report only its type and its comment, never the key itself (the long string in the middle). Try `ssh-keygen -l -f ~/.ssh/authorized_keys`. If that does not work here, cut out only the type and comment fields on the machine. If you cannot do that reliably, write 「不確定」.
- `.bak` and other backup-looking files in `~/.ssh`: list their names.
- Keys of unknown origin: you cannot know where a key came from. List the comments and ask the reader which ones they recognise. A key with no comment counts as "can't tell where it came from".

## Check 4 — Firewall (防火牆)

**Linux:**

1. See which tools exist: `command -v ufw nft iptables`.
2. `ufw`: `ufw status` shows the firewall status. If it needs `sudo`, skip it and add `sudo ufw status` to the skipped list. On Ubuntu, `ufw` is the default firewall tool, and it is disabled by default.
3. `nft` and `iptables`: the tutorial does not give their status commands. Use only a listing or status command that the tool's own `--help` or man page shows to be read-only. If you are not sure, or it needs `sudo`, write 「不確定」 and add it to the skipped list.
4. Report on, off or 「不確定」. Never enable, disable, reset or load rules.

**Mac:** the tutorial does not give a command for the application firewall's status. Write 「不確定」 and ask the reader to check, following Apple's own instructions, whether the firewall is turned on.

## Check 5 — Plaintext passwords and API keys (明文的密碼和 API key)

**Environment variables, names only:**

```
awk 'BEGIN { for (k in ENVIRON) print k }'
```

This prints names only, never values. Flag names that look like secrets: they contain PASSWORD, PASSWD, SECRET, TOKEN, API_KEY, APIKEY, KEY, CREDENTIAL and the like. Say in the report that this covers only the variables your own session carries. Variables the reader sets in other terminals may not show up here.

**Files under the home folder, paths only:**

- Start with the shell startup files (such as `~/.bashrc`, `~/.zshrc`, `~/.profile`), the `~/.config` folder, and files named `.env`, searched to a limited depth. Leave out `~/.ssh` (check 3 covers it) and large dependency or cache folders.
- Use `grep` with `-l`, so that it prints file paths only and never the matching line. For example:

  ```
  grep -rIilE '(password|passwd|secret|token|api[_-]?key)[[:space:]]*[=:]' <paths>
  ```

- Never open or print a match. In the report, call them "files that may contain a plaintext secret", and say which places were searched and which were not.

## Check 6 — Tailscale

1. Is the command there? `command -v tailscale`.
   - Linux: if it is not found, write "no `tailscale` command found". Do not state that Tailscale is not installed.
   - Mac: the `tailscale` command exists only after the CLI integration is installed in the Tailscale client's settings (Standalone version). So a missing command does not mean Tailscale is not installed. Write 「不確定」, and tell the reader they can see the address in the Tailscale app.
2. This computer's address: `tailscale ip -4` prints its 100.x.y.z address.
3. `tailscale status`: use it only to see whether this computer is connected. It also lists other devices; do not put their names or addresses in the conversation. Filter on the machine.
4. **Is SSH listening only on this address?** Compare the `sshd` listening addresses from check 1, and `ListenAddress` from check 2, with the 100.x.y.z address. Only that address means yes. 0.0.0.0 or all interfaces means no. Anything else, or unknown: 「不確定」.
5. Never run `tailscale up`, `down`, `login`, `logout` or `set`, and never open the admin console.

## After the six checks

Go to [report-template.md](report-template.md), which is also not loaded on its own.
