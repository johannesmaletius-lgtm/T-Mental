import { soundName } from '../content/sounds'
import { logSession } from '../data/sessions'
import { createStore } from '../lib/store'
import { fadeOut, renderNoise, type NoiseKind } from './noise'
import { loadLoop, RECORDING_RATE, soundFile } from './recording'
import { wavUrl } from './wav'

const RATE = 24000
const NOISE_SECONDS = 48
/** Das iPhone setzt beim Wiederholen kurz ab. Zwölfmal 20 Sekunden am Stück machen das selten. */
const REPEAT = 12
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
 * Fehlt die Aufnahme eines Klangs oder lässt sie sich nicht laden, wird er berechnet.
 */
const store = createStore<SoundState>({ kind: null, endsAt: null })
export const useSound = store.use
let element: HTMLAudioElement | null = null
let startedAt = 0
let fading = false
let timer: ReturnType<typeof setTimeout> | undefined
let run = 0
interface Urls {
  loop: string
  tail: string
}
const ready = new Map<NoiseKind, Urls>()

function computed(kind: NoiseKind): Urls {
  const samples = renderNoise(kind, NOISE_SECONDS, RATE)
  return { loop: wavUrl(samples, RATE), tail: wavUrl(fadeOut(samples, FADE_SECONDS, RATE), RATE) }
}
async function recorded(url: string): Promise<Urls> {
  const samples = await loadLoop(url)
  return {
    loop: wavUrl(samples, RECORDING_RATE, { channels: 2, repeat: REPEAT }),
    tail: wavUrl(fadeOut(samples, FADE_SECONDS, RECORDING_RATE * 2), RECORDING_RATE, { channels: 2 }),
  }
}
async function prepare(kind: NoiseKind): Promise<Urls> {
  const known = ready.get(kind)
  if (known) return known
  const file = soundFile(kind)
  const urls = file ? await recorded(file).catch(() => computed(kind)) : computed(kind)
  ready.set(kind, urls)
  return urls
}

function beginFade() {
  const { kind } = store.get()
  const urls = kind && ready.get(kind)
  if (!element || !urls || fading) return
  fading = true
  element.loop = false
  element.src = urls.tail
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
  element.src = wavUrl(new Float32Array(RATE / 10), RATE)
  element.play().catch(() => {})
  store.set({ kind, endsAt: minutes === null ? null : Date.now() + minutes * 60_000 })
  schedule()

  // Erst die Oberfläche reagieren lassen, dann laden oder rechnen.
  setTimeout(async () => {
    const { loop } = await prepare(kind)
    if (id !== run || !element) return
    element.src = loop
    element.play().catch(stopSound)
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: soundName(kind), artist: 'T-Mental' })
      navigator.mediaSession.setActionHandler('pause', stopSound)
    }
  }, 60)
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
  fading = false
  element?.pause()
  store.set({ kind: null, endsAt: null })
}
