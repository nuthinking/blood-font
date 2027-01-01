# Blood font site

The website for the Blood font: Next.js, TypeScript, Tailwind and bun.

```sh
bun install
bun run sync   # copies the font and the ink script in from the folder above
bun run dev
```

`bun run build` runs the sync first. `bun run lint` and `bun run typecheck` check the code.

The files in `lib/blood-ink.js`, `lib/blood-ink.d.ts`, `lib/diagram.ts`, `lib/glyph-list.ts`, `app/fonts/` and `public/` are written by the sync. Change them in the font project, not here.
