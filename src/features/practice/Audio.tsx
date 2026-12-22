import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { GuidedPlayer } from '../../audio/guided'
import { createSpeaker, hasVoice, loadVoices } from '../../audio/voice'
import { guidedById, type GuidedSession } from '../../content/guided'
import { motionTokens } from '../../design/motion'
import type { ModalItem } from '../../nav/nav'
import { IconButton } from '../../ui/controls'
import { useStopwatch, useWakeLock } from '../../ui/hooks'
import { Sheet } from '../../ui/Sheet'
import s from './practice.module.css'
import { BackgroundSound, Finished, PlayButton, useSessionLog } from './shared'

function Player({ session }: { session: GuidedSession }) {
  const [player] = useState(() => new GuidedPlayer(session, createSpeaker(session.id)))
  const { index, status } = useSyncExternalStore(player.subscribe, player.snapshot)
  const seconds = useRef(0)
  const playing = status === 'playing'
  const last = session.segments.length - 1

  useEffect(() => {
    loadVoices()
    return () => player.stop()
  }, [player])
  const effect = useSessionLog('audio', session.id, seconds)
  useWakeLock(playing)
  useStopwatch(playing, (t) => {
    seconds.current = t
  })

  if (status === 'done') return session.place === 'sleep' ? <Finished text="Schlaf gut." /> : <Finished effect={effect} />
  return (
    <div className={s.player}>
      <div className={`${s.middle} ${s.low}`}>
        <div className={s.caption} role="status">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={status === 'idle' ? 'hint' : index} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={motionTokens.fade}>
              {status === 'idle' ? session.hint : session.segments[index][0]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      <div className={s.track} role="progressbar" aria-label="Fortschritt" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((index / last) * 100)}>
        <i style={{ transform: `scaleX(${index / last})` }} />
      </div>
      <div className={s.setup}>
        <BackgroundSound />
      </div>
      {status !== 'idle' && !hasVoice(session.id) && <p className={s.note}>Auf diesem Gerät fehlt eine deutsche Stimme. Du kannst mitlesen.</p>}
      <div className={s.controls}>
        <IconButton icon="rewind" label="Abschnitt zurück" disabled={index === 0} onClick={() => player.skip(-1)} />
        <PlayButton playing={playing} onClick={() => (playing ? player.pause() : player.play())} />
        <IconButton icon="skip" label="Abschnitt weiter" disabled={index === last} onClick={() => player.skip(1)} />
      </div>
    </div>
  )
}

export function AudioSheet({ item, id }: { item: ModalItem; id: string }) {
  const session = guidedById(id)
  return (
    <Sheet item={item} size="full" scene="listen" title={session.name}>
      <Player session={session} />
    </Sheet>
  )
}
