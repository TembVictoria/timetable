import fs from 'node:fs'

export type SeedScheduleTeacher = {
  name: string
  position: string
}

export type SeedScheduleRow = {
  department: string
  instituteCode: string
  groupName: string
  studentCount: number
  subjectName: string
  hours: number
  lessonType: string
  controlType: string
  controlProject: string
  dateStr: string
  timeStr: string
  building: string
  room: string
  teachers: SeedScheduleTeacher[]
}

export type SeedSchedulePayload = {
  rows: SeedScheduleRow[]
}

/**
 * В ячейке CSV два и более ФИО подряд: «Голенева О.А. Назарова Л.В.».
 * Режем по границе «И.О.» + пробелы + новая фамилия (заглавная + строчные).
 */
export function splitTeacherNames(raw: string): string[] {
  const normalized = raw.replace(/\s+/g, ' ').trim()
  if (!normalized)
    return []
  const pieces = normalized.split(
    /(?<=[А-ЯЁA-Za-zЁё]\.[А-ЯЁA-Za-zЁё]\.) +(?=[А-ЯЁA-ZЁ][а-яёa-z\-ё]*)/u,
  )
  const out = pieces.map(p => p.trim()).filter(Boolean)
  return out.length ? out : [normalized]
}

export function normalizePositionCell(raw: string): string {
  return raw.replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim()
}

export function splitPositionParts(raw: string): string[] {
  const trimmed = raw.replace(/\u00A0/g, ' ').trim()
  const byWideGap = trimmed.split(/\s{2,}/).map(s => s.trim()).filter(Boolean)
  if (byWideGap.length > 1)
    return byWideGap
  const byAbbrev = trimmed
    .split(/(?<=\.)\s+(?=[А-ЯЁA-ZЁа-яёa-z])/u)
    .map(s => s.trim())
    .filter(Boolean)
  if (byAbbrev.length > 1)
    return byAbbrev
  return trimmed ? [normalizePositionCell(trimmed)] : []
}

export function positionsForTeachers(positionRaw: string, teacherCount: number): string[] {
  const fallback = positionRaw.replace(/\s+/g, ' ').trim() || '—'
  if (teacherCount <= 0)
    return []
  const parts = splitPositionParts(positionRaw)
  if (parts.length === teacherCount)
    return parts
  return Array.from({ length: teacherCount }, () => fallback)
}

export function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      inQuotes = !inQuotes
    }
    else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
    }
    else {
      current += char
    }
  }
  result.push(current)
  return result
}

const DEFAULT_CSV = 'raspisaniye-zimney-sessii-vshpm-spbguptd-zaochnaya-f_20251226140330.csv'

export function parseScheduleCsvFile(csvPath: string): SeedScheduleRow[] {
  const raw = fs.readFileSync(csvPath, 'utf-8')
  const lines = raw.split(/\r?\n/)
  const rows: SeedScheduleRow[] = []

  for (let i = 3; i < lines.length; i++) {
    const line = lines[i]
    if (!line?.trim())
      continue

    const cols = parseCSVLine(line)

    if (!cols[2]?.trim() || !cols[4]?.trim())
      continue

    const teacherCell = cols[14].trim()
    const teacherNames = splitTeacherNames(teacherCell)

    if (!teacherNames.length)
      continue

    const positionRaw = normalizePositionCell(cols[13])
    const positionPerTeacher = positionsForTeachers(positionRaw, teacherNames.length)
    const teachers: SeedScheduleTeacher[] = teacherNames.map((name, i) => ({
      name,
      position: positionPerTeacher[i] ?? '—',
    }))

    rows.push({
      department: cols[0].trim(),
      instituteCode: cols[1].trim(),
      groupName: cols[2].trim(),
      studentCount: Number.parseInt(cols[3], 10) || 0,
      subjectName: cols[4].trim(),
      hours: Number.parseInt(cols[5], 10) || 0,
      lessonType: cols[6].trim(),
      controlType: cols[7].trim(),
      controlProject: cols[8].trim(),
      dateStr: cols[9].trim(),
      timeStr: cols[10].trim(),
      building: cols[11].trim(),
      room: cols[12].trim(),
      teachers,
    })
  }

  return rows
}

export function defaultCsvBasename(): string {
  return DEFAULT_CSV
}
