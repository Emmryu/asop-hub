import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, Bell, Moon, Sun } from 'lucide-react'

const BREADCRUMB_MAP = {
    '/dashboard': 'Dashboard',
    '/alerts': 'Alert Hub',
    '/intel': 'Intel Hub',
    '/hunts': 'Threat Hunt Hub',
}

export default function TopBar() {
    const location = useLocation()
    const [search, setSearch] = useState('')
    const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'))

    const pathKey = '/' + location.pathname.split('/')[1]
    const breadcrumb = BREADCRUMB_MAP[pathKey] || 'Cyber Digital Analyst'

    const toggleTheme = () => {
        if (isDark) {
            document.documentElement.classList.remove('dark');
            document.documentElement.classList.add('light');
        } else {
            document.documentElement.classList.remove('light');
            document.documentElement.classList.add('dark');
        }
        setIsDark(d => !d)
    }

    return (
        <header style={{
            height: '56px',
            flexShrink: 0,
            background: 'var(--color-chrome-bg)',
            borderBottom: '1px solid var(--color-chrome-border)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 24px',
            gap: '16px',
        }}>
            {/* Breadcrumb */}
            <div style={{ flex: '0 0 auto' }}>
                <span style={{ fontSize: '12px', color: 'var(--color-chrome-text-muted)' }}>Cyber Digital Analyst / </span>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-chrome-text)' }}>{breadcrumb}</span>
            </div>

            <div style={{ flex: 1 }} />

            {/* Global Search */}
            <div style={{ position: 'relative', width: '280px' }}>
                <Search size={13} style={{
                    position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)',
                    color: 'var(--color-text-tertiary)', pointerEvents: 'none',
                }} />
                <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search alerts, intel, hunts..."
                    style={{
                        width: '100%',
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '6px',
                        padding: '7px 10px 7px 30px',
                        fontSize: '12px',
                        color: 'var(--color-chrome-text)',
                        outline: 'none',
                    }}
                />
                <span style={{
                    position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)',
                    fontSize: '10px', color: 'var(--color-chrome-text-muted)',
                    background: 'rgba(255,255,255,0.1)', borderRadius: '3px', padding: '1px 5px',
                }}>⌘K</span>
            </div>

            <button onClick={toggleTheme} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '6px', borderRadius: '6px',
                color: 'var(--color-chrome-text-muted)',
                transition: 'all 150ms ease',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }} title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Notification Bell */}
            <button style={{
                position: 'relative', background: 'none', border: 'none', cursor: 'pointer',
                padding: '6px', borderRadius: '6px',
                color: 'var(--color-chrome-text-muted)',
                transition: 'all 150ms ease',
            }}>
                <Bell size={17} />
                <span style={{
                    position: 'absolute', top: '2px', right: '2px',
                    width: '7px', height: '7px', borderRadius: '50%',
                    background: 'var(--color-error)',
                }} />
            </button>

            {/* Date/Time */}
            <div style={{ fontSize: '11px', color: 'var(--color-chrome-text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                2026-03-10 22:00 UTC−7
            </div>
        </header>
    )
}
