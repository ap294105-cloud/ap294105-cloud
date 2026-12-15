# OmniStudy AI — Web Frontend

React + Vite single-page application for **OmniStudy AI**, providing an interactive study workspace powered by the Flask + Gemini backend (or offline Demo Mode).

## Features

- **Multi-Notebook Workspace**: Create, switch, and persist independent course notebooks in `localStorage`.
- **Multi-Modal Input**: Paste study notes, upload PDFs (`/api/parse-pdf`), or dictate via microphone (`/api/transcribe-audio`).
- **Study Guide**: Executive summary, key concepts with KaTeX LaTeX rendering, AI mnemonic builder, text-to-speech, and print support.
- **Concept Mind Map**: Interactive pan/zoom SVG spanning-tree graph with node deep-dive expansion (`/api/expand-concept`) and tutor handoff.
- **Spaced-Repetition Flashcards**: 3D flip cards with Anki-style review intervals, due-today filtering, LaTeX support, and speech playback.
- **Practice Quiz & Match Game**: Multiple-choice quiz with explanations, timed term-definition matching game, and KaTeX formula rendering.
- **AI Tutor Chat & Essay Grader**: Contextual Q&A over uploaded notes (with fenced code block support) and rubric-based essay grading.
- **Pomodoro Timer**: Focus, short break, and long break timer using wall-clock deadlines with completed session tracking.

## Getting Started

```bash
npm install
npm run dev
```

### Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE` | `http://localhost:5000` | Base URL for the OmniStudy Flask backend API |

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint static analysis |

## Demo Mode

Toggle **Demo Mode** in the top header to explore all study tabs offline using built-in sample data without requiring a running Flask backend or Gemini API key. Existing notes in your active notebook are preserved when switching into Demo Mode.

## Browser Requirements & Persistence

- **Notebook Persistence**: Course notes, generated study packages, chat threads, and flashcard review schedules are saved per notebook in `localStorage`.
- **Voice Dictation**: Uses `navigator.mediaDevices.getUserMedia` and `MediaRecorder`, which require microphone permission and a secure context (`localhost` or HTTPS).
