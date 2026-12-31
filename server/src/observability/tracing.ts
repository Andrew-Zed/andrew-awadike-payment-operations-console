import { randomBytes } from 'node:crypto'

type Span = {
  traceId: string
  spanId: string
  name: string
  startTimeUnixNano: string
  attributes: Array<{ key: string; value: { stringValue: string } }>
}

export function startSpan(name: string, attributes: Record<string, string> = {}) {
  return {
    traceId: randomBytes(16).toString('hex'),
    spanId: randomBytes(8).toString('hex'),
    name,
    startTimeUnixNano: `${BigInt(Date.now()) * 1_000_000n}`,
    attributes: Object.entries(attributes).map(([key, value]) => ({ key, value: { stringValue: value } })),
  }
}

export async function endSpan(span: Span, statusCode: number) {
  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT ?? 'http://127.0.0.1:4318/v1/traces'
  const payload = {
    resourceSpans: [{
      resource: { attributes: [{ key: 'service.name', value: { stringValue: 'payops-api' } }] },
      scopeSpans: [{
        scope: { name: 'payops-api', version: '1.0.0' },
        spans: [{
          ...span,
          endTimeUnixNano: `${BigInt(Date.now()) * 1_000_000n}`,
          kind: 2,
          status: { code: statusCode >= 400 ? 2 : 1 },
          attributes: [...span.attributes, { key: 'http.status_code', value: { stringValue: String(statusCode) } }],
        }],
      }],
    }],
  }
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!response.ok) console.warn(`OTLP trace export failed: HTTP ${response.status}`)
  } catch (error) {
    console.warn('OTLP trace export failed', error)
  }
}
