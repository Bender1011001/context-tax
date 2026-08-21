# Security

context-tax is a local, read-only scanner.

- It does not open a network socket.
- It does not send telemetry.
- It does not execute the files it reads.
- `--global` only reads well-known agent folders under your home directory.
- `--all` can recurse plugin caches; those trees are large. Do not point it at secrets on purpose — it skips binaries and files over 1 MB, but it will print relative paths of instruction files.

Token counts are estimates. Do not use them as billing records.
