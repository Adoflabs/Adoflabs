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
- `src/components/robot/`: the hero. `RobotHero.tsx` (layout, robot switch, scroll pinning), `RobotDrawing.tsx` (scroll-driven exploded view and callouts), `manipulator.tsx` and `humanoid.tsx` (the two drawings), `sketch.tsx` (hand-drawn solid-shading kit), `parts.ts` (part types, data-layer copy, scroll timeline)
- `src/components/thesis/`: "Our thesis" section. `ConsequenceScene.tsx` animates the manipulator (inverse kinematics) through a predict → act → observe → update pick-and-place loop, showing the predicted outcome and the avoided alternative before each action
- `src/components/hero/`: the isometric data-engine stack (`EngineStack.tsx`), kept for section 06
- `src/lib/sections.ts`: the nine landing-page sections and the visitor question each answers
