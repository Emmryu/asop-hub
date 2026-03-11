import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HUNT_PROPOSALS } from '../data/hunts'
import { HuntStatusBadge, SeverityBadge } from '../components/ui/Badge'

function relTime(ts) {
    if (!ts) return '—'
    const d = Math.floor((Date.now() - new Date(ts).getTime()) / 86400000)
    if (d < 1) return 'Today'
    if (d < 7) return `${d}d ago`
    return new Date(ts).toLocaleDateString()
}

const THREAT_LEVEL_COLOR = { critical: '#b86b6b', high: '#b89a6b', medium: '#c8a840', low: '#6b9ab8' }

export default function HuntHub() {
    const [activeTab, setActiveTab] = useState('proposals')
    const [statusFilter, setStatusFilter] = useState('all')
    const navigate = useNavigate()

    const filtered = HUNT_PROPOSALS.filter(h => statusFilter === 'all' || h.status === statusFilter)

    return (
        <div style={{ maxWidth: '1300px' }}>
            <div style={{ marginBottom: '20px' }}>
                <h1 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>Threat Hunt Hub</h1>
                <p style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', margin: '4px 0 0' }}>AI-generated hunt proposals, execution management, and results</p>
            </div>

            {/* Nav Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border-strong)', marginBottom: '20px' }}>
                {[['proposals', 'Hunt Proposals'], ['executions', 'Execution Results']].map(([id, label]) => (
                    <button key={id} onClick={() => setActiveTab(id)} style={{
                        background: 'none', border: 'none', cursor: 'pointer', padding: '10px 20px',
                        fontSize: '13px', fontWeight: activeTab === id ? 700 : 400,
                        color: activeTab === id ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                        borderBottom: activeTab === id ? '2px solid var(--color-accent)' : '2px solid transparent',
                        marginBottom: '-1px',
                    }}>{label}</button>
                ))}
            </div>

            {activeTab === 'proposals' && (
                <>
                    {/* Status Filter */}
                    <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
                        {[['all', 'All'], ['proposed', 'Proposed'], ['approved', 'Approved'], ['running', 'Running'], ['completed', 'Completed'], ['rejected', 'Rejected']].map(([val, label]) => (
                            <button key={val} onClick={() => setStatusFilter(val)} style={{
                                background: statusFilter === val ? 'rgba(107,154,184,0.12)' : 'var(--color-surface)',
                                border: `1px solid ${statusFilter === val ? 'rgba(107,154,184,0.4)' : 'var(--color-border-soft)'}`,
                                borderRadius: '4px', padding: '5px 12px', fontSize: '11px', fontWeight: 600,
                                color: statusFilter === val ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                                cursor: 'pointer',
                            }}>{label}</button>
                        ))}
                        <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginLeft: 'auto', alignSelf: 'center' }}>{filtered.length} proposals</span>
                    </div>

                    <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ background: 'var(--color-recessed)' }}>
                                <tr>
                                    {['ID', 'Hunt Title', 'Threat Name', 'Type', 'Threat Level', 'Trailheads', 'Status', 'Created', 'Actions'].map(h => (
                                        <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-tertiary)', borderBottom: '1px solid var(--color-border-strong)' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(hunt => (
                                    <tr key={hunt.id} className="table-row-hover" onClick={() => navigate(`/hunts/${hunt.id}`)}>
                                        <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', fontSize: '11px', fontFamily: 'JetBrains Mono', color: 'var(--color-text-tertiary)' }}>{hunt.proposal_id}</td>
                                        <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', maxWidth: '260px' }}>
                                            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{hunt.title}</div>
                                        </td>
                                        <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', fontSize: '12px', color: 'var(--color-accent-tan)', whiteSpace: 'nowrap' }}>{hunt.threat_name}</td>
                                        <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', fontSize: '11px', color: 'var(--color-text-secondary)', textTransform: 'capitalize' }}>{hunt.hunt_type}</td>
                                        <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)' }}>
                                            <span style={{ fontSize: '12px', fontWeight: 700, color: THREAT_LEVEL_COLOR[hunt.threat_level] || '#b0b0b0', textTransform: 'capitalize' }}>{hunt.threat_level}</span>
                                        </td>
                                        <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', fontSize: '12px', color: 'var(--color-text-secondary)', textAlign: 'center' }}>{hunt.trailheads.length}</td>
                                        <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)' }}><HuntStatusBadge status={hunt.status} /></td>
                                        <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)', fontSize: '11px', color: 'var(--color-text-tertiary)', fontFamily: 'JetBrains Mono' }}>{relTime(hunt.created_at)}</td>
                                        <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-soft)' }} onClick={e => e.stopPropagation()}>
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <button onClick={() => navigate(`/hunts/${hunt.id}`)} style={{
                                                    background: 'rgba(107,154,184,0.1)', border: '1px solid rgba(107,154,184,0.3)', borderRadius: '4px',
                                                    padding: '4px 8px', fontSize: '11px', color: '#6b9ab8', cursor: 'pointer',
                                                }}>View</button>
                                                {hunt.execution_id && (
                                                    <button onClick={() => navigate(`/hunts/exec/${hunt.execution_id}`)} style={{
                                                        background: 'rgba(107,154,107,0.1)', border: '1px solid rgba(107,154,107,0.3)', borderRadius: '4px',
                                                        padding: '4px 8px', fontSize: '11px', color: '#6b9a6b', cursor: 'pointer',
                                                    }}>Results</button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {activeTab === 'executions' && (
                <div>
                    <div style={{ display: 'grid', gap: '16px' }}>
                        {['e001', 'e002'].map(exid => {
                            const hunt = HUNT_PROPOSALS.find(h => h.execution_id === exid)
                            if (!hunt) return null
                            return (
                                <div key={exid} onClick={() => navigate(`/hunts/exec/${exid}`)} style={{
                                    background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)',
                                    borderRadius: '6px', padding: '16px', cursor: 'pointer',
                                    transition: 'border-color 150ms ease', boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                                }}
                                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-accent)'}
                                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--color-border-soft)'}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>{exid.toUpperCase()}</div>
                                            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '6px' }}>{hunt.title}</div>
                                            <HuntStatusBadge status={hunt.status} />
                                        </div>
                                        <span style={{ fontSize: '12px', color: 'var(--color-accent)', fontWeight: 600 }}>View Results →</span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}
