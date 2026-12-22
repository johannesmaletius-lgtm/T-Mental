import type { Level } from '../data/types'

/* Zeichen für eine Stimmung von 1 bis 5. Platzhalter: ein Kreis mit Mund. */
const MOUTH: Record<Level, string> = {
  1: 'M13 27c3.500-4.500 10.500-4.500 14 0',
  2: 'M13.500 26c3.500-2.200 9.500-2.200 13 0',
  3: 'M14 25h12',
  4: 'M13.500 24c3.500 2.500 9.500 2.500 13 0',
  5: 'M13 23.500c3.500 5 10.500 5 14 0',
}

export function MoodGlyph({ level, size = 40 }: { level: Level | null; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      {level === null ? (
        <circle cx="20" cy="20" r="18.500" stroke="var(--color-fill-strong)" strokeWidth="1.500" strokeDasharray="3 4" />
      ) : (
        <g stroke={`var(--mood-on-${level})`} strokeWidth="2.400" strokeLinecap="round">
          <circle cx="20" cy="20" r="19" fill={`var(--mood-${level})`} stroke="none" />
          <path d="M14.500 16v.8M25.500 16v.8" />
          <path d={MOUTH[level]} />
        </g>
      )}
    </svg>
  )
}
