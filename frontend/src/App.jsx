import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import { queryAPI } from './services/api';
import QueryInput from './components/QueryInput';
import SQLDisplay from './components/SQLDisplay';
import ExplanationPanel from './components/ExplanationPanel';
import ResultsTable from './components/ResultsTable';
import PracticeMode from './components/PracticeMode';

/* ── Toast helper ─────────────────────────────────────── */
function Toast({ toasts }) {
    return (
        <div className="toast-container">
            {toasts.map(t => (
                <div key={t.id} className={`toast toast-${t.type}`}>
                    <span>{t.type === 'success' ? '✅' : t.type === 'error' ? '❌' : 'ℹ️'}</span>
                    {t.message}
                </div>
            ))}
        </div>
    );
}

export default function App() {
    const [activeTab, setActiveTab] = useState('builder');   // 'builder' | 'practice'
    const [apiStatus, setApiStatus] = useState('checking');  // 'online'|'offline'|'checking'
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);        // full API response
    const [error, setError] = useState(null);
    const [toasts, setToasts] = useState([]);

    /* ── Health check ──────────────────────────────────── */
    useEffect(() => {
        let cancelled = false;
        async function check() {
            try {
                await queryAPI.healthCheck();
                if (!cancelled) setApiStatus('online');
            } catch {
                if (!cancelled) setApiStatus('offline');
            }
        }
        check();
        const interval = setInterval(check, 30_000);
        return () => { cancelled = true; clearInterval(interval); };
    }, []);

    /* ── Toast helper ──────────────────────────────────── */
    const addToast = useCallback((message, type = 'info') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
    }, []);

    /* ── Submit natural language query ────────────────── */
    const handleQuery = useCallback(async (naturalQuery) => {
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            const data = await queryAPI.processQuery(naturalQuery);
            if (data.success) {
                setResult(data);
                addToast('SQL generated successfully! 🎉', 'success');
            } else {
                setError(data.error || 'An error occurred.');
                addToast(data.error || 'Failed to generate SQL.', 'error');
            }
        } catch (err) {
            const msg = err?.error || err?.message || 'Could not reach the backend.';
            setError(msg);
            addToast(msg, 'error');
        } finally {
            setLoading(false);
        }
    }, [addToast]);

    /* ── Clear results ─────────────────────────────────── */
    const handleClear = useCallback(() => {
        setResult(null);
        setError(null);
    }, []);

    /* ── Tab switch ────────────────────────────────────── */
    const switchTab = (tab) => {
        setActiveTab(tab);
        handleClear();
    };

    /* ── Status label ──────────────────────────────────── */
    const statusLabel =
        apiStatus === 'online' ? 'API Online' :
            apiStatus === 'offline' ? 'API Offline' :
                'Connecting…';

    return (
        <div className="app-wrapper">
            {/* ── Header ─────────────────────────────────────── */}
            <header className="app-header">
                <div className="header-inner">
                    {/* Brand */}
                    <div className="header-brand">
                        <div className="brand-icon">🎓</div>
                        <div>
                            <div className="brand-name">QueryLearn</div>
                            <div className="brand-tag">AI SQL Assistant</div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="header-nav">
                        <button
                            id="tab-builder"
                            className={`nav-tab ${activeTab === 'builder' ? 'active' : ''}`}
                            onClick={() => switchTab('builder')}
                        >
                            ⚡ Query Builder
                        </button>
                        <button
                            id="tab-practice"
                            className={`nav-tab ${activeTab === 'practice' ? 'active' : ''}`}
                            onClick={() => switchTab('practice')}
                        >
                            🎯 Practice Mode
                        </button>
                    </nav>

                    {/* API Status pill */}
                    <div className="header-status">
                        <span className={`status-dot ${apiStatus}`} />
                        {statusLabel}
                    </div>
                </div>
            </header>

            {/* ── Hero ───────────────────────────────────────── */}
            {activeTab === 'builder' && (
                <section className="hero-section fade-in">
                    <div className="hero-pill">
                        ✨ Powered by Google Gemini 1.5 Flash
                    </div>
                    <h1 className="hero-title">
                        Speak English,{' '}
                        <span className="gradient-text">Write SQL</span>
                    </h1>
                    <p className="hero-subtitle">
                        Type any database question in plain English. Our AI converts it to
                        perfectly-crafted SQL with step-by-step explanations to help you learn.
                    </p>
                    <div className="hero-stats">
                        <div className="hero-stat">
                            <span className="hero-stat-value">10+</span>
                            <span className="hero-stat-label">Practice Scenarios</span>
                        </div>
                        <div className="hero-stat">
                            <span className="hero-stat-value">AI</span>
                            <span className="hero-stat-label">Step-by-Step</span>
                        </div>
                        <div className="hero-stat">
                            <span className="hero-stat-value">Free</span>
                            <span className="hero-stat-label">Forever</span>
                        </div>
                    </div>
                </section>
            )}

            {/* ── Main ────────────────────────────────────────── */}
            <main className="app-main">
                {activeTab === 'builder' && (
                    <div className="query-builder-layout page-enter">
                        {/* Input */}
                        <QueryInput
                            onSubmit={handleQuery}
                            onClear={handleClear}
                            loading={loading}
                            hasResult={!!result}
                        />

                        {/* Error banner */}
                        {error && (
                            <ErrorBanner message={error} onDismiss={() => setError(null)} />
                        )}

                        {/* Results grid */}
                        {result && (
                            <ResultsGrid result={result} />
                        )}

                        {/* Empty state */}
                        {!loading && !result && !error && (
                            <ExamplePrompts onSelect={handleQuery} />
                        )}
                    </div>
                )}

                {activeTab === 'practice' && (
                    <div className="page-enter">
                        <PracticeMode addToast={addToast} />
                    </div>
                )}
            </main>

            <Toast toasts={toasts} />
        </div>
    );
}

/* ── Results Grid ─────────────────────────────────────── */
function ResultsGrid({ result }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* SQL + Explanation side-by-side on wide screens */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))',
                gap: '20px',
            }}>
                <SQLDisplay sqlQuery={result.sql_query} naturalQuery={result.natural_query} />
                <ExplanationPanel explanation={result.explanation} />
            </div>

            {/* Results table full width */}
            <ResultsTable execution={result.execution} />
        </div>
    );
}

/* ── Error Banner ─────────────────────────────────────── */
function ErrorBanner({ message, onDismiss }) {
    return (
        <div className="fade-in" style={{
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
        }}>
            <span style={{ fontSize: '20px' }}>❌</span>
            <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: 'var(--clr-red)', marginBottom: '4px' }}>Error</div>
                <div style={{ fontSize: '14px', color: 'var(--clr-text-muted)' }}>{message}</div>
            </div>
            <button
                onClick={onDismiss}
                style={{
                    background: 'none', border: 'none', color: 'var(--clr-text-dim)',
                    cursor: 'pointer', fontSize: '18px', lineHeight: 1,
                }}
            >×</button>
        </div>
    );
}

/* ── Example Prompts ─────────────────────────────────── */
const EXAMPLES = [
    { icon: '👨‍🎓', text: 'Show me all students with GPA above 3.5' },
    { icon: '📚', text: 'List all Computer Science courses ordered by course code' },
    { icon: '🔗', text: 'Show student names and their enrolled courses' },
    { icon: '📊', text: 'Count how many students are in each major' },
    { icon: '🏆', text: "Find students who scored an 'A' in any course" },
    { icon: '👩‍🏫', text: 'List professors and the number of courses they teach' },
];

function ExamplePrompts({ onSelect }) {
    return (
        <div className="glass fade-in" style={{ padding: '28px' }}>
            <div className="section-label">✨ Try these examples</div>
            <p style={{ fontSize: '13px', color: 'var(--clr-text-muted)', marginBottom: '20px' }}>
                Click any prompt below to generate your first SQL query
            </p>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '12px',
            }}>
                {EXAMPLES.map((ex, i) => (
                    <button
                        key={i}
                        id={`example-prompt-${i}`}
                        onClick={() => onSelect(ex.text)}
                        className="glass-hover"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '14px 16px',
                            background: 'var(--clr-surface-2)',
                            border: '1px solid var(--clr-border)',
                            borderRadius: 'var(--radius-md)',
                            color: 'var(--clr-text)',
                            font: 'inherit',
                            fontSize: '13px',
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all var(--transition)',
                        }}
                    >
                        <span style={{ fontSize: '22px' }}>{ex.icon}</span>
                        <span style={{ color: 'var(--clr-text-muted)' }}>{ex.text}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
