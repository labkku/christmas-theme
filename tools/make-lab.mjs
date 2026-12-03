// Draws the laboratory backdrop as pixel art, by day and by night, and writes it out as SVG.
// Usage: node make-lab.mjs <out-dir>
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const W = 480
const H = 270
// The room is drawn in its own coordinates, which start this far into the picture.
const OX = 80
const OY = 50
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
  base: ['#161b28', '#c9d2de'],
  ceiling: ['#10141e', '#9aa6b6'],
  ceilingLamp: ['#2c3446', '#fff8dc'],
  lampRim: ['#1b2130', '#7d8898'],
  wall: ['#1a2030', '#cdd6e1'],
  wallLine: ['#161b29', '#c0cad7'],
  wallShade: ['#141926', '#b4bfcd'],
  frame: ['#2c3548', '#8591a3'],
  sill: ['#35405a', '#a3aebd'],
  sky: [
    ['#0b1030', '#0f1638', '#141d44', '#1b2650', '#25305c'],
    ['#8cc4f2', '#a3d0f5', '#bbdcf8', '#d2e8fa', '#e9f2fb'],
  ],
  star: ['#dfe6ff', '#ffffff'],
  towerFar: ['#1a2244', '#b9cbe4'],
  towerNear: ['#131a36', '#9db3d2'],
  towerWin: ['#ffd76a', '#c8d8ec'],
  towerWinNear: ['#ffe9a0', '#b4c8e2'],
  shelfBack: ['#141a28', '#b9c4d1'],
  shelfBoard: ['#3a4459', '#8f9bab'],
  box: ['#262d3d', '#4a5566'],
  boxLabel: ['#5a667c', '#dfe5ec'],
  binders: [
    ['#27406a', '#5a2d3c', '#2d5a48', '#4a3d6a'],
    ['#3f6fb5', '#b5505f', '#4a9a78', '#7a63b5'],
  ],
  glass: ['#4a5a78', '#e6f0f8'],
  cap: ['#1f2533', '#39424f'],
  liquids: [
    ['#3be07a', '#34b8ff', '#ff8a3c', '#ff4d6a', '#f06ad8', '#ffd84a', '#7a6aff'],
    ['#3fc46a', '#2f9fe8', '#f0782c', '#e83c58', '#e055c4', '#f0c234', '#6a5ae0'],
  ],
  benchTop: ['#3d475c', '#eef1f5'],
  benchEdge: ['#262d3d', '#a9b3c0'],
  cabinet: ['#222838', '#bcc5d1'],
  drawer: ['#2a3144', '#cbd3dd'],
  drawerLine: ['#181d2a', '#9ba6b5'],
  handle: ['#56627a', '#7c8797'],
  knee: ['#0e121b', '#93a0b2'],
  toe: ['#0b0e15', '#6f7a8a'],
  floor: ['#1c2130', '#b9c2ce'],
  floorLine: ['#151a26', '#a8b2c0'],
  floorSun: ['#232a3d', '#dfe5ec'],
  chairBack: ['#2f3748', '#6b7686'],
  chairSeat: ['#3a4356', '#7c8797'],
  metal: ['#56627a', '#8f9bab'],
  scopeBody: ['#aab4c4', '#dfe4ea'],
  scopeShade: ['#7d889b', '#9ea9b8'],
  scopeDark: ['#10131b', '#2c323d'],
  scopeMetal: ['#56627a', '#6b7686'],
  pot: ['#7a4630', '#c8754e'],
  potRim: ['#8f563c', '#dc8c63'],
  leaf: ['#1f6a3c', '#3fa85a'],
  leafLight: ['#2c8a4e', '#62c878'],
  rack: ['#2a3144', '#56606e'],
  machine: ['#8f9aac', '#e9e6dc'],
  machineShade: ['#6f7a8d', '#c9c5b8'],
  machineDark: ['#161a24', '#3a424f'],
  screen: ['#1d6fd0', '#2c7fd8'],
  screenDark: ['#134f9c', '#1d62b0'],
  chart: ['#9ff0ff', '#d8f4ff'],
  lampShade: ['#c8ccd6', '#8f9bab'],
  lampLight: ['#ffe9a0', '#f4ecd2'],
  key: ['#3a4356', '#d5dbe3'],
  board: ['#232b3d', '#f7f9fb'],
  duct: ['#2a3144', '#aeb8c5'],
  hoodDark: ['#0e121b', '#8a96a8'],
}

function draw(mode) {
  seed = 20261203
  const P = Object.fromEntries(Object.entries(PALETTE).map(([name, pair]) => [name, pair[mode]]))
  const night = mode === 0
  const grid = Array.from({ length: H }, () => Array(W).fill(null))

  function rect(x, y, w, h, color, alpha = 1) {
    x += OX
    y += OY
    const c = rgb(color)
    for (let j = Math.max(0, Math.round(y)); j < Math.min(H, Math.round(y) + h); j++) {
      for (let i = Math.max(0, Math.round(x)); i < Math.min(W, Math.round(x) + w); i++) {
        const under = grid[j][i]
        grid[j][i] = alpha >= 1 || under === null ? c : c.map((v, k) => v * alpha + under[k] * (1 - alpha))
      }
    }
  }
  // A glow that only the night scene shows.
  const glow = (x, y, w, h, color, alpha) => rect(x, y, w, h, color, night ? alpha : 0)

  // Room: wall, ceiling with strip lamps, floor tiles.
  rect(-OX, -OY, W, H, P.wall)
  for (let x = -OX; x < W; x += 40) rect(x, -OY + 10, 1, OY + 96, P.wallLine)
  rect(-OX, -OY, W, 10, P.ceiling)
  for (const x of [-52, 68, 188, 308]) {
    rect(x - 1, -OY + 7, 72, 4, P.lampRim)
    rect(x, -OY + 8, 70, 2, P.ceilingLamp)
  }
  rect(-OX, 150, W, 70, P.floor)
  for (let y = 152; y < 220; y++) rect(Math.round(34 + (y - 152) * 1.4), y, 84, 1, P.floorSun)
  const rows = [150, 158, 168, 180, 194, 208, 220]
  rows.slice(1, -1).forEach(y => rect(-OX, y, W, 1, P.floorLine))
  rows.slice(0, -1).forEach((y, i) => {
    for (let x = -OX + ((i * 13) % 36); x < W; x += 36 + i * 4) rect(x, y, 1, rows[i + 1] - y, P.floorLine)
  })

  // A whiteboard and a clock on the wall.
  rect(130, 26, 60, 38, P.frame)
  rect(132, 28, 56, 34, P.board)
  ;[[136, 33, 22, 0], [136, 37, 30, 1], [136, 41, 16, 2], [160, 46, 22, 3], [136, 50, 26, 0], [140, 55, 12, 1]].forEach(
    ([x, y, w, c]) => rect(x, y, w, 1, P.binders[c]),
  )
  rect(166, 32, 16, 9, P.binders[2], 0.5)
  rect(140, 64, 30, 2, P.sill)
  rect(154, 2, 11, 11, P.frame)
  rect(155, 3, 9, 9, P.boxLabel)
  rect(159, 5, 1, 3, P.cap)
  rect(159, 7, 3, 1, P.cap)

  // Window with the city behind it.
  rect(14, 18, 108, 78, P.frame)
  const sky = [[21, 16], [37, 14], [51, 14], [65, 14], [79, 13]]
  sky.forEach(([y, h], i) => rect(17, y, 102, h, P.sky[i]))
  for (let i = 0; i < 22; i++) rect(between(18, 117), between(22, 60), 1, 1, P.star, night ? 0.9 : 0)
  for (const [body, win, lo, hi, odds] of [
    [P.towerFar, P.towerWin, 22, 50, 0.3],
    [P.towerNear, P.towerWinNear, 10, 34, 0.4],
  ]) {
    let x = 17
    while (x < 119) {
      const w = between(6, 12)
      const h = between(lo, hi)
      rect(x, 92 - h, Math.min(w, 119 - x), h, body)
      if (rand() < 0.4) rect(x + Math.floor(w / 2), 92 - h - 4, 1, 4, body)
      for (let wy = 92 - h + 2; wy < 91; wy += 3) {
        for (let wx = x + 1; wx < Math.min(x + w - 1, 118); wx += 2) {
          if (rand() < odds) rect(wx, wy, 1, 1, win)
        }
      }
      x += w + between(0, 2)
    }
  }
  rect(66, 18, 3, 78, P.frame)
  rect(14, 18, 108, 3, P.frame)
  rect(14, 18, 3, 78, P.frame)
  rect(119, 18, 3, 78, P.frame)
  rect(12, 92, 112, 4, P.sill)
  rect(12, 96, 112, 1, P.wallShade)

  // Shelves with boxes, binders and bottles.
  rect(194, 20, 116, 60, P.shelfBoard)
  rect(196, 22, 112, 56, P.shelfBack)
  for (const y of [40, 58, 76]) rect(194, y, 116, 2, P.shelfBoard)
  let sx = 199
  while (sx < 262) {
    rect(sx, 30, 12, 10, P.box)
    rect(sx + 3, 33, 6, 3, P.boxLabel)
    sx += 14
  }
  for (let x = 272; x < 304; x += 4) {
    const h = between(11, 14)
    rect(x, 40 - h, 3, h, pick(P.binders))
    rect(x, 40 - h + 2, 3, 2, P.boxLabel)
  }
  const bottleTops = []
  function bottle(x, base, color) {
    if (rand() < 0.35) {
      // A conical flask.
      for (let i = 0; i < 7; i++) {
        const half = Math.min(3, Math.floor(i / 2) + 1)
        rect(x + 3 - half, base - 7 + i, half * 2 + 1, 1, i > 2 ? color : P.glass)
      }
      rect(x + 2, base - 12, 3, 5, P.glass)
      rect(x + 2, base - 13, 3, 1, P.cap)
    } else {
      const h = between(7, 10)
      rect(x + 1, base - h, 5, h, P.glass)
      rect(x + 1, base - h + 3, 5, h - 3, color)
      rect(x + 2, base - h - 3, 3, 3, P.glass)
      rect(x + 2, base - h - 4, 3, 1, P.cap)
    }
    glow(x - 1, base - 9, 9, 10, color, 0.16)
    bottleTops.push([x + 3, base - 4])
  }
  for (const base of [58, 76]) {
    for (let x = 199; x < 302; x += between(8, 10)) bottle(x, base, pick(P.liquids))
  }

  // A tall glass-fronted cabinet at the left end.
  rect(-74, 20, 48, 130, P.frame)
  rect(-72, 22, 44, 78, P.shelfBack)
  for (const base of [46, 72, 98]) {
    rect(-72, base, 44, 2, P.shelfBoard)
    for (let x = -70; x < -36; x += between(8, 10)) bottle(x, base, pick(P.liquids))
  }
  rect(-51, 22, 2, 78, P.frame)
  rect(-72, 102, 21, 46, P.drawer)
  rect(-49, 102, 21, 46, P.drawer)
  rect(-55, 120, 2, 8, P.handle)
  rect(-47, 120, 2, 8, P.handle)
  rect(-74, 148, 48, 2, P.toe)

  // A fume hood at the right end, with its duct up to the ceiling.
  rect(346, -OY + 10, 10, 64, P.duct)
  rect(340, 20, 22, 14, P.machineShade)
  rect(326, 32, 70, 74, P.machine)
  rect(326, 32, 70, 2, P.machineShade)
  rect(330, 40, 62, 56, P.hoodDark)
  rect(330, 40, 62, 24, P.glass, 0.3)
  rect(330, 63, 62, 2, P.frame)
  rect(326, 98, 70, 8, P.machineShade)
  rect(352, 82, 3, 12, P.glass)
  ;[5, 7, 9, 9, 7].forEach((w, i) => rect(354 - Math.floor(w / 2), 91 + i, w, 1, i > 0 ? P.liquids[0] : P.glass))
  glow(344, 84, 20, 13, P.liquids[0], 0.22)
  rect(372, 84, 2, 12, P.metal)
  rect(366, 84, 14, 1, P.metal)
  rect(376, 86, 5, 7, P.glass)
  rect(376, 89, 5, 4, P.liquids[4])
  glow(373, 84, 11, 11, P.liquids[4], 0.2)

  // The bench: worktop, drawers, a kneehole with a chair.
  rect(-OX, 106, W, 4, P.benchTop)
  rect(-OX, 110, W, 1, P.benchEdge)
  rect(-OX, 111, W, 37, P.cabinet)
  rect(140, 111, 50, 39, P.knee)
  rect(-OX, 148, OX + 140, 2, P.toe)
  rect(190, 148, W, 2, P.toe)
  for (const [from, to] of [[-97, 138], [192, 400]]) {
    for (let x = from; x + 30 <= to + 2; x += 33) {
      for (const [y, h] of [[113, 9], [124, 10], [136, 11]]) {
        rect(x, y, 30, h, P.drawerLine)
        rect(x + 1, y + 1, 28, h - 2, P.drawer)
        rect(x + 11, y + 3, 8, 1, P.handle)
      }
    }
  }
  rect(156, 102, 18, 16, P.chairBack)
  rect(158, 104, 14, 12, P.chairSeat)
  rect(164, 118, 2, 10, P.metal)
  rect(152, 128, 26, 4, P.chairSeat)
  rect(152, 131, 26, 1, P.chairBack)
  rect(164, 132, 2, 12, P.metal)
  rect(154, 144, 22, 2, P.metal)
  for (const x of [154, 164, 174]) rect(x, 146, 2, 2, P.scopeDark)

  function plant(x, leaves) {
    for (let k = 0; k < leaves; k++) {
      const lean = -1 + (2 * k) / (leaves - 1)
      const length = between(14, 22)
      for (let s = 0; s < length; s++) {
        const lx = x + 4 + Math.round(lean * s * 0.6)
        const ly = 99 - s + Math.round(Math.abs(lean) * s * s * 0.012)
        rect(lx, ly, s > length - 4 ? 1 : 3, 1, (s + k) % 3 === 0 ? P.leafLight : P.leaf)
      }
    }
    rect(x, 99, 9, 7, P.pot)
    rect(x - 1, 98, 11, 2, P.potRim)
  }
  plant(22, 6)

  // A round flask of blue liquid.
  const flaskRows = [5, 7, 9, 11, 11, 11, 11, 9, 7]
  rect(50, 86, 3, 11, P.glass)
  rect(49, 86, 5, 1, P.glass)
  flaskRows.forEach((w, i) => rect(51 - Math.floor(w / 2), 97 + i, w, 1, i > 2 ? P.liquids[1] : P.glass))
  glow(43, 94, 17, 13, P.liquids[1], 0.2)

  // A rack of test tubes.
  const tubes = []
  rect(62, 96, 36, 1, P.rack)
  rect(62, 103, 36, 3, P.rack)
  rect(62, 96, 1, 10, P.rack)
  rect(97, 96, 1, 10, P.rack)
  ;[0, 1, 2, 3, 6].forEach((color, i) => {
    const x = 65 + i * 6
    const level = between(7, 11)
    rect(x, 84, 4, 20, P.glass)
    rect(x - 1, 84, 6, 1, P.glass)
    rect(x, 104 - level, 4, level, P.liquids[color])
    glow(x - 2, 104 - level - 2, 8, level + 3, P.liquids[color], 0.22)
    tubes.push([x + 1, 104 - level + 2])
  })
  rect(62, 103, 36, 3, P.rack)

  // The microscope, from a pixel map.
  const SCOPE = [
    '.....EEE........',
    '.....EEE........',
    '......EE........',
    '......EEE.......',
    '.......EEE......',
    '.......BBBB.....',
    '......BBBBBb....',
    '......BBB.BBb...',
    '......MM...Bb...',
    '......OO...Bb...',
    '......OO...Bb...',
    '.....OOO...Bb...',
    '...........Bb...',
    '...SSSSSSS.Bb...',
    '...SSSSSSS.Bb...',
    '..........BBb...',
    '.........BBBb...',
    '..BBBBBBBBBBBb..',
    '.BBBBBBBBBBBBBb.',
    '.bbbbbbbbbbbbbb.',
  ]
  const SCOPE_COLORS = { E: P.scopeDark, B: P.scopeBody, b: P.scopeShade, M: P.scopeMetal, O: P.scopeMetal, S: P.scopeDark }
  SCOPE.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && rect(106 + i * 2, 66 + j * 2, 2, 2, SCOPE_COLORS[ch])))

  // Desk lamp, monitor and keyboard.
  rect(192, 104, 8, 2, P.metal)
  for (let s = 0; s < 9; s++) rect(195 - Math.round(s * 0.3), 103 - s, 1, 1, P.metal)
  for (let s = 0; s < 6; s++) rect(193 + s, 94 - Math.round(s * 0.6), 1, 1, P.metal)
  rect(197, 88, 7, 3, P.lampShade)
  rect(198, 91, 5, 1, P.lampLight)
  glow(200, 80, 40, 28, P.screen, 0.12)
  rect(217, 102, 4, 3, P.metal)
  rect(212, 105, 14, 1, P.metal)
  rect(205, 83, 28, 19, P.machineDark)
  rect(207, 85, 24, 15, P.screen)
  rect(207, 95, 24, 5, P.screenDark)
  const chart = [97, 96, 96, 94, 95, 93, 91, 92, 90, 91, 89, 88, 90, 87, 88, 86]
  chart.forEach((y, i) => rect(209 + i + Math.floor(i / 3), y, 2, 1, P.chart))
  rect(204, 107, 20, 2, P.key)

  // The analyzer and a small centrifuge.
  rect(244, 84, 54, 22, P.machine)
  rect(244, 104, 54, 2, P.machineShade)
  rect(244, 84, 54, 1, P.machineShade)
  rect(264, 87, 18, 15, P.machineDark)
  for (let y = 89; y < 100; y += 2) rect(267, y, 12, 1, P.scopeMetal)
  rect(248, 88, 12, 7, P.screenDark)
  rect(249, 89, 10, 2, P.chart)
  for (let x = 248; x < 260; x += 4) rect(x, 98, 3, 2, P.machineShade)
  rect(286, 96, 8, 6, P.machineShade)
  rect(304, 96, 14, 10, P.machine)
  rect(304, 104, 14, 2, P.machineShade)
  rect(306, 92, 10, 4, P.glass)
  rect(307, 99, 8, 3, P.machineDark)

  // An island bench in the foreground, with glassware and a laptop on it.
  rect(36, 186, 228, 5, P.benchTop)
  rect(36, 191, 228, 1, P.benchEdge)
  rect(40, 192, 220, 28, P.cabinet)
  for (let x = 42; x < 258; x += 54) {
    rect(x, 195, 52, 25, P.drawerLine)
    rect(x + 1, 196, 50, 24, P.drawer)
    rect(x + 22, 199, 8, 1, P.handle)
  }
  const beakers = []
  ;[[52, 9, 12, 2], [66, 7, 9, 5], [78, 11, 15, 1], [214, 8, 10, 3], [228, 10, 13, 6]].forEach(([x, w, h, c]) => {
    const level = Math.round(h * 0.6)
    rect(x, 186 - h, w, h, P.glass)
    rect(x - 1, 186 - h, w + 2, 1, P.glass)
    rect(x, 186 - level, w, level, P.liquids[c])
    glow(x - 2, 186 - level - 3, w + 4, level + 4, P.liquids[c], 0.2)
    beakers.push([x + Math.floor(w / 2), 186 - level + 2])
  })
  rect(130, 170, 26, 15, P.machineDark)
  rect(132, 172, 22, 11, P.screen)
  ;[181, 180, 178, 179, 176, 177, 175, 174].forEach((y, i) => rect(134 + i * 2, y, 2, 1, P.chart))
  rect(126, 185, 34, 1, P.metal)
  glow(124, 166, 38, 22, P.screen, 0.12)
  ;[[172, 3, 0], [173, 3, 1], [171, 2, 3]].forEach(([x, h, c], i) => rect(x, 186 - 3 * (i + 1) + (3 - h), 20, h, P.binders[c]))
  rect(100, 184, 12, 2, P.glass)
  rect(114, 184, 12, 2, P.glass)

  // Daylight falls across the wall from the window; at night the room dims toward the edges.
  rect(124, 20, 30, 86, P.star, night ? 0 : 0.14)
  glow(-OX, -OY, W, 6, '#000000', 0.25)

  return { grid, tubes, bottleTops, beakers }
}

const night = draw(0)
const day = draw(1)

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

const squares = list => list.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')
const half = (list, odd) => list.filter((_, i) => i % 2 === odd)

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">` +
  '<style>' +
  '@keyframes rise{0%{transform:translateY(0);opacity:0}25%{opacity:.9}100%{transform:translateY(-7px);opacity:0}}' +
  '@keyframes glow{from{opacity:1}to{opacity:.25}}' +
  '.a{animation:rise 6s linear infinite}.b{animation:rise 6s linear -3s infinite}' +
  '.c{animation:rise 9s linear -2s infinite}.d{animation:rise 9s linear -6s infinite}' +
  '.t{animation:glow 4s ease-in-out infinite alternate}.u{animation:glow 4s ease-in-out -2s infinite alternate}' +
  `@media (prefers-color-scheme:light){${dayRules}}` +
  '</style>' +
  `<rect class="p" width="${W}" height="${H}" fill="${PALETTE.base[0]}"/>` +
  still +
  `<g transform="translate(${OX} ${OY})">` +
  `<path class="a" fill="#ffffff" opacity=".8" d="${squares(half(night.tubes, 0))}"/>` +
  `<path class="b" fill="#ffffff" opacity=".8" d="${squares(half(night.tubes, 1))}"/>` +
  `<path class="c" fill="#ffffff" opacity=".7" d="${squares(half(night.bottleTops, 0))}M51 104h1v1h-1z${squares(night.beakers)}"/>` +
  `<path class="d" fill="#ffffff" opacity=".7" d="${squares(half(night.bottleTops, 1))}M53 103h1v1h-1z"/>` +
  '<path class="t" fill="#4dff8a" d="M287 97h2v2h-2zM250 96h1v1h-1z"/>' +
  '<path class="u" fill="#ffb03c" d="M291 97h2v2h-2zM308 100h2v1h-2z"/>' +
  '</g>' +
  '</svg>'

writeFileSync(join(out, 'scene.svg'), svg)
// Previews of each mode, whole and uncropped, for looking at outside the app.
const whole = svg.replace('xMidYMax slice', 'xMidYMid meet')
writeFileSync(join(out, 'preview-night.svg'), whole.replace(/@media \(prefers-color-scheme:light\)\{.*?\}\}/, ''))
writeFileSync(join(out, 'preview-day.svg'), whole.replace(/@media \(prefers-color-scheme:light\)\{(.*?\})\}/, '$1'))
writeFileSync(
  join(out, 'scene.js'),
  `// Generated by make-lab.mjs. Don't edit it.\nexport const SCENE = ${JSON.stringify(svg)}\n`,
)
writeFileSync(join(out, 'scene.d.ts'), 'export const SCENE: string\n')
console.log(`${svg.length} characters, ${paths.size} colors`)
