import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import AppBar from '@mui/material/AppBar'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import BarChartRounded from '@mui/icons-material/BarChartRounded'
import Button from '@mui/material/Button'
import Importer from './components/Importer'
import { login, logout } from './services/authService'
import Login from './components/Login'

export default function App() {
  const [authenticated, setAuthenticated] = useState(false)

  async function signIn(username: string, password: string) {
    await login(username, password)
    setAuthenticated(true)
  }

  function signOut() {
    logout()
    setAuthenticated(false)
  }

  return (
    <BrowserRouter>
      <AppBar>
        <Container maxWidth="md">
          <Toolbar disableGutters sx={{ gap: 1 }}>
            <BarChartRounded color="primary" />
            <Typography variant="subtitle1" component="span" sx={{ flexGrow: 1 }}>
              Spend Explorer
            </Typography>
            {authenticated && <Button onClick={signOut}>Sign out</Button>}
          </Toolbar>
        </Container>
      </AppBar>

      <Container component="main" maxWidth="md" sx={{ py: { xs: 4, sm: 7 } }}>
        <Routes>
          {authenticated ? (
            <Route path="/importer" element={<Importer />} />
          ) : (
            <Route path="/login" element={<Login onLogin={signIn} />} />
          )}

          <Route
            path="*"
            element={
              <Navigate
                to={authenticated ? '/importer' : '/login'}
                replace
              />
            }
          />
        </Routes>
      </Container>
    </BrowserRouter>
  )
}
