# Shared handbook

Use named exports. No default exports in `packages/`.
Functions stay under 60 lines. Files stay under 400.
Comments explain why, never what. Delete comments that restate the code.
Do not add emoji to commit messages, logs, or UI copy unless the user wrote one first.
Sanitize user input at the boundary. Parameterize SQL. No `innerHTML`.
Never commit secrets. Rotate leaked tokens. Open an incident.
Conventional commits. Present tense. No generated files in the diff.
Never force-push main. Never commit `node_modules`.
This app is local-first. No account. No telemetry. No network unless the user asked.
If a feature needs a server, write the local path first and mark the server as optional.
Forms validate on the server. The client validation is a courtesy.
Feature flags live in packages/flags. Default off.
Analytics events are snake_case. Do not fire events from UI components.
Internationalization: every user-facing string goes through t().
