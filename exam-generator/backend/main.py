from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import httpx
import json
import uuid
import datetime
from pathlib import Path

# =========================================================
# APP SETUP
# =========================================================

app = FastAPI(
    title="AI Smart Exam Paper Generator",
    version="4.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================================================
# STORAGE
# =========================================================

PAPERS_DIR = Path("data/papers")
PAPERS_DIR.mkdir(parents=True, exist_ok=True)

# =========================================================
# OLLAMA CONFIG
# =========================================================

OLLAMA_URL = "http://localhost:11434/api/generate"

# BETTER MODEL
OLLAMA_MODEL = "mistral"

# =========================================================
# MODELS
# =========================================================

class SectionConfig(BaseModel):
    id: str
    name: str
    question_type: str
    num_questions: int
    marks_per_question: int
    difficulty: str
    topics: str
    bloom_level: Optional[str] = None


class ExamConfig(BaseModel):
    subject: str
    exam_title: str
    time_limit: int
    total_marks: int
    institution: Optional[str] = ""
    sections: List[SectionConfig]
    include_answer_key: bool = False


class RegenerateRequest(BaseModel):
    section_id: str
    question_index: int
    section_config: SectionConfig
    existing_questions: Optional[List[str]] = []


# =========================================================
# SMART FALLBACK
# =========================================================

def fallback_questions(section):

    topics = [
        t.strip()
        for t in section.topics.splitlines()
        if t.strip()
    ]

    if not topics:
        topics = ["Machine Learning"]

    questions = []

    mcq_bank = [
        {
            "question": "Which algorithm is mainly used for classification tasks?",
            "options": [
                "A) Logistic Regression",
                "B) Linear Regression",
                "C) PCA",
                "D) K-Means"
            ],
            "correct_answer": "A) Logistic Regression"
        },
        {
            "question": "What does a confusion matrix evaluate?",
            "options": [
                "A) Classification performance",
                "B) Data cleaning",
                "C) Feature scaling",
                "D) Clustering"
            ],
            "correct_answer": "A) Classification performance"
        },
        {
            "question": "Which issue occurs when a model memorizes training data?",
            "options": [
                "A) Overfitting",
                "B) Underfitting",
                "C) Sampling",
                "D) Tokenization"
            ],
            "correct_answer": "A) Overfitting"
        },
        {
            "question": "Which metric measures correctly predicted observations?",
            "options": [
                "A) Accuracy",
                "B) Recall",
                "C) Precision",
                "D) F1 Score"
            ],
            "correct_answer": "A) Accuracy"
        }
    ]

    for i in range(section.num_questions):

        topic = topics[i % len(topics)]

        if section.question_type == "MCQ":

            q = mcq_bank[i % len(mcq_bank)]

        elif section.question_type == "Short Answer":

            q = {
                "question": f"Explain the concept of {topic} with suitable examples.",
                "expected_answer": f"{topic} is an important machine learning concept."
            }

        else:

            q = {
                "question": f"Discuss {topic} in detail along with its applications.",
                "expected_answer": f"Detailed explanation of {topic}."
            }

        questions.append(q)

    return questions


# =========================================================
# PROMPT BUILDER
# =========================================================

def build_prompt(section, avoid_questions=[]):

    topics = [
        t.strip()
        for t in section.topics.splitlines()
        if t.strip()
    ]

    topics_text = "\n".join([f"- {t}" for t in topics])

    if section.question_type == "MCQ":

        return f"""
You are an expert university paper setter.

Generate EXACTLY {section.num_questions} UNIQUE MCQ questions.

TOPICS:
{topics_text}

Difficulty:
{section.difficulty}

IMPORTANT:
- Questions must be realistic and exam-oriented.
- Use ALL topics intelligently.
- Generate conceptual and application-based questions.
- Different questions can come from same topic.
- Every MCQ must have UNIQUE options.
- Avoid repeating wording.
- Do not generate generic "What is X?" repeatedly.
- Correct answer should vary.

RETURN ONLY VALID JSON.

FORMAT:

[
  {{
    "question": "Question text",
    "options": [
      "A) Option A",
      "B) Option B",
      "C) Option C",
      "D) Option D"
    ],
    "correct_answer": "A) Option A"
  }}
]
"""

    elif section.question_type == "Short Answer":

        return f"""
You are an expert university paper setter.

Generate EXACTLY {section.num_questions} UNIQUE short answer questions.

TOPICS:
{topics_text}

Difficulty:
{section.difficulty}

IMPORTANT:
- Use all topics intelligently
- Questions should be descriptive
- Questions should test understanding
- Avoid repetition

RETURN ONLY VALID JSON.

FORMAT:

[
  {{
    "question": "Question text",
    "expected_answer": "Answer"
  }}
]
"""

    else:

        return f"""
You are an expert university paper setter.

Generate EXACTLY {section.num_questions} UNIQUE long answer questions.

TOPICS:
{topics_text}

Difficulty:
{section.difficulty}

RETURN ONLY VALID JSON.

FORMAT:

[
  {{
    "question": "Question text",
    "expected_answer": "Detailed answer"
  }}
]
"""


# =========================================================
# OLLAMA CALL
# =========================================================

async def call_ai(prompt):

    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False
    }

    try:

        async with httpx.AsyncClient(timeout=60.0) as client:

            response = await client.post(
                OLLAMA_URL,
                json=payload
            )

        data = response.json()

        return data.get("response", "")

    except Exception as e:

        print("OLLAMA ERROR:", e)

        return ""


# =========================================================
# PARSER
# =========================================================

def parse_questions(raw_text):

    if not raw_text:
        return []

    try:
        return json.loads(raw_text)

    except Exception:

        try:

            cleaned = raw_text.strip()

            if "```json" in cleaned:
                cleaned = cleaned.split("```json")[1]

            if "```" in cleaned:
                cleaned = cleaned.split("```")[0]

            start = cleaned.find("[")
            end = cleaned.rfind("]") + 1

            cleaned = cleaned[start:end]

            return json.loads(cleaned)

        except Exception as e:

            print("PARSE ERROR")
            print(e)

            return []


# =========================================================
# ROUTES
# =========================================================

@app.get("/")
async def home():

    return {
        "status": "running",
        "model": OLLAMA_MODEL
    }


@app.post("/generate")
async def generate_exam(config: ExamConfig):

    generated_sections = []

    all_questions = []

    for section in config.sections:

        prompt = build_prompt(section, all_questions)

        raw_output = await call_ai(prompt)

        questions = parse_questions(raw_output)

        if len(questions) < section.num_questions:

            fallback = fallback_questions(section)

            questions.extend(
                fallback[len(questions):section.num_questions]
            )

        all_questions.extend(
            [q.get("question", "") for q in questions]
        )

        generated_sections.append({
            "id": section.id,
            "name": section.name,
            "question_type": section.question_type,
            "num_questions": section.num_questions,
            "marks_per_question": section.marks_per_question,
            "difficulty": section.difficulty,
            "topics": section.topics,
            "questions": questions[:section.num_questions]
        })

    paper = {
        "id": str(uuid.uuid4()),
        "subject": config.subject,
        "exam_title": config.exam_title,
        "institution": config.institution,
        "time_limit": config.time_limit,
        "total_marks": config.total_marks,
        "created_at": datetime.datetime.now().isoformat(),
        "sections": generated_sections
    }

    file_path = PAPERS_DIR / f"{paper['id']}.json"

    with open(file_path, "w") as f:
        json.dump(paper, f, indent=2)

    return paper


@app.post("/regenerate-question")
async def regenerate_question(request: RegenerateRequest):

    section = request.section_config

    single_section = section.model_copy(
        update={"num_questions": 1}
    )

    prompt = build_prompt(
        single_section,
        request.existing_questions
    )

    raw_output = await call_ai(prompt)

    questions = parse_questions(raw_output)

    if not questions:
        questions = fallback_questions(single_section)

    return {
        "question": questions[0]
    }


@app.get("/history")
async def history():

    papers = []

    for file in PAPERS_DIR.glob("*.json"):

        try:

            with open(file) as f:

                data = json.load(f)

                papers.append({
                    "id": data["id"],
                    "subject": data["subject"],
                    "exam_title": data["exam_title"],
                    "created_at": data["created_at"]
                })

        except:
            pass

    return papers