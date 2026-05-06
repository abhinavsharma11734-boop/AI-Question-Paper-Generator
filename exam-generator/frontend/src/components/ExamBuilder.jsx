import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Plus, Zap, BookMarked, Save, Eye,
  Wifi, WifiOff, RefreshCw, Terminal,
} from 'lucide-react';
import SectionCard from './SectionCard';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// ── Helpers ────────────────────────────────────────────────────────────────

const newSection = (index = 0) => ({
  id: uuidv4(),
  name: `Section ${String.fromCharCode(65 + index)}`,
  question_type: 'MCQ',
  num_questions: 5,
  marks_per_question: 1,
  difficulty: 'Easy',
  topics: '',
  bloom_level: '',
});

// DBMS demo preset — one-click example
const DEMO_PRESET = {
  subject: 'Database Management Systems',
  exam_title: 'DBMS Mid-Semester Examination',
  institution: 'Department of Computer Science',
  time_limit: 60,
  sections: [
    {
      id: uuidv4(),
      name: 'Section A',
      question_type: 'MCQ',
      num_questions: 5,
      marks_per_question: 1,
      difficulty: 'Easy',
      topics: 'SQL basics, database concepts, DBMS vs file system, keys in RDBMS',
      bloom_level: 'Remember',
    },
    {
      id: uuidv4(),
      name: 'Section B',
      question_type: 'Short Answer',
      num_questions: 3,
      marks_per_question: 5,
      difficulty: 'Medium',
      topics: 'SQL joins, normalization, indexing, transactions, ACID properties',
      bloom_level: 'Apply',
    },
    {
      id: uuidv4(),
      name: 'Section C',
      question_type: 'Long Answer',
      num_questions: 2,
      marks_per_question: 10,
      difficulty: 'Hard',
      topics: 'Database design, ER to relational mapping, query optimization, concurrency control',
      bloom_level: 'Analyze',
    },
  ],
};

// ── Ollama status badge ─────────────────────────────────────────────────────
// Polls /ollama-status every 30 s and displays a clear indicator so the
// teacher knows whether real AI generation or fallback questions will be used.

function OllamaStatus() {
  const [online,   setOnline]   = useState(null);   // null=checking
  const [model,    setModel]    = useState('');
  const [models,   setModels]   = useState([]);
  const [checking, setChecking] = useState(false);

  const check = async () => {
    setChecking(true);
    try {
      const res  = await fetch(`${API_BASE}/ollama-status`);
      const data = await res.json();
      setOnline(data.online);
      setModel(data.active_model || '');
      setModels(data.models      || []);
    } catch {
      setOnline(false);
    } finally {
      setChecking(false);
    }
  };

  // Check on mount; re-check every 30 s automatically
  useEffect(() => {
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, []); // eslint-disable-line

  const green  = '#065f40';
  const red    = '#8b1a2a';
  const bg     = online === null ? 'var(--surface-3)'
               : online          ? 'var(--emerald-pale)'
               :                   'var(--rose-pale)';
  const color  = online === null ? 'var(--text-3)'
               : online          ? green
               :                   red;

  return (
    <div className="card" style={{ padding: '14px 18px', background: bg, borderColor: 'transparent' }}>

      {/* ── Status row ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {online
          ? <Wifi    size={16} color={green} />
          : <WifiOff size={16} color={online === null ? 'var(--text-3)' : red} />
        }
        <span style={{ fontWeight: 600, fontSize: 14, color, flex: 1 }}>
          {online === null && 'Checking Ollama…'}
          {online === true  && `Ollama ready — model: ${model}`}
          {online === false && 'Ollama offline — fallback questions will be used'}
        </span>

        {/* Re-check button */}
        <button
          onClick={check}
          disabled={checking}
          style={{
            background: 'transparent', border: 'none', cursor: 'pointer',
            color, padding: 2, lineHeight: 0,
          }}
          title="Re-check connection"
        >
          <RefreshCw
            size={13}
            style={{ animation: checking ? 'spin 0.7s linear infinite' : 'none' }}
          />
        </button>
      </div>

      {/* ── Offline: show quick-start commands ── */}
      {online === false && (
        <div style={{ marginTop: 10 }}>
          <p style={{ fontSize: 12, color: red, marginBottom: 8, fontWeight: 500 }}>
            Start Ollama to get real AI-generated questions:
          </p>
          <div style={{
            background: 'var(--navy)', borderRadius: 'var(--r-sm)',
            padding: '10px 14px',
            display: 'flex', alignItems: 'flex-start', gap: 10,
          }}>
            <Terminal size={13} color="var(--gold)" style={{ marginTop: 3, flexShrink: 0 }} />
            <code style={{
              fontSize: 12, color: 'var(--gold-lt)',
              fontFamily: 'monospace', lineHeight: 1.9,
            }}>
              # 1. Install → https://ollama.com/download<br />
              # 2. Pull a model<br />
              ollama pull llama3<br />
              # 3. Start the server<br />
              ollama serve
            </code>
          </div>
        </div>
      )}

      {/* ── Online: list available models ── */}
      {online === true && models.length > 0 && (
        <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {models.map(m => (
            <span
              key={m}
              style={{
                padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 500,
                background: m === model ? 'var(--emerald)' : 'rgba(6,95,64,0.15)',
                color:      m === model ? 'white'          : green,
              }}
            >
              {m === model ? `✓ ${m}` : m}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main ExamBuilder component ─────────────────────────────────────────────

export default function ExamBuilder({
  config, setConfig, onGenerate, onPreview,
  onSaveTemplate, onLoadTemplate, templates,
  loading,
  // apiKey / setApiKey are intentionally NOT accepted here anymore
}) {
  const [showTemplates, setShowTemplates] = useState(false);

  const totalMarks     = config.sections.reduce(
    (sum, s) => sum + s.num_questions * s.marks_per_question, 0
  );
  const totalQuestions = config.sections.reduce((s, sec) => s + sec.num_questions, 0);
  const estimatedTime  = totalMarks; // ~1 min per mark

  const updateSection = (id, updated) =>
    setConfig(c => ({ ...c, sections: c.sections.map(s => s.id === id ? updated : s) }));

  const addSection = () =>
    setConfig(c => ({ ...c, sections: [...c.sections, newSection(c.sections.length)] }));

  const removeSection = (id) =>
    setConfig(c => ({ ...c, sections: c.sections.filter(s => s.id !== id) }));

  const loadDemo = () => setConfig(c => ({ ...c, ...DEMO_PRESET }));

  const handleGenerate = () => {
    // Validate: every section must have at least one topic
    const empty = config.sections.find(s => !s.topics.trim());
    if (empty) {
      alert(`Please enter topics for "${empty.name}" before generating.`);
      return;
    }
    // No API key — pass config directly to the parent
    onGenerate({ ...config, total_marks: totalMarks });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Ollama status indicator (replaces old API-key banner) ── */}
      <OllamaStatus />

      {/* ── Exam metadata ─────────────────────────────────────────── */}
      <div className="card" style={{ padding: '20px' }}>
        <h3 style={{ fontSize: 16, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookMarked size={16} color="var(--indigo)" /> Exam Details
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div style={{ gridColumn: '1/-1' }}>
            <label>
              Institution / University Name{' '}
              <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>(optional)</span>
            </label>
            <input
              type="text"
              value={config.institution || ''}
              onChange={e => setConfig(c => ({ ...c, institution: e.target.value }))}
              placeholder="e.g., IIT Delhi – Department of CSE"
            />
          </div>

          <div style={{ gridColumn: '1/-1' }}>
            <label>Exam Title</label>
            <input
              type="text"
              value={config.exam_title}
              onChange={e => setConfig(c => ({ ...c, exam_title: e.target.value }))}
              placeholder="e.g., End-Semester Examination 2024"
            />
          </div>

          <div>
            <label>Subject</label>
            <input
              type="text"
              value={config.subject}
              onChange={e => setConfig(c => ({ ...c, subject: e.target.value }))}
              placeholder="e.g., Database Management Systems"
            />
          </div>

          <div>
            <label>Time Limit (minutes)</label>
            <input
              type="number"
              min="10" max="300"
              value={config.time_limit || estimatedTime}
              onChange={e => setConfig(c => ({ ...c, time_limit: parseInt(e.target.value) || 60 }))}
              placeholder={`Auto: ${estimatedTime} min`}
            />
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <label className="toggle-wrap">
            <button
              className={`toggle ${config.include_answer_key ? 'on' : ''}`}
              onClick={() => setConfig(c => ({ ...c, include_answer_key: !c.include_answer_key }))}
            />
            <span style={{ fontSize: 14 }}>Include Answer Key</span>
          </label>
        </div>
      </div>

      {/* ── Live stats ────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
        {[
          { label: 'Sections',    value: config.sections.length },
          { label: 'Questions',   value: totalQuestions },
          { label: 'Total Marks', value: totalMarks },
          { label: 'Est. Time',   value: `${estimatedTime}m` },
        ].map(stat => (
          <div
            key={stat.label}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--r-md)',
              padding: '12px 14px',
              textAlign: 'center',
            }}
          >
            <div style={{
              fontSize: 22, fontFamily: 'var(--font-display)',
              fontWeight: 700, color: 'var(--indigo)',
            }}>
              {stat.value}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* ── Section cards ─────────────────────────────────────────── */}
      <div>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: 12,
        }}>
          <h3 style={{ fontSize: 16 }}>Sections</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={loadDemo}>
              Load DBMS Demo
            </button>
            <button className="btn btn-indigo btn-sm" onClick={addSection}>
              <Plus size={14} /> Add Section
            </button>
          </div>
        </div>

        {config.sections.map((section, idx) => (
          <SectionCard
            key={section.id}
            section={section}
            index={idx}
            onChange={updated => updateSection(section.id, updated)}
            onRemove={() => removeSection(section.id)}
            totalSections={config.sections.length}
          />
        ))}
      </div>

      {/* ── Templates ─────────────────────────────────────────────── */}
      <div className="card" style={{ padding: '16px 20px' }}>
        <div
          style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', cursor: 'pointer',
          }}
          onClick={() => setShowTemplates(t => !t)}
        >
          <span style={{ fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Save size={14} color="var(--text-2)" /> Saved Templates
          </span>
          <span style={{ fontSize: 13, color: 'var(--indigo)' }}>
            {showTemplates ? 'Hide' : `Show (${templates.length})`}
          </span>
        </div>

        {showTemplates && (
          <div className="animate-slide-down" style={{ marginTop: 14 }}>
            <button
              className="btn btn-ghost btn-sm"
              style={{ marginBottom: 12 }}
              onClick={() => {
                const name = prompt('Template name:');
                if (name) onSaveTemplate(name);
              }}
            >
              <Save size={13} /> Save Current as Template
            </button>

            {templates.length === 0 && (
              <p style={{ fontSize: 13, color: 'var(--text-3)' }}>No templates saved yet.</p>
            )}

            {templates.map(t => (
              <div
                key={t.id}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '8px 12px',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--r-sm)',
                  marginBottom: 6,
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
                    {new Date(t.created_at).toLocaleDateString()}
                  </div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => onLoadTemplate(t.id)}>
                  Load
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Generate / Preview buttons ─────────────────────────────── */}
      <div style={{ display: 'flex', gap: 12, paddingBottom: 24 }}>
        <button
          className="btn btn-ghost"
          onClick={onPreview}
          style={{ flex: 1 }}
        >
          <Eye size={15} /> Preview Structure
        </button>

        <button
          className="btn btn-primary btn-lg"
          onClick={handleGenerate}
          disabled={loading}
          style={{ flex: 2 }}
        >
          {loading
            ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Generating…</>
            : <><Zap size={16} /> Generate Exam Paper</>
          }
        </button>
      </div>
    </div>
  );
}
