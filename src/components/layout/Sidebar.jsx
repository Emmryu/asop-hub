import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Bell, Shield, Crosshair, Settings, ChevronLeft, ChevronRight, LogOut } from 'lucide-react'
import { ALERTS } from '../../data/alerts'
import { logout } from '../auth/Login'

const newAlerts = ALERTS.filter(a => a.status === 'new').length

const NAV = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/alerts', icon: Bell, label: 'Alert Hub', badge: newAlerts },
    { to: '/intel', icon: Shield, label: 'Intel Hub' },
    { to: '/hunts', icon: Crosshair, label: 'Threat Hunt' },
]

export default function Sidebar({ collapsed, onToggle }) {
    const w = collapsed ? 56 : 220

    return (
        <aside style={{
            width: `${w}px`,
            flexShrink: 0,
            background: 'var(--color-chrome-bg)',
            borderRight: '1px solid var(--color-chrome-border)',
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            transition: 'width 200ms ease',
            overflow: 'hidden',
            position: 'relative',
        }}>
            {/* Logo */}
            <div style={{
                padding: collapsed ? '18px 0' : '20px 16px 14px',
                borderBottom: '1px solid var(--color-chrome-border)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                justifyContent: collapsed ? 'center' : 'flex-start',
                flexShrink: 0,
            }}>
                <div style={{
                    width: 28, height: 28,
                    background: 'linear-gradient(135deg, var(--color-accent), #c8a456)',
                    borderRadius: '6px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '14px', flexShrink: 0,
                }}>⬡</div>
                {!collapsed && (
                    <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-chrome-text)', letterSpacing: '0.5px' }}>
                            CYBER DIGITAL ANALYST
                        </div>
                        <div style={{ fontSize: '9px', color: 'var(--color-chrome-text-muted)', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                            SOC Platform
                        </div>
                    </div>
                )}
            </div>

            {/* Nav items */}
            <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto', overflowX: 'hidden' }}>
                {NAV.map(({ to, icon: Icon, label, badge }) => (
                    <NavLink
                        key={to}
                        to={to}
                        title={collapsed ? label : undefined}
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: collapsed ? '10px 0' : '9px 12px',
                            margin: collapsed ? '2px 4px' : '1px 6px',
                            justifyContent: collapsed ? 'center' : 'flex-start',
                            borderRadius: '6px',
                            textDecoration: 'none',
                            fontSize: '13px',
                            fontWeight: isActive ? 600 : 400,
                            color: isActive ? 'var(--color-chrome-text)' : 'var(--color-chrome-text-muted)',
                            background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
                            borderLeft: collapsed ? 'none' : (isActive ? '2px solid var(--color-accent)' : '2px solid transparent'),
                            outline: collapsed && isActive ? `2px solid var(--color-accent)` : 'none',
                            transition: 'all 150ms ease',
                            position: 'relative',
                        })}
                    >
                        <Icon size={16} style={{ flexShrink: 0 }} />
                        {!collapsed && <span style={{ flex: 1, whiteSpace: 'nowrap' }}>{label}</span>}
                        {badge > 0 && !collapsed && (
                            <span style={{
                                background: 'var(--color-error)',
                                color: '#fff',
                                fontSize: '10px',
                                fontWeight: 700,
                                padding: '1px 6px',
                                borderRadius: '10px',
                                minWidth: '18px',
                                textAlign: 'center',
                            }}>{badge}</span>
                        )}
                        {badge > 0 && collapsed && (
                            <span style={{
                                position: 'absolute', top: '6px', right: '6px',
                                width: '7px', height: '7px', borderRadius: '50%',
                                background: 'var(--color-error)',
                            }} />
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Bottom section */}
            <div style={{ borderTop: '1px solid var(--color-chrome-border)', flexShrink: 0 }}>
                <NavLink
                    to="/settings"
                    title={collapsed ? 'Settings' : undefined}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: collapsed ? '10px 0' : '9px 12px',
                        margin: '2px 6px', borderRadius: '6px',
                        textDecoration: 'none', fontSize: '13px',
                        color: 'var(--color-chrome-text-muted)',
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        transition: 'all 150ms ease',
                    }}
                >
                    <Settings size={15} />
                    {!collapsed && <span>Settings</span>}
                </NavLink>

                {!collapsed && (
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '10px 12px',
                        borderTop: '1px solid var(--color-chrome-border)',
                    }}>
                        <div style={{
                            width: 26, height: 26, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #6b9ab8, #8bb4ce)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '10px', fontWeight: 700, color: '#fff', flexShrink: 0,
                        }}>JT</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-chrome-text)' }}>j.thompson</div>
                            <div style={{ fontSize: '9px', color: 'var(--color-chrome-text-muted)' }}>SOC Analyst T2</div>
                        </div>
                        <button
                            onClick={logout}
                            title="Sign out"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-chrome-text-muted)', padding: '4px', borderRadius: '4px', flexShrink: 0 }}
                        >
                            <LogOut size={13} />
                        </button>
                    </div>
                )}

                {/* Collapse toggle */}
                <button
                    onClick={onToggle}
                    title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: '100%', padding: '8px',
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--color-chrome-text-muted)',
                        borderTop: '1px solid var(--color-chrome-border)',
                        transition: 'color 150ms ease',
                    }}
                >
                    {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>
            </div>
        </aside>
    )
}
