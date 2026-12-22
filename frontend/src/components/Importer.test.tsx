// @vitest-environment jsdom
import { ThemeProvider } from '@mui/material/styles'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { authenticatedFetch } from '../services/authService'
import { theme } from '../theme'
import Importer from './Importer'

vi.mock('../services/authService', () => ({ authenticatedFetch: vi.fn() }))
const request = vi.mocked(authenticatedFetch)

afterEach(() => {
  cleanup()
  request.mockReset()
})

function setup() {
  const user = userEvent.setup()
  const { container } = render(<ThemeProvider theme={theme}><Importer /></ThemeProvider>)
  const input = container.querySelector<HTMLInputElement>('input[type=file]')!
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Upload CSV' })
  const file = new File(['client,date,channel,campaign,spend,impressions\n'], 'sample.csv', {
    type: 'text/csv',
  })
  return { user, input, button, file }
}

it('enables upload only after a file is selected', async () => {
  const { user, input, button, file } = setup()
  expect(button.disabled).toBe(true)
  await user.upload(input, file)
  expect(screen.getByText(file.name)).toBeTruthy()
  expect(button.disabled).toBe(false)
  expect(request).not.toHaveBeenCalled()
})

it('sends one multipart POST, blocks repeat clicks and clears counts on replacement', async () => {
  const { user, input, button, file } = setup()
  let finish!: (response: Response) => void
  request.mockReturnValueOnce(new Promise(resolve => { finish = resolve }))

  await user.upload(input, file)
  await user.click(button)
  expect(button.disabled).toBe(true)
  await user.keyboard('{Enter}')
  expect(request).toHaveBeenCalledTimes(1)
  const [url, options] = request.mock.calls[0]
  expect(url).toBe('/api/imports')
  expect(options.method).toBe('POST')
  expect((options.body as FormData).get('file')).toBe(file)

  finish(Response.json({ rowsRead: 3, validRows: 2, invalidRows: 1 }, { status: 202 }))
  await screen.findByText('Rows read: 3 | Valid: 2 | Invalid: 1')
  expect(button.disabled).toBe(false)
  await user.upload(input, new File(['replacement'], 'other.csv', { type: 'text/csv' }))
  expect(screen.getByRole('status').textContent).toBe('')
})

it('shows the server error and allows retrying', async () => {
  const { user, input, button, file } = setup()
  request.mockResolvedValueOnce(Response.json({ detail: 'Incorrect CSV header' }, { status: 400 }))
  await user.upload(input, file)
  await user.click(button)
  expect((await screen.findByRole('alert')).textContent).toContain('Incorrect CSV header')
  expect(button.disabled).toBe(false)
  expect(screen.getByRole('status').textContent).toBe('')
})
