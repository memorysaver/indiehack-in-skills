# 白話術語（glossary）

Opened from [../SKILL.md](../SKILL.md) whenever a term comes up for the first time. Use these explanations as written, or say the same thing more simply. If the reader writes English, translate the meaning without adding claims. How sources are sorted and mapped (official quotes, process rules, inferences and † implementations) is in [sources.md](sources.md).

| 術語 | 白話解釋 |
|---|---|
| SSH | 讓你從另一台裝置登入這台電腦、在上面打指令。 |
| sshd | 這台電腦上負責接 SSH 連線的程式。 |
| OpenSSH | SSH 的軟體。用 `ssh -V` 可以看這台的版本。 |
| 手上這台／要連的那台 | 你正在操作、拿來連別台的叫「手上這台」；被連的叫「要連的那台」。手機連電腦時，手機是手上這台，電腦是要連的那台。 |
| 私鑰／公鑰 | 登入用的一對金鑰：私鑰留在手上這台當鑰匙，公鑰放在要連的那台當鎖。鎖只認對應的那把鑰匙。 |
| 登入用的金鑰 | 就是上面那對私鑰和公鑰，用來證明「是你」。跟「金鑰交換」是兩回事。 |
| 金鑰交換 | 連線一開始，兩邊商量出這一次連線加密用的鑰匙那一步。後量子講的是這一步，不是你登入用的金鑰。 |
| 後量子 | 被認為可以抵抗量子電腦攻擊。OpenSSH 從 9.0 起預設提供後量子的金鑰交換。 |
| passphrase | 替私鑰檔再加的一道密碼，私鑰的私密部分會用它加密。所以忘了 passphrase，這把私鑰就沒辦法用，只能建新的。 |
| 登入密碼 | 登進要連的那台用的密碼。跟 passphrase 是兩回事：passphrase 是私鑰的，登入密碼是那台電腦帳號的。 |
| 指紋（fingerprint） | 一小串用來辨認某把金鑰的字。看指紋不會洩漏金鑰內容。 |
| authorized_keys | 要連的那台上，允許登入的公鑰清單，一行一把，在 ~/.ssh/authorized_keys。 |
| ~/.ssh | 你家目錄底下放 SSH 金鑰和相關設定的資料夾。 |
| root | 最高權限帳號。 |
| sudo | 用管理員權限執行一個指令。改系統設定檔要管理員權限。它可能會要你輸入密碼；密碼只在你自己的終端機裡打，不要貼進對話。 |
| port、監聽 | 程式在某個 port 上「監聽」，就是在那裡等別人連進來。 |
| 0.0.0.0 | 綁在這個位址，就是這台電腦的每一個位址都接，連得到這台電腦的人就可能碰到它。 |
| 127.0.0.1 | 只接受這台電腦自己連。 |
| 環境變數 | 程式啟動時帶著的設定值。同一個帳號跑的程式，包括 AI agent，都可能讀得到。 |
| API 金鑰 | 讓程式去用某個服務的一串鑰匙字串。跟 SSH 的金鑰是不同東西。 |
| Tailscale | 把你自己的電腦和手機串成加密的私人網路（官方叫 tailnet），只有在這個私人網路裡的裝置能互相連。每台裝置會拿到一個 100.x.y.z 位址。 |
| 100.x.y.z | Tailscale 給每台裝置的位址，來自 100.64.0.0/10 這一段。用 `tailscale ip -4` 可以查這台的。 |
| CLI | 命令列工具，在打指令的視窗（終端機）裡用。手機上的 Tailscale 位址，請在 Tailscale app 裡看。 |
| sshd_config | sshd 的設定檔，預設在 /etc/ssh/sshd_config。它可以用 Include 引入別的設定檔（例如 sshd_config.d 資料夾裡的檔）；同一個設定項目，先讀到的值算數。 |
| PasswordAuthentication | 能不能用登入密碼登入。預設是 yes。 |
| KbdInteractiveAuthentication | 另一種會跳出來要你打密碼的登入方式。預設是 yes。 |
| PermitRootLogin | root 能不能直接登入。設成 no 就不准。 |
| ListenAddress | SSH 在哪個位址等連線。預設是這台所有的位址。填這台的 Tailscale 位址，SSH 就只在私人網路上等連線（教學只寫了 Linux 的做法）。 |
| AllowUsers | 只留哪些帳號能登入。沒設的話，所有帳號都能登入。 |
| sshd -T／sshd -t | `sshd -T` 檢查設定並印出實際生效的設定；`sshd -t` 只檢查設定檔有沒有寫錯。改完設定，要讓 sshd 重讀設定才會生效。 |
| 防火牆 | 擋掉從外面進來、沒被允許的連線。Linux 可以用 ufw（Ubuntu 預設的防火牆工具，預設是關的）；Mac 有系統的防火牆。 |
| tailscale0 | Linux 上 Tailscale 的網路介面名稱，ufw 用它來放行從 Tailscale 進來的連線。 |
| 把自己鎖在門外 | 改了設定之後，自己也連不進來。所以要保留一條回得來的路（人在電腦前面，或原本開著的連線不要關）、改之前先備份那個檔、改完開第二個連線測。 |
