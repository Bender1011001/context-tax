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
Never commit secrets. Never commit secrets. Never commit secrets.
Rotate leaked tokens. Open an incident. Do not hide it in a comment.

## Git

Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit `node_modules`.

## Claude-only

Use plan mode for anything that touches auth or payments.
Do not start a long investigation without writing the hypothesis first.
If you are about to rewrite a file, stop. Patch it instead.

## Also
Please remember all of the above on every turn. Please remember all of the above on every turn.
Please remember all of the above on every turn. Please remember all of the above on every turn.
The model will not remember all of the above on every turn, which is why this file is twice as long as it should be.

## Handbook the team pasted from Notion

Onboarding: clone the repo, run pnpm install, copy .env.example, never commit .env.
The design system lives in packages/ui. Do not invent new colors. Do not invent new spacing.
Forms validate on the server. The client validation is a courtesy.
Feature flags live in packages/flags. Default off. Named after the ticket, not the vibe.
Analytics events are snake_case. Do not fire events from UI components; use the track() helper.
Internationalization: every user-facing string goes through t(). No raw English in TSX.
Accessibility: buttons are buttons. Links are links. Icons that do things have aria-labels.
Performance: no barrel file that re-exports the world. Import from the file you mean.
Database: migrations are forward-only. Do not edit old migrations. Ask before dropping a column.
API routes return { data } or { error }. HTTP status matches the error. No 200-with-a-stack-trace.
Jobs: idempotent. Retries are expected. Side effects must survive being run twice.
Caching: cache keys include the schema version. When in doubt, do not cache.
Logging: structured JSON. request_id on every line. Never log emails, tokens, or card numbers.
Never commit secrets, API keys, .env files, or credentials. Never log production tokens.
Always write tests for new behavior. Do not snapshot-test timestamps.
Prefer editing existing files over creating new ones. Do not add README files the user did not ask for.
Keep diffs small. Do not reformat files you did not touch.
If a change needs more than 400 lines, stop and propose a split.
The public API lives in packages/sdk. Apps import the SDK, never the reverse.
Errors bubble as typed results. Do not swallow exceptions. Do not return any.
When you are done, run pnpm test and pnpm lint. Paste the output. Do not claim tests passed without running them.
Use named exports. No default exports in packages/.
Functions stay under 60 lines. Files stay under 400.
Comments explain why, never what. Delete comments that restate the code.
Do not add emoji to commit messages, logs, or UI copy unless the user wrote one first.
Sanitize user input at the boundary. Parameterize SQL. No innerHTML.
Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit node_modules.
This app is local-first. No account. No telemetry. No network unless the user asked.

## Copy of the handbook, because someone duplicated the page

## Handbook the team pasted from Notion

Onboarding: clone the repo, run pnpm install, copy .env.example, never commit .env.
The design system lives in packages/ui. Do not invent new colors. Do not invent new spacing.
Forms validate on the server. The client validation is a courtesy.
Feature flags live in packages/flags. Default off. Named after the ticket, not the vibe.
Analytics events are snake_case. Do not fire events from UI components; use the track() helper.
Internationalization: every user-facing string goes through t(). No raw English in TSX.
Accessibility: buttons are buttons. Links are links. Icons that do things have aria-labels.
Performance: no barrel file that re-exports the world. Import from the file you mean.
Database: migrations are forward-only. Do not edit old migrations. Ask before dropping a column.
API routes return { data } or { error }. HTTP status matches the error. No 200-with-a-stack-trace.
Jobs: idempotent. Retries are expected. Side effects must survive being run twice.
Caching: cache keys include the schema version. When in doubt, do not cache.
Logging: structured JSON. request_id on every line. Never log emails, tokens, or card numbers.
Never commit secrets, API keys, .env files, or credentials. Never log production tokens.
Always write tests for new behavior. Do not snapshot-test timestamps.
Prefer editing existing files over creating new ones. Do not add README files the user did not ask for.
Keep diffs small. Do not reformat files you did not touch.
If a change needs more than 400 lines, stop and propose a split.
The public API lives in packages/sdk. Apps import the SDK, never the reverse.
Errors bubble as typed results. Do not swallow exceptions. Do not return any.
When you are done, run pnpm test and pnpm lint. Paste the output. Do not claim tests passed without running them.
Use named exports. No default exports in packages/.
Functions stay under 60 lines. Files stay under 400.
Comments explain why, never what. Delete comments that restate the code.
Do not add emoji to commit messages, logs, or UI copy unless the user wrote one first.
Sanitize user input at the boundary. Parameterize SQL. No innerHTML.
Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit node_modules.
This app is local-first. No account. No telemetry. No network unless the user asked.

## Copy of the handbook, because someone duplicated the page

## Handbook the team pasted from Notion

Onboarding: clone the repo, run pnpm install, copy .env.example, never commit .env.
The design system lives in packages/ui. Do not invent new colors. Do not invent new spacing.
Forms validate on the server. The client validation is a courtesy.
Feature flags live in packages/flags. Default off. Named after the ticket, not the vibe.
Analytics events are snake_case. Do not fire events from UI components; use the track() helper.
Internationalization: every user-facing string goes through t(). No raw English in TSX.
Accessibility: buttons are buttons. Links are links. Icons that do things have aria-labels.
Performance: no barrel file that re-exports the world. Import from the file you mean.
Database: migrations are forward-only. Do not edit old migrations. Ask before dropping a column.
API routes return { data } or { error }. HTTP status matches the error. No 200-with-a-stack-trace.
Jobs: idempotent. Retries are expected. Side effects must survive being run twice.
Caching: cache keys include the schema version. When in doubt, do not cache.
Logging: structured JSON. request_id on every line. Never log emails, tokens, or card numbers.
Never commit secrets, API keys, .env files, or credentials. Never log production tokens.
Always write tests for new behavior. Do not snapshot-test timestamps.
Prefer editing existing files over creating new ones. Do not add README files the user did not ask for.
Keep diffs small. Do not reformat files you did not touch.
If a change needs more than 400 lines, stop and propose a split.
The public API lives in packages/sdk. Apps import the SDK, never the reverse.
Errors bubble as typed results. Do not swallow exceptions. Do not return any.
When you are done, run pnpm test and pnpm lint. Paste the output. Do not claim tests passed without running them.
Use named exports. No default exports in packages/.
Functions stay under 60 lines. Files stay under 400.
Comments explain why, never what. Delete comments that restate the code.
Do not add emoji to commit messages, logs, or UI copy unless the user wrote one first.
Sanitize user input at the boundary. Parameterize SQL. No innerHTML.
Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit node_modules.
This app is local-first. No account. No telemetry. No network unless the user asked.

## Copy of the handbook, because someone duplicated the page

## Handbook the team pasted from Notion

Onboarding: clone the repo, run pnpm install, copy .env.example, never commit .env.
The design system lives in packages/ui. Do not invent new colors. Do not invent new spacing.
Forms validate on the server. The client validation is a courtesy.
Feature flags live in packages/flags. Default off. Named after the ticket, not the vibe.
Analytics events are snake_case. Do not fire events from UI components; use the track() helper.
Internationalization: every user-facing string goes through t(). No raw English in TSX.
Accessibility: buttons are buttons. Links are links. Icons that do things have aria-labels.
Performance: no barrel file that re-exports the world. Import from the file you mean.
Database: migrations are forward-only. Do not edit old migrations. Ask before dropping a column.
API routes return { data } or { error }. HTTP status matches the error. No 200-with-a-stack-trace.
Jobs: idempotent. Retries are expected. Side effects must survive being run twice.
Caching: cache keys include the schema version. When in doubt, do not cache.
Logging: structured JSON. request_id on every line. Never log emails, tokens, or card numbers.
Never commit secrets, API keys, .env files, or credentials. Never log production tokens.
Always write tests for new behavior. Do not snapshot-test timestamps.
Prefer editing existing files over creating new ones. Do not add README files the user did not ask for.
Keep diffs small. Do not reformat files you did not touch.
If a change needs more than 400 lines, stop and propose a split.
The public API lives in packages/sdk. Apps import the SDK, never the reverse.
Errors bubble as typed results. Do not swallow exceptions. Do not return any.
When you are done, run pnpm test and pnpm lint. Paste the output. Do not claim tests passed without running them.
Use named exports. No default exports in packages/.
Functions stay under 60 lines. Files stay under 400.
Comments explain why, never what. Delete comments that restate the code.
Do not add emoji to commit messages, logs, or UI copy unless the user wrote one first.
Sanitize user input at the boundary. Parameterize SQL. No innerHTML.
Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit node_modules.
This app is local-first. No account. No telemetry. No network unless the user asked.

## Copy of the handbook, because someone duplicated the page

## Handbook the team pasted from Notion

Onboarding: clone the repo, run pnpm install, copy .env.example, never commit .env.
The design system lives in packages/ui. Do not invent new colors. Do not invent new spacing.
Forms validate on the server. The client validation is a courtesy.
Feature flags live in packages/flags. Default off. Named after the ticket, not the vibe.
Analytics events are snake_case. Do not fire events from UI components; use the track() helper.
Internationalization: every user-facing string goes through t(). No raw English in TSX.
Accessibility: buttons are buttons. Links are links. Icons that do things have aria-labels.
Performance: no barrel file that re-exports the world. Import from the file you mean.
Database: migrations are forward-only. Do not edit old migrations. Ask before dropping a column.
API routes return { data } or { error }. HTTP status matches the error. No 200-with-a-stack-trace.
Jobs: idempotent. Retries are expected. Side effects must survive being run twice.
Caching: cache keys include the schema version. When in doubt, do not cache.
Logging: structured JSON. request_id on every line. Never log emails, tokens, or card numbers.
Never commit secrets, API keys, .env files, or credentials. Never log production tokens.
Always write tests for new behavior. Do not snapshot-test timestamps.
Prefer editing existing files over creating new ones. Do not add README files the user did not ask for.
Keep diffs small. Do not reformat files you did not touch.
If a change needs more than 400 lines, stop and propose a split.
The public API lives in packages/sdk. Apps import the SDK, never the reverse.
Errors bubble as typed results. Do not swallow exceptions. Do not return any.
When you are done, run pnpm test and pnpm lint. Paste the output. Do not claim tests passed without running them.
Use named exports. No default exports in packages/.
Functions stay under 60 lines. Files stay under 400.
Comments explain why, never what. Delete comments that restate the code.
Do not add emoji to commit messages, logs, or UI copy unless the user wrote one first.
Sanitize user input at the boundary. Parameterize SQL. No innerHTML.
Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit node_modules.
This app is local-first. No account. No telemetry. No network unless the user asked.

## Copy of the handbook, because someone duplicated the page

## Handbook the team pasted from Notion

Onboarding: clone the repo, run pnpm install, copy .env.example, never commit .env.
The design system lives in packages/ui. Do not invent new colors. Do not invent new spacing.
Forms validate on the server. The client validation is a courtesy.
Feature flags live in packages/flags. Default off. Named after the ticket, not the vibe.
Analytics events are snake_case. Do not fire events from UI components; use the track() helper.
Internationalization: every user-facing string goes through t(). No raw English in TSX.
Accessibility: buttons are buttons. Links are links. Icons that do things have aria-labels.
Performance: no barrel file that re-exports the world. Import from the file you mean.
Database: migrations are forward-only. Do not edit old migrations. Ask before dropping a column.
API routes return { data } or { error }. HTTP status matches the error. No 200-with-a-stack-trace.
Jobs: idempotent. Retries are expected. Side effects must survive being run twice.
Caching: cache keys include the schema version. When in doubt, do not cache.
Logging: structured JSON. request_id on every line. Never log emails, tokens, or card numbers.
Never commit secrets, API keys, .env files, or credentials. Never log production tokens.
Always write tests for new behavior. Do not snapshot-test timestamps.
Prefer editing existing files over creating new ones. Do not add README files the user did not ask for.
Keep diffs small. Do not reformat files you did not touch.
If a change needs more than 400 lines, stop and propose a split.
The public API lives in packages/sdk. Apps import the SDK, never the reverse.
Errors bubble as typed results. Do not swallow exceptions. Do not return any.
When you are done, run pnpm test and pnpm lint. Paste the output. Do not claim tests passed without running them.
Use named exports. No default exports in packages/.
Functions stay under 60 lines. Files stay under 400.
Comments explain why, never what. Delete comments that restate the code.
Do not add emoji to commit messages, logs, or UI copy unless the user wrote one first.
Sanitize user input at the boundary. Parameterize SQL. No innerHTML.
Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit node_modules.
This app is local-first. No account. No telemetry. No network unless the user asked.

## Copy of the handbook, because someone duplicated the page

## Handbook the team pasted from Notion

Onboarding: clone the repo, run pnpm install, copy .env.example, never commit .env.
The design system lives in packages/ui. Do not invent new colors. Do not invent new spacing.
Forms validate on the server. The client validation is a courtesy.
Feature flags live in packages/flags. Default off. Named after the ticket, not the vibe.
Analytics events are snake_case. Do not fire events from UI components; use the track() helper.
Internationalization: every user-facing string goes through t(). No raw English in TSX.
Accessibility: buttons are buttons. Links are links. Icons that do things have aria-labels.
Performance: no barrel file that re-exports the world. Import from the file you mean.
Database: migrations are forward-only. Do not edit old migrations. Ask before dropping a column.
API routes return { data } or { error }. HTTP status matches the error. No 200-with-a-stack-trace.
Jobs: idempotent. Retries are expected. Side effects must survive being run twice.
Caching: cache keys include the schema version. When in doubt, do not cache.
Logging: structured JSON. request_id on every line. Never log emails, tokens, or card numbers.
Never commit secrets, API keys, .env files, or credentials. Never log production tokens.
Always write tests for new behavior. Do not snapshot-test timestamps.
Prefer editing existing files over creating new ones. Do not add README files the user did not ask for.
Keep diffs small. Do not reformat files you did not touch.
If a change needs more than 400 lines, stop and propose a split.
The public API lives in packages/sdk. Apps import the SDK, never the reverse.
Errors bubble as typed results. Do not swallow exceptions. Do not return any.
When you are done, run pnpm test and pnpm lint. Paste the output. Do not claim tests passed without running them.
Use named exports. No default exports in packages/.
Functions stay under 60 lines. Files stay under 400.
Comments explain why, never what. Delete comments that restate the code.
Do not add emoji to commit messages, logs, or UI copy unless the user wrote one first.
Sanitize user input at the boundary. Parameterize SQL. No innerHTML.
Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit node_modules.
This app is local-first. No account. No telemetry. No network unless the user asked.

## Copy of the handbook, because someone duplicated the page

## Handbook the team pasted from Notion

Onboarding: clone the repo, run pnpm install, copy .env.example, never commit .env.
The design system lives in packages/ui. Do not invent new colors. Do not invent new spacing.
Forms validate on the server. The client validation is a courtesy.
Feature flags live in packages/flags. Default off. Named after the ticket, not the vibe.
Analytics events are snake_case. Do not fire events from UI components; use the track() helper.
Internationalization: every user-facing string goes through t(). No raw English in TSX.
Accessibility: buttons are buttons. Links are links. Icons that do things have aria-labels.
Performance: no barrel file that re-exports the world. Import from the file you mean.
Database: migrations are forward-only. Do not edit old migrations. Ask before dropping a column.
API routes return { data } or { error }. HTTP status matches the error. No 200-with-a-stack-trace.
Jobs: idempotent. Retries are expected. Side effects must survive being run twice.
Caching: cache keys include the schema version. When in doubt, do not cache.
Logging: structured JSON. request_id on every line. Never log emails, tokens, or card numbers.
Never commit secrets, API keys, .env files, or credentials. Never log production tokens.
Always write tests for new behavior. Do not snapshot-test timestamps.
Prefer editing existing files over creating new ones. Do not add README files the user did not ask for.
Keep diffs small. Do not reformat files you did not touch.
If a change needs more than 400 lines, stop and propose a split.
The public API lives in packages/sdk. Apps import the SDK, never the reverse.
Errors bubble as typed results. Do not swallow exceptions. Do not return any.
When you are done, run pnpm test and pnpm lint. Paste the output. Do not claim tests passed without running them.
Use named exports. No default exports in packages/.
Functions stay under 60 lines. Files stay under 400.
Comments explain why, never what. Delete comments that restate the code.
Do not add emoji to commit messages, logs, or UI copy unless the user wrote one first.
Sanitize user input at the boundary. Parameterize SQL. No innerHTML.
Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit node_modules.
This app is local-first. No account. No telemetry. No network unless the user asked.

## Copy of the handbook, because someone duplicated the page

