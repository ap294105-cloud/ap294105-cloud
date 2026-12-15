# OmniStudy AI — Flask Backend API

Python Flask backend powering study-material generation, PDF extraction, audio transcription, essay grading, and contextual AI tutoring via Google Gemini (`gemini-2.5-flash`).

## Setup

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file in `backend/` (or the project root):

```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
FLASK_DEBUG=false
```

> `GEMINI_API_KEY` is refreshed from `.env` before requests so key updates take effect without restarting; invalid or out-of-range `PORT` values fall back to `5000`.

Start the server:

```bash
python app.py
```

## API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Lightweight health-check endpoint returning `{"status": "ok"}`. |
| `GET` | `/api/config-status` | Returns whether `GEMINI_API_KEY` is configured (`configured` / `missing_key`). |
| `POST` | `/api/generate` | Generates `mindmap`, `flashcards`, `guide`, `quiz`, or `all` from `{ notes, type }`. |
| `POST` | `/api/chat` | Contextual AI tutor reply from `{ notes, messages: [{ role, content }] }` (keeps the most recent 20 turns). |
| `POST` | `/api/parse-pdf` | Extracts plain text from a `multipart/form-data` PDF upload (`file`). |
| `POST` | `/api/expand-concept` | Expands a mind-map node with 3–5 child sub-concepts from `{ notes, conceptId, conceptLabel }`. |
| `POST` | `/api/transcribe-audio` | Normalizes audio MIME types (`.webm`, `.ogg`, `.wav`, `.mp3`, `.m4a`, `.mp4`, `.aac`, `.flac`) and transcribes audio (`file`) into study notes. |
| `POST` | `/api/grade-essay` | Grades `{ notes, essayQuestion, essayAnswer }` and returns rubric scores, feedback, and a model answer. |
| `POST` | `/api/generate-mnemonics` | Generates acronym/phrase mnemonics from `{ notes, terms: string[] }`. |

## Error Responses

All error responses return JSON with an `error` message:

- `400 Bad Request`: Missing/invalid JSON body, missing required fields, empty/corrupted PDF, unsupported audio or file type, or unconfigured `GEMINI_API_KEY`.
- `422 Unprocessable Entity`: Uploaded PDF is password-protected or contains no extractable text (e.g., scanned/image-only PDF).
- `502 Bad Gateway`: Upstream Gemini API returned an empty, safety-blocked, or structurally unexpected response.
- `500 Internal Server Error`: Upstream Gemini API failure or invalid structured JSON output.
