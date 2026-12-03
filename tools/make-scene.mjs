// Draws the Christmas village backdrop as pixel art and writes it out as SVG.
// Usage: node make-scene.mjs <out-dir>
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const W = 320
const H = 180
const out = process.argv[2] ?? '.'

// A small seeded generator, so every run draws the same scene.
let seed = 0
const rand = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = list => list[Math.floor(rand() * list.length)]
const between = (a, b) => a + Math.floor(rand() * (b - a + 1))

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')

// Every color of the scene by name: [night, day]. Both scenes share one drawing.
const PALETTE = {
  sky: [
    ['#161d4a', '#1c2356', '#252a63', '#352f72', '#4c377f', '#703f85', '#964a80', '#bf5f7c', '#e0837e'],
    ['#7fb9ea', '#8ec2ee', '#9dcbf1', '#aed4f4', '#bfddf6', '#d0e6f8', '#e0eefa', '#eef3f8', '#fbeee2'],
  ],
  star: ['#cfd4ff', '#ffffff'],
  mountain: ['#4b4f96', '#9db3d9'],
  mountainSide: ['#5d62a8', '#b3c6e4'],
  mountainSnow: ['#a9b1e6', '#ffffff'],
  pine: ['#1b2148', '#3f6b55'],
  ground: ['#b4bdee', '#e6edfa'],
  groundLight: ['#c6cef5', '#f3f7fe'],
  groundDark: ['#a2ace4', '#d6e0f4'],
  path: ['#d9dffc', '#f8fbff'],
  snow: ['#e9edff', '#ffffff'],
  snowShade: ['#8e98d6', '#bccbe8'],
  eave: ['#c3cbf3', '#dfe7f6'],
  dark: ['#2a2238', '#3a3550'],
  timber: ['#3d2422', '#5a3a30'],
  glow: ['#ffd65a', '#ffe08a'],
  glowTop: ['#fff3b0', '#fff6cf'],
  glowLow: ['#ff9d3c', '#ffc46a'],
  spill: ['#ffb347', '#ffe3b5'],
  treeSpill: ['#ffcf70', '#fff0c8'],
  walls: [
    ['#7a3b35', '#8a5a3c', '#a8794f', '#6b3a3a', '#94503a'],
    ['#b8554c', '#c48a57', '#dcae78', '#a95b54', '#cc7551'],
  ],
  wallRed: ['#7a2f30', '#b9484a'],
  wallBrown: ['#8a5a3c', '#c48a57'],
  wallRust: ['#94503a', '#cc7551'],
  wallPlum: ['#6b3a3a', '#a95b54'],
  chimney: ['#5a2f2a', '#8a4a40'],
  church: ['#b9814f', '#e2b888'],
  tower: ['#c08a55', '#ecc596'],
  annex: ['#a8794f', '#d6a877'],
  spire: ['#3a2a4a', '#5d5078'],
  bulbGold: ['#ffe07a', '#ffd24a'],
  bulbRed: ['#ff5a4a', '#e8473f'],
  goods: [
    ['#ffe9a0', '#e2463f', '#fff3b0', '#ff7a3c'],
    ['#fff0b8', '#e2463f', '#fff6cf', '#ff8a4c'],
  ],
  skin: ['#e8b48c', '#f0c09a'],
  tree: ['#1f6b3a', '#2f8a4d'],
  treeDark: ['#165230', '#237040'],
  treeLight: ['#2f8a4d', '#48a865'],
  ornament: ['#e2363f', '#e2363f'],
  star2: ['#ffd93b', '#ffcf2e'],
  trunk: ['#4a2c1c', '#6b4228'],
  base: ['#161d4a', '#7fb9ea'],
}

function draw(mode) {
seed = 20261225
const P = Object.fromEntries(Object.entries(PALETTE).map(([name, pair]) => [name, pair[mode]]))
const grid = Array.from({ length: H }, () => Array(W).fill(null))

function rect(x, y, w, h, color, alpha = 1) {
  const c = rgb(color)
  for (let j = Math.max(0, Math.round(y)); j < Math.min(H, Math.round(y) + h); j++) {
    for (let i = Math.max(0, Math.round(x)); i < Math.min(W, Math.round(x) + w); i++) {
      const under = grid[j][i]
      grid[j][i] = alpha >= 1 || under === null ? c : c.map((v, k) => v * alpha + under[k] * (1 - alpha))
    }
  }
}

const SNOW = P.snow
const SNOW_SHADE = P.snowShade
const DARK = P.dark
const TIMBER = P.timber
const GLOW = P.glow

// Sky, in bands from night blue down to a pink horizon.
const bands = [0, 26, 44, 58, 68, 76, 83, 89, 94].map((y, i) => [y, P.sky[i]])
bands.forEach(([y, color], i) => rect(0, y, W, (bands[i + 1]?.[0] ?? 106) - y, color))
bands.slice(1).forEach(([y, color], i) => {
  for (let x = 0; x < W; x += 4) {
    if (rand() < 0.5) rect(x, y - 1, 4, 1, color)
    if (rand() < 0.25) rect(x, y, 4, 1, bands[i][1])
  }
})
for (let i = 0; i < 34; i++) rect(between(0, W - 1), between(0, 62), 1, 1, P.star, 0.75)

// Mountains with snow on the peaks.
for (const [cx, top] of [[18, 86], [66, 80], [116, 88], [186, 83], [244, 78], [300, 85]]) {
  for (let y = top; y < 104; y++) {
    const half = 2 * (y - top) + 2
    rect(cx - half, y, half * 2, 1, P.mountain)
    if (y < top + 5) rect(cx - half + (y % 2), y, Math.max(2, half * 2 - 2 * (y - top)), 1, P.mountainSnow)
    else rect(cx - half, y, Math.max(1, Math.floor(half / 3)), 1, P.mountainSide)
  }
}

// A line of far pines, with a few lit windows among them.
rect(0, 102, W, 3, P.pine)
for (let x = 0; x < W; x += 5) {
  const h = between(4, 9)
  for (let i = 0; i < h; i++) rect(x + 2 - Math.ceil(i / 2), 104 - h + i, 2 * Math.ceil(i / 2) + 1, 1, P.pine)
}
for (let i = 0; i < 16; i++) rect(between(0, W - 1), between(101, 103), 1, 1, GLOW)

// Snowy ground, a lit path, and speckle.
rect(0, 105, W, H - 105, P.ground)
for (let i = 0; i < 26; i++) rect(between(-10, W), between(108, H), between(14, 40), between(2, 4), P.groundLight)
for (let i = 0; i < 14; i++) rect(between(-10, W), between(120, H), between(16, 44), between(2, 3), P.groundDark)
const pathX = y => 160 + 18 * Math.sin((y - 105) / 14)
for (let y = 105; y < H; y += 2) {
  const half = Math.round(3 + (y - 105) * 0.36)
  rect(Math.round(pathX(y)) - half, y, half * 2, 2, P.path)
}
for (let i = 0; i < 90; i++) rect(between(0, W - 2), between(107, H - 1), 2, 1, pick([P.path, P.groundDark]))
rect(0, 172, W, 8, SNOW_SHADE, 0.35)

function windowAt(x, y, w = 3, h = 4) {
  rect(x - 1, y - 1, w + 2, h + 2, TIMBER)
  rect(x, y, w, h, GLOW)
  rect(x, y, w, 1, P.glowTop)
  rect(x, y + h - 1, w, 1, P.glowLow)
}

function house(x, base, w, h, wall, { roof = 8, side = false, lights = false } = {}) {
  const top = base - h
  rect(x, base, w, 3, P.spill, 0.28)
  rect(x, top, w, h, wall)
  rect(x, top, 1, h, TIMBER)
  rect(x + w - 1, top, 1, h, TIMBER)
  if (h > 14) rect(x, top + Math.floor(h / 2), w, 1, TIMBER)
  if (side) {
    for (let i = 0; i < roof; i++) rect(x - 2 + (roof - 1 - i > 2 ? 0 : 0) + Math.max(0, 2 - i), top - roof + i, w + 4 - 2 * Math.max(0, 2 - i), 1, SNOW)
    rect(x - 2, top - 1, w + 4, 1, P.eave)
  } else {
    for (let i = 0; i < roof; i++) {
      const width = Math.max(2, Math.round(((w + 4) * (i + 1)) / roof / 2) * 2)
      const left = Math.round(x + w / 2 - width / 2)
      rect(left, top - roof + i, width, 1, wall)
      const edge = i < 2 ? width : Math.min(3, width / 2)
      rect(left, top - roof + i, edge, 1, SNOW)
      rect(left + width - edge, top - roof + i, edge, 1, SNOW)
    }
    if (w > 20) windowAt(Math.round(x + w / 2) - 1, top - Math.floor(roof / 2), 2, 3)
  }
  rect(x - 2, top, w + 4, 1, SNOW_SHADE)
  const chimney = x + Math.round(w * 0.72)
  rect(chimney, top - roof + 1, 3, 4, P.chimney)
  rect(chimney - 1, top - roof, 5, 1, SNOW)
  const rows = h > 18 ? 2 : 1
  const cols = Math.max(1, Math.floor((w - 3) / 7))
  const gap = (w - cols * 3) / (cols + 1)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      windowAt(Math.round(x + gap + c * (3 + gap)), top + 3 + r * Math.floor(h / 2), 3, h > 12 ? 4 : 3)
    }
  }
  if (lights) {
    for (let i = x - 1; i < x + w + 1; i += 3) rect(i, top + 1, 1, 1, (i / 3) % 2 < 1 ? P.bulbGold : P.bulbRed)
  }
}

// The church, then a back row of small houses that leaves the path open.
rect(142, 90, 5, 16, P.annex)
for (let i = 0; i < 10; i++) rect(144 - Math.floor(i / 4), 80 + i, 1 + 2 * Math.floor(i / 4), 1, P.spire)
windowAt(144, 94, 1, 3)
rect(124, 100, 20, 20, P.church)
rect(122, 99, 24, 2, SNOW)
rect(128, 74, 8, 30, P.tower)
for (let i = 0; i < 18; i++) rect(132 - Math.floor(i / 4), 56 + i, 2 * Math.floor(i / 4) + 1, 1, i % 6 === 5 ? SNOW : P.spire)
windowAt(131, 80, 2, 4)
windowAt(127, 108, 2, 5)
windowAt(138, 108, 2, 5)

const walls = P.walls
let x = -4
while (x < W) {
  const w = between(14, 22)
  const base = between(116, 123)
  const clear = Math.abs(x + w / 2 - pathX(base)) > w / 2 + 12 && !(x + w > 120 && x < 150)
  if (clear) house(x, base, w, between(9, 13), pick(walls), { roof: between(5, 7), side: rand() < 0.4 })
  x += w + between(3, 7)
}

// Bigger houses and market stalls at both edges.
house(-6, 150, 34, 28, P.wallRed, { roof: 12, lights: true })
house(32, 155, 26, 20, P.wallBrown, { roof: 9, lights: true, side: true })
house(264, 147, 28, 24, P.wallRust, { roof: 10, lights: true })
house(294, 153, 32, 26, P.wallPlum, { roof: 11, lights: true })

function stall(x, y, w) {
  rect(x - 2, y + 9, w + 4, 4, P.spill, 0.3)
  rect(x, y, w, 9, P.glowLow)
  for (let i = x + 1; i < x + w - 1; i += 2) rect(i, y + between(2, 5), 1, 2, pick(P.goods))
  rect(x, y + 7, w, 2, P.chimney)
  rect(x, y, 1, 9, TIMBER)
  rect(x + w - 1, y, 1, 9, TIMBER)
  rect(x - 2, y - 4, w + 4, 4, SNOW)
  rect(x - 2, y - 1, w + 4, 1, SNOW_SHADE)
  for (let i = x - 1; i < x + w + 1; i += 3) rect(i, y, 1, 1, P.bulbGold)
}
stall(8, 166, 30)
stall(268, 167, 34)

function lamp(x, y) {
  rect(x - 3, y - 6, 7, 8, GLOW, 0.2)
  rect(x, y, 1, 10, DARK)
  rect(x - 1, y - 3, 3, 3, GLOW)
  rect(x, y - 3, 1, 1, P.glowTop)
  rect(x - 1, y - 4, 3, 1, DARK)
  rect(x - 2, y + 10, 5, 1, SNOW_SHADE)
}
lamp(62, 132)
lamp(128, 140)
lamp(198, 128)
lamp(252, 158)

function person(x, y, coat) {
  rect(x - 1, y + 9, 5, 1, SNOW_SHADE)
  rect(x, y, 3, 1, DARK)
  rect(x, y + 1, 3, 2, P.skin)
  rect(x, y + 3, 3, 4, coat)
  rect(x, y + 7, 1, 2, DARK)
  rect(x + 2, y + 7, 1, 2, DARK)
}
person(150, 126, '#c23a3a')
person(172, 142, '#3d5a9c')
person(177, 142, '#7a4a2c')
person(118, 158, '#c23a3a')
person(196, 150, '#5a3a78')
person(140, 168, '#2f6b4a')

// The big tree. Its lights go in the animated layer.
const TREE_X = 226
const TREE_TOP = 102
const treeLights = []
rect(TREE_X - 24, 158, 49, 5, P.treeSpill, 0.22)
rect(TREE_X - 2, 156, 5, 5, P.trunk)
for (let y = TREE_TOP; y < 157; y++) {
  const t = (y - TREE_TOP) / 55
  const tier = ((y - TREE_TOP) % 14) / 14
  const half = Math.round((2 + t * 21) * (0.5 + 0.5 * tier))
  rect(TREE_X - half, y, half * 2 + 1, 1, P.tree)
  rect(TREE_X - half, y, Math.ceil(half * 0.6), 1, P.treeDark)
  if (half > 3 && y % 2 === 0) rect(TREE_X + half - 2, y, 2, 1, P.treeLight)
  if (tier > 0.86 && half > 4) {
    rect(TREE_X - half, y, 3, 1, SNOW)
    rect(TREE_X + half - 2, y, 3, 1, SNOW)
  }
  if (half > 2 && y % 3 === 0) {
    const at = TREE_X + between(-half + 1, half - 1)
    if (rand() < 0.5) rect(at, y, 2, 2, P.ornament)
    else treeLights.push([at, y])
  }
}
rect(TREE_X - 1, TREE_TOP - 6, 3, 6, P.star2)
rect(TREE_X - 3, TREE_TOP - 4, 7, 2, P.star2)
rect(TREE_X, TREE_TOP - 4, 1, 2, P.glowTop)

// A small tree on the right.
for (let y = 132; y < 150; y++) {
  const half = Math.round((1 + ((y - 132) / 18) * 7) * (0.55 + 0.45 * (((y - 132) % 6) / 6)))
  rect(306 - half, y, half * 2 + 1, 1, P.tree)
  if (y % 3 === 0) rect(306 + between(-half, half), y, 1, 1, pick([P.ornament, GLOW]))
}
rect(305, 129, 3, 3, P.star2)

// The reindeer, from a pixel map.
const DEER = [
  '..............A...A..A....',
  '..............A..AA..A.A..',
  '...............AAA...AAA..',
  '................A.....A...',
  '................AA...AA...',
  '.................BBBBB....',
  '...............DBBBBBBB...',
  '................BBBKBBBB..',
  '................BBBBBBBBRR',
  '................BBBBBBBBRR',
  '................BBBBWWW...',
  '...............rrrrB......',
  '.WBBBBBBBBBBBBBBBGBB......',
  'WWBBBBBBBBBBBBBBBBBB......',
  '.BBBBBBBBBBBBBBBBBBB......',
  '.BBBBBBBBBBBBBBBBBB.......',
  '.BBBWWWWWWWWWWBBBB........',
  '.BBB..........BBB.........',
  '.DB...........DB..........',
  '.DB...........DB..........',
  '.DB.D.........DB.D........',
  '.DB.D.........DB.D........',
  '.KK.K.........KK.K........',
]
const DEER_COLORS = { A: '#6b4426', B: '#96623a', D: '#6e4628', R: '#ff3b3b', W: '#f1e6d6', K: '#241a1a', G: '#ffd93b', r: '#d42f3a' }
const DEER_X = 78
const DEER_Y = 136
rect(DEER_X, DEER_Y + DEER.length, 20, 1, SNOW_SHADE)
DEER.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && rect(DEER_X + i, DEER_Y + j, 1, 1, DEER_COLORS[ch])))


return { grid, treeLights }
}

const night = draw(0)
const day = draw(1)
const treeLights = night.treeLights
const TREE_X = 226
const DEER_X = 78
const DEER_Y = 136

// Merge the pixels into as few rectangles as possible, one path for each pair
// of a night color and a day color.
const cell = (y, x) => hex(night.grid[y][x]) + hex(day.grid[y][x])
const done = Array.from({ length: H }, () => Array(W).fill(false))
const paths = new Map()
for (let y = 0; y < H; y++) {
  for (let x0 = 0; x0 < W; x0++) {
    if (done[y][x0]) continue
    const color = cell(y, x0)
    const same = (yy, xx) => !done[yy][xx] && cell(yy, xx) === color
    let w = 1
    while (x0 + w < W && same(y, x0 + w)) w++
    let h = 1
    while (y + h < H && Array.from({ length: w }, (_, k) => same(y + h, x0 + k)).every(Boolean)) h++
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) done[y + j][x0 + i] = true
    paths.set(color, (paths.get(color) ?? '') + `M${x0} ${y}h${w}v${h}h-${w}z`)
  }
}
let dayRules = `.p{fill:${PALETTE.base[1]}}`
const still = [...paths]
  .map(([pair, d], i) => {
    const [dark, light] = [pair.slice(0, 7), pair.slice(7)]
    if (dark === light) return `<path fill="${dark}" d="${d}"/>`
    dayRules += `.p${i}{fill:${light}}`
    return `<path class="p${i}" fill="${dark}" d="${d}"/>`
  })
  .join('')

// Snow, in three layers that each loop over one screen height.
function flakes(count, size) {
  let d = ''
  for (let i = 0; i < count; i++) {
    const fx = between(0, W - size)
    const fy = between(0, H - 1)
    d += `M${fx} ${fy}h${size}v${size}h-${size}zM${fx} ${fy - H}h${size}v${size}h-${size}z`
  }
  return d
}
const squares = (list, size) => list.map(([lx, ly]) => `M${lx} ${ly}h${size}v${size}h-${size}z`).join('')

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">` +
  '<style>' +
  '@keyframes fall{to{transform:translateY(180px)}}' +
  '@keyframes glow{from{opacity:1}to{opacity:.3}}' +
  '.a{animation:fall 46s linear infinite}.b{animation:fall 30s linear infinite}.c{animation:fall 19s linear infinite}' +
  '.t{animation:glow 4s ease-in-out infinite alternate}.u{animation:glow 4s ease-in-out -2s infinite alternate}' +
  '.n{animation:glow 5s ease-in-out infinite alternate}' +
  `@media (prefers-color-scheme:light){${dayRules}}` +
  '</style>' +
  `<rect class="p" width="${W}" height="${H}" fill="${PALETTE.base[0]}"/>` +
  still +
  `<path class="t" fill="#ffe07a" d="${squares(treeLights.filter((_, i) => i % 2 === 0), 2)}"/>` +
  `<path class="u" fill="#fff3b0" d="${squares(treeLights.filter((_, i) => i % 2 === 1), 2)}"/>` +
  `<rect class="n" x="${DEER_X + 23}" y="${DEER_Y + 7}" width="4" height="4" fill="#ff6a5a" opacity=".45"/>` +
  `<path class="a" fill="#ffffff" opacity=".55" d="${flakes(46, 1)}"/>` +
  `<path class="b" fill="#ffffff" opacity=".75" d="${flakes(30, 1)}"/>` +
  `<path class="c" fill="#ffffff" opacity=".9" d="${flakes(16, 2)}"/>` +
  '</svg>'

writeFileSync(join(out, 'scene.svg'), svg)
// Previews of each mode, whole and uncropped, for looking at outside the app.
const whole = svg.replace('xMidYMax slice', 'xMidYMid meet')
writeFileSync(join(out, 'preview-night.svg'), whole.replace(/@media \(prefers-color-scheme:light\)\{.*?\}\}/, ''))
writeFileSync(join(out, 'preview-day.svg'), whole.replace(/@media \(prefers-color-scheme:light\)\{(.*?\})\}/, '$1'))
writeFileSync(
  join(out, 'scene.js'),
  `// Generated by make-scene.mjs. Don't edit it.\nexport const SCENE = ${JSON.stringify(svg)}\n`,
)
writeFileSync(join(out, 'scene.d.ts'), 'export const SCENE: string\n')
console.log(`${svg.length} characters, ${paths.size} colors`)
