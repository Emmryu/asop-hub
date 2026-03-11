import {
    AreaChart, Area, PieChart, Pie, Cell,
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { METRICS, ALERT_TREND, SEVERITY_DIST, TOP_ASSETS, ALERT_ACTIVITY } from '../data/alerts'

const CARD_HEADER = {
    background: 'var(--color-card-header-bg)',
    borderBottom: '1px solid var(--color-border-soft)',
    padding: '10px 20px',
    fontSize: '11px',
    fontWeight: 700,
    color: 'var(--color-card-header-text)',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
}

const CARD = {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border-soft)',
    borderRadius: '6px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
}

function KpiCard({ label, value, sub, color, icon }) {
    return (
        <div style={CARD}>
            <div style={CARD_HEADER}>{label}</div>
            <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <div style={{ fontSize: '28px', fontWeight: 700, color: color || 'var(--color-text-primary)', lineHeight: 1 }}>{value}</div>
                    {sub && <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>{sub}</div>}
                </div>
                <div style={{ fontSize: '24px', opacity: 0.6 }}>{icon}</div>
            </div>
        </div>
    )
}

const ACTIVITY_ICONS = {
    close: '✓', close_fp: '✗', escalate: '⚡', action: '⚙', assign: '👤', reinvestigate: '🔄', intel: '🛡️', tag: '🏷️'
}

function relTime(ts) {
    const diff = Date.now() - new Date(ts).getTime()
    const h = Math.floor(diff / 3600000)
    if (h < 1) return 'Just now'
    if (h < 24) return `${h}h ago`
    return `${Math.floor(h / 24)}d ago`
}

const chartTooltipStyle = { background: 'var(--color-surface)', border: '1px solid var(--color-border-strong)', fontSize: '12px', color: 'var(--color-text-primary)' }

export default function Dashboard() {
    return (
        <div style={{ maxWidth: '1400px' }}>
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>Security Dashboard</h1>
                <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', margin: '4px 0 0' }}>Situational awareness across all hubs · Updated 2026-03-10</p>
            </div>

            {/* KPI Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <KpiCard label="Open Alerts" value={METRICS.openAlerts} color="var(--color-error)" icon="🚨" sub="active investigations" />
                <KpiCard label="P1 Alerts" value={METRICS.p1Alerts} color="var(--color-error)" icon="⚠️" sub="critical priority open" />
                <KpiCard label="Avg MTTR" value={`${METRICS.avgMTTR}h`} color="var(--color-warning)" icon="⏱" sub="7-day rolling average" />
                <KpiCard label="TP Rate (30d)" value={`${METRICS.tpRate}%`} color="var(--color-success)" icon="🎯" sub="true positive rate" />
                <KpiCard label="Active Hunts" value={METRICS.activeHunts} color="var(--color-accent)" icon="🔍" sub="in execution" />
                <KpiCard label="IOC Sweeps" value={METRICS.pendingSweeps} color="var(--color-warning)" icon="🔎" sub="pending / running" />
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '24px' }}>
                {/* Alert Trend */}
                <div style={CARD}>
                    <div style={CARD_HEADER}>Alert Volume — 7 Day Trend</div>
                    <div style={{ padding: '16px 20px' }}>
                        <ResponsiveContainer width="100%" height={180}>
                            <AreaChart data={ALERT_TREND} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                                <defs>
                                    <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#b86b6b" stopOpacity={0.3} /><stop offset="95%" stopColor="#b86b6b" stopOpacity={0} /></linearGradient>
                                    <linearGradient id="gh" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#b89a6b" stopOpacity={0.3} /><stop offset="95%" stopColor="#b89a6b" stopOpacity={0} /></linearGradient>
                                    <linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#c8a840" stopOpacity={0.3} /><stop offset="95%" stopColor="#c8a840" stopOpacity={0} /></linearGradient>
                                </defs>
                                <XAxis dataKey="date" tick={{ fill: '#808080', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fill: '#808080', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={chartTooltipStyle} />
                                <Area type="monotone" dataKey="critical" stackId="1" stroke="#b86b6b" fill="url(#gc)" strokeWidth={2} name="Critical" />
                                <Area type="monotone" dataKey="high" stackId="1" stroke="#b89a6b" fill="url(#gh)" strokeWidth={2} name="High" />
                                <Area type="monotone" dataKey="medium" stackId="1" stroke="#c8a840" fill="url(#gm)" strokeWidth={2} name="Medium" />
                                <Legend wrapperStyle={{ fontSize: '11px', color: '#808080' }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Severity Donut */}
                <div style={CARD}>
                    <div style={CARD_HEADER}>Alerts by Severity</div>
                    <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <PieChart width={130} height={130}>
                            <Pie data={SEVERITY_DIST} cx={60} cy={60} innerRadius={38} outerRadius={60} dataKey="value" paddingAngle={2}>
                                {SEVERITY_DIST.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                            </Pie>
                        </PieChart>
                        <div style={{ flex: 1 }}>
                            {SEVERITY_DIST.map(s => (
                                <div key={s.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
                                        <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{s.name}</span>
                                    </div>
                                    <span style={{ fontSize: '12px', fontWeight: 700, color: s.color }}>{s.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {/* Top Assets */}
                <div style={CARD}>
                    <div style={CARD_HEADER}>Top Affected Assets</div>
                    <div style={{ padding: '16px 20px' }}>
                        <ResponsiveContainer width="100%" height={160}>
                            <BarChart data={TOP_ASSETS} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
                                <XAxis type="number" tick={{ fill: '#808080', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis dataKey="name" type="category" tick={{ fill: '#b0b0b0', fontSize: 11, fontFamily: 'JetBrains Mono' }} width={130} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={chartTooltipStyle} />
                                <Bar dataKey="count" fill="#6b9ab8" radius={[0, 3, 3, 0]} name="Alerts" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Activity */}
                <div style={CARD}>
                    <div style={CARD_HEADER}>Recent Analyst Activity</div>
                    <div style={{ padding: '12px 20px', display: 'flex', flexDirection: 'column', gap: '0' }}>
                        {ALERT_ACTIVITY.map((a, i) => (
                            <div key={i} style={{
                                display: 'flex', alignItems: 'flex-start', gap: '10px',
                                padding: '8px 0',
                                borderBottom: i < ALERT_ACTIVITY.length - 1 ? '1px solid var(--color-border-soft)' : 'none',
                            }}>
                                <span style={{ fontSize: '14px', flexShrink: 0, marginTop: '1px' }}>{ACTIVITY_ICONS[a.type] || '•'}</span>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: '11px', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        <span style={{ color: 'var(--color-accent)', fontWeight: 600 }}>{a.analyst}</span>
                                        {' — '}{a.action}
                                    </div>
                                </div>
                                <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)', flexShrink: 0 }}>{relTime(a.timestamp)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
