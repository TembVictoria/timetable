import type { RowDataPacket } from 'mysql2'
import { queryRows } from './db'

export type GroupListFilters = {
  institute?: string
  course?: string
  search?: string
  form?: string
  level?: string
  teacher?: string
}

export type GroupWithInstitute = {
  id: number
  instituteId: number
  name: string
  course: number
  programCode: string
  educationForm: string
  educationLevel: string
  studentCount: number
  institute: { id: number, code: string, name: string }
}

function mapGroupRow(r: RowDataPacket): GroupWithInstitute {
  return {
    id: r.id,
    instituteId: r.instituteId,
    name: r.name,
    course: r.course,
    programCode: r.programCode,
    educationForm: r.educationForm,
    educationLevel: r.educationLevel,
    studentCount: r.studentCount,
    institute: {
      id: r.inst_id,
      code: r.inst_code,
      name: r.inst_name,
    },
  }
}

export async function listGroups(filters: GroupListFilters): Promise<GroupWithInstitute[]> {
  const conditions: string[] = []
  const params: unknown[] = []

  if (filters.institute) {
    conditions.push('i.code = ?')
    params.push(filters.institute)
  }
  if (filters.course) {
    const c = Number.parseInt(String(filters.course), 10)
    if (!Number.isNaN(c)) {
      conditions.push('g.course = ?')
      params.push(c)
    }
  }
  if (filters.search) {
    conditions.push('g.name LIKE ?')
    params.push(`%${filters.search}%`)
  }
  if (filters.form) {
    conditions.push('g.educationForm = ?')
    params.push(filters.form)
  }
  if (filters.level) {
    conditions.push('g.educationLevel = ?')
    params.push(filters.level)
  }
  if (filters.teacher) {
    conditions.push(`EXISTS (
      SELECT 1 FROM ScheduleEntry se
      INNER JOIN Teacher te ON se.teacherId = te.id
      WHERE se.groupId = g.id AND te.name LIKE ?
    )`)
    params.push(`%${filters.teacher}%`)
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const sql = `
    SELECT
      g.id, g.instituteId, g.name, g.course, g.programCode, g.educationForm, g.educationLevel, g.studentCount,
      i.id AS inst_id, i.code AS inst_code, i.name AS inst_name
    FROM \`Group\` g
    INNER JOIN Institute i ON g.instituteId = i.id
    ${whereSql}
    ORDER BY g.name ASC
  `

  const rows = await queryRows<RowDataPacket>(sql, params)
  return rows.map(mapGroupRow)
}

export async function findGroupByName(name: string): Promise<GroupWithInstitute | null> {
  const rows = await queryRows<RowDataPacket>(
    `
    SELECT
      g.id, g.instituteId, g.name, g.course, g.programCode, g.educationForm, g.educationLevel, g.studentCount,
      i.id AS inst_id, i.code AS inst_code, i.name AS inst_name
    FROM \`Group\` g
    INNER JOIN Institute i ON g.instituteId = i.id
    WHERE g.name = ?
    LIMIT 1
    `,
    [name],
  )
  return rows.length ? mapGroupRow(rows[0]!) : null
}
