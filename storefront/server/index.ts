import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createApp, createOwner } from './app.js'
import { openDatabase } from './db.js'

if (existsSync('.env')) process.loadEnvFile('.env')

export function startServer() {
  const databasePath = resolve(process.env.DATABASE_PATH ?? './data/dartrint.sqlite')
  const db = openDatabase(databasePath)
  if (process.env.OWNER_EMAIL && process.env.OWNER_PASSWORD) {
    createOwner(
      db,
      process.env.OWNER_NAME ?? 'Dartrint Owner',
      process.env.OWNER_EMAIL,
      process.env.OWNER_PASSWORD,
    )
  }

  const app = createApp(db, {
    production: process.env.NODE_ENV === 'production',
    staticDirectory: process.env.NODE_ENV === 'production' ? resolve('dist') : undefined,
  })
  const port = Number(process.env.PORT ?? 3001)
  const server = app.listen(port, () => {
    console.log(`Dartrint API listening on http://localhost:${port}`)
  })
  return { server, db }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) startServer()
