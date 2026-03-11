import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Shell from './components/layout/Shell'
import Dashboard from './pages/Dashboard'
import AlertHub from './pages/AlertHub'
import IntelHub from './pages/IntelHub'
import IntelReportDetail from './pages/IntelReportDetail'
import HuntHub from './pages/HuntHub'
import HuntProposalDetail from './pages/HuntProposalDetail'
import HuntResults from './pages/HuntResults'
import Login, { isAuthenticated } from './components/auth/Login'

export default function App() {
  const [authed, setAuthed] = useState(isAuthenticated())

  if (!authed) {
    return <Login onSuccess={() => setAuthed(true)} />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Shell />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="alerts" element={<AlertHub />} />
          <Route path="intel" element={<IntelHub />} />
          <Route path="intel/:id" element={<IntelReportDetail />} />
          <Route path="hunts" element={<HuntHub />} />
          <Route path="hunts/:id" element={<HuntProposalDetail />} />
          <Route path="hunts/exec/:id" element={<HuntResults />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

