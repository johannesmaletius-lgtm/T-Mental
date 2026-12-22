import { BREATHING } from '../../content/breathing'
import { exerciseInfo } from '../../content/exercises'
import { GUIDED } from '../../content/guided'
import { useSessions } from '../../data/hooks'
import { experience, refKey } from '../../lib/effects'
import type { ExerciseRef } from '../../lib/recommend'
import { Pill, Pills, Section } from '../../ui/list'
import { Screen } from '../../ui/Screen'

export function ExercisePill({ exercise }: { exercise: ExerciseRef }) {
  const info = exerciseInfo(exercise)
  return <Pill icon={info.icon} image={info.image} title={info.title} detail={info.hint} trail={info.length} onClick={info.open} />
}

const SECTIONS: { title: string; exercises: ExerciseRef[] }[] = [
  { title: 'Atmen', exercises: BREATHING.map((b) => ({ kind: 'breath', id: b.id })) },
  { title: 'Zuhören', exercises: GUIDED.filter((g) => g.place === 'day').map((g) => ({ kind: 'audio', id: g.id })) },
  { title: 'Gedanken sortieren', exercises: [{ kind: 'thought' }, { kind: 'gratitude' }] },
  { title: 'Wenn es schwer ist', exercises: [{ kind: 'grounding' }, { kind: 'helps' }] },
  { title: 'Zur Ruhe kommen', exercises: [{ kind: 'meditation' }, { kind: 'sleep' }] },
]

export function PracticeScreen() {
  const { liked } = experience(useSessions() ?? [])
  const favourites = SECTIONS.flatMap((x) => x.exercises).filter((e) => liked.has(refKey(e) ?? '')).slice(0, 3)
  return (
    <Screen tab="practice" title="Üben" headline="Was brauchst du heute?" subtitle="In deinem Tempo." scene="practice" hero="l">
      {[...(favourites.length ? [{ title: 'Hat dir gutgetan', exercises: favourites }] : []), ...SECTIONS].map((section) => (
        <Section key={section.title} title={section.title}>
          <Pills>
            {section.exercises.map((e) => (
              <ExercisePill key={JSON.stringify(e)} exercise={e} />
            ))}
          </Pills>
        </Section>
      ))}
    </Screen>
  )
}
