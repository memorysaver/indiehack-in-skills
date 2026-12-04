# Sources

Each technical claim in this skill, with where it appears, the official page, and that page's original wording. These pages were read on 2026-12-04. Anything **not** in this table is either marked **†** in the skill (an implementation choice the sources do not cover), or written as 「先查再說」 / 「不確定」.

File names in the second column are relative to this skill folder.

## OpenSSH settings and `sshd`

| Claim | Where | Official URL | Original wording |
|---|---|---|---|
| The settings file is `/etc/ssh/sshd_config` by default | checks.md 2; lockdown.md; glossary.md | https://man.openbsd.org/sshd | "The default is /etc/ssh/sshd_config" |
| `sshd -T` checks the settings and prints the effective configuration | SKILL.md; checks.md 2; lockdown.md D–F | https://man.openbsd.org/sshd | "-T Extended test mode. Check the validity of the configuration file, output the effective configuration to stdout and then exit." |
| `sshd -t` only checks that the settings are valid | SKILL.md; lockdown.md D–F | https://man.openbsd.org/sshd | "-t Test mode. Only check the validity of the configuration file and sanity of the keys. This is useful for updating sshd reliably as configuration options may change." |
| An edit takes effect when `sshd` rereads its settings (the command that triggers this differs by system) | SKILL.md; lockdown.md D5 | https://man.openbsd.org/sshd | "sshd rereads its configuration file when it receives a hangup signal, SIGHUP, by executing itself with the name and options it was started with" |
| For each keyword, the first value read is used | SKILL.md; checks.md 2; lockdown.md | https://man.openbsd.org/sshd_config | "Unless noted otherwise, for each keyword, the first obtained value will be used." |
| `Include` pulls in other files, with wildcards in lexical order; relative paths are in `/etc/ssh` | checks.md 2; lockdown.md | https://man.openbsd.org/sshd_config | "Include Include the specified configuration file(s). Multiple pathnames may be specified and each pathname may contain glob(7) wildcards that will be expanded and processed in lexical order. Files without absolute paths are assumed to be in /etc/ssh." |
| Keywords after `Match` form a conditional block that can override the global settings | checks.md 2; lockdown.md | https://man.openbsd.org/sshd_config | "Match Introduces a conditional block. If all of the criteria on the Match line are satisfied, the keywords on the following lines override those set in the global section of the config file" |
| `PasswordAuthentication` controls password login; default yes | lockdown.md D; checks.md 2; glossary.md | https://man.openbsd.org/sshd_config | "Specifies whether password authentication is allowed. The default is yes" |
| `KbdInteractiveAuthentication` controls keyboard-interactive login; default yes | lockdown.md D; checks.md 2; glossary.md | https://man.openbsd.org/sshd_config | "KbdInteractiveAuthentication Specifies whether to allow keyboard-interactive authentication. ... The default is yes." |
| `PermitRootLogin no` stops root logging in; default prohibit-password | lockdown.md D; checks.md 2; glossary.md | https://man.openbsd.org/sshd_config | "If this option is set to no , root is not allowed to log in"; "PermitRootLogin ... The default is prohibit-password." |
| `ListenAddress` sets the local addresses `sshd` listens on; default all | lockdown.md E; checks.md 2; glossary.md | https://man.openbsd.org/sshd_config | "ListenAddress Specifies the local addresses sshd(8) should listen on"; "The default is to listen on all local addresses on the current default routing domain." |
| `AllowUsers` limits login to matching user names; default all users | lockdown.md F; checks.md 2; glossary.md | https://man.openbsd.org/sshd_config | "If specified, login is allowed only for user names that match one of the patterns"; "By default, login is allowed for all users." |
| `authorized_keys` holds one key per line, in `~/.ssh/authorized_keys` | guided-setup.md B; checks.md 3; glossary.md | https://man.openbsd.org/sshd | "AuthorizedKeysFile ... the default is ~/.ssh/authorized_keys and ~/.ssh/authorized_keys2. Each line of the file contains one key" |

## Keys (`ssh-keygen`, `ssh-copy-id`, `ssh-add`)

| Claim | Where | Official URL | Original wording |
|---|---|---|---|
| A passphrase may be empty, meaning no passphrase | checks.md 3 | https://man.openbsd.org/ssh-keygen | "The passphrase may be empty to indicate no passphrase" |
| The passphrase encrypts the private part of the key file (so a forgotten one leaves the key unusable: inference) | guided-setup.md B3; glossary.md; report-template.md | https://man.openbsd.org/ssh-keygen | "that passphrase will be used to encrypt the private part of this file" |
| `-y` reads a private key file and prints its public key (the test throws that output away) | checks.md 3 | https://man.openbsd.org/ssh-keygen | "This option will read a private OpenSSH format file and print an OpenSSH public key to stdout" |
| `-l` shows a public key file's fingerprint | checks.md 3; guided-setup.md B | https://man.openbsd.org/ssh-keygen | "-l Show fingerprint of specified public key file." |
| `-p` changes a key's passphrase and prompts for file, old and new passphrase | guided-setup.md B3 | https://man.openbsd.org/ssh-keygen | "-p Requests changing the passphrase of a private key file instead of creating a new private key. The program will prompt for the file containing the private key, for the old passphrase, and twice for the new passphrase." |
| `-t ed25519` picks the key type; `-C` adds a comment | guided-setup.md B1 | https://man.openbsd.org/ssh-keygen ; https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent | "[ -t ecdsa \| ecdsa-sk \| ed25519 \| ed25519-sk \| ... \| rsa ]"; "[ -C comment ]"; "ssh-keygen -t ed25519 -C "your_email@example.com"" |
| `ssh-copy-id` logs in normally with a login password, so password login must still be on | guided-setup.md B2 | https://manpages.debian.org/bookworm/openssh-client/ssh-copy-id.1.en.html | "ssh-copy-id is a script that uses ssh(1) to log into a remote machine (presumably using a login password, so password authentication should be enabled...)" |
| `ssh-copy-id -i` uses only the key(s) in the given file | guided-setup.md B2 | https://manpages.debian.org/bookworm/openssh-client/ssh-copy-id.1.en.html | "-i identity_file Use only the key(s) contained in identity_file ..." |
| On a Mac, `ssh-add --apple-use-keychain` stores the passphrase in the keychain | guided-setup.md B4; report-template.md | https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent | "ssh-add --apple-use-keychain ~/.ssh/id_ed25519"; "The --apple-use-keychain option stores the passphrase in your keychain for you when you add an SSH key to the ssh-agent."; "The --apple-use-keychain option is in Apple's standard version of ssh-add" |
| Owning the private key is what proves who you are at login | other-fixes.md J; glossary.md | https://www.rfc-editor.org/rfc/rfc4252.html | "the possession of a private key serves as authentication"; "This method works by sending a signature created with a private key of the user" |

## Listening addresses and environment variables

| Claim | Where | Official URL | Original wording |
|---|---|---|---|
| `0.0.0.0` means any address | checks.md 1; other-fixes.md H; glossary.md | https://man7.org/linux/man-pages/man7/ip.7.html | "INADDR_ANY (0.0.0.0) means any address for socket binding" |
| `127.0.0.1` is the loopback address, used only inside the computer | checks.md 1; other-fixes.md H; glossary.md | https://www.rfc-editor.org/rfc/rfc1122.html | "{ 127, <any> } Internal host loopback address. Addresses of this form MUST NOT appear outside a host" |
| `ss -l` shows only listening sockets; `-n` does not resolve service names | checks.md 1 | https://man7.org/linux/man-pages/man8/ss.8.html | "Display only listening sockets"; "Do not try to resolve service names" |
| On Linux, reading another process's environment is governed by a permission check | checks.md 5; other-fixes.md I | https://man7.org/linux/man-pages/man5/proc_pid_environ.5.html ; https://man7.org/linux/man-pages/man2/ptrace.2.html | "Permission to access this file is governed by a ptrace access mode PTRACE_MODE_READ_FSCREDS check"; "Deny access if neither of the following is true"; "The real, effective, and saved-set user IDs of the target match the caller's user ID" |
| Rotate credentials and API keys to limit the validity of leaked secrets | other-fixes.md I; report-template.md | https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html | "Regularly rotate machine credentials and API keys through automated workflows to limit the validity window of compromised secrets" |

## Tailscale

| Claim | Where | Official URL | Original wording |
|---|---|---|---|
| Install the client, then sign up or log in | guided-setup.md A | https://tailscale.com/kb/1017/install | "download and install the Tailscale client on your device, then sign up" |
| Only devices on your private network (tailnet) can talk to each other over it | guided-setup.md A; glossary.md | https://tailscale.com/kb/1151/what-is-tailscale | "It enables encrypted point-to-point connections using the open source WireGuard protocol, which means only devices on your private network can communicate with each other"; "known as a tailnet" |
| `tailscale ip -4` prints this device's 100.x.y.z address | checks.md 6; guided-setup.md A; lockdown.md E | https://tailscale.com/kb/1080/cli | "ip: Get a device's Tailscale IP address. ... By default, this command returns both an 100.x.y.z IPv4 address and an IPv6 address for the current device. You can return only an IPv4 or IPv6 address by passing either the -4 or -6 flags. tailscale ip -4" |
| `tailscale status` shows the status of connections to other devices (no more is read into it) | checks.md 6; guided-setup.md A | https://tailscale.com/kb/1080/cli | "status: Get the status of your connections to other Tailscale devices." |
| Tailscale addresses come from 100.64.0.0/10 | checks.md 6; glossary.md | https://tailscale.com/kb/1015/100.x-addresses | "Tailscale uses IP addresses from the CGNAT range ... 100.64.0.0/10 subnet ..." |

## Firewall

| Claim | Where | Official URL | Original wording |
|---|---|---|---|
| `ufw` is Ubuntu's default firewall tool and is disabled by default | checks.md 4; lockdown.md G; glossary.md | https://help.ubuntu.com/community/UFW | "The default firewall configuration tool for Ubuntu is ufw"; "By default UFW is disabled" |
| `ufw status verbose` shows the firewall and its rules | checks.md 4; lockdown.md G, Z | https://manpages.debian.org/bookworm/ufw/ufw.8.en.html | "status show status of firewall and ufw managed rules. Use status verbose for extra information." |
| `--dry-run` changes nothing and shows the changes | lockdown.md G, Z | https://manpages.debian.org/bookworm/ufw/ufw.8.en.html | "--dry-run don't modify anything, just show the changes" |
| `allow in on INTERFACE` is valid rule syntax | lockdown.md G | https://manpages.debian.org/bookworm/ufw/ufw.8.en.html | "ufw [ --dry-run ] [ rule ] [ delete ] [ insert NUM] [ prepend ] allow\|deny\|reject\|limit [ in\|out [ on INTERFACE]] ..." |
| `default deny incoming` changes the default for incoming traffic; existing rules are not migrated for you | lockdown.md G | https://manpages.debian.org/bookworm/ufw/ufw.8.en.html | "default allow\|deny\|reject DIRECTION change the default policy for traffic going DIRECTION"; "Note that existing rules will have to be migrated manually when changing the default policy." |
| `enable` reloads the firewall and turns it on at boot | lockdown.md G8 | https://manpages.debian.org/bookworm/ufw/ufw.8.en.html | "enable reloads firewall and enables firewall on boot." |
| Allow Tailscale's interface with `sudo ufw allow in on tailscale0`; it shows as "Anywhere on tailscale0" | SKILL.md; lockdown.md G | https://tailscale.com/kb/1077/secure-server-ubuntu | "If the output does not include an Anywhere on tailscale0 rule, you can create one manually: sudo ufw allow in on tailscale0"; status example "Anywhere on tailscale0 ALLOW IN Anywhere" |
| Tailscale's guide sets the default to deny incoming | lockdown.md G | https://tailscale.com/kb/1077/secure-server-ubuntu | "sudo ufw default deny incoming" |
| Deleting the `22/tcp` rules leaves SSH only over Tailscale | lockdown.md Z | https://tailscale.com/kb/1077/secure-server-ubuntu | "To completely lock down your server while retaining SSH access, you could delete every rule except for the "Anywhere on tailscale0" rule. ... we'll delete all "22/tcp" rules, which will remove the ability to SSH over regular connections: sudo ufw delete 22/tcp Now, only "Anywhere on tailscale0" remains, meaning SSH can only occur over Tailscale." |
| Mac: turn on the firewall | lockdown.md G; checks.md 4 | https://support.apple.com/guide/mac-help/block-connections-to-your-mac-with-a-firewall-mh34041/mac | "Turn on Firewall" |
| Mac: what "Block all incoming connections" does, in Apple's words | lockdown.md G | https://support.apple.com/guide/mac-help/change-firewall-settings-on-mac-mh11783/mac | "Block all incoming connections Prevent incoming connections to nonessential services and apps" |

## Key exchange and post-quantum

| Claim | Where | Official URL | Original wording |
|---|---|---|---|
| Key exchange is how the one-time session keys for a connection are made | other-fixes.md J; glossary.md | https://www.rfc-editor.org/rfc/rfc4253.html | "The key exchange method specifies how one-time session keys are generated for encryption and for authentication" |
| Login runs on top of that layer (key exchange and login are different steps) | other-fixes.md J; glossary.md | https://www.rfc-editor.org/rfc/rfc4252.html | "The SSH authentication protocol runs on top of the SSH transport layer protocol" |
| Post-quantum means considered safe against quantum computers | glossary.md | https://www.openssh.org/pq.html | "OpenSSH supports a number of cryptographic key agreement algorithms considered to be safe against attacks from quantum computers." |
| Default since 9.0; `mlkem768x25519-sha256` added in 9.9 and default in 10.0 | other-fixes.md J; glossary.md | https://www.openssh.org/pq.html | "OpenSSH has offered post-quantum key agreement (KexAlgorithms) by default since release 9.0 (April 2022), initially via the sntrup761x25519-sha512 algorithm. More recently, in OpenSSH 9.9, we have added a second post-quantum key agreement mlkem768x25519-sha256 and it was made the new default scheme in OpenSSH 10.0 (April 2025)." |
| From 10.1, `ssh` warns when key agreement is not post-quantum; the warning can be turned off | other-fixes.md J | https://www.openssh.org/pq.html | "OpenSSH 10.1 will warn the user when a non post-quantum key agreement scheme is selected, with the following message: ** WARNING: connection is not using a post-quantum key exchange algorithm."; "This warning is displayed by default but may be disabled via the WarnWeakCrypto option" |
| The warning means the server did not offer a post-quantum algorithm; update the server, or check `KexAlgorithms` | other-fixes.md J | https://www.openssh.org/pq.html | "it means that the server you connected to did not offer one of the two post-quantum key agreement algorithms"; "The ideal solution is to update the server"; "OpenSSH versions 9.0 and greater support sntrup761x25519-sha512 and versions 9.9 and greater support mlkem768x25519-sha256. If your server is already running one of these versions, then check whether the KexAlgorithms option has disabled their use." |

## From the tutorial page itself

A few steps are the tutorial's own advice rather than a claim from an official manual. Their source is the tutorial, https://indiehack.in/tutorials/ssh-tailscale:

| Claim | Where | Tutorial wording |
|---|---|---|
| Both devices log in with the same account | guided-setup.md A | 「到 tailscale.com 安裝，兩台用同一個帳號登入，每台會拿到一個 100.x.y.z 位址。」 |
| iOS and Android have no Tailscale CLI | guided-setup.md A; glossary.md | 「iOS、Android 沒有 CLI。」 |
| One key per device; private key with a passphrase | guided-setup.md B | 「一台裝置用一把自己的金鑰。」「已經建好、還沒設 passphrase 的私鑰，可以用 `ssh-keygen -p` 補設；Mac 可以交給鑰匙圈記住」 |
| Test key login in another window before turning off password login | SKILL.md; guided-setup.md C; lockdown.md D | 「先開另一個視窗，確認你的金鑰真的登得進去，不然會把自己鎖在門外。」 |
| `ListenAddress` is given for Linux; plus a firewall | lockdown.md E, G | 「要讓 SSH 只走私網，Linux 還要在設定裡指定位址，並打開防火牆」 |
| A program on `0.0.0.0`: bind it to the Tailscale address or `127.0.0.1` | other-fixes.md H | 「解法是改成只綁 Tailscale 位址，或只綁 127.0.0.1（只接受這台電腦自己連）。」 |
| Secrets in environment variables: list names only; move them out and replace them | checks.md 5; other-fixes.md I | 「它只列名稱、不列值；查到的移出環境變數，放過的密碼和金鑰換新的。」 |
| Programs under the same account, AI agents included, may read environment variables | glossary.md; other-fixes.md I | 「同一個帳號跑的程式，包括 AI agent，都可能讀得到。」 |

## Not covered by these sources (left blank in the skill)

- The command or service name that makes `sshd` reread its settings on a given system.
- What `sshd` does if the `ListenAddress` address is not available, for example before Tailscale is up.
- How each tool shows "all addresses" other than `0.0.0.0`.
- Status commands for `nft`, `iptables` and the Mac firewall; how to turn `ufw` off; the exact form of a rule for port 22.
- How to change another program's listening address; how to update OpenSSH; where to keep secrets instead of environment variables.
- Phone SSH apps, and how to move a phone's public key to the computer.
- File permissions for `~/.ssh`.
- `ssh -V`: the skill uses it to show the version, but these sources do not document it (marked †).
