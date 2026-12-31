import { ormConfig } from '../config/ormConfig.js'
import { seed } from '../seed.js'

await ormConfig.initialize()
await seed(ormConfig)
await ormConfig.destroy()
console.log('PayOps database seeded')
