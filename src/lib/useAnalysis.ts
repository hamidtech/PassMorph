import { useEffect, useRef, useState } from 'react'
import type { AnalysisRequest } from './strength.worker'

export function useAnalysis<T>() {
  const worker = useRef<Worker | undefined>(undefined)
  const [result, setResult] = useState<T>()
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => () => worker.current?.terminate(), [])

  function clear() {
    worker.current?.terminate()
    worker.current = undefined
    setResult(undefined)
    setPending(false)
    setStatus('')
  }

  function run(request: AnalysisRequest) {
    clear()
    const active = new Worker(new URL('./strength.worker.ts', import.meta.url), { type: 'module' })
    worker.current = active
    setPending(true)
    function finish(message?: { result?: T; error?: string }) {
      if (worker.current !== active) return
      active.terminate()
      worker.current = undefined
      setPending(false)
      setResult(message?.result)
      setStatus(message?.error ?? (message ? 'Analysis complete.' : 'The local analyzer failed to load.'))
    }
    active.onmessage = ({ data }: MessageEvent<{ result?: T; error?: string }>) => finish(data)
    active.onerror = () => finish()
    active.postMessage(request)
  }
  return { result, status, pending, run, clear }
}
