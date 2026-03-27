import type { RowDataPacket } from 'mysql2'
import { queryRows } from './db'

export type TeacherListParams = {
  search?: string
  take: number
}

export async function listTeachers(params: TeacherListParams): Promise<RowDataPacket[]> {
  const { search, take } = params
  if (search?.trim()) {
    return queryRows(
      'SELECT id, name, position FROM Teacher WHERE name LIKE ? ORDER BY name ASC LIMIT ?',
      [`%${search.trim()}%`, take],
    )
  }
  return queryRows('SELECT id, name, position FROM Teacher ORDER BY name ASC LIMIT ?', [take])
}
