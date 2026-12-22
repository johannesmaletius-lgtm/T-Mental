import { dayKey } from '../lib/dates'
import { db } from './db'
import { newId } from './entries'
import type { SessionKind } from './types'

/** Kürzeres war eher ein Versehen. */
export const MIN_SESSION_SECONDS = 20

export async function logSession(kind: SessionKind, ref: string, seconds: number): Promise<void> {
  if (seconds < MIN_SESSION_SECONDS) return
  const startedAt = Date.now() - seconds * 1000
  await db.sessions.put({ id: newId(), kind, ref, date: dayKey(new Date(startedAt)), startedAt, seconds: Math.round(seconds) })
}
