# 白話術語（glossary）

Opened from [../SKILL.md](../SKILL.md) whenever a term comes up for the first time. Use these explanations as written, or say the same thing more simply. If the reader writes English, translate the meaning; do not add claims.

| 術語 | 白話解釋 |
|---|---|
| SSH | 讓你從另一台裝置打指令，操作這台電腦。 |
| sshd | 這台電腦上負責接 SSH 連線的程式。 |
| OpenSSH | SSH 的軟體。9.0 版以後，預設就用後量子的金鑰交換。 |
| 手上這台／要連的那台 | 你正在操作的裝置叫「手上這台」，被連的叫「要連的那台」。手機連電腦時，手機是手上這台，電腦是要連的那台。 |
| 私鑰／公鑰 | 登入用的一對金鑰：私鑰留在手上這台當鑰匙，公鑰放在要連的那台當鎖。鎖只認對應的那把鑰匙。 |
| passphrase | 替私鑰檔再加的一道密碼。忘了就救不回來，只能建一把新的金鑰，再把新的公鑰放到要連的機器上。 |
| 登入密碼 | 登進要連的那台用的密碼。跟 passphrase 是兩回事：passphrase 是私鑰的，登入密碼是那台電腦的。 |
| 指紋（fingerprint） | 一小串用來辨認某把金鑰的識別碼。看指紋不會洩漏金鑰內容。 |
| authorized_keys | 要連的那台上，允許登入的公鑰清單，一行一把。預設在 ~/.ssh/authorized_keys。 |
| ~/.ssh | 你家目錄底下放 SSH 金鑰和相關設定的資料夾。 |
| 金鑰交換 | 連線一開始、雙方約定加密用的鑰匙那一步。跟你登入用的金鑰是兩回事。 |
| 後量子 | 被認為可以抵抗量子電腦攻擊。 |
| root | 最高權限帳號。 |
| sudo | 用管理員權限執行一個指令。改系統設定檔要管理員權限。它可能會要你輸入密碼；密碼只在你自己的終端機裡打，不要貼進對話。 |
| port、監聽 | 程式在某個 port 上「監聽」，就是在那裡等別人連進來。 |
| 0.0.0.0 | 綁在這個位址，就是所有 IPv4 的網路介面都接，連得到這台電腦的人就可能碰到它。 |
| 127.0.0.1 | 只接受這台電腦自己連。 |
| 環境變數 | 程式啟動時帶著的設定值。同一個帳號跑的程式，包括 AI agent，都可能讀得到。 |
| Tailscale | 把你的電腦和手機串成加密的私人網路（官方叫 tailnet）。每台裝置會拿到一個 100.x.y.z 位址。 |
| 100.x.y.z | Tailscale 給每台裝置的位址，來自 100.64.0.0/10 這一段。Tailscale 官方說這些位址不會暴露在公開網路上。 |
| CLI | 命令列工具，在打指令的視窗（終端機）裡用。iOS、Android 沒有 Tailscale 的 CLI。 |
| sshd_config | sshd 的設定檔，一般在 /etc/ssh/sshd_config。改它要管理員權限。它可以用 Include 再引入別的設定檔；同一個設定項目，先讀到的值生效。 |
| PasswordAuthentication、KbdInteractiveAuthentication | 兩種打密碼登入的方式。兩個都設成 no，就是不收打密碼的登入、只收金鑰。 |
| PermitRootLogin | root 能不能直接登入。設成 no 就不准。 |
| ListenAddress | SSH 在哪個位址等連線。填 Tailscale 給這台的位址，SSH 就只在私人網路上等連線（教學只寫了 Linux 的做法）。 |
| AllowUsers | 只留哪些帳號能登入。沒設的話，OpenSSH 手冊說所有帳號都能登入。 |
| sshd -T／sshd -t | `sshd -T` 印出 sshd 實際生效的設定；`sshd -t` 只檢查設定檔有沒有寫錯。改完設定，sshd 要重讀設定才會生效。 |
| 防火牆 | 擋掉從外面進來的連線。Linux 可以用 ufw（Ubuntu 預設的防火牆工具，預設是關的）；Mac 是系統的應用程式防火牆。 |
| tailscale0 | Linux 上 Tailscale 網路介面的名字。 |
| 把自己鎖在門外 | 改了設定之後，自己也連不進來。所以要先另開一個連線測試、原來的連線先不要關、改之前先備份。 |
