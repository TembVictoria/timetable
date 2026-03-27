import { config as loadEnv } from 'dotenv'
import type { RowDataPacket } from 'mysql2'
import mysql from 'mysql2/promise'
import { resolve } from 'node:path'

let dotenvTried = false

function databaseUrl(): string | undefined {
  if (process.env.DATABASE_URL)
    return process.env.DATABASE_URL
  if (!dotenvTried) {
    dotenvTried = true
    loadEnv({ path: resolve(process.cwd(), '.env') })
  }
  return process.env.DATABASE_URL
}

function parseMysqlUrl(urlStr: string): mysql.PoolOptions {
  let u: URL
  try {
    u = new URL(urlStr)
  }
  catch {
    throw new Error('DATABASE_URL: неверный URL')
  }
  if (u.protocol !== 'mysql:' && u.protocol !== 'mysql2:') {
    throw new Error('DATABASE_URL: ожидается схема mysql://')
  }
  const database = u.pathname.replace(/^\//, '').split('?')[0]
  if (!database) {
    throw new Error('DATABASE_URL: не указано имя базы в пути')
  }
  return {
    host: u.hostname || '127.0.0.1',
    port: u.port ? Number(u.port) : 3306,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database,
    waitForConnections: true,
    connectionLimit: 10,
    enableKeepAlive: true,
  }
}

const globalForPool = globalThis as unknown as { mysqlPool?: mysql.Pool }

export function getPool(): mysql.Pool {
  const url = databaseUrl()
  if (!url) {
    throw new Error('DATABASE_URL не задан')
  }
  if (!globalForPool.mysqlPool) {
    globalForPool.mysqlPool = mysql.createPool(parseMysqlUrl(url))
  }
  return globalForPool.mysqlPool
}

export async function closePool(): Promise<void> {
  if (globalForPool.mysqlPool) {
    await globalForPool.mysqlPool.end()
    globalForPool.mysqlPool = undefined
  }
}

export async function queryRows<R extends RowDataPacket = RowDataPacket>(
  sql: string,
  params: unknown[] = [],
): Promise<R[]> {
  const [rows] = await getPool().execute<R[]>(sql, params)
  return rows as R[]
}
