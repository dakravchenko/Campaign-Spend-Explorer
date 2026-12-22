import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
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
      {authenticated && (
        <Button
          onClick={signOut}
          sx={{ position: 'absolute', right: '4%', top: 14, color: 'white' }}
        >
          Sign out
        </Button>
      )}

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
    </BrowserRouter>
  )
}