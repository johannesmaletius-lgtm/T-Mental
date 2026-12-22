// Lässt die Beruhigungsklänge von ElevenLabs erzeugen und macht daraus ruhige, nahtlose Schleifen.
//   node scripts/sounds.mjs <klang|alle>        → src/content/audio/sounds/<klang>.mp3
// Neue Aufnahmen kosten je 200 Credits. Sie bleiben in .aufnahmen/sounds/ liegen, erneutes Bearbeiten ist umsonst.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const RATE = 44100
const SECONDS = 20
/** So viel Schleife steht vor dem Anfang und nach dem Ende noch einmal, siehe src/audio/loops.ts */
const MARGIN = 0.25
const LOUDNESS = -21

/*
 * filter: nimmt Zischen und Dröhnen heraus.
 * even:   0 lässt das An- und Abschwellen, 1 macht den Klang ganz gleichmäßig.
 * width:  Anteil der Stereobreite, der bleibt.
 * level:  Lautstärke gegenüber den anderen Klängen, 1 = gleich laut.
 */
const SOUNDS = {
  rain: {
    prompt: 'Steady rain on a roof heard from inside a cozy room, full warm rounded sound, constant, close-mic',
    filter: 'highpass=f=90,highshelf=f=3500:g=-5,lowpass=f=9000:p=1', even: 0.9, width: 1, level: 0.2,
  },
  sea: {
    prompt: 'Slow deep surf, one long wave after another, full rounded low sound, smooth foam',
    filter: 'highpass=f=45,highshelf=f=3000:g=-6,lowpass=f=8000:p=1', even: 0.5, width: 1,
  },
  wind: {
    prompt: 'Steady low wind through a pine forest, full deep warm whoosh, slow smooth swells',
    filter: 'highpass=f=70,lowpass=f=3500', even: 0.5, width: 0.6,
  },
  brown: {
    prompt: 'Deep soft steady rumble of a distant waterfall heard from indoors, warm and even',
    filter: 'highpass=f=50,lowpass=f=600:p=1,lowpass=f=5000', even: 1, width: 1,
  },
}

const root = join(import.meta.dirname, '..')
const N = RATE * SECONDS
const wrap = (i) => ((i % N) + N) % N
const ffmpeg = (args, input) => execFileSync('ffmpeg', ['-v', 'error', ...args], { input, maxBuffer: 2 ** 28 })
const floats = (b) => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))
const RAW = ['-f', 'f32le', '-ar', String(RATE), '-ac', '2']

async function record(name) {
  const file = join(root, '.aufnahmen/sounds', `${name}.mp3`)
  if (existsSync(file)) return file
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'xi-api-key': process.env.ELEVENLABS_API_KEY || 'kommt-vom-proxy' },
    body: JSON.stringify({ model_id: 'eleven_text_to_sound_v3', text: SOUNDS[name].prompt, duration_seconds: SECONDS, loop: true, prompt_influence: 0.4 }),
  })
  if (!res.ok) throw new Error(`ElevenLabs antwortet mit ${res.status}: ${(await res.text()).slice(0, 300)}`)
  mkdirSync(join(root, '.aufnahmen/sounds'), { recursive: true })
  writeFileSync(file, Buffer.from(await res.arrayBuffer()))
  return file
}

/** Mittlere Energie um jeden Zeitpunkt. Läuft im Kreis, damit die Naht nahtlos bleibt. */
function energy(left, right, seconds) {
  const half = Math.round((seconds * RATE) / 2)
  const out = new Float64Array(N)
  let sum = 0
  for (let i = -half; i <= half; i++) sum += left[wrap(i)] ** 2 + right[wrap(i)] ** 2
  for (let i = 0; i < N; i++) {
    out[i] = Math.max(sum, 0) / (2 * half + 1) + 1e-12
    sum += left[wrap(i + half + 1)] ** 2 + right[wrap(i + half + 1)] ** 2 - left[wrap(i - half)] ** 2 - right[wrap(i - half)] ** 2
  }
  return out
}

async function make(name) {
  const { filter, even, width, level = 1 } = SOUNDS[name]
  const once = ffmpeg(['-i', await record(name), ...RAW, '-'])
  const length = N * 8
  if (once.length < length) throw new Error(`${name}: Aufnahme ist kürzer als ${SECONDS} s`)
  // Dreimal hintereinander filtern und die Mitte nehmen: So schwingt der Filter über die Naht hinweg.
  const loop = once.subarray(0, length)
  const three = floats(ffmpeg([...RAW, '-i', '-', '-af', filter, ...RAW, '-'], Buffer.concat([loop, loop, loop])))
  const left = new Float32Array(N)
  const right = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    const mid = (three[2 * (N + i)] + three[2 * (N + i) + 1]) / 2
    const side = ((three[2 * (N + i)] - three[2 * (N + i) + 1]) / 2) * width
    left[i] = mid + side
    right[i] = mid - side
  }
  // Langsames Auf und Ab glätten, dann einzelne Tropfen und Schläge einfangen.
  const swell = energy(left, right, 2.5)
  for (let i = 0; i < N; i++) for (const c of [left, right]) c[i] *= swell[i] ** (-even / 2)
  const around = energy(left, right, 1)
  const now = energy(left, right, 0.03)
  for (let i = 0; i < N; i++) {
    const over = Math.sqrt(now[i] / around[i]) / 1.6
    if (over > 1) for (const c of [left, right]) c[i] /= over ** 0.8
  }

  const margin = Math.round(MARGIN * RATE)
  const out = new Float32Array(2 * (N + 2 * margin))
  for (let i = 0; i < N + 2 * margin; i++) {
    out[2 * i] = left[wrap(i - margin)]
    out[2 * i + 1] = right[wrap(i - margin)]
  }
  let peak = 0
  for (const v of out) peak = Math.max(peak, Math.abs(v))
  for (let i = 0; i < out.length; i++) out[i] *= 0.5 / peak
  const pcm = Buffer.from(out.buffer)
  const report = execFileSync('sh', ['-c', `ffmpeg -hide_banner -f f32le -ar ${RATE} -ac 2 -i - -af ebur128 -f null - 2>&1`], { input: pcm, encoding: 'utf8', maxBuffer: 2 ** 28 })
  const loudness = LOUDNESS + 20 * Math.log10(level)
  const gain = loudness - Number(report.match(/Integrated loudness:\s+I:\s+(-?[\d.]+)/)[1])
  const target = join(root, 'src/content/audio/sounds', `${name}.mp3`)
  mkdirSync(join(root, 'src/content/audio/sounds'), { recursive: true })
  ffmpeg(['-y', ...RAW, '-i', '-', '-af', `volume=${gain}dB`, '-ar', '32000', '-b:a', '96k', '-map_metadata', '-1', target], pcm)
  console.log(`${name}: Spitze ${(20 * Math.log10(0.5) + gain).toFixed(1)} dB bei ${loudness.toFixed(1)} LUFS`)
}

const wanted = process.argv[2] === 'alle' ? Object.keys(SOUNDS) : [process.argv[2]]
if (!wanted.every((name) => SOUNDS[name])) {
  console.error(`node scripts/sounds.mjs <${Object.keys(SOUNDS).join('|')}|alle>`)
  process.exit(1)
}
for (const name of wanted) await make(name)
