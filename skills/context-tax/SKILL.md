---
name: context-tax
description: Measure always-on agent context bloat (AGENTS.md, CLAUDE.md, Cursor rules, skills, @imports). Use when the user mentions context tax, token bloat, too many skills, bloated CLAUDE.md, overlapping instruction files, or asks why the agent feels dumber after installing skills.
---

# context-tax

Run the CLI. Do not re-count tokens by hand.

```bash
npx github:Bender1011001/context-tax
npx github:Bender1011001/context-tax --local
npx github:Bender1011001/context-tax --global
npx github:Bender1011001/context-tax --json --budget 4000
```

`--local` is project only (CI). Default is project + home-dir skills. `--global` is home only.

## How to read it

- **Session tax** = always-on files (including `@path` imports, walking cwd up to the git root) + skill name/description catalog.
- **Skill bodies** load only when triggered.
- **PLAN** is a ranked merge/trim list. The tool does not write files.
- **MCP config** is listed. Tool schemas are not in the number.
- Tokens are **chars/4 estimates**, not invoices.

## What to change

Follow PLAN. Do not add a new instruction file as the "fix."
