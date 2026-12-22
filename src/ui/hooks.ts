import { useCallback, useEffect, useRef, useState } from 'react'
import { commit, stash, unstash, type Pending } from '../data/pending'
import { dayKey } from '../lib/dates'

/** Der aktuelle Tag. Wechselt von selbst, auch wenn die App über Nacht offen bleibt. */
export function useToday(): string {
  const [today, setToday] = useState(dayKey)
  useEffect(() => {
    const check = () => setToday(dayKey())
    const id = setInterval(check, 30_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return today
}

/** Die Uhrzeit, auf die Minute genau. Beim Zurückkommen in die App stimmt sie sofort. */
export function useNow(): number {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const check = () => setNow(Date.now())
    const id = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return now
}

/**
 * Hält einen Text oder ein Formular und speichert von selbst: kurz nach dem Tippen,
 * beim Schließen der Ansicht und sobald die App in den Hintergrund geht.
 */
export function useAutosave<T extends object>(initial: T, toPending: (value: T) => Pending, delay = 350) {
  const [value, setValue] = useState(initial)
  const latest = useRef(value)
  const target = useRef(toPending)
  target.current = toPending
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const dirty = useRef(false)

  const flush = useCallback(async () => {
    clearTimeout(timer.current)
    if (!dirty.current) return
    dirty.current = false
    await commit(target.current(latest.current))
  }, [])

  const change = useCallback(
    (patch: Partial<T>) => {
      latest.current = { ...latest.current, ...patch }
      setValue(latest.current)
      dirty.current = true
      stash(target.current(latest.current))
      clearTimeout(timer.current)
      timer.current = setTimeout(flush, delay)
    },
    [flush, delay],
  )
  /** Verwirft Ungespeichertes, z. B. nach dem Löschen. */
  const discard = useCallback(() => {
    clearTimeout(timer.current)
    dirty.current = false
    unstash(target.current(latest.current))
  }, [])

  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && void flush()
    const onPageHide = () => void flush()
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', onPageHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', onPageHide)
      void flush()
    }
  }, [flush])

  return { value, change, flush, discard }
}

/** Lässt den Bildschirm an, solange eine Übung läuft. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let over = false
    const request = async () => {
      try {
        const next = await navigator.wakeLock.request('screen')
        if (over) void next.release()
        else lock = next
      } catch {
        // Zum Beispiel im Stromsparmodus. Die Übung läuft trotzdem.
      }
    }
    const onVisible = () => document.visibilityState === 'visible' && void request()
    void request()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      over = true
      document.removeEventListener('visibilitychange', onVisible)
      void lock?.release()
    }
  }, [active])
}

/** Stoppuhr, die Pausen abzieht. `onFrame` läuft mit jedem Bild und ohne neues Rendern. */
export function useStopwatch(running: boolean, onFrame: (seconds: number) => void) {
  const banked = useRef(0)
  const callback = useRef(onFrame)
  callback.current = onFrame
  useEffect(() => {
    if (!running) return
    const start = performance.now()
    const now = () => banked.current + (performance.now() - start) / 1000
    let frame = requestAnimationFrame(function tick() {
      callback.current(now())
      frame = requestAnimationFrame(tick)
    })
    return () => {
      cancelAnimationFrame(frame)
      banked.current = now()
    }
  }, [running])
  return banked
}
