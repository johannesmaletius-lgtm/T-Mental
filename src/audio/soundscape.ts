import { soundName } from '../content/sounds'
import { logSession } from '../data/sessions'
import { createStore } from '../lib/store'
import { loadLoop, type Loop } from './loops'
import { fadeOut, type NoiseKind } from './noise'
import { wavUrl } from './wav'

/** Die 20 Sekunden mehrmals am Stück: Beim Neustart der Datei macht das iPhone eine winzige Pause. */
const ROUNDS = 3
const FADE_SECONDS = 20

export interface SoundState {
  kind: NoiseKind | null
  /** `null` = ohne Timer */
  endsAt: number | null
}

/*
 * Spielt über ein normales Audio-Element statt über Web Audio: Nur so läuft der Klang
 * auf dem iPhone weiter, wenn der Bildschirm aus ist. Weil dort die Lautstärke nicht
 * per Code änderbar ist, ist das Ausblenden am Ende eine eigene, leiser werdende Aufnahme.
 */
const store = createStore<SoundState>({ kind: null, endsAt: null })
export const useSound = store.use
let element: HTMLAudioElement | null = null
let startedAt = 0
let fading = false
let timer: ReturnType<typeof setTimeout> | undefined
let run = 0
const loops = new Map<NoiseKind, Loop & { url: string }>()

async function prepare(kind: NoiseKind) {
  const known = loops.get(kind)
  if (known) return known.url
  const loop = await loadLoop(kind)
  const url = wavUrl(loop.channels, loop.rate, ROUNDS)
  loops.set(kind, { ...loop, url })
  return url
}

function beginFade() {
  const { kind } = store.get()
  if (!element || !kind || fading) return
  const loop = loops.get(kind)
  if (!loop) return stopSound()
  fading = true
  const from = Math.round(element.currentTime * loop.rate)
  element.loop = false
  element.src = wavUrl(loop.channels.map((c) => fadeOut(c, FADE_SECONDS, loop.rate, from)), loop.rate)
  element.play().catch(stopSound)
}

/** Millisekunden bis zum Ausblenden, `null` ohne Timer */
const untilFade = () => {
  const { endsAt } = store.get()
  return endsAt === null ? null : endsAt - FADE_SECONDS * 1000 - Date.now()
}
const checkTimer = () => {
  const left = untilFade()
  if (left !== null && left <= 0) beginFade()
}

function schedule() {
  clearTimeout(timer)
  const left = untilFade()
  if (left !== null) timer = setTimeout(checkTimer, Math.max(0, left) + 50)
}

/** Hält das Element nach dem Tippen wach, bis die Schleife geladen ist. */
let quiet = ''
const silence = () => (quiet ||= wavUrl([new Float32Array(800)], 8000))

/** Muss direkt aus einem Tippen heraus aufgerufen werden. */
export function startSound(kind: NoiseKind, minutes: number | null) {
  if (store.get().kind) finishSession()
  if (!element) {
    element = new Audio()
    // Bei ausgeschaltetem Bildschirm laufen Timer ungenau, `timeupdate` dagegen weiter.
    element.addEventListener('timeupdate', checkTimer)
    element.addEventListener('ended', () => fading && stopSound())
  }
  const id = ++run
  fading = false
  startedAt = Date.now()
  element.loop = true
  element.src = silence()
  element.play().catch(() => {})
  store.set({ kind, endsAt: minutes === null ? null : Date.now() + minutes * 60_000 })
  schedule()

  void prepare(kind).then((url) => {
    if (id !== run || !element) return
    element.src = url
    element.play().catch(stopSound)
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: soundName(kind), artist: 'T-Mental' })
      navigator.mediaSession.setActionHandler('pause', stopSound)
    }
  })
}

export function setSoundTimer(minutes: number | null) {
  if (!store.get().kind || fading) return
  store.set({ ...store.get(), endsAt: minutes === null ? null : Date.now() + minutes * 60_000 })
  schedule()
}

function finishSession() {
  const { kind } = store.get()
  if (kind) void logSession('sound', kind, (Date.now() - startedAt) / 1000).catch(() => {})
}

export function stopSound() {
  if (!store.get().kind) return
  finishSession()
  run++
  clearTimeout(timer)
  element?.pause()
  if (fading && element) URL.revokeObjectURL(element.src)
  fading = false
  store.set({ kind: null, endsAt: null })
}
