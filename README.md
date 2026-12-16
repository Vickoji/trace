# Vickoji · Interactive portfolio

A single-page illustrated portfolio built with React, TypeScript, Vite, Tailwind CSS, GSAP ScrollTrigger, Lenis and Motion. Canvas draws the leaves and fireflies. Web Audio synthesizes the opt-in soundtrack locally. No API, database, analytics or credentials are required.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

`npm run build` type-checks the app and produces a static `dist/` folder. Use `npm run preview` to serve that build. The production build uses relative asset paths so that it can run under the GitHub Pages project path `/trace/`. The navigation uses fragment identifiers.

## Explore the site

The moon button switches the meadow, study, train and coast illustrations to nighttime. The browser remembers the choice in local storage.

- Open **Read field notes** in [About](https://vickoji.github.io/trace/#about) for sketches of the drifting leaves, synthesized birdsong and scrolling gallery. Turn the pages with the arrow keys or the on-screen buttons. Each page links to the relevant code.
- Open a project to try a sample reasoning question or a six-key instrument. Answers and melodies stay in memory until the dialog closes.
- Open the [Creative lab](https://vickoji.github.io/trace/#lab) from the navigation. Select an experiment directly, or cycle through the handheld previews and choose **Run**. Trail finder compares breadth-first and depth-first search across an editable map. Loop studio plays an eight-step pattern and exports one cycle as a 44.1 kHz WAV. Mountain press generates a seeded landscape and saves a 1920 × 1080 PNG.
- In [Play](https://vickoji.github.io/trace/#play), select **Start flight** or the paper plane. Hold Space, Arrow Up, a mouse button or a fingertip on the scene to climb. Release to glide. Collect up to 12 rings in 30 seconds. Press P to pause or Escape to exit. The game loads on demand and saves your best score in this browser.
- **Memory pairs** challenges you to match six pairs in as few moves as possible. **Scene puzzle** lets you swap two tiles at a time to put three different landscapes back together. Arrow keys move between cards or tiles. Space and Enter select them.
- Open **Travel log** on the home screen or press Ctrl+K or Command+K. Choose a stamp to visit the corresponding chapter. The Wallpapers tab offers downloadable artwork, including phone versions of both meadow scenes. Collect any three of nine stamps to unlock the observatory wallpaper and the Summit postcard. Stamps and best scores stay in the browser.
- Choose **Make a postcard** in [Contact](https://vickoji.github.io/trace/#contact). Pick a scene, write a greeting and save a 1560 × 1040 PNG. The message stays on the device.

## Personalize the site

- Edit `src/profile.ts` for the display name, About copy, journey, skill categories, projects, and contacts. Review the draft first-person copy and the GitHub handle. Edit the short introduction in `src/Hero.tsx` and update `index.html` for the title and sharing metadata. The canonical and social image URLs point to the GitHub Pages site.
- The six toolkit categories describe technologies used in this portfolio and ThinkTrace. Keep both the items and examples tied to project evidence.
- The ThinkTrace entry summarizes its [public README](https://github.com/Vickoji/Thinktrace#readme). Add your personal contribution and a live demo URL when available. The other entry is this site. Its repository link points at the selected GitHub repository. The two illustrations serve as covers.
- Set `email` to a plain address, `linkedin` to the full profile URL, and `resume` to a public file path such as `/resume.pdf` after supplying the actual PDF in `public/`. Only configured contacts are actionable.
- The illustrated WebP assets are in `public/images`. The portrait and wide hero use separate compositions. Fonts are bundled through Fontsource.

## Verify

```sh
# Only if Chromium is unavailable
npx playwright install chromium
npm test
```

Tests run against a production build on port 4173. Playwright uses `CHROMIUM_PATH`, system Chromium at `/usr/bin/chromium`, or its bundled Chromium. The suite checks navigation, project scrolling and swipes, keyboard focus, dialogs, sound, the toolkit, image loading, responsive widths, reduced motion, the scene switch, clipboard copying, both project demos, field note navigation, all three games, the lab controls, travel log navigation, stamp persistence, wallpaper and PNG downloads, WAV output and automated axe scans. Reduced motion uses native scrolling and a stacked gallery.
