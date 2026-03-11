import { SeverityBadge, PriorityBadge, StatusBadge, VerdictBadge, ConfidenceBar, MitrePill, SourceIcon } from '../ui/Badge'

const VERDICT_BANNER = {
    true_positive_malicious: { bg: 'rgba(248,81,73,0.1)', border: '#f85149', color: '#f85149' },
    true_positive_suspicious: { bg: 'rgba(210,153,34,0.1)', border: '#d29922', color: '#d29922' },
    false_positive: { bg: 'rgba(63,185,80,0.1)', border: '#3fb950', color: '#3fb950' },
    benign: { bg: 'rgba(63,185,80,0.07)', border: '#3fb950', color: '#3fb950' },
    undetermined: { bg: 'rgba(139,148,158,0.1)', border: '#8b949e', color: '#8b949e' },
}

const VERDICT_LABELS = {
    true_positive_malicious: 'True Positive — Malicious',
    true_positive_suspicious: 'True Positive — Suspicious',
    false_positive: 'False Positive',
    benign: 'Benign',
    undetermined: 'Undetermined',
}

function Row({ label, value, mono }) {
    return (
        <div style={{ display: 'flex', padding: '5px 0', borderBottom: '1px solid var(--color-border-soft)' }}>
            <div style={{ width: '140px', flexShrink: 0, fontSize: '11px', color: 'var(--color-text-tertiary)', fontWeight: 500 }}>{label}</div>
            <div style={{ flex: 1, fontSize: '12px', color: 'var(--color-text-secondary)', fontFamily: mono ? 'JetBrains Mono, monospace' : undefined, wordBreak: 'break-all' }}>
                {value || <span style={{ color: 'var(--color-text-tertiary)' }}>—</span>}
            </div>
        </div>
    )
}

function Card({ children }) {
    return (
        <div style={{ background: 'var(--color-recessed)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '14px' }}>
            {children}
        </div>
    )
}

function SubTitle({ label }) {
    return <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-accent)', marginBottom: '10px' }}>{label}</div>
}

export default function AlertTabOverview({ alert }) {
    const vc = VERDICT_BANNER[alert.ai_verdict] || VERDICT_BANNER.undetermined

    return (
        <div style={{ padding: '16px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Verdict Banner */}
            <div style={{ background: vc.bg, borderLeft: `3px solid ${vc.border}`, borderRadius: '4px', padding: '12px 14px' }}>
                <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>AI Verdict</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: vc.color, marginBottom: '8px' }}>{VERDICT_LABELS[alert.ai_verdict]}</div>
                <ConfidenceBar value={alert.ai_confidence} />
                <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', marginTop: '6px' }}>SOP: {alert.sop_reference}</div>
            </div>

            {/* AI Summary */}
            <Card>
                <SubTitle label="AI Summary" />
                <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.7, margin: 0 }}>{alert.ai_summary}</p>
            </Card>

            {/* AI Determination */}
            <Card>
                <SubTitle label="AI Determination" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '10px' }}>
                    <div>
                        <Row label="Verdict" value={VERDICT_LABELS[alert.ai_verdict]} />
                        <Row label="Confidence" value={`${Math.round(alert.ai_confidence * 100)}%`} />
                        <Row label="Analyst Required" value={alert.ai_confidence < 0.9 ? <span style={{ color: '#d29922', fontWeight: 600 }}>YES — Below 0.90 threshold</span> : <span style={{ color: '#3fb950' }}>No</span>} />
                        <Row label="SOP Reference" value={alert.sop_reference} mono />
                    </div>
                    <div>
                        <Row label="Priority" value={alert.priority} />
                        <Row label="Priority Basis" value={`${alert.severity} severity × asset criticality`} />
                        <Row label="Related Alerts" value={
                            <span style={{ color: alert.related_alerts_count > 5 ? '#f85149' : 'var(--color-text-secondary)', fontWeight: alert.related_alerts_count > 5 ? 700 : 400 }}>
                                {alert.related_alerts_count} alerts
                            </span>
                        } />
                        <Row label="FP Pattern" value={<span style={{ color: '#3fb950' }}>None identified</span>} />
                    </div>
                </div>
                {alert.ai_confidence < 0.9 && (
                    <div style={{ background: 'rgba(210,153,34,0.08)', borderLeft: '3px solid #d29922', borderRadius: '4px', padding: '8px 12px', fontSize: '12px', color: '#d29922' }}>
                        ⚠ Confidence {Math.round(alert.ai_confidence * 100)}% is below the 0.90 automated response threshold. Analyst verification required before containment actions.
                    </div>
                )}
            </Card>

            {/* Asset + User */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Card>
                    <SubTitle label="Asset Details" />
                    <Row label="Hostname" value={alert.hostname} mono />
                    <Row label="Local IP" value={alert.ip_local} mono />
                    <Row label="External IP" value={alert.ip_external} mono />
                    <Row label="OS" value={alert.os_version} />
                    <Row label="Endpoint Status" value={alert.endpoint_status &&
                        <span style={{ color: alert.endpoint_status === 'online' ? '#3fb950' : alert.endpoint_status === 'offline' ? '#d29922' : '#f85149', fontWeight: 600, textTransform: 'uppercase' }}>
                            {alert.endpoint_status}
                        </span>
                    } />
                </Card>
                <Card>
                    <SubTitle label="User Details" />
                    <Row label="Username" value={alert.username} mono />
                    <Row label="Privilege" value={alert.user_privilege} />
                    <Row label="Logged In" value={<span style={{ color: '#f85149', fontWeight: 600 }}>YES — active session</span>} />
                    <Row label="Related Alerts" value={
                        <span style={{ color: alert.related_alerts_count > 5 ? '#f85149' : 'inherit', fontWeight: alert.related_alerts_count > 5 ? 700 : 400 }}>
                            {alert.related_alerts_count}
                        </span>
                    } />
                </Card>
            </div>

            {/* Determination Detail */}
            <Card>
                <SubTitle label="Determination Detail" />
                {alert.ai_reasoning && (
                    <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-text-tertiary)', marginBottom: '5px' }}>Reasoning</div>
                        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.7, margin: 0 }}>{alert.ai_reasoning}</p>
                    </div>
                )}
                {alert.ai_evidence?.length > 0 && (
                    <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-text-tertiary)', marginBottom: '6px' }}>Supporting Evidence</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            {alert.ai_evidence.map((ev, i) => (
                                <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '5px 8px', background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '4px' }}>
                                    <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--color-accent)', marginTop: '2px', flexShrink: 0 }}>▸</span>
                                    <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{ev}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {alert.ai_trigger_assessment && (
                    <div>
                        <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-text-tertiary)', marginBottom: '5px' }}>Trigger Assessment</div>
                        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.7, margin: 0 }}>{alert.ai_trigger_assessment}</p>
                    </div>
                )}
                {!alert.ai_reasoning && !alert.ai_evidence && !alert.ai_trigger_assessment && (
                    <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', margin: 0 }}>No detailed determination data available for this alert.</p>
                )}
            </Card>

            {/* IOCs */}
            {(alert.iocs?.ips?.length > 0 || alert.iocs?.hashes?.length > 0 || alert.iocs?.domains?.length > 0) && (
                <Card>
                    <SubTitle label="Indicators of Compromise" />
                    {alert.iocs.ips?.map(ip => (
                        <div key={ip} style={{ display: 'flex', gap: '8px', padding: '4px 0', borderBottom: '1px solid var(--color-border-soft)', alignItems: 'center' }}>
                            <span style={{ fontSize: '9px', fontWeight: 700, color: '#f85149', width: '44px', flexShrink: 0 }}>IP</span>
                            <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: 'var(--color-text-secondary)' }}>{ip}</span>
                        </div>
                    ))}
                    {alert.iocs.domains?.map(d => (
                        <div key={d} style={{ display: 'flex', gap: '8px', padding: '4px 0', borderBottom: '1px solid var(--color-border-soft)', alignItems: 'center' }}>
                            <span style={{ fontSize: '9px', fontWeight: 700, color: '#d29922', width: '44px', flexShrink: 0 }}>DOMAIN</span>
                            <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono', color: 'var(--color-text-secondary)' }}>{d}</span>
                        </div>
                    ))}
                    {alert.iocs.hashes?.map(h => (
                        <div key={h} style={{ display: 'flex', gap: '8px', padding: '4px 0', borderBottom: '1px solid var(--color-border-soft)', alignItems: 'flex-start' }}>
                            <span style={{ fontSize: '9px', fontWeight: 700, color: '#bc8cff', width: '44px', flexShrink: 0, marginTop: '2px' }}>SHA256</span>
                            <span style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: 'var(--color-text-secondary)', wordBreak: 'break-all', flex: 1 }}>{h}</span>
                        </div>
                    ))}
                </Card>
            )}
        </div>
    )
}
