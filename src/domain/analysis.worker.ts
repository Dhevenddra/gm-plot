/** Runs the analysis off the main thread so dragging stays smooth (DEC-024). */
import { analyze, type AnalysisInput } from './analyze'

self.onmessage = (e: MessageEvent<{ id: number; input: AnalysisInput }>) => {
  const { id, input } = e.data
  ;(self as unknown as Worker).postMessage({ id, result: analyze(input) })
}
