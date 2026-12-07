// La base de la API sale de import.meta.env.BASE_URL: '/api' en el build normal y
// '/demo/api' con --base=/demo/. Este chequeo compila ambos y compara el literal
// emitido, para que el build de la demo no rompa el de siempre.
// Uso: node frontend/scripts/check-api-base.mjs
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const out = mkdtempSync(join(tmpdir(), 'api-base-'))
const vite = join(process.cwd(), 'frontend', 'node_modules', '.bin', 'vite')

const build = (base, dir) => {
  const args = ['build', ...(base ? [`--base=${base}`] : []), '--outDir', join(out, dir), '--emptyOutDir']
  execFileSync(vite, args, { stdio: 'ignore', cwd: 'frontend' })
}
const bundle = (dir) =>
  readFileSync(
    join(out, dir, 'assets', readdirSync(join(out, dir, 'assets')).find((f) => f.endsWith('.js'))),
    'utf8'
  )
const baseLiteral = (dir) => (bundle(dir).match(/const \w+="([^"]*)"\.replace\(\/\\\/\+\$\/,""\),\w+=`\$\{\w+\}\/api`/) || [])[1]

build(null, 'root')
build('/demo/', 'demo')
const root = baseLiteral('root')
const demo = baseLiteral('demo')

if (root !== '/') {
  console.error(`FAIL: el build normal emite base ${root}, se esperaba "/" (= /api)`)
  process.exit(1)
}
if (demo !== '/demo/') {
  console.error(`FAIL: el build demo emite base ${demo}, se esperaba "/demo/" (= /demo/api)`)
  process.exit(1)
}
if (/\/demo/.test(bundle('root'))) {
  console.error('FAIL: el build normal menciona /demo')
  process.exit(1)
}
console.log(`OK: ${root} -> /api y ${demo} -> /demo/api`)
