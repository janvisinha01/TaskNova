# TaskNova AI ✨

A smart, beautiful to-do list app powered by AI productivity insights — built with vanilla HTML, CSS, and JavaScript.

## Live Demo

🔗 [tasknova.vercel.app](https://task-nova-iota.vercel.app/) 

---

## Features

- **AI Productivity Insights** — Get personalized coaching based on your task progress using the Gemini API
- **Daily Streak Tracker** — Stay motivated with a streak counter that rewards daily usage
- **Progress Bar** — Visual progress tracking with mood messages that update as you complete tasks
- **Smart Filters** — Filter tasks by All / Active / Done
- **Focus Mode** — Hide completed tasks to stay focused on what's left
- **Daily Reminders** — Set a daily notification time to stay on track
- **Task Age Indicator** — See how old pending tasks are, with highlights for overdue items
- **Confetti Celebration** — Confetti animation when all tasks are completed 🎉
- **Persistent Storage** — All tasks and streaks are saved in localStorage
- **Fully Responsive** — Works on mobile and desktop

---

## Tech Stack

- HTML5
- CSS3 (Glassmorphism design, CSS animations)
- Vanilla JavaScript
- [Gemini 2.0 Flash API](https://aistudio.google.com/) — for AI insights
- [Font Awesome 6](https://fontawesome.com/) — icons
- [tsParticles Confetti](https://www.npmjs.com/package/@tsparticles/confetti) — celebration effect
- [Jost Font](https://fonts.google.com/specimen/Jost) — typography

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/janvisinha01/TaskNova.git
cd TaskNova
```

### 2. Set up your API key

Create a `config.js` file in the root folder:

```js
const CONFIG = {
    GEMINI_API_KEY: 'your-gemini-api-key-here'
};
```

> Get your free API key at [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

### 3. Open the app

Just open `index.html` in your browser — no build step or server required.

---

## Project Structure

```
TaskNova/
├── index.html       # Main HTML file
├── style.css        # All styles
├── script.js        # App logic + AI integration
├── config.js        # API key (not committed to git)
├── .gitignore       # Ignores config.js
└── image/
    └── bg2.jpg      # Background image
```

---

## Deployment

This is a static site — deploy anywhere with zero configuration.

**Vercel (recommended):**
1. Push to GitHub
2. Import repo at [vercel.com](https://vercel.com)
3. Click Deploy — done!

> Note: Since this is a pure frontend app, the API key must be hardcoded in your local `config.js`. Do not commit it to GitHub.

---

## Screenshots

## Empty State
![Empty State](image/emptystate.png)

## Task Added
![Task Added](image/taskadded.png)

## Task Completed
![Task Completed](image/taskcompleted.png)

## Validation State
![Validation State](image/validationstate.jpeg)

---

## License

MIT License — feel free to use and modify.

---

Author [Janvi Sinha](https://github.com/janvisinha01)