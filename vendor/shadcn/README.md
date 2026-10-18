# Existing shadcn stylesheet

`tailwind.css` is copied byte-for-byte from `shadcn@3.8.5/dist/tailwind.css`, the version previously installed here. Its MIT license is retained in `LICENSE.md`. The application used this static stylesheet, but did not need the generator executable or its server/MCP dependencies at runtime.

`app/globals.css` imports this local copy so removing the generator preserves the existing Tailwind variants and design. Future stylesheet updates must be reviewed separately; do not restore a large CLI dependency solely to load this CSS.
