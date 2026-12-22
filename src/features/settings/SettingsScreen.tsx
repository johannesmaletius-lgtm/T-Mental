import { eraseEverything, exportBackup, exportText } from '../../data/backup'
import { backupName, saveFile } from '../../data/files'
import { setSettings, useSettings } from '../../data/settings'
import { dayKey, formatDay } from '../../lib/dates'
import { stopSound } from '../../audio/soundscape'
import { confirm, resetNav, toast } from '../../nav/nav'
import { Field, Segmented, TextField, Toggle } from '../../ui/controls'
import { Group, Row, Section } from '../../ui/list'
import { Screen } from '../../ui/Screen'
import { useImport } from './ImportButton'

export function SettingsScreen() {
  const settings = useSettings()
  const { pick, input } = useImport()

  async function backup() {
    if (await saveFile(backupName('json'), JSON.stringify(await exportBackup(), null, 1), 'application/json')) {
      setSettings({ lastBackupAt: Date.now() })
      toast('Sicherung gespeichert')
    }
  }
  async function text() {
    if (await saveFile(backupName('txt'), await exportText(), 'text/plain')) toast('Text gespeichert')
  }
  async function erase() {
    const ok = await confirm({
      title: 'Alles löschen?',
      text: 'Stimmungen, Tagebuch, Schlaf und Einstellungen verschwinden von diesem Gerät. Das lässt sich nicht rückgängig machen.',
      action: 'Alles löschen',
      danger: true,
    })
    if (!ok) return
    stopSound()
    await eraseEverything()
    resetNav()
  }

  return (
    <Screen title="Einstellungen">
      <TextField label="Wie heißt du?" value={settings.name} onChange={(name) => setSettings({ name })} placeholder="Freiwillig" maxLength={40} />

      <Section title="Aussehen und Ton">
        <Segmented label="Aussehen" options={[{ value: 'system', label: 'Automatisch' }, { value: 'light', label: 'Hell' }, { value: 'dark', label: 'Dunkel' }]} value={settings.theme} onChange={(theme) => setSettings({ theme })} />
        <Group>
          <Row title="Töne bei Übungen" detail="Gong und leise Hinweise beim Atmen" trail={<Toggle label="Töne bei Übungen" checked={settings.chimes} onChange={(chimes) => setSettings({ chimes })} />} />
        </Group>
        <Field label="Sprechtempo">
          <Segmented label="Sprechtempo" options={[{ value: 0.8, label: 'Langsam' }, { value: 0.9, label: 'Ruhig' }, { value: 1, label: 'Normal' }]} value={settings.speechRate} onChange={(speechRate) => setSettings({ speechRate })} />
        </Field>
      </Section>

      <Section title="Deine Daten">
        <Group>
          <Row
            icon="share"
            title="Sicherung speichern"
            detail={settings.lastBackupAt ? `Zuletzt: ${formatDay(dayKey(new Date(settings.lastBackupAt)))}` : 'Alles in einer Datei, zum Wiederherstellen'}
            onClick={() => void backup()}
          />
          <Row icon="import" title="Sicherung einspielen" detail="Ergänzt, was schon da ist" onClick={pick} />
          <Row icon="text" title="Als Text speichern" detail="Dein Tagebuch zum Lesen und Drucken" onClick={() => void text()} />
        </Group>
        <Group>
          <Row icon="trash" title="Alles löschen" danger onClick={() => void erase()} />
        </Group>
        {input}
        <p style={{ fontSize: 'var(--text-s)', color: 'var(--color-text-2)' }}>
          Alles liegt nur auf diesem Gerät. Nichts wird hochgeladen, auch nicht zu uns. Löschst du die App, sind auch die Daten weg. Eine Sicherung ab und zu lohnt sich.
        </p>
      </Section>
    </Screen>
  )
}
