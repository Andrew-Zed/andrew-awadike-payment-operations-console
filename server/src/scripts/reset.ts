import { ormConfig } from '../config/ormConfig.js'
import { seed } from '../seed.js'

await ormConfig.initialize()
await ormConfig.dropDatabase()
await ormConfig.runMigrations()
await seed(ormConfig)
await ormConfig.destroy()
console.log('PayOps database reset, migrated, and seeded')
