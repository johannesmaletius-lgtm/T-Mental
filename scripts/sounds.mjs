// Macht aus einer ElevenLabs-Aufnahme einen ruhigen Klang, der sich alle 20 Sekunden nahtlos wiederholt.
//   node scripts/sounds.mjs                     → Prompts zum Erzeugen
//   node scripts/sounds.mjs <klang> <datei.mp3> → src/content/audio/sounds/<klang>.mp3
// Erzeugen mit eleven_text_to_sound_v3: 22 Sekunden, loop an, prompt_influence 0.6.
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

// Keine einzelnen Ereignisse: Alles, was heraussticht, fällt beim zehnten Wiederholen auf.
// `top` nimmt die Schärfe: Ab dieser Frequenz wird es weicher.
const SOUNDS = {
  rain: { top: 5000, prompt: 'Soft steady rain falling on leaves, warm, muffled and distant, completely even, no thunder, no single drips' },
  sea: { top: 4000, prompt: 'Slow gentle ocean waves rolling in and drawing back on a sandy shore, soft, deep and distant, no crashing, no birds' },
  wind: { top: 2500, prompt: 'Soft low wind breathing slowly through distant trees, warm and airy, no whistling, no gusts, no rustling' },
  brown: { top: 700, prompt: 'Deep smooth brown noise, warm low constant rumble, completely even and steady, no tones, no pulsing' },
}
const RATE = 44100
const LOOP = 20
const OVERLAP = 2
/** Wie in src/audio/recording.ts: vorn und hinten etwas mehr als eine Runde */
const EXTRA = 0.6
const LOUDNESS = -24

const [kind, file] = process.argv.slice(2)
if (!kind) {
  for (const [id, { prompt }] of Object.entries(SOUNDS)) console.log(`${id}: ${prompt}`)
  process.exit()
}
if (!SOUNDS[kind] || !file) {
  console.error(`node scripts/sounds.mjs <${Object.keys(SOUNDS).join('|')}> <datei.mp3>`)
  process.exit(1)
}

function ffmpeg(args, input) {
  const { status, stdout, stderr } = spawnSync('ffmpeg', ['-hide_banner', ...args], { input, maxBuffer: 1 << 28 })
  if (status) throw new Error(stderr.toString().slice(-500))
  return { stdout, log: stderr.toString() }
}
const RAW = ['-f', 'f32le', '-ar', String(RATE), '-ac', '2']
const floats = (buffer) => new Float32Array(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength))
const bytes = (samples) => Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength)

// 1. Zur Schleife schließen: Der Überhang am Ende wird in den Anfang geblendet.
const raw = floats(ffmpeg(['-i', file, ...RAW, '-']).stdout)
const size = LOOP * RATE * 2
const overlap = OVERLAP * RATE * 2
if (raw.length < size + overlap) throw new Error(`Aufnahme ist zu kurz: ${(raw.length / RATE / 2).toFixed(1)} s, gebraucht werden ${LOOP + OVERLAP} s`)
const loop = raw.slice(0, size)
for (let i = 0; i < overlap; i++) {
  const x = (i / overlap) * (Math.PI / 2)
  loop[i] = raw[i] * Math.sin(x) + raw[size + i] * Math.cos(x)
}

// 2. Weicher machen. Drei Runden hintereinander, damit die Filter am Rand der mittleren eingeschwungen sind.
const three = new Float32Array(size * 3)
for (const n of [0, 1, 2]) three.set(loop, size * n)
const { top } = SOUNDS[kind]
const calm = `highpass=f=35,treble=f=${top}:g=-9:t=s:w=0.5,lowpass=f=${top * 2}:p=2,acompressor=threshold=-26dB:ratio=3:attack=4:release=350:knee=8`
const soft = floats(ffmpeg([...RAW, '-i', '-', '-af', calm, ...RAW, '-'], bytes(three)).stdout)
const extra = Math.round(EXTRA * RATE) * 2
const cut = soft.slice(size - extra, size * 2 + extra)

// 3. Alle Klänge gleich laut, leiser als die Stimme (-19).
const lufs = Number(ffmpeg([...RAW, '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], bytes(cut)).log.match(/Integrated loudness:\s+I:\s+(-?[\d.]+)/)[1])
const out = join(import.meta.dirname, '../src/content/audio/sounds')
mkdirSync(out, { recursive: true })
ffmpeg(['-y', ...RAW, '-i', '-', '-af', `volume=${LOUDNESS - lufs}dB,alimiter=limit=0.7:level=false`, '-b:a', '96k', '-map_metadata', '-1', join(out, `${kind}.mp3`)], bytes(cut))

// 4. Messen, was stören würde. Verglichen wird, was nach dem Glätten wirklich zu hören ist.
const frame = Math.round(0.05 * RATE) * 2
const levels = []
for (let i = size; i + frame <= size * 2; i += frame) {
  let sum = 0
  for (let k = 0; k < frame; k++) sum += soft[i + k] ** 2
  levels.push(10 * Math.log10(sum / frame + 1e-12))
}
const sorted = [...levels].sort((a, b) => a - b)
const at = (q) => sorted[Math.floor(q * (sorted.length - 1))]
const rises = levels.map((v, i) => ({ rise: v - levels[(i || levels.length) - 1], at: i * 0.05 })).sort((a, b) => b.rise - a.rise)
console.log(`${kind}: Schwankung ${(at(0.95) - at(0.05)).toFixed(1)} dB, lauteste Stelle ${(sorted.at(-1) - at(0.5)).toFixed(1)} dB über der Mitte`)
console.log(`Schnellster Anstieg ${rises[0].rise.toFixed(1)} dB bei ${rises[0].at.toFixed(1)} s${rises[0].rise > 6 ? '  ← Achtung, das klingt nach einem Geräusch, das heraussticht' : ''}`)
