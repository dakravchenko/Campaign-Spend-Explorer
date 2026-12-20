import { useEffect, useState } from 'react'

type HealthResponse = {
  status: string
  service: string
}

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/health')
      .then(async (response) => {
        if (!response.ok) throw new Error(`API returned ${response.status}`)
        return response.json() as Promise<HealthResponse>
      })
      .then(setHealth)
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : 'Unknown API error')
      })
  }, [])

  return (
    <main className="container">
      <div className="eyebrow">FULL-STACK STARTER</div>
      <h1>Spring Boot + React</h1>
      <p className="intro">
        Your React 19 and TypeScript frontend is connected to a Spring Boot API
        backed by PostgreSQL.
      </p>

      <section className="status-card">
        <div>
          <div className="label">BACKEND API</div>
          <div className="status">
            <span className={`dot ${health ? 'online' : error ? 'offline' : ''}`} />
            {health ? `Connected · ${health.status}` : error ? 'Connection failed' : 'Checking…'}
          </div>
          {error && <p className="error">{error}</p>}
        </div>
        <code>GET /api/health</code>
      </section>

      <footer>React 19 · TypeScript · Spring Boot 4.1 · PostgreSQL 17</footer>
    </main>
  )
}
