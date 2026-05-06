import React from 'react';
import { X, FileText, Clock, Award } from 'lucide-react';

export default function PreviewModal({ config, onClose }) {
  const totalMarks = config.sections.reduce(
    (sum, s) => sum + s.num_questions * s.marks_per_question, 0
  );
  const totalQuestions = config.sections.reduce((s, sec) => s + sec.num_questions, 0);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(15,22,41,0.55)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="card-elevated animate-fade-in"
        style={{
          width: '100%', maxWidth: 660,
          maxHeight: '85vh', overflowY: 'auto',
          padding: '28px 32px',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={18} color="var(--indigo)" />
            <h2 style={{ fontSize: 18 }}>Paper Preview</h2>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={15} /> Close
          </button>
        </div>

        {/* Exam title block */}
        <div style={{
          padding: '20px 24px',
          background: 'var(--navy)',
          borderRadius: 'var(--r-md)',
          marginBottom: 20,
          color: 'white',
        }}>
          {config.institution && (
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}>
              {config.institution}
            </p>
          )}
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, color: 'white', marginBottom: 4 }}>
            {config.exam_title || 'Untitled Exam'}
          </h3>
          <p style={{ color: 'var(--gold-lt)', fontSize: 14 }}>Subject: {config.subject || '—'}</p>
          <div style={{ display: 'flex', gap: 20, marginTop: 14 }}>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
              <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {config.time_limit || totalMarks} minutes
            </span>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
              <Award size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {totalMarks} marks total
            </span>
          </div>
        </div>

        {/* Summary table */}
        <div style={{ marginBottom: 20 }}>
          <h4 style={{ fontSize: 14, marginBottom: 12, color: 'var(--text-2)' }}>SECTION OVERVIEW</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)' }}>
                {['Section', 'Type', 'Qs', 'Marks/Q', 'Total', 'Difficulty', 'Topics'].map(h => (
                  <th key={h} style={{
                    padding: '8px 12px', textAlign: 'left',
                    color: 'var(--text-3)', fontWeight: 500,
                    borderBottom: '1px solid var(--border)',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {config.sections.map((s, i) => (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--border-soft)' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 600 }}>{s.name}</td>
                  <td style={{ padding: '10px 12px', color: 'var(--indigo)' }}>{s.question_type}</td>
                  <td style={{ padding: '10px 12px' }}>{s.num_questions}</td>
                  <td style={{ padding: '10px 12px' }}>{s.marks_per_question}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--navy)' }}>
                    {s.num_questions * s.marks_per_question}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span className={`badge badge-${s.difficulty.toLowerCase()}`}>{s.difficulty}</span>
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--text-3)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {s.topics || '—'}
                  </td>
                </tr>
              ))}
              <tr style={{ background: 'var(--surface-2)' }}>
                <td colSpan={2} style={{ padding: '10px 12px', fontWeight: 700 }}>TOTAL</td>
                <td style={{ padding: '10px 12px', fontWeight: 700 }}>{totalQuestions}</td>
                <td />
                <td style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--indigo)', fontSize: 15 }}>
                  {totalMarks}
                </td>
                <td colSpan={2} />
              </tr>
            </tbody>
          </table>
        </div>

        <button className="btn btn-primary" onClick={onClose} style={{ width: '100%' }}>
          Close Preview
        </button>
      </div>
    </div>
  );
}
