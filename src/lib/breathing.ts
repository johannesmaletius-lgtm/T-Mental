export type PhaseType = 'in' | 'hold' | 'out' | 'rest'

export interface BreathPhase {
  type: PhaseType
  seconds: number
  label: string
}
export interface BreathPattern {
  id: string
  name: string
  hint: string
  rounds: number
  phases: BreathPhase[]
}
export interface BreathState {
  phase: BreathPhase
  index: number
  round: number
  phaseElapsed: number
  /** Volle Sekunden bis zum nächsten Wechsel, zum Anzeigen */
  remaining: number
  /** 0 = ganz ausgeatmet, 1 = ganz eingeatmet */
  fullness: number
  done: boolean
}

export const roundSeconds = (p: BreathPattern) => p.phases.reduce((sum, ph) => sum + ph.seconds, 0)
export const totalSeconds = (p: BreathPattern, rounds = p.rounds) => roundSeconds(p) * rounds

/** Wie voll die Lunge am Ende jeder Phase ist. Mehrere „Ein“-Phasen teilen sich den Weg nach oben. */
function fullnessAfter(p: BreathPattern): number[] {
  const inTotal = p.phases.filter((ph) => ph.type === 'in').reduce((s, ph) => s + ph.seconds, 0)
  const outTotal = p.phases.filter((ph) => ph.type === 'out').reduce((s, ph) => s + ph.seconds, 0)
  let level = 0
  return p.phases.map((ph) => {
    if (ph.type === 'in') level = Math.min(1, level + ph.seconds / inTotal)
    if (ph.type === 'out') level = Math.max(0, level - ph.seconds / outTotal)
    return level
  })
}

export function phaseAt(pattern: BreathPattern, elapsed: number, rounds = pattern.rounds): BreathState {
  const perRound = roundSeconds(pattern)
  const total = perRound * rounds
  const done = elapsed >= total
  const t = Math.max(0, Math.min(elapsed, total))
  const round = Math.min(rounds - 1, Math.floor(t / perRound))
  const levels = fullnessAfter(pattern)

  let rest = done ? perRound : t - round * perRound
  let index = 0
  while (index < pattern.phases.length - 1 && rest >= pattern.phases[index].seconds) {
    rest -= pattern.phases[index].seconds
    index++
  }
  const phase = pattern.phases[index]
  const from = index === 0 ? 0 : levels[index - 1]
  const progress = Math.min(1, rest / phase.seconds)
  return {
    phase,
    index,
    round,
    phaseElapsed: rest,
    remaining: Math.max(1, Math.ceil(phase.seconds - rest)),
    fullness: from + (levels[index] - from) * progress,
    done,
  }
}
