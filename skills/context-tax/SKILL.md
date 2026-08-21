---
name: context-tax
description: Measure always-on agent context bloat (AGENTS.md, CLAUDE.md, Cursor rules, skills). Use when the user mentions context tax, token bloat, too many skills, bloated CLAUDE.md, or asks why the agent feels dumber after installing skills.
---

# context-tax

Run the CLI. Do not re-count tokens by hand.

```bash
npx context-tax
npx context-tax --global
npx context-tax --json --budget 4000
```

## How to read it

- **Session tax** = always-on files + skill name/description catalog. This is the rent before hello.
- **Skill bodies** are on disk. They load only when triggered. A 12k-token skill is a problem when it fires, not at boot.
- **Overlap** means the same rules live in two files. Delete one. Point the other at it.
- Tokens are **chars/4 estimates**, not invoices.

## What to change

1. Keep `AGENTS.md` / `CLAUDE.md` under a screenful. Procedures go in skills.
2. Do not duplicate AGENTS.md into CLAUDE.md. One file. Link or symlink.
3. Every `SKILL.md` needs a description or it will not trigger.
4. Uninstall skills you have not used this month. Catalog labels still cost tokens.

Do not add a new instruction file as the "fix."
