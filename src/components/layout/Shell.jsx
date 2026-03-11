import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

export default function Shell() {
    const [collapsed, setCollapsed] = useState(false)

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-bg-base)' }}>
            <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
                <TopBar />
                <main style={{
                    flex: 1,
                    overflowY: 'auto',
                    background: 'var(--color-bg-base)',
                    padding: '20px 24px',
                }}>
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
