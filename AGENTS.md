# Repository instructions

This repository is the canonical source for the Pi File Links extension.

- Make all functional changes here, not in `~/.pi/agent/extensions/`.
- Keep the extension display-only: do not mutate files, session messages, or model context.
- Preserve existing Markdown links and fenced code blocks.
- Do not link missing files or lexical paths outside the user's home directory.
- Before committing, run `node --experimental-strip-types --test tests/*.test.mjs` and smoke-load the package through Pi when package layout or extension APIs change.
- Commit and push every functional change to `main`; bump the package version and document user-visible releases.
