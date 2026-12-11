# OBSIDIAN X V9 — Corporate Particle Motion

V9 uses an original corporate motion layout inspired by the supplied KPIT recording: a centered hero, red particle landscape, alternating white and pure-black sections, scroll-controlled point-cloud showcase and exploded architecture layers. The alternate all-dark theme is one click away. No KPIT logos, text, proprietary graphics, scripts or brand assets are reused.

Static GitHub Pages portfolio for Abhishek Hegde. Retains the native WebGL / Canvas coding city, gesture controls, pure-black and pure-red accent palette, navigation and interactive city, with evidence-first project content, an actual case-study page, terminal simulation, typewriter and light/dark mode.

## Preview, update and deploy

1. Extract this ZIP and open `obsidian-x-v9` in VS Code. Use Live Server to open `index.html`. No npm, Node.js or API key is needed.
2. Preview the site. Check the email address in `profile.js` (it is already listed on your public GitHub profile). Edit the optional content fields below before publishing if needed.
3. Copy **the contents** of `obsidian-x-v9` (all files and the `assets` folder) into the existing portfolio Git working folder containing `.git`. Replace matching files. Keep `.git`, Google verification files, and any other unrelated files. Do not create another repository.
4. Open the original Git folder in VS Code. Run:

   ```powershell
   git status
   git add .
   git commit -m "Upgrade portfolio to V9 Corporate Particle Motion"
   git push origin main
   ```

   Review `git status` before committing; do not upload private files. GitHub Pages redeploys to the same URL.

## Complete your personal details

`profile.js` is the single configuration file for optional details. Empty fields are hidden instead of displayed as fabricated credentials.

- **Resume**: place your real PDF in the portfolio root as `resume.pdf`, then set `resumePath: 'resume.pdf'` in `profile.js`. The top button becomes Download CV. Until then it opens a CV request email, not a fake download.
- **Photo**: place a photo you are comfortable publishing in `assets/` and set `portraitPath: 'assets/portrait.webp'` (or the exact filename). No photo is assumed or fabricated.
- **Education**: enter your college and actual expected graduation year. The confirmed CS (Data Science) engineering-student description is already included.
- **Research**: enter your role and supervisor/lab, and the actual HTTPS publication URL when available. The current text describes ongoing exploration, not a published result or real-world deployment.
- **LeetCode**: direct profile link is always shown. Optionally enter a verified dated snapshot in `leetcodeSnapshot: { solved: 123, date: 'YYYY-MM-DD' }` (replace the example number/date with verified values). There is no unofficial LeetCode API call.
- **Contact**: the email form composes a message in the visitor's email application; it does not submit or send messages by itself. No server, contact database or third-party form service is used. If you change your email, also update the initial HTML `mailto:` links in `index.html` for visitors without JavaScript.

## Evidence and source references

FraudShield case study links directly to https://github.com/Abhi-H06/FraudShield-AI-NEXUS. Its technology stack and educational/synthetic-data scope come from the published repository README. `assets/fraud-detection.webp` and `assets/architecture.webp` are your previously uploaded project screenshot and architecture illustration. There is no claimed public deployed FraudShield demo, benchmark, accuracy or production-readiness claim. The portfolio itself is also shown as a web project, and DSA is explicitly listed as ongoing practice. Additional non-fork public repositories are fetched live when available. No invented projects.

The public profile at https://github.com/Abhi-H06 was checked on 11 Dec 2026 (10 public repositories shown), and that dated snapshot is the repository-count fallback. It is replaced by the live public API count when available. No API token is stored or required. GitHub API reads use the public profile, up to 100 recent events and up to 100 repositories. Requests have an 11-second timeout, partial success handling, and local browser caching for up to seven days; cache age is labeled. Earlier incomplete sample dates and unavailable events are not represented as measured zeros. Heatmap and city are a 28-day public-event sample, not the full contribution calendar. The demo city remains explicitly separate from real stats. Primary-language bars count non-fork repositories with reported languages, not code volume or skill levels. Click GitHub for the full contribution history. Network restrictions, rate limits and CORS may limit public API access.

## Interactions

- Move your pointer over the landscape; scroll through the black showcase to morph between the shield, processor and network globe. Select tabs to choose the model directly. Drag the point cloud or system layers (or use arrow keys). Use Pause motion to stop the new particle animations. The new scenes use perspective-projected 3D coordinates rendered on Canvas, not WebGL. The separate coding city retains native WebGL and a Canvas fallback. No external graphics library.
- Ctrl+K (Cmd+K on Mac): quick navigation. Terminal mode: `help`, `about`, `projects`, `skills`, `research`, `education`, `contact`, `resume`, `github`, `whoami`, `clear`, `exit`. Only these display commands are allowed; nothing executes on the system.
- The default is the reference-inspired white/black corporate layout. Switch to the all-dark theme using the header icon. Preference is stored locally when storage is available. Reduced-motion settings disable or simplify motion.
- Open Graph, canonical URL, favicon, and 1200x630 social preview included. URL assumptions match the existing GitHub Pages address; update the absolute canonical and social URLs if your hosting address changes. Social-platform previews may be cached. Google Search Console verification is not included and can be completed later.
