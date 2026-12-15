# Divyansh — Cinematic Portfolio

A responsive, movie-inspired personal portfolio built with HTML, CSS and JavaScript. It uses GSAP + ScrollTrigger for scroll choreography, Lenis for smooth scrolling, and Three.js for a lightweight starfield.

## 1. Run locally

1. Unzip the project.
2. Open the folder in VS Code.
3. Install the **Live Server** extension (or use any static local server).
4. Right-click `index.html` and choose **Open with Live Server**.

You can also run a simple server from the project folder if Python is installed:

```bash
python3 -m http.server 5500
```

Then visit `http://localhost:5500`.

> Internet is needed for the CDN libraries and Google Fonts. If those services are unavailable, the page still shows its content; the advanced animations and 3D starfield may not load.

## 2. Edit your content

Open `index.html` and search for:
- `DIVYANSH` — name and opening title
- `Student & Aspiring Software Developer` — subtitle
- Skill cards — edit names and Learning / Practicing / Revising labels
- Journey chapters — update as your learning changes
- Mission cards — add only real work you have done
- SIH briefing — edit your actual role and contribution
- Email and GitHub links — update if they change

The terminal commands are intentionally simulated. They only display predefined portfolio information and do not execute shell commands.

## 3. Change the design

In `style.css`, edit the variables at the top:

```css
:root {
  --bg: #04050a;
  --cyan: #70e7e7;
  --violet: #a18aff;
  --orange: #ff9a6b;
}
```

In `script.js`, adjust GSAP durations, scroll distances and the starfield count.

## 4. Deploy to Vercel

This is a static site, so no build command is required.

1. Push the project files to a GitHub repository.
2. Sign in to Vercel and choose **Add New → Project**.
3. Import the repository.
4. Set Framework Preset to **Other**.
5. Leave Build Command empty.
6. Set Output Directory to `.` (the project root).
7. Deploy.

You can also deploy with the Vercel CLI:

```bash
npm install -g vercel
vercel
```

Follow the prompts.

## 5. Accessibility and performance notes

- Semantic landmarks and headings are used.
- The terminal has an accessible label and live output region.
- The page respects `prefers-reduced-motion`.
- Three.js is skipped for reduced-motion users and on WebGL failure.
- The star count and renderer pixel ratio are capped.
- No autoplay audio is used.
- The custom cursor is limited to pointer devices.

A Lighthouse score of 90+ is a target, not a guarantee. Test the deployed site on mobile and desktop; third-party CDN availability, fonts, device performance and network conditions affect the result.
