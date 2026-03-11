import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import './SQLDisplay.css';

export default function SQLDisplay({ sqlQuery, naturalQuery }) {
    const [copied, setCopied] = useState(false);
    const [expanded, setExpanded] = useState(true);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(sqlQuery).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    /* Identify SQL keyword stats */
    const upper = sqlQuery?.toUpperCase() || '';
    const keywords = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'DISTINCT', 'COUNT', 'AVG', 'SUM', 'MAX', 'MIN'];
    const usedKeywords = keywords.filter(k => upper.includes(k));

    const lineCount = sqlQuery ? sqlQuery.split('\n').length : 0;

    return (
        <div className="sqld-card glass fade-in-up">
            {/* Header */}
            <div className="sqld-header">
                <div className="sqld-header-left">
                    <div className="sqld-icon">{ }</div>
                    <div>
                        <div className="sqld-title">Generated SQL</div>
                        {naturalQuery && (
                            <div className="sqld-subtitle" title={naturalQuery}>
                                for: "{naturalQuery.length > 50 ? naturalQuery.slice(0, 50) + '…' : naturalQuery}"
                            </div>
                        )}
                    </div>
                </div>
                <div className="sqld-header-actions">
                    <button
                        id="collapse-sql-btn"
                        className="sqld-icon-btn"
                        onClick={() => setExpanded(e => !e)}
                        title={expanded ? 'Collapse' : 'Expand'}
                    >
                        {expanded ? '⬆' : '⬇'}
                    </button>
                    <button
                        id="copy-sql-btn"
                        className={`btn btn-sm ${copied ? 'btn-success' : 'btn-ghost'}`}
                        onClick={copyToClipboard}
                    >
                        {copied ? '✅ Copied!' : '📋 Copy SQL'}
                    </button>
                </div>
            </div>

            {/* Keyword tags */}
            {usedKeywords.length > 0 && (
                <div className="sqld-keywords fade-in">
                    {usedKeywords.map(kw => (
                        <span key={kw} className="sqld-keyword-tag">{kw}</span>
                    ))}
                    <span className="sqld-meta">
                        {lineCount} line{lineCount !== 1 ? 's' : ''}
                    </span>
                </div>
            )}

            {/* Code block */}
            {expanded && (
                <div className="sqld-code-wrap fade-in">
                    <SyntaxHighlighter
                        language="sql"
                        style={vscDarkPlus}
                        customStyle={{
                            margin: 0,
                            borderRadius: '10px',
                            fontSize: '13.5px',
                            lineHeight: '1.7',
                            background: 'rgba(0,0,0,0.4)',
                            padding: '20px',
                            fontFamily: 'var(--font-mono)',
                        }}
                        showLineNumbers
                        wrapLongLines
                    >
                        {sqlQuery || ''}
                    </SyntaxHighlighter>
                </div>
            )}

            {/* Footer */}
            <div className="sqld-footer">
                <span className="sqld-safe-badge">
                    🔒 Read-only • SELECT only permitted
                </span>
                <span className="sqld-lang-badge">PostgreSQL</span>
            </div>
        </div>
    );
}
