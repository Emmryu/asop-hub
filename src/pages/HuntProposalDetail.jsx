import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { HUNT_PROPOSALS } from '../data/hunts'
import { HuntStatusBadge, MitrePill } from '../components/ui/Badge'

const THREAT_COLOR = { critical: '#f85149', high: '#d29922', medium: '#e3b341', low: '#6b9ab8' }
const DOMAIN_COLOR = { endpoint: '#f85149', network: '#6b9ab8', identity: '#bc8cff', cloud: '#3fb950' }

function QueryBlock({ label, code }) {
    const [copied, setCopied] = useState(false)
    const copy = () => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000) }
    return (
        <div style={{ marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--color-bg-base)', borderRadius: '4px 4px 0 0', padding: '5px 10px', borderBottom: '1px solid var(--color-border-soft)' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-text-tertiary)' }}>{label}</span>
                <button onClick={copy} style={{ background: 'none', border: '1px solid var(--color-border-strong)', borderRadius: '3px', padding: '2px 7px', fontSize: '10px', color: 'var(--color-text-tertiary)', cursor: 'pointer' }}>{copied ? '✓ Copied' : 'Copy'}</button>
            </div>
            <pre style={{ background: 'var(--color-bg-base)', border: '1px solid var(--color-border-soft)', borderTop: 'none', borderRadius: '0 0 4px 4px', padding: '10px 12px', fontSize: '11px', fontFamily: 'JetBrains Mono', color: '#e3b341', margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all', overflowX: 'auto' }}>{code}</pre>
        </div>
    )
}

function TrailheadRow({ th }) {
    const [expanded, setExpanded] = useState(false)
    const dc = DOMAIN_COLOR[th.domain] || '#8b949e'
    return (
        <div style={{ borderBottom: '1px solid var(--color-border-soft)' }}>
            <div onClick={() => setExpanded(e => !e)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(107,154,184,0.04)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <span style={{ fontSize: '10px', fontWeight: 700, fontFamily: 'JetBrains Mono', color: dc, background: `${dc}15`, border: `1px solid ${dc}35`, borderRadius: '3px', padding: '2px 6px', flexShrink: 0 }}>{th.id}</span>
                <span style={{ flex: 1, fontSize: '12px', fontWeight: 600, color: 'var(--color-text-primary)' }}>{th.title}</span>
                <span style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: dc, background: `${dc}15`, border: `1px solid ${dc}30`, borderRadius: '3px', padding: '2px 7px', flexShrink: 0 }}>{th.domain}</span>
                <span style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#bc8cff', background: 'rgba(188,140,255,0.1)', border: '1px solid rgba(188,140,255,0.25)', borderRadius: '3px', padding: '2px 6px', flexShrink: 0 }}>{th.mitre}</span>
                <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px', flexShrink: 0 }}>{expanded ? '▲' : '▼'}</span>
            </div>
            {expanded && (
                <div style={{ padding: '4px 14px 14px', background: 'var(--color-recessed)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                        <div>
                            <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>Tactic</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{th.tactic || '—'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>Required Logs</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{th.required_logs || th.data_source}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>Objective</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{th.objective || th.rationale}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: '#d29922', marginBottom: '4px' }}>False Positive Guidance</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{th.false_positives}</div>
                        </div>
                    </div>
                    {th.query_cs && <QueryBlock label="CrowdStrike Falcon — Event Search" code={th.query_cs} />}
                    {th.query_secops && <QueryBlock label="Google SecOps UDM" code={th.query_secops} />}
                    {!th.query_cs && th.query && <QueryBlock label="Query" code={th.query} />}
                </div>
            )}
        </div>
    )
}

export default function HuntProposalDetail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const hunt = HUNT_PROPOSALS.find(h => h.id === id)
    const [feedback, setFeedback] = useState(null)
    if (!hunt) return <div style={{ color: 'var(--color-text-secondary)', textAlign: 'center', padding: '40px' }}>Proposal not found</div>

    const card = (children) => (
        <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '20px', marginBottom: '16px' }}>
            {children}
        </div>
    )
    const sec = (title, sub) => (
        <div style={{ marginBottom: '14px', paddingBottom: '8px', borderBottom: '1px solid var(--color-border-soft)' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{title}</div>
            {sub && <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>{sub}</div>}
        </div>
    )

    return (
        <div style={{ maxWidth: '1040px' }}>
            <button onClick={() => navigate('/hunts')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-accent)', fontSize: '12px', marginBottom: '16px', padding: 0 }}>← Back to Threat Hunt Hub</button>

            {/* Header */}
            {card(<>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap' }}>
                    <HuntStatusBadge status={hunt.status} />
                    <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: 'var(--color-text-tertiary)' }}>{hunt.proposal_id}</span>
                    <span style={{ fontSize: '12px', color: THREAT_COLOR[hunt.threat_level], fontWeight: 700 }}>● Threat Level: {hunt.threat_level?.toUpperCase()}</span>
                    <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>TC: {hunt.tc_id}</span>
                </div>
                <h1 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 6px' }}>{hunt.title}</h1>
                <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginBottom: '14px' }}>
                    Threat: <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>{hunt.threat_name}</span> · Type: {hunt.hunt_type} · Lookback: {hunt.lookback_days} days
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {hunt.status === 'proposed' && <>
                        <button onClick={() => setFeedback('✓ Approved — queued for execution')} style={{ background: 'rgba(63,185,80,0.1)', border: '1px solid rgba(63,185,80,0.35)', borderRadius: '4px', padding: '7px 16px', fontSize: '12px', fontWeight: 700, color: '#3fb950', cursor: 'pointer' }}>✓ Approve & Queue</button>
                        <button onClick={() => setFeedback('✕ Rejected')} style={{ background: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.3)', borderRadius: '4px', padding: '7px 16px', fontSize: '12px', fontWeight: 700, color: '#f85149', cursor: 'pointer' }}>✕ Reject</button>
                    </>}
                    {hunt.execution_id && (
                        <button onClick={() => navigate(`/hunts/exec/${hunt.execution_id}`)} style={{ background: 'rgba(107,154,184,0.1)', border: '1px solid rgba(107,154,184,0.3)', borderRadius: '4px', padding: '7px 16px', fontSize: '12px', fontWeight: 700, color: '#6b9ab8', cursor: 'pointer' }}>View Execution Results →</button>
                    )}
                </div>
                {feedback && <div style={{ marginTop: '8px', fontSize: '12px', color: feedback.startsWith('✓') ? '#3fb950' : '#f85149', fontWeight: 600 }}>{feedback}</div>}
            </>)}

            {/* Hypothesis */}
            {card(<>
                {sec('Hypothesis')}
                <blockquote style={{ borderLeft: '3px solid var(--color-accent)', margin: 0, paddingLeft: '16px', fontStyle: 'italic', fontSize: '13px', lineHeight: 1.8, color: 'var(--color-text-secondary)' }}>
                    {hunt.hypothesis}
                </blockquote>
            </>)}

            {/* Executive Summary */}
            {card(<>
                {sec('Executive Summary')}
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.75, margin: 0, whiteSpace: 'pre-line' }}>{hunt.executive_summary}</p>
            </>)}

            {/* Scope + MITRE */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                {card(<>
                    {sec('Target Scope')}
                    {Object.entries(hunt.target_scope || {}).map(([k, v]) => (
                        <div key={k} style={{ display: 'flex', padding: '5px 0', borderBottom: '1px solid var(--color-border-soft)' }}>
                            <div style={{ width: '100px', fontSize: '11px', fontWeight: 600, color: 'var(--color-text-tertiary)', textTransform: 'capitalize', flexShrink: 0 }}>{k}</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{v}</div>
                        </div>
                    ))}
                </>)}
                {card(<>
                    {sec('Expected Artifacts')}
                    {Object.entries(hunt.expected_artifacts || {}).filter(([, v]) => v?.length > 0).map(([k, items]) => (
                        <div key={k} style={{ marginBottom: '8px' }}>
                            <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>{k}</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                {items.map(item => (
                                    <span key={item} style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#e3b341', background: 'rgba(227,179,65,0.08)', border: '1px solid rgba(227,179,65,0.2)', borderRadius: '3px', padding: '2px 6px' }}>{item}</span>
                                ))}
                            </div>
                        </div>
                    ))}
                </>)}
            </div>

            {/* MITRE */}
            {card(<>
                {sec('MITRE ATT&CK Coverage', `${hunt.mitre_techniques?.length} techniques`)}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {hunt.mitre_techniques?.map(t => <MitrePill key={t} technique={t} />)}
                </div>
            </>)}

            {/* Trailheads */}
            {card(<>
                {sec('Trailheads (Hunt Logic)', `${hunt.trailheads?.length} detection queries — click to expand`)}
                <div style={{ border: '1px solid var(--color-border-soft)', borderRadius: '4px', overflow: 'hidden' }}>
                    {hunt.trailheads?.map(th => <TrailheadRow key={th.id} th={th} />)}
                </div>
            </>)}

            {/* Success Criteria */}
            {hunt.success_criteria?.length > 0 && card(<>
                {sec('Success Criteria')}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {hunt.success_criteria.map((sc, i) => (
                        <div key={i} style={{ background: 'rgba(63,185,80,0.05)', border: '1px solid rgba(63,185,80,0.2)', borderLeft: '3px solid #3fb950', borderRadius: '4px', padding: '12px 14px' }}>
                            <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: '#3fb950', marginBottom: '5px' }}>{sc.label}</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{sc.value}</div>
                        </div>
                    ))}
                </div>
            </>)}

            {/* FP Guidance + Atomic Tests */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                {card(<>
                    {sec('False Positive Guidance')}
                    <div style={{ background: 'rgba(210,153,34,0.06)', borderLeft: '3px solid #d29922', borderRadius: '4px', padding: '10px 14px' }}>
                        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.7, margin: 0 }}>{hunt.false_positive_guidance}</p>
                    </div>
                </>)}
                {hunt.atomic_tests?.length > 0 && card(<>
                    {sec('Atomic Tests (Validation)')}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {hunt.atomic_tests.map((t, i) => (
                            <pre key={i} style={{ background: 'var(--color-bg-base)', border: '1px solid var(--color-border-soft)', borderRadius: '4px', padding: '8px 10px', fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#6b9ab8', margin: 0, whiteSpace: 'pre-wrap' }}>{t}</pre>
                        ))}
                    </div>
                </>)}
            </div>
        </div>
    )
}
