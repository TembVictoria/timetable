import type { RowDataPacket } from 'mysql2'
import { queryRows } from './db'

export async function listInstitutes(): Promise<RowDataPacket[]> {
  return queryRows('SELECT id, code, name FROM Institute ORDER BY code ASC')
}
