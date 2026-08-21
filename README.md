<p align="center">
  <img src="docs/badge.svg" alt="context-tax grade">
</p>

<h1 align="center">context-tax</h1>

<p align="center"><strong>Your agent pays rent before it writes a line of code.</strong></p>

<p align="center">
  Measure the always-on token tax of <code>AGENTS.md</code>, <code>CLAUDE.md</code>, Cursor rules, and skills.<br>
  Zero dependencies. No account. No telemetry. No network.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#what-it-counts">What it counts</a> ·
  <a href="#ci">CI</a> ·
  <a href="#honest-numbers">Honest numbers</a>
</p>

<p align="center">
  <img src="docs/report.svg" alt="context-tax report for a bloated demo repo" width="880">
</p>

```text
session tax  12,247 est. tokens    grade F  library
CLAUDE.md and AGENTS.md are 83% the same file.
The model pays this before it reads your question.
```

## Install

```bash
npx github:Bender1011001/context-tax
npx github:Bender1011001/context-tax --global
```

Or clone it and run `node bin/context-tax.js`.

Same binary: `ctxtax`.

```bash
npx github:Bender1011001/context-tax --svg tax.svg --badge badge.svg
npx github:Bender1011001/context-tax --json --budget 4000
```

A machine with Cursor + Claude Code + Codex installed, measured while building this:

**57 skills · 99k tokens of skill bodies on disk · 5,010 tokens of session tax from labels alone.**

The bodies are not free. They dump into context the moment a description matches. The labels you already paid for.

## What it counts

Skills were supposed to be cheap. Name + description at boot, body on demand. Then people installed forty of them, pasted `AGENTS.md` into `CLAUDE.md`, and wondered why the agent felt dumber.

| Bucket | When it loads | What we call it |
| --- | --- | --- |
| `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `alwaysApply` rules | Every session, every turn | **Always-on** |
| Skill `name` + `description` | Every session (catalog) | **Skill labels** |
| Cursor rules with `globs` and `alwaysApply: false` | When the glob hits | **Gated** |
| `SKILL.md` body | When the skill triggers | **On demand** |

**Session tax = always-on + skill labels.** That is the rent before hello.

We also score overlap, so you can see that `CLAUDE.md` is just `AGENTS.md` wearing a hat.

## Demo

The screenshot above is `fixtures/demo`: a repo that did what everyone did in 2026.

```bash
node bin/context-tax.js fixtures/demo
```

This repo, scanning itself:

```text
session tax  118 est. tokens    grade A  lean
```

The tool is named context-tax. It would be a joke if our own `AGENTS.md` was a novella.

## CI

Fail the build when someone pastes another handbook into `CLAUDE.md`.

```yaml
- uses: Bender1011001/context-tax@v1
  with:
    budget: "4000"
```

Or:

```bash
npx github:Bender1011001/context-tax --budget 4000
```

Exit code `2` means the tax went up. Exit `0` means you can still see the code.

## Skill

If your agent should run this instead of guessing:

```text
npx skills add Bender1011001/context-tax
```

The skill is short. On purpose.

## Honest numbers

- Counts are **chars/4**, labeled est. They rank files. They are not Anthropic/OpenAI invoices.
- Dollar figures are an illustration at **$3 / million input tokens**, 100 sessions. Your price is not that.
- `--global` reads your home-dir skill folders. `--all` also walks plugin caches (on disk ≠ loaded).
- Read-only. No network. No telemetry. No prompt ever leaves the machine.

## Why this exists

GitHub Trending this week is skills. Skills are how agents load procedures without stuffing `CLAUDE.md`. That only works if you measure the tax.

Star it if it saved you a handbook. The star is cheaper than the tokens.

<p align="center">
  <sub>MIT · Node 18+ · zero dependencies</sub>
</p>
