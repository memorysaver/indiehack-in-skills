# Guided setup, parts H–J: other programs, secrets, OpenSSH version

Opened from [../SKILL.md](../SKILL.md) Step 4, only for fixes the reader named. Every **[Consent point]** gets its own explanation and its own explicit yes. Parts H and I do not touch SSH or the firewall, so they can go ahead even when parts D–G were skipped. **Part J is different:** updating OpenSSH touches SSH, so the lock-out safeguards apply to it (see J). All of these still come **before** part Z.

## Part H — Other programs listening on `0.0.0.0`

Explain: a program bound to `0.0.0.0` accepts connections on any address of this computer, so anyone who can reach the computer may reach it. `127.0.0.1` is the loopback address: only this computer itself can connect. The reader picks, per program:

- only this computer uses it → bind it to `127.0.0.1`;
- the reader's other devices need it → bind it to this computer's Tailscale address (from `tailscale ip -4`).

How to change a program's listening address depends on that program, and the sources do not cover it. "Look it up first": the reader checks that program's own documentation. Do not change it on your own.

Work on one program at a time. Changing the setting and restarting the program are **two separate consent points**.

1. **[Consent point H1] Change the setting.** Only after the reader has found how that program sets its address. As a precaution for this edit, back up the file you will change, if there is one. Then change only the address. Do not restart anything in this step.
2. **[Consent point H2] Restart that program, if it needs a restart to use the new setting.** Whether it does, and how to restart it, depends on the program: "Look it up first", from its own documentation. Explain what the restart affects, then wait for its own yes. If the reader says no, the new setting may not be in use yet; say so.
3. Check with `ss -ltnup` or `lsof -iTCP -sTCP:LISTEN` (filtered, as in [checks.md](checks.md) check 1) that the program now shows the new address.

Worst case: devices that used it can no longer reach it. Recovery: put the old setting back.

## Part I — Passwords and API keys in environment variables or files

Explain, keeping the terms apart:

- An **environment variable** is a setting a program carries when it starts.
- An **API key** is a string that lets a program use a service.
- On Linux, whether one program can read another program's environment depends on a permission check (see [sources.md](sources.md)). The tutorial's point: programs running under the same account, AI agents included, may be able to read them.

1. List names only (check 5). Values never appear.
2. The reader confirms which names or files really held a password or key. Until then, each is "Not sure".
3. **[Consent point I1, one secret at a time] Replace (rotate) a confirmed secret.** OWASP recommends regularly rotating machine credentials and API keys, to limit how long a leaked secret stays valid. How to rotate depends on the service: the reader does it in that service.
4. **[Consent point I2, one at a time] Where to keep it instead.** The sources do not give a recommendation, so this is **the reader's decision**. Do not propose a specific tool or place as if it were established. If the reader decides to remove a variable or a line from a file, that removal is its own yes, with a backup of the file first.

Worst case: a program that relied on the secret stops working until it is set up again. Recovery: set it up again, the new way.

## Part J — OpenSSH version and post-quantum key exchange

Explain, keeping two things apart:

- **Key exchange** happens at the start of a connection. The two sides work out the one-time session keys used to encrypt that connection.
- **The key you log in with** proves who you are: you hold the private key, and a signature made with it serves as authentication.

They are different things. Post-quantum here is about key exchange.

What the OpenSSH post-quantum page says (only this; do not add to it):

- OpenSSH has offered post-quantum key agreement by default since 9.0 (April 2022), at first through `sntrup761x25519-sha512`.
- OpenSSH 9.9 added a second one, `mlkem768x25519-sha256`, and it became the default in OpenSSH 10.0 (April 2025).
- From OpenSSH 10.1, `ssh` warns when a key agreement that is not post-quantum is selected. The message begins `** WARNING: connection is not using a post-quantum key exchange algorithm.` The warning is shown by default, but it can be turned off with the `WarnWeakCrypto` option.
- If you see that warning, the server you connected to did not offer one of the post-quantum algorithms. The page says the ideal fix is to update the server. If the server is already on a version that supports them (9.0+ for `sntrup761x25519-sha512`, 9.9+ for `mlkem768x25519-sha256`), check whether its `KexAlgorithms` option has turned them off.

What you can do here:

1. `ssh -V` shows the version of `ssh` on this computer (†). Compare it with the versions above. The other end of each connection matters too, so the reader should keep **both ends** updated.
2. **Updating OpenSSH touches SSH,** so it is not covered by the "does not touch SSH" exception above. Before **[Consent point J1]**, all of these must be settled; if any of them cannot be, leave the update blank and record it as "not done":
   - **Scope:** which end (this computer's `ssh`, this computer's `sshd`, or the other machine), and which update method the system uses. The sources do not cover update methods, so this is "Look it up first", from the system's own documentation. You do not pick one from memory.
   - **Risk:** an update that includes `sshd` may change or restart the SSH service. What exactly happens depends on the system and is not in the sources: say "Not sure".
   - **A way back in:** lock-out safeguard 1 must be confirmed (at the computer, or an open connection that stays open).
   - **Acceptance, for every scope:** the reader opens a **new** SSH connection with the key, with the original still open.
   - **Version acceptance, by scope:** only if the update was this computer's `ssh` does `ssh -V` (†) confirm the new version. If the update was this computer's `sshd` or the other machine, how to confirm its version depends on the system: "Look it up first", from the system's own documentation. If it cannot be confirmed, record the update as "not done". Do not make up a version command.

   The update itself is done by the reader with their system's own method, after its own yes. If the acceptance test fails, stop and work it out with the reader from the original connection or at the computer. Do not try fixes of your own.
3. Do not invent other ways of checking which key exchange a connection used. Stick to the warning described above.

Back to [lockdown.md](lockdown.md) part Z (if the reader wants it), or to SKILL.md Step 5.
