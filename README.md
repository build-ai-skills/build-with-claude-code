# Build With Claude Code

A self-paced, six-module online course on agentic engineering with Claude Code. Built as a static site for free hosting on GitHub Pages.

🔗 **Live site:** _(set this after deployment — `https://<your-username>.github.io/<repo-name>/`)_

---

## What's in this repo

```
.
├── index.html              # Landing page
├── 404.html                # Custom 404
├── modules/                # The six course modules
│   ├── 01-context.html
│   ├── 02-skills.html
│   ├── 03-mcp.html
│   ├── 04-subagents.html
│   ├── 05-parallel.html
│   └── 06-agentic.html
├── css/styles.css          # Shared stylesheet
├── js/app.js               # Progress tracking + interactivity
├── assets/                 # (empty — add images here if needed)
├── .nojekyll               # Tells GH Pages to skip Jekyll processing
└── .github/workflows/
    └── deploy.yml          # Auto-deploys main → Pages
```

No build step. No frameworks. No dependencies. Open `index.html` in any browser to preview locally.

---

## Deploy to GitHub Pages (5 minutes)

### 1. Create a repo and push the code

```bash
# From this folder
git init
git add .
git commit -m "Initial course site"

# Create a repo on GitHub first, then:
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

### 2. Enable GitHub Pages

1. Go to your repo on GitHub → **Settings → Pages**.
2. Under **Build and deployment** → **Source**, select **GitHub Actions**.
3. That's it. The included workflow (`.github/workflows/deploy.yml`) takes over from here.

### 3. Watch the deploy

1. Go to the **Actions** tab in your repo.
2. The "Deploy to GitHub Pages" workflow runs automatically on every push to `main`.
3. First deploy takes ~1–2 minutes. After it goes green, your site is live at:

```
https://<your-username>.github.io/<repo-name>/
```

If the repo is named `<your-username>.github.io` (a "user site"), it'll be served at `https://<your-username>.github.io/` with no subpath.

### 4. Custom domain (optional)

If you want to use your own domain (e.g. `learnclaudecode.dev`):

1. Add a file at the root called `CNAME` containing just your domain:
   ```
   learnclaudecode.dev
   ```
2. In your domain registrar, point a CNAME record to `<your-username>.github.io`.
3. In **Settings → Pages**, enter the custom domain. GitHub will issue an SSL cert automatically.

---

## Local development

There's no build system to install. Two options to preview:

**Option A — Open the file directly**

```bash
open index.html        # Mac
xdg-open index.html    # Linux
start index.html       # Windows
```

This works for most things. JavaScript progress tracking via `localStorage` works fine from `file://`.

**Option B — Run a local server (recommended for testing)**

```bash
# Python 3
python3 -m http.server 8080

# Or with Node
npx serve

# Then open
open http://localhost:8080
```

A local server avoids any CORS quirks and matches how the deployed site behaves.

---

## Making changes

### Edit a module

Module pages are plain HTML files in `/modules/`. Each follows the same structure: four `.lesson` blocks (concept, codelab, exercise, checkpoint), wired to the shared CSS and JS.

To add a new lesson to a module:

1. Copy a `.lesson` block from any existing module.
2. Update the tag (`Lesson 2.5`, `Codelab 2.3`, `Exercise 2.4`, etc.).
3. Update the content.
4. Commit and push — auto-deploys in ~1 minute.

### Add a new module

1. Copy `modules/06-agentic.html` as a template.
2. Update `data-module-num`, breadcrumb, title, content, and the prev/next nav links.
3. In `js/app.js`, add a new entry to the `MODULES` array.
4. Increase the total module count in any "0 / 6" hardcoded references — there are a few in `index.html` and each module's top bar.

### Change the design

All styling lives in `css/styles.css`. The CSS variables at the top control the entire palette:

```css
:root {
  --cream: #F2EAD9;       /* background */
  --ink: #1C1917;         /* primary text */
  --burnt: #C4501C;       /* accent */
  --moss: #5C7C3F;        /* success/done */
  /* ... */
}
```

Tweak these and the entire site re-skins. Fonts are loaded from Google Fonts (Fraunces, Newsreader, JetBrains Mono).

---

## How progress tracking works

Progress is stored in the browser's `localStorage` under the key `bwcc-progress-v1`. Two things are tracked:

- `completed` — array of module numbers marked complete
- `checks` — per-module map of which checkpoint boxes are ticked

Since it's `localStorage`, progress is per-browser and per-device. **If a learner switches devices, they start fresh.** If you ever need real cross-device progress, you'd need a backend — out of scope for a free static site, but possible to add via Firebase, Supabase, or similar later.

To reset progress while testing, open DevTools → Console:

```js
localStorage.removeItem('bwcc-progress-v1');
location.reload();
```

---

## Browser support

Tested on modern Chrome, Safari, Firefox, Edge. Uses:

- CSS Grid, custom properties, `clamp()`, variable fonts — all baseline 2020+
- `localStorage` — universal
- Clipboard API for copy buttons — falls back gracefully if blocked

No IE11. No regrets.

---

## What this site does *not* do (yet)

Things you might want to add later, in order of likely value:

1. **Real validators** — right now the "Run validator" button is a UI simulation. To actually validate learner work, you'd publish a `devpilot-starter` repo with real `npm run check:m1` … `m6` scripts that check filesystem state.
2. **Cross-device progress** — needs a backend. Cheapest path: Supabase free tier + a "sign in with GitHub" button.
3. **Search** — easy to add via Pagefind or Algolia DocSearch (free for OSS).
4. **Analytics** — Plausible (paid, privacy-friendly) or GoatCounter (free).
5. **Embed videos** — Loom, YouTube, or Vimeo iframes drop in cleanly.
6. **Newsletter signup** — Buttondown or ConvertKit form embed in the footer.

---

## License

The course content is yours. The site code is MIT-licensed for you to fork and reuse.

---

## Troubleshooting

**The deploy workflow fails with "permission denied"**

Go to **Settings → Actions → General → Workflow permissions** and set it to **Read and write permissions**.

**The site shows but CSS is broken**

The most common cause: paths. The site uses relative paths (`css/styles.css`, `../css/styles.css` from `/modules/`). If you deploy to a project repo (not a user/org repo), the URL has a subpath — relative paths handle this correctly, absolute paths would not. Don't change relative paths to absolute ones unless you also set a `<base href>` or know what you're doing.

**Progress doesn't persist**

Check that `localStorage` isn't disabled (incognito/private mode often disables it). Check the browser console for errors.

**Fonts look wrong / fall back to Times New Roman**

Google Fonts may be blocked on the network you're on. The CSS includes `Georgia, serif` and `monospace` fallbacks so the site still works, just visually duller. Self-hosting fonts is the fix; download from Google Fonts and put them in `/assets/fonts/`.
