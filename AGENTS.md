# Agent Instructions

All project guidance for coding agents lives in [CLAUDE.md](./CLAUDE.md): commands, architecture,
gotchas, deploy, and the session-completion and merge-authorization rules. Read that file first.

## Issue tracking

Issue tracking uses **projektor** (project **Iron Volume**, key **IV**), via the `mcp__projektor__*`
tools. Do not use TodoWrite or markdown TODO lists.

## Non-interactive shell commands

Use non-interactive flags with file operations so a prompt cannot hang the session: `cp -f`, `mv -f`,
`rm -f` / `rm -rf`, `ssh`/`scp` with `-o BatchMode=yes`, package managers with `-y`.
