import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { groups } from './projects.js'
import { heroes } from './heroes.js'
import { renderHero, renderCard, renderFooter } from './render.js'

const profileDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const assetsDir = join(profileDir, 'assets')
mkdirSync(join(assetsDir, 'projects'), { recursive: true })

async function repository(name) {
  const headers = { accept: 'application/vnd.github+json' }
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  for (const owner of ['arvoreeducacao-oss', 'arvoreeducacao']) {
    const response = await fetch(`https://api.github.com/repos/${owner}/${name}`, { headers })
    if (response.ok) return response.json()
    if (response.status !== 404) throw new Error(`${name}: ${response.status}`)
  }
  throw new Error(`${name}: not found`)
}

writeFileSync(join(assetsDir, 'hero.svg'), renderHero(heroes['arvoreeducacao-oss']))
writeFileSync(join(assetsDir, 'footer.svg'), renderFooter())

const sections = []
for (const group of groups) {
  const cells = []
  for (const [index, project] of group.projects.entries()) {
    const repo = await repository(project.repo)
    const svg = renderCard({ name: repo.name, blurb: project.blurb, stars: repo.stargazers_count, language: repo.language, index })
    writeFileSync(join(assetsDir, 'projects', `${repo.name}.svg`), svg)
    cells.push(`<a href="${repo.html_url}"><img src="assets/projects/${repo.name}.svg" width="49%" alt="${repo.name}: ${project.blurb}"></a>`)
  }
  const rows = []
  for (let i = 0; i < cells.length; i += 2) rows.push(`<p align="center">\n  ${cells.slice(i, i + 2).join('\n  ')}\n</p>`)
  sections.push(`### ${group.title}\n\n${rows.join('\n')}`)
}

const readme = `<p align="center">
  <a href="https://arvore.com.br"><img src="assets/hero.svg" width="100%" alt="Árvore open source. Tools we made for us, now free for anyone."></a>
</p>

<p align="center">
  <a href="https://arvore.com.br"><img src="https://img.shields.io/badge/arvore.com.br-002733?style=flat-square" alt="arvore.com.br"></a>
  <a href="https://oss.arvore.com.br"><img src="https://oss.arvore.com.br/badges/oss-contributor.svg" alt="Árvore OSS Contributor" height="20"></a>
</p>

Árvore is a Brazilian edtech. Schools use our platform so kids read more, read better and actually enjoy it. Along the way we make tools for ourselves, mostly around AI agents and owning our own stack. The ones that might help you too live here.

${sections.join('\n\n')}

### Contributing

Every repository takes issues and pull requests. Once one of yours lands, grab your contributor badge and share card at [oss.arvore.com.br](https://oss.arvore.com.br).

<p align="center">
  <img src="assets/footer.svg" width="100%" alt="">
</p>
`

writeFileSync(join(profileDir, 'README.md'), readme)
