import React, { useState } from 'react';
import {
  Download, FileText, RefreshCw, Eye, EyeOff,
  ChevronDown, ChevronUp, CheckCircle, BookOpen,
  Clock, Award, Hash, RotateCcw
} from 'lucide-react';
import { downloadPDF, downloadDOCX, regenerateQuestion } from '../utils/api';

// Question type badge colours
const Q_TYPE_COLOR = {
  'MCQ':          { bg: 'var(--indigo-pale)', color: 'var(--indigo)' },
  'Short Answer': { bg: 'var(--gold-pale)',   color: '#7a5010' },
  'Long Answer':  { bg: 'var(--surface-3)',   color: 'var(--text-2)' },
};

const DIFF_COLOR = {
  Easy:   { bg: 'var(--emerald-pale)', color: '#065f40' },
  Medium: { bg: 'var(--amber-pale)',   color: '#7c4a0a' },
  Hard:   { bg: 'var(--rose-pale)',    color: '#8b1a2a' },
};

function MCQQuestion({ q, showAnswer }) {
  return (
    <div style={{ marginBottom: 6 }}>
      {q.options?.map((opt, i) => (
        <div
          key={i}
          style={{
            padding: '6px 12px',
            marginTop: 4,
            borderRadius: 'var(--r-sm)',
            fontSize: 13.5,
            background: showAnswer && opt === q.correct_answer ? 'var(--emerald-pale)' : 'var(--surface-2)',
            border: '1px solid',
            borderColor: showAnswer && opt === q.correct_answer ? 'var(--emerald)' : 'var(--border-soft)',
            color: showAnswer && opt === q.correct_answer ? '#065f40' : 'var(--text-2)',
            display: 'flex', alignItems: 'center', gap: 8,
          }}
        >
          {showAnswer && opt === q.correct_answer && <CheckCircle size={13} color="var(--emerald)" />}
          {opt}
        </div>
      ))}
      {showAnswer && q.explanation && (
        <div style={{
          marginTop: 8, padding: '8px 12px',
          background: 'var(--indigo-pale)', borderRadius: 'var(--r-sm)',
          fontSize: 13, color: 'var(--indigo)',
        }}>
          💡 <strong>Explanation:</strong> {q.explanation}
        </div>
      )}
    </div>
  );
}

function LongShortAnswer({ q, showAnswer }) {
  return (
    <div>
      {q.sub_parts?.length > 0 && (
        <div style={{ marginTop: 6 }}>
          {q.sub_parts.map((sp, i) => (
            <div key={i} style={{ fontSize: 13.5, color: 'var(--text-2)', marginTop: 4, paddingLeft: 12 }}>{sp}</div>
          ))}
        </div>
      )}
      {showAnswer && (
        <div style={{ marginTop: 10 }}>
          {q.expected_answer && (
            <div style={{
              padding: '10px 14px',
              background: 'var(--emerald-pale)',
              borderRadius: 'var(--r-sm)',
              fontSize: 13, color: '#065f40',
              borderLeft: '3px solid var(--emerald)',
            }}>
              <strong>Model Answer:</strong> {q.expected_answer}
            </div>
          )}
          {q.key_points?.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 500, marginBottom: 4 }}>KEY POINTS</div>
              {q.key_points.map((kp, i) => (
                <div key={i} style={{
                  fontSize: 13, padding: '4px 10px', marginTop: 3,
                  display: 'flex', gap: 8, alignItems: 'flex-start',
                }}>
                  <span style={{ color: 'var(--indigo)', fontWeight: 600 }}>•</span>
                  <span style={{ color: 'var(--text-2)' }}>{kp}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function QuestionItem({ q, qIndex, sectionIndex, section, showAnswer, apiKey, onRegenerate, paper }) {
  const [regenerating, setRegenerating] = useState(false);

  const handleRegen = async () => {
    setRegenerating(true);
    try {
      const existingQs = paper.sections
        .flatMap(s => s.questions.map(q2 => q2.question));
      const result = await regenerateQuestion({
        section_id: section.id,
        question_index: qIndex,
        section_config: {
          id: section.id,
          name: section.name,
          question_type: section.question_type,
          num_questions: 1,
          marks_per_question: section.marks_per_question,
          difficulty: section.difficulty,
          topics: section.topics,
          bloom_level: section.bloom_level,
        },
        existing_questions: existingQs,
        // api_key omitted — Ollama backend ignores it anyway
      });
      onRegenerate(sectionIndex, qIndex, result.question);
    } catch (err) {
      alert('Regeneration failed: ' + err.message);
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div
      className="animate-fade-in"
      style={{
        padding: '14px 16px',
        border: '1px solid var(--border-soft)',
        borderRadius: 'var(--r-md)',
        marginBottom: 10,
        background: 'var(--surface)',
        transition: 'box-shadow 150ms',
      }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{
              width: 24, height: 24, borderRadius: '50%',
              background: 'var(--navy)', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, flexShrink: 0,
              fontFamily: 'var(--font-display)',
            }}>
              {qIndex + 1}
            </span>
            <span style={{
              fontSize: 12, color: 'var(--text-3)',
              background: 'var(--surface-2)', padding: '2px 8px',
              borderRadius: 99,
            }}>
              [{section.marks_per_question} mark{section.marks_per_question > 1 ? 's' : ''}]
            </span>
          </div>
          <p style={{ fontSize: 14.5, color: 'var(--text-1)', lineHeight: 1.6, fontWeight: 500 }}>
            {q.question}
          </p>

          {section.question_type === 'MCQ'
            ? <MCQQuestion q={q} showAnswer={showAnswer} />
            : <LongShortAnswer q={q} showAnswer={showAnswer} />
          }
        </div>

        <button
          className="btn btn-ghost btn-sm"
          onClick={handleRegen}
          disabled={regenerating}
          title="Regenerate this question"
          style={{ flexShrink: 0 }}
        >
          {regenerating
            ? <span className="spinner" style={{ width: 13, height: 13 }} />
            : <RefreshCw size={13} />
          }
        </button>
      </div>
    </div>
  );
}

function SectionDisplay({ section, sectionIndex, showAnswer, apiKey, onRegenerate, paper }) {
  const [collapsed, setCollapsed] = useState(false);
  const total = section.num_questions * section.marks_per_question;
  const tc = Q_TYPE_COLOR[section.question_type] || Q_TYPE_COLOR['Long Answer'];
  const dc = DIFF_COLOR[section.difficulty] || DIFF_COLOR['Easy'];

  return (
    <div
      className="card"
      style={{ marginBottom: 20, overflow: 'hidden' }}
    >
      {/* Section header */}
      <div
        style={{
          padding: '16px 20px',
          background: 'var(--navy)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
        }}
        onClick={() => setCollapsed(c => !c)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700, fontSize: 18, color: 'white',
          }}>
            {section.name}
          </span>
          <span style={{
            ...tc, padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 500,
          }}>
            {section.question_type}
          </span>
          <span style={{
            ...dc, padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 500,
          }}>
            {section.difficulty}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>
            {section.num_questions} questions · {section.marks_per_question}m each · <strong style={{ color: 'var(--gold-lt)' }}>{total} marks</strong>
          </span>
          {collapsed
            ? <ChevronDown size={18} color="rgba(255,255,255,0.6)" />
            : <ChevronUp size={18} color="rgba(255,255,255,0.6)" />
          }
        </div>
      </div>

      {/* Instructions strip */}
      {!collapsed && (
        <div style={{
          padding: '8px 20px',
          background: 'var(--surface-2)',
          borderBottom: '1px solid var(--border)',
          fontSize: 12, color: 'var(--text-3)',
        }}>
          Topics: <span style={{ color: 'var(--text-2)' }}>{section.topics}</span>
        </div>
      )}

      {/* Questions */}
      {!collapsed && (
        <div style={{ padding: '16px 20px' }}>
          {section.questions.map((q, qi) => (
            <QuestionItem
              key={qi}
              q={q}
              qIndex={qi}
              sectionIndex={sectionIndex}
              section={section}
              showAnswer={showAnswer}
              apiKey={apiKey}
              onRegenerate={onRegenerate}
              paper={paper}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExamPaper({ paper, apiKey, onRegenerate, onReset }) {
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>

      {/* ── Header Card ─────────────────────────── */}
      <div
        className="card-elevated animate-fade-in"
        style={{
          padding: '28px 32px',
          marginBottom: 24,
          background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-soft) 100%)',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background geometry */}
        <div style={{
          position: 'absolute', top: -30, right: -30,
          width: 160, height: 160,
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.06)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', top: 10, right: 10,
          width: 80, height: 80,
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.08)',
          pointerEvents: 'none',
        }} />

        {paper.institution && (
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {paper.institution}
          </p>
        )}
        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 800,
          fontSize: 26, color: 'white', marginBottom: 4,
        }}>
          {paper.exam_title}
        </h1>
        <p style={{ fontSize: 16, color: 'var(--gold-lt)', fontWeight: 500, marginBottom: 20 }}>
          Subject: {paper.subject}
        </p>

        {/* Meta row */}
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {[
            { icon: <Clock size={14} />, label: 'Time', value: `${paper.time_limit} min` },
            { icon: <Award size={14} />, label: 'Max Marks', value: paper.total_marks },
            { icon: <Hash size={14} />, label: 'Sections', value: paper.sections.length },
            { icon: <BookOpen size={14} />, label: 'Questions', value: paper.sections.reduce((s, sec) => s + sec.num_questions, 0) },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ color: 'rgba(255,255,255,0.5)' }}>{item.icon}</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{item.label}:</span>
              <span style={{ fontSize: 14, color: 'white', fontWeight: 600 }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Toolbar ──────────────────────────────── */}
      <div style={{
        display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap',
        padding: '14px 18px',
        background: 'var(--surface)',
        borderRadius: 'var(--r-md)',
        border: '1px solid var(--border)',
        alignItems: 'center',
      }}>
        <span style={{ fontSize: 13, color: 'var(--text-3)', flex: 1, fontFamily: 'var(--font-display)', fontWeight: 500 }}>
          Generated at {new Date(paper.created_at).toLocaleString()}
        </span>

        <button
          className={`btn btn-sm ${showAnswer ? 'btn-indigo' : 'btn-ghost'}`}
          onClick={() => setShowAnswer(v => !v)}
        >
          {showAnswer ? <EyeOff size={13} /> : <Eye size={13} />}
          {showAnswer ? 'Hide Answers' : 'Show Answers'}
        </button>

        <button
          className="btn btn-sm btn-ghost"
          onClick={() => downloadDOCX(paper.id, showAnswer)}
        >
          <FileText size={13} /> Download DOCX
        </button>

        <button
          className="btn btn-sm btn-gold"
          onClick={() => downloadPDF(paper.id, showAnswer)}
        >
          <Download size={13} /> Download PDF
        </button>

        <button
          className="btn btn-sm btn-ghost"
          onClick={onReset}
          title="Start fresh"
        >
          <RotateCcw size={13} /> New Paper
        </button>
      </div>

      {/* Instructions box */}
      <div style={{
        padding: '12px 16px',
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--r-md)',
        marginBottom: 20,
        fontSize: 13,
        color: 'var(--text-2)',
      }}>
        <strong>General Instructions:</strong> All questions are compulsory unless stated otherwise. •
        Read each question carefully before answering. •
        Marks are indicated against each question.
      </div>

      {/* ── Sections ──────────────────────────────── */}
      {paper.sections.map((section, si) => (
        <SectionDisplay
          key={section.id || si}
          section={section}
          sectionIndex={si}
          showAnswer={showAnswer}
          apiKey={apiKey}
          onRegenerate={onRegenerate}
          paper={paper}
        />
      ))}

      {/* Answer key summary */}
      {showAnswer && (
        <div
          className="card animate-fade-in"
          style={{ padding: '20px 24px', borderTop: '4px solid var(--emerald)', marginTop: 8 }}
        >
          <h3 style={{ fontSize: 16, marginBottom: 14, color: 'var(--emerald)' }}>
            ✓ Answer Key Summary
          </h3>
          {paper.sections.map((section, si) => (
            <div key={si} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>
                {section.name}
              </div>
              {section.question_type === 'MCQ' && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {section.questions.map((q, qi) => (
                    <span key={qi} style={{
                      padding: '4px 10px', borderRadius: 'var(--r-sm)', fontSize: 13,
                      background: 'var(--emerald-pale)', color: '#065f40',
                    }}>
                      Q{qi + 1}: {q.correct_answer?.split(')')[0]}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
