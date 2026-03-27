import { readdir, readFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { getPool, closePool } from '../repositories/db'

async function findSqlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []
  for (const e of entries) {
    if (e.isDirectory()) {
      const candidate = resolve(dir, e.name, 'migration.sql')
      try {
        const s = await stat(candidate)
        if (s.isFile()) files.push(candidate)
      }
      catch {
        // ignore
      }
    }
    else if (e.isFile() && e.name.endsWith('.sql')) {
      files.push(resolve(dir, e.name))
    }
  }
  files.sort()
  return files
}

function splitSqlStatements(sql: string): string[] {
  return sql
    .split(';')
    .map(s => s.trim())
    .filter(Boolean)
}

async function applyMigrations() {
  const migrationsDir = resolve(process.cwd(), 'db', 'migrations')
  console.log(`Looking for SQL migrations in ${migrationsDir}`)
  const files = await findSqlFiles(migrationsDir)
  if (files.length === 0) {
    console.log('No migration files found.')
    return
  }

  const pool = getPool()
  try {
    for (const file of files) {
      console.log(`Applying: ${file}`)
      const sql = await readFile(file, 'utf8')
      const statements = splitSqlStatements(sql)
      for (const stmt of statements) {
        try {
          await pool.execute(stmt)
        }
        catch (err) {
          console.error(`Error executing statement from ${file}:`, err)
          throw err
        }
      }
      console.log(`Applied: ${file}`)
    }
    console.log('All migrations applied.')
  }
  finally {
    await closePool()
  }
}

applyMigrations()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Migration failed:', err)
    process.exit(1)
  })
