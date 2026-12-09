# Aim-high prompt: draft an ambitious prompt and its scoring sheet

A skill for your own coding agent (an AI helper that can read and write files in a folder you open, and asks before important actions). It helps you write one prompt that aims high: a goal so ambitious it almost feels unreasonable, what counts as done, a scoring sheet that is scored outside the model, boundaries the agent must ask about first, and numbers that say when to stop. Your agent's ceiling is often the goal you give it.

**This skill only drafts.** When the draft is final, you paste it into a **new** conversation and run it there. A fresh conversation keeps the drafting apart from the work. The independent check comes from you, or from checks you locked before the start.

**Start:** clone this repo, open your coding agent in the repo folder, and say: "Read `episodes/prompt-to-aim-high/skills/aim-high-prompt/SKILL.md` and help me draft a prompt for my task." It first explains, in the language you write in, what it will and will not do, and starts only after you say yes.

**What it does**

- Asks whether your task is objective (it can be checked against a fixed answer) or a subjective design task (a page, a brand, music, a product shape), and uses the matching template.
- Asks you to answer two questions yourself before anything is drafted: is the result easy to verify? Is a mistake cheap? It never answers them for you. If the result cannot be verified, it helps you add a way to check it, or suggests a smaller goal or the mini exercise first.
- Collects every required field in one question: goal, inputs, output location, done condition, scoring sheet, who checks the result, allowed scope and stop limits. If something is missing, it only lists the questions.
- Drafts the prompt and the scoring sheet from the templates, with every guard in place: ask-before-acting stays on; general boundaries the agent asks about first; stop numbers (the same item [3] tries, [30] minutes with no new progress, [2] hours total or your spending cap, whichever comes first); a restatement that lists the steps expected to need your approval; and "stop and ask if any required field is empty".
- Shows you the draft, waits for your edits, and hands over the final version with a reminder: paste it into a new conversation and keep the tool's ask-before-acting mode on.
- For first-timers, it offers a small, already filled-in mini exercise (`fruits.txt`, three lines, exactly 20 bytes) to practise the process. It hands it over only after you have answered the two questions yourself and confirmed the draft and its preset limits.

**What it does not do**

- It never runs the drafted prompt, and never starts your task in the same conversation.
- It does not change your project, your computer, system settings or the boot menu, and does not write a file without your yes.
- It never suggests auto-approve, skip-permissions or any mode that automatically allows every action.
- It does not score the result. You do, or checks you locked before the start do. The agent that does the work only hands in evidence, and a run that stopped without meeting the standard is never called a pass.
- It does not promise an award. Award names (Awwwards, The Webby Awards, FWA) appear only as plain text. Used only as quality benchmarks; not affiliated with these organizations, and no award is implied or promised.
- It does not ask for or print keys, passwords, host names, connection settings or other private information.

**Files**

- [`skills/aim-high-prompt/SKILL.md`](skills/aim-high-prompt/SKILL.md): the steps the agent follows.
- [`references/prompt-template.md`](skills/aim-high-prompt/references/prompt-template.md): before you start, the pre-start checklist, the copyable template, the mini exercise, and the advanced case. The advanced case is a re-written demo version made from the goal of this episode's real run: running a local model on the built-in AMD graphics of a Beelink SER10, a small computer that cost about NT$60,000 (the host's own rough figure). It is not the original prompt, and not a starting point for beginners.
- [`references/scoring-sheet.md`](skills/aim-high-prompt/references/scoring-sheet.md): the blank scoring sheet and its rules, the mini exercise sheet with a failed example, a real "one missing line feed" example from the [public evaluation](https://github.com/memorysaver/pi-durable-local-model-eval/tree/11755f59977c3d91e675cf9635085906ca1eecde) (pinned commit `11755f5`), and the advanced scoring sheet.
- [`references/design-task.md`](skills/aim-high-prompt/references/design-task.md): choosing the route, the rules for award names, and the copyable design-task prompt.

**Requirements**

- To draft: any AI agent that can read the files in this repo.
- To run the finished prompt: a coding agent tool that can read and write files in a folder you open and that asks before important actions. A chat window that cannot touch your files can help you draft, but cannot run it.
- A new folder, or a computer that does not matter much, and a backup of important data.
- Nothing to install for the mini exercise. The advanced case needs much more; see its own notes.

**For agents:** start at [`skills/aim-high-prompt/SKILL.md`](skills/aim-high-prompt/SKILL.md). Its `references/` files are **not auto-loaded**; open each one by the relative path the step links to. If your agent loads skills from a skills folder, copy the whole leaf folder there; the relative links keep working because `references/` travels with it. From the **repo root**:

```
cp -R episodes/prompt-to-aim-high/skills/aim-high-prompt <your-skills-folder>/aim-high-prompt
```

**Licence:** MIT, Copyright (c) 2026 indiehack in. See the root [LICENSE](../../LICENSE).

**Tutorial:** the full tutorial is at <https://indiehack.in/tutorials/prompt-to-aim-high>, and the episode video is at <https://youtu.be/1d4DnY21qUc>. Everything here works without a subscription. If you would like more hands-on breakdowns like this one, you are welcome to subscribe to the [indiehack in YouTube channel](https://www.youtube.com/@indiehackin) and to visit <https://indiehack.in> for more.
