import { soundName } from '../content/sounds'
import { logSession } from '../data/sessions'
import { createStore } from '../lib/store'
import { fadeOut, renderNoise, type NoiseKind } from './noise'
import { wavUrl } from './wav'

const RATE = 24000
const LOOP_SECONDS = 48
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
const rendered = new Map<NoiseKind, { loop: string; tail: string }>()

function urlsFor(kind: NoiseKind) {
  let urls = rendered.get(kind)
  if (!urls) {
    const samples = renderNoise(kind, LOOP_SECONDS, RATE)
    urls = { loop: wavUrl(samples, RATE), tail: wavUrl(fadeOut(samples, FADE_SECONDS, RATE), RATE) }
    rendered.set(kind, urls)
  }
  return urls
}

function beginFade() {
  const { kind } = store.get()
  if (!element || !kind || fading) return
  fading = true
  element.loop = false
  element.src = urlsFor(kind).tail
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

  // Erst die Oberfläche reagieren lassen, dann rechnen.
  setTimeout(() => {
    if (id !== run || !element) return
    element.src = urlsFor(kind).loop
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
