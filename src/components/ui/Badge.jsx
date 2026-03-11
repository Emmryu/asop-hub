// Shared Badge component — covers severity, priority, status, verdict, TLP, MITRE
const SEVERITY_COLORS = {
    critical: { bg: 'rgba(248,81,73,0.15)', color: '#f85149', border: 'rgba(248,81,73,0.4)' },
    high: { bg: 'rgba(210,153,34,0.15)', color: '#d29922', border: 'rgba(210,153,34,0.4)' },
    medium: { bg: 'rgba(200,168,64,0.12)', color: '#e3b341', border: 'rgba(200,168,64,0.35)' },
    low: { bg: 'rgba(107,154,184,0.12)', color: '#6b9ab8', border: 'rgba(107,154,184,0.3)' },
    informational: { bg: 'rgba(139,148,158,0.1)', color: '#8b949e', border: 'rgba(139,148,158,0.25)' },
}

const PRIORITY_COLORS = {
    P1: { bg: 'rgba(248,81,73,0.15)', color: '#f85149', border: 'rgba(248,81,73,0.4)' },
    P2: { bg: 'rgba(210,153,34,0.15)', color: '#d29922', border: 'rgba(210,153,34,0.4)' },
    P3: { bg: 'rgba(200,168,64,0.12)', color: '#e3b341', border: 'rgba(200,168,64,0.35)' },
    P4: { bg: 'rgba(107,154,184,0.12)', color: '#6b9ab8', border: 'rgba(107,154,184,0.3)' },
}

const STATUS_COLORS = {
    new: { bg: 'rgba(107,154,184,0.1)', color: '#6b9ab8', border: 'rgba(107,154,184,0.3)' },
    in_progress: { bg: 'rgba(210,153,34,0.1)', color: '#d29922', border: 'rgba(210,153,34,0.3)' },
    resolved: { bg: 'rgba(63,185,80,0.1)', color: '#3fb950', border: 'rgba(63,185,80,0.3)' },
    closed: { bg: 'rgba(139,148,158,0.08)', color: '#8b949e', border: 'rgba(139,148,158,0.2)' },
    false_positive: { bg: 'rgba(188,140,255,0.1)', color: '#bc8cff', border: 'rgba(188,140,255,0.3)' },
}

const VERDICT_COLORS = {
    true_positive_malicious: { bg: 'rgba(248,81,73,0.12)', color: '#f85149', border: 'rgba(248,81,73,0.35)' },
    true_positive_suspicious: { bg: 'rgba(210,153,34,0.12)', color: '#d29922', border: 'rgba(210,153,34,0.35)' },
    false_positive: { bg: 'rgba(63,185,80,0.1)', color: '#3fb950', border: 'rgba(63,185,80,0.3)' },
    benign: { bg: 'rgba(63,185,80,0.07)', color: '#3fb950', border: 'rgba(63,185,80,0.2)' },
    undetermined: { bg: 'rgba(139,148,158,0.1)', color: '#8b949e', border: 'rgba(139,148,158,0.25)' },
}

const TLP_COLORS = {
    clear: { bg: 'rgba(230,237,243,0.08)', color: '#e6edf3', border: 'rgba(230,237,243,0.2)' },
    white: { bg: 'rgba(230,237,243,0.08)', color: '#e6edf3', border: 'rgba(230,237,243,0.2)' },
    green: { bg: 'rgba(63,185,80,0.1)', color: '#3fb950', border: 'rgba(63,185,80,0.3)' },
    amber: { bg: 'rgba(210,153,34,0.1)', color: '#d29922', border: 'rgba(210,153,34,0.3)' },
    red: { bg: 'rgba(248,81,73,0.12)', color: '#f85149', border: 'rgba(248,81,73,0.35)' },
}

const VERDICT_LABELS = {
    true_positive_malicious: 'TP — Malicious',
    true_positive_suspicious: 'TP — Suspicious',
    false_positive: 'False Positive',
    benign: 'Benign',
    undetermined: 'Undetermined',
}

const STATUS_LABELS = {
    new: 'New',
    in_progress: 'In Progress',
    resolved: 'Resolved',
    closed: 'Closed',
    false_positive: 'False Positive',
}

export function SeverityBadge({ severity }) {
    const c = SEVERITY_COLORS[severity] || SEVERITY_COLORS.informational
    return (
        <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.8px',
            background: c.bg, color: c.color, border: `1px solid ${c.border}`,
        }}>{severity}</span>
    )
}

export function PriorityBadge({ priority }) {
    const c = PRIORITY_COLORS[priority] || PRIORITY_COLORS.P4
    return (
        <span style={{
            display: 'inline-block', padding: '2px 7px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
            background: c.bg, color: c.color, border: `1px solid ${c.border}`,
        }}>{priority}</span>
    )
}

export function StatusBadge({ status }) {
    const c = STATUS_COLORS[status] || STATUS_COLORS.new
    return (
        <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 600,
            background: c.bg, color: c.color, border: `1px solid ${c.border}`,
        }}>{STATUS_LABELS[status] || status}</span>
    )
}

export function VerdictBadge({ verdict }) {
    const c = VERDICT_COLORS[verdict] || VERDICT_COLORS.undetermined
    return (
        <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600,
            background: c.bg, color: c.color, border: `1px solid ${c.border}`,
        }}>{VERDICT_LABELS[verdict] || verdict}</span>
    )
}

export function TLPBadge({ tlp }) {
    const c = TLP_COLORS[tlp] || TLP_COLORS.clear
    return (
        <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '1px',
            background: c.bg, color: c.color, border: `1px solid ${c.border}`,
        }}>TLP:{tlp?.toUpperCase()}</span>
    )
}

export function MitrePill({ technique }) {
    return (
        <a
            href={`https://attack.mitre.org/techniques/${technique.replace('.', '/')}/`}
            target="_blank"
            rel="noreferrer"
            style={{
                display: 'inline-block', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600,
                background: 'rgba(107,154,184,0.1)', color: '#6b9ab8', border: '1px solid rgba(107,154,184,0.25)',
                textDecoration: 'none', fontFamily: 'JetBrains Mono, monospace',
                transition: 'all 150ms ease',
            }}
        >{technique}</a>
    )
}

export function ConfidenceBar({ value }) {
    const pct = Math.round(value * 100)
    const color = pct >= 90 ? '#f85149' : pct >= 70 ? '#d29922' : pct >= 50 ? '#e3b341' : '#6b9ab8'
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ flex: 1, background: 'var(--color-recessed)', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', borderRadius: '4px', background: color, transition: 'width 0.4s ease' }} />
            </div>
            <span style={{ fontSize: '12px', fontWeight: 700, color, minWidth: '38px' }}>{pct}%</span>
        </div>
    )
}

export function HuntStatusBadge({ status }) {
    const MAP = {
        proposed: { bg: 'rgba(107,154,184,0.12)', color: '#6b9ab8', border: 'rgba(107,154,184,0.3)', label: 'Proposed' },
        approved: { bg: 'rgba(107,154,107,0.12)', color: '#6b9a6b', border: 'rgba(107,154,107,0.3)', label: 'Approved' },
        running: { bg: 'rgba(200,168,64,0.15)', color: '#c8a840', border: 'rgba(200,168,64,0.35)', label: '▶ Running' },
        completed: { bg: 'rgba(107,154,107,0.12)', color: '#6b9a6b', border: 'rgba(107,154,107,0.3)', label: '✓ Completed' },
        rejected: { bg: 'rgba(128,128,128,0.1)', color: '#808080', border: 'rgba(128,128,128,0.25)', label: 'Rejected' },
        archived: { bg: 'rgba(128,128,128,0.08)', color: '#606060', border: 'rgba(128,128,128,0.2)', label: 'Archived' },
    }
    const c = MAP[status] || MAP.proposed
    return (
        <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 600,
            background: c.bg, color: c.color, border: `1px solid ${c.border}`,
        }}>{c.label}</span>
    )
}

export function SweepStatusBadge({ status }) {
    const MAP = {
        pending: { bg: 'rgba(107,154,184,0.12)', color: '#6b9ab8', border: 'rgba(107,154,184,0.3)', label: 'Pending' },
        running: { bg: 'rgba(200,168,64,0.15)', color: '#c8a840', border: 'rgba(200,168,64,0.35)', label: '▶ Running' },
        completed: { bg: 'rgba(107,154,107,0.12)', color: '#6b9a6b', border: 'rgba(107,154,107,0.3)', label: '✓ Completed' },
        failed: { bg: 'rgba(184,107,107,0.12)', color: '#b86b6b', border: 'rgba(184,107,107,0.3)', label: '✕ Failed' },
    }
    const c = MAP[status] || MAP.pending
    return (
        <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 600,
            background: c.bg, color: c.color, border: `1px solid ${c.border}`,
        }}>{c.label}</span>
    )
}

export function SourceIcon({ source }) {
    const icons = {
        'CrowdStrike Falcon': '🦅',
        'Microsoft Defender': '🛡️',
        'Microsoft Defender for Office 365': '📧',
        'Microsoft Defender for Identity': '🔑',
        'Microsoft Entra ID': '☁️',
    }
    return <span title={source}>{icons[source] || '🔍'}</span>
}
