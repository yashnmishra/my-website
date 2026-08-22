# Project Architecture & Infrastructure Guide

**Yash Navin Mishra — Personal Terminal Portfolio**

---

## 🛠️ Backend Architecture Answer

> **Does this website have a backend?**
>
> **No backend server is required.** This portfolio is built as a **100% Client-Side Single Page Application (SPA)** using React 19, TypeScript, and Vite.
>
> ### Why Client-Side SPA?
> 1. **Ultra-Fast Performance**: Zero server latency, instant section scrolling, and sub-700ms production bundle builds.
> 2. **Zero Hosting Costs**: Can be hosted for free on Vercel, Netlify, GitHub Pages, Cloudflare Pages, or Firebase Hosting.
> 3. **High Reliability**: No API endpoints to fail, no server downtime, and 100% uptime resilience.
> 4. **Optional Backend Integration**: The interactive contact form (`$ send_message`) currently simulates live network transmission with state handlers (`idle` → `transmitting` → `success`). If you want real email forwarding in the future, it can be plugged into serverless providers like **Formspree**, **EmailJS**, **Web3Forms**, or an **AWS Lambda / Vercel Serverless Function** with 5 lines of code.

---

## 🏗️ Technology Stack & Tools Used

### 1. Core Framework & Language
- **React 19**: Modern component architecture utilizing functional components and React Hooks (`useState`, `useEffect`, `useRef`).
- **TypeScript 5.x / 6.x**: Strict type safety ensuring zero runtime type errors for resume metadata and UI props.
- **Vite 8.x**: Next-generation frontend build tool providing instant Hot Module Replacement (HMR) during development and lightning-fast Rollup production bundling.

### 2. Styling & Design System
- **Tailwind CSS v4 (`@tailwindcss/vite`)**: Utility-first CSS framework integrated directly into Vite's transformation pipeline.
- **Custom Retro CRT Utilities**: Custom CSS scanlines, screen vignette, screen flicker keyframes, glowing text shadows (`text-glow-green`, `text-glow-amber`), custom terminal scrollbars, and neo-brutalist border styling defined in `src/index.css`.
- **Typography Stack** (Loaded via Google Fonts in `index.html`):
  - `JetBrains Mono`: Primary font for terminal prompts, CLI commands, code snippets, and badge labels.
  - `Source Serif 4`: Editorial font for major section headings.
  - `IBM Plex Mono`: Secondary monospace font.
  - `Inter`: Modern clean font for body paragraphs.

### 3. Icons & Assets
- **Lucide React**: Lightweight, customizable SVG icons (`Terminal`, `Folder`, `Cpu`, `Database`, `GraduationCap`, `Award`, `Mail`, `Phone`, `MapPin`, `Download`, `Send`, `Monitor`).
- **Inline Custom SVGs**: Custom SVG vector graphics for LinkedIn and GitHub social links.

---

## 📁 Repository Structure & Data Flow

```
my-resume/
├── COMMANDS.txt               # All shell commands, scripts & keyboard shortcuts
├── INFRASTRUCTURE.md          # Architecture & infrastructure reference guide
├── index.html                 # HTML5 entrypoint with Google Fonts & SEO metadata
├── vite.config.ts             # Vite configuration with Tailwind CSS plugin
├── package.json               # NPM package manifest & scripts
├── public/                    # Static assets
└── src/
    ├── main.tsx               # React application mounting point
    ├── App.tsx                # App root handling Boot sequence & CRT state
    ├── index.css              # Tailwind CSS imports & custom CRT animations
    │
    ├── data/
    │   └── resume.ts          # SINGLE SOURCE OF TRUTH (All profile facts & data)
    │
    └── components/
        ├── TerminalWindow.tsx      # Desktop OS application window container (~1300px)
        ├── TerminalHeader.tsx      # Window topbar controls (● ● ●), session status, CRT toggle
        ├── Navigation.tsx          # Sticky directory links ($ ls) + 1-7 keyboard navigation
        ├── Hero.tsx                # $ whoami profile, tagline, status tags, CTA buttons
        ├── About.tsx               # $ cat about.txt editorial profile & pillars
        ├── Experience.tsx          # $ cat experience.log logs with 97%+ accuracy highlight
        ├── Projects.tsx            # $ ls -la ./projects file explorer & metadata inspector
        ├── Skills.tsx              # $ ./skills --list expandable terminal tree (├── └──)
        ├── Education.tsx           # $ cat education.txt sysinfo dump for B.Tech AI
        ├── Certifications.tsx      # $ ls certifications/ installed system package view
        ├── ResumeSection.tsx       # $ ./download_resume.sh printable PDF downloader
        ├── ContactSection.tsx      # $ ./contact.sh direct info & $ send_message form
        ├── InteractiveTerminal.tsx # Docked CLI prompt at bottom supporting typed commands
        ├── BootAnimation.tsx       # Initial ./initialize.sh boot sequence animation
        ├── CRTOverlay.tsx          # Scanlines & screen vignette overlay
        └── Footer.tsx              # $ exit session termination footer
```

---

## ⚙️ Interactive Feature Architecture

| Feature | Implementation | Description |
| :--- | :--- | :--- |
| **Terminal Boot Sequence** | `BootAnimation.tsx` | Auto-executes `./initialize.sh` on page load. Bypassed via `[ESC]` key, `SKIP` button, or `prefers-reduced-motion`. |
| **Keyboard Navigation** | `Navigation.tsx` | Global `keydown` listener mapping numeric keys `1` through `7` to instant section scrolling. |
| **CRT Scanline Effect** | `CRTOverlay.tsx` + `index.css` | Toggles overlay & flicker classes. State is stored in `localStorage` (`yash_crt_enabled`). |
| **Project Inspector** | `Projects.tsx` | Clicking any project card updates local state to render live repository metadata (`git status`, features, stack). |
| **Skill Tree** | `Skills.tsx` | Expandable nodes rendering ASCII tree branches (`├──`, `└──`) with category toggle state. |
| **CLI Command Shell** | `InteractiveTerminal.tsx` | Terminal input parsing user commands (`help`, `projects`, `skills`, `crt`, `whoami`, `clear`) and updating log history. |

---

## 🚢 Recommended Deployment Targets (Free Hosting)

Since this project builds into static HTML/JS/CSS assets (`dist/` directory), you can deploy it to any static web host in seconds:

1. **Vercel**:
   - Connect your GitHub repository `github.com/yashnmishra/my-resume`
   - Build Command: `npm run build`
   - Output Directory: `dist`

2. **Netlify**:
   - Build Command: `npm run build`
   - Publish directory: `dist`

3. **GitHub Pages**:
   - Use `gh-pages` or GitHub Actions workflow to publish the `dist` folder directly to your `github.io` domain.

4. **Cloudflare Pages**:
   - Build Command: `npm run build`
   - Build Output: `dist`
