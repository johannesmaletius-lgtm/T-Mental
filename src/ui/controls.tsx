import { motion } from 'motion/react'
import { useId, useLayoutEffect, useRef, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react'
import { ENERGY_LABELS, MOODS } from '../content/feelings'
import type { Level } from '../data/types'
import { Icon, type IconName } from '../design/icons'
import { MoodGlyph } from '../design/MoodGlyph'
import { motionTokens } from '../design/motion'
import s from './controls.module.css'

/** Kurzes Vibrieren, wo es geht (Android). Das iPhone erlaubt es Web-Apps nicht. */
export const tick = () => void navigator.vibrate?.(8)

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'plain' | 'danger'
  wide?: boolean
  icon?: IconName
}
export function Button({ variant = 'primary', wide, icon, children, className, ...rest }: ButtonProps) {
  return (
    <button type="button" className={cx(s.button, s[variant], wide && s.wide, className)} {...rest}>
      {icon && <Icon name={icon} size={20} />}
      {children}
    </button>
  )
}

export function IconButton({ icon, label, size, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; size?: number }) {
  return (
    <button type="button" className={s.iconButton} aria-label={label} {...rest}>
      <Icon name={icon} size={size} />
    </button>
  )
}

interface Choice<T> {
  value: T
  label: string
}

/** Pfeiltasten bewegen die Auswahl, wie es Screenreader und Tastatur erwarten. */
function radioKeys<T>(options: Choice<T>[], value: T | null, onChange: (v: T) => void) {
  return (e: React.KeyboardEvent<HTMLElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const at = options.findIndex((o) => o.value === value)
    const next = (at + step + options.length) % options.length
    onChange(options[next].value)
    ;(e.currentTarget.querySelectorAll('[role=radio]')[next] as HTMLElement).focus()
  }
}
const tabStop = <T,>(options: Choice<T>[], value: T | null, i: number) =>
  options.some((o) => o.value === value) ? (options[i].value === value ? 0 : -1) : i === 0 ? 0 : -1

/** `accent` für Werte, mit denen gleich etwas startet, z. B. Minuten */
export function Segmented<T extends string | number | null>({ label, options, value, onChange, accent }: { label: string; options: Choice<T>[]; value: T; onChange: (v: T) => void; accent?: boolean }) {
  const id = useId()
  return (
    <div role="radiogroup" aria-label={label} className={s.segmented} data-accent={accent || undefined} onKeyDown={radioKeys(options, value, onChange)}>
      {options.map((o, i) => (
        <button key={String(o.value)} type="button" role="radio" aria-checked={o.value === value} tabIndex={tabStop(options, value, i)} className={s.segment} onClick={() => onChange(o.value)}>
          {o.value === value && <motion.div layoutId={id} className={s.thumb} transition={motionTokens.soft} />}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  )
}

/** Mehrere auswählbar */
export function Chips({ label, options, value, onChange }: { label: string; options: { id: string; label: string }[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div role="group" aria-label={label} className={s.chips}>
      {options.map((o) => {
        const on = value.includes(o.id)
        return (
          <button
            key={o.id}
            type="button"
            className={s.chip}
            aria-pressed={on}
            onClick={() => {
              tick()
              onChange(on ? value.filter((v) => v !== o.id) : [...value, o.id])
            }}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** Eins aus vielen, seitlich scrollbar oder mit `wrap` umbrechend */
export function ChipRow<T extends string | null>({ label, options, value, onChange, wrap }: { label: string; options: Choice<T>[]; value: T; onChange: (v: T) => void; wrap?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label} className={s.chipsScroll} data-scroll-x={!wrap || undefined} data-wrap={wrap || undefined} onKeyDown={radioKeys(options, value, onChange)}>
      {options.map((o, i) => (
        <button key={String(o.value)} type="button" role="radio" aria-checked={o.value === value} tabIndex={tabStop(options, value, i)} className={s.chip} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Vorschläge, die beim Antippen etwas ausfüllen */
export function Suggestions({ items, onPick }: { items: string[]; onPick: (v: string) => void }) {
  if (!items.length) return null
  return (
    <div className={s.chipsScroll} data-scroll-x>
      {items.map((t) => (
        <button key={t} type="button" className={s.chip} onClick={() => onPick(t)}>
          {t}
        </button>
      ))}
    </div>
  )
}

/** Fünf Stufen. Nochmal antippen nimmt die Auswahl zurück. */
export function Scale({ label, labels = ENERGY_LABELS, value, onChange }: { label: string; labels?: readonly string[]; value: Level | null; onChange: (v: Level | null) => void }) {
  const options = labels.map((l, i) => ({ value: (i + 1) as Level, label: l }))
  return (
    <div role="radiogroup" aria-label={label} className={s.scale} onKeyDown={radioKeys(options, value, onChange)}>
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={tabStop(options, value, i)}
          className={s.scaleStep}
          onClick={() => {
            tick()
            onChange(o.value === value ? null : o.value)
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function MoodPicker({ value, onChange }: { value: Level | null; onChange: (v: Level) => void }) {
  const options = MOODS.map((m) => ({ value: m.level, label: m.label }))
  return (
    <div role="radiogroup" aria-label="Stimmung" className={s.moods} data-chosen={value ?? undefined} onKeyDown={radioKeys(options, value, onChange)}>
      {options.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          aria-label={o.label}
          tabIndex={tabStop(options, value, i)}
          className={s.mood}
          onClick={() => {
            tick()
            onChange(o.value)
          }}
        >
          <span>
            <MoodGlyph level={o.value} line />
          </span>
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  )
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className={s.toggle} onClick={() => onChange(!checked)} />
}

export function Stepper({ label, value, text, step, min, max, onChange }: { label: string; value: number; text: string; step: number; min: number; max: number; onChange: (v: number) => void }) {
  const change = (by: number) => {
    tick()
    onChange(Math.min(max, Math.max(min, value + by)))
  }
  return (
    <div className={s.stepper} role="group" aria-label={label}>
      <button type="button" className={s.iconButton} aria-label="Weniger" disabled={value <= min} onClick={() => change(-step)}>
        <span aria-hidden="true">−</span>
      </button>
      <output>{text}</output>
      <button type="button" className={s.iconButton} aria-label="Mehr" disabled={value >= max} onClick={() => change(step)}>
        <span aria-hidden="true">+</span>
      </button>
    </div>
  )
}

interface TextProps {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  /** Beschriftung nur vorlesen, nicht anzeigen */
  hideLabel?: boolean
  /** Ohne Rahmen, für langes Schreiben */
  bare?: boolean
}

/** Wächst beim Schreiben mit. */
export function TextArea({ label, value, onChange, placeholder, hideLabel, bare, rows = 3, ref }: TextProps & { rows?: number; ref?: Ref<HTMLTextAreaElement> }) {
  const id = useId()
  const own = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const el = own.current!
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [value])
  return (
    <div className={s.field}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : s.label}>{label}</label>
      <textarea
        id={id}
        ref={(el) => {
          own.current = el
          if (typeof ref === 'function') ref(el)
          else if (ref) ref.current = el
        }}
        className={cx(s.input, bare && s.bare)}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

export function TextField({ label, value, onChange, placeholder, hideLabel, maxLength }: Omit<TextProps, 'bare'> & { maxLength?: number }) {
  const id = useId()
  return (
    <div className={s.field}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : s.label}>{label}</label>
      <input id={id} className={s.input} value={value} placeholder={placeholder} maxLength={maxLength} autoComplete="off" onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={s.field}>
      <div className={s.label}>{label}</div>
      {children}
    </div>
  )
}
