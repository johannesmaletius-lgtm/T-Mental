import { useRef, type ReactNode } from 'react'
import { BackupError, importBackup } from '../../data/backup'
import { toast } from '../../nav/nav'

/** Wählt eine Sicherung aus und spielt sie ein. */
export function useImport(onDone?: () => void): { pick: () => void; input: ReactNode } {
  const ref = useRef<HTMLInputElement>(null)
  async function load(file: File | undefined) {
    if (!file) return
    try {
      const { days, entries } = await importBackup(await file.text())
      toast(days + entries ? `${days} ${days === 1 ? 'Tag' : 'Tage'} und ${entries} ${entries === 1 ? 'Eintrag' : 'Einträge'} übernommen` : 'Alles schon da')
      onDone?.()
    } catch (e) {
      toast(e instanceof BackupError ? e.message : 'Das hat nicht geklappt. Es wurde nichts verändert.', undefined, 5)
    }
  }
  return {
    pick: () => ref.current?.click(),
    input: (
      <input
        ref={ref}
        type="file"
        accept=".json,application/json"
        hidden
        aria-label="Sicherung auswählen"
        onChange={(e) => {
          void load(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    ),
  }
}
