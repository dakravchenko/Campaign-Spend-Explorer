


import { useState } from 'react'
import { select, upload, type ImportResponse } from '../services/importService'

export function useImporter() {
    const [file, setFile] = useState<File>()
    const [result, setResult] = useState<ImportResponse>()
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    function choose(files: FileList | null) {
        const next = select(files)
        if (!next || busy) return
        setFile(next)
        setResult(undefined)
        setError('')
    }

    async function submit() {
        if (!file || busy) return
        setBusy(true)
        setError('')
        setResult(undefined)
        try {
            setResult(await upload(file))
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e))
        } finally {
            setBusy(false)
        }
    }

    return { file, result, busy, error, choose, submit }
}

