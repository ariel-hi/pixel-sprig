// The coin you can’t click · Ariel from CopySprig · 0BSD
'use strict'
const byId = id => document.getElementById(id)
const board = byId('board')
const say = text => { byId('feedback').textContent = text }
const controls = ['box', 'alpha', 'reset', 'png', 'cat']
const side = 350, cell = side / 7
const center = n => n * cell + cell / 2
const original = [[3, 0], [1, 6], [5, 6]]

function preload() {
  this.load.image('heart', 'heart.png')
  this.load.on('loaderror', () => say('The stamp could not load. Try the local server instructions below.'))
}

function create() {
  if (!this.textures.exists('heart')) return
  const scene = this
  this.input.setTopOnly(true)
  const grid = this.add.graphics()
  grid.lineStyle(1, 0x473b68, 1)
  for (let n = 0; n <= side; n += cell) {
    grid.lineBetween(n, 0, n, side)
    grid.lineBetween(0, n, side, n)
  }
  // These zones live under the PNG. A coin fills one cell of the stamp.
  const coins = original.map(([x, y], i) => {
    const zone = this.add.zone(center(x), center(y), cell, cell).setInteractive()
    zone.on('pointerdown', () => collect(i))
    return { zone, art: this.add.graphics(), taken: false }
  })
  const stamp = () => this.add.image(0, 0, 'heart').setOrigin(0).setDisplaySize(side, side)
  const box = stamp().setInteractive()
  const alpha = stamp().setInteractive({ pixelPerfect: true, alphaTolerance: 1 })
  box.on('pointerdown', () => blocked(true))
  alpha.on('pointerdown', () => blocked(false))
  const cursor = this.add.graphics()
  let active, selected = 0, total = 0, key = 'heart'
  function paint() {
    cursor.clear()
    for (const [i, coin] of coins.entries()) {
      const g = coin.art
      g.clear()
      g.setPosition(coin.zone.x - 25, coin.zone.y - 25)
      if (coin.taken) {
        g.fillStyle(0xddff71).fillRect(12, 22, 6, 6).fillRect(18, 28, 6, 6)
        for (let n = 0; n < 3; n++) g.fillRect(24 + n * 5, 23 - n * 5, 6, 6)
      } else {
        g.fillStyle(0xf89033).fillRect(16, 7, 18, 36).fillRect(10, 13, 30, 24)
        g.fillStyle(0xffda42).fillRect(16, 7, 18, 30).fillRect(10, 13, 24, 18)
        g.fillStyle(0xfff6b0).fillRect(16, 7, 12, 6).fillRect(10, 13, 6, 12)
        g.fillStyle(0xc7682b).fillRect(22, 16, 6, 15)
      }
      if (i === selected && board.matches(':focus-visible')) {
        cursor.lineStyle(3, 0xffffff).strokeRect(coin.zone.x - 22, coin.zone.y - 22, 44, 44)
      }
    }
    byId('score').textContent = total + ' / 3 coins'
  }
  function blocked(rectangle) {
    say(rectangle ? 'The rectangle caught it. Try Visible pixels.' : 'That pixel is solid. Aim for gold.')
  }
  function collect(i) {
    const coin = coins[i]
    if (coin.taken) return say(total === 3 ? 'All three collected. Reset to play again.' : 'Got that one. Try another coin.')
    coin.taken = true
    total++
    say(total === 3 ? 'All three! Every click went through a gap.' : 'Through the gap! ' + (3 - total) + ' left.')
    paint()
  }
  function choose(pixel) {
    active = pixel ? alpha : box
    for (const layer of [box, alpha]) {
      layer.setVisible(layer === active)
      layer.input.enabled = layer === active
    }
    byId('box').setAttribute('aria-pressed', String(!pixel))
    byId('alpha').setAttribute('aria-pressed', String(pixel))
    byId('mode').textContent = pixel ? 'Visible pixels' : 'Rectangle'
    say(pixel ? 'Try a coin through the clear part of the PNG.' : 'Can you collect all three gold coins?')
    paint()
  }
  function reset() {
    total = selected = 0
    coins.forEach(coin => { coin.taken = false })
    choose(false)
  }
  byId('box').onclick = () => choose(false)
  byId('alpha').onclick = () => choose(true)
  byId('reset').onclick = reset
  board.addEventListener('focus', paint)
  board.addEventListener('blur', paint)
  board.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !['ArrowLeft', 'ArrowRight', ' ', 'Enter'].includes(e.key)) return
    e.preventDefault()
    if (e.key.startsWith('Arrow')) {
      selected = (selected + (e.key === 'ArrowRight' ? 1 : 2)) % 3
      say('Coin ' + (selected + 1) + (coins[selected].taken ? ', collected.' : ', press Space to try.'))
      return paint()
    }
    // The keyboard path runs Phaser’s own hit test at the center of the coin.
    const { x, y } = coins[selected].zone
    const input = active.input
    if (input.hitAreaCallback(input.hitArea, x / active.scaleX, y / active.scaleY, active)) blocked(active === box)
    else collect(selected)
  })

  function swap(next, positions) {
    for (const layer of [box, alpha]) {
      layer.setTexture(next).setDisplaySize(side, side)
    }
    // Only the rectangle has dimensions. The pixel test reads the new texture.
    box.input.hitArea.setSize(box.width, box.height)
    if (key !== 'heart') scene.textures.remove(key)
    key = next
    coins.forEach(({ zone }, i) => zone.setPosition(...positions[i].map(center)))
    byId('heart').disabled = key === 'heart'
    document.querySelector('.lead').textContent = key === 'heart' ? initialLead : 'Tap a gold coin. Switch to Visible pixels and try the same spot again.'
    reset()
    board.focus({ preventScroll: true })
    document.querySelector('.switch').scrollIntoView({ block: 'start' })
    scene.scale.updateBounds()
  }
  const initialLead = document.querySelector('.lead').textContent
  const file = byId('png')
  const hint = byId('hint')
  const initialHint = hint.textContent
  let generation = 0
  byId('heart').onclick = () => {
    generation++
    hint.textContent = initialHint
    swap('heart', original)
  }
  file.onchange = () => {
    const f = file.files[0]
    file.value = ''
    if (f) loadStamp(() => f)
  }
  byId('cat').onclick = () => loadStamp(async () => {
    const response = await fetch('cat.png')
    if (!response.ok) throw Error()
    return response.blob()
  })
  async function loadStamp(read) {
    const turn = ++generation
    let result
    try {
      result = await inspect(await read())
    } catch {
      if (turn === generation) hint.textContent = 'Choose a 7, 14, 28 or 56 px Pixel Sprig stamp PNG with at least one solid and three empty squares.'
      return
    }
    if (turn !== generation) return
    const next = 'stamp-' + turn
    if (!scene.textures.addImage(next, result.image)) {
      hint.textContent = 'The texture could not load. Try another stamp.'
      return
    }
    hint.textContent = 'Your stamp is on the board. The three coins sit behind empty squares.'
    swap(next, result.positions)
  }
  controls.forEach(id => { byId(id).disabled = false })
  reset()
}

async function inspect(file) {
  if (file.size > 100000) throw Error()
  const head = new DataView(await file.arrayBuffer())
  const size = head.getUint32(16)
  if (head.getUint32(0) !== 0x89504e47 || head.getUint32(4) !== 0x0d0a1a0a ||
      head.getUint32(12) !== 0x49484452 || ![7, 14, 28, 56].includes(size) || size !== head.getUint32(20)) throw Error()
  // An animated PNG could move a solid pixel over a previously clear target.
  for (let p = 8; p < head.byteLength; p += 12 + head.getUint32(p)) {
    if (head.getUint32(p + 4) === 0x6163544c) throw Error()
  }
  const image = new Image()
  const url = URL.createObjectURL(file)
  try {
    image.src = url
    await image.decode()
  } finally { URL.revokeObjectURL(url) }
  if (image.naturalWidth !== size || image.naturalHeight !== size) throw Error()
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const rgba = ctx.getImageData(0, 0, size, size).data
  const empty = [], step = size / 7
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
    const start = ((y * size + x) * step) * 4 + 3
    const a = rgba[start]
    if (a !== 0 && a !== 255) throw Error()
    for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) {
      if (rgba[start + (j * size + i) * 4] !== a) throw Error()
    }
    if (!a) empty.push([x, y])
  }
  if (empty.length < 3 || empty.length === 49) throw Error()
  return { image, positions: [empty[0], empty[Math.floor(empty.length / 2)], empty.at(-1)] }
}

if (typeof Phaser !== 'undefined') {
  new Phaser.Game({
    type: Phaser.CANVAS, width: side, height: side, parent: 'board',
    backgroundColor: '#18132f', pixelArt: true, banner: false, audio: { noAudio: true },
    scene: { preload, create }
  })
} else say('The engine did not load. The code below still works as a guide.')
