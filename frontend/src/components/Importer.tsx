


import { useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Paper from '@mui/material/Paper'
import FileUploadOutlined from '@mui/icons-material/FileUploadOutlined'
import { useImporter } from '../hooks/useImporter'

export default function Importer() {
    const { file, result, busy, error, choose, submit } = useImporter()
    const input = useRef<HTMLInputElement>(null)
    const [drag, setDrag] = useState(false)

    return (
        <>
            <header><div><span className="mark" aria-hidden="true">▥</span> Spend Explorer</div></header>
            <main>
                <h1>Imports</h1>
                <p>Check valid and invalid rows in a campaign spend file.</p>
                <Paper component="section" variant="outlined" sx={{ borderRadius: 3 }}>
                    <input ref={input} hidden type="file" accept=".csv" onChange={event => {
                        choose(event.currentTarget.files)
                        event.currentTarget.value = ''
                    }} />
                    <ButtonBase
                        className={drag ? 'drop drag' : 'drop'}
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
                        <FileUploadOutlined fontSize="large" />
                        <strong>{file ? file.name : <>Drop your CSV here or <u>browse files</u></>}</strong>
                        <small>{file ? file.size.toLocaleString() + ' bytes · Click to replace' : 'UTF-8 CSV · Up to 400 MB'}</small>
                    </ButtonBase>
                    <footer>
                        <span>Invalid rows are skipped and counted.</span>
                        <Button variant="contained" disabled={!file || busy} onClick={submit}
                            sx={{ bgcolor: '#087667', textTransform: 'none', whiteSpace: 'nowrap' }}>
                            {busy ? 'Checking…' : 'Upload CSV'}
                        </Button>
                    </footer>
                    {/* {error && <Alert color='error'>{error}</Alert>} */}
                </Paper>
                <div role="status">
                    {result && <>Rows read: {result.rowsRead} | Valid: {result.validRows} | Invalid: {result.invalidRows}</>}
                </div>
            </main>
        </>
    )
}