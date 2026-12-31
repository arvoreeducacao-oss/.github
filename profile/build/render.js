import { colors, wordmark, mark } from './brand.js'
import { textPath } from './text.js'
import { leafCells } from './leaf-cells.js'

const mist = '#8FB3BC'
const [smallLeaf, bigLeaf] = mark.d.split(/ (?=M )/)

function escapeXml(value) {
  return value.replace(/[<>&"']/g, (char) => `&#${char.charCodeAt(0)};`)
}

function text(value, { size, weight = 'bold', x, y, fill, letterSpacing = 0, extra = '' }) {
  const { d, width } = textPath(value, { size, weight, letterSpacing })
  return { svg: `<path d="${d}" fill="${fill}" transform="translate(${x} ${y})"${extra}/>`, width }
}

const heroPalette = { accent: colors.teal, accentDeep: colors.tealDeep, background: colors.navy, soft: mist }

const contributionShades = ['#0F5A57', '#1C8C82', '#2FB5A7', '#46D1C2', '#8DEBDF', '#FFFFFF']

function contributions({ background }) {
  const cell = 17
  const size = cell - 3
  const left = 762
  const top = -34
  const columns = Map.groupBy(leafCells, ([column]) => column)
  const grown = [...columns].map(([column, cells], index) => {
    const wait = 0.2 + index * 0.06
    const total = (wait + 0.5).toFixed(2)
    const squares = cells.map(([x, y, shade]) => `<rect x="${left + x * cell}" y="${top + y * cell}" width="${size}" height="${size}" rx="3" fill="${contributionShades[shade]}"/>`).join('')
    return `<g><animate attributeName="opacity" values="0;0;1" keyTimes="0;${(wait / total).toFixed(3)};1" dur="${total}s" fill="freeze"/>${squares}</g>`
  }).join('\n')
  return `<defs>
  <pattern id="days" x="${left}" y="${top}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse"><rect width="${size}" height="${size}" rx="3" fill="#0B3442"/></pattern>
  <linearGradient id="daysFade" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.9"/><stop offset="1" stop-color="#fff"/></linearGradient>
  <mask id="daysMask"><rect x="640" width="640" height="440" fill="url(#daysFade)"/></mask>
</defs>
<rect x="640" width="640" height="440" fill="${background}"/>
<rect x="640" width="640" height="440" fill="url(#days)" mask="url(#daysMask)"/>
${grown}`
}

function drawnLeaf({ d, fill, stroke, wait }) {
  const total = wait + 2
  const at = (seconds) => (seconds / total).toFixed(3)
  return `<path d="${d}" fill="${fill}"><animate attributeName="opacity" values="0;0;1" keyTimes="0;${at(wait + 1.2)};1" dur="${total}s" fill="freeze"/></path>
  <path d="${d}" fill="none" stroke="${stroke}" stroke-width="0.09" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" opacity="0">
    <animate attributeName="stroke-dashoffset" values="1;1;0;0" keyTimes="0;${at(wait)};${at(wait + 1.2)};1" dur="${total}s" fill="freeze"/>
    <animate attributeName="opacity" values="1;1;0" keyTimes="0;${at(wait + 1.2)};1" dur="${total}s" fill="freeze"/>
  </path>`
}

export function renderHero({ eyebrow: eyebrowText, headline, subs, label, palette = {}, art = 'mark' }) {
  const { accent, accentDeep, background, soft } = { ...heroPalette, ...palette }
  const width = 1280
  const height = 440
  const margin = 84
  const logoScale = 46 / wordmark.height

  const markHeight = 280
  const markScale = markHeight / mark.height
  const markX = width - margin - mark.width * markScale - 20
  const markY = (height - markHeight) / 2 + 6

  const eyebrow = text(eyebrowText, { size: 19, x: margin, y: 164, fill: accent, letterSpacing: 4.4 })
  const sub1 = text(subs[0], { size: 23, weight: 'regular', x: margin, y: 354, fill: soft })
  const sub2 = text(subs[1], { size: 23, weight: 'regular', x: margin, y: 388, fill: soft })

  const drawing = art === 'contributions' ? contributions({ background }) : `<g transform="translate(${markX.toFixed(1)} ${markY.toFixed(1)}) scale(${markScale.toFixed(4)})">
  ${drawnLeaf({ d: bigLeaf, fill: accent, stroke: accent, wait: 0.2 })}
  ${drawnLeaf({ d: smallLeaf, fill: accentDeep, stroke: accent, wait: 0.7 })}
</g>`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">
<title>${escapeXml(eyebrowText)}</title>
<defs>
  <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="${accent}" stop-opacity="0.32"/>
    <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="fade" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset="0.55" stop-color="#fff" stop-opacity="0.9"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0.2"/>
  </linearGradient>
  <mask id="dotsMask"><rect width="${width}" height="${height}" fill="url(#fade)"/></mask>
  <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="${accent}" opacity="0.13"/></pattern>
  <clipPath id="frame"><rect width="${width}" height="${height}" rx="22"/></clipPath>
</defs>
<g clip-path="url(#frame)">
<rect width="${width}" height="${height}" fill="${background}"/>
<rect width="${width}" height="${height}" fill="url(#dots)" mask="url(#dotsMask)"/>
<circle cx="${markX + 110}" cy="${height / 2}" r="300" fill="url(#glow)">
</circle>

${drawing}

<g>
  <g transform="translate(${margin} 62) scale(${logoScale.toFixed(4)})"><path d="${wordmark.d}" fill="${colors.white}" fill-rule="evenodd"/></g>
</g>
${eyebrow.svg}
${text(headline[0], { size: 58, weight: 'bold', x: margin, y: 236, fill: colors.white }).svg}
${text(headline[1], { size: 58, weight: 'bold', x: margin, y: 300, fill: accent }).svg}
${sub1.svg}${sub2.svg}
</g>
</svg>
`
}
