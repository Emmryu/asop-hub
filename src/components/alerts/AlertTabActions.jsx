export default function AlertTabActions({ alert }) {
    const iocs = alert.iocs || {}
    const isTP = alert.ai_verdict?.startsWith('true_positive')
    const isCritHigh = ['critical', 'high'].includes(alert.severity)

    const ACTIONS = [
        {
            priority: 1, category: 'Containment', icon: '🔒',
            show: isTP && alert.hostname,
            title: 'Isolate Endpoint',
            detail: `Network-isolate ${alert.hostname || 'affected endpoint'} via EDR to prevent further C2 communication or lateral movement.`,
            risk: 'HIGH', effort: 'LOW', sop: 'EP-RAP-001',
            steps: ['Open CrowdStrike Falcon Console', `Search for host: ${alert.hostname}`, 'Select host → Network Contain', 'Confirm isolation and document in ticket'],
        },
        {
            priority: 2, category: 'Containment', icon: '🚫',
            show: (iocs.ips?.length > 0 || iocs.domains?.length > 0) && isTP,
            title: 'Block IOCs at Perimeter',
            detail: 'Push confirmed malicious IPs and domains to firewall/proxy blocklist.',
            risk: 'LOW', effort: 'LOW', sop: 'NW-RAP-003',
            steps: [
                'Open firewall management console',
                ...(iocs.ips || []).map(ip => `Block outbound to ${ip}/32`),
                ...(iocs.domains || []).map(d => `Block DNS resolution for ${d}`),
                'Verify blocks are active across all egress points',
            ],
        },
        {
            priority: 3, category: 'Credential', icon: '🔑',
            show: isTP && alert.username,
            title: 'Force Credential Rotation',
            detail: `Rotate credentials for ${alert.username} — potential credential theft via memory access or keylogging.`,
            risk: 'LOW', effort: 'MEDIUM', sop: 'ID-RAP-002',
            steps: [`Disable ${alert.username} account pending investigation`, 'Reset password (15+ char, unique)', 'Revoke all active sessions / tokens', 'Re-enable after environment authorization confirmed'],
        },
        {
            priority: 4, category: 'Forensics', icon: '🔍',
            show: isTP,
            title: 'Preserve Forensic Evidence',
            detail: 'Capture memory dump and collect Windows event logs before any reimaging.',
            risk: 'LOW', effort: 'MEDIUM', sop: 'EP-RAP-004',
            steps: ['Capture live memory image using WinPmem or FTK Imager', 'Export Security, System, PowerShell Operational event logs', 'Collect prefetch files and recent browsing history', 'Upload to case evidence store'],
        },
        {
            priority: 5, category: 'Intelligence', icon: '🧠',
            show: true,
            title: 'Submit IOCs to TI Platform',
            detail: 'Enrich and push all identified IOCs to threat intelligence sharing platform.',
            risk: 'LOW', effort: 'LOW', sop: 'TI-RAP-001',
            steps: ['Submit file hashes to VirusTotal / CrowdStrike Falcon X', 'Submit suspicious IPs/domains for reputation check', 'Create TI report for sharing with ISAC', 'Link IOCs to this alert in SIEM'],
        },
        {
            priority: 6, category: 'Detection', icon: '🎯',
            show: alert.mitre_techniques?.length > 0,
            title: 'Create Detection Rules',
            detail: 'Deploy targeted detection rules based on observed TTPs to catch recurrence.',
            risk: 'LOW', effort: 'HIGH', sop: 'TH-RAP-002',
            steps: ['Draft KQL/Sigma rules for observed MITRE techniques', `Tune rules for ${alert.detection_source} telemetry`, 'Test in staging before production deployment', 'Document coverage in detection registry'],
        },
        {
            priority: 7, category: 'Escalation', icon: '⚡',
            show: alert.priority === 'P1' || (isTP && isCritHigh),
            title: 'Escalate to Incident Response',
            detail: 'This incident meets escalation criteria. Engage IR team for full investigation.',
            risk: 'N/A', effort: 'HIGH', sop: 'IR-ESC-001',
            steps: ['Page on-call IR analyst', 'Create P1 incident ticket referencing this alert', 'Schedule IR sync within 2 hours', 'Provide this investigation report as initial brief'],
        },
    ].filter(a => a.show !== false)

    const RISK_COLORS = { HIGH: '#f85149', MEDIUM: '#d29922', LOW: '#3fb950', 'N/A': '#8b949e' }
    const EFFORT_COLORS = { HIGH: '#f85149', MEDIUM: '#d29922', LOW: '#3fb950' }

    return (
        <div style={{ padding: '16px', overflowY: 'auto', flex: 1 }}>
            {/* Priority summary */}
            <div style={{ background: 'rgba(248,81,73,0.07)', border: '1px solid rgba(248,81,73,0.3)', borderLeft: '3px solid #f85149', borderRadius: '6px', padding: '12px 14px', marginBottom: '14px', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                <span style={{ fontWeight: 700, color: '#f85149' }}>Immediate actions required</span> — {ACTIONS.filter(a => a.priority <= 3).length} high-priority items identified based on verdict ({alert.ai_verdict?.replace(/_/g, ' ')}) and severity ({alert.severity.toUpperCase()}).
            </div>

            {ACTIONS.map((action, i) => (
                <div key={i} style={{ background: 'var(--color-recessed)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '14px', marginBottom: '10px', borderLeft: action.priority <= 3 ? '3px solid #f85149' : action.priority <= 5 ? '3px solid #d29922' : '3px solid var(--color-border-soft)' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '16px' }}>{action.icon}</span>
                            <div>
                                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                                    <span style={{ color: 'var(--color-accent)', marginRight: '6px', fontFamily: 'JetBrains Mono', fontSize: '11px' }}>#{action.priority}</span>
                                    {action.title}
                                </div>
                                <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                                    Category: {action.category} · SOP: {action.sop}
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                            <span style={{ fontSize: '10px', fontWeight: 700, color: RISK_COLORS[action.risk], background: `${RISK_COLORS[action.risk]}15`, border: `1px solid ${RISK_COLORS[action.risk]}40`, borderRadius: '3px', padding: '2px 6px' }}>
                                Risk: {action.risk}
                            </span>
                            <span style={{ fontSize: '10px', fontWeight: 700, color: EFFORT_COLORS[action.effort], background: `${EFFORT_COLORS[action.effort]}15`, border: `1px solid ${EFFORT_COLORS[action.effort]}40`, borderRadius: '3px', padding: '2px 6px' }}>
                                Effort: {action.effort}
                            </span>
                        </div>
                    </div>

                    <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: '0 0 10px', lineHeight: 1.6 }}>{action.detail}</p>


                    <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                        <button style={{ background: action.priority <= 3 ? 'rgba(248,81,73,0.12)' : 'var(--color-surface)', border: `1px solid ${action.priority <= 3 ? 'rgba(248,81,73,0.35)' : 'var(--color-border-strong)'}`, borderRadius: '4px', padding: '5px 12px', fontSize: '11px', fontWeight: 600, color: action.priority <= 3 ? '#f85149' : 'var(--color-text-secondary)', cursor: 'pointer' }}>
                            Execute Action
                        </button>
                        <button style={{ background: 'none', border: '1px solid var(--color-border-strong)', borderRadius: '4px', padding: '5px 10px', fontSize: '11px', color: 'var(--color-text-tertiary)', cursor: 'pointer' }}>
                            Mark Complete
                        </button>
                    </div>
                </div>
            ))}
        </div>
    )
}
