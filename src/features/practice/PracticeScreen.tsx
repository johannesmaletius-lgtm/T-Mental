import { BREATHING } from '../../content/breathing'
import { exerciseInfo } from '../../content/exercises'
import { GUIDED } from '../../content/guided'
import type { ExerciseRef } from '../../lib/recommend'
import { Group, Row, Section } from '../../ui/list'
import { Screen } from '../../ui/Screen'

export function ExerciseRow({ exercise }: { exercise: ExerciseRef }) {
  const info = exerciseInfo(exercise)
  return <Row icon={info.icon} title={info.title} detail={info.hint} trail={info.length} onClick={info.open} />
}

const SECTIONS: { title: string; exercises: ExerciseRef[] }[] = [
  { title: 'Atmen', exercises: BREATHING.map((b) => ({ kind: 'breath', id: b.id })) },
  { title: 'Zuhören', exercises: GUIDED.filter((g) => g.place === 'day').map((g) => ({ kind: 'audio', id: g.id })) },
  { title: 'Gedanken sortieren', exercises: [{ kind: 'thought' }, { kind: 'grounding' }, { kind: 'gratitude' }] },
  { title: 'Zur Ruhe kommen', exercises: [{ kind: 'meditation' }, { kind: 'sleep' }] },
]

export function PracticeScreen() {
  return (
    <Screen tab="practice" title="Üben">
      {SECTIONS.map((section) => (
        <Section key={section.title} title={section.title}>
          <Group>
            {section.exercises.map((e) => (
              <ExerciseRow key={JSON.stringify(e)} exercise={e} />
            ))}
          </Group>
        </Section>
      ))}
    </Screen>
  )
}
