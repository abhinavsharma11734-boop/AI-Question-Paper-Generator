import React, { useState } from 'react';
import {
  ChevronDown, ChevronUp, Trash2, GripVertical,
  BookOpen, List, FileText
} from 'lucide-react';

const QUESTION_TYPES = ['MCQ', 'Short Answer', 'Long Answer'];
const DIFFICULTIES   = ['Easy', 'Medium', 'Hard'];
const BLOOM_LEVELS   = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];

// Icons per question type
const TYPE_ICONS = {
  'MCQ':          <List size={14} />,
  'Short Answer': <BookOpen size={14} />,
  'Long Answer':  <FileText size={14} />,
};

// Badge classes
const DIFF_BADGE = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' };
const TYPE_BADGE = { 'MCQ': 'badge-mcq', 'Short Answer': 'badge-short', 'Long Answer': 'badge-long' };

export default function SectionCard({ section, index, onChange, onRemove, totalSections }) {
  const [expanded, setExpanded] = useState(true);

  const update = (field, value) => onChange({ ...section, [field]: value });

  const totalMarks = section.num_questions * section.marks_per_question;

  return (
    <div
      className="card animate-fade-in"
      style={{
        borderLeft: '4px solid var(--indigo)',
        transition: 'box-shadow 200ms',
        marginBottom: 16,
      }}
    >
      {/* ── Header ─────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '14px 18px',
          cursor: 'pointer',
          userSelect: 'none',
        }}
        onClick={() => setExpanded(e => !e)}
      >
        <GripVertical size={16} color="var(--text-3)" style={{ flexShrink: 0 }} />

        {/* Section badge */}
        <div
          style={{
            width: 32, height: 32,
            borderRadius: '50%',
            background: 'var(--indigo)',
            color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 14,
            flexShrink: 0,
          }}
        >
          {String.fromCharCode(64 + index + 1)}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>
            {section.name || `Section ${String.fromCharCode(64 + index + 1)}`}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
            <span className={`badge ${TYPE_BADGE[section.question_type] || 'badge-long'}`}>
              {TYPE_ICONS[section.question_type]} {section.question_type}
            </span>
            <span className={`badge ${DIFF_BADGE[section.difficulty] || 'badge-easy'}`}>
              {section.difficulty}
            </span>
            <span className="badge" style={{ background:'var(--surface-3)', color:'var(--text-2)' }}>
              {section.num_questions} Qs × {section.marks_per_question}m = {totalMarks} marks
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {totalSections > 1 && (
            <button
              className="btn btn-sm btn-danger"
              onClick={(e) => { e.stopPropagation(); onRemove(); }}
              title="Remove section"
            >
              <Trash2 size={13} />
            </button>
          )}
          {expanded ? <ChevronUp size={18} color="var(--text-3)" /> : <ChevronDown size={18} color="var(--text-3)" />}
        </div>
      </div>

      {/* ── Body ───────────────────────────────── */}
      {expanded && (
        <div
          className="animate-slide-down"
          style={{ padding: '0 18px 18px', borderTop: '1px solid var(--border-soft)' }}
        >
          <div style={{ paddingTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

            {/* Section Name */}
            <div>
              <label>Section Name</label>
              <input
                type="text"
                value={section.name}
                onChange={e => update('name', e.target.value)}
                placeholder="e.g., Section A"
              />
            </div>

            {/* Question Type */}
            <div>
              <label>Question Type</label>
              <select value={section.question_type} onChange={e => update('question_type', e.target.value)}>
                {QUESTION_TYPES.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Number of Questions */}
            <div>
              <label>Number of Questions</label>
              <input
                type="number"
                min="1" max="20"
                value={section.num_questions}
                onChange={e => update('num_questions', Math.max(1, parseInt(e.target.value) || 1))}
              />
            </div>

            {/* Marks Per Question */}
            <div>
              <label>Marks Per Question</label>
              <input
                type="number"
                min="1" max="50"
                value={section.marks_per_question}
                onChange={e => update('marks_per_question', Math.max(1, parseInt(e.target.value) || 1))}
              />
            </div>

            {/* Difficulty */}
            <div>
              <label>Difficulty Level</label>
              <select value={section.difficulty} onChange={e => update('difficulty', e.target.value)}>
                {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            {/* Bloom's Taxonomy (optional) */}
            <div>
              <label>Bloom's Taxonomy Level <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>(optional)</span></label>
              <select value={section.bloom_level || ''} onChange={e => update('bloom_level', e.target.value)}>
                <option value="">None</option>
                {BLOOM_LEVELS.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>

            {/* Topics — full width */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label>Topics <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>(comma-separated or one per line)</span></label>
              <textarea
                rows={3}
                value={section.topics}
                onChange={e => update('topics', e.target.value)}
                placeholder="e.g., SQL joins, normalization, indexing, ER diagrams"
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>

          {/* Section summary bar */}
          <div
            style={{
              marginTop: 14,
              padding: '10px 14px',
              background: 'var(--indigo-pale)',
              borderRadius: 'var(--r-sm)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 13,
            }}
          >
            <span style={{ color: 'var(--indigo)', fontWeight: 500 }}>
              Section total: <strong>{totalMarks} marks</strong>
            </span>
            <span style={{ color: 'var(--text-3)' }}>
              ~{totalMarks} min estimated time
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
