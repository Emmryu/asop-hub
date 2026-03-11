import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { HUNT_EXECUTIONS, HUNT_PROPOSALS } from '../data/hunts'
import { HuntStatusBadge } from '../components/ui/Badge'

const STATUS_CFG = {
    confirmed_hit: { label: '🔴 Confirmed Hit', color: '#f85149', bg: 'rgba(248,81,73,0.1)', border: 'rgba(248,81,73,0.3)' },
    investigate: { label: '🟠 Investigate', color: '#d29922', bg: 'rgba(210,153,34,0.1)', border: 'rgba(210,153,34,0.3)' },
    no_hit: { label: '🟢 No Hit', color: '#3fb950', bg: 'rgba(63,185,80,0.1)', border: 'rgba(63,185,80,0.3)' },
    api_unavailable: { label: '⚫ API Unavail.', color: '#8b949e', bg: 'rgba(100,100,100,0.1)', border: 'rgba(100,100,100,0.3)' },
}
const SEV_CFG = {
    Critical: { color: '#f85149', bg: 'rgba(248,81,73,0.15)' },
    High: { color: '#d29922', bg: 'rgba(210,153,34,0.15)' },
    Medium: { color: '#6b9ab8', bg: 'rgba(107,154,184,0.15)' },
    Low: { color: '#3fb950', bg: 'rgba(63,185,80,0.15)' },
}

function THResultCard({ tr }) {
    const [exp, setExp] = useState(tr.status === 'confirmed_hit' || tr.status === 'investigate')
    const sc = STATUS_CFG[tr.status] || STATUS_CFG.no_hit
    const leftColor = sc.color

    return (
        <div style={{ border: `1px solid var(--color-border-soft)`, borderLeft: `4px solid ${leftColor}`, borderRadius: '6px', marginBottom: '12px', overflow: 'hidden' }}>
            {/* Header */}
            <div onClick={() => setExp(e => !e)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'var(--color-recessed)', cursor: 'pointer', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                    <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: sc.bg, border: `1px solid ${sc.border}`, color: sc.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 800, flexShrink: 0 }}>
                        {tr.id?.replace('TH-4.', '')}
                    </span>
                    <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{tr.title}</div>
                        <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', marginTop: '1px', fontFamily: 'JetBrains Mono' }}>{tr.mitre}</div>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    {tr.hits > 0 && <span style={{ fontSize: '18px', fontWeight: 900, color: leftColor }}>{tr.hits}</span>}
                    <span style={{ fontSize: '11px', fontWeight: 700, color: sc.color, background: sc.bg, border: `1px solid ${sc.border}`, borderRadius: '20px', padding: '3px 10px' }}>{sc.label}</span>
                    <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>{exp ? '▲' : '▼'}</span>
                </div>
            </div>
            {/* Body */}
            {exp && (
                <div style={{ padding: '14px' }}>
                    {tr.hosts?.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '10px' }}>
                            <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', fontWeight: 600, alignSelf: 'center' }}>AFFECTED HOSTS</span>
                            {tr.hosts.map(h => (
                                <span key={h} style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#d29922', background: 'rgba(210,153,34,0.1)', border: '1px solid rgba(210,153,34,0.25)', borderRadius: '3px', padding: '2px 7px' }}>{h}</span>
                            ))}
                        </div>
                    )}
                    <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.75, margin: '0 0 10px', whiteSpace: 'pre-line' }}>{tr.finding}</p>
                    {/* Alert table if present */}
                    {tr.alert_table?.length > 0 && (
                        <div style={{ overflow: 'auto', marginTop: '8px' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                                <thead>
                                    <tr style={{ background: 'var(--color-recessed)' }}>
                                        {Object.keys(tr.alert_table[0]).map(k => (
                                            <th key={k} style={{ padding: '7px 10px', textAlign: 'left', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-tertiary)', borderBottom: '1px solid var(--color-border-soft)', whiteSpace: 'nowrap' }}>{k}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {tr.alert_table.map((row, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--color-border-soft)' }}>
                                            {Object.entries(row).map(([k, v]) => {
                                                const isSev = k === 'severity' || k === 'Severity'
                                                const sc2 = isSev ? (SEV_CFG[v] || SEV_CFG['Low']) : null
                                                return (
                                                    <td key={k} style={{ padding: '7px 10px', fontFamily: 'JetBrains Mono', color: 'var(--color-text-secondary)', whiteSpace: k === 'timestamp' || k === 'date' || k === 'count' ? 'nowrap' : 'normal' }}>
                                                        {isSev
                                                            ? <span style={{ padding: '2px 7px', borderRadius: '3px', background: sc2.bg, color: sc2.color, fontWeight: 700, fontSize: '10px' }}>{v}</span>
                                                            : v}
                                                    </td>
                                                )
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default function HuntResults() {
    const { id } = useParams()
    const navigate = useNavigate()
    const exec = HUNT_EXECUTIONS.find(e => e.id === id)
    const proposal = exec ? HUNT_PROPOSALS.find(h => h.execution_id === id) : null
    if (!exec || !proposal) return <div style={{ color: 'var(--color-text-secondary)', textAlign: 'center', padding: '40px' }}>Execution not found</div>

    const card = (children) => (
        <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '20px', marginBottom: '16px' }}>{children}</div>
    )
    const sec = (title, sub) => (
        <div style={{ marginBottom: '14px', paddingBottom: '8px', borderBottom: '1px solid var(--color-border-soft)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{title}</div>
            {sub && <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>{sub}</div>}
        </div>
    )

    const statCards = [
        { label: 'Total Hits', value: exec.total_hits, color: '#6b9ab8' },
        { label: '🔴 Confirmed', value: exec.confirmed_hits, color: '#f85149' },
        { label: '🟠 Investigate', value: exec.investigate_count, color: '#d29922' },
        { label: '🟢 No Hits', value: exec.no_hits_count, color: '#3fb950' },
        { label: '⚫ API Unavail', value: exec.unavailable_count, color: '#8b949e' },
    ]

    return (
        <div style={{ maxWidth: '1040px' }}>
            <button onClick={() => navigate('/hunts')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-accent)', fontSize: '12px', marginBottom: '16px', padding: 0 }}>← Back to Threat Hunt Hub</button>

            {/* Header */}
            {card(<>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px' }}>
                    <HuntStatusBadge status={exec.status} />
                    <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: 'var(--color-text-tertiary)' }}>{exec.execution_id}</span>
                </div>
                <h1 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 6px' }}>{proposal.title}</h1>
                <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginBottom: '14px' }}>
                    Executed by: <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{exec.executed_by}</span> · Started: {new Date(exec.started_at).toLocaleString()} · Completed: {new Date(exec.completed_at).toLocaleString()}
                </div>
                {exec.data_sources_used?.length > 0 && (
                    <div style={{ marginBottom: '12px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', fontWeight: 600, alignSelf: 'center' }}>DATA SOURCES</span>
                        {exec.data_sources_used.map(ds => (
                            <span key={ds} style={{ fontSize: '10px', color: '#6b9ab8', background: 'rgba(107,154,184,0.1)', border: '1px solid rgba(107,154,184,0.25)', borderRadius: '3px', padding: '2px 8px' }}>{ds}</span>
                        ))}
                    </div>
                )}
                {/* Stats */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {statCards.map(({ label, value, color }) => (
                        <div key={label} style={{ flex: 1, minWidth: '80px', background: 'var(--color-recessed)', borderRadius: '5px', padding: '12px', textAlign: 'center', borderTop: `3px solid ${color}` }}>
                            <div style={{ fontSize: '26px', fontWeight: 900, color }}>{value}</div>
                            <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>{label}</div>
                        </div>
                    ))}
                </div>
            </>)}

            {/* Executive Summary */}
            {card(<>
                {sec('Executive Summary')}
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.75, margin: '0 0 12px' }}>{exec.executive_summary}</p>
                {exec.priority_finding && (
                    <div style={{ background: 'rgba(248,81,73,0.07)', borderLeft: '3px solid #f85149', padding: '10px 14px', borderRadius: '4px', marginBottom: '10px' }}>
                        <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: '#f85149', marginBottom: '4px' }}>🔴 Priority Finding</div>
                        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.65 }}>{exec.priority_finding}</p>
                    </div>
                )}
                {exec.api_note && (
                    <div style={{ background: 'rgba(100,100,100,0.07)', borderLeft: '3px solid #8b949e', padding: '10px 14px', borderRadius: '4px' }}>
                        <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: '#8b949e', marginBottom: '4px' }}>⚫ API Availability Note</div>
                        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.65 }}>{exec.api_note}</p>
                    </div>
                )}
            </>)}

            {/* Affected Hosts */}
            {exec.affected_hosts?.length > 0 && card(<>
                {sec('Affected Hosts')}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {exec.affected_hosts.map(h => (
                        <span key={h} style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#d29922', background: 'rgba(210,153,34,0.1)', border: '1px solid rgba(210,153,34,0.25)', borderRadius: '4px', padding: '4px 10px' }}>{h}</span>
                    ))}
                </div>
            </>)}

            {/* Trailhead Results */}
            {card(<>
                {sec('Trailhead Results', `${exec.trailhead_results?.length} trailheads — red/orange expand by default`)}
                {exec.trailhead_results?.map(tr => <THResultCard key={tr.id} tr={tr} />)}
            </>)}

            {/* Recommendations */}
            {exec.recommendations?.length > 0 && card(<>
                {sec('Recommendations')}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {exec.recommendations.map((r, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', background: 'var(--color-recessed)', borderRadius: '5px', padding: '10px 14px' }}>
                            <span style={{ fontSize: '12px', fontWeight: 800, color: r.priority <= 2 ? '#f85149' : r.priority <= 4 ? '#d29922' : '#6b9ab8', minWidth: '20px', textAlign: 'center', flexShrink: 0 }}>{r.priority}</span>
                            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{r.action}</span>
                        </div>
                    ))}
                </div>
            </>)}
        </div>
    )
}
