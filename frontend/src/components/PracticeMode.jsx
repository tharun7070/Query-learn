import React, { useState, useEffect, useCallback } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { queryAPI } from '../services/api';
import './PracticeMode.css';

const DIFF_MAP = {
    Beginner: 'beginner',
    Intermediate: 'intermediate',
    Advanced: 'advanced',
};

export default function PracticeMode({ addToast }) {
    const [scenarios, setScenarios] = useState([]);
    const [loadingSc, setLoadingSc] = useState(true);
    const [activeIdx, setActiveIdx] = useState(0);
    const [userSQL, setUserSQL] = useState('');
    const [result, setResult] = useState(null);   // { correct, message, executionResult }
    const [checking, setChecking] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [showSolution, setShowSolution] = useState(false);
    const [filterDiff, setFilterDiff] = useState('All');
    const [stats, setStats] = useState({ attempted: 0, correct: 0 });
    const [completedIds, setCompletedIds] = useState(new Set());

    /* ── Load scenarios ─────────────────────────── */
    useEffect(() => {
        async function load() {
            try {
                const data = await queryAPI.getPracticeScenarios();
                if (data.success) setScenarios(data.scenarios);
            } catch {
                addToast('Could not load practice scenarios.', 'error');
            } finally {
                setLoadingSc(false);
            }
        }
        load();
    }, [addToast]);

    /* ── Reset on scenario change ───────────────── */
    useEffect(() => {
        setUserSQL('');
        setResult(null);
        setShowHint(false);
        setShowSolution(false);
    }, [activeIdx]);

    const activeScenario = scenarios[activeIdx] || null;

    /* ── Check answer ───────────────────────────── */
    const handleCheck = useCallback(async () => {
        if (!userSQL.trim() || !activeScenario || checking) return;
        setChecking(true);
        setResult(null);

        try {
            /* Validate safety */
            const validation = await queryAPI.validateSQL(userSQL);
            if (!validation.valid) {
                setResult({ correct: false, message: validation.message });
                setChecking(false);
                return;
            }

            /* Execute user's SQL */
            const execResult = await queryAPI.executeSQL(userSQL);

            /* Basic correctness: compare normalized SQL */
            const normalize = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase().replace(/;$/, '');
            const isCorrect = normalize(userSQL) === normalize(activeScenario.expected_sql);

            if (isCorrect || (execResult.success && execResult.row_count >= 0)) {
                const correct = isCorrect;
                setResult({
                    correct,
                    message: correct
                        ? '🎉 Perfect match! Your SQL is exactly right!'
                        : execResult.success
                            ? '✅ Your query ran successfully! Compare with the expected solution below.'
                            : '⚠️ Query ran but check your logic vs the expected solution.',
                    executionResult: execResult,
                });

                if (correct && !completedIds.has(activeScenario.id)) {
                    setCompletedIds(prev => new Set([...prev, activeScenario.id]));
                    setStats(s => ({ attempted: s.attempted + 1, correct: s.correct + 1 }));
                    addToast('Correct answer! Well done! 🎉', 'success');
                } else if (!completedIds.has(activeScenario.id)) {
                    setStats(s => ({ attempted: s.attempted + 1, correct: s.correct }));
                }
            } else {
                setResult({ correct: false, message: execResult.error || 'Query failed. Check your syntax.', executionResult: execResult });
                addToast('Query failed. Check your SQL syntax.', 'error');
            }
        } catch (err) {
            setResult({ correct: false, message: err?.error || 'An error occurred.' });
        } finally {
            setChecking(false);
        }
    }, [userSQL, activeScenario, checking, completedIds, addToast]);

    /* ── Next / Prev ─────────────────────────────── */
    const goNext = () => {
        const next = activeIdx + 1 < scenarios.length ? activeIdx + 1 : 0;
        setActiveIdx(next);
    };
    const goPrev = () => {
        const prev = activeIdx - 1 >= 0 ? activeIdx - 1 : scenarios.length - 1;
        setActiveIdx(prev);
    };

    /* ── Keyboard shortcut: Ctrl+Enter ─────────── */
    const handleKeyDown = (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); handleCheck(); }
    };

    /* ── Filter difficulties ─────────────────────── */
    const filtered = filterDiff === 'All' ? scenarios : scenarios.filter(s => s.difficulty === filterDiff);

    /* ── Loading ─────────────────────────────────── */
    if (loadingSc) return (
        <div className="pm-loading">
            <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
            <span>Loading practice scenarios…</span>
        </div>
    );

    return (
        <div className="pm-wrapper">
            {/* ── Left sidebar ───────────────────────── */}
            <aside className="pm-sidebar glass">
                {/* Stats bar */}
                <div className="pm-stats">
                    <div className="pm-stat">
                        <span className="pm-stat-value">{scenarios.length}</span>
                        <span className="pm-stat-label">Total</span>
                    </div>
                    <div className="pm-stat">
                        <span className="pm-stat-value" style={{ color: 'var(--clr-primary)' }}>{stats.attempted}</span>
                        <span className="pm-stat-label">Attempted</span>
                    </div>
                    <div className="pm-stat">
                        <span className="pm-stat-value" style={{ color: 'var(--clr-green)' }}>{completedIds.size}</span>
                        <span className="pm-stat-label">Correct</span>
                    </div>
                </div>

                {/* Difficulty filter */}
                <div className="pm-filter">
                    {['All', 'Beginner', 'Intermediate', 'Advanced'].map(d => (
                        <button
                            key={d}
                            id={`filter-${d}`}
                            className={`pm-filter-btn ${filterDiff === d ? 'active' : ''}`}
                            onClick={() => setFilterDiff(d)}
                        >
                            {d}
                        </button>
                    ))}
                </div>

                {/* Scenario list */}
                <div className="pm-scenario-list">
                    {filtered.map((sc, i) => {
                        const realIdx = scenarios.indexOf(sc);
                        const completed = completedIds.has(sc.id);
                        return (
                            <button
                                key={sc.id}
                                id={`scenario-item-${sc.id}`}
                                className={`pm-scenario-item ${realIdx === activeIdx ? 'pm-scenario-active' : ''} ${completed ? 'pm-scenario-done' : ''}`}
                                onClick={() => setActiveIdx(realIdx)}
                            >
                                <div className="pm-scenario-item-left">
                                    <span className="pm-scenario-num">{sc.id}</span>
                                    <span className="pm-scenario-text">{sc.question}</span>
                                </div>
                                <div className="pm-scenario-item-right">
                                    {completed && <span className="pm-check">✓</span>}
                                    <span className={`badge badge-${DIFF_MAP[sc.difficulty] || 'beginner'}`} style={{ fontSize: '9px', padding: '2px 6px' }}>
                                        {sc.difficulty?.charAt(0)}
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </aside>

            {/* ── Main panel ─────────────────────────── */}
            <div className="pm-main">
                {!activeScenario ? (
                    <div className="empty-state">
                        <span className="empty-icon">🎯</span>
                        <p>No scenarios match this filter.</p>
                    </div>
                ) : (
                    <>
                        {/* Challenge card */}
                        <div className="pm-challenge glass fade-in-up">
                            <div className="pm-challenge-header">
                                <div className="pm-challenge-num">Challenge #{activeScenario.id}</div>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <span className={`badge badge-${DIFF_MAP[activeScenario.difficulty] || 'beginner'}`}>
                                        {activeScenario.difficulty}
                                    </span>
                                    {activeScenario.concepts?.map(c => (
                                        <span key={c} className="pm-concept-tag">{c}</span>
                                    ))}
                                </div>
                            </div>
                            <h2 className="pm-question">{activeScenario.question}</h2>

                            {/* Hint */}
                            {showHint && (
                                <div className="pm-hint fade-in">
                                    💡 <strong>Hint:</strong> {activeScenario.hint}
                                </div>
                            )}

                            <div className="pm-challenge-actions">
                                <button
                                    id="hint-btn"
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => setShowHint(h => !h)}
                                >
                                    {showHint ? '🙈 Hide Hint' : '💡 Show Hint'}
                                </button>
                                <button id="prev-btn" className="btn btn-ghost btn-sm" onClick={goPrev}>‹ Prev</button>
                                <button id="next-btn" className="btn btn-ghost btn-sm" onClick={goNext}>Next ›</button>
                            </div>
                        </div>

                        {/* Editor */}
                        <div className="pm-editor-card glass fade-in-up" style={{ animationDelay: '0.05s' }}>
                            <div className="pm-editor-header">
                                <span className="section-label">✏️ Write Your SQL</span>
                                <span style={{ fontSize: 11, color: 'var(--clr-text-dim)' }}>Ctrl+Enter to check</span>
                            </div>
                            <textarea
                                id="practice-sql-input"
                                className="pm-editor"
                                value={userSQL}
                                onChange={e => setUserSQL(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={'-- Write your SQL query here\nSELECT ...'}
                                spellCheck={false}
                                rows={6}
                            />
                            <div className="pm-editor-footer">
                                <button
                                    id="clear-editor-btn"
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => { setUserSQL(''); setResult(null); }}
                                >
                                    ✕ Clear
                                </button>
                                <button
                                    id="check-answer-btn"
                                    className={`btn btn-primary ${checking ? '' : ''}`}
                                    onClick={handleCheck}
                                    disabled={!userSQL.trim() || checking}
                                >
                                    {checking ? <><span className="spinner" />Checking…</> : '✅ Check Answer'}
                                </button>
                            </div>
                        </div>

                        {/* Result feedback */}
                        {result && (
                            <div className={`pm-result fade-in ${result.correct ? 'pm-result-correct' : 'pm-result-wrong'}`}>
                                <div className="pm-result-icon">{result.correct ? '🎉' : '🤔'}</div>
                                <div className="pm-result-msg">{result.message}</div>
                            </div>
                        )}

                        {/* Execution results */}
                        {result?.executionResult?.success && (
                            <div className="pm-exec-results glass fade-in-up">
                                <div className="pm-exec-header">
                                    <span className="section-label">📊 Your Query Results</span>
                                    <span style={{ fontSize: 12, color: 'var(--clr-text-dim)' }}>
                                        {result.executionResult.row_count} row{result.executionResult.row_count !== 1 ? 's' : ''}
                                    </span>
                                </div>
                                {result.executionResult.results?.length > 0 ? (
                                    <div className="rt-table-wrapper">
                                        <table className="rt-table">
                                            <thead>
                                                <tr>
                                                    {result.executionResult.columns?.map(col => (
                                                        <th key={col} className="rt-th">{col}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {result.executionResult.results.slice(0, 5).map((row, ri) => (
                                                    <tr key={ri} className="rt-row">
                                                        {result.executionResult.columns?.map(col => (
                                                            <td key={col} className="rt-td">
                                                                {row[col] === null ? <span className="rt-null">NULL</span> : String(row[col])}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        {result.executionResult.row_count > 5 && (
                                            <div style={{ padding: '10px 16px', fontSize: 12, color: 'var(--clr-text-dim)' }}>
                                                Showing first 5 of {result.executionResult.row_count} rows…
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="empty-state" style={{ padding: '24px' }}>
                                        <p>Query ran successfully but returned 0 rows.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Solution */}
                        <div className="pm-solution-wrap">
                            <button
                                id="show-solution-btn"
                                className="btn btn-ghost"
                                style={{ width: '100%' }}
                                onClick={() => setShowSolution(s => !s)}
                            >
                                {showSolution ? '🙈 Hide Solution' : '👁️ View Expected Solution'}
                            </button>

                            {showSolution && (
                                <div className="pm-solution glass fade-in-up">
                                    <div className="pm-solution-header">
                                        <span className="section-label">✅ Expected Solution</span>
                                    </div>
                                    <SyntaxHighlighter
                                        language="sql"
                                        style={vscDarkPlus}
                                        customStyle={{
                                            margin: 0,
                                            borderRadius: '0 0 12px 12px',
                                            fontSize: '13px',
                                            lineHeight: '1.7',
                                            background: 'rgba(0,0,0,0.4)',
                                            padding: '20px',
                                            fontFamily: 'var(--font-mono)',
                                        }}
                                    >
                                        {activeScenario.expected_sql}
                                    </SyntaxHighlighter>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
