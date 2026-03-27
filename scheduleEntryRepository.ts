import type { RowDataPacket } from 'mysql2'
import { queryRows } from './db'
import {
  mapScheduleEntryRow,
  SCHEDULE_ENTRY_JOINS,
  SCHEDULE_ENTRY_SELECT,
} from './mappers/scheduleEntry'

export async function listScheduleEntriesByGroupId(groupId: number) {
  const rows = await queryRows<RowDataPacket>(
    `
    SELECT ${SCHEDULE_ENTRY_SELECT}
    ${SCHEDULE_ENTRY_JOINS}
    WHERE se.groupId = ?
    ORDER BY se.date ASC, se.timeStart ASC
    `,
    [groupId],
  )
  return rows.map(mapScheduleEntryRow)
}

export async function listScheduleEntriesByTeacherName(teacherName: string) {
  const rows = await queryRows<RowDataPacket>(
    `
    SELECT ${SCHEDULE_ENTRY_SELECT}
    ${SCHEDULE_ENTRY_JOINS}
    WHERE t.name = ?
    ORDER BY se.date ASC, se.timeStart ASC
    `,
    [teacherName],
  )
  return rows.map(mapScheduleEntryRow)
}
