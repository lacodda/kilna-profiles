// Writes index.json out of the profiles in this repository, or with --check
// says what is wrong with them or out of date in it. No dependencies.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const BASES = [
  'blank',
  'blog',
  'music',
  'newsletter',
  'novel',
  'podcast',
  'poetry',
  'track-channel',
]
const LIMIT = 1024 * 1024
const problems = []

const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
const said = (label) =>
  typeof label === 'string' ? label.trim() !== '' : Boolean(label?.en?.trim())

/** The keys a list of things repeats. */
const twice = (list) => {
  const keys = list.map((one) => one?.key).filter(Boolean)
  return keys.filter((key, at) => keys.indexOf(key) !== at)
}

function read(path) {
  const bytes = readFileSync(path)
  if (bytes.includes('\r')) problems.push(`${path}: Windows line endings`)
  if (bytes.length > LIMIT) problems.push(`${path}: over 1 MB`)
  try {
    return [bytes, JSON.parse(bytes.toString('utf8'))]
  } catch (cause) {
    problems.push(`${path}: ${cause.message}`)
    return [bytes, null]
  }
}

function entryOf(id) {
  const place = `profiles/${id}`
  const wrong = (what) => problems.push(`${place}: ${what}`)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) wrong('a folder is named in lowercase, with dashes')
  const files = ['about.json', 'profile.json'].map((name) => join(root, place, name))
  const missing = files.filter((path) => !existsSync(path))
  if (missing.length > 0) {
    wrong('needs both about.json and profile.json')
    return null
  }
  const [, about] = read(files[0])
  const [bytes, profile] = read(files[1])
  if (about === null || profile === null) return null

  if (!Number.isInteger(about.version) || about.version < 1) wrong('version: a whole number from 1')
  if (!said(about.name)) wrong('name: words in English at least')
  if (!said(about.description)) wrong('description: words in English at least')
  if (!about.author?.trim()) wrong('author: who to thank')
  if (!/^\d+\.\d+$/.test(about.kilna ?? '')) wrong('kilna: the oldest version that reads it, as 1.40')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(about.updated_at ?? '')) wrong('updated_at: YYYY-MM-DD')

  if (!BASES.includes(profile.extends)) wrong(`extends: one of ${BASES.join(', ')}`)
  // What a work is judged and sent out by belongs to its kind, and kilna refuses
  // a profile that says it anywhere else.
  for (const list of ['axes', 'tiers', 'version_roles', 'release_kinds', 'statuses']) {
    if (list in (profile.config ?? {})) wrong(`${list}: write it under a kind, in work_kinds`)
  }
  const lists = Object.entries(profile.config ?? {}).filter(([, list]) => Array.isArray(list))
  for (const kind of profile.config?.work_kinds ?? []) {
    for (const [name, list] of Object.entries(kind)) {
      if (Array.isArray(list)) lists.push([`${kind.key}: ${name}`, list])
    }
  }
  for (const [name, list] of [...lists, ['styles', profile.styles ?? []]]) {
    for (const key of twice(list)) wrong(`${name}: \`${key}\` stands twice`)
  }
  for (const skill of profile.config?.prompts ?? []) {
    if (skill.removed || skill.template === undefined) continue
    // One of the base's, reworded, goes on being called what the base calls it:
    // a skill says all three of these or none.
    const names = ['label', 'when', 'description']
    const missing = names.filter((field) => !said(skill[field]))
    if (missing.length === names.length) continue
    for (const field of missing) wrong(`skill \`${skill.key}\` has no ${field}`)
  }
  for (const style of profile.styles ?? []) {
    const picture = style.preview_webp
    if (picture !== undefined && !existsSync(join(root, picture))) wrong(`no picture ${picture}`)
  }
  return {
    id,
    version: about.version,
    digest: digest(bytes),
    name: about.name,
    description: about.description,
    author: about.author,
    extends: profile.extends,
    kilna: about.kilna,
    updated_at: about.updated_at,
    document_url: `${place}/profile.json`,
  }
}

const profiles = readdirSync(join(root, 'profiles'), { withFileTypes: true })
  .filter((one) => one.isDirectory())
  .map((one) => one.name)
  .sort()
  .map(entryOf)
  .filter(Boolean)

const path = join(root, 'index.json')
const before = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : { profiles: [] }
for (const now of profiles) {
  const was = before.profiles.find((one) => one.id === now.id)
  if (was && was.digest !== now.digest && was.version >= now.version) {
    problems.push(`profiles/${now.id}: changed, and still version ${now.version} - raise it`)
  }
}
const text = JSON.stringify({ format_version: 1, profiles }, null, 2) + '\n'

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
if (process.argv.includes('--check')) {
  if (!existsSync(path) || readFileSync(path, 'utf8') !== text) {
    console.error('index.json is out of date: run `node tools/index.mjs`')
    process.exit(1)
  }
  console.log(`${profiles.length} profiles, and the index is theirs`)
} else {
  writeFileSync(path, text)
  console.log(`index.json: ${profiles.length} profiles`)
}
