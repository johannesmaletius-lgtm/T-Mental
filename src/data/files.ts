import { dayKey } from '../lib/dates'
import { toast } from '../nav/nav'

/** Gibt eine Datei weiter: am Handy über „Teilen“, sonst als Download. `false`, wenn abgebrochen. */
export async function saveFile(name: string, content: string, type: string): Promise<boolean> {
  if (import.meta.env.MODE === 'preview') {
    toast('In der Vorschau nicht möglich')
    return false
  }
  const file = new File([content], name, { type })
  const touch = matchMedia('(pointer: coarse)').matches
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return true
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false
      // Teilen klappt nicht überall. Dann eben als Download.
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return true
}
export const backupName = (ending: string) => `t-mental-${dayKey()}.${ending}`
