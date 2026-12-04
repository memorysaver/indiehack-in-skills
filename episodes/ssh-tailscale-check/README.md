# SSH／Tailscale 安全檢查與設定引導

這是一個交給你自己的 coding agent（例如 Claude Code）照著跑的 skill。它先對你的電腦做「唯讀」安全檢查：看 SSH 和 Tailscale 的設定，是不是只讓你信任的裝置進得來，再用白話回報。之後如果你想要，它可以一步步帶你設定：把手機（或另一台電腦）和這台電腦用 Tailscale 連起來、建 SSH 金鑰、關掉登入密碼、加防火牆。

**怎麼開始**

1. 把這個 repo clone 下來，在 repo 的資料夾裡打開 Claude Code。
2. 跟它說：「讀 `episodes/ssh-tailscale-check/skills/ssh-tailscale-check/SKILL.md`，照它幫我檢查這台電腦」
3. 它會先說明要檢查哪六件事、會用哪些唯讀指令，問你這台是「手上這台」還是「要連的那台」，等你說「可以」才開始。

**它會做什麼**

- 檢查六件事：正在監聽的 port 與綁定位址、SSH 實際生效的設定與 OpenSSH 版本、金鑰（類型、指紋、有沒有 passphrase、authorized_keys）、防火牆、環境變數和家目錄裡有沒有明文的密碼或 API 金鑰（只列名稱和路徑）、Tailscale 位址與 SSH 是不是只在這個位址上等連線。
- 報告分開寫「已確認的問題」和「要先確認的項目」，已確認的依嚴重程度排列，每項附一個修法建議，也寫出最壞會怎樣、怎麼回復。
- 報告之後問你一次要不要一步步設定。你說要才開始，而且每一個會改東西的動作都先說明、等你明確同意才做，一次只做一個。
- 動到 SSH 設定、防火牆、authorized_keys 或更新 OpenSSH 之前，先確認你有一條回得來的路（人在電腦前面，或原本開著的連線不關）；沒有就不改。關登入密碼前先用第二個連線確認金鑰登得進去；改設定前備份真正要改的那個檔；改完先檢查語法、再讓 sshd 重讀設定；防火牆先放行 Tailscale 再擋其他。

**它不會做什麼**

- 檢查階段不改任何設定、不重啟服務、不刪金鑰、不執行找到的腳本，也不用 sudo；需要 sudo 的指令會列給你，由你決定要不要自己跑。
- 不自己建立連線，不為了檢查去登入或試連服務。
- 不把環境變數的值、檔案內容或私鑰內容貼進對話。
- 不幫你裝軟體、不跑安裝腳本，也不指定手機要用哪個 SSH app。
- 不保證安全；看不出來的地方會寫「不確定」。`skills/ssh-tailscale-check/references/sources.md` 分開列出官方原文、這個 skill 自己的流程規則、從原文推得的說法，以及沒有官方來源的 † 實作。

**需要的環境**

- Mac 或 Linux 電腦（目前不涵蓋 Windows）。
- 一個能在你電腦上跑指令的 AI agent，例如終端機裡的 Claude Code。只能聊天、不能在電腦上執行指令的做不到。
- 有沒有裝 Tailscale 都可以；沒裝的話，引導會從安裝開始。

**和教學頁的關係**

完整的圖文教學在 [indiehack.in/tutorials/ssh-tailscale](https://indiehack.in/tutorials/ssh-tailscale)。這個 skill 把教學裡的檢查清單和步驟，整理成 agent 可以照著做、而且每一步都先問你的流程。

之後的教學 skill 會先放在 YouTube，想先拿到就訂閱 [indiehack in](https://www.youtube.com/@indiehackin?sub_confirmation=1)

---

## SSH and Tailscale check, with guided setup

A skill for your own coding agent (Claude Code, for example). It runs a **read-only** check of your Mac or Linux computer: does your SSH and Tailscale setup let in only the devices you trust? The report is in plain language. Afterwards, if you want, it walks you through the setup: Tailscale on both devices (a phone or another computer), SSH keys, turning off password login, `ListenAddress`, `AllowUsers` and the firewall.

**Start:** clone this repo, open Claude Code in the repo folder, and say: "Read `episodes/ssh-tailscale-check/skills/ssh-tailscale-check/SKILL.md` and use it to check this computer." It first explains what it will check and which read-only commands it will use, and starts only after you say yes.

**What it does**

- Six read-only checks: listening ports and their addresses; effective SSH settings and the OpenSSH version; keys (type, fingerprint, passphrase, `authorized_keys`); firewall; plaintext passwords or API keys in environment variables and the home folder (names and paths only); and the Tailscale address, plus whether SSH listens only on it.
- A report that keeps confirmed problems apart from items still to confirm. Each confirmed problem comes with one suggested fix, its worst case, and how to recover.
- An optional, one-time offer of guided setup. Every change is explained and waits for your explicit yes, one change at a time.
- Before any change that can affect SSH access or the firewall (including removing `authorized_keys` lines and updating OpenSSH), you need a confirmed way back in (you are at the computer, or an open connection stays open); without one, those changes are skipped. Key login is confirmed over a second connection before password login is turned off. The exact file that holds a setting is backed up before it is edited. `sshd -t` runs before `sshd` rereads its settings. `ufw` allows `tailscale0` before it denies anything. Removing the `22/tcp` rules, if you want it, is always the last step, after the remaining rules are checked.
- [`references/sources.md`](skills/ssh-tailscale-check/references/sources.md) lists the official quotes behind the technical claims. It keeps them apart from the skill's own process rules, the inferences drawn from the quotes, and the † implementation choices that no official source covers.

**What it does not do**

- It changes nothing during the check, runs no `sudo` (those commands are listed for you), opens no connections of its own, and never puts environment-variable values, file contents or private keys into the conversation.
- It does not install software for you, run install scripts, or name a phone SSH app.
- It does not cover Windows, and it does not promise that a computer is safe.

**Requirements:** a Mac or Linux computer; an AI agent that can run commands on it. Tailscale is optional.

**For agents:** start at [`skills/ssh-tailscale-check/SKILL.md`](skills/ssh-tailscale-check/SKILL.md). Its `references/` files are **not auto-loaded**; open each one by the relative path the step links to. To install it as a regular skill, run this from the **repo root** (the folder you cloned). It creates `~/.claude/skills/` if needed and copies the leaf folder; the relative links keep working because `references/` travels with it:

```
mkdir -p ~/.claude/skills
cp -R episodes/ssh-tailscale-check/skills/ssh-tailscale-check ~/.claude/skills/ssh-tailscale-check
```

**Tutorial:** the illustrated tutorial this skill follows is at <https://indiehack.in/tutorials/ssh-tailscale>. New tutorial skills appear first on YouTube: [subscribe to indiehack in](https://www.youtube.com/@indiehackin?sub_confirmation=1).

**Licence:** MIT, Copyright (c) 2026 indiehack in. See the root [LICENSE](../../LICENSE).
