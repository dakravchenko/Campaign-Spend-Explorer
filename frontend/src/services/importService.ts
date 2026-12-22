import { authenticatedFetch } from "./authService"

export type ImportResponse = {
  rowsRead: number
  validRows: number
  invalidRows: number
}

export function select(files: FileList | null) {
  return files?.item(0) ?? undefined
}

export async function upload(file: File): Promise<ImportResponse> {
  const body = new FormData()
  body.append('file', file)

  const response = await authenticatedFetch('/api/imports', {
    method: 'POST',
    headers: { 'X-CSV-Upload': 'true', Accept: 'application/json, application/problem+json' },
    body
  })

  if (!response.ok) {
    const problem = await response.json().catch(() => null)
    throw new Error(problem?.detail || problem?.message || problem?.error || response.statusText)
  }
  return response.json()
}