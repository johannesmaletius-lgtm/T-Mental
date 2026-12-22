import type { CSSProperties } from 'react'
import { CONFIDENCE } from '../../content/entries'
import { otherPrompt } from '../../content/prompts'
import { useEntries } from '../../data/hooks'
import type { Entry, FreeEntry, GratitudeEntry, LearningEntry, ParkedEntry, ParkedWhen, ThoughtEntry } from '../../data/types'
import { knownTopics } from '../../lib/feed'
import { Field, IconButton, Segmented, Suggestions, TextArea, TextField } from '../../ui/controls'
import { Steps, type Step } from '../../ui/Steps'
import s from './journal.module.css'

export interface FormProps<T extends Entry> {
  value: T
  change: (patch: Partial<T>) => void
}

function FreeFields({ value, change }: FormProps<FreeEntry>) {
  return (
    <>
      {value.prompt && (
        <div className={s.prompt}>
          <h3>{value.prompt}</h3>
          <IconButton icon="shuffle" label="Andere Frage" onClick={() => change({ prompt: otherPrompt(value.prompt) })} />
          <IconButton icon="close" label="Ohne Frage schreiben" onClick={() => change({ prompt: '' })} />
        </div>
      )}
      <TextArea label="Text" hideLabel bare rows={10} value={value.text} onChange={(text) => change({ text })} placeholder="Schreib, was dir einfällt …" />
    </>
  )
}

function GratitudeFields({ value, change }: FormProps<GratitudeEntry>) {
  const examples = ['Etwas Kleines', 'Ein Mensch', 'Etwas, das leicht ging']
  return (
    <div className={s.numbered}>
      {value.items.map((item, i) => (
        <TextArea
          key={i}
          label={`Dankbar für, Nummer ${i + 1}`}
          hideLabel
          rows={2}
          value={item}
          placeholder={examples[i] ?? 'Noch etwas'}
          onChange={(text) => change({ items: value.items.map((old, j) => (j === i ? text : old)) })}
        />
      ))}
    </div>
  )
}

export function LearningFields({ value, change }: FormProps<LearningEntry>) {
  const topics = knownTopics(useEntries() ?? []).filter((t) => t !== value.topic.trim()).slice(0, 8)
  return (
    <div className={s.form}>
      <TextField label="Thema" value={value.topic} onChange={(topic) => change({ topic })} placeholder="Zum Beispiel Mathe oder Kochen" maxLength={60} />
      {!value.topic.trim() && <Suggestions items={topics} onPick={(topic) => change({ topic })} />}
      <TextArea label="Was hast du verstanden?" value={value.text} onChange={(text) => change({ text })} placeholder="In deinen eigenen Worten" />
      <Field label="Wie sicher bist du?">
        <Segmented label="Sicherheit" options={CONFIDENCE} value={value.confidence} onChange={(confidence) => change({ confidence })} />
      </Field>
      <TextArea label="Was ist noch offen?" value={value.open} onChange={(open) => change({ open })} placeholder="Diese Frage bleibt auf „Heute“, bis es sitzt" rows={2} />
    </div>
  )
}

function Belief({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className={s.belief}>
      <div>
        {label}
        <output>{value} %</output>
      </div>
      <input type="range" min={0} max={100} step={5} value={value} onChange={(e) => onChange(Number(e.target.value))} style={{ '--at': `${value}%` } as CSSProperties} data-scroll-x />
    </label>
  )
}

function thoughtSteps({ value, change }: FormProps<ThoughtEntry>): Step[] {
  const quote = value.thought.trim() && (
    <p className={s.quote}>
      <small>Dein Gedanke</small>
      {value.thought}
    </p>
  )
  const area = (field: 'situation' | 'thought' | 'pro' | 'contra' | 'reframe', label: string, placeholder: string) => (
    <TextArea label={label} hideLabel rows={4} value={value[field]} onChange={(text) => change({ [field]: text })} placeholder={placeholder} />
  )
  return [
    { id: 'situation', title: 'Was ist passiert?', hint: 'Nur die Situation, noch ohne Bewertung.', filled: Boolean(value.situation.trim()), content: area('situation', 'Was ist passiert?', 'Wo warst du, wer war dabei?') },
    {
      id: 'thought',
      title: 'Was hast du gedacht?',
      hint: 'Der Satz, der am meisten wehtut oder drückt.',
      filled: Boolean(value.thought.trim()),
      content: (
        <>
          {area('thought', 'Was hast du gedacht?', '„Ich schaffe das nie.“')}
          <Belief label="Wie sehr glaubst du das gerade?" value={value.beliefBefore} onChange={(beliefBefore) => change({ beliefBefore })} />
        </>
      ),
    },
    { id: 'pro', title: 'Was spricht dafür?', hint: 'Nur, was man wirklich beobachten könnte.', filled: Boolean(value.pro.trim()), content: <>{quote}{area('pro', 'Was spricht dafür?', 'Tatsachen, keine Vermutungen')}</> },
    { id: 'contra', title: 'Was spricht dagegen?', hint: 'Was würde ein guter Freund dazu sagen?', filled: Boolean(value.contra.trim()), content: <>{quote}{area('contra', 'Was spricht dagegen?', 'Wann war es schon einmal anders?')}</> },
    {
      id: 'reframe',
      title: 'Wie könntest du es noch sehen?',
      hint: 'Ein Satz, der ehrlich ist und dir trotzdem hilft.',
      filled: Boolean(value.reframe.trim()),
      content: (
        <>
          {quote}
          {area('reframe', 'Neuer Blick', '„Es ist schwer, und ich habe schon Schweres geschafft.“')}
          <Belief label="Wie sehr glaubst du den ersten Gedanken jetzt noch?" value={value.beliefAfter ?? value.beliefBefore} onChange={(beliefAfter) => change({ beliefAfter })} />
        </>
      ),
    },
  ]
}

/** Neu: eine Frage nach der anderen */
export const ThoughtSteps = ({ onFinish, ...form }: FormProps<ThoughtEntry> & { onFinish: () => void }) => (
  <Steps steps={thoughtSteps(form)} finish="Fertig" onFinish={onFinish} />
)

function ThoughtFields({ value, change }: FormProps<ThoughtEntry>) {
  return (
    <>
      <TextArea label="Was ist passiert?" value={value.situation} onChange={(situation) => change({ situation })} rows={2} />
      <TextArea label="Dein Gedanke" value={value.thought} onChange={(thought) => change({ thought })} rows={2} />
      <Belief label="So sehr geglaubt" value={value.beliefBefore} onChange={(beliefBefore) => change({ beliefBefore })} />
      <TextArea label="Spricht dafür" value={value.pro} onChange={(pro) => change({ pro })} rows={2} />
      <TextArea label="Spricht dagegen" value={value.contra} onChange={(contra) => change({ contra })} rows={2} />
      <TextArea label="Neuer Blick" value={value.reframe} onChange={(reframe) => change({ reframe })} rows={2} />
      <Belief label="Danach noch geglaubt" value={value.beliefAfter ?? value.beliefBefore} onChange={(beliefAfter) => change({ beliefAfter })} />
    </>
  )
}

const WHENS: { value: ParkedWhen; label: string }[] = [
  { value: 'morning', label: 'Morgens' },
  { value: 'noon', label: 'Mittags' },
  { value: 'evening', label: 'Abends' },
]

/** Ein fester Zeitpunkt macht das Loslassen leichter als ein vages „später“. */
function ParkedFields({ value, change }: FormProps<ParkedEntry>) {
  return (
    <>
      <TextArea label="Gedanke" hideLabel bare rows={5} value={value.text} onChange={(text) => change({ text })} placeholder="Schreib es auf. Bis morgen liegt es hier gut." />
      <Field label="Wann schaust du wieder hin?">
        <Segmented label="Wann schaust du wieder hin?" options={WHENS} value={value.when} onChange={(when) => change({ when })} />
      </Field>
    </>
  )
}

/** Das passende Formular zu jeder Art von Eintrag */
export function EntryForm({ value, change }: { value: Entry; change: (patch: Partial<Entry>) => void }) {
  const fields = {
    free: () => <FreeFields value={value as FreeEntry} change={change} />,
    gratitude: () => <GratitudeFields value={value as GratitudeEntry} change={change} />,
    learning: () => <LearningFields value={value as LearningEntry} change={change} />,
    thought: () => <ThoughtFields value={value as ThoughtEntry} change={change} />,
    parked: () => <ParkedFields value={value as ParkedEntry} change={change} />,
  }[value.kind]
  return <div className={s.form}>{fields()}</div>
}

