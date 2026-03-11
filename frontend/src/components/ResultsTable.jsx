import React, { useState } from 'react';
import './ResultsTable.css';

export default function ResultsTable({ execution }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortCol, setSortCol] = useState(null);
    const [sortDir, setSortDir] = useState('asc');
    const [currentPage, setCurrentPage] = useState(1);
    const PAGE_SIZE = 10;

    if (!execution) return null;

    /* ── Error state ──────────────────────────────── */
    if (!execution.success) {
        return (
            <div className="rt-card glass fade-in-up" style={{ animationDelay: '0.2s' }}>
                <div className="rt-error">
                    <span>⚠️</span>
                    <div>
                        <div style={{ fontWeight: 600, color: 'var(--clr-amber)', marginBottom: 4 }}>Query Execution Warning</div>
                        <div style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>{execution.error}</div>
                    </div>
                </div>
            </div>
        );
    }

    const columns = execution.columns || [];
    const rawRows = execution.results || [];

    /* ── Filter ────────────────────────────────────── */
    const filtered = searchTerm
        ? rawRows.filter(row =>
            columns.some(col => {
                const val = row[col];
                return val !== null && val !== undefined &&
                    String(val).toLowerCase().includes(searchTerm.toLowerCase());
            })
        )
        : rawRows;

    /* ── Sort ─────────────────────────────────────── */
    const sorted = sortCol
        ? [...filtered].sort((a, b) => {
            const av = a[sortCol], bv = b[sortCol];
            if (av === null) return 1;
            if (bv === null) return -1;
            const an = Number(av), bn = Number(bv);
            const cmp = !isNaN(an) && !isNaN(bn) ? an - bn : String(av).localeCompare(String(bv));
            return sortDir === 'asc' ? cmp : -cmp;
        })
        : filtered;

    /* ── Pagination ───────────────────────────────── */
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const paginated = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const handleSort = (col) => {
        if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortCol(col); setSortDir('asc'); }
        setCurrentPage(1);
    };

    const handleSearch = (e) => { setSearchTerm(e.target.value); setCurrentPage(1); };

    if (columns.length === 0) {
        return (
            <div className="rt-card glass fade-in-up" style={{ animationDelay: '0.2s' }}>
                <div className="empty-state">
                    <span className="empty-icon">📋</span>
                    <p>Query returned no columns. The query may not be a SELECT statement.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="rt-card glass fade-in-up" style={{ animationDelay: '0.2s' }}>
            {/* Header */}
            <div className="rt-header">
                <div className="rt-header-left">
                    <div className="rt-icon">📊</div>
                    <div>
                        <div className="rt-title">Query Results</div>
                        <div className="rt-meta">
                            {total} row{total !== 1 ? 's' : ''} returned
                            {searchTerm && ` (filtered from ${rawRows.length})`}
                        </div>
                    </div>
                </div>
                <input
                    id="results-search"
                    type="text"
                    className="rt-search"
                    placeholder="🔍 Filter results…"
                    value={searchTerm}
                    onChange={handleSearch}
                />
            </div>

            {/* Table */}
            {total === 0 ? (
                <div className="empty-state">
                    <span className="empty-icon">🔍</span>
                    <p>No rows match your filter.</p>
                </div>
            ) : (
                <div className="rt-table-wrapper">
                    <table className="rt-table">
                        <thead>
                            <tr>
                                <th className="rt-th rt-row-num">#</th>
                                {columns.map(col => (
                                    <th
                                        key={col}
                                        id={`col-header-${col}`}
                                        className={`rt-th rt-sortable ${sortCol === col ? 'rt-sorted' : ''}`}
                                        onClick={() => handleSort(col)}
                                        title={`Sort by ${col}`}
                                    >
                                        {col}
                                        <span className="rt-sort-icon">
                                            {sortCol === col ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ⇅'}
                                        </span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.map((row, ri) => {
                                const globalIdx = (currentPage - 1) * PAGE_SIZE + ri + 1;
                                return (
                                    <tr key={ri} className="rt-row">
                                        <td className="rt-td rt-row-num">{globalIdx}</td>
                                        {columns.map(col => (
                                            <td key={col} className="rt-td">
                                                {row[col] === null || row[col] === undefined
                                                    ? <span className="rt-null">NULL</span>
                                                    : <span title={String(row[col])}>{String(row[col])}</span>
                                                }
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="rt-pagination">
                    <span className="rt-page-info">
                        Page {currentPage} of {totalPages}
                    </span>
                    <div className="rt-page-btns">
                        <button id="page-first" className="btn btn-ghost btn-sm" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>«</button>
                        <button id="page-prev" className="btn btn-ghost btn-sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>‹ Prev</button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                            .map((p, idx, arr) => (
                                <React.Fragment key={p}>
                                    {idx > 0 && arr[idx - 1] !== p - 1 && <span className="rt-ellipsis">…</span>}
                                    <button
                                        id={`page-${p}`}
                                        className={`btn btn-sm ${currentPage === p ? 'btn-primary' : 'btn-ghost'}`}
                                        onClick={() => setCurrentPage(p)}
                                    >
                                        {p}
                                    </button>
                                </React.Fragment>
                            ))}
                        <button id="page-next" className="btn btn-ghost btn-sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next ›</button>
                        <button id="page-last" className="btn btn-ghost btn-sm" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>»</button>
                    </div>
                </div>
            )}
        </div>
    );
}
