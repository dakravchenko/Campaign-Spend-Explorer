

let authorization: string | undefined

export async function login(username: string, password: string) {
    const bytes = new TextEncoder().encode(username + ':' + password)
    const header = 'Basic ' + btoa(String.fromCharCode(...bytes))
    const response = await fetch('/api/health', {
        credentials: 'omit',
        redirect: 'error',
        headers: { Authorization: header, Accept: 'application/json' }
    })

    if (!response.ok) {
        const problem = await response.json().catch(() => null)
        throw new Error(problem?.detail || problem?.message || response.statusText)
    }
    const health = await response.json()
    if (health.service !== 'backend') throw new Error('Could not verify the login.')
    authorization = header
}

export function logout() {
    authorization = undefined
}

export async function authenticatedFetch(path: string, options: RequestInit) {
    const headers = new Headers(options.headers)
    if (authorization) headers.set('Authorization', authorization)
    const response = await fetch(path, { ...options, headers, credentials: 'omit', redirect: 'error' })
    if (response.status === 401) {
        logout()
        window.location.replace('/login')
    }
    return response
}

