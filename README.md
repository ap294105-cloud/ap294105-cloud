# OmniStudy AI 🚀

OmniStudy AI is a premium, state-of-the-art academic study suite designed to help students learn faster, test their knowledge actively, and track focus blocks. 

The application parses notes, textbooks, and audio recordings, transforming them instantly into structured study guides, interactive mind maps, spaced repetition flashcard queues, self-graded essay portals, and memory games.

---

## 🏗️ Project Architecture

The project consists of three main components:
1. **Python Flask Backend (`/backend`)**: Serves as the core AI gateway, using Gemini 2.5 Flash to parse PDFs, transcribe dictations in-memory, generate study items in a single query, grade essays with full scoring rubrics, and produce mnemonic acronyms.
2. **React Vite Web Dashboard (`/frontend`)**: A futuristic, glassmorphic dark-theme study workspace featuring responsive layout grids, KaTeX math typesetting, 3D card flips, interactive canvas graphs, Pomodoro focus loops, and matching memory grids.
3. **Android Application (`/android-app`)**: A native Kotlin Jetpack Compose app that integrates key studying views for studying on the go.

---

## 🌟 Advanced Core Features

*   **📂 Multi-Notebook Course Manager**: Organize study materials under distinct course notebooks (e.g. *Biology*, *Chemistry*). Note caches, flashcard memories, and chat history are scoped independently.
*   **⏱️ Pomodoro Focus Timer**: A sleek, circular neon timer offering 25m Focus, 5m Break, and 15m Long Break segments with active block logs.
*   **✍️ Self-Assessment Essay Grader**: Submit essay answers to homework prompts. Gemini grades your response on **Accuracy**, **Completeness**, and **Clarity**, outputting critiques, action checklists, and standard reference model answers.
*   **🧮 KaTeX Mathematical Typesetting**: Full LaTeX support inside summaries, terms, and quiz questions (e.g. rendering quadratic formulas and chemical reactions beautifully).
*   **🎙️ Speech-to-Text Dictator**: Dictate lecture notes directly using your microphone. Audio is compiled and transcribed natively in-memory via Gemini.
*   **🎮 Concept Match Mini-Game**: Match terms with their definitions under a timed scramble grid, complete with wrong-match shake animations and trophy metrics.
*   **📅 Anki Spaced Repetition (SM-2)**: Evaluates recall status (Got It vs Need Review) to schedule card due dates automatically.
*   **🌳 Interactive Mind Maps**: SVG-rendered concept hierarchies featuring deep-dive node expansions (double-click nodes to append sub-branches dynamically).
*   **📄 Printable Cheat Sheets**: Clean `@media print` style wrappers allow users to print formatted summaries and key definitions directly to paper.
*   **🧠 Mnemonic Acronym Builder**: Generates acronym keys (e.g., *HOMES* style list aids) and memory palaces to reinforce term memorization.

---

## ⚡ Interactive Demo Mode
If your Gemini API key runs out of daily free-tier quota (20 requests per day) or hits a per-minute rate limit, OmniStudy AI automatically displays a **"Switch to Demo Mode"** button. 
*   **Demo Mode ON** allows you to test the entire workspace, chat tutor, mind map deep dives, essay graders, and flashcards offline with zero API cost!

---

## 🚀 How to Run Locally

### 1. Configure backend environment
Create a `.env` file inside the root repository directory (or it will be auto-created by the app) containing:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Start the Flask Server
Navigate to the `/backend` folder:
```bash
cd backend
# Create virtual env
python -m venv venv
# Activate env (Windows)
venv\Scripts\activate
# Install requirements
pip install -r requirements.txt
# Run app
python app.py
```
The server runs locally at `http://localhost:5000`.

### 3. Start the Frontend Web App
Navigate to the `/frontend` folder:
```bash
cd frontend
# Install packages
npm install
# Run development server
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your browser.
