# Adoflabs

Landing page for Adoflabs, built with Next.js, TypeScript and Tailwind CSS.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
STATIC_EXPORT=1 npm run build   # fully static site in out/
```

Structure:

- `src/components/Navbar.tsx`: docked-tab navbar that floats once the hero scrolls away, plus the menu
- `src/components/hero/`: scroll-pinned hero; `EngineStack.tsx` draws the isometric data-engine stack
- `src/lib/sections.ts`: the nine landing-page sections and the visitor question each answers
