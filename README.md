# indiehack-in-skills

這是 YouTube 頻道 [indiehack in](https://www.youtube.com/@indiehackin) 的公開技能組：我們把實際用來做開放資料地點短片的流程，整理成你可以交給自己的 Claude Code 照著跑的 skill。

**怎麼開始**

1. 把這個 repo clone 下來，在資料夾裡打開 Claude Code。
2. 跟它說：「讀這個 repo，從 `episodes/shibuya-crossing/skills/open-data-place-short/SKILL.md` 總流程開始，我想做澀谷十字路口。」
3. 它會直接開始研究和量測，只在三個地方停下來問你：節拍與長度、資訊卡、配樂。想照這集的設定做，回答「用預設」就可以。

預設會重做這集的場景、運鏡、資訊卡與配樂（基本版，片尾字卡另加 OpenStreetMap 標示）；頻道版的片頭文案、標誌與片尾動畫不包含在內，資訊卡插畫和廣告看板圖片需另行準備。

流程可以照跑，也很歡迎自己做變化，像是改配色、換風格，做成你自己的版本。

更新和製作筆記在 [indiehack.in](https://indiehack.in)。更多有趣的原理解說，歡迎[訂閱 YouTube 的 indiehack in](https://www.youtube.com/@indiehackin?sub_confirmation=1)。

> Inspired by [simcraft](https://github.com/dotslashsimran/simcraft) by Simran Sachdeva — the Shibuya Crossing episode's perspective-illusion camera and look come from its `skills/video/perspective-illusion` skill (MIT).

This repository holds the skill text, templates and scripts. Each film has its own folder under `episodes/`. Open that folder’s README for prerequisites, the font and install checks, run order, credits and licence notes.

## For agents: how the skills load

The skills are nested by category, for example `episodes/shibuya-crossing/skills/research/open-city-model/SKILL.md`. Skill loaders, Claude Code included, look for `<skills folder>/<name>/SKILL.md` (such as `~/.claude/skills/<name>/SKILL.md`). They will **not** discover the nested skills in this repo on their own. Use one of these:

- **Work inside the clone (simplest).** Open this repo and start from the master flow, [`episodes/shibuya-crossing/skills/open-data-place-short/SKILL.md`](episodes/shibuya-crossing/skills/open-data-place-short/SKILL.md). No flattening is needed, but the agent must open each skill by the path the master flow links to; nothing is loaded automatically.
- **Or copy each leaf skill folder** to `~/.claude/skills/<name>`. The copy commands, and the `$EPISODE` variable that script paths need after a copy, are in the [episode README](episodes/shibuya-crossing/README.md#install-the-skills).

Steps 1–2 of the master flow (research and measurements) start right away; the only stops are its three documented interviews.

## Episodes

| Episode | What’s inside |
|---|---|
| [澀谷十字路口 Short (Shibuya Crossing)](episodes/shibuya-crossing/) | 我們如何用官方開放資料研究、建模、渲染並包裝這支插畫風澀谷十字路口短片 · How we researched, modelled, rendered and packaged the illustrated Shibuya scramble short |
| [SSH & Tailscale check](episodes/ssh-tailscale-check/) | A read-only SSH and Tailscale check of your Mac or Linux computer, then optional step-by-step setup: phone to computer, SSH keys, password login off, firewall |
| [Aim-high prompt](episodes/prompt-to-aim-high/) | Drafts an ambitious prompt and an external scoring sheet for your coding agent (goal, done condition, boundaries, stop limits), then hands it over to run in a new conversation; it never runs the prompt itself |

## Licence

Original writing and scripts are under the MIT Licence, Copyright (c) 2026 indiehack in — see [LICENSE](LICENSE). Third-party files (notably the simcraft perspective-illusion work, MIT, Copyright (c) 2026 Simran Sachdeva) and the data licences (PLATEAU PDL 1.0, OSM ODbL, Commons per file) keep their own terms and are not relicensed. See the episode’s [CREDITS](episodes/shibuya-crossing/CREDITS.md) and [LICENSING](episodes/shibuya-crossing/LICENSING.md).
