# SSH／Tailscale 安全檢查

這是一個交給你自己的 coding agent（例如 Claude Code）照著跑的 skill。它先對你的電腦做「唯讀」安全檢查：看 SSH 和 Tailscale 的設定，是不是只讓你信任的裝置進得來，再用白話回報。之後如果你想要，它可以一步步帶你把手機和這台電腦連起來。

**怎麼開始**

1. 把這個 repo clone 下來，在資料夾裡打開 Claude Code。
2. 跟它說：「讀 `episodes/ssh-tailscale-check/skills/ssh-tailscale-check/SKILL.md`，照它幫我檢查這台電腦」
3. 它會先說明要檢查哪六件事、會用哪些唯讀指令，等你說「可以」才開始。

**它會做什麼**

- 檢查六件事：正在監聽的 port、SSH 設定與 OpenSSH 版本、金鑰（類型、指紋、有沒有 passphrase、authorized_keys）、防火牆、環境變數和家目錄裡有沒有明文的密碼或 API 金鑰、Tailscale 位址與 SSH 是不是只在這個位址上等連線。
- 依嚴重程度排出問題，每項附一個修法建議，也寫出「最壞會怎樣」和「怎麼回復」。
- 報告之後問你一次：要不要一步步把手機和這台電腦連起來。你說要才開始；每一個會改設定的動作，都會先說明、等你明確同意才做，一次只做一個。動到 SSH 設定或防火牆之前，會先處理「把自己鎖在門外」的風險：原來的連線不要關、另開一個連線確認金鑰登得進去、先放行 Tailscale 再開防火牆。

**它不會做什麼**

- 檢查階段不改任何設定、不重啟服務、不刪金鑰、不執行找到的腳本，也不用 sudo；需要 sudo 的步驟先跳過，最後告訴你是哪幾步。
- 不建立任何新連線，不為了檢查去登入或試連服務。
- 不把環境變數的值、檔案內容或私鑰內容貼進對話；只回報名稱和結論。
- 不幫你裝軟體、不跑安裝腳本，也不指定手機要用哪個 SSH app。
- 不保證安全；看不出來的地方會寫「不確定」。

**需要的環境**

- Mac 或 Linux 電腦（目前不涵蓋 Windows）。
- 一個能在你電腦上跑指令的 AI agent，例如終端機裡的 Claude Code。只能聊天、不能在電腦上執行指令的做不到。
- 有沒有裝 Tailscale 都可以；沒裝的話，檢查會照實寫出來。

**和教學頁的關係**

完整的圖文教學在 [indiehack.in/tutorials/ssh-tailscale](https://indiehack.in/tutorials/ssh-tailscale)。這個 skill 把教學裡的檢查清單和步驟，整理成 agent 可以照著做的流程。

之後的教學 skill 會先放在 YouTube，想先拿到就訂閱 [indiehack in](https://www.youtube.com/@indiehackin?sub_confirmation=1)

---

## SSH and Tailscale check

A skill for your own coding agent (Claude Code, for example). It runs a **read-only** security check of your Mac or Linux computer: does your SSH and Tailscale setup let in only the devices you trust? The report is in plain language. Afterwards, if you want, it guides you step by step through connecting your phone to that computer.

**Start:** clone this repo, open Claude Code inside it, and say: "Read `episodes/ssh-tailscale-check/skills/ssh-tailscale-check/SKILL.md` and use it to check this computer." It first explains what it will check and which read-only commands it will use, and starts only after you say yes.

**What it does**

- Six checks: listening ports; SSH settings and OpenSSH version; keys (type, fingerprint, passphrase, `authorized_keys`); firewall; plaintext passwords or API keys in environment variables and the home folder (names and paths only); and the Tailscale address, plus whether SSH listens only on it.
- A report ordered by severity. Each problem gets one suggested fix, with its worst case and how to recover.
- An optional, one-time offer to connect your phone to the computer over Tailscale and SSH keys. Every change is explained and waits for your explicit yes, one change at a time. Lock-out risks are handled before any SSH or firewall change: keep the original connection open, confirm key login over a second connection, check the effective `sshd` settings and syntax before a reload, and allow the Tailscale interface before the firewall blocks anything.

**What it does not do**

- It changes nothing during the check, runs no `sudo` (those steps are listed for you), opens no new connections, and never puts environment-variable values, file contents or private keys into the conversation.
- It does not install software for you, run install scripts, or name a phone SSH app.
- It does not cover Windows, and it does not promise that a computer is safe.

**Requirements:** a Mac or Linux computer; an AI agent that can run commands on it. Tailscale is optional.

**For agents:** start at [`skills/ssh-tailscale-check/SKILL.md`](skills/ssh-tailscale-check/SKILL.md). Its `references/` files are **not auto-loaded**; open each one by the relative path the step links to. To install it as a regular skill, copy the leaf folder; the relative links still work because `references/` travels with it:

```
cp -R skills/ssh-tailscale-check ~/.claude/skills/ssh-tailscale-check
```

**Tutorial:** the illustrated tutorial this skill follows is at <https://indiehack.in/tutorials/ssh-tailscale>. New tutorial skills appear first on YouTube: [subscribe to indiehack in](https://www.youtube.com/@indiehackin?sub_confirmation=1).

**Licence:** MIT, Copyright (c) 2026 indiehack in. See the root [LICENSE](../../LICENSE).
