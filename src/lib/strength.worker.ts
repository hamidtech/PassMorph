import { analyzeStrength, evaluatePattern } from './strength'
import type { PatternOptions } from './pattern'

export type AnalysisRequest = { type: 'password'; value: string } | { type: 'pattern'; options: PatternOptions }
export type StrengthResponse = ReturnType<typeof analyzeStrength> | ReturnType<typeof evaluatePattern>

self.addEventListener('message', ({ data }: MessageEvent<AnalysisRequest>) => {
  try {
    const result = data.type === 'password' ? analyzeStrength(data.value) : evaluatePattern(data.options)
    self.postMessage({ result })
  } catch (error) {
    self.postMessage({ error: error instanceof RangeError ? error.message : 'Unable to analyze these inputs.' })
  }
})
