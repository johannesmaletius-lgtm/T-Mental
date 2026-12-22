import type { ReactNode } from 'react'

/*
 * Symbole auf einem 24er-Raster, 1,75 Strich, aus design/brand/icons. „calm“ ist dort „rest“.
 * Noch selbst ergänzt: forward, pause, sprout.
 */
const paths = {
  today: <><path d="M3.3 10.1 10.4 4.1a2.5 2.5 0 0 1 3.2 0l7.1 6v8.4a2 2 0 0 1-2 2h-4.1v-5.8h-5.2v5.8H5.3a2 2 0 0 1-2-2z"/></>,
  journal: <><path d="M12 5.4c-2.8-2.2-5.2-2.7-9-1.9v15.4c3.8-.8 6.2-.3 9 1.9 2.8-2.2 5.2-2.7 9-1.9V3.5c-3.8-.8-6.2-.3-9 1.9v15.4M6.5 8h2.1m-2.1 3h2.1m6.8-3h2.1"/></>,
  practice: <><path d="M3 7c3.5 0 4.4-3 8-3s4.5 3 10 3M3 12c3.5 0 4.4-3 8-3s4.5 3 10 3M3 17c3.5 0 4.4-3 8-3s4.5 3 10 3"/></>,
  history: <><path d="M3.3 4v14.6a2.1 2.1 0 0 0 2.1 2.1h15.3M7 15.6l4-4.1 3.2 2.8 5-6.2"/></>,
  calm: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/></>,
  settings: <><path d="M4 6h3m4 0h9M4 12h9m4 0h3M4 18h2m4 0h10"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></>,
  back: <><path d="m14.7 5.2-6.8 6.8 6.8 6.8"/></>,
  forward: <path d="m9.300 5.200 6.800 6.800-6.800 6.800" />,
  close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  check: <><path d="m5 12 4.4 4.4L19 6.8"/></>,
  search: <><circle cx="10.6" cy="10.6" r="6.8"/><path d="m15.4 15.4 5 5"/></>,
  trash: <><path d="M3.7 6.2h16.6M9 6.2V4.7A1.7 1.7 0 0 1 10.7 3h2.6A1.7 1.7 0 0 1 15 4.7v1.5M5.5 6.2l.8 13.1A1.8 1.8 0 0 0 8.1 21h7.8a1.8 1.8 0 0 0 1.8-1.7l.8-13.1M9.5 10v6.6M14.5 10v6.6"/></>,
  edit: <><path d="m4 20 1.3-5.5L16.2 3.6a2 2 0 0 1 2.8 0l1.4 1.4a2 2 0 0 1 0 2.8L9.5 18.7zM14.4 5.4 18.6 9.6"/></>,
  shuffle: <><path d="M3 6.5h2.6c5.1 0 7.7 11 12.8 11H21m-3.5-3.5 3.5 3.5-3.5 3.5M3 17.5h2.6c1.7 0 3-1.4 4.2-3.4m4.4-4.3c1.2-2 2.5-3.3 4.2-3.3H21M17.5 3 21 6.5 17.5 10"/></>,
  play: <><path d="M8 5.8a1.2 1.2 0 0 1 1.9-1l10.2 6.1a1.2 1.2 0 0 1 0 2.2L9.9 19.2A1.2 1.2 0 0 1 8 18.2z"/></>,
  pause: <path d="M9 5.600v12.800m6-12.800v12.800" strokeWidth={2.8} />,
  rewind: <><path d="m19.3 5.5-10.3 6.5 10.3 6.5V5.5zm-14 0v13"/></>,
  skip: <><path d="M4.7 5.5 15 12 4.7 18.5V5.5zm14 0v13"/></>,
  moon: <><path d="M15.9 3.8A8.8 8.8 0 1 0 20.2 16 8.6 8.6 0 0 1 15.9 3.8z"/></>,
  learn: <><path d="M2.8 9.2 12 4.6l9.2 4.6L12 14zM6.3 11v4.7c2.8 2.8 8.6 2.8 11.4 0V11M21.2 9.2v6.3"/></>,
  heart: <><path d="M12 20.2c-2.1-1.6-8.6-5.3-8.6-10.1a4.9 4.9 0 0 1 8.6-3.2 4.9 4.9 0 0 1 8.6 3.2c0 4.8-6.5 8.5-8.6 10.1z"/></>,
  sprout: <path d="M12 20.500V11.500M12 12.500c0-3.700-2.600-5.800-7.500-5.800 0 3.900 2.700 5.800 7.500 5.800Zm0 3c0-3.200 2.300-5 7.500-5 0 3.500-2.700 5-7.500 5Z" />,
  thought: <><path d="M6.8 15.4A5 5 0 0 1 3 10.5c0-2.9 2.4-4.9 5-4.9A5.2 5.2 0 0 1 17.2 7a4.3 4.3 0 1 1-.7 8.5z"/><circle cx="7.5" cy="18.3" r="1.25"/><circle cx="4.2" cy="21" r=".68" fill="currentColor" stroke="none"/></>,
  headphones: <><path d="M3.8 14V12a8.2 8.2 0 0 1 16.4 0v2M3.8 14.1c0-1.4 1.1-2.5 2.5-2.5h1.3c.9 0 1.6.7 1.6 1.6v5c0 .9-.7 1.6-1.6 1.6H6.3a2.5 2.5 0 0 1-2.5-2.5zM20.2 14.1c0-1.4-1.1-2.5-2.5-2.5h-1.3c-.9 0-1.6.7-1.6 1.6v5c0 .9.7 1.6 1.6 1.6h1.3a2.5 2.5 0 0 0 2.5-2.5z"/></>,
  timer: <><circle cx="12" cy="13" r="8"/><path d="M9.3 2.9h5.4M12 2.9v2M17.6 7.3l1.6-1.6M12 8.7V13l2.5 1.7"/></>,
  hand: <><path d="M8.2 12.5V6.2a1.65 1.65 0 0 1 3.3 0v5.3-8a1.65 1.65 0 0 1 3.3 0v8-6a1.65 1.65 0 0 1 3.3 0v6.8-3.4a1.5 1.5 0 0 1 3 0v5.2a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.7-3l-4.2-5.9a1.8 1.8 0 0 1 2.7-2.3z"/></>,
  sound: <><path d="M3 9v6h4l4 4V5L7 9H3zm12-1.7c2.8 2.8 2.8 6.6 0 9.4m3-12.2c4.5 4.5 4.5 10.5 0 15"/></>,
  share: <><path d="M12 15.5V3m-4.2 4.2L12 3l4.2 4.2M7.3 9.6H5.8a2 2 0 0 0-2 2v7.1a2 2 0 0 0 2 2h12.4a2 2 0 0 0 2-2v-7.1a2 2 0 0 0-2-2h-1.5"/></>,
  import: <><path d="M12 3.2v12.7m-4.2-4.2 4.2 4.2 4.2-4.2M4.2 16v2.7a2 2 0 0 0 2 2h11.6a2 2 0 0 0 2-2V16"/></>,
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
