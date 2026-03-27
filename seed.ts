import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import {
  SEED_DEFAULT_EDUCATION_FORM,
  SEED_DEFAULT_EDUCATION_LEVEL,
} from '../shared/scheduleCatalog.ts'
import {
  type SeedSchedulePayload,
  type SeedScheduleTeacher,
} from './csvImport.ts'
import { closePool, getPool } from '../repositories/db.ts'

function normalizeTeachers(raw: unknown): SeedScheduleTeacher[] {
  if (!Array.isArray(raw) || raw.length === 0)
    return []
  const out: SeedScheduleTeacher[] = []
  for (const t of raw) {
    if (!t || typeof t !== 'object')
      continue
    const o = t as Record<string, unknown>
    const name = String(o.name ?? '').trim()
    if (!name)
      continue
    const position = String(o.position ?? '').trim() || '—'
    out.push({ name, position })
  }
  return out
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const seedJsonPath = path.join(__dirname, 'migrations', 'seed-schedule.json')

async function selectId(
  sql: string,
  params: unknown[],
): Promise<number | null> {
  const pool = getPool()
  const [rows] = await pool.execute<RowDataPacket[]>(sql, params)
  return rows.length ? Number(rows[0]!.id) : null
}

async function upsertInstitute(code: string, displayName: string): Promise<number> {
  const existing = await selectId('SELECT id FROM Institute WHERE code = ? LIMIT 1', [code])
  if (existing != null)
    return existing
  const pool = getPool()
  const [res] = await pool.execute<ResultSetHeader>(
    'INSERT INTO Institute (code, name) VALUES (?, ?)',
    [code, displayName],
  )
  return res.insertId
}

async function upsertGroup(
  name: string,
  instituteId: number,
  course: number,
  programCode: string,
  studentCount: number,
): Promise<number> {
  const pool = getPool()
  const existing = await selectId('SELECT id FROM `Group` WHERE name = ? LIMIT 1', [name])
  if (existing != null) {
    await pool.execute(
      `UPDATE \`Group\` SET instituteId = ?, course = ?, programCode = ?, educationForm = ?, educationLevel = ?, studentCount = ? WHERE id = ?`,
      [
        instituteId,
        course,
        programCode,
        SEED_DEFAULT_EDUCATION_FORM,
        SEED_DEFAULT_EDUCATION_LEVEL,
        studentCount,
        existing,
      ],
    )
    return existing
  }
  const [res] = await pool.execute<ResultSetHeader>(
    `INSERT INTO \`Group\` (instituteId, name, course, programCode, educationForm, educationLevel, studentCount) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      instituteId,
      name,
      course,
      programCode,
      SEED_DEFAULT_EDUCATION_FORM,
      SEED_DEFAULT_EDUCATION_LEVEL,
      studentCount,
    ],
  )
  return res.insertId
}

async function upsertSubject(subjectName: string, department: string): Promise<number> {
  const existing = await selectId(
    'SELECT id FROM Subject WHERE name = ? AND department = ? LIMIT 1',
    [subjectName, department],
  )
  if (existing != null)
    return existing
  const pool = getPool()
  const [res] = await pool.execute<ResultSetHeader>(
    'INSERT INTO Subject (name, department) VALUES (?, ?)',
    [subjectName, department],
  )
  return res.insertId
}

async function upsertTeacher(teacherName: string, position: string): Promise<number> {
  const pool = getPool()
  const existing = await selectId('SELECT id FROM Teacher WHERE name = ? LIMIT 1', [teacherName])
  if (existing != null) {
    await pool.execute('UPDATE Teacher SET position = ? WHERE id = ?', [position, existing])
    return existing
  }
  const [res] = await pool.execute<ResultSetHeader>(
    'INSERT INTO Teacher (name, position) VALUES (?, ?)',
    [teacherName, position],
  )
  return res.insertId
}

async function clearTables() {
  const pool = getPool()
  await pool.execute('DELETE FROM ScheduleEntry')
  await pool.execute('DELETE FROM `Group`')
  await pool.execute('DELETE FROM Subject')
  await pool.execute('DELETE FROM Teacher')
  await pool.execute('DELETE FROM Institute')
}

async function main() {
  if (!fs.existsSync(seedJsonPath)) {
    console.error(
      `Нет файла ${seedJsonPath}. Соберите данные: npm run build:seed-data`,
    )
    process.exit(1)
  }

  const payload = JSON.parse(
    fs.readFileSync(seedJsonPath, 'utf-8'),
  ) as SeedSchedulePayload

  if (!Array.isArray(payload.rows)) {
    console.error('Неверный формат seed-schedule.json: нужен массив rows.')
    process.exit(1)
  }

  await clearTables()

  let created = 0
  let skippedNoTeacher = 0

  for (let ri = 0; ri < payload.rows.length; ri++) {
    const row = payload.rows[ri]!
    const teachers = normalizeTeachers(row.teachers)
    if (!teachers.length) {
      skippedNoTeacher++
      console.warn(`Запись ${ri + 1} в seed-schedule.json: нет преподавателя, пропуск`)
      continue
    }

    const parts = row.groupName.split('-')
    const course = Number.parseInt(parts[0] ?? '', 10)
    const programCode = parts[1] ?? ''
    if (Number.isNaN(course) || !programCode) {
      console.warn(
        `Запись ${ri + 1} в seed-schedule.json: неразборчивое имя группы "${row.groupName}", пропуск`,
      )
      continue
    }

    let dateVal: Date | null = null
    if (row.dateStr) {
      const [m, d, y] = row.dateStr.split('/')
      if (m && d && y) {
        dateVal = new Date(Number.parseInt(y, 10), Number.parseInt(m, 10) - 1, Number.parseInt(d, 10))
      }
    }

    let timeStart = ''
    let timeEnd = ''
    if (row.timeStr.includes('-')) {
      const [start, end] = row.timeStr.split('-')
      timeStart = start.trim()
      timeEnd = end.trim()
    }

    const instituteId = await upsertInstitute(row.instituteCode, row.instituteCode)
    const groupId = await upsertGroup(
      row.groupName,
      instituteId,
      course,
      programCode,
      row.studentCount,
    )
    const subjectId = await upsertSubject(row.subjectName, row.department)

    const lessonType = row.lessonType.replace(/\./g, '')
    const pool = getPool()

    for (const { name: teacherName, position: pos } of teachers) {
      const teacherId = await upsertTeacher(teacherName, pos)

      await pool.execute(
        `INSERT INTO ScheduleEntry (
          groupId, teacherId, subjectId, hours, lessonType, controlType, controlTypeProject,
          date, timeStart, timeEnd, building, room
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          groupId,
          teacherId,
          subjectId,
          row.hours,
          lessonType,
          row.controlType,
          row.controlProject,
          dateVal,
          timeStart,
          timeEnd,
          row.building,
          row.room,
        ],
      )
      created++
    }
  }

  console.log(
    `Seed готов: записей расписания: ${created}, пропущено без преподавателя: ${skippedNoTeacher}`,
  )
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await closePool()
  })
