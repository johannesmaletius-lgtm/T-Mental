import type { ReactNode } from 'react'

/* Symbole auf einem 24er-Raster. Linienstärke und Form hier zentral ändern. */
const paths = {
  today: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></>,
  journal: <><path d="M6 4h10a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2V4Z" /><path d="M10 9h4M10 13h4" /></>,
  practice: <><path d="M4 9c2-2 4-2 6 0s4 2 6 0 3-2 4-1" /><path d="M4 15c2-2 4-2 6 0s4 2 6 0 3-2 4-1" /></>,
  history: <><path d="M4 18 9 12l4 3 7-8" /><path d="M4 21h16" /></>,
  calm: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M4.2 7.5l2.6 1.5M17.2 15l2.6 1.5M4.2 16.5 6.8 15M17.2 9l2.6-1.5" /></>,
  back: <path d="m14.5 5-7 7 7 7" />,
  forward: <path d="m9.5 6 6 6-6 6" />,
  close: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  search: <><circle cx="11" cy="11" r="6" /><path d="m15.5 15.5 4 4" /></>,
  trash: <path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.5 11v5M13.5 11v5" />,
  edit: <path d="m5 19 .8-3.6L16 5.2l2.8 2.8L8.6 18.2 5 19Z" />,
  shuffle: <path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3.200-1.600 4.200-3.500M13.500 9.200C14.400 7.900 15.500 7 17 7h3M17.500 4.500 20 7l-2.500 2.500M17.500 14.500 20 17l-2.500 2.500" />,
  play: <path d="M8 5.500v13l10.500-6.500L8 5.500Z" fill="currentColor" />,
  pause: <path d="M8.500 6v12M15.500 6v12" strokeWidth={3} />,
  rewind: <path d="M19 6v12l-8-6 8-6ZM6 6v12" />,
  skip: <path d="M5 6v12l8-6-8-6ZM18 6v12" />,
  moon: <path d="M19 14.500A8 8 0 0 1 9.500 5 8 8 0 1 0 19 14.500Z" />,
  learn: <><path d="m3 9 9-4 9 4-9 4-9-4Z" /><path d="M7 11.500V16c3 2 7 2 10 0v-4.500" /></>,
  heart: <path d="M12 19S4.500 14.500 4.500 9.300A3.800 3.800 0 0 1 12 8a3.800 3.800 0 0 1 7.500 1.300C19.500 14.500 12 19 12 19Z" />,
  thought: <><path d="M12 4c4.700 0 8 2.700 8 6.300S16.700 16.500 12 16.500c-.8 0-1.500 0-2.200-.2L6 18.500l.6-3.400C5 14 4 12.300 4 10.300 4 6.700 7.300 4 12 4Z" /></>,
  headphones: <path d="M5 15v-3a7 7 0 0 1 14 0v3M5 14h2.500v5H6a1 1 0 0 1-1-1v-4ZM19 14h-2.500v5H18a1 1 0 0 0 1-1v-4Z" />,
  timer: <><circle cx="12" cy="13" r="7" /><path d="M12 9.500V13l2.500 1.500M10 3h4" /></>,
  hand: <path d="M8 12V6.500a1.250 1.250 0 0 1 2.500 0V11m0-1V5a1.250 1.250 0 0 1 2.500 0v5.500m0-4a1.250 1.250 0 0 1 2.500 0V12m0-3.500a1.250 1.250 0 0 1 2.500 0V14c0 4-2.300 6-5.500 6-3 0-4.300-1.300-5.500-3.500L5 12.800c-.7-1.300 1-2.400 2-1.200l1 1.400" />,
  sound: <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.500v3" />,
  share: <path d="M12 15V4M8.500 7 12 3.500 15.500 7M6 11H5v9h14v-9h-1" />,
  import: <path d="M12 4v11M8.500 11.500 12 15l3.500-3.500M5 16v4h14v-4" />,
  text: <path d="M5 7h14M5 12h14M5 17h9" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof paths

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
