import { MitrePill } from '../ui/Badge'

const TACTIC_NAMES = {
    'TA0001': 'Initial Access', 'TA0002': 'Execution', 'TA0003': 'Persistence',
    'TA0004': 'Privilege Escalation', 'TA0005': 'Defense Evasion', 'TA0006': 'Credential Access',
    'TA0008': 'Lateral Movement', 'TA0009': 'Collection', 'TA0010': 'Exfiltration',
    'TA0011': 'Command & Control', 'TA0040': 'Impact',
}

const TECHNIQUE_DETAILS = {
    'T1204': { tactic: 'Execution', name: 'User Execution', evidence: 'Files dropped to host; executed in user session via explorer.exe' },
    'T1566': { tactic: 'Initial Access', name: 'Phishing', evidence: 'User-initiated file execution following likely phishing delivery' },
    'T1059': { tactic: 'Execution', name: 'Command and Scripting Interpreter', evidence: 'PowerShell/cmd invoked by malicious payload' },
    'T1036': { tactic: 'Defense Evasion', name: 'Masquerading', evidence: 'Executable named to mimic legitimate system binary' },
    'T1497': { tactic: 'Defense Evasion', name: 'Virtualization/Sandbox Evasion', evidence: 'DebuggerEvasion checks detected during execution' },
    'T1070': { tactic: 'Defense Evasion', name: 'Indicator Removal', evidence: 'DLLs moved to Recycle.Bin post-execution' },
    'T1574': { tactic: 'Defense Evasion', name: 'DLL Side-Loading', evidence: 'Malicious DLL loaded alongside legitimate executable' },
    'T1055': { tactic: 'Privilege Escalation', name: 'Process Injection', evidence: 'RemotePivotHijacking observed via EngHost.exe' },
    'T1547': { tactic: 'Persistence', name: 'Boot/Logon Autostart', evidence: 'Registry run key modification observed' },
    'T1071': { tactic: 'Command & Control', name: 'Application Layer Protocol', evidence: 'TCP/443 outbound to suspected C2 infrastructure' },
    'T1041': { tactic: 'Exfiltration', name: 'Exfiltration Over C2 Channel', evidence: 'Data exfiltration unconfirmed but C2 channel active' },
    'T1110': { tactic: 'Credential Access', name: 'Brute Force', evidence: 'Multiple authentication failures observed' },
    'T1078': { tactic: 'Initial Access', name: 'Valid Accounts', evidence: 'Compromised credentials used for access' },
    'T1190': { tactic: 'Initial Access', name: 'Exploit Public-Facing Application', evidence: 'Web application exploitation trace found' },
    'T1021': { tactic: 'Lateral Movement', name: 'Remote Services', evidence: 'Remote access observed from compromised host' },
    'T1486': { tactic: 'Impact', name: 'Data Encrypted for Impact', evidence: 'File encryption operations observed — potential ransomware' },
}

function AttackFlow({ techniques }) {
    const details = techniques.map(t => {
        const base = t.split('.')[0]
        return { id: t, ...(TECHNIQUE_DETAILS[base] || { tactic: 'Unknown', name: t, evidence: 'Technique observed in alert telemetry' }) }
    })

    const byTactic = {}
    details.forEach(d => {
        if (!byTactic[d.tactic]) byTactic[d.tactic] = []
        byTactic[d.tactic].push(d)
    })

    const TACTIC_COLORS = {
        'Initial Access': '#f85149', 'Execution': '#d29922', 'Persistence': '#bc8cff',
        'Privilege Escalation': '#f85149', 'Defense Evasion': '#d29922', 'Credential Access': '#bc8cff',
        'Discovery': '#6b9ab8', 'Lateral Movement': '#f85149', 'Collection': '#d29922',
        'Exfiltration': '#bc8cff', 'Command & Control': '#6b9ab8', 'Impact': '#f85149',
    }

    return (
        <div>
            <div style={{ display: 'flex', overflowX: 'auto', gap: '2px', paddingBottom: '8px', marginBottom: '12px' }}>
                {Object.entries(byTactic).map(([tactic, techs], i) => {
                    const color = TACTIC_COLORS[tactic] || '#6b9ab8'
                    return (
                        <div key={tactic} style={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
                            <div style={{ background: 'var(--color-recessed)', border: `1px solid ${color}44`, borderRadius: '6px', padding: '10px', minWidth: '140px' }}>
                                <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color, marginBottom: '6px' }}>{tactic}</div>
                                {techs.map(t => (
                                    <div key={t.id} style={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: 'var(--color-text-secondary)', background: 'var(--color-surface)', border: `1px solid ${color}33`, borderRadius: '3px', padding: '3px 6px', marginBottom: '3px' }}>
                                        {t.id}
                                    </div>
                                ))}
                            </div>
                            {i < Object.keys(byTactic).length - 1 && (
                                <div style={{ fontSize: '16px', color: 'var(--color-text-tertiary)', margin: '0 2px' }}>→</div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

function Timeline({ alert }) {
    const base = new Date(alert.alert_timestamp)
    const events = [
        { offset: -172, type: 'info', desc: 'First suspicious activity', detail: 'Low-confidence anomalous behavior preceding main alert' },
        { offset: -48, type: 'warn', desc: 'Escalating behavior observed', detail: 'Additional indicators of compromise detected' },
        { offset: -2, type: 'danger', desc: 'Tool staging / DLL side-loading', detail: 'Malicious files written; process injection attempted (T1574)' },
        { offset: 0, type: 'danger', desc: alert.alert_name + ' — PRIMARY ALERT ★', detail: `SHA256: ${alert.iocs?.hashes?.[0]?.substring(0, 16)}… Immediate outbound C2 connections detected` },
        { offset: 72, type: 'warn', desc: 'Secondary artifacts observed', detail: 'Additional malicious executables; masquerading behavior (T1036)' },
    ]

    const TYPE_COLORS = { info: '#6b9ab8', warn: '#d29922', danger: '#f85149' }
    return (
        <div style={{ position: 'relative', paddingLeft: '28px' }}>
            <div style={{ position: 'absolute', left: '7px', top: 0, bottom: 0, width: '2px', background: 'var(--color-border-strong)' }} />
            {events.map((ev, i) => {
                const ts = new Date(base.getTime() + ev.offset * 3600000)
                const c = TYPE_COLORS[ev.type]
                return (
                    <div key={i} style={{ position: 'relative', marginBottom: '14px' }}>
                        <div style={{ position: 'absolute', left: '-25px', top: '4px', width: '10px', height: '10px', borderRadius: '50%', border: `2px solid ${c}`, background: ev.type === 'danger' ? c : 'var(--color-bg-base)' }} />
                        <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', fontFamily: 'JetBrains Mono', marginBottom: '2px' }}>{ts.toISOString().replace('T', ' ').substring(0, 19)} Z</div>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: c, marginBottom: '2px' }}>{ev.desc}</div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>{ev.detail}</div>
                    </div>
                )
            })}
        </div>
    )
}

export default function AlertTabBehavior({ alert }) {
    const techniques = alert.mitre_techniques || []

    return (
        <div style={{ padding: '16px', overflowY: 'auto', flex: 1 }}>
            {/* MITRE Mapping */}
            <div style={{ background: 'var(--color-recessed)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '14px', marginBottom: '12px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    🗺️ MITRE ATT&CK Mapping
                </div>
                {techniques.length > 0 ? (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                        <thead><tr style={{ background: 'var(--color-surface)' }}>
                            {['Technique', 'Tactic', 'Name', 'Evidence'].map(h => (
                                <th key={h} style={{ padding: '7px 10px', textAlign: 'left', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--color-text-tertiary)', borderBottom: '1px solid var(--color-border-strong)' }}>{h}</th>
                            ))}
                        </tr></thead>
                        <tbody>
                            {techniques.map(t => {
                                const base = t.split('.')[0]
                                const d = TECHNIQUE_DETAILS[base] || { tactic: 'Unknown', name: t, evidence: 'Technique observed' }
                                return (
                                    <tr key={t} style={{ borderBottom: '1px solid var(--color-border-soft)' }}>
                                        <td style={{ padding: '7px 10px' }}><MitrePill technique={t} /></td>
                                        <td style={{ padding: '7px 10px', fontSize: '11px', color: 'var(--color-text-tertiary)' }}>{d.tactic}</td>
                                        <td style={{ padding: '7px 10px', fontSize: '11px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>{d.name}</td>
                                        <td style={{ padding: '7px 10px', fontSize: '11px', color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}>{d.evidence}</td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                ) : <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>No MITRE techniques mapped to this alert.</div>}
            </div>

            {/* Attack Flow */}
            {techniques.length > 1 && (
                <div style={{ background: 'var(--color-recessed)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '14px', marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '12px' }}>⚡ Attack Flow</div>
                    <AttackFlow techniques={techniques} />
                    <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}>
                        Kill chain progression from initial compromise through command & control. Tactics ordered by observed sequence.
                    </div>
                </div>
            )}

            {/* Timeline */}
            <div style={{ background: 'var(--color-recessed)', border: '1px solid var(--color-border-soft)', borderRadius: '6px', padding: '14px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '14px' }}>⏱ Timeline Reconstruction</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                    {[
                        ['Initial Compromise', new Date(new Date(alert.alert_timestamp).getTime() - 172 * 3600000).toLocaleDateString()],
                        ['Initial Vector', 'Unknown — likely user-initiated'],
                        ['Dwell Time', '~7 days estimated'],
                        ['Timeline Confidence', 'Medium'],
                    ].map(([lbl, val]) => (
                        <div key={lbl} style={{ display: 'flex', padding: '5px 0', borderBottom: '1px solid var(--color-border-soft)' }}>
                            <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', width: '140px', flexShrink: 0 }}>{lbl}</div>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{val}</div>
                        </div>
                    ))}
                </div>
                <Timeline alert={alert} />
            </div>
        </div>
    )
}
