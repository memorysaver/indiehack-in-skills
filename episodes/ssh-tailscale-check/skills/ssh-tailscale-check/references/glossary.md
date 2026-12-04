# Plain-language terms (glossary)

Opened from [../SKILL.md](../SKILL.md) whenever a term comes up for the first time. Use these explanations as written, or say the same thing more simply. Reply in the reader's language: translate the meaning without adding claims, and keep command names, file paths and keyword names exactly as they are. How sources are sorted and mapped (official quotes, process rules, inferences and † implementations) is in [sources.md](sources.md).

| Term | Plain explanation |
|---|---|
| SSH | Lets you log in to this computer from another device and type commands on it. |
| sshd | The program on this computer that accepts SSH connections. |
| OpenSSH | The SSH software. `ssh -V` shows the version on this computer. |
| The device you hold / the computer you connect to | The device you are using to connect to another one is "the device you hold". The one being connected to is "the computer you connect to". When a phone connects to a computer, the phone is the device you hold, and the computer is the computer you connect to. |
| Private key / public key | A pair of keys for logging in. The private key stays on the device you hold, as the key. The public key goes on the computer you connect to, as the lock. The lock opens only for its matching key. |
| The key you log in with | The private and public key pair above, used to prove "it is you". It is a different thing from "key exchange". |
| Key exchange | The step at the start of a connection where the two sides work out the key used to encrypt this one connection. Post-quantum is about this step, not about the key you log in with. |
| Post-quantum | Considered able to resist attacks from quantum computers. OpenSSH has offered post-quantum key exchange by default since 9.0. |
| passphrase | An extra password on the private key file. The private part of the key is encrypted with it. So if you forget the passphrase, that private key cannot be used, and you have to make a new one. |
| Login password | The password for logging in to the computer you connect to. It is a different thing from a passphrase: the passphrase belongs to the private key, and the login password belongs to the account on that computer. |
| Fingerprint | A short string that identifies a key. Looking at a fingerprint does not reveal what is in the key. |
| authorized_keys | On the computer you connect to, the list of public keys allowed to log in, one per line, in ~/.ssh/authorized_keys. |
| ~/.ssh | The folder in your home folder that holds SSH keys and related settings. |
| root | The account with the highest privileges. |
| sudo | Runs one command with administrator rights. Changing system settings files needs administrator rights. It may ask you for a password. Type it only in your own terminal, and do not paste it into the chat. |
| Port, listening | A program "listening" on a port is waiting there for others to connect. |
| 0.0.0.0 | A program bound to this address accepts connections on every address of this computer, so anyone who can reach this computer may reach it. |
| 127.0.0.1 | Accepts connections only from this computer itself. |
| Environment variable | A setting a program carries when it starts. Programs run by the same account, AI agents included, may be able to read it. |
| API key | A string that lets a program use a service. It is a different thing from an SSH key. |
| Tailscale | Links your own computers and phones into an encrypted private network (Tailscale calls it a tailnet). Only devices on that private network can connect to each other. Each device gets a 100.x.y.z address. |
| 100.x.y.z | The address Tailscale gives each device, from the 100.64.0.0/10 range. `tailscale ip -4` shows this computer's address. |
| CLI | A command-line tool, used in a window where you type commands (a terminal). For the phone's Tailscale address, look in the Tailscale app. |
| sshd_config | The settings file for sshd, /etc/ssh/sshd_config by default. It can pull in other settings files with Include (for example, files in the sshd_config.d folder). For the same setting, the first value read is the one that counts. |
| PasswordAuthentication | Whether you can log in with a login password. The default is yes. |
| KbdInteractiveAuthentication | Another way of logging in that pops up and asks you to type a password. The default is yes. |
| PermitRootLogin | Whether root can log in directly. Set to no, root cannot. |
| ListenAddress | Which address SSH waits for connections on. By default, all of this computer's addresses. Set it to this computer's Tailscale address, and SSH waits for connections only on the private network (the tutorial gives the Linux way only). |
| AllowUsers | Which accounts are kept able to log in. If it is not set, every account can log in. |
| sshd -T / sshd -t | `sshd -T` checks the settings and prints the settings actually in effect. `sshd -t` only checks the settings file for mistakes. After you change settings, sshd must reread them before they take effect. |
| Firewall | Blocks incoming connections that are not allowed. On Linux you can use ufw (Ubuntu's default firewall tool, which is off by default). A Mac has its own system firewall. |
| tailscale0 | The name of Tailscale's network interface on Linux. ufw uses it to allow connections that come in over Tailscale. |
| Locking yourself out | After a settings change, you cannot get back in either. So keep a way back in (be at the computer, or keep the original connection open), back up the file before you change it, and test with a second connection afterwards. |
