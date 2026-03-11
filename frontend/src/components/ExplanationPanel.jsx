import React, { useState } from 'react';
import './ExplanationPanel.css';

/* Map difficulty to badge class */
const DIFF_MAP = {
    Beginner: 'beginner',
    Intermediate: 'intermediate',
    Advanced: 'advanced',
};

export default function ExplanationPanel({ explanation }) {
    const [openStep, setOpenStep] = useState(null);

    if (!explanation) return null;

    const {
        overview,
        step_by_step = [],
        concepts_used = [],
        difficulty_level,
        learning_tips,
    } = explanation;

    const toggleStep = (i) => setOpenStep(prev => prev === i ? null : i);

    const diffClass = DIFF_MAP[difficulty_level] || 'beginner';

    return (
        <div className="ep-card glass fade-in-up" style={{ animationDelay: '0.1s' }}>
            {/* ── Header ─────────────────────────────────── */}
            <div className="ep-header">
                <div className="ep-header-left">
                    <div className="ep-icon">📖</div>
                    <div>
                        <div className="ep-title">Step-by-Step Explanation</div>
                        <div className="ep-subtitle">Learn what each part does</div>
                    </div>
                </div>
                {difficulty_level && (
                    <span className={`badge badge-${diffClass}`}>
                        {difficulty_level === 'Beginner' ? '🟢' : difficulty_level === 'Intermediate' ? '🟡' : '🔴'}
                        {difficulty_level}
                    </span>
                )}
            </div>

            {/* ── Overview ───────────────────────────────── */}
            {overview && (
                <div className="ep-overview">
                    <div className="ep-overview-label">What this query does</div>
                    <p className="ep-overview-text">{overview}</p>
                </div>
            )}

            {/* ── Steps accordion ─────────────────────────── */}
            {step_by_step.length > 0 && (
                <div className="ep-steps">
                    <div className="ep-steps-label section-label">Breakdown</div>
                    {step_by_step.map((step, i) => (
                        <div
                            key={i}
                            className={`ep-step ${openStep === i ? 'ep-step-open' : ''}`}
                        >
                            <button
                                id={`step-btn-${i}`}
                                className="ep-step-header"
                                onClick={() => toggleStep(i)}
                            >
                                <div className="ep-step-num">{step.step || i + 1}</div>
                                <div className="ep-step-component">{step.component}</div>
                                {step.code && (
                                    <code className="ep-step-code">{
                                        step.code.length > 40 ? step.code.slice(0, 40) + '…' : step.code
                                    }</code>
                                )}
                                <span className="ep-step-chevron">{openStep === i ? '▲' : '▼'}</span>
                            </button>
                            {openStep === i && (
                                <div className="ep-step-body fade-in">
                                    {step.code && (
                                        <div className="ep-step-codeblock">
                                            <code>{step.code}</code>
                                        </div>
                                    )}
                                    <p className="ep-step-explanation">{step.explanation}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* ── Concepts used ───────────────────────────── */}
            {concepts_used.length > 0 && (
                <div className="ep-concepts">
                    <div className="ep-concepts-label section-label">Concepts Used</div>
                    <div className="ep-concepts-list">
                        {concepts_used.map((c, i) => (
                            <span key={i} className="ep-concept-chip">
                                {c}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* ── Tips ───────────────────────────────────── */}
            {learning_tips && (
                <div className="ep-tips">
                    <div className="ep-tips-icon">💡</div>
                    <div>
                        <div className="ep-tips-label">Learning Tip</div>
                        <p className="ep-tips-text">{learning_tips}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
