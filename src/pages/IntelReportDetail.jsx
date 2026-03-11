import { useParams, useNavigate } from 'react-router-dom'
import { INTEL_REPORTS } from '../data/intel'
import { TLPBadge, SeverityBadge, MitrePill } from '../components/ui/Badge'
import { useNavigate as useNav } from 'react-router-dom'

function ActivityStatus({ status }) {
    const MAP = {
        active: { color: '#b86b6b', dot: '🔴', label: 'Actively Exploited' },
        monitoring: { color: '#c8a840', dot: '🟡', label: 'Monitoring' },
        historical: { color: '#808080', dot: '⚫', label: 'Historical' },
    }
    const s = MAP[status] || MAP.historical
    return <span style={{ fontSize: '12px', color: s.color, fontWeight: 600 }}>{s.dot} {s.label}</span>
}

export default function IntelReportDetail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const report = INTEL_REPORTS.find(r => r.id === id)

    if (!report) return <div style={{ color: 'var(--color-text-secondary)', padding: '40px', textAlign: 'center' }}>Report not found</div>

    const allIOCs = [
        ...(report.iocs.ips || []).map(v => ({ type: 'IP', value: v, color: '#b86b6b' })),
        ...(report.iocs.domains || []).map(v => ({ type: 'DOMAIN', value: v, color: '#c8a840' })),
        ...(report.iocs.hashes || []).map(v => ({ type: 'HASH', value: v, color: '#bc8cff' })),
    ]

    const card = (children) => (
        <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '20px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
            {children}
        </div>
    )

    const sectionTitle = (title) => (
        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '14px', paddingBottom: '8px', borderBottom: '1px solid var(--color-border-soft)' }}>{title}</div>
    )

    return (
        <div style={{ maxWidth: '1100px' }}>
            {/* Back */}
            <button onClick={() => navigate('/intel')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-accent)', fontSize: '12px', marginBottom: '16px', padding: 0, display: 'flex', alignItems: 'center', gap: '4px' }}>
                ← Back to Intel Hub
            </button>

            {/* Header */}
            {card(
                <>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <TLPBadge tlp={report.tlp} />
                        <SeverityBadge severity={report.severity} />
                        <ActivityStatus status={report.activity_status} />
                    </div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-text-primary)', margin: '0 0 8px' }}>{report.title}</h1>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginBottom: '16px' }}>{report.threat_category}</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1px', background: 'var(--color-border-soft)', border: '1px solid var(--color-border-soft)', borderRadius: '4px', overflow: 'hidden' }}>
                        {[
                            ['Threat Actor', report.threat_actor || 'Multiple / Unknown'],
                            ['First Observed', new Date(report.first_observed).toLocaleDateString()],
                            ['Date Evaluated', new Date(report.date_evaluated).toLocaleDateString()],
                            ['Source', report.source_platform],
                            ['Platforms', report.platforms.join(', ')],
                        ].map(([label, value]) => (
                            <div key={label} style={{ background: 'var(--color-recessed)', padding: '12px 14px' }}>
                                <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>{label}</div>
                                <div style={{ fontSize: '12px', color: 'var(--color-text-primary)', fontWeight: 500 }}>{value}</div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Summary */}
            {card(
                <>
                    {sectionTitle('Intelligence Summary')}
                    <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.75, margin: 0 }}>{report.summary}</p>
                </>
            )}

            {/* IOC Summary */}
            {allIOCs.length > 0 && card(
                <>
                    {sectionTitle(`IOC Summary — ${allIOCs.length} Indicators`)}
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: 'var(--color-recessed)' }}>
                            <tr>
                                {['Type', 'Indicator', 'Actions'].map(h => (
                                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-tertiary)', borderBottom: '1px solid var(--color-border-strong)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {allIOCs.map((ioc, i) => (
                                <tr key={i} className="table-row-hover">
                                    <td style={{ padding: '8px 12px', borderBottom: '1px solid var(--color-border-soft)' }}>
                                        <span style={{ fontSize: '10px', fontWeight: 700, color: ioc.color }}>{ioc.type}</span>
                                    </td>
                                    <td style={{ padding: '8px 12px', borderBottom: '1px solid var(--color-border-soft)' }}>
                                        <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-text-secondary)', wordBreak: 'break-all' }}>{ioc.value}</span>
                                    </td>
                                    <td style={{ padding: '8px 12px', borderBottom: '1px solid var(--color-border-soft)' }}>
                                        <button onClick={() => navigate(`/alerts?ioc=${encodeURIComponent(ioc.value)}`)} style={{
                                            background: 'rgba(107,154,184,0.1)', border: '1px solid rgba(107,154,184,0.3)', borderRadius: '4px',
                                            padding: '3px 8px', fontSize: '11px', color: '#6b9ab8', cursor: 'pointer',
                                        }}>Search Alerts</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </>
            )}

            {/* MITRE Techniques */}
            {report.mitre_techniques?.length > 0 && card(
                <>
                    {sectionTitle('MITRE ATT&CK Techniques')}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {report.mitre_techniques.map(t => <MitrePill key={t} technique={t} />)}
                    </div>
                </>
            )}

            {/* Related + Actions */}
            {card(
                <>
                    {sectionTitle('Actions')}
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button onClick={() => navigate('/hunts?new=true')} style={{
                            background: 'rgba(107,154,107,0.12)', border: '1px solid rgba(107,154,107,0.4)', borderRadius: '4px',
                            padding: '8px 16px', fontSize: '12px', fontWeight: 600, color: '#6b9a6b', cursor: 'pointer',
                        }}>🔍 Generate Hunt Proposal</button>
                        <button style={{
                            background: 'rgba(107,154,184,0.1)', border: '1px solid rgba(107,154,184,0.3)', borderRadius: '4px',
                            padding: '8px 16px', fontSize: '12px', fontWeight: 600, color: '#6b9ab8', cursor: 'pointer',
                        }}>🎯 Trigger IOC Sweep</button>
                    </div>
                    {report.related_alerts?.length > 0 && (
                        <div style={{ marginTop: '12px' }}>
                            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                                Related alerts: <span style={{ color: 'var(--color-accent)', fontWeight: 600, cursor: 'pointer' }} onClick={() => navigate('/alerts')}>{report.related_alerts.length} alerts →</span>
                            </span>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
