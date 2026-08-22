# ⚡ Yash Navin Mishra — Personal Terminal Portfolio

> **Artificial Intelligence Engineer | Data • ML • GenAI • Geospatial AI**
> 
> *"Building practical AI systems from data to deployment."*

A highly polished, professional **Terminal & Retro Computing** portfolio website built with React 19, TypeScript, Vite, and Tailwind CSS v4.

Designed as a senior software engineer's clean dark development terminal environment (1980s/90s UNIX/CRT + technical editorial documentation layout) without excessive hacker/cyberpunk gimmicks.

---

## 📸 Key Features & Highlights

- 🖥️ **Desktop Application Window**: Centered `~1300px` retro OS terminal window layout with window controls (`● ● ● yash@portfolio:~`) and live session status indicators (`SYS.STATUS ONLINE`, `BUILD 2026.08`).
- 📺 **Toggleable CRT Scanlines & Flicker**: Authentic CRT scanlines and subtle screen flicker effect with a live `[CRT: ON / OFF]` toggle button (state saved in `localStorage`).
- 🚀 **Fast Terminal Boot Sequence**: 1.5-second terminal boot sequence (`./initialize.sh`) with runtime verification (`[OK] Python 3.12`, `[OK] Machine Learning`, `[OK] GenAI`, `[OK] Geospatial Analysis`). Supports quick `[ESC]` bypass or auto-skip if `prefers-reduced-motion` is active.
- ⌨️ **Keyboard Shortcut Navigation**: Press numeric keys `1` through `7` anywhere on the page to instantly smooth-scroll to sections.
- 💻 **Interactive Bottom CLI Terminal Shell**: Docked terminal shell at the bottom where users can type live commands (`help`, `about`, `projects`, `skills`, `experience`, `education`, `certifications`, `contact`, `resume`, `crt`, `whoami`, `clear`).
- 🌲 **Expandable Terminal Skill Tree**: Tree view showing skills categorized under `LANGUAGES`, `FRAMEWORKS / TOOLS`, `LIBRARIES`, `DATABASES`, `PLATFORMS / CLOUD`, and `CORE CONCEPTS` formatted with ASCII branches (`├──`, `└──`).
- 🔬 **Interactive Project Explorer**: Terminal file explorer layout with live inspector view (`$ cd delta-sense-ai && git status`).
- 📄 **Resume Downloader & Preview**: Terminal card with one-click printable PDF generation (`$ ./download_resume.sh`).
- ✉️ **Terminal Contact Shell**: Direct contact channels plus an interactive terminal message form (`$ send_message`) with simulated connection transmission feedback.

---

## 🛠️ Resume-Faithful Content

- **IIT-Hyderabad CMT-GSC (Critical Minerals Trackers - GeoSolution Center)**: Data Analyst role delivering ML models for critical mineral zone prediction (Random Forest, XGBoost) with **97%+** reported model accuracy.
- **Acube AI**: Data Analysis Intern creating 5+ Power BI dashboards and building Azure AI Foundry Q&A bots that **reduced manual query resolution time by 40%**.
- **DeltaSense AI**: Full-stack Git repository analysis application powered by Python, Gemini API, and Docker.
- **Smart Health Consultation**: Cardiovascular risk prediction web app built with Flask, Scikit-learn, SQLite, and Decision Trees (~85% accuracy).
- **Academic Credentials**: Bachelor of Technology (B.Tech) in Artificial Intelligence (2025) from G H Raisoni College of Engineering and Management, Nagpur.
- **Certifications**: Installed system packages for PCAP Python (KodeKloud), Deep Learning (NVIDIA), SQL (DataCamp), and Elements of AI (University of Helsinki).

---

## 💻 Tech Stack

- **Core**: React 19, TypeScript, Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`), Custom CSS CRT scanline overlays, glowing text shadows, custom scrollbars
- **Icons**: Lucide React + Custom Inline SVGs
- **Typography**:
  - `JetBrains Mono` (Terminal UI & CLI)
  - `Source Serif 4` (Editorial Headers)
  - `IBM Plex Mono` (Secondary Monospace)
  - `Inter` (Body Paragraphs)

---

## 🚀 Quick Start & Development

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/yashnmishra/my-resume.git
cd my-resume
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open `http://localhost:5173/` in your browser.

### 3. Production Build
```bash
npm run build
```
Compiles TypeScript and generates an optimized production bundle in the `dist/` directory.

### 4. Preview Production Build
```bash
npm run preview
```

---

## ⌨️ Keyboard Shortcuts & CLI Commands

### Global Keyboard Shortcuts
| Key | Action |
| :--- | :--- |
| `1` | Smooth-scroll to **About** (`$ cat about.txt`) |
| `2` | Smooth-scroll to **Experience** (`$ cat experience.log`) |
| `3` | Smooth-scroll to **Projects** (`$ ls -la ./projects`) |
| `4` | Smooth-scroll to **Skills** (`$ ./skills --list`) |
| `5` | Smooth-scroll to **Education** (`$ cat education.txt`) |
| `6` | Smooth-scroll to **Certifications** (`$ ls certifications/`) |
| `7` | Smooth-scroll to **Contact** (`$ ./contact.sh`) |
| `ESC` | Bypass initial terminal boot sequence |

### Interactive Bottom CLI Commands
Type any command in the bottom prompt and press `Enter`:
- `help` : List all available CLI commands
- `about` : Scroll to About section
- `experience` : Scroll to Work Experience log
- `projects` : Scroll to Repositories & Projects
- `skills` : Display Skills Tree
- `education` : Display Academic Qualifications
- `certifications` : Display Installed Certifications
- `contact` : Scroll to Contact section
- `resume` : Open Resume downloader card
- `crt` : Toggle CRT scanlines on/off
- `whoami` : Display profile tagline overview
- `clear` : Clear CLI terminal log output

---

## 📄 Documentation

- [`COMMANDS.txt`](file:///Users/Yash_Mishra/Developer/project/my-resume/COMMANDS.txt): Complete developer cheat sheet for commands, scripts, and navigation.
- [`INFRASTRUCTURE.md`](file:///Users/Yash_Mishra/Developer/project/my-resume/INFRASTRUCTURE.md): Technical architecture guide detailing the client-side SPA setup, component breakdown, and hosting choices.
- [`DEPLOYMENT.md`](file:///Users/Yash_Mishra/Developer/project/my-resume/DEPLOYMENT.md): Step-by-step deployment guide for Vercel, Netlify, GitHub Pages, and Cloudflare Pages.



