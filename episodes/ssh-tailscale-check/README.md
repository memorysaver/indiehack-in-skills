# SSH and Tailscale check, with guided setup

A skill for your own coding agent (Claude Code, for example). It runs a **read-only** check of your Mac or Linux computer: does your SSH and Tailscale setup let in only the devices you trust? The report is in plain language. Afterwards, if you want, it walks you through the setup: Tailscale on both devices (a phone or another computer), SSH keys, turning off password login, `ListenAddress`, `AllowUsers` and the firewall.

**Start:** clone this repo, open Claude Code in the repo folder, and say: "Read `episodes/ssh-tailscale-check/skills/ssh-tailscale-check/SKILL.md` and use it to check this computer." It first explains what it will check and which read-only commands it will use. It asks whether this computer is the device you hold or the computer you connect to, and starts only after you say yes. It replies in the language you write in.

**What it does**

- Six read-only checks: listening ports and their addresses; effective SSH settings and the OpenSSH version; keys (type, fingerprint, passphrase, `authorized_keys`); firewall; plaintext passwords or API keys in environment variables and the home folder (names and paths only); and the Tailscale address, plus whether SSH listens only on it.
- A report that keeps confirmed problems apart from items still to confirm. Confirmed problems are listed worst first. Each comes with one suggested fix, its worst case, and how to recover.
- An optional, one-time offer of guided setup. Every change is explained and waits for your explicit yes, one change at a time.
- Before any change that can affect SSH access or the firewall (including removing `authorized_keys` lines and updating OpenSSH), you need a confirmed way back in (you are at the computer, or an open connection stays open); without one, those changes are skipped. Key login is confirmed over a second connection before password login is turned off. The exact file that holds a setting is backed up before it is edited. `sshd -t` runs before `sshd` rereads its settings. `ufw` allows `tailscale0` before it denies anything. Removing the `22/tcp` rules, if you want it, is always the last step, after the remaining rules are checked.
- [`references/sources.md`](skills/ssh-tailscale-check/references/sources.md) lists the official quotes behind the technical claims. It keeps them apart from the skill's own process rules, the inferences drawn from the quotes, and the † implementation choices that no official source covers.

**What it does not do**

- It changes nothing during the check: no setting changes, no service restarts, no deleted keys, no scripts it finds. It runs no `sudo` (those commands are listed for you, and you decide whether to run them yourself), opens no connections of its own, and never logs in to or tries to connect to a service to check it.
- It never puts environment-variable values, file contents or private keys into the conversation.
- It does not install software for you, run install scripts, or name a phone SSH app.
- It does not cover Windows, and it does not promise that a computer is safe. What it cannot tell, it marks "Not sure".

**Requirements**

- A Mac or Linux computer (Windows is not covered for now).
- An AI agent that can run commands on that computer, such as Claude Code in a terminal. A chat-only assistant that cannot run commands on your computer cannot do this.
- Tailscale is optional. If it is not installed, the guided setup starts with installing it.

**For agents:** start at [`skills/ssh-tailscale-check/SKILL.md`](skills/ssh-tailscale-check/SKILL.md). Its `references/` files are **not auto-loaded**; open each one by the relative path the step links to. To install it as a regular skill, run this from the **repo root** (the folder you cloned). It creates `~/.claude/skills/` if needed and copies the leaf folder; the relative links keep working because `references/` travels with it:

```
mkdir -p ~/.claude/skills
cp -R episodes/ssh-tailscale-check/skills/ssh-tailscale-check ~/.claude/skills/ssh-tailscale-check
```

**Tutorial:** the full illustrated tutorial is at <https://indiehack.in/tutorials/ssh-tailscale>. This skill turns the tutorial's checklist and steps into a process an agent can follow, asking you before every step. Later tutorial skills appear on YouTube first. To get them first, subscribe to [indiehack in](https://www.youtube.com/@indiehackin?sub_confirmation=1) on YouTube.

**Licence:** MIT, Copyright (c) 2026 indiehack in. See the root [LICENSE](../../LICENSE).
