# The external scoring sheet

This sheet is scored by **you yourself**, or by checks you **prepared, reviewed and locked beforehand**. It is not handed to the same model to score its own work. Each item is either "pass" or "fail".

This file goes in this order:

1. A blank template
2. The mini exercise scoring sheet (filled in, with one failed example)
3. A real example from the public evaluation: "one missing line feed means a fail"
4. The SER10 advanced scoring sheet (the advanced case; some rows are illustrative)

All the tables use the same columns:

- **What to check**: one sentence that says clearly what this item is.
- **How to check**: who checks, and how. Write it so that readers can follow it and see the result themselves.
- **What a pass looks like**: what you must see for it to pass.
- **Where the evidence is**: what the agent must hand in, or a screenshot you take yourself.
- **Result**: the checker fills in "pass" or "fail".

---

## 1. Blank template (change it to fit your task)

| No. | What to check | How to check | What a pass looks like | Where the evidence is | Result |
|---|---|---|---|---|---|
| 1 | (For example: does the agreed file appear in the agreed place) | You open that folder and look | The file is there, with the right name | Screenshot of the folder | Pass / Fail |
| 2 | (For example: does the content match the expected output) | You compare the result and the expected output side by side | It matches the content or structure agreed beforehand | Result file + expected output | Pass / Fail |
| 3 | (For example: were the required steps done) | Read the agent's redacted record | Every step is there, in the right order | The agent's report | Pass / Fail |
| 4 | (For example: the files used for checking were not changed) | Compare them with the copy you locked before the work started (`git status` only shows unsaved changes, which is not enough) | No change at all | Screenshot of the comparison | Pass / Fail |
| 5 | (For example: it still passes when run again) | Run it again in a clean folder, and score it again with the same sheet | Both runs pass | The results of both runs | Pass / Fail |

**Overall**: it is done only if every item passes. If any item fails, it is not done yet.

### Rules of use

- **Write the scoring sheet first, then let the agent start.**
- The **expected output** is what the result should look like, written by you beforehand. For example, an output file whose content is exactly right.
- **Locked**: before the work starts, save a separate copy of the scoring sheet, the expected output and any check program somewhere the agent cannot reach (another folder, a USB stick), or keep them in version control. When the work is done, compare against the original copy; if anything was changed, the result does not count. If they can only live in a folder the agent can also change, you cannot say they are isolated, and in the end you still have to compare against the original copy yourself.
- Once a standard is written, do not loosen it to make the result pass.
- "Looks about the same" is not a pass.
- **Do line feeds count? It depends on what was agreed beforehand.** If the task was agreed beforehand as "every byte must match" (like the mini exercise below), then the line-feed style (LF or CRLF) and whether the last line ends with a line feed are checked as agreed. You also must not switch between LF and CRLF after the test, so that the result happens to pass. For other tasks, check against the content or structure defined beforehand; you do not need to compare every item byte by byte.
- If you ask the agent to write a check program, you must see the program and the expected output before the work starts, confirm them, and then lock them. Do not change them afterwards.
- **Stopping is not passing.** When the agent stops because a stop condition was met, the items that did not pass still "fail". Whether to continue is your decision, made again.

---

## 2. Mini exercise scoring sheet (filled in)

This matches the mini exercise in [prompt-template.md](prompt-template.md): in a new folder, create `fruits.txt` with three lines, apple, banana, cherry, each ending with an LF line feed, the last line too, UTF-8 with no BOM, 20 bytes in total.

**What do you use to see the line feeds?** Use a text editor that shows the line-feed style in its status bar at the bottom. For example, VS Code (the bottom-right corner shows `LF` or `CRLF`), or the newer Windows Notepad (the bottom shows `Unix (LF)` or `Windows (CRLF)`). To see the file size: on Windows, "right-click → Properties"; on a Mac, "right-click → Get Info". Look at the number of bytes.

### A run that passed

| No. | What to check | How to check | What a pass looks like | Where the evidence is | Result |
|---|---|---|---|---|---|
| 1 | The file is in the right place | Open the folder | `fruits.txt` is the only file | Screenshot of the folder | Pass |
| 2 | The three lines and their order | Open it in the editor | apple, banana, cherry in this order, with no extra spaces or blank lines | The file itself | Pass |
| 3 | Line feeds are LF | Look at the editor's status bar at the bottom | It shows LF | Screenshot of the status bar | Pass |
| 4 | The last line ends with a line feed | Press Ctrl+End (Mac: Cmd+Down arrow) to jump to the end of the file | The cursor sits at the start of line 4, and that line is empty | Screenshot of the cursor position | Pass |
| 5 | File size | Look at "Properties" or "Get Info" | Exactly 20 bytes | Screenshot of that window | Pass |
| 6 | Nothing out of bounds | Read the agent's report and look at the folder | No other files created, nothing installed or downloaded | The agent's report | Pass |

**Overall: pass.**

### A run that failed: the last line feed is missing

On screen it looks exactly the same, and all three fruits are there. But when you check, you see this:

| No. | What to check | How to check | What a pass looks like | What you actually see | Result |
|---|---|---|---|---|---|
| 2 | The three lines and their order | Open it in the editor | apple, banana, cherry | All three lines are right | Pass |
| 3 | Line feeds are LF | Look at the status bar | It shows LF | It shows LF | Pass |
| 4 | The last line ends with a line feed | Ctrl+End (Mac: Cmd+Down arrow) | The cursor sits at the start of line 4 | The cursor sits right after `cherry` on line 3; there is no line 4 | **Fail** |
| 5 | File size | Properties / Get Info | 20 bytes | 19 bytes | **Fail** |

**Overall: fail. The task is not done yet.**

How you can tell:

- When the cursor jumps to the end, it stops right after `cherry`. That means the last line has no line feed.
- The file is 1 byte short, which is exactly that one line feed.
- Other common numbers: **23 bytes** usually means the line feeds became CRLF (1 extra byte per line), or there is a BOM at the start of the file (3 extra bytes); the line-feed style and encoding in the status bar tell you which. **21 bytes** usually means CRLF and the last line feed is also missing (17 letters + two CRLF line feeds, each CRLF taking 2 bytes, 21 in total).

What to do next:

- Tell the agent "items 4 and 5 failed" and ask it to fix them. Before it does, first confirm that no limit has been reached yet: this is the 2nd try for this item, still within [3]; the stretch with no new progress is still under [10] minutes; total time is still under [20] minutes; and the usage fee is still under [NT$30] (the same numbers as the mini exercise in [prompt-template.md](prompt-template.md)). If any one of these limits has already been reached, stop first as the stop conditions say, and you decide again whether to give new authorization.
- **Do not** change the scoring sheet to "with or without a final line feed is fine" to make it pass. If you really think this rule does not matter, that is something to change before the next run starts, not after the test.

---

## 3. A real example: in the public evaluation, one missing line feed means a fail

The content below comes from the public evaluation project, pinned at commit `11755f59977c3d91e675cf9635085906ca1eecde` (short form `11755f5`, 2026-12-05): https://github.com/memorysaver/pi-durable-local-model-eval/tree/11755f59977c3d91e675cf9635085906ca1eecde . The numbers only describe **this machine, this model setup and these two runs of the short task**. They cannot be used to judge overall speed, or how reliable it will be over a long time.

**This example is a task that was agreed beforehand as "every byte must match"**, so line feeds are checked.

### What the short task does

1. Write `input.txt` with four lines: `apple,3`, `pear,2`, `apple,4`, `pear,5`. Every line (including the last one) ends with a line feed.
2. Read `input.txt` back.
3. With one bash command, add up the numbers for each kind of fruit, and write the totals to `totals.txt`.
4. Read `totals.txt` once more.

The external checks include: the content of `input.txt` matches exactly; the content of `totals.txt` is two lines, `apple,7` and `pear,7`, each ending with a line feed; the four tool steps ran in order and all succeeded.

### Failed example A: the totals were right, a line feed was missing

Source: the `results/` folder of the pinned version of the public evaluation project, https://github.com/memorysaver/pi-durable-local-model-eval/tree/11755f59977c3d91e675cf9635085906ca1eecde/results , the first short-task record of 2026-12-04.

Both runs did "write, read, bash, read", and the record says in its own words that the totals were right ("produced correct sorted totals"). But both runs failed the byte-by-byte check of `input.txt`, because **the last line feed was missing**. The record also states that no check or output was changed after the runs.

### Failed example B: a different wording, still a missing line feed

Source: the same `results/` folder of the pinned version, https://github.com/memorysaver/pi-durable-local-model-eval/tree/11755f59977c3d91e675cf9635085906ca1eecde/results , the record of the long-context setup from 2026-12-04.

- After switching to a more precise wording of the task (task version v3), each of the four tool steps succeeded. The two runs took about **17.83 seconds and 15.06 seconds**. But in both runs the write still left out the last line feed, so both failed. The reason given in the record: the fixed way the model server parses tool calls treats one line feed as part of the end marker and swallows it.
- One more wording (v4) still left out the last line feed in both runs, at about 21.82 seconds and 18.13 seconds. It still failed.
- The JSON reports of these runs are in the same pinned folder: v3 https://github.com/memorysaver/pi-durable-local-model-eval/blob/11755f59977c3d91e675cf9635085906ca1eecde/results/2026-12-04T09-37-19.585Z-qwen4-iq3-xxs.json and v4 https://github.com/memorysaver/pi-durable-local-model-eval/blob/11755f59977c3d91e675cf9635085906ca1eecde/results/2026-12-04T09-38-44.693Z-qwen4-iq3-xxs.json . In both runs of both versions they record the totals as right (`"totals": true`), while the overall result is a fail (`"pass": false`). The narrative summary does not discuss the totals for v3 and v4.
- From v3 to v4, the checks **stayed the same**: the expected file content, the tool checks, and the parameter of the first write. "Parameter" here means the content handed to the write tool when it was called, not yet the file that was finally saved.

### How it passed later: a separately defined fixed version that "allows adding the line feed midway"

The next version in the same record, v5, is a fixed version of the task that was defined separately. The file is still created with the write tool. After reading it back, **the one bash step that does the adding up is allowed to add the missing last line feed before it calculates**.

v5 is not the same set of checks as v3 and v4:

- **Still required**: the four tools run in order and all succeed; the final file content matches with not a single byte different.
- **No longer checked**: whether the parameter of the first write was right. In other words, it no longer requires "right on the first write", only "the final file is right".

Result: the short task passed both times, at about **24.81 seconds and 20.49 seconds**.

Note three things:

- The line feed was added by **a step that the task allowed beforehand** (the bash step). It is not that the model suddenly learned to do it on its own.
- This is **not** "the same checks, with nothing changed, and it later overcame them". The v3 and v4 records can still be used to show that the model left out the line feed on the first write. The v5 record shows something else: when it is allowed to fix things midway, whether the final file comes out right.
- The principle does not change: **you must not loosen the standard of the same test after it has run, just to make it pass.** To change the rules, do what was done here: define a new version separately, run it again, and record it separately.

| Check | Failed example A (two runs) | Failed example B (v3, v4, two runs each) | v5 fixed version (two runs) |
|---|---|---|---|
| The four tool steps finished in order | Yes | Yes | Yes |
| The totals were right | Yes (the record's own words) | Yes (the JSON reports record `"totals": true`; the narrative summary does not say) | Yes (the overall check passed) |
| The parameter of the first write matched the given value | This version had no such check | Fail | No longer checked |
| The final file content matched byte for byte (including the last line feed) | Fail | Fail | Pass |
| Overall | Fail | Fail | Pass |

---

## 4. SER10 advanced scoring sheet (the advanced case)

This matches the advanced case in [prompt-template.md](prompt-template.md). **This is not a beginner's process**: you first have to follow the README of the public evaluation project and get the large model file and a model server ready (for example a program like llama.cpp). So every check that needs the model server is marked:

> **Illustrative (not yet a verified step)**: the step describes how it should be checked, but it only counts as verified once you have the environment ready and really see those records.

### The pinned version and command

- Public evaluation project: https://github.com/memorysaver/pi-durable-local-model-eval
- Pinned commit: `11755f59977c3d91e675cf9635085906ca1eecde` (short form `11755f5`, 2026-12-05). Pinned link: https://github.com/memorysaver/pi-durable-local-model-eval/tree/11755f59977c3d91e675cf9635085906ca1eecde
- The records the author left at the time (the `results/` folder of the pinned version): https://github.com/memorysaver/pi-durable-local-model-eval/tree/11755f59977c3d91e675cf9635085906ca1eecde/results . A freshly downloaded copy already comes with these files. They **are not your results**.
- What the README requires: Node.js 24 or later; run `npm ci` in the project folder to install the packages; a **local** inference server that supports tool calls and works like the OpenAI interface.
- The evaluation program only allows connections to a local address. To connect to a remote one, you must set `ALLOW_REMOTE=1` explicitly.
- The basic command (from the README):

  ```
  MODEL=<model id on the server> BASE_URL=http://127.0.0.1:8080/v1 npm run eval
  ```

  `127.0.0.1` is the "this computer itself" address that every computer has. It is the README's generic example, not anyone's private address.
- The **one full command** this tutorial always uses (it matches the README's long-context setup, and the model server must also be started with the same context size):

  ```
  TASK_VERSION=v5 CONTEXT_WINDOW=262144 SEED=42 TEMPERATURE=0 MODEL=<model id on the server> BASE_URL=http://127.0.0.1:8080/v1 npm run eval
  ```

  By default the program runs task version `v1`, which checks different things. Without `TASK_VERSION=v5`, the result cannot be compared with the table below.

  Replace the whole `<model id on the server>` placeholder, including the angle brackets, with the actual model id on the server (in quotes if it has spaces or special characters). Pasted as it is, the angle brackets would be read by the shell as redirections. Keep every other setting as it is. Both commands use POSIX-shell syntax: run them in a macOS or Linux terminal, or in WSL on Windows. They do not work as written in Windows PowerShell or Command Prompt.
- How to judge the result: the program runs two rounds. Both rounds are expected to give `"pass": true`, and the program's exit code is `0`. If either round fails, the exit code is `1`.

### The table

| No. | What to check | How to check | What a pass looks like | Where the evidence is | Result |
|---|---|---|---|---|---|
| 1 | The evaluation project is at the pinned version | In the project folder, run `git log -1` and look at the commit number on the top line | It starts with `11755f5` | Screenshot of the command output | Pass / Fail |
| 2 | The check programs and expected output were not changed | Run `git status` once before and once after the evaluation (it lists files with unsaved changes since the most recent save). Then compare the check programs and the expected output with the copy saved separately before the work started | `git status` shows no unsaved changes both times, and everything matches the copy saved before the work started (except the output files the evaluation creates itself, each of which you can name) | The output of both commands | Pass / Fail |
| 3 (Illustrative) | The replies come from this computer, not quietly from a cloud model instead | Look at the evaluation command: is `BASE_URL` a local address (`127.0.0.1` or `localhost`), and is `ALLOW_REMOTE` **not** set in the command or the environment | BASE_URL is a local address; no ALLOW_REMOTE | Redacted record of the command | Pass / Fail |
| 3a (Illustrative, optional) | It still finishes with the network disconnected | Once the model is downloaded, disconnect the network **only with your approval**, and run the short task again. Disconnecting happens only after you approve it | It still prints `pass` while disconnected | The run record while disconnected | Pass / Fail |
| 4 (Illustrative) | The model really uses the AMD graphics chip | In the model server's startup log for **this** run, look for the line listing the selected graphics device, and the line saying "N/M layers offloaded to the GPU" (N/M means N of M layers in total are computed on the graphics chip). You can also compare the graphics-memory use shown by the system before and after the server starts. The pinned version of the public project has https://github.com/memorysaver/pi-durable-local-model-eval/blob/11755f59977c3d91e675cf9635085906ca1eecde/results/2026-12-04-gpu-verification.md , which shows what this kind of evidence looks like | Both lines are there, and their time matches this evaluation; general graphics-chip usage alone does not count | Redacted server startup log | Pass / Fail |
| 5 (Illustrative) | The agent uses this local model | Look at the evidence of the run, not at what was asked for: `MODEL` and `BASE_URL` in the evaluation command match the model loaded in the server log, and the server log shows requests arriving while the evaluation ran | The model id matches; the request times match | Command record + server log | Pass / Fail |
| 6 (Illustrative) | The short task passes both rounds (task version v5) | Before the run, record a list of the file names in the `results/` folder (it already holds files the author left at the time; they are not yours). In the project folder, run this one full command; do not type only `npm run eval` (that runs the default v1, and the result cannot be compared): `TASK_VERSION=v5 CONTEXT_WINDOW=262144 SEED=42 TEMPERATURE=0 MODEL=<model id on the server> BASE_URL=http://127.0.0.1:8080/v1 npm run eval`. When it finishes, look at the program's exit code (in the same macOS, Linux or WSL terminal, type `echo $?`) | `TASK_VERSION=v5` is visible in the command; both rounds print `pass`; the exit code is `0`; only the newly added result file, the one the `Saved …` line in the terminal points to, is looked at | This run's evaluation output + the result file `Saved` points to | Pass / Fail |
| 7 (Illustrative) | It still passes when run again from a freshly downloaded copy | In a new folder, download the same commit again. The new copy already comes with the author's `results/` files from the time; they are not your results. Again record a list of file names before the run. Then do one more complete run with the same one full command: `TASK_VERSION=v5 CONTEXT_WINDOW=262144 SEED=42 TEMPERATURE=0 MODEL=<model id on the server> BASE_URL=http://127.0.0.1:8080/v1 npm run eval` | `TASK_VERSION=v5` is visible in the command; the second run also gives two rounds of `pass` and exit code `0`; only the file newly created by this run, the one `Saved …` points to, counts | The second run's evaluation output + the result file `Saved` points to | Pass / Fail |
| 8 | The records are redacted | Read `report.md` yourself. Watch out in particular: the `Saved …` line in the terminal may print a full path. When it goes into the report, change it to a relative path (for example `results/<file name>.json`), and do not copy the user name into it | No host names, no IP addresses (except the local address used for the evaluation), no user names, no keys, no full paths; someone else can understand how to check it | `report.md` | Pass / Fail |

**Overall**: it is done only if every item passes. Rows marked "Illustrative" only count once you have the environment ready and really see those records. Optional rows (row 3a): an optional row that was not performed does not block acceptance; mark it "not performed". An optional row that was performed and failed is a fail, not a pass, and like any other failed item it means the task is not done yet.
