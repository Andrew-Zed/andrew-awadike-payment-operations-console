import { EventEmitter } from 'node:events'

export const operationsEventBus = new EventEmitter()
operationsEventBus.setMaxListeners(100)

export function publishOperationEvent(type: string, payload: unknown) {
  operationsEventBus.emit('operation', { type, payload, timestamp: new Date().toISOString() })
}
