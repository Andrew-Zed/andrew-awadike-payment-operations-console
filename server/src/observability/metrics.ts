export const metrics = {
  requests: 0,
  errors: 0,
  privilegedActions: 0,
  reconciliationRuns: 0,
  fraudEvaluations: 0,
}

export function metricsSnapshot() {
  return { ...metrics, timestamp: new Date().toISOString() }
}
