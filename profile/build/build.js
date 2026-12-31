import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { heroes } from './heroes.js'
import { renderHero } from './render.js'

const target = process.argv[2]
if (!target) throw new Error('Usage: node build.js <folder>')

for (const [organization, hero] of Object.entries(heroes)) {
  mkdirSync(join(target, organization), { recursive: true })
  writeFileSync(join(target, organization, 'hero.svg'), renderHero(hero))
}
