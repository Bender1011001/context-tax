<p align="center">
  <img src="docs/badge.svg" alt="context-tax grade">
</p>

<h1 align="center">context-tax</h1>

<p align="center"><strong>Your agent pays rent before it writes a line of code.</strong></p>

<p align="center">
  Always-on <code>AGENTS.md</code>, <code>CLAUDE.md</code>, Cursor rules, <code>@path</code> imports, and skill labels.<br>
  Zero dependencies. No account. No telemetry. No network.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#what-it-counts">What it counts</a> ·
  <a href="#ci">CI</a> ·
  <a href="#honest-numbers">Honest numbers</a>
</p>

<p align="center">
  <img src="docs/report.svg" alt="context-tax report for a real machine" width="880">
</p>

The card above is `--global` on a machine with Cursor, Claude Code, and Codex installed. **57 skills. 5,010 est. tokens of session tax from labels alone. ~99k tokens of skill bodies sitting on disk.** MCP tool schemas are not in that number.

```text
PLAN  (no writes)
1. SPLIT  automate is 8,885 tokens when it fires
2. NOTE   MCP servers configured — schemas are extra
3. TRIM   8 skills have fat descriptions
```

This repo, scanning itself (`--local`):

```text
session tax  129 est. tokens    grade A  lean
```

## Install

```bash
npx github:Bender1011001/context-tax
npx github:Bender1011001/context-tax --local
npx github:Bender1011001/context-tax --global
```

Default is **project + home-dir skills**. `--local` is the repo only (CI). `--global` is the machine only.

```bash
npx github:Bender1011001/context-tax --svg tax.svg --badge badge.svg
npx github:Bender1011001/context-tax --json --budget 4000
```

Same binary: `ctxtax`.

## What it counts

Skills were supposed to be cheap: name + description at boot, body on demand. Then people installed forty of them, pasted `AGENTS.md` into `CLAUDE.md`, and wondered why the agent felt dumber.

| Bucket | When it loads | In session tax? |
| --- | --- | --- |
| `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `alwaysApply` rules | Every turn | Yes |
| Nested `CLAUDE.md` from cwd up to the git root | Every turn in that tree | Yes |
| `@path` imports in those files | Every turn | Yes |
| Skill `name` + `description` | Every session (catalog) | Yes |
| Cursor rules with `globs` and `alwaysApply: false` | When the glob hits | No (listed) |
| `SKILL.md` body | When the skill triggers | No (listed) |
| MCP config JSON | Config, not expanded tools | No (listed) |
| System prompt, tool schemas, the chat | Always, elsewhere | **No** |

**Session tax = always-on + skill labels.** That is the rent before hello. It is not the whole bill.

PLAN ranks merges and trims. The tool does not write files.

## CI

Use `--local` so the runner does not scan the image's home directory.

```yaml
- uses: Bender1011001/context-tax@v1.1.0
  with:
    budget: "4000"
```

The action already passes `--local --plain`. Exit `2` means the tax went up.

## Skill

```text
npx skills add Bender1011001/context-tax
```

Or copy `skills/context-tax` into `.agents/skills/`. The skill is short on purpose.

## Honest numbers

- Counts are **chars/4**, labeled est. They rank files. They are not provider invoices.
- Dollar figures are an illustration at **$3 / million input tokens**. Your price is not that.
- `--all` walks plugin caches. Those files are on disk. They are not your session.
- Read-only. No network. No telemetry.

<p align="center">
  <sub>MIT · Node 18+ · zero dependencies</sub>
</p>
