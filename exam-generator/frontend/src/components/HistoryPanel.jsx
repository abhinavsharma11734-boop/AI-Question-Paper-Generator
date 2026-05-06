import React, { useEffect, useState } from 'react';
import { History, Trash2, ExternalLink, BookOpen, Award, LayoutList } from 'lucide-react';
import { getHistory, deletePaper, getPaper } from '../utils/api';

export default function HistoryPanel({ onLoad }) {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await getHistory();
      setPapers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this paper from history?')) return;
    await deletePaper(id);
    setPapers(p => p.filter(x => x.id !== id));
  };

  const handleLoad = async (id) => {
    try {
      const paper = await getPaper(id);
      onLoad(paper);
    } catch (e) {
      alert('Failed to load paper: ' + e.message);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <span className="spinner" /> Loading history...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
        <History size={20} color="var(--indigo)" />
        <h2 style={{ fontSize: 20 }}>Paper History</h2>
        <span style={{
          marginLeft: 'auto', padding: '3px 10px',
          borderRadius: 99, background: 'var(--indigo-pale)',
          color: 'var(--indigo)', fontSize: 13, fontWeight: 500
        }}>
          {papers.length} papers
        </span>
      </div>

      {papers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <BookOpen size={40} color="var(--border)" style={{ marginBottom: 16 }} />
          <p style={{ color: 'var(--text-3)', fontSize: 15 }}>No papers generated yet.</p>
          <p style={{ color: 'var(--text-3)', fontSize: 13 }}>Start by building a new exam paper.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {papers.map(p => (
            <div
              key={p.id}
              className="card"
              style={{
                padding: '16px 20px',
                cursor: 'pointer',
                transition: 'box-shadow 150ms, border-color 150ms',
                display: 'flex', alignItems: 'center', gap: 16,
              }}
              onClick={() => handleLoad(p.id)}
              onMouseEnter={e => {
                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                e.currentTarget.style.borderColor = 'var(--indigo)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                e.currentTarget.style.borderColor = 'var(--border)';
              }}
            >
              {/* Icon */}
              <div style={{
                width: 44, height: 44, borderRadius: 'var(--r-md)',
                background: 'var(--indigo-pale)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <BookOpen size={20} color="var(--indigo)" />
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontFamily: 'var(--font-display)', fontWeight: 600,
                  fontSize: 15, marginBottom: 3,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {p.exam_title || p.subject}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-3)' }}>
                  {p.subject} · {new Date(p.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', gap: 16, flexShrink: 0 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-3)', fontSize: 12 }}>
                    <LayoutList size={12} /> Sections
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--indigo)' }}>{p.section_count}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-3)', fontSize: 12 }}>
                    <Award size={12} /> Marks
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--indigo)' }}>{p.total_marks}</div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className="btn btn-sm btn-ghost"
                  onClick={() => handleLoad(p.id)}
                  title="Open paper"
                >
                  <ExternalLink size={13} />
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={e => handleDelete(p.id, e)}
                  title="Delete"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
