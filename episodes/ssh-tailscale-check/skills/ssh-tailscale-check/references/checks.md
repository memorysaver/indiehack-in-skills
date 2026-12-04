# The six checks (read-only)

Opened from [../SKILL.md](../SKILL.md) Step 1. There are exactly six checks: do not add a seventh, and do not drop one unless the reader asked you to.

## Rules for every check

- **Read-only.** No setting changes, no restart or reload, no deleting keys, no running scripts you find. **No `sudo`.** If a command needs `sudo` or fails for permission, do not retry it with `sudo`. Write it on the "not run, needs sudo" list with the exact command, mark that part "Not sure", and let the reader decide whether to run it in their own terminal. If the reader runs it and tells you the filtered result (keyword lines only), you may use that result.
- **No connections.** Do not `ssh` anywhere, log in, or probe a port. Firewall and Tailscale: status commands only. Do not open the admin console.
- **Filter on the machine,** in the same command line, so that only the named fields reach the conversation. Never let a full configuration, an environment-variable value, file contents or a private key appear.
- **Report conclusions and names,** not command output.
- **†** marks an implementation choice that the sources in [sources.md](sources.md) do not cover. Use it only as written, check the output is only the fields named, and never base a safety conclusion on a † result alone. If it is unclear, write "Not sure".
- Where this file says "Look it up first" or "the sources do not say", do not fill the gap: write "Not sure" and tell the reader.

## Check 1 — Listening ports

**Goal:** list every port something listens on, the address it is bound to, and the program; and whether this computer's own settings show that it requires authentication (otherwise "Not sure").

**Commands (Mac and Linux):** use whichever exists; if both do, use `ss`.

```
ss -ltnup
lsof -iTCP -sTCP:LISTEN
```

`ss -l` shows only listening sockets, and `-n` does not try to resolve service names. Filter to protocol, local address:port and program name (the filter is †).

**How to read the address.** Only these readings are backed by the sources:

- `0.0.0.0`: any address on this computer (INADDR_ANY). Anyone who can reach the computer may reach that program.
- `127.0.0.1`: the loopback address. Connections come only from this computer itself.
- **This computer's Tailscale address:** first get it with `tailscale ip -4` (check 6). Only an exact match with that address counts as "bound to the Tailscale address". Do not treat another address as Tailscale just because it starts with 100.
- **Anything else** (for example `*`, or an IPv6 form): the sources do not say how each tool shows "all addresses". Write "Not sure" for its reach, and name the address as shown.

If a program name is missing because seeing it needs `sudo`, write "Not sure" for the name and add the command to the sudo list.

**Authentication:** answer only if a settings file you can read without `sudo` says so. Search for the relevant keyword only (†), never print the file, and never connect to the port. Otherwise write "Not sure".

## Check 2 — SSH

**Is sshd running?** From check 1: is a program named `sshd` listening? If you cannot tell, write "Not sure".

**OpenSSH version:** `ssh -V` (†: it prints the version of the `ssh` program on this computer; whether that matches the `sshd` here is "Not sure" unless you can confirm it). Note the version for part J of [other-fixes.md](other-fixes.md); it is not a problem on its own.

**Effective values of five keywords:** `PasswordAuthentication`, `KbdInteractiveAuthentication`, `PermitRootLogin`, `ListenAddress`, `AllowUsers`.

1. **Preferred: `sshd -T`** (extended test mode). It checks the configuration and prints the **effective** configuration. Filter it to the five keywords (the filter is †):

   ```
   sshd -T | grep -i -E '^(passwordauthentication|kbdinteractiveauthentication|permitrootlogin|listenaddress|allowusers) '
   ```

   If it needs `sudo` or fails for permission, do not retry with `sudo`. Put `sudo sshd -T | grep …` (same filter) on the sudo list, and use step 2.
2. **Fallback: read the files.**
   - In `/etc/ssh/sshd_config`, look for non-comment lines with the five keywords, and for `Include` and `Match` lines. Show keyword lines only (†).
   - For each `Include`, list which files it names (paths only). Files without an absolute path are taken to be in `/etc/ssh`, and wildcards are expanded in lexical order. Read those files the same way, keyword lines only.
   - For each keyword, the first value read is the one used. Report that value and the file it came from.
   - If a keyword sits after a `Match` line, it belongs to a conditional block that can override the global setting for some connections. Note this as "Not sure", and do not merge it with the global value.
   - In the report, say these are the values **written in the files**. Only `sudo sshd -T` can confirm the effective values.
3. **A keyword written in no file:** report "Not set in the files", then give OpenSSH's documented default from [sources.md](sources.md): `PasswordAuthentication` yes, `KbdInteractiveAuthentication` yes, `PermitRootLogin` prohibit-password, `ListenAddress` all local addresses, `AllowUsers` all users. Mark it "Not sure: confirm with sudo sshd -T", because files you could not read, or the way this system was built, may differ.
4. Also list the `Include`d files by name (for example, anything in `/etc/ssh/sshd_config.d/`). Part D of the guided setup uses this list.

## Check 3 — Keys

**Private keys in `~/.ssh`.** This is a partial inventory, not a complete one. Say so in the report.

1. List file names: `ls -a ~/.ssh` (†). Names only; never read a file's contents to work out what it is.
2. Sort the names into groups, by name only (†, a heuristic):
   - **Key pairs:** a file `X` with a matching `X.pub` beside it. `X` is treated as a private key candidate.
   - **Public keys:** names ending in `.pub`.
   - **`authorized_keys`**, and backup-looking names (such as `.bak`): listed below.
   - **Unclassified:** every other name. A missing `.pub` does **not** mean a file is not a private key.
3. For each key pair: type and fingerprint with `ssh-keygen -l -f ~/.ssh/X.pub` (`-l` shows the fingerprint of the public key file), and the passphrase test in step 5.
4. **Unclassified names:** list them in the report (names only) under "Not sure", and ask the reader whether any of them is a private key. Do not test or open them on your own. Only for a file the reader confirms is a private key, run the passphrase test in step 5. Its fingerprint is "Not sure" unless a matching `.pub` exists.
5. Passphrase test, in exactly this form. It throws the output away and reports only success or failure (the `echo` part is †):

   ```
   ssh-keygen -y -P '' -f <private-key-file> > /dev/null 2>&1 && echo success || echo failure
   ```

   - `success`: the key opened with an empty passphrase. Report "no passphrase" (the manual says a passphrase may be empty to indicate none).
   - `failure`: write "Not sure". Do **not** say it has a passphrase.

**`~/.ssh/authorized_keys`** (one key per line):

- Report each line's key type and comment only, never the key itself (cutting out the fields is †). If a line has parts you cannot reliably separate, write "Not sure" for that line rather than guessing. Do not use any other tool to list these keys.
- List the names of `.bak` or other backup-looking files in `~/.ssh` (†, from the names alone).
- You cannot know where a key came from. List the comments and ask the reader which ones they recognise. A line with no comment is "origin unknown".

## Check 4 — Firewall

**Linux:**

1. Which tools exist: `command -v ufw nft iptables` (†).
2. `ufw`: `ufw status verbose` shows the firewall's status and the rules `ufw` manages. If it needs `sudo`, put `sudo ufw status verbose` on the sudo list. Background from the sources: `ufw` is Ubuntu's default firewall tool, and it is disabled by default.
3. `nft` and `iptables`: the sources give no status command for them. Write "Not sure", and tell the reader to check these themselves if they use them. Do not look for a command yourself.
4. Report on, off or "Not sure". Never enable, disable, reset or load rules.

**Mac:** the sources give no command for the firewall's status. Write "Not sure", and ask the reader to check, following Apple's own instructions, whether the firewall is on.

## Check 5 — Plaintext passwords and API keys

**Environment variables, names only** (†: it prints names only, never values):

```
awk 'BEGIN { for (k in ENVIRON) print k }'
```

Flag names that look like secrets: they contain PASSWORD, PASSWD, SECRET, TOKEN, API_KEY, APIKEY, KEY, CREDENTIAL and the like. A name only *looks* like a secret; whether a real secret is stored there is "Not sure" until the reader confirms it. Say that this covers only the variables your own session carries. On Linux, whether another program can read a process's environment depends on a permission check (see [sources.md](sources.md)).

**Files under the home folder, paths only** (†):

- Start with the shell startup files (such as `~/.bashrc`, `~/.zshrc`, `~/.profile`), `~/.config`, and files named `.env`, to a limited depth. Leave out `~/.ssh` (check 3) and large dependency or cache folders.
- Use `grep` with `-l`, which prints file names only, never the matching line:

  ```
  grep -rIilE '(password|passwd|secret|token|api[_-]?key)[[:space:]]*[=:]' <paths>
  ```

- Never open a match. Call them "files that may contain a plaintext secret" ("Not sure" until the reader confirms), and say which places were and were not searched.

## Check 6 — Tailscale

1. Is the command there? `command -v tailscale` (†). If it is not found, write "no `tailscale` command found". Do not conclude that Tailscale is not installed. On a Mac especially: "Look it up first". The reader can look in the Tailscale app.
2. This computer's address: `tailscale ip -4` prints this device's Tailscale IPv4 address (100.x.y.z). The Tailscale range is 100.64.0.0/10. If it prints nothing or fails, write "Not sure".
3. `tailscale status` gets the status of your connections to other Tailscale devices. Use it only to tell the reader whether the command ran. Do not paste other devices' names or addresses, and do not read more into its output than that.
4. **Is SSH listening only on this address?** Compare `sshd`'s addresses from check 1, and `ListenAddress` from check 2, with the address from step 2. Only that exact address means yes. `0.0.0.0` means no. Anything else, or unknown: "Not sure".
5. Never run `tailscale up`, `down`, `login`, `logout` or `set`, and never open the admin console.

## After the six checks

Go to [report-template.md](report-template.md), which is also not loaded on its own.
