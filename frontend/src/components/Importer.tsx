import { useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import FileUploadOutlined from '@mui/icons-material/FileUploadOutlined'
import { alpha, styled } from '@mui/material/styles'
import { useImporter } from '../hooks/useImporter'

const DropZone = styled(ButtonBase)(({ theme }) => ({
  width: '100%',
  padding: theme.spacing(5, 2),
  flexDirection: 'column',
  gap: theme.spacing(1),
  borderRadius: theme.shape.borderRadius,
  border: '2px dashed ' + alpha(theme.palette.primary.main, 0.45),
  backgroundColor: alpha(theme.palette.primary.main, 0.04),
  '&:hover, &[data-dragging="true"]': {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.1),
  },
  '& > *': { pointerEvents: 'none' },
}))

export default function Importer() {
  const { file, result, busy, error, choose, submit } = useImporter()
  const input = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)

  return (
    <Stack spacing={3}>
      <Stack spacing={1}>
        <Typography variant="h1">Imports</Typography>
        <Typography color="text.secondary">Check valid and invalid rows in a campaign spend file.</Typography>
      </Stack>
      <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <input ref={input} hidden type="file" accept=".csv" onChange={event => {
          choose(event.currentTarget.files)
          event.currentTarget.value = ''
        }} />
        <DropZone
          data-dragging={drag}
          disabled={busy}
          onClick={() => input.current?.click()}
          onDragOver={event => { event.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={event => {
            event.preventDefault()
            setDrag(false)
            choose(event.dataTransfer.files)
          }}
        >
          <FileUploadOutlined color="primary" fontSize="large" />
          <Typography component="span" variant="subtitle1" sx={{ maxWidth: '100%', overflowWrap: 'anywhere' }}>
            {file ? file.name : <>Drop your CSV here or <Typography component="span" variant="inherit" color="primary">browse files</Typography></>}
          </Typography>
          <Typography component="span" variant="caption" color="text.secondary">
            {file ? file.size.toLocaleString() + ' bytes · Click to replace' : 'UTF-8 CSV · Up to 400 MB'}
          </Typography>
        </DropZone>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}
          sx={{ mt: 3, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">Invalid rows are skipped and counted.</Typography>
          <Button variant="contained" disabled={!file || busy} onClick={submit}>
            {busy ? 'Checking…' : 'Upload CSV'}
          </Button>
        </Stack>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </Paper>
      <Typography role="status">
        {result && <>Rows read: {result.rowsRead} | Valid: {result.validRows} | Invalid: {result.invalidRows}</>}
      </Typography>
    </Stack>
  )
}
