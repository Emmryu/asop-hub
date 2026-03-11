import { useState, useMemo } from 'react'
import { ALERTS } from '../data/alerts'
import { SeverityBadge, PriorityBadge, StatusBadge, VerdictBadge, ConfidenceBar, SourceIcon } from '../components/ui/Badge'
import AlertDetailPanel from '../components/alerts/AlertDetailPanel'
import { ChevronUp, ChevronDown, X } from 'lucide-react'

const SOURCES = [...new Set(ALERTS.map(a => a.detection_source))]

function relTime(ts) {
    const diff = Date.now() - new Date(ts).getTime()
    const h = Math.floor(diff / 3600000)
    if (h < 1) return '< 1h ago'
    if (h < 24) return `${h}h ago`
    return `${Math.floor(h / 24)}d ago`
}

// Compact pill-style multi-select dropdown
function FilterPill({ label, options, selected, onChange }) {
    const [open, setOpen] = useState(false)
    const count = selected.length
    const toggle = (v) => onChange(selected.includes(v) ? selected.filter(x => x !== v) : [...selected, v])

    return (
        <div style={{ position: 'relative' }}>
            <button
                onClick={() => setOpen(o => !o)}
                style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '5px 10px',
                    background: count > 0 ? 'rgba(107,154,184,0.12)' : 'var(--color-surface)',
                    border: `1px solid ${count > 0 ? 'rgba(107,154,184,0.4)' : 'var(--color-border-strong)'}`,
                    borderRadius: '5px', fontSize: '12px', fontWeight: 500,
                    color: count > 0 ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                    cursor: 'pointer', whiteSpace: 'nowrap',
                    transition: 'all 150ms ease',
                }}
            >
                {label}
                {count > 0 && (
                    <span style={{
                        background: 'var(--color-accent)', color: '#0d1117',
                        borderRadius: '10px', padding: '0 5px', fontSize: '10px', fontWeight: 700,
                    }}>{count}</span>
                )}
                <ChevronDown size={11} style={{ opacity: 0.6 }} />
            </button>

            {open && (
                <div style={{
                    position: 'absolute', top: 'calc(100% + 4px)', left: 0,
                    background: 'var(--color-surface)', border: '1px solid var(--color-border-strong)',
                    borderRadius: '6px', zIndex: 100, minWidth: '170px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
                    padding: '4px',
                }}
                    onMouseLeave={() => setOpen(false)}
                >
                    {options.map(opt => {
                        const active = selected.includes(opt)
                        return (
                            <button key={opt} onClick={() => toggle(opt)} style={{
                                display: 'flex', alignItems: 'center', gap: '8px',
                                width: '100%', textAlign: 'left', padding: '6px 10px',
                                background: active ? 'rgba(107,154,184,0.1)' : 'none',
                                border: 'none', borderRadius: '4px',
                                fontSize: '12px', color: active ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                                cursor: 'pointer', whiteSpace: 'nowrap',
                            }}>
                                <span style={{
                                    width: 12, height: 12, borderRadius: '3px', flexShrink: 0,
                                    border: `1px solid ${active ? 'var(--color-accent)' : 'var(--color-border-strong)'}`,
                                    background: active ? 'var(--color-accent)' : 'transparent',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    {active && <span style={{ color: '#0d1117', fontSize: '9px', fontWeight: 900 }}>✓</span>}
                                </span>
                                {opt.replace(/_/g, ' ')}
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default function AlertHub() {
    const [selected, setSelected] = useState(null)
    const [sortKey, setSortKey] = useState('alert_timestamp')
    const [sortDir, setSortDir] = useState('desc')
    const [filters, setFilters] = useState({ severity: [], priority: [], status: [], verdict: [], source: [], search: '' })

    const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val }))
    const clearAll = () => setFilters({ severity: [], priority: [], status: [], verdict: [], source: [], search: '' })
    const hasFilters = Object.entries(filters).some(([k, v]) => k === 'search' ? v.length > 0 : v.length > 0)

    const filtered = useMemo(() => {
        return ALERTS.filter(a => {
            if (filters.severity.length && !filters.severity.includes(a.severity)) return false
            if (filters.priority.length && !filters.priority.includes(a.priority)) return false
            if (filters.status.length && !filters.status.includes(a.status)) return false
            if (filters.verdict.length && !filters.verdict.includes(a.ai_verdict)) return false
            if (filters.source.length && !filters.source.includes(a.detection_source)) return false
            if (filters.search) {
                const q = filters.search.toLowerCase()
                return (a.alert_name + (a.hostname || '') + (a.username || '') + a.ai_summary).toLowerCase().includes(q)
            }
            return true
        }).sort((a, b) => {
            let va = a[sortKey] ?? '', vb = b[sortKey] ?? ''
            return sortDir === 'asc' ? (va < vb ? -1 : 1) : (va > vb ? -1 : 1)
        })
    }, [filters, sortKey, sortDir])

    const sort = (key) => {
        if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
        else { setSortKey(key); setSortDir('desc') }
    }

    const SortIcon = ({ col }) => sortKey !== col ? null : sortDir === 'asc' ? <ChevronUp size={11} /> : <ChevronDown size={11} />

    const thStyle = { padding: '9px 12px', textAlign: 'left', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--color-card-header-text)', borderBottom: '1px solid var(--color-border-strong)', cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap', display: 'table-cell' }
    const tdStyle = { padding: '8px 12px', borderBottom: '1px solid var(--color-border-soft)', verticalAlign: 'middle' }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 56px - 40px)', gap: '10px' }}>
            {/* Header + Compact Filter Bar */}
            <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <h1 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0, flexShrink: 0 }}>Alert Hub</h1>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>{filtered.length} of {ALERTS.length} alerts</span>
                </div>

                {/* Compact horizontal filter bar */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap',
                    background: 'var(--color-surface)', border: '1px solid var(--color-border-strong)',
                    borderRadius: '6px', padding: '8px 12px',
                }}>
                    {/* Search */}
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                        <input
                            value={filters.search}
                            onChange={e => setFilter('search', e.target.value)}
                            placeholder="Search alerts..."
                            style={{
                                width: '180px', background: 'var(--color-recessed)',
                                border: '1px solid var(--color-border-strong)', borderRadius: '5px',
                                padding: '5px 10px', fontSize: '12px', color: 'var(--color-text-primary)', outline: 'none',
                            }}
                        />
                    </div>

                    <div style={{ width: '1px', height: '20px', background: 'var(--color-border-strong)', flexShrink: 0 }} />

                    <FilterPill label="Severity" options={['critical', 'high', 'medium', 'low']} selected={filters.severity} onChange={v => setFilter('severity', v)} />
                    <FilterPill label="Priority" options={['P1', 'P2', 'P3', 'P4']} selected={filters.priority} onChange={v => setFilter('priority', v)} />
                    <FilterPill label="Status" options={['new', 'in_progress', 'resolved', 'closed', 'false_positive']} selected={filters.status} onChange={v => setFilter('status', v)} />
                    <FilterPill label="AI Verdict" options={['true_positive_malicious', 'true_positive_suspicious', 'false_positive', 'benign', 'undetermined']} selected={filters.verdict} onChange={v => setFilter('verdict', v)} />
                    <FilterPill label="Source" options={SOURCES} selected={filters.source} onChange={v => setFilter('source', v)} />

                    {hasFilters && (
                        <>
                            <div style={{ width: '1px', height: '20px', background: 'var(--color-border-strong)', flexShrink: 0 }} />
                            <button onClick={clearAll} style={{
                                display: 'flex', alignItems: 'center', gap: '4px',
                                background: 'none', border: 'none', cursor: 'pointer', padding: '4px 6px',
                                fontSize: '11px', color: 'var(--color-text-tertiary)', borderRadius: '4px',
                            }}>
                                <X size={11} />Clear all
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Table */}
            <div style={{
                flex: 1, overflow: 'auto',
                background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)',
                borderRadius: '6px', boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
            }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'auto' }}>
                    <thead style={{ position: 'sticky', top: 0, background: 'var(--color-card-header-bg)', zIndex: 1 }}>
                        <tr>
                            {[
                                { key: 'severity', label: 'Sev' },
                                { key: 'priority', label: 'Pri' },
                                { key: 'alert_name', label: 'Alert Name', minWidth: '220px' },
                                { key: 'detection_source', label: 'Source' },
                                { key: 'hostname', label: 'Host' },
                                { key: 'username', label: 'User' },
                                { key: 'ai_verdict', label: 'AI Verdict' },
                                { key: 'ai_confidence', label: 'Conf', width: '90px' },
                                { key: 'status', label: 'Status' },
                                { key: 'alert_timestamp', label: 'Time' },
                            ].map(({ key, label, minWidth, width }) => (
                                <th key={key} style={{ ...thStyle, minWidth, width }} onClick={() => sort(key)}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>{label} <SortIcon col={key} /></div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(alert => {
                            const isSelected = selected?.id === alert.id
                            return (
                                <tr key={alert.id} onClick={() => setSelected(alert)} className="table-row-hover"
                                    style={{ background: isSelected ? 'rgba(107,154,184,0.07)' : undefined, cursor: 'pointer' }}>
                                    <td style={tdStyle}><SeverityBadge severity={alert.severity} /></td>
                                    <td style={tdStyle}><PriorityBadge priority={alert.priority} /></td>
                                    <td style={tdStyle}>
                                        <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-primary)', maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{alert.alert_name}</div>
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
                                            <SourceIcon source={alert.detection_source} />
                                            <span style={{ maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{alert.detection_source}</span>
                                        </div>
                                    </td>
                                    <td style={tdStyle}>
                                        <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: alert.hostname ? 'var(--color-text-secondary)' : 'var(--color-text-tertiary)' }}>
                                            {alert.hostname || '—'}
                                        </span>
                                    </td>
                                    <td style={tdStyle}>
                                        <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)', maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block', whiteSpace: 'nowrap' }}>
                                            {alert.username}
                                        </span>
                                    </td>
                                    <td style={tdStyle}><VerdictBadge verdict={alert.ai_verdict} /></td>
                                    <td style={{ ...tdStyle, minWidth: '90px' }}><ConfidenceBar value={alert.ai_confidence} /></td>
                                    <td style={tdStyle}><StatusBadge status={alert.status} /></td>
                                    <td style={tdStyle}>
                                        <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', fontFamily: 'JetBrains Mono', whiteSpace: 'nowrap' }}>{relTime(alert.alert_timestamp)}</span>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Alert Detail Panel */}
            {selected && <AlertDetailPanel alert={selected} onClose={() => setSelected(null)} />}
        </div>
    )
}
