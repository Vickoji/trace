# Vickoji · Interactive portfolio

An illustrated portfolio and a companion game built with React, TypeScript, Vite, Tailwind CSS, GSAP ScrollTrigger, Lenis and Motion. Canvas draws the leaves and fireflies. Web Audio synthesizes the opt-in soundtrack locally. No API, database, analytics or credentials are required.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

`npm run build` type-checks the app and produces a static `dist/` folder. Use `npm run preview` to serve that build. The production build uses relative asset paths so that it can run under the GitHub Pages project path `/trace/`. The portfolio uses fragment identifiers. The [portfolio overview](https://vickoji.github.io/trace/overview/) and Starfall have separate entry points at `/trace/overview/` and `/trace/sky/`. They load only when opened.

## Explore the site

The moon button switches the meadow, study, train and coast illustrations to nighttime. The browser remembers the choice in local storage. The header hides as you scroll down or pause away from the top. Scroll up, move the pointer near the top edge or tab to a navigation link to reveal it.

- Choose **Portfolio overview** in About to browse all three projects on one page. Each technology opens its guide, license and project file in the resource library. **Save PDF** downloads the [one-page portfolio](https://vickoji.github.io/trace/vickoji-portfolio.pdf) with links to the projects and code. The PDF is also available in Contact.
- Open [Quick find](https://vickoji.github.io/trace/#find) with the magnifying glass or press **/**. Search by keyword or filter by project, activity, toolkit entry or chapter. Use the arrow keys and Enter to open a result. Escape clears the search first, then closes the panel.
- Use the music note beside **Sound** to play Meadow (soft chords and birdsong), Skyward (strings, brass and drums) or Rainfall (an original piano piece with stereo rain). Rainfall cools the landscape colors and draws rain in the opening and closing scenes unless you prefer reduced motion. The player remembers your volume and track, starts muted on every visit and pauses while the tab is hidden.
- Choose a category in the [Project toolkit](https://vickoji.github.io/trace/#skills). There are 22 entries across eight categories. Each tool links to official materials, the applicable upstream license and a GitHub file showing where the tool is used. The licenses describe the listed components or documents. The production build includes [third-party notices](https://vickoji.github.io/trace/licenses.txt).
- Search the [Resource library](https://vickoji.github.io/trace/#resources) by name, topic or license. Bookmark an entry to save it on this device. Open tabs in the same browser share bookmarks and travel stamps. **Saved** filters the results and **Export links** downloads the current list as Markdown.
- Sample the illustrations in [Palette studio](https://vickoji.github.io/trace/#palette). Choose a swatch and tap, drag or use the arrow keys on the swatch to move its pin. Hold Shift for single-pixel adjustments. Compare two swatches against WCAG AA, copy a hex code or save all five as CSS variables. Each scene retains its edits until the panel closes.
- Scroll through [Selected work](https://vickoji.github.io/trace/#projects), swipe horizontally or use the arrow keys. Each project settles into view as you scroll. Open [ThinkTrace](https://vickoji.github.io/trace/#project/thinktrace) for a sample reasoning question, [This portfolio](https://vickoji.github.io/trace/#project/portfolio) for a six-key instrument or [Starfall](https://vickoji.github.io/trace/#project/starfall) to connect nine stars. **Copy link** shares the selected project. **Open my sky** carries the selected stars in order to Starfall’s melody editor.
- Open **Read field notes** in [About](https://vickoji.github.io/trace/#about) for sketches of the drifting leaves, synthesized birdsong and scrolling gallery. Turn the pages with the arrow keys or the on-screen buttons. Each page links to the relevant code.
- Open the [Creative lab](https://vickoji.github.io/trace/#lab) from the navigation. Select an experiment directly, or cycle through the handheld previews and choose **Run**. Trail finder compares breadth-first and depth-first search across an editable map. Mountain press generates a seeded landscape and saves a 1920 × 1080 PNG.
- In [Loop studio](https://vickoji.github.io/trace/#loop), try Fireflies, Moonrise, Skylark or Tide. Set the tempo, try harp, chimes or marimba and edit the eight steps. Each melody saves its own draft on this device and keeps up to 32 undo steps until you close the studio. Export one cycle as a 44.1 kHz WAV.
- Select **Copy melody link** to share the notes, tempo and instrument. Try [a loop on chimes](https://vickoji.github.io/trace/#loop/chimes-88-k212k820). The link opens a temporary fifth melody and leaves local drafts intact. Choose **Play loop** to listen. **Reset** restores the version you received. Copy a new link to keep your changes.
- Make a railway souvenir in [Ticket press](https://vickoji.github.io/trace/#ticket). Enter a passenger name, select a destination, ink and typeface, then save the 2000 × 900 PNG. The name stays on the device.
- In [Play](https://vickoji.github.io/trace/#play), open **How to play** for the four game guides or select **Start flight** to fly the scarf-trailing jet. Hold Space, Arrow Up, a mouse button or a fingertip on the scene to climb. Release to glide. Collect up to 12 rings in 30 seconds. Press P to pause or Escape to exit. The game loads on demand and saves your best score in this browser.
- In [Starfall](https://vickoji.github.io/trace/sky/), steer with your pointer, touch or the arrow keys for 30 seconds. Gold stars score one point and blue stars score three. Press P or Escape to pause. After the round, **Draw your sky** maps up to 12 catches to a constellation. Use **Draw freely** to start a blank sky anytime.
- Add stars by tapping or pressing the arrow keys and Space. Undo restores a cleared drawing. Press Ctrl+Z or Command+Z to undo and add Shift to redo. **Play melody** sounds each star in order, with pitch determined by height. **Save PNG** exports a 1920 × 1080 illustrated scene. **Copy link** includes the star positions and name in the URL fragment. Anyone with the link can see them. The browser stores the last nonempty drawing and your best score locally.
- **Memory pairs** challenges you to match six pairs in as few moves as possible. **Scene puzzle** lets you swap two tiles at a time to put three different landscapes back together. Arrow keys move between cards or tiles. Space and Enter select them.
- Choose [Daily](https://vickoji.github.io/trace/#daily) in Scene puzzle to solve the same board as everyone else on that local calendar date. Par is the fewest swaps possible. Progress and the best result for the day are stored in the browser. **Restart** restores the original arrangement and preserves the record. A shared Daily link opens the challenge for the day the recipient visits.
- Open **Travel log** on the home screen to see the [route map](https://vickoji.github.io/trace/#map). Each landmark goes to a chapter. **Surprise me** opens one of eight activities and avoids immediate repeats. Trail finder, Mountain press, Ticket press, Palette studio, Memory pairs and Scene puzzle include a **Copy link** button that shares the activity without any personal input.
- Press Ctrl+K or Command+K to open **Stamps** in the travel log. Choose a stamp to visit the corresponding chapter. The Wallpapers tab offers downloadable artwork, including phone versions of both meadow scenes. Collect any three stamps to unlock the observatory wallpaper and the Summit postcard. Collect all twelve for the desktop and phone Starfall wallpapers. Stamps and best scores stay in the browser.
- Choose **Make a postcard** in [Contact](https://vickoji.github.io/trace/#contact). Pick a scene, write a greeting and save a 1560 × 1040 PNG. The message stays on the device.

## Personalize the site

- Edit `src/profile.ts` for the display name, About copy, journey, skill categories, projects, and contacts. Review the draft first-person copy and the GitHub handle. Edit the short introduction in `src/Hero.tsx` and update `index.html` for the title and sharing metadata. The canonical and social image URLs point to the GitHub Pages site.
- After updating the profile, project content, overview design or the canonical site URL, run `npm run pdf` with Chromium installed and include the updated `public/vickoji-portfolio.pdf` in the next build. The generator uses the overview’s print layout and canonical URL for links. It checks that the document fits one A4 page. The regular build uses the checked-in PDF.
- The eight toolkit categories cover technologies and design resources used in this portfolio and ThinkTrace. For each resource, keep the guide, license scope and project file in sync.
- The ThinkTrace entry summarizes its [public README](https://github.com/Vickoji/Thinktrace#readme). Add your personal contribution and a live demo URL when available. The portfolio and Starfall entries link to this repository and the game source directory, respectively.
- Set `email` to a plain address, `linkedin` to the full profile URL, and `resume` to a public file path such as `/resume.pdf` after supplying the actual PDF in `public/`. Only configured contacts are actionable.
- The illustrated WebP assets are in `public/images`. The portrait and wide hero use separate compositions. Fonts are bundled through Fontsource.

## Verify

```sh
# Only if Chromium is unavailable
npx playwright install chromium
npm test
```

Tests run against a production build on port 4173. Playwright uses `CHROMIUM_PATH`, system Chromium at `/usr/bin/chromium`, or its bundled Chromium. The suite checks the overview and PDF links, Quick find, browser history, project links, progress across tabs, the daily puzzle, melody sharing, project scrolling and swipes, keyboard focus, dialogs, sound, the toolkit, bookmark persistence, Markdown export, bundled notices, image loading, responsive widths, reduced motion, the scene switch, clipboard copying, all three project demos, field note navigation, all four games, shared constellation links, the lab controls, palette sampling, CSS downloads, travel log navigation, stamp persistence, wallpaper and PNG downloads, WAV output and automated axe scans. Reduced motion uses native scrolling and a stacked gallery.
