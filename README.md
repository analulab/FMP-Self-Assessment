# FMP Self‑Assessment + Wellbeing Planner (Static, China‑friendly)

A single‑page, dependency‑free web app for student self‑assessment:
- Tick rubric bands → see overall estimate
- Generates a mindful action plan (SMART‑LITE) based on weakest area(s)
- Adds wellbeing tips using weekly hours + stress level
- **100% client‑side** (no servers, no CDNs). Works offline.

## Quick Start
1. Upload the entire `fmp-self-assessment` folder to **Gitee** (gitee.com) or **GitHub**.
2. Enable **Pages**:
   - **Gitee**: Repo → Services → **Gitee Pages** → Build from branch `master`/`main` → set root as `/`.
   - **GitHub**: Settings → Pages → Deploy from branch `main` → `/ (root)`.
3. Open the Pages URL. That’s it.

## Local Use (offline)
- Open `index.html` directly in your browser. All data stays in `localStorage`.

## Files
- `index.html` — markup + layout
- `assets/styles.css` — minimal CSS (no libraries)
- `assets/app.js` — configuration + logic (rubric, scores, wellbeing, download)

## Customise
- Edit rubric descriptors or LO alignments in `assets/app.js` (DIMENSIONS array).
- Adjust band names or thresholds in `BANDS` / `gradeFromScore` (also in `assets/app.js`).

## Privacy
No data leaves the browser. The **Download plan** button saves a JSON file locally for the student.

## License
MIT — see `LICENSE`.
