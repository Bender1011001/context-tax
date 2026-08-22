# Claude Code instructions

This is a TypeScript monorepo. Use pnpm. Node 20. Do not add dependencies without asking.
Never commit secrets, API keys, `.env` files, or credentials. Never log production tokens.
Always write tests for new behavior. Do not snapshot-test timestamps.
Prefer editing existing files over creating new ones. Do not add README files the user did not ask for.
Keep diffs small. Do not reformat files you did not touch.
If a change needs more than 400 lines, stop and propose a split.
The public API lives in `packages/sdk`. Apps import the SDK, never the reverse.
Errors bubble as typed results. Do not swallow exceptions. Do not return `any`.
When you are done, run `pnpm test` and `pnpm lint`. Paste the output. Do not claim tests passed without running them.

## Code style

Use named exports. No default exports in `packages/`.
Functions stay under 60 lines. Files stay under 400.
Comments explain why, never what. Delete comments that restate the code.
Do not add emoji to commit messages, logs, or UI copy unless the user wrote one first.

## Security

Sanitize user input at the boundary. Parameterize SQL. No `innerHTML`.
Never commit secrets. Rotate leaked tokens. Open an incident.

## Git

Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit `node_modules`.

## Product

This app is local-first. No account. No telemetry. No network unless the user asked.
If a feature needs a server, write the local path first and mark the server as optional.
