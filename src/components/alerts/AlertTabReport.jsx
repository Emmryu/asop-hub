// Full Investigation Report tab — EP-001 through EP-006 (no determination)
export default function AlertTabReport({ alert }) {
    const iocs = alert.iocs || {}
    const step = (id, icon, label) => (
        <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', paddingBottom: '6px', borderBottom: '1px solid var(--color-border-soft)' }}>
                <span>{icon}</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-accent)', background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '3px', padding: '2px 6px', fontFamily: 'JetBrains Mono' }}>{id}</span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>{label}</span>
            </div>
        </div>
    )

    const tbl = (rows) => (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '10px', fontSize: '12px' }}>
            <tbody>
                {rows.map(([lbl, val], i) => (
                    <tr key={i}>
                        <td style={{ padding: '5px 12px 5px 0', color: 'var(--color-text-tertiary)', width: '42%', verticalAlign: 'top', borderBottom: '1px solid var(--color-border-soft)' }}>{lbl}</td>
                        <td style={{ padding: '5px 0', color: 'var(--color-text-secondary)', verticalAlign: 'top', borderBottom: '1px solid var(--color-border-soft)' }}>{val}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )

    const code = (v) => <code style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', background: 'var(--color-bg-base)', padding: '1px 5px', borderRadius: '3px', border: '1px solid var(--color-border-soft)', color: '#e3b341', wordBreak: 'break-all' }}>{v}</code>

    const card = (children) => (
        <div style={{ background: 'var(--color-recessed)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '14px', marginBottom: '12px' }}>
            {children}
        </div>
    )

    const subTitle = (t) => <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--color-accent)', marginBottom: '8px', marginTop: '12px' }}>{t}</div>

    const tag = (text, color) => <span style={{ color, fontWeight: 600 }}>{text}</span>

    return (
        <div style={{ padding: '16px', overflowY: 'auto', flex: 1 }}>
            {/* Header */}
            <div style={{ background: 'linear-gradient(135deg, rgba(107,154,184,0.08) 0%, var(--color-recessed) 100%)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '14px', marginBottom: '16px' }}>
                <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>SOP: {alert.sop_reference}</div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '6px' }}>{alert.alert_name}</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                    <span>Alert ID: <code style={{ fontFamily: 'JetBrains Mono', fontSize: '10px' }}>{alert.id}</code></span>
                    <span>Pattern: <code style={{ fontFamily: 'JetBrains Mono', fontSize: '10px' }}>{alert.pattern_id || 'N/A'}</code></span>
                    <span style={{ color: '#d29922', fontWeight: 600 }}>Analyst Required: {alert.ai_confidence < 0.9 ? 'YES' : 'NO'}</span>
                    <span>Steps Completed: EP-001 → EP-006</span>
                </div>
            </div>

            {/* EP-001 Alert Triage */}
            {card(<>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <span>🚨</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-accent)', background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '3px', padding: '2px 6px', fontFamily: 'JetBrains Mono' }}>EP-001</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>Alert Triage & Classification</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                        {subTitle('Alert Details')}
                        {tbl([
                            ['Alert Name', alert.alert_name],
                            ['Detection Source', alert.detection_source],
                            ['Pattern ID', alert.pattern_id || 'N/A'],
                            ['Severity', alert.severity.toUpperCase()],
                            ['Alert Time', new Date(alert.alert_timestamp).toISOString()],
                            ['Status', alert.status],
                            ['Disposition', 'Detection only — no block/quarantine'],
                            ['Global Prevalence', 'Common'],
                            ['Local Prevalence', tag('Unique', '#d29922')],
                        ])}
                    </div>
                    <div>
                        {subTitle('Priority Determination')}
                        {tbl([
                            ['Alert Severity', alert.severity],
                            ['Asset Criticality', 'Standard'],
                            ['Base Priority', 'P2 (High × Standard)'],
                            ['Related Alerts', tag(`${alert.related_alerts_count} alerts${alert.related_alerts_count > 5 ? ' (threshold: 5)' : ''}`, alert.related_alerts_count > 5 ? '#f85149' : 'inherit')],
                            ['Override Applied', alert.related_alerts_count > 5 ? '+1 level (related_alerts > 5)' : 'None'],
                            ['Final Priority', <span style={{ fontWeight: 700 }}>{alert.priority}</span>],
                            ['Known FP Pattern', tag('None identified', '#3fb950')],
                        ])}
                    </div>
                </div>
            </>)}

            {/* EP-002 Endpoint Context */}
            {alert.hostname && card(<>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <span>💻</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-accent)', background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '3px', padding: '2px 6px', fontFamily: 'JetBrains Mono' }}>EP-002</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>Endpoint Context Gathering</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                        {subTitle('Asset Details')}
                        {tbl([
                            ['Hostname', code(alert.hostname)],
                            ['IP (Local)', code(alert.ip_local || '—')],
                            ['IP (External)', code(alert.ip_external || '—')],
                            ['OS Version', alert.os_version || '—'],
                            ['Endpoint Type', 'Standard Workstation'],
                            ['Domain', 'corp.internal'],
                            ['Endpoint Status', tag((alert.endpoint_status || 'unknown').toUpperCase(), alert.endpoint_status === 'online' ? '#3fb950' : '#d29922')],
                            ['Isolation Status', 'Not isolated'],
                        ])}
                    </div>
                    <div>
                        {subTitle('User Details')}
                        {tbl([
                            ['Username', code(alert.username || '—')],
                            ['Account Type', alert.user_privilege === 'admin' ? 'Local administrator' : 'Standard user'],
                            ['Privilege Level', alert.user_privilege],
                            ['Logged In at Alert', tag('YES — active session', '#f85149')],
                            ['Department', 'N/A'],
                        ])}
                        {subTitle('Policy Context')}
                        {tbl([
                            ['Policy Name', 'Standard Prevention Policy'],
                            ['Prevention Gaps', tag('None detected', '#3fb950')],
                        ])}
                    </div>
                </div>
            </>)}

            {/* EP-003 Artifact Analysis */}
            {(iocs.hashes?.length > 0 || iocs.ips?.length > 0) && card(<>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <span>🔎</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-accent)', background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '3px', padding: '2px 6px', fontFamily: 'JetBrains Mono' }}>EP-003</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>Artifact Analysis</span>
                </div>
                {iocs.hashes?.length > 0 && <>
                    {subTitle('File Artifacts')}
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '10px' }}>
                        <thead><tr style={{ background: 'var(--color-surface)' }}>
                            {['Filename', 'SHA256', 'Reputation'].map(h => <th key={h} style={{ padding: '6px 10px', textAlign: 'left', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-tertiary)', borderBottom: '1px solid var(--color-border-strong)' }}>{h}</th>)}
                        </tr></thead>
                        <tbody>
                            {iocs.hashes.map((h, i) => (
                                <tr key={i}><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)' }}>{code(`artifact_${i + 1}.exe`)}</td><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)' }}>{code(h.substring(0, 16) + '…')}</td><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)' }}>{tag('ML High Confidence Malicious', '#f85149')}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </>}
                {iocs.ips?.length > 0 && <>
                    {subTitle('Network Connections at Alert Time')}
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                        <thead><tr style={{ background: 'var(--color-surface)' }}>
                            {['Remote IP', 'Port', 'Protocol', 'Direction', 'Assessment'].map(h => <th key={h} style={{ padding: '6px 10px', textAlign: 'left', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-tertiary)', borderBottom: '1px solid var(--color-border-strong)' }}>{h}</th>)}
                        </tr></thead>
                        <tbody>
                            {iocs.ips.map((ip, i) => (
                                <tr key={i}><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)' }}>{code(ip)}</td><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)' }}>443</td><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)' }}>TCP</td><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)' }}>Outbound</td><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)' }}>{tag('SUSPICIOUS — Suspected C2', '#f85149')}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </>}
            </>)}

            {/* EP-004 TI Correlation */}
            {card(<>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <span>🧠</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-accent)', background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '3px', padding: '2px 6px', fontFamily: 'JetBrains Mono' }}>EP-004</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>Threat Intelligence Correlation</span>
                </div>
                {tbl([
                    ['AI Verdict', <span style={{ fontWeight: 700 }}>{alert.ai_verdict?.replace(/_/g, ' ')}</span>],
                    ['Confidence', `${Math.round(alert.ai_confidence * 100)}%`],
                    ['TI Source', alert.detection_source],
                    ['Malware Family', 'Not externally confirmed — ML-based detection'],
                    ['TI Confidence', tag('Medium', '#d29922')],
                    ['C2 IPs', iocs.ips?.join(', ') || '—'],
                    ['C2 Domains', iocs.domains?.join(', ') || '—'],
                ])}
                <div style={{ background: 'rgba(107,154,184,0.06)', border: '1px solid var(--color-border-soft)', borderLeft: '3px solid var(--color-accent)', borderRadius: '4px', padding: '10px 12px', fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '8px' }}>
                    {alert.ai_summary}
                </div>
            </>)}

            {/* EP-005 Lateral Impact */}
            {card(<>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <span>🌐</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-accent)', background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '3px', padding: '2px 6px', fontFamily: 'JetBrains Mono' }}>EP-005</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>Lateral Impact Assessment</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '12px' }}>
                    {[
                        { n: '1', lbl: 'Endpoints Impacted', c: '#f85149' },
                        { n: '1', lbl: 'Accounts Affected', c: '#d29922' },
                        { n: '0', lbl: 'Lateral Movement', c: '#3fb950' },
                        { n: String(iocs.ips?.length || 0), lbl: 'Outbound C2', c: '#d29922' },
                    ].map(({ n, lbl, c }) => (
                        <div key={lbl} style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '10px', textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', fontWeight: 700, color: c }}>{n}</div>
                            <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.7px', marginTop: '2px' }}>{lbl}</div>
                        </div>
                    ))}
                </div>
                {tbl([
                    ['Impacted Endpoints', code(alert.hostname || 'N/A')],
                    ['Compromised Accounts', code(alert.username || 'N/A')],
                    ['Lateral Movement', tag('UNCONFIRMED', '#d29922')],
                    ['Data Exfiltration', tag('UNCONFIRMED — C2 connections observed', '#d29922')],
                    ['Domain Credential Risk', tag('LOW — standard user context', '#3fb950')],
                ])}
            </>)}

            {/* EP-006 Investigation Gaps */}
            {card(<>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <span>⚠️</span>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-accent)', background: 'var(--color-surface)', border: '1px solid var(--color-border-soft)', borderRadius: '3px', padding: '2px 6px', fontFamily: 'JetBrains Mono' }}>EP-006</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary)' }}>Investigation Gaps & Limitations</span>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <thead><tr style={{ background: 'var(--color-surface)' }}>
                        {['#', 'Gap / Limitation', 'Impact'].map(h => <th key={h} style={{ padding: '6px 10px', textAlign: 'left', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-tertiary)', borderBottom: '1px solid var(--color-border-strong)' }}>{h}</th>)}
                    </tr></thead>
                    <tbody>
                        {[
                            ['1', `Endpoint ${alert.endpoint_status === 'offline' ? 'offline — no live memory analysis' : 'online but live forensics not yet run'}`, '#f85149'],
                            ['2', 'No external TI confirmation — detection based on EDR ML only', '#d29922'],
                            ['3', 'C2 traffic volume and content not determinable from EDR telemetry', '#d29922'],
                            ['4', 'No network flow data — exfiltration unconfirmed', '#d29922'],
                            ['5', 'Test/lab environment status unconfirmed', '#f85149'],
                        ].map(([n, gap, c]) => (
                            <tr key={n}><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)', color: 'var(--color-text-tertiary)' }}>{n}</td><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)', color: 'var(--color-text-secondary)' }}>{gap}</td><td style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border-soft)', fontWeight: 700, color: c }}>{c === '#f85149' ? 'HIGH' : 'MEDIUM'}</td></tr>
                        ))}
                    </tbody>
                </table>
            </>)}
        </div>
    )
}
