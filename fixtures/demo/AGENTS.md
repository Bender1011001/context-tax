# Project instructions for every agent

This is a TypeScript monorepo. Use pnpm. Node 20. Do not add dependencies without asking.
Never commit secrets, API keys, `.env` files, or credentials. Never log production tokens.
Always write tests for new behavior. Do not snapshot-test timestamps.
Prefer editing existing files over creating new ones. Do not add README files the user did not ask for.
Keep diffs small. Do not reformat files you did not touch.
If a change needs more than 400 lines, stop and propose a split.
The public API lives in `packages/sdk`. Apps import the SDK, never the reverse.
Errors bubble as typed results. Do not swallow exceptions. Do not return `any`.
When you are done, run `pnpm test` and `pnpm lint`. Paste the output. Do not claim tests passed without running them.

@handbook.md
