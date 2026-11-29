import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AppShell, OpportunityDetailDrawer } from '@/components'
import { CareerkuProvider } from '@/hooks'
import {
  AnalyzePage,
  AuthPage,
  DiscoverPage,
  ProfilePage,
  WelcomePage,
} from '@/pages'

function AppWorkspaceLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}

export function App() {
  return (
    <CareerkuProvider>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/login" element={<AuthPage initialMode="login" />} />
        <Route path="/register" element={<AuthPage initialMode="register" />} />
        <Route element={<AppWorkspaceLayout />}>
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/dashboard" element={<Navigate to="/discover" replace />} />
          <Route path="/analyze" element={<AnalyzePage />} />
          <Route path="/tracker" element={<Navigate to="/discover" replace />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <OpportunityDetailDrawer />
    </CareerkuProvider>
  )
}

export default App
