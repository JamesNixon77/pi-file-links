# Pi File Links

A small [Pi](https://github.com/earendil-works/pi) extension that converts existing absolute file paths in finalized assistant output into clickable `file://` links.

For example:

```text
/Users/james/investigations/7131-quicksell-random-public-id-plan.md
```

is rendered as a link to:

```text
file:///Users/james/investigations/7131-quicksell-random-public-id-plan.md
```

The implementation uses the current user's home directory rather than hardcoding `/Users/james`, so it works for other local usernames.

## Install

```bash
pi install git:github.com/JamesNixon77/pi-file-links
```

Restart Pi or run:

```text
/reload
```

If Shopify's experimental third-party package gate is enabled:

```bash
SHOPIFY_PI_ALLOW_3P=1 pi install git:github.com/JamesNixon77/pi-file-links
```

## Usage

There are no commands. The extension transforms finalized assistant Markdown automatically.

On Ghostty for macOS, hold **Command** while hovering/clicking a linked path. `Ctrl+click` is a secondary/right click. In Pi fullscreen mode, use **Shift+Command+click** for Ghostty's native link handling.

`file://` links are handed to macOS, so files open in their system-associated application. The extension does not open an editor itself and does not interpret `:line:column` as an editor navigation request; it preserves the suffix in the displayed output.

## What gets linked

A path is linked only when all of these are true:

- it is absolute;
- it is lexically inside the current user's home directory;
- it points to an existing regular file;
- it appears in a finalized assistant message;
- it is not inside a fenced code block or an existing Markdown link.

Both plain paths and inline-code paths are supported. Common trailing punctuation and `:line` / `:line:column` suffixes are preserved outside the link.

The transformer skips streaming updates so partially generated paths do not flicker between linked and unlinked states.

## Safety

This extension only changes Markdown rendering. It does not modify assistant messages, model context, files, sessions, or file associations.

Restricting links to existing files under the user's home directory avoids turning arbitrary absolute paths or lexical `..` traversal into clickable links.

## Development

Canonical repository:

```text
https://github.com/JamesNixon77/pi-file-links
```

Run tests:

```bash
node --experimental-strip-types --test tests/*.test.mjs
```

Smoke-load the package through Pi after changing extension APIs or package layout:

```bash
PI_CODING_AGENT_DIR="$(mktemp -d)" \
  pi --no-extensions -e "$PWD" --mode json --no-session </dev/null
```

All functional changes should be made in this repository, tested, committed, and pushed.

## License

MIT
