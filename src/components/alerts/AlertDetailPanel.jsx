import { useState, useEffect, useRef, useCallback } from 'react'
import { X, Monitor, Shield, Activity, Zap, MessageSquare, Copy, Check, ChevronRight, AlertTriangle } from 'lucide-react'
import { SeverityBadge, PriorityBadge, StatusBadge, SourceIcon } from '../ui/Badge'
import AlertTabOverview from './AlertTabOverview'
import AlertTabReport from './AlertTabReport'
import AlertTabBehavior from './AlertTabBehavior'
import AlertTabActions from './AlertTabActions'
import { streamKindoChat, buildSystemPrompt } from '../../lib/kindoApi'

const SUGGESTED_PROMPTS = [
    'What are the recommended containment steps?',
    'Is this hostname associated with other incidents?',
    'Explain the MITRE techniques observed',
    'What is the potential blast radius?',
    'Summarize the attack chain in plain language',
    'What credentials may have been compromised?',
]

const API_KEY_CONFIGURED = import.meta.env.VITE_KINDO_API_KEY && import.meta.env.VITE_KINDO_API_KEY !== 'your-kindo-api-key-here'

const ERROR_MESSAGES = {
    KINDO_API_KEY_MISSING: 'API key not configured. Add VITE_KINDO_API_KEY to your .env file and restart the dev server.',
    KINDO_UNAUTHORIZED: 'API key rejected (401). Check that your Kindo API key is correct.',
    KINDO_RATE_LIMITED: 'Rate limited (429). Please wait a moment before sending another message.',
}

function renderMarkdown(text) {
    // Very lightweight markdown: bold, bullets
    return text
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/^- (.+)/gm, '<span style="display:block;padding-left:10px">▸ $1</span>')
        .replace(/^\d+\. (.+)/gm, (_, l) => `<span style="display:block;padding-left:10px">${l}</span>`)
}

function ChatTab({ alert }) {
    const [messages, setMessages] = useState([])       // [{role, content, id, error?}]
    const [history, setHistory] = useState([])          // [{role:user|assistant, content}] sent to API
    const [input, setInput] = useState('')
    const [streaming, setStreaming] = useState(false)
    const [copied, setCopied] = useState(null)
    const bottomRef = useRef(null)
    const abortRef = useRef(null)

    const systemPrompt = buildSystemPrompt(alert)

    const sendMessage = useCallback(async (text) => {
        const msg = (text || input).trim()
        if (!msg || streaming) return
        setInput('')

        // Abort any in-progress stream
        if (abortRef.current) abortRef.current.abort()
        const controller = new AbortController()
        abortRef.current = controller

        const userMsg = { role: 'user', content: msg, id: Date.now() }
        const aiId = Date.now() + 1
        const aiMsg = { role: 'ai', content: '', id: aiId }

        setMessages(m => [...m, userMsg, aiMsg])
        setStreaming(true)

        const nextHistory = [...history, { role: 'user', content: msg }]

        try {
            let fullText = ''
            await streamKindoChat(
                [{ role: 'system', content: systemPrompt }, ...nextHistory],
                (chunk) => {
                    fullText += chunk
                    setMessages(m => m.map(m2 => m2.id === aiId ? { ...m2, content: fullText } : m2))
                },
                controller.signal,
            )
            setHistory([...nextHistory, { role: 'assistant', content: fullText }])
        } catch (err) {
            if (err.name === 'AbortError') return // intentional cancel
            const key = err.message?.split(':')[0]
            const errText = ERROR_MESSAGES[key] || `Error: ${err.message}`
            setMessages(m => m.map(m2 => m2.id === aiId ? { ...m2, content: errText, error: true } : m2))
        } finally {
            setStreaming(false)
        }
    }, [input, streaming, history, systemPrompt])

    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

    return (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>

            {/* API key not configured banner */}
            {!API_KEY_CONFIGURED && (
                <div style={{ margin: '10px 14px 0', background: 'rgba(210,153,34,0.1)', border: '1px solid rgba(210,153,34,0.4)', borderRadius: '6px', padding: '10px 12px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                    <AlertTriangle size={14} style={{ color: '#d29922', flexShrink: 0, marginTop: '1px' }} />
                    <div style={{ fontSize: '11px', color: '#d29922', lineHeight: 1.6 }}>
                        <strong>Kindo API key not configured.</strong> Add <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 4px', borderRadius: '3px' }}>VITE_KINDO_API_KEY=your-key</code> to <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 4px', borderRadius: '3px' }}>sentinel/.env</code> and restart the dev server. Get your key at <strong>app.kindo.ai → Settings → API</strong>.
                    </div>
                </div>
            )}

            {/* Message list */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {messages.length === 0 && (
                    <div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', textAlign: 'center', marginBottom: '12px' }}>Alert context loaded — ask anything about this alert</div>
                        {SUGGESTED_PROMPTS.map(p => (
                            <button key={p} onClick={() => sendMessage(p)} disabled={!API_KEY_CONFIGURED} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: '6px', background: 'var(--color-recessed)', border: '1px solid var(--color-border-soft)', borderRadius: '4px', padding: '8px 12px', fontSize: '12px', color: API_KEY_CONFIGURED ? 'var(--color-text-secondary)' : 'var(--color-text-tertiary)', cursor: API_KEY_CONFIGURED ? 'pointer' : 'not-allowed', marginBottom: '6px', textAlign: 'left', opacity: API_KEY_CONFIGURED ? 1 : 0.5 }}>
                                <ChevronRight size={11} style={{ color: 'var(--color-accent)', flexShrink: 0 }} />{p}
                            </button>
                        ))}
                    </div>
                )}
                {messages.map(msg => (
                    <div key={msg.id} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                        <div style={{ maxWidth: '90%', background: msg.error ? 'rgba(248,81,73,0.08)' : msg.role === 'user' ? 'rgba(107,154,184,0.1)' : 'var(--color-recessed)', border: `1px solid ${msg.error ? 'rgba(248,81,73,0.3)' : msg.role === 'user' ? 'rgba(107,154,184,0.3)' : 'var(--color-border-soft)'}`, borderRadius: '6px', padding: '10px 12px', fontSize: '12px', color: msg.error ? '#f85149' : 'var(--color-text-secondary)', lineHeight: 1.6, position: 'relative' }}>
                            {msg.role === 'ai' && (
                                <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: msg.error ? '#f85149' : 'var(--color-accent)', marginBottom: '6px' }}>
                                    {msg.error ? '⚠ Error' : 'Cyber Digital Analyst AI'}
                                </div>
                            )}
                            <div
                                style={{ whiteSpace: 'pre-line' }}
                                dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) + (streaming && msg === messages[messages.length - 1] && msg.role === 'ai' ? '<span class="cursor-blink">▌</span>' : '') }}
                            />
                            {msg.role === 'ai' && msg.content && !streaming && !msg.error && (
                                <button onClick={() => { navigator.clipboard.writeText(msg.content); setCopied(msg.id); setTimeout(() => setCopied(null), 2000) }} style={{ position: 'absolute', top: '8px', right: '8px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', padding: '2px' }}>
                                    {copied === msg.id ? <Check size={11} /> : <Copy size={11} />}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '10px 14px', borderTop: '1px solid var(--color-border-soft)', display: 'flex', gap: '8px' }}>
                <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    placeholder={API_KEY_CONFIGURED ? 'Ask about this alert...' : 'Configure API key to enable chat'}
                    disabled={streaming || !API_KEY_CONFIGURED}
                    style={{ flex: 1, background: 'var(--color-recessed)', border: '1px solid var(--color-border-soft)', borderRadius: '4px', padding: '8px 10px', fontSize: '12px', color: 'var(--color-text-primary)', outline: 'none' }}
                />
                <button
                    onClick={() => sendMessage()}
                    disabled={streaming || !API_KEY_CONFIGURED || !input.trim()}
                    style={{ background: streaming ? 'var(--color-recessed)' : 'var(--color-accent)', border: streaming ? '1px solid var(--color-border-strong)' : 'none', borderRadius: '4px', padding: '0 14px', fontSize: '11px', fontWeight: 600, color: streaming ? 'var(--color-text-tertiary)' : '#0d1117', cursor: (streaming || !API_KEY_CONFIGURED) ? 'not-allowed' : 'pointer', opacity: (!API_KEY_CONFIGURED || !input.trim()) ? 0.5 : 1, transition: 'all 150ms ease', minWidth: '60px' }}
                >
                    {streaming ? '...' : 'Send'}
                </button>
            </div>
        </div>
    )
}

export default function AlertDetailPanel({ alert, onClose }) {
    const [tab, setTab] = useState('overview')
    const [actionFeedback, setActionFeedback] = useState(null)

    const handleAction = (label) => {
        setActionFeedback(`✓ ${label}`)
        setTimeout(() => setActionFeedback(null), 3000)
    }

    const TABS = [
        { id: 'overview', label: 'Overview', icon: Monitor },
        { id: 'report', label: 'Investigation Report', icon: Shield },
        { id: 'behavior', label: 'Behavior', icon: Activity },
        { id: 'actions', label: 'Actions', icon: Zap },
        { id: 'chat', label: 'AI Chat', icon: MessageSquare },
    ]

    return (
        <>
            <div className="backdrop" onClick={onClose} />
            <div className="slide-in-right" style={{
                position: 'fixed', top: '56px', right: 0,
                width: '920px',
                height: 'calc(100vh - 56px)',
                background: 'var(--color-surface)', borderLeft: '1px solid var(--color-border-strong)',
                display: 'flex', flexDirection: 'column', zIndex: 50,
                boxShadow: '-8px 0 32px rgba(0,0,0,0.6)',
            }}>
                {/* Header */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border-strong)', flexShrink: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap', flex: 1, paddingRight: '8px' }}>
                            <SeverityBadge severity={alert.severity} />
                            <PriorityBadge priority={alert.priority} />
                            <StatusBadge status={alert.status} />
                        </div>
                        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', padding: '2px', flexShrink: 0 }}>
                            <X size={16} />
                        </button>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: '4px' }}>{alert.alert_name}</div>
                    <div style={{ display: 'flex', gap: '10px', fontSize: '11px', color: 'var(--color-text-tertiary)', marginBottom: '10px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><SourceIcon source={alert.detection_source} /> {alert.detection_source}</span>
                        {alert.hostname && <span>· {alert.hostname}</span>}
                        {alert.username && <span>· {alert.username}</span>}
                    </div>

                    {/* Quick Actions */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {[
                            { label: 'Close as FP', v: 'warning', show: alert.status !== 'false_positive' },
                            { label: 'Resolve', v: 'success', show: alert.status === 'new' },
                            { label: 'Isolate Endpoint', v: 'danger', show: !!alert.hostname },
                            { label: 'Re-investigate', v: 'default', show: true },
                            { label: 'Escalate', v: 'accent', show: true },
                        ].filter(b => b.show).map(({ label, v }) => {
                            const C = { default: ['var(--color-recessed)', 'var(--color-border-strong)', 'var(--color-text-secondary)'], danger: ['rgba(248,81,73,0.1)', 'rgba(248,81,73,0.4)', '#f85149'], warning: ['rgba(210,153,34,0.1)', 'rgba(210,153,34,0.4)', '#d29922'], success: ['rgba(63,185,80,0.1)', 'rgba(63,185,80,0.4)', '#3fb950'], accent: ['rgba(107,154,184,0.1)', 'rgba(107,154,184,0.4)', '#6b9ab8'] }[v]
                            return (
                                <button key={label} onClick={() => handleAction(label)} style={{ background: C[0], border: `1px solid ${C[1]}`, color: C[2], borderRadius: '4px', padding: '5px 10px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                                    {label}
                                </button>
                            )
                        })}
                    </div>
                    {actionFeedback && <div style={{ marginTop: '6px', fontSize: '11px', color: '#3fb950', fontWeight: 600 }}>{actionFeedback}</div>}
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border-strong)', flexShrink: 0, overflowX: 'auto' }}>
                    {TABS.map(({ id, label, icon: Icon }) => (
                        <button key={id} onClick={() => setTab(id)} style={{ flex: '0 0 auto', padding: '9px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: tab === id ? 700 : 400, color: tab === id ? 'var(--color-accent)' : 'var(--color-text-secondary)', borderBottom: tab === id ? '2px solid var(--color-accent)' : '2px solid transparent', transition: 'all 150ms ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
                            <Icon size={12} />{label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    {tab === 'overview' && <AlertTabOverview alert={alert} />}
                    {tab === 'report' && <AlertTabReport alert={alert} />}
                    {tab === 'behavior' && <AlertTabBehavior alert={alert} />}
                    {tab === 'actions' && <AlertTabActions alert={alert} />}
                    {tab === 'chat' && <ChatTab alert={alert} />}
                </div>
            </div>
        </>
    )
}
