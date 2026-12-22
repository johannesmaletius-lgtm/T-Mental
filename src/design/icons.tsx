import type { ReactNode } from 'react'

/*
 * Symbole auf einem 24er-Raster, 1,75 Strich. Aus design/brand/icons stammen: today, journal, practice,
 * settings, back, check, play, pause, rewind, skip, sound, text. Die übrigen sind im selben Stil ergänzt.
 */
const paths = {
  today: <><path d="M3.3 10.1 10.4 4.1a2.5 2.5 0 0 1 3.2 0l7.1 6v8.4a2 2 0 0 1-2 2h-4.1v-5.8h-5.2v5.8H5.3a2 2 0 0 1-2-2z"/></>,
  journal: <><path d="M12 5.4c-2.8-2.2-5.2-2.7-9-1.9v15.4c3.8-.8 6.2-.3 9 1.9 2.8-2.2 5.2-2.7 9-1.9V3.5c-3.8-.8-6.2-.3-9 1.9v15.4M6.5 8h2.1m-2.1 3h2.1m6.8-3h2.1"/></>,
  practice: <><path d="M3 7c3.5 0 4.4-3 8-3s4.5 3 10 3M3 12c3.5 0 4.4-3 8-3s4.5 3 10 3M3 17c3.5 0 4.4-3 8-3s4.5 3 10 3"/></>,
  history: <><path d="M4 18 9 12l4 3 7-8" /><path d="M4 21h16" /></>,
  calm: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /></>,
  settings: <><path d="M4 6h3m4 0h9M4 12h9m4 0h3M4 18h2m4 0h10"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></>,
  back: <><path d="m14.7 5.2-6.8 6.8 6.8 6.8"/></>,
  forward: <path d="m9.300 5.200 6.800 6.800-6.800 6.800" />,
  close: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <><path d="m5 12 4.4 4.4L19 6.8"/></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="m15.5 15.5 4 4" /></>,
  trash: <path d="M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.5 11v5M13.5 11v5" />,
  edit: <path d="m5 19 .8-3.6L16 5.2l2.8 2.8L8.6 18.2 5 19Z" />,
  shuffle: <path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3.200-1.600 4.200-3.500M13.500 9.200C14.400 7.900 15.500 7 17 7h3M17.500 4.500 20 7l-2.500 2.500M17.500 14.500 20 17l-2.500 2.500" />,
  play: <><path d="M8 5.8a1.2 1.2 0 0 1 1.9-1l10.2 6.1a1.2 1.2 0 0 1 0 2.2L9.9 19.2A1.2 1.2 0 0 1 8 18.2z"/></>,
  pause: <path d="M9 5.600v12.800m6-12.800v12.800" strokeWidth={2.8} />,
  rewind: <><path d="m19.3 5.5-10.3 6.5 10.3 6.5V5.5zm-14 0v13"/></>,
  skip: <><path d="M4.7 5.5 15 12 4.7 18.5V5.5zm14 0v13"/></>,
  moon: <path d="M19 14.500A8 8 0 0 1 9.500 5 8 8 0 1 0 19 14.500Z" />,
  learn: <><path d="m3 9 9-4 9 4-9 4-9-4Z" /><path d="M7 11.500V16c3 2 7 2 10 0v-4.500" /></>,
  heart: <path d="M12 19S4.500 14.500 4.500 9.300A3.800 3.800 0 0 1 12 8a3.800 3.800 0 0 1 7.500 1.300C19.500 14.500 12 19 12 19Z" />,
  sprout: <path d="M12 20.500V11.500M12 12.500c0-3.700-2.600-5.800-7.500-5.800 0 3.900 2.700 5.800 7.500 5.800Zm0 3c0-3.200 2.300-5 7.500-5 0 3.500-2.700 5-7.500 5Z" />,
  thought: <><path d="M12 4c4.700 0 8 2.700 8 6.300S16.700 16.500 12 16.500c-.8 0-1.500 0-2.200-.2L6 18.500l.6-3.400C5 14 4 12.300 4 10.300 4 6.700 7.300 4 12 4Z" /></>,
  headphones: <path d="M5 15v-3a7 7 0 0 1 14 0v3M5 14h2.500v5H6a1 1 0 0 1-1-1v-4ZM19 14h-2.500v5H18a1 1 0 0 0 1-1v-4Z" />,
  timer: <><circle cx="12" cy="13" r="7" /><path d="M12 9.500V13l2.500 1.500M10 3h4" /></>,
  hand: <path d="M8 12V6.500a1.250 1.250 0 0 1 2.500 0V11m0-1V5a1.250 1.250 0 0 1 2.500 0v5.500m0-4a1.250 1.250 0 0 1 2.500 0V12m0-3.500a1.250 1.250 0 0 1 2.500 0V14c0 4-2.300 6-5.500 6-3 0-4.300-1.300-5.500-3.500L5 12.800c-.7-1.300 1-2.400 2-1.200l1 1.400" />,
  sound: <><path d="M3 9v6h4l4 4V5L7 9H3zm12-1.7c2.8 2.8 2.8 6.6 0 9.4m3-12.2c4.5 4.5 4.5 10.5 0 15"/></>,
  share: <path d="M12 15V4M8.500 7 12 3.500 15.500 7M6 11H5v9h14v-9h-1" />,
  import: <path d="M12 4v11M8.500 11.500 12 15l3.500-3.500M5 16v4h14v-4" />,
  text: <><path d="M4.5 7h15m-15 5h15m-15 5h15"/></>,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof paths

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
