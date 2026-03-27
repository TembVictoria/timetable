/**
 * Один раз (или после смены CSV) собирает db/migrations/seed-schedule.json.
 * Редактируйте JSON при необходимости, затем npm run db:seed.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  defaultCsvBasename,
  parseScheduleCsvFile,
  type SeedSchedulePayload,
} from './csvImport.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const migrationsDir = path.join(__dirname, 'migrations')
const outPath = path.join(migrationsDir, 'seed-schedule.json')

const csvArg = process.argv[2]
const csvPath = csvArg
  ? path.resolve(process.cwd(), csvArg)
  : path.join(migrationsDir, defaultCsvBasename())

if (!fs.existsSync(csvPath)) {
  console.error(`Файл не найден: ${csvPath}`)
  process.exit(1)
}

const rows = parseScheduleCsvFile(csvPath)
const payload: SeedSchedulePayload = { rows }

fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf-8')
console.log(`Записано строк: ${rows.length} → ${outPath}`)
