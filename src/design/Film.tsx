import { useMotionValueEvent, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createStore } from '../lib/store'
import { useNav, type Tab } from '../nav/nav'
import type { SceneFilm } from './scenes'

/** Ab hier ist das Bild weggescrollt. */
const GONE = 320
/** So lange muss die App im Hintergrund gewesen sein, damit „Heute“ neu aufblüht. */
const AWAY = 10_000

const visible = createStore(!document.hidden)
/** Zählt, wie oft die App geöffnet wurde. */
const opening = createStore(1)
let bloomed = 0
let hiddenAt = Date.now()
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now()
  else if (Date.now() - hiddenAt >= AWAY) opening.set(opening.get() + 1)
  visible.set(!document.hidden)
})

/** Als Blob, weil Safari Videos aus dem Offline-Speicher sonst nicht verlässlich abspielt. */
const blobs = new Map<string, Promise<string>>()
function load(src: string) {
  let url = blobs.get(src)
  if (!url) {
    url = fetch(src).then(async (r) => URL.createObjectURL(await r.blob()))
    url.catch(() => blobs.delete(src))
    blobs.set(src, url)
  }
  return url
}

interface FilmProps {
  film: SceneFilm
  still: string
  tab: Tab
  scrollY: MotionValue<number>
  /** Der Film lässt sich nicht abspielen, zum Beispiel im Stromsparmodus. */
  onFail: () => void
}

/** Spielt nur, solange die Hauptseite wirklich zu sehen ist. */
function usePlayer({ film, tab, scrollY, onFail }: FilmProps, wanted = true) {
  const ref = useRef<HTMLVideoElement>(null)
  const nav = useNav()
  const open = visible.use()
  const [near, setNear] = useState(() => scrollY.get() < GONE)
  useMotionValueEvent(scrollY, 'change', (y) => setNear(y < GONE))
  const on = wanted && open && near && nav.tab === tab && ![...nav.stacks[tab], ...nav.modals].some((i) => !i.leaving)

  useEffect(() => {
    const video = ref.current
    if (!on || !video) return
    let stopped = false
    const play = async () => {
      const url = await load(film.src)
      if (stopped) return
      if (!video.src) video.src = url
      await video.play()
    }
    play().catch(() => stopped || onFail())
    return () => {
      stopped = true
      video.pause()
    }
  }, [on])
  return ref
}

const quiet = { muted: true, playsInline: true, disableRemotePlayback: true, tabIndex: -1 }

/** Endlos und sanft, liegt über dem Standbild. */
export function LoopFilm(props: FilmProps) {
  const ref = usePlayer(props)
  const [started, setStarted] = useState(false)
  return (
    <>
      <img src={props.still} alt="" draggable={false} />
      <video ref={ref} {...quiet} loop data-shown={started || undefined} onPlaying={() => setStarted(true)} />
    </>
  )
}

/** Die Blüten wachsen einmal je Öffnen der App, danach steht das fertige Bild. */
export function BloomFilm(props: FilmProps) {
  const now = opening.use()
  return <Bloom key={now} {...props} opening={now} />
}

function Bloom({ opening: now, ...props }: FilmProps & { opening: number }) {
  const [phase, setPhase] = useState<'bloom' | 'fade' | 'still'>(bloomed === now ? 'still' : 'bloom')
  const fail = () => {
    bloomed = now
    setPhase('still')
  }
  const ref = usePlayer({ ...props, onFail: fail }, phase === 'bloom')
  return (
    <>
      {/* Bis die Blüten offen sind, darf das fertige Bild nicht aufblitzen. */}
      <img src={props.still} alt="" draggable={false} data-waiting={phase === 'bloom' || undefined} />
      {phase !== 'still' && (
        <video
          ref={ref}
          {...quiet}
          poster={props.film.poster}
          data-shown={phase === 'bloom' || undefined}
          onPlaying={() => { bloomed = now }}
          onEnded={() => setPhase('fade')}
          onTransitionEnd={() => setPhase('still')}
        />
      )}
    </>
  )
}
