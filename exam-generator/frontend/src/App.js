import React, { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  GraduationCap, PlusCircle, History,
  ChevronRight, Menu, X, Cpu,
} from 'lucide-react';

import './styles/global.css';
import ExamBuilder   from './components/ExamBuilder';
import ExamPaper     from './components/ExamPaper';
import HistoryPanel  from './components/HistoryPanel';
import PreviewModal  from './components/PreviewModal';
import ToastContainer from './components/ToastContainer';
import { useToast }  from './hooks/useToast';
import {
  generateExam, saveTemplate, loadTemplate, getTemplates,
} from './utils/api';

// ── Default blank exam config ─────────────────────────────────────────────

const defaultConfig = () => ({
  subject:           '',
  exam_title:        '',
  institution:       '',
  time_limit:        60,
  include_answer_key: false,
  sections: [
    {
      id:                 uuidv4(),
      name:               'Section A',
      question_type:      'MCQ',
      num_questions:      5,
      marks_per_question: 1,
      difficulty:         'Easy',
      topics:             '',
      bloom_level:        '',
    },
  ],
});

// ── Navigation tabs ────────────────────────────────────────────────────────

const TABS = [
  { id: 'builder', label: 'Builder', icon: <PlusCircle size={16} /> },
  { id: 'history', label: 'History', icon: <History    size={16} /> },
];

// ── Root component ─────────────────────────────────────────────────────────

export default function App() {
  const [tab,         setTab]         = useState('builder');
  const [config,      setConfig]      = useState(defaultConfig());
  const [paper,       setPaper]       = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [templates,   setTemplates]   = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const { toasts, toast } = useToast();

  // Load saved templates once on mount
  React.useEffect(() => {
    getTemplates().then(setTemplates).catch(() => {});
  }, []);

  // ── Generate full paper ─────────────────────────────────────────────────
  const handleGenerate = useCallback(async (cfg) => {
    setLoading(true);
    try {
      const result = await generateExam(cfg); // no api_key field needed
      setPaper(result);
      toast.success('Exam paper generated successfully!');
    } catch (err) {
      toast.error('Generation failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // ── Regenerate one question ─────────────────────────────────────────────
  const handleRegenerate = useCallback((sectionIndex, questionIndex, newQuestion) => {
    setPaper(p => {
      const sections = p.sections.map((sec, si) =>
        si !== sectionIndex ? sec : {
          ...sec,
          questions: sec.questions.map((q, qi) =>
            qi === questionIndex ? newQuestion : q
          ),
        }
      );
      return { ...p, sections };
    });
    toast.success('Question regenerated!');
  }, [toast]);

  // ── Template helpers ────────────────────────────────────────────────────
  const handleSaveTemplate = useCallback(async (name) => {
    try {
      await saveTemplate(name, config);
      setTemplates(await getTemplates());
      toast.success('Template saved!');
    } catch (err) {
      toast.error('Save failed: ' + err.message);
    }
  }, [config, toast]);

  const handleLoadTemplate = useCallback(async (id) => {
    try {
      const t = await loadTemplate(id);
      setConfig({ ...defaultConfig(), ...t.config });
      toast.info('Template loaded!');
    } catch (err) {
      toast.error('Load failed: ' + err.message);
    }
  }, [toast]);

  // ── History helpers ─────────────────────────────────────────────────────
  const handleLoadPaper = useCallback((p) => {
    setPaper(p);
    setTab('builder');
  }, []);

  const handleReset = () => {
    setPaper(null);
    setConfig(defaultConfig());
  };

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--surface-2)' }}>

      {/* ══ Sidebar ════════════════════════════════════════════════════════ */}
      <aside
        style={{
          width:    sidebarOpen ? 'var(--sidebar-w)' : 0,
          minWidth: sidebarOpen ? 'var(--sidebar-w)' : 0,
          background:   'var(--navy)',
          display:      'flex',
          flexDirection:'column',
          transition:   'width 250ms, min-width 250ms',
          overflow:     'hidden',
          flexShrink:   0,
          zIndex:       10,
        }}
      >
        {/* Logo */}
        <div style={{
          padding: '24px 20px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'var(--indigo)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <GraduationCap size={20} color="white" />
            </div>
            <div>
              <div style={{
                fontFamily: 'var(--font-display)', fontWeight: 700,
                fontSize: 14, color: 'white', lineHeight: 1.2,
              }}>
                ExamGenius
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 1 }}>
                AI Exam Paper Generator
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '16px 12px', flex: 1 }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); if (t.id === 'builder') setPaper(null); }}
              style={{
                width: '100%',
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px',
                borderRadius: 'var(--r-sm)',
                border: 'none', cursor: 'pointer',
                marginBottom: 4,
                fontFamily: 'var(--font-body)',
                fontSize: 14,
                fontWeight:  tab === t.id ? 600 : 400,
                background:  tab === t.id ? 'rgba(255,255,255,0.10)' : 'transparent',
                color:       tab === t.id ? 'white' : 'rgba(255,255,255,0.50)',
                transition: 'all var(--transition)',
                textAlign: 'left',
              }}
              onMouseEnter={e => {
                if (tab !== t.id) e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
              }}
              onMouseLeave={e => {
                if (tab !== t.id) e.currentTarget.style.background = 'transparent';
              }}
            >
              {t.icon}
              {t.label}
              {tab === t.id && <ChevronRight size={14} style={{ marginLeft: 'auto' }} />}
            </button>
          ))}
        </nav>

        {/* Footer — now shows Ollama instead of "Powered by Claude" */}
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Cpu size={12} color="var(--gold)" />
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
              Powered by Ollama · 100% offline
            </span>
          </div>
        </div>
      </aside>

      {/* ══ Main content ═══════════════════════════════════════════════════ */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Top bar */}
        <header style={{
          height: 56,
          borderBottom: '1px solid var(--border)',
          background: 'var(--surface)',
          display: 'flex', alignItems: 'center',
          padding: '0 20px', gap: 14, flexShrink: 0,
        }}>
          {/* Sidebar toggle */}
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setSidebarOpen(o => !o)}
            style={{ padding: '6px 8px' }}
          >
            {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          </button>

          {/* Page title */}
          <span style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600, fontSize: 15, color: 'var(--text-1)',
          }}>
            {tab === 'builder' && !paper && 'Build Exam Paper'}
            {tab === 'builder' &&  paper && paper.exam_title}
            {tab === 'history'           && 'Paper History'}
          </span>

          {/* "Paper ready" pill */}
          {paper && tab === 'builder' && (
            <span style={{
              marginLeft: 8, padding: '3px 10px', borderRadius: 99,
              background: 'var(--emerald-pale)', color: '#065f40',
              fontSize: 12, fontWeight: 500,
            }}>
              Paper Ready
            </span>
          )}

          {/* Header actions */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            {tab === 'builder' && !paper && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setShowPreview(true)}
              >
                Preview Structure
              </button>
            )}
          </div>
        </header>

        {/* Scrollable page content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px' }}>

          {/* Builder view */}
          {tab === 'builder' && !paper && (
            <div style={{ maxWidth: 760, margin: '0 auto' }}>
              <ExamBuilder
                config={config}
                setConfig={setConfig}
                onGenerate={handleGenerate}
                onPreview={() => setShowPreview(true)}
                onSaveTemplate={handleSaveTemplate}
                onLoadTemplate={handleLoadTemplate}
                templates={templates}
                loading={loading}
                // No apiKey props — Ollama needs no key
              />
            </div>
          )}

          {/* Generated paper view */}
          {tab === 'builder' && paper && (
            <ExamPaper
              paper={paper}
              apiKey=""          // passed as empty string; ExamPaper ignores it for Ollama
              onRegenerate={handleRegenerate}
              onReset={handleReset}
            />
          )}

          {/* History view */}
          {tab === 'history' && (
            <HistoryPanel onLoad={handleLoadPaper} />
          )}
        </div>
      </main>

      {/* ── Modals & overlays ─────────────────────────────────────────── */}
      {showPreview && (
        <PreviewModal config={config} onClose={() => setShowPreview(false)} />
      )}

      <ToastContainer toasts={toasts} />
    </div>
  );
}
