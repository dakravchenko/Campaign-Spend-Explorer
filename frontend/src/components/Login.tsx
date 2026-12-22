
    
  
import { useState, type FormEvent } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'

type Props = { onLogin: (username: string, password: string) => Promise<void> }

export default function Login({ onLogin }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await onLogin(String(form.get('username')), String(form.get('password')))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <header><div><span className="mark" aria-hidden="true">▥</span> Spend Explorer</div></header>
      <main>
        <Paper variant="outlined" sx={{ mx: 'auto', mt: 5, maxWidth: 400, p: 4, borderRadius: 3 }}>
          <Stack component="form" spacing={3} onSubmit={submit}>
            <h1>Sign in</h1>
            <TextField name="username" label="Username" autoComplete="username" required />
            <TextField name="password" label="Password" type="password" autoComplete="current-password" required />
            {/* {error && <Alert severity="error">{error}</Alert>} */}
            <Button type="submit" variant="contained" disabled={busy} sx={{ bgcolor: '#087667' }}>
              {busy ? 'Signing in…' : 'Sign in'}
            </Button>
          </Stack>
        </Paper>
      </main>
    </>
  )
}

