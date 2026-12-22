import type { GuidedSession } from '../content/guided'

/** Spricht einen Text und meldet das Ende. Zurück kommt eine Funktion zum Abbrechen. */
export type Speaker = (text: string, index: number, done: () => void) => () => void

export interface GuidedState {
  index: number
  status: 'idle' | 'playing' | 'paused' | 'done'
}

/** So lange dauert ein Text ungefähr, ruhig gesprochen. */
export const speakSeconds = (text: string, rate = 1) => Math.max(1.5, text.length / 13 / rate)

export const guidedSeconds = (s: GuidedSession, rate = 0.9) =>
  s.segments.reduce((sum, [text, pause]) => sum + speakSeconds(text, rate) + pause, 0)

/** Läuft Abschnitt für Abschnitt. Hängt die Stimme, geht es nach einer Frist trotzdem weiter. */
export class GuidedPlayer {
  private state: GuidedState = { index: 0, status: 'idle' }
  private listeners = new Set<() => void>()
  private cancel = () => {}

  constructor(
    readonly session: GuidedSession,
    private readonly speak: Speaker,
  ) {}

  subscribe = (l: () => void) => {
    this.listeners.add(l)
    return () => {
      this.listeners.delete(l)
    }
  }
  snapshot = () => this.state

  private set(next: Partial<GuidedState>) {
    this.state = { ...this.state, ...next }
    this.listeners.forEach((l) => l())
  }

  private run() {
    this.cancel()
    const [text, pause] = this.session.segments[this.state.index]
    let timer: ReturnType<typeof setTimeout>
    let spoken = false
    const afterSpeech = () => {
      if (spoken) return
      spoken = true
      clearTimeout(timer)
      timer = setTimeout(() => this.next(), pause * 1000)
    }
    const stopVoice = this.speak(text, this.state.index, afterSpeech)
    if (!spoken) {
      timer = setTimeout(() => {
        stopVoice()
        afterSpeech()
      }, (speakSeconds(text, 0.5) * 1.5 + 4) * 1000)
    }
    this.cancel = () => {
      spoken = true
      clearTimeout(timer)
      stopVoice()
      this.cancel = () => {}
    }
  }

  private next() {
    if (this.state.index >= this.session.segments.length - 1) {
      this.cancel()
      this.set({ status: 'done' })
    } else {
      this.set({ index: this.state.index + 1 })
      this.run()
    }
  }

  play() {
    if (this.state.status === 'playing') return
    this.set({ status: 'playing', index: this.state.status === 'done' ? 0 : this.state.index })
    this.run()
  }
  /** Pausiert. Beim Weiterspielen beginnt der aktuelle Abschnitt von vorn. */
  pause() {
    if (this.state.status !== 'playing') return
    this.cancel()
    this.set({ status: 'paused' })
  }
  skip(by: number) {
    const index = Math.max(0, Math.min(this.session.segments.length - 1, this.state.index + by))
    this.set({ index, status: this.state.status === 'done' ? 'paused' : this.state.status })
    if (this.state.status === 'playing') this.run()
  }
  stop() {
    this.cancel()
    this.set({ index: 0, status: 'idle' })
  }
}
