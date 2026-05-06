# 🎓 AI Smart Exam Paper Generator

A full-stack AI-powered exam paper generator with dynamic section builder, real-time AI question generation, and export to PDF/DOCX.

---

## 📁 Project Structure

```
exam-generator/
├── backend/
│   ├── main.py              # FastAPI backend — all routes
│   ├── requirements.txt     # Python dependencies
│   └── data/
│       ├── papers/          # Auto-created: generated papers
│       └── templates/       # Auto-created: saved templates
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js           # Root component + layout
    │   ├── index.js         # React entry
    │   ├── styles/
    │   │   └── global.css   # Design system
    │   ├── components/
    │   │   ├── SectionCard.jsx      # Per-section editor
    │   │   ├── ExamBuilder.jsx      # Main builder panel
    │   │   ├── ExamPaper.jsx        # Output + regeneration
    │   │   ├── HistoryPanel.jsx     # Past papers
    │   │   ├── PreviewModal.jsx     # Structure preview
    │   │   └── ToastContainer.jsx   # Notifications
    │   ├── hooks/
    │   │   └── useToast.js          # Toast hook
    │   └── utils/
    │       └── api.js               # All API calls
    └── package.json
```

---

## ⚡ Quick Setup (Local)

### Prerequisites
- **Python 3.10+**
- **Node.js 18+**
- **Anthropic API Key** → [console.anthropic.com](https://console.anthropic.com)

---

### Step 1: Backend Setup

```bash
cd exam-generator/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set API key (optional — can also enter in the UI)
export ANTHROPIC_API_KEY=sk-ant-your-key-here   # Windows: set ANTHROPIC_API_KEY=...

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at: **http://localhost:8000**
API docs at: **http://localhost:8000/docs**

---

### Step 2: Frontend Setup

```bash
cd exam-generator/frontend

# Install dependencies
npm install

# Start dev server
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 🚀 Usage Guide

1. **Enter your Anthropic API key** in the gold banner (or set it as an env variable).
2. **Fill in Exam Details**: Title, subject, time limit.
3. **Configure Sections**: Add/remove sections, set question type, difficulty, marks, and topics.
4. **Click "Generate Exam Paper"** — AI generates all questions.
5. **View the paper**: Toggle answers, regenerate individual questions, export PDF/DOCX.
6. **Save templates** for reuse; view history of past papers.

---

## 🔌 API Reference

### POST /generate
Generate a complete exam paper.
```json
{
  "subject": "DBMS",
  "exam_title": "Mid-Semester Exam",
  "time_limit": 60,
  "total_marks": 30,
  "include_answer_key": false,
  "api_key": "sk-ant-...",
  "sections": [
    {
      "id": "uuid",
      "name": "Section A",
      "question_type": "MCQ",
      "num_questions": 5,
      "marks_per_question": 1,
      "difficulty": "Easy",
      "topics": "SQL joins, normalization"
    }
  ]
}
```

### POST /regenerate-question
Regenerate a single question.

### GET /history
List all previously generated papers.

### GET /history/{id}
Get full paper by ID.

### POST /templates
Save a template.

### GET /templates
List templates.

### POST /export/pdf/{id}?include_answers=true
Download paper as PDF.

### POST /export/docx/{id}?include_answers=true
Download paper as DOCX.

---

## 🔧 Swapping AI Provider

In `backend/main.py`, find the `call_ai_api()` function.
The OpenAI alternative is commented below the Anthropic implementation.
Simply uncomment it and comment out the Anthropic block.

---

## 📦 Demo Data (DBMS Preset)

Click **"Load DBMS Demo"** in the builder to auto-fill:
- **Section A**: 5 MCQs, 1 mark, Easy — SQL basics
- **Section B**: 3 Short Answer, 5 marks, Medium — Joins, Normalization
- **Section C**: 2 Long Answer, 10 marks, Hard — Query optimization, Concurrency

---

## 🌐 Production Deployment

### Backend (Railway / Render)
```bash
# Set environment variable on platform:
ANTHROPIC_API_KEY=sk-ant-...

# Start command:
uvicorn main:app --host 0.0.0.0 --port $PORT
```

### Frontend (Vercel / Netlify)
```bash
# Set environment variable:
REACT_APP_API_URL=https://your-backend.railway.app

npm run build
# Deploy the `build/` folder
```

---

## ✨ Features Summary

| Feature | Status |
|---------|--------|
| Dynamic section builder | ✅ |
| AI question generation | ✅ |
| MCQ with options + answer | ✅ |
| Short/Long answer | ✅ |
| Difficulty-aware prompts | ✅ |
| Bloom's Taxonomy tagging | ✅ |
| Regenerate single question | ✅ |
| Answer key toggle | ✅ |
| Export PDF | ✅ |
| Export DOCX | ✅ |
| Save/Load templates | ✅ |
| Paper history | ✅ |
| Auto marks calculation | ✅ |
| Preview structure | ✅ |
| Estimated time calculation | ✅ |
| Dark sidebar UI | ✅ |
