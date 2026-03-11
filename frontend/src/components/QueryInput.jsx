import React, { useState, useRef, useEffect } from 'react';
import './QueryInput.css';

/* ── Suggested quick-access queries ─────────────────── */
const SUGGESTIONS = [
    'Show me all students',
    'Find students with GPA higher than 3.5',
    'List all Computer Science courses',
    'Count students in each major',
    'Show student names and their courses',
    'Find the average GPA of all students',
    'Show courses with more than 2 enrolled students',
    'List professors and number of courses they teach',
];

export default function QueryInput({ onSubmit, onClear, loading, hasResult }) {
    const [query, setQuery] = useState('');
    const [focused, setFocused] = useState(false);
    const [charCount, setCharCount] = useState(0);
    const [showSuggest, setShowSuggest] = useState(false);
    const textareaRef = useRef(null);
    const MAX_CHARS = 500;

    /* Auto-resize textarea */
    useEffect(() => {
        const ta = textareaRef.current;
        if (!ta) return;
        ta.style.height = 'auto';
        ta.style.height = Math.min(ta.scrollHeight, 180) + 'px';
    }, [query]);

    const handleChange = (e) => {
        const val = e.target.value.slice(0, MAX_CHARS);
        setQuery(val);
        setCharCount(val.length);
        setShowSuggest(val.length === 0 && focused);
    };

    const handleFocus = () => {
        setFocused(true);
        if (query.length === 0) setShowSuggest(true);
    };
    const handleBlur = () => {
        setFocused(false);
        setTimeout(() => setShowSuggest(false), 200);
    };

    const handleSubmit = (e) => {
        e?.preventDefault();
        const trimmed = query.trim();
        if (!trimmed || loading) return;
        onSubmit(trimmed);
    };

    const handleSuggestionClick = (s) => {
        setQuery(s);
        setCharCount(s.length);
        setShowSuggest(false);
        textareaRef.current?.focus();
    };

    const handleClear = () => {
        setQuery('');
        setCharCount(0);
        onClear?.();
        textareaRef.current?.focus();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const isReady = query.trim().length > 0;
    const progress = (charCount / MAX_CHARS) * 100;

    return (
        <div className={`qi-card glass ${focused ? 'qi-focused' : ''}`}>
            {/* Top row: label + char count */}
            <div className="qi-top-row">
                <div className="section-label">🔍 Ask in Plain English</div>
                <span
                    className="qi-char-count"
                    style={{ color: charCount > MAX_CHARS * 0.9 ? 'var(--clr-amber)' : undefined }}
                >
                    {charCount}/{MAX_CHARS}
                </span>
            </div>

            {/* Progress bar */}
            <div className="qi-progress-bar">
                <div
                    className="qi-progress-fill"
                    style={{
                        width: `${progress}%`,
                        background: charCount > MAX_CHARS * 0.9
                            ? 'linear-gradient(90deg, var(--clr-amber), var(--clr-red))'
                            : 'linear-gradient(90deg, var(--clr-primary), var(--clr-accent))',
                    }}
                />
            </div>

            {/* Textarea */}
            <form onSubmit={handleSubmit} style={{ position: 'relative' }}>
                <textarea
                    ref={textareaRef}
                    id="query-input"
                    className="qi-textarea"
                    value={query}
                    onChange={handleChange}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g. Show me all students with GPA above 3.5 who are in Computer Science…"
                    disabled={loading}
                    rows={2}
                    spellCheck={false}
                    aria-label="Natural language query input"
                />

                {/* Suggestions dropdown */}
                {showSuggest && (
                    <div className="qi-suggestions fade-in">
                        <div className="qi-suggest-label">Quick suggestions</div>
                        {SUGGESTIONS.map((s, i) => (
                            <button
                                key={i}
                                id={`suggestion-${i}`}
                                type="button"
                                className="qi-suggest-item"
                                onMouseDown={() => handleSuggestionClick(s)}
                            >
                                <span className="qi-suggest-icon">💡</span>
                                {s}
                            </button>
                        ))}
                    </div>
                )}
            </form>

            {/* Footer row */}
            <div className="qi-footer">
                <div className="qi-hints">
                    <span className="qi-hint-chip">⌨️ Enter to submit</span>
                    <span className="qi-hint-chip">⇧ Enter for newline</span>
                </div>
                <div className="qi-actions">
                    {(isReady || hasResult) && (
                        <button
                            id="clear-btn"
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={handleClear}
                            disabled={loading}
                        >
                            ✕ Clear
                        </button>
                    )}
                    <button
                        id="generate-sql-btn"
                        type="button"
                        className="btn btn-primary btn-lg"
                        onClick={handleSubmit}
                        disabled={!isReady || loading}
                        style={{ minWidth: '160px', animation: isReady && !loading ? 'pulse-glow 3s ease infinite' : 'none' }}
                    >
                        {loading ? (
                            <>
                                <span className="spinner" />
                                Generating…
                            </>
                        ) : (
                            <>⚡ Generate SQL</>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
