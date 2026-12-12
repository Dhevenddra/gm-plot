import { useEffect, useRef, useState } from 'react'
import { analyze, type AnalysisInput, type AnalysisResult } from '../domain/analyze'

/**
 * Analysis in a Web Worker. The first result is computed synchronously so the page never opens
 * empty; after that only the latest input is computed (inputs that arrive mid-run are coalesced).
 * Falls back to the main thread if the worker cannot start.
 */
export function useAnalysis(input: AnalysisInput): AnalysisResult {
  const [result, setResult] = useState<AnalysisResult>(() => analyze(input))
  const worker = useRef<Worker | null>(null)
  const busy = useRef(false)
  const pending = useRef<AnalysisInput | null>(null)
  const first = useRef(true)
  const seq = useRef(0)

  const send = (inp: AnalysisInput) => {
    busy.current = true
    worker.current!.postMessage({ id: ++seq.current, input: inp })
  }

  useEffect(() => {
    let w: Worker
    try {
      w = new Worker(new URL('../domain/analysis.worker.ts', import.meta.url), { type: 'module' })
    } catch {
      return
    }
    worker.current = w
    w.onmessage = (e: MessageEvent<{ id: number; result: AnalysisResult }>) => {
      busy.current = false
      if (pending.current) {
        const next = pending.current
        pending.current = null
        send(next)
      }
      setResult(e.data.result)
    }
    w.onerror = () => {
      worker.current = null
      busy.current = false
    }
    return () => {
      w.terminate()
      worker.current = null
    }
  }, [])

  useEffect(() => {
    if (first.current) { first.current = false; return } // already computed synchronously
    if (!worker.current) { setResult(analyze(input)); return }
    if (busy.current) pending.current = input
    else send(input)
  }, [input])

  return result
}
