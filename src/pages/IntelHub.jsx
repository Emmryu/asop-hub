import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { INTEL_REPORTS } from '../data/intel'
import { IOC_SWEEPS } from '../data/sweeps'
import { TLPBadge, SeverityBadge, SweepStatusBadge } from '../components/ui/Badge'

function relTime(ts) {
    if (!ts) return '—'
    const diff = Date.now() - new Date(ts).getTime()
    const d = Math.floor(diff / 86400000)
    if (d < 1) return 'Today'
    if (d < 7) return `${d}d ago`
    return new Date(ts).toLocaleDateString()
}

function ActivityStatus({ status }) {
    const MAP = {
        active: { color: '#b86b6b', dot: '🔴', label: 'Actively Exploited' },
        monitoring: { color: '#c8a840', dot: '🟡', label: 'Monitoring' },
        historical: { color: '#808080', dot: '⚫', label: 'Historical' },
    }
    const s = MAP[status] || MAP.historical
    return <span style={{ fontSize: '11px', color: s.color, fontWeight: 600 }}>{s.dot} {s.label}</span>
}

function IntelCard({ report, onClick }) {
    return (
        <div onClick={onClick} style={{
            background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)',
            borderRadius: '6px', padding: '16px', cursor: 'pointer',
            transition: 'border-color 150ms ease, box-shadow 150ms ease',
            boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
        }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-accent)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.5)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border-soft)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.4)' }}
        >
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                <TLPBadge tlp={report.tlp} />
                <SeverityBadge severity={report.severity} />
                <div style={{ marginLeft: 'auto' }}><ActivityStatus status={report.activity_status} /></div>
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '4px', lineHeight: 1.3 }}>{report.title}</div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginBottom: '8px' }}>{report.threat_category}</div>
            {report.threat_actor && (
                <div style={{ fontSize: '11px', color: 'var(--color-accent-tan)', marginBottom: '8px', fontStyle: 'italic' }}>Actor: {report.threat_actor}</div>
            )}
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: '0 0 10px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {report.summary}
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                {report.platforms.map(p => (
                    <span key={p} style={{ fontSize: '10px', background: 'var(--color-recessed)', color: 'var(--color-text-tertiary)', border: '1px solid var(--color-border-soft)', borderRadius: '3px', padding: '1px 6px' }}>{p}</span>
                ))}
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)' }}>
                        {report.mitre_techniques.length} techniques · {Object.values(report.iocs || {}).flat().length} IOCs
                    </span>
                </div>
            </div>
            <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid var(--color-border-soft)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)' }}>Evaluated: {new Date(report.date_evaluated).toLocaleDateString()}</span>
                <span style={{ fontSize: '11px', color: 'var(--color-accent)', fontWeight: 600 }}>View Report →</span>
            </div>
        </div>
    )
}

function SweepManager() {
    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>IOC Sweep Manager</h2>
                <button style={{
                    background: 'var(--color-accent)', border: 'none', borderRadius: '4px', padding: '6px 14px',
                    fontSize: '12px', fontWeight: 600, color: '#fff', cursor: 'pointer',
                }}>+ New Sweep</button>
            </div>
            <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: 'var(--color-recessed)' }}>
                        <tr>
                            {['Sweep Name', 'Source Intel', 'IOC Count', 'Status', 'Triggered By', 'Triggered At', 'Hits', 'Actions'].map(h => (
                                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-tertiary)', borderBottom: '1px solid var(--color-border-strong)' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {IOC_SWEEPS.map(sweep => (
                            <tr key={sweep.id} className="table-row-hover">
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', fontSize: '13px', color: 'var(--color-text-primary)', fontWeight: 500 }}>{sweep.name}</td>
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                                    {sweep.intel_report_id ? <span style={{ color: 'var(--color-accent)' }}>{sweep.intel_report_id.toUpperCase()}</span> : '—'}
                                </td>
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', fontSize: '12px', color: 'var(--color-text-secondary)' }}>{sweep.iocs?.length || 0}</td>
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)' }}><SweepStatusBadge status={sweep.status} /></td>
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', fontSize: '12px', color: 'var(--color-text-secondary)' }}>{sweep.triggered_by}</td>
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', fontSize: '11px', color: 'var(--color-text-tertiary)', fontFamily: 'JetBrains Mono' }}>{relTime(sweep.triggered_at)}</td>
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)' }}>
                                    {sweep.hits_count != null ? (
                                        <span style={{
                                            fontSize: '12px', fontWeight: 700,
                                            color: sweep.hits_count > 0 ? '#b86b6b' : '#6b9a6b',
                                            background: sweep.hits_count > 0 ? 'rgba(184,107,107,0.12)' : 'rgba(107,154,107,0.1)',
                                            border: `1px solid ${sweep.hits_count > 0 ? 'rgba(184,107,107,0.3)' : 'rgba(107,154,107,0.25)'}`,
                                            borderRadius: '10px', padding: '2px 8px',
                                        }}>{sweep.hits_count} hits</span>
                                    ) : <span style={{ color: 'var(--color-text-tertiary)', fontSize: '12px' }}>—</span>}
                                </td>
                                <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)' }}>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                        {sweep.status === 'completed' ? (
                                            <button style={{ background: 'rgba(107,154,184,0.1)', border: '1px solid rgba(107,154,184,0.3)', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', color: '#6b9ab8', cursor: 'pointer' }}>View Results</button>
                                        ) : sweep.status === 'pending' ? (
                                            <button style={{ background: 'rgba(107,154,107,0.1)', border: '1px solid rgba(107,154,107,0.3)', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', color: '#6b9a6b', cursor: 'pointer' }}>Run Now</button>
                                        ) : null}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default function IntelHub() {
    const [activeTab, setActiveTab] = useState('reports')
    const [search, setSearch] = useState('')
    const [activityFilter, setActivityFilter] = useState('all')
    const navigate = useNavigate()

    const filtered = INTEL_REPORTS.filter(r => {
        if (activityFilter !== 'all' && r.activity_status !== activityFilter) return false
        if (search) {
            const q = search.toLowerCase()
            return (r.title + r.threat_actor + r.summary + r.tags.join(' ')).toLowerCase().includes(q)
        }
        return true
    })

    return (
        <div style={{ maxWidth: '1400px' }}>
            <div style={{ marginBottom: '20px' }}>
                <h1 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>Intel Hub</h1>
                <p style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', margin: '4px 0 0' }}>Threat intelligence reports and IOC sweep management</p>
            </div>

            {/* Nav Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border-strong)', marginBottom: '20px' }}>
                {[['reports', 'Intelligence Reports'], ['sweeps', 'IOC Sweeps']].map(([id, label]) => (
                    <button key={id} onClick={() => setActiveTab(id)} style={{
                        background: 'none', border: 'none', cursor: 'pointer', padding: '10px 20px',
                        fontSize: '13px', fontWeight: activeTab === id ? 700 : 400,
                        color: activeTab === id ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                        borderBottom: activeTab === id ? '2px solid var(--color-accent)' : '2px solid transparent',
                        marginBottom: '-1px',
                    }}>{label}</button>
                ))}
            </div>

            {activeTab === 'reports' && (
                <>
                    {/* Filters */}
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', alignItems: 'center' }}>
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search reports, actors, tags..."
                            style={{
                                width: '280px', background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)',
                                borderRadius: '6px', padding: '7px 12px', fontSize: '12px', color: 'var(--color-text-primary)', outline: 'none',
                            }}
                        />
                        <div style={{ display: 'flex', gap: '6px' }}>
                            {[['all', 'All'], ['active', '🔴 Active'], ['monitoring', '🟡 Monitoring'], ['historical', '⚫ Historical']].map(([val, label]) => (
                                <button key={val} onClick={() => setActivityFilter(val)} style={{
                                    background: activityFilter === val ? 'rgba(107,154,184,0.12)' : 'var(--color-surface)',
                                    border: `1px solid ${activityFilter === val ? 'rgba(107,154,184,0.4)' : 'var(--color-border-soft)'}`,
                                    borderRadius: '4px', padding: '5px 12px', fontSize: '11px', fontWeight: 600,
                                    color: activityFilter === val ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                                    cursor: 'pointer',
                                }}>{label}</button>
                            ))}
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginLeft: 'auto' }}>{filtered.length} reports</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        {filtered.map(report => (
                            <IntelCard key={report.id} report={report} onClick={() => navigate(`/intel/${report.id}`)} />
                        ))}
                    </div>
                </>
            )}

            {activeTab === 'sweeps' && <SweepManager />}
        </div>
    )
}
