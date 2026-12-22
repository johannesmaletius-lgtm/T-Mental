import type { Level } from '../data/types'

/* Gesichter aus design/brand/icons (sad, neutral, mood, happy). Stufe 2 liegt zwischen „sad“ und „neutral“. */
const MOUTH: Record<Level, string> = {
  1: 'M8.1 15.9c1-1.7 2.4-2.5 3.9-2.5s2.9.8 3.9 2.5',
  2: 'M8.6 15.6c1-.8 2.1-1.200 3.4-1.200s2.400.4 3.400 1.200',
  3: 'M8.800 15.100h6.400',
  4: 'M8.200 13.400c1 1.700 2.300 2.600 3.800 2.600s2.800-.9 3.800-2.600',
  5: 'M7.800 12.800c1.300 2.100 2.600 3.300 4.200 3.300s2.900-1.200 4.200-3.300z',
}

/** `line` zeichnet nur die Linien in der Schriftfarbe, sonst ein gefüllter Kreis in der Stimmungsfarbe. */
export function MoodGlyph({ level, size = 40, line }: { level: Level | null; size?: number; line?: boolean }) {
  const ink = line ? 'currentColor' : `var(--mood-on-${level})`
  return (
    <svg width={size} height={size} viewBox={line ? '2 2 20 20' : '1 1 22 22'} fill="none" aria-hidden="true">
      {level === null ? (
        <circle cx="12" cy="12" r="10" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="1.800 2.400" />
      ) : (
        <g stroke={ink} strokeWidth={line ? 1.5 : 1.4} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r={line ? 9 : 10.6} fill={line ? 'none' : `var(--mood-${level})`} stroke={line ? ink : 'none'} />
          <path d={MOUTH[level]} />
          <circle cx="8.600" cy="9.300" r=".8" fill={ink} stroke="none" />
          <circle cx="15.400" cy="9.300" r=".8" fill={ink} stroke="none" />
        </g>
      )}
    </svg>
  )
}
