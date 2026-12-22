import type { VoiceId } from '../content/guided'
import { getSettings } from '../data/settings'
import { speakSeconds, type Speaker } from './guided'

/** Aufnahmen: src/content/audio/<stimme>/<id>/01.mp3 … */
const recordings = import.meta.glob<string>('../content/audio/*/*/*.mp3', { eager: true, query: '?url', import: 'default' })
export const recordingFor = (voice: VoiceId, sessionId: string, index: number) =>
  recordings[`../content/audio/${voice}/${sessionId}/${String(index + 1).padStart(2, '0')}.mp3`]

/** Die Aufnahmen sind schon ruhig gesprochen: „Ruhig“ (0.9) spielt sie unverändert ab. */
export const recordingRate = (speechRate: number) => speechRate / 0.9

const synth = () => (typeof speechSynthesis === 'undefined' ? null : speechSynthesis)

function germanVoice(): SpeechSynthesisVoice | undefined {
  const score = (v: SpeechSynthesisVoice) =>
    (/premium|enhanced|erweitert|natural/i.test(v.name) ? 4 : 0) + (v.localService ? 2 : 0) + (v.lang === 'de-DE' ? 1 : 0)
  return synth()
    ?.getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith('de'))
    .sort((a, b) => score(b) - score(a))[0]
}

/** Browser laden ihre Stimmen teils verspätet. Früh anstoßen, dann sind sie beim Start da. */
export const loadVoices = () => void synth()?.getVoices()

export const hasVoice = (sessionId: string) => Boolean(recordingFor(getSettings().voice, sessionId, 0) || germanVoice())

/** Reihenfolge: eigene Aufnahme, deutsche Gerätestimme, sonst nur Text zum Mitlesen. */
export function createSpeaker(sessionId: string): Speaker {
  const speaker = getSettings().voice
  const audio = recordingFor(speaker, sessionId, 0) ? new Audio() : null

  return (text, index, done) => {
    const rate = getSettings().speechRate
    const url = recordingFor(speaker, sessionId, index)
    if (audio && url) {
      audio.src = url
      audio.defaultPlaybackRate = audio.playbackRate = recordingRate(rate)
      audio.onended = done
      audio.play().catch(done)
      return () => {
        audio.onended = null
        audio.pause()
      }
    }

    const voice = germanVoice()
    const s = synth()
    if (s && voice) {
      const u = new SpeechSynthesisUtterance(text)
      u.voice = voice
      u.lang = voice.lang
      u.rate = rate
      u.onend = done
      u.onerror = done
      s.cancel()
      s.speak(u)
      return () => {
        u.onend = null
        u.onerror = null
        s.cancel()
      }
    }

    const timer = setTimeout(done, speakSeconds(text, rate) * 1000)
    return () => clearTimeout(timer)
  }
}
