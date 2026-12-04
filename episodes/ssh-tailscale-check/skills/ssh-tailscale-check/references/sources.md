# Sources, rules, inferences and † implementations

This file keeps four kinds of statement apart:

1. **Official quotes:** verbatim text from official pages, read on 2026-12-04. The "Claim" column is our own paraphrase, without quotation marks. The quote column is copied word for word. `…` marks text we left out, and `...` inside a quote is already in the quoted page. In Markdown tables, `\|` stands for `|`.
2. **Process rules:** how this skill works (consent, testing, backups). They are this skill's own design, not claims from an official page.
3. **Inferences:** conclusions drawn from the official quotes. Each names the quote it rests on.
4. **† implementations:** commands or command parts that no official quote here covers. The skill marks them †.

Anything that is in none of these sections is written as "Look it up first" or "Not sure" in the skill.

File names in the "Where" column are relative to this skill folder.

## 1. Official quotes

### OpenSSH: `sshd` and `sshd_config`

| Claim (paraphrase) | Where | Official URL | Verbatim quote |
|---|---|---|---|
| The settings file is /etc/ssh/sshd_config by default | checks.md 2; lockdown.md; glossary.md | https://man.openbsd.org/sshd | "The default is /etc/ssh/sshd_config" |
| sshd -T checks the settings and prints the effective configuration | SKILL.md; checks.md 2; lockdown.md | https://man.openbsd.org/sshd | "-T Extended test mode. Check the validity of the configuration file, output the effective configuration to stdout and then exit." |
| sshd -t only checks the settings and the keys | SKILL.md; lockdown.md | https://man.openbsd.org/sshd | "-t Test mode. Only check the validity of the configuration file and sanity of the keys. This is useful for updating sshd reliably as configuration options may change." |
| sshd rereads its settings on SIGHUP | SKILL.md; lockdown.md D5 | https://man.openbsd.org/sshd | "sshd rereads its configuration file when it receives a hangup signal, SIGHUP, by executing itself with the name and options it was started with" |
| authorized_keys holds one key per line | guided-setup.md B; checks.md 3; glossary.md | https://man.openbsd.org/sshd | "AuthorizedKeysFile ... the default is ~/.ssh/authorized_keys and ~/.ssh/authorized_keys2. Each line of the file contains one key" |
| For each keyword the first value read is used | SKILL.md; checks.md 2; lockdown.md | https://man.openbsd.org/sshd_config | "Unless noted otherwise, for each keyword, the first obtained value will be used." |
| Include pulls in other files; wildcards in lexical order; relative paths under /etc/ssh | checks.md 2; lockdown.md | https://man.openbsd.org/sshd_config | "Include Include the specified configuration file(s). Multiple pathnames may be specified and each pathname may contain glob(7) wildcards that will be expanded and processed in lexical order. Files without absolute paths are assumed to be in /etc/ssh." |
| Keywords after Match form a conditional block | checks.md 2; lockdown.md | https://man.openbsd.org/sshd_config | "Match Introduces a conditional block. If all of the criteria on the Match line are satisfied, the keywords on the following lines override those set in the global section of the config file" |
| PasswordAuthentication controls password login; default yes | lockdown.md D; checks.md 2; glossary.md | https://man.openbsd.org/sshd_config | "Specifies whether password authentication is allowed. The default is yes" |
| KbdInteractiveAuthentication controls keyboard-interactive login; default yes | lockdown.md D; checks.md 2; glossary.md | https://man.openbsd.org/sshd_config | "KbdInteractiveAuthentication Specifies whether to allow keyboard-interactive authentication. ... The default is yes." |
| PermitRootLogin no stops root logging in; default prohibit-password | lockdown.md D; checks.md 2; glossary.md | https://man.openbsd.org/sshd_config | "If this option is set to no , root is not allowed to log in"; "PermitRootLogin ... The default is prohibit-password." |
| ListenAddress sets where sshd listens; default all local addresses | lockdown.md E; checks.md 2; glossary.md | https://man.openbsd.org/sshd_config | "ListenAddress Specifies the local addresses sshd(8) should listen on"; "The default is to listen on all local addresses on the current default routing domain." |
| AllowUsers limits login to matching names; default all users | lockdown.md F; checks.md 2; glossary.md | https://man.openbsd.org/sshd_config | "AllowUsers ... If specified, login is allowed only for user names that match one of the patterns. ... By default, login is allowed for all users." |

### Keys: `ssh-keygen`, `ssh-copy-id`, `ssh-add`

| Claim (paraphrase) | Where | Official URL | Verbatim quote |
|---|---|---|---|
| A passphrase may be empty, meaning none | checks.md 3 | https://man.openbsd.org/ssh-keygen | "The passphrase may be empty to indicate no passphrase" |
| The passphrase encrypts the private part of the key file | guided-setup.md B; glossary.md | https://man.openbsd.org/ssh-keygen | "that passphrase will be used to encrypt the private part of this file" |
| -y reads a private key file and prints its public key | checks.md 3 | https://man.openbsd.org/ssh-keygen | "This option will read a private OpenSSH format file and print an OpenSSH public key to stdout" |
| -l shows a public key file's fingerprint | checks.md 3; guided-setup.md B | https://man.openbsd.org/ssh-keygen | "-l Show fingerprint of specified public key file." |
| -p changes a passphrase and prompts for file, old and new passphrase | guided-setup.md B3 | https://man.openbsd.org/ssh-keygen | "-p Requests changing the passphrase of a private key file instead of creating a new private key. The program will prompt for the file containing the private key, for the old passphrase, and twice for the new passphrase." |
| -t can be ed25519; -C adds a comment | guided-setup.md B1 | https://man.openbsd.org/ssh-keygen | "[ -t ecdsa \| ecdsa-sk \| ed25519 \| ed25519-sk \| ... \| rsa ]"; "[ -C comment ]" |
| GitHub's example of creating an ed25519 key with a comment | guided-setup.md B1 | https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent | "ssh-keygen -t ed25519 -C "your_email@example.com"" |
| ssh-copy-id normally logs in with a password, so password login must be on | guided-setup.md B2 | https://manpages.debian.org/bookworm/openssh-client/ssh-copy-id.1.en.html | "ssh-copy-id is a script that uses ssh(1) to log into a remote machine (presumably using a login password, so password authentication should be enabled...)" |
| ssh-copy-id -i uses only the keys in the given file | guided-setup.md B2 | https://manpages.debian.org/bookworm/openssh-client/ssh-copy-id.1.en.html | "-i identity_file Use only the key(s) contained in identity_file ..." |
| On a Mac, ssh-add --apple-use-keychain stores the passphrase in the keychain | guided-setup.md B4; report-template.md | https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent | "ssh-add --apple-use-keychain ~/.ssh/id_ed25519"; "The --apple-use-keychain option stores the passphrase in your keychain for you when you add an SSH key to the ssh-agent."; "The --apple-use-keychain option is in Apple's standard version of ssh-add" |
| Owning the private key is what authenticates you | other-fixes.md J; glossary.md | https://www.rfc-editor.org/rfc/rfc4252.html | "the possession of a private key serves as authentication"; "This method works by sending a signature created with a private key of the user" |

### Listening addresses, `ss`, environment variables, secrets

| Claim (paraphrase) | Where | Official URL | Verbatim quote |
|---|---|---|---|
| 0.0.0.0 means any address | checks.md 1; other-fixes.md H; glossary.md | https://man7.org/linux/man-pages/man7/ip.7.html | "INADDR_ANY (0.0.0.0) means any address for socket binding" |
| 127.x is the internal loopback address and does not appear outside the host | checks.md 1; other-fixes.md H; glossary.md | https://www.rfc-editor.org/rfc/rfc1122.html | "{ 127, <any> } Internal host loopback address. Addresses of this form MUST NOT appear outside a host" |
| ss -l lists only listening sockets; -n does not resolve service names | checks.md 1 | https://man7.org/linux/man-pages/man8/ss.8.html | "Display only listening sockets"; "Do not try to resolve service names" |
| On Linux, reading a process's environment is governed by a permission check | checks.md 5; other-fixes.md I | https://man7.org/linux/man-pages/man5/proc_pid_environ.5.html ; https://man7.org/linux/man-pages/man2/ptrace.2.html | "Permission to access this file is governed by a ptrace access mode PTRACE_MODE_READ_FSCREDS check"; "Deny access if neither of the following is true"; "The real, effective, and saved-set user IDs of the target match the caller's user ID" |
| Rotate credentials and API keys to limit how long a leaked secret is valid | other-fixes.md I; report-template.md | https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html | "Regularly rotate machine credentials and API keys through automated workflows to limit the validity window of compromised secrets" |

### Tailscale

| Claim (paraphrase) | Where | Official URL | Verbatim quote |
|---|---|---|---|
| Install the client, then sign up | guided-setup.md A | https://tailscale.com/kb/1017/install | "download and install the Tailscale client on your device, then sign up" |
| Only devices on your private network (tailnet) can communicate with each other | guided-setup.md A; glossary.md | https://tailscale.com/kb/1151/what-is-tailscale | "It enables encrypted point-to-point connections using the open source WireGuard protocol, which means only devices on your private network can communicate with each other"; "known as a tailnet" |
| tailscale ip -4 prints this device's 100.x.y.z address | checks.md 6; guided-setup.md A; lockdown.md E | https://tailscale.com/kb/1080/cli | "ip: Get a device's Tailscale IP address. ... By default, this command returns both an 100.x.y.z IPv4 address and an IPv6 address for the current device. You can return only an IPv4 or IPv6 address by passing either the -4 or -6 flags. tailscale ip -4" |
| tailscale status gets the status of connections to other devices | checks.md 6; guided-setup.md A | https://tailscale.com/kb/1080/cli | "status: Get the status of your connections to other Tailscale devices." |
| Tailscale addresses come from 100.64.0.0/10 | checks.md 6; glossary.md | https://tailscale.com/kb/1015/100.x-addresses | "Tailscale uses IP addresses from the CGNAT range ... 100.64.0.0/10 subnet …" |

### Firewall

| Claim (paraphrase) | Where | Official URL | Verbatim quote |
|---|---|---|---|
| ufw is Ubuntu's default firewall tool and is disabled by default | checks.md 4; lockdown.md G; glossary.md | https://help.ubuntu.com/community/UFW | "The default firewall configuration tool for Ubuntu is ufw"; "By default UFW is disabled" |
| ufw status verbose shows the firewall and the rules ufw manages | checks.md 4; lockdown.md G, Z | https://manpages.debian.org/bookworm/ufw/ufw.8.en.html | "status show status of firewall and ufw managed rules. Use status verbose for extra information." |
| --dry-run changes nothing and shows the changes | lockdown.md G, Z | https://manpages.debian.org/bookworm/ufw/ufw.8.en.html | "--dry-run don't modify anything, just show the changes" |
| allow in on INTERFACE is valid rule syntax | lockdown.md G | https://manpages.debian.org/bookworm/ufw/ufw.8.en.html | "ufw [ --dry-run ] [ rule ] [ delete ] [ insert NUM] [ prepend ] allow\|deny\|reject\|limit [ in\|out [ on INTERFACE]] ..." |
| default changes the default policy; existing rules are not migrated for you | lockdown.md G | https://manpages.debian.org/bookworm/ufw/ufw.8.en.html | "default allow\|deny\|reject DIRECTION change the default policy for traffic going DIRECTION"; "Note that existing rules will have to be migrated manually when changing the default policy." |
| enable reloads the firewall and turns it on at boot | lockdown.md G8 | https://manpages.debian.org/bookworm/ufw/ufw.8.en.html | "enable reloads firewall and enables firewall on boot." |
| Tailscale's guide allows tailscale0, which status shows as Anywhere on tailscale0 | SKILL.md; lockdown.md G | https://tailscale.com/kb/1077/secure-server-ubuntu | "If the output does not include an Anywhere on tailscale0 rule, you can create one manually: sudo ufw allow in on tailscale0"; "Anywhere on tailscale0 ALLOW IN Anywhere" |
| Tailscale's guide sets the default to deny incoming | lockdown.md G | https://tailscale.com/kb/1077/secure-server-ubuntu | "sudo ufw default deny incoming" |
| In Tailscale's example, after the other rules are cleaned up and the 22/tcp rules deleted, only the tailscale0 rule remains | lockdown.md Z | https://tailscale.com/kb/1077/secure-server-ubuntu | "To completely lock down your server while retaining SSH access, you could delete every rule except for the "Anywhere on tailscale0" rule. ... we'll delete all "22/tcp" rules, which will remove the ability to SSH over regular connections: sudo ufw delete 22/tcp Now, only "Anywhere on tailscale0" remains, meaning SSH can only occur over Tailscale." |
| Mac: turn on the firewall | lockdown.md G; checks.md 4 | https://support.apple.com/guide/mac-help/block-connections-to-your-mac-with-a-firewall-mh34041/mac | "Turn on Firewall" |
| Mac: Apple's description of "Block all incoming connections" | lockdown.md G | https://support.apple.com/guide/mac-help/change-firewall-settings-on-mac-mh11783/mac | "Block all incoming connections Prevent incoming connections to nonessential services and apps" |

### Key exchange and post-quantum

| Claim (paraphrase) | Where | Official URL | Verbatim quote |
|---|---|---|---|
| Key exchange is how one-time session keys are made | other-fixes.md J; glossary.md | https://www.rfc-editor.org/rfc/rfc4253.html | "The key exchange method specifies how one-time session keys are generated for encryption and for authentication" |
| Login runs on top of the transport layer | other-fixes.md J; glossary.md | https://www.rfc-editor.org/rfc/rfc4252.html | "The SSH authentication protocol runs on top of the SSH transport layer protocol" |
| Post-quantum means considered safe against quantum computers | glossary.md | https://www.openssh.org/pq.html | "OpenSSH supports a number of cryptographic key agreement algorithms considered to be safe against attacks from quantum computers." |
| Post-quantum by default since 9.0; mlkem768x25519-sha256 added in 9.9 and default in 10.0 | other-fixes.md J; glossary.md | https://www.openssh.org/pq.html | "OpenSSH has offered post-quantum key agreement (KexAlgorithms) by default since release 9.0 (April 2022), initially via the sntrup761x25519-sha512 algorithm. More recently, in OpenSSH 9.9, we have added a second post-quantum key agreement mlkem768x25519-sha256 and it was made the new default scheme in OpenSSH 10.0 (April 2025)." |
| From 10.1, ssh warns when key agreement is not post-quantum; the warning can be turned off | other-fixes.md J | https://www.openssh.org/pq.html | "OpenSSH 10.1 will warn the user when a non post-quantum key agreement scheme is selected, with the following message:"; "** WARNING: connection is not using a post-quantum key exchange algorithm."; "This warning is displayed by default but may be disabled via the WarnWeakCrypto option in ssh_config(5)." (link markup in the page removed) |
| The warning means the server did not offer a post-quantum algorithm; update the server, or check KexAlgorithms | other-fixes.md J | https://www.openssh.org/pq.html | "it means that the server you connected to did not offer one of the two post-quantum key agreement algorithms that are being standardised for the SSH protocol"; "The ideal solution is to update the server to use an SSH implementation that supports at least one of these."; "OpenSSH versions 9.0 and greater support sntrup761x25519-sha512 and versions 9.9 and greater support mlkem768x25519-sha256. If your server is already running one of these versions, then check whether the KexAlgorithms option has disabled their use." |

## 2. Process rules of this skill (not official claims)

These are how the skill works. They come from the tutorial's approach and from the skill's own safety design. No official page is cited for them.

- Scope: a Tailscale private network plus OpenSSH public keys, on Mac and Linux.
- The check is read-only. No `sudo` in the check. Output is filtered on the machine, and only names and conclusions are reported.
- One change, one explanation, one explicit yes. Setting changes and program restarts are separate yeses, and so is any switch back.
- Both devices join Tailscale with the same account. The phone's Tailscale address is read in the Tailscale app.
- One key per device. Every private key gets a passphrase. A phone key is only "done" once the reader confirms its passphrase.
- Key login is tested over a second connection before password login is turned off. The original connection stays open.
- A confirmed way back in (at the computer, or an open connection kept open) before any change that can affect SSH access or the firewall: removing `authorized_keys` lines, D–G, J1 and Z.
- Before every SSH settings edit, read the effective value first. Back up the exact file that holds the keyword, and restore that file if needed.
- After an edit: `sshd -t`, then a separate yes to reread, then a new-connection test. The reload command is never guessed.
- `ufw`: allow `tailscale0` and confirm it before `default deny incoming` and `enable`. Deleting `22/tcp` comes last, with a rule check first.
- `ListenAddress` is guided for Linux only. On a Mac it is "Not sure".
- A program on `0.0.0.0`: bind it to `127.0.0.1` if only this computer uses it, or to the Tailscale address if your own devices need it. How: "Look it up first".
- Environment variables: names only. A secret the reader confirms gets moved out and replaced. Where to keep it is the reader's decision.

## 3. Inferences drawn from the quotes

| Inference | Rests on |
|---|---|
| If `ssh-keygen -y -P ''` succeeds, the key has no passphrase | "The passphrase may be empty to indicate no passphrase"; the `-y` quote |
| A forgotten passphrase leaves that key unusable | "that passphrase will be used to encrypt the private part of this file" |
| A value in an `Include`d file can take precedence over the main file | The `Include` quote and "the first obtained value will be used" |
| A new line belongs before any `Match` line | The `Match` quote ("the keywords on the following lines") |
| A backup must not match an `Include` wildcard, or it may be read as settings | The `Include` quote ("glob(7) wildcards") |
| With `ListenAddress` set to the Tailscale address, SSH waits only on that address | The `ListenAddress` quote and the `tailscale ip -4` quote |
| `default deny incoming` blocks incoming connections that no rule allows | The `default` quote ("change the default policy") |
| A program on `127.0.0.1` can be reached only from this computer | The RFC 1122 loopback quote |
| On Linux, programs under the same account (AI agents included) may read each other's environment | The proc_pid_environ and ptrace quotes |
| Deleting `22/tcp` leaves SSH only over Tailscale **only** when the remaining rules match Tailscale's example | The `22/tcp` quote (an example after cleanup) |

## 4. † implementations (not covered by an official quote here)

| Command or part | Where | What is official | What is not covered |
|---|---|---|---|
| `ss -ltnup` | checks.md 1; other-fixes.md H | `-l` and `-n` (ss(8) quotes) | `-t`, `-u` and `-p`, and the output columns |
| `lsof -iTCP -sTCP:LISTEN` | checks.md 1; other-fixes.md H | none | the whole command and its output |
| `ssh-keygen -y -P '' -f <private-key-file> > /dev/null 2>&1` | checks.md 3 | `-y` (quote above) | `-P ''` and `-f` in this combination; the redirection |
| `&& echo success \|\| echo failure` | checks.md 3 | none | the success/failure reporting |
| Output filters (`grep`, field cutting) | checks.md; lockdown.md | none | which fields are kept |
| `ls -a ~/.ssh`, the `X`/`X.pub` heuristic | checks.md 3 | none | the classification by name |
| `command -v …` | checks.md 4, 6 | none | — |
| `awk 'BEGIN { for (k in ENVIRON) print k }'` | checks.md 5 | none | — |
| `grep -rIilE … <paths>` | checks.md 5 | none | the pattern and the scope |
| `ssh -V` | checks.md 2; other-fixes.md J | none | the version output |
| `sudo cp … .backup-<date>`, `cp ~/.ssh/authorized_keys …backup-<date>` | lockdown.md; guided-setup.md B | none (backups are a process rule) | the exact form |
| `cat <public-key-file> >> ~/.ssh/authorized_keys` | guided-setup.md B9 | one key per line (sshd quote) | the append command |

## 5. Not covered (left blank in the skill)

- The command or service name that makes `sshd` reread its settings on a given system.
- What `sshd` does if the `ListenAddress` address is not available.
- How tools show "all addresses" other than `0.0.0.0`.
- Status commands for `nft`, `iptables` and the Mac firewall; how to turn `ufw` off; the exact form of a port-22 rule.
- How to change another program's listening address or restart it; how to update OpenSSH, and what an update does to a running `sshd`; where to keep secrets instead.
- Phone SSH apps, whether an app can set a passphrase (the reader checks the app's own documentation), and how to move a phone's public key.
- File permissions for `~/.ssh`.
- Whether `ufw status` lists rules while `ufw` is still disabled.
