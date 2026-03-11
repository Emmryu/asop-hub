import { useState } from 'react'

const APP_USER = import.meta.env.VITE_APP_USER || 'demo'
const APP_PASS = import.meta.env.VITE_APP_PASS || 'sentinel'

export function isAuthenticated() {
    return sessionStorage.getItem('cda_auth') === 'true'
}

export function logout() {
    sessionStorage.removeItem('cda_auth')
    window.location.reload()
}

export default function Login({ onSuccess }) {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(false)
    const [shaking, setShaking] = useState(false)

    const handleSubmit = (e) => {
        e.preventDefault()
        if (username.trim() === APP_USER && password === APP_PASS) {
            sessionStorage.setItem('cda_auth', 'true')
            onSuccess()
        } else {
            setError(true)
            setShaking(true)
            setTimeout(() => setShaking(false), 500)
            setTimeout(() => setError(false), 3000)
        }
    }

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'var(--color-bg)',
            backgroundImage: 'radial-gradient(ellipse at 30% 40%, rgba(107,154,184,0.06) 0%, transparent 60%), radial-gradient(ellipse at 70% 70%, rgba(107,154,184,0.04) 0%, transparent 50%)',
        }}>
            {/* Subtle grid overlay */}
            <div style={{
                position: 'fixed', inset: 0, pointerEvents: 'none',
                backgroundImage: 'linear-gradient(var(--color-border-soft) 1px, transparent 1px), linear-gradient(90deg, var(--color-border-soft) 1px, transparent 1px)',
                backgroundSize: '40px 40px', opacity: 0.3,
            }} />

            <div style={{
                position: 'relative', width: '360px',
                animation: shaking ? 'shake 0.4s ease' : undefined,
            }}>
                {/* Logo / Brand */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        width: '48px', height: '48px', borderRadius: '12px',
                        background: 'linear-gradient(135deg, rgba(107,154,184,0.2), rgba(107,154,184,0.05))',
                        border: '1px solid rgba(107,154,184,0.3)',
                        marginBottom: '14px',
                    }}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2L3 7l9 5 9-5-9-5z" /><path d="M3 12l9 5 9-5" /><path d="M3 17l9 5 9-5" />
                        </svg>
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-text-primary)', letterSpacing: '-0.3px' }}>
                        Cyber Digital Analyst
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginTop: '4px', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                        SOC Platform
                    </div>
                </div>

                {/* Login card */}
                <div style={{
                    background: 'var(--color-surface)',
                    border: `1px solid ${error ? 'rgba(248,81,73,0.5)' : 'var(--color-border-strong)'}`,
                    borderRadius: '10px', padding: '28px',
                    boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
                    transition: 'border-color 200ms ease',
                }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '20px' }}>
                        Sign in to continue
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div>
                            <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: '6px' }}>
                                Username
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                autoFocus
                                autoComplete="username"
                                placeholder="Enter username"
                                style={{
                                    width: '100%', boxSizing: 'border-box',
                                    background: 'var(--color-recessed)',
                                    border: `1px solid ${error ? 'rgba(248,81,73,0.4)' : 'var(--color-border-soft)'}`,
                                    borderRadius: '6px', padding: '9px 12px',
                                    fontSize: '13px', color: 'var(--color-text-primary)',
                                    outline: 'none', transition: 'border-color 150ms ease',
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: '6px' }}>
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                autoComplete="current-password"
                                placeholder="Enter password"
                                style={{
                                    width: '100%', boxSizing: 'border-box',
                                    background: 'var(--color-recessed)',
                                    border: `1px solid ${error ? 'rgba(248,81,73,0.4)' : 'var(--color-border-soft)'}`,
                                    borderRadius: '6px', padding: '9px 12px',
                                    fontSize: '13px', color: 'var(--color-text-primary)',
                                    outline: 'none', transition: 'border-color 150ms ease',
                                }}
                            />
                        </div>

                        {error && (
                            <div style={{ fontSize: '12px', color: '#f85149', background: 'rgba(248,81,73,0.08)', border: '1px solid rgba(248,81,73,0.3)', borderRadius: '5px', padding: '8px 10px' }}>
                                Invalid username or password.
                            </div>
                        )}

                        <button
                            type="submit"
                            style={{
                                marginTop: '4px',
                                background: 'var(--color-accent)', border: 'none',
                                borderRadius: '6px', padding: '10px',
                                fontSize: '13px', fontWeight: 700,
                                color: '#0d1117', cursor: 'pointer',
                                transition: 'opacity 150ms ease',
                                letterSpacing: '0.2px',
                            }}
                        >
                            Sign In
                        </button>
                    </form>
                </div>

                <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '10px', color: 'var(--color-text-tertiary)', letterSpacing: '0.5px' }}>
                    AUTHORIZED ACCESS ONLY
                </div>
            </div>

            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    20% { transform: translateX(-8px); }
                    40% { transform: translateX(8px); }
                    60% { transform: translateX(-5px); }
                    80% { transform: translateX(5px); }
                }
            `}</style>
        </div>
    )
}
