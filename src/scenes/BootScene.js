// AT paleta barev
export const AT = {
  sky1:       0x87CEEB,
  sky2:       0xFFD1DC,
  grass:      0x7BC67E,
  grassDark:  0x5A9E5A,
  ground:     0xC8A26B,
  outline:    0x1A1A1A,
  player:     0xFFD1A1,  // skin tón
  playerTop:  0xF5F5F5,  // bílá čepice/tělíčko
  enemy1:     0xFF6B6B,  // blob monster (červený)
  enemy2:     0xC8A2C8,  // candy creature (fialová)
  platform:   0x7BC67E,
  platformTop:0xA8E063,
  coin:       0xFFD700,
  coinShine:  0xFFF176,
  block:      0xFFB347,
  blockDark:  0xE8922A,
  uiBg:       0x2D2D5E,
  uiText:     0xFFFFFF,
  white:      0xFFFFFF,
  black:      0x1A1A1A,
}

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload() {
    this.load.image('bobik',      'assets/hlavni-postava/bobik.png')
    this.load.image('ninja',      'assets/zaporaci/ninja.png')
    this.load.image('nunja_raw',  'assets/zaporaci/nunja.png')
    this.load.image('sumo_raw',   'assets/zaporaci/sumo.png')
    this.load.image('hotdog_raw', 'assets/ostatni-graficke-prvky/hotdog.png')
    this.load.image('syr_raw',    'assets/ostatni-graficke-prvky/syr.png')
    this.load.image('pyscin_raw',  'assets/ostatni-graficke-prvky/pyscin.png')
    this.load.image('banana_raw',  'assets/ostatni-graficke-prvky/banana.png')
    this.load.image('nigiri_raw',  'assets/ostatni-graficke-prvky/nigiri.png')
    this.load.image('jp_fuji',    'assets/krajina/level-3/fuji.png')
    this.load.image('jp_cafe',    'assets/krajina/level-3/cafe.png')
    this.load.image('jp_godzilla','assets/krajina/level-3/godzilla.png')
  }

  create() {
    this.generateTextures()
    this.scene.start('GameScene')
  }

  processHotdog() {
    const src = this.textures.get('hotdog_raw').getSourceImage()
    const W = 80, H = 36
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')

    // Nakreslit otočený hotdog (na ležato)
    ctx.save()
    ctx.translate(W / 2, H / 2)
    ctx.rotate(Math.PI / 2 + Math.PI)
    ctx.drawImage(src, -H / 2, -W / 2, H, W)
    ctx.restore()

    // Odstranit bílé pozadí
    const imageData = ctx.getImageData(0, 0, W, H)
    const data = imageData.data
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i+1], b = data[i+2]
      if (r > 220 && g > 220 && b > 220) data[i+3] = 0
    }
    ctx.putImageData(imageData, 0, 0)

    this.textures.addCanvas('hotdog', canvas)
  }

  generateTextures() {
    this.processHotdog()
    this.makePlayer()
    this.makeEnemy()
    this.makePlatform()
    this.makeGround()
    this.makeCoin()
    this.makeBlock()
    this.makeDoor()
    this.makeDoorJapan()
    this.makeBackground()
    this.makeParallaxLayers()
    this.makeLava()
    this.makeFireParticle()
    this.makeCheese()
    this.makeSausage()
    // Candy Kingdom (level 2)
    this.makeCandyPlatform()
    this.makeCandyGround()
    this.makeCandyEnemy()
    this.makeCandyBackground()
    this.makeCandyParallax()
    this.makeCandyBlock()
    // Japan (level 3)
    this.makeJapanBackground()
    this.makeJapanParallax()
    this.makeJapanPlatform()
    this.makeJapanGround()
    this.makeJapanBlock()
    this.makeGodzilla()
  }

  // ── Pomocné metody ─────────────────────────────

  rect(gfx, color, x, y, w, h) {
    gfx.fillStyle(color, 1)
    gfx.fillRect(x, y, w, h)
  }

  outline(gfx, color, x, y, w, h, thick = 3) {
    gfx.lineStyle(thick, color, 1)
    gfx.strokeRect(x, y, w, h)
  }

  circle(gfx, color, x, y, r) {
    gfx.fillStyle(color, 1)
    gfx.fillCircle(x, y, r)
  }

  saveTexture(gfx, key, w, h) {
    gfx.generateTexture(key, w, h)
    gfx.destroy()
  }

  // ── Textury ────────────────────────────────────

  makePlayer() {
    // Použít nahraný obrázek bobika pro všechny stavy
    // Textury player_idle, player_walk, player_jump odkazují na 'bobik'
    this.textures.get('bobik').setFilter(Phaser.Textures.LINEAR)
    this.textures.addCanvas('player_idle', this.makeScaledCanvas('bobik', 64, 64))
    this.textures.addCanvas('player_walk', this.makeScaledCanvas('bobik', 64, 68))
    this.textures.addCanvas('player_jump', this.makeScaledCanvas('bobik', 60, 72))
  }

  makeScaledCanvas(key, w, h) {
    const src = this.textures.get(key).getSourceImage()
    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 72
    const ctx = canvas.getContext('2d')
    // Bobík zúžen o 10 %, výška snížena o 5 %
    const narrowW = key === 'bobik' ? Math.round(w * 0.9) : w
    const narrowH = key === 'bobik' ? Math.round(h * 0.95) : h
    const ox = (64 - narrowW) / 2
    const oy = (72 - narrowH) / 2
    ctx.drawImage(src, ox, oy, narrowW, narrowH)
    return canvas
  }

  drawPlayerBody(gfx, ox, bob) {
    this.rect(gfx, AT.playerTop, ox + 12, 16 + bob, 40, 30)
    this.circle(gfx, AT.player, ox + 32, 20 + bob, 16)
    this.rect(gfx, AT.white, ox + 14, 6 + bob, 36, 10)
    this.rect(gfx, AT.black, ox + 14, 13 + bob, 36, 3)
    this.circle(gfx, AT.black, ox + 24, 20 + bob, 5)
    this.circle(gfx, AT.black, ox + 40, 20 + bob, 5)
    this.circle(gfx, AT.white, ox + 25, 19 + bob, 2)
    this.circle(gfx, AT.white, ox + 41, 19 + bob, 2)
    gfx.lineStyle(2, AT.black, 1)
    gfx.beginPath()
    gfx.arc(ox + 32, 26 + bob, 6, 0, Math.PI, false)
    gfx.strokePath()
    this.rect(gfx, AT.playerTop, ox + 18, 44, 10, 14)
    this.rect(gfx, AT.playerTop, ox + 36, 44, 10, 14)
    this.rect(gfx, AT.outline, ox + 15, 54, 16, 8)
    this.rect(gfx, AT.outline, ox + 33, 54, 16, 8)
    this.outline(gfx, AT.outline, ox + 12, 16 + bob, 40, 30, 2)
  }

  makeEnemy() {
    // Použít nahraný obrázek ninji
    this.textures.addCanvas('enemy_walk1', this.makeScaledCanvas('ninja', 64, 64))
    this.textures.addCanvas('enemy_walk2', this.makeScaledCanvas('ninja', 62, 66))
  }

  drawEnemyBody(gfx, bob) {
    this.circle(gfx, AT.enemy1, 32, 34 + bob, 24)
    this.rect(gfx, AT.enemy1, 10, 30 + bob, 44, 24)
    this.rect(gfx, AT.white, 18, 44 + bob, 8, 6)
    this.rect(gfx, AT.white, 29, 44 + bob, 8, 6)
    this.rect(gfx, AT.white, 40, 44 + bob, 8, 6)
    this.circle(gfx, AT.black, 22, 28 + bob, 7)
    this.circle(gfx, AT.black, 42, 28 + bob, 7)
    this.circle(gfx, AT.white, 24, 26 + bob, 3)
    this.circle(gfx, AT.white, 44, 26 + bob, 3)
    this.circle(gfx, AT.enemy1, 10, 18 + bob, 8)
    this.circle(gfx, AT.enemy1, 54, 18 + bob, 8)
    gfx.lineStyle(3, AT.outline, 1)
    gfx.strokeCircle(32, 34 + bob, 24)
  }

  makePlatform() {
    // Platformy v AT stylu — zelené s tmavším okrajem nahoře
    const W = 96, H = 32
    const gfx = this.add.graphics()

    this.rect(gfx, AT.platform, 0, 0, W, H)
    this.rect(gfx, AT.platformTop, 0, 0, W, 8)
    this.rect(gfx, AT.grassDark, 0, H - 6, W, 6)
    // Dekorace — tráva nahoru
    for (let i = 0; i < 4; i++) {
      const x = 8 + i * 22
      this.rect(gfx, AT.platformTop, x, -4, 4, 8)
      this.rect(gfx, AT.platformTop, x + 8, -6, 4, 10)
    }
    this.outline(gfx, AT.outline, 0, 0, W, H, 3)

    this.saveTexture(gfx, 'platform', W, H)
  }

  makeGround() {
    // Opakující se dlaždice 64×64
    const gfx = this.add.graphics()
    this.rect(gfx, AT.grassDark, 0, 0, 64, 64)
    this.rect(gfx, AT.grass, 0, 0, 64, 16)
    this.rect(gfx, AT.platformTop, 0, 0, 64, 6)
    // Dekorace
    this.rect(gfx, AT.platformTop, 8, -4, 5, 8)
    this.rect(gfx, AT.platformTop, 20, -6, 5, 10)
    this.rect(gfx, AT.platformTop, 38, -3, 5, 7)
    this.rect(gfx, AT.platformTop, 52, -5, 5, 9)
    this.outline(gfx, AT.outline, 0, 0, 64, 64, 2)
    this.saveTexture(gfx, 'ground', 64, 64)
  }

  makeCoin() {
    const gfx = this.add.graphics()
    this.circle(gfx, AT.coin, 16, 16, 13)
    this.circle(gfx, AT.coinShine, 13, 12, 5)
    gfx.lineStyle(3, AT.outline, 1)
    gfx.strokeCircle(16, 16, 13)
    this.saveTexture(gfx, 'coin', 32, 32)
  }

  makeBlock() {
    // Otazníkový blok v AT stylu
    const gfx = this.add.graphics()
    this.rect(gfx, AT.block, 0, 0, 48, 48)
    this.rect(gfx, AT.blockDark, 0, 40, 48, 8)
    this.rect(gfx, AT.blockDark, 0, 0, 48, 4)
    // Otazník
    gfx.fillStyle(AT.white, 1)
    gfx.fillRect(18, 10, 12, 4)
    gfx.fillRect(26, 14, 6, 8)
    gfx.fillRect(18, 20, 10, 4)
    gfx.fillRect(21, 30, 6, 6)
    this.outline(gfx, AT.outline, 0, 0, 48, 48, 3)
    this.saveTexture(gfx, 'block', 48, 48)
  }

  makeDoor() {
    // Dveře v AT stylu — 80×110px, magický portál
    const W = 80, H = 110
    const gfx = this.add.graphics()

    // Rám dveří — tmavě modrý
    this.rect(gfx, 0x2D2D5E, 0, 0, W, H)
    // Vnitřek — svítící fialový portál
    this.rect(gfx, 0x7B2FBE, 6, 6, W - 12, H - 6)
    // Záře portálu — světlejší střed
    this.rect(gfx, 0xAB6FEE, 14, 14, W - 28, H - 24)
    // Hvězdičky uvnitř
    gfx.fillStyle(AT.white, 0.9)
    gfx.fillCircle(20, 30, 3)
    gfx.fillCircle(55, 50, 4)
    gfx.fillCircle(30, 70, 3)
    gfx.fillCircle(60, 25, 2)
    gfx.fillCircle(40, 55, 5)
    gfx.fillCircle(25, 90, 3)
    gfx.fillCircle(58, 85, 4)
    // Rám — tučný obrys AT styl
    gfx.lineStyle(5, AT.outline, 1)
    gfx.strokeRect(0, 0, W, H)
    // Zlatý lem
    gfx.lineStyle(3, AT.coin, 1)
    gfx.strokeRect(4, 4, W - 8, H - 4)
    // Nápis "NEXT" nahoře na rámu
    gfx.fillStyle(AT.coin, 1)
    gfx.fillRect(18, -14, 44, 18)
    gfx.lineStyle(2, AT.outline, 1)
    gfx.strokeRect(18, -14, 44, 18)

    this.saveTexture(gfx, 'door', W, H)
  }

  makeDoorJapan() {
    // Dveře pro level 3 — pyscin.png škálovaný na 80×83px (zachování poměru 327:340)
    const src = this.textures.get('pyscin_raw').getSourceImage()
    const canvas = document.createElement('canvas')
    canvas.width = 80
    canvas.height = 83
    const ctx = canvas.getContext('2d')
    ctx.drawImage(src, 0, 0, 80, 83)
    this.textures.addCanvas('door_japan', canvas)
  }

  makeBackground() {
    // Vzdálené kopce — AT styl (měkké blob tvary)
    const W = 960, H = 540
    const gfx = this.add.graphics()

    // Obloha — přechod
    this.rect(gfx, AT.sky1, 0, 0, W, H * 0.6)
    this.rect(gfx, AT.sky2, 0, H * 0.5, W, H * 0.5)

    // Vzdálené hory/kopce (blob tvar)
    gfx.fillStyle(0xA8D8A8, 1)
    for (let i = 0; i < 5; i++) {
      gfx.fillCircle(80 + i * 220, 340, 120)
    }

    // Mraky — blob obláčky
    gfx.fillStyle(AT.white, 0.9)
    this.drawCloud(gfx, 120, 80, 1.2)
    this.drawCloud(gfx, 380, 50, 0.9)
    this.drawCloud(gfx, 650, 90, 1.1)
    this.drawCloud(gfx, 850, 60, 0.8)

    this.saveTexture(gfx, 'bg_layer0', W, H)
  }

  makeParallaxLayers() {
    // Střední vrstva — stromy/houby AT styl
    const gfx = this.add.graphics()
    gfx.fillStyle(0x00000000, 0)
    gfx.fillRect(0, 0, 960, 540)

    // AT stromy — jednoduché blob tvary
    const treePositions = [60, 200, 400, 560, 720, 900]
    for (const x of treePositions) {
      // kmen
      gfx.fillStyle(0x8B6914, 1)
      gfx.fillRect(x - 6, 350, 12, 80)
      // koruna — blob
      gfx.fillStyle(0x5DBB63, 1)
      gfx.fillCircle(x, 320, 40)
      gfx.fillCircle(x - 25, 335, 28)
      gfx.fillCircle(x + 25, 335, 28)
      gfx.lineStyle(2, AT.outline, 0.5)
      gfx.strokeCircle(x, 320, 40)
    }

    this.saveTexture(gfx, 'bg_layer1', 960, 540)
  }

  drawCloud(gfx, x, y, scale) {
    const s = scale
    gfx.fillCircle(x, y, 28 * s)
    gfx.fillCircle(x + 30 * s, y + 5 * s, 22 * s)
    gfx.fillCircle(x - 25 * s, y + 8 * s, 18 * s)
    gfx.fillCircle(x + 10 * s, y - 12 * s, 20 * s)
  }

  makeCheese() {
    // Sýr z galerie — škálovaný na 40×40px
    const src = this.textures.get('syr_raw').getSourceImage()
    const canvas = document.createElement('canvas')
    canvas.width = 40
    canvas.height = 40
    const ctx = canvas.getContext('2d')
    ctx.drawImage(src, 0, 0, 40, 40)
    this.textures.addCanvas('cheese', canvas)
  }

  makeSausage() {
    // Párek — 52×26px, světle oranžovohnědý válec
    const W = 52, H = 26
    const gfx = this.add.graphics()

    // Zakulacené konce
    gfx.fillStyle(0xE8845A, 1)
    gfx.fillCircle(7, 13, 9)
    gfx.fillCircle(W - 7, 13, 9)
    // Tělo párku — světle oranžová
    gfx.fillStyle(0xF0A070, 1)
    gfx.fillRect(7, 4, W - 14, 18)
    // Světlejší pruh uprostřed — lesk
    gfx.fillStyle(0xFAC8A0, 1)
    gfx.fillRect(10, 7, W - 20, 7)
    // Lesk nahoře
    gfx.fillStyle(0xFFE0C8, 0.9)
    gfx.fillEllipse(W / 2, 8, 24, 5)
    // Tučný obrys
    gfx.lineStyle(3, AT.outline, 1)
    gfx.strokeCircle(7, 13, 9)
    gfx.strokeCircle(W - 7, 13, 9)
    gfx.strokeRect(7, 4, W - 14, 18)

    this.saveTexture(gfx, 'sausage', W, H)
  }

  makeLava() {
    // Dlaždice lávy 64×48
    const W = 64, H = 48
    const g0 = this.add.graphics()
    this.rect(g0, 0xFF4500, 0, 0, W, H)       // základ — oranžová
    this.rect(g0, 0xFF6A00, 0, 0, W, H * 0.5) // světlejší nahoře
    // Vlny na povrchu
    g0.fillStyle(0xFF8C00, 1)
    g0.fillCircle(10, 6, 8)
    g0.fillCircle(32, 4, 10)
    g0.fillCircle(54, 7, 7)
    // Svítící bubliny
    g0.fillStyle(0xFFD700, 0.8)
    g0.fillCircle(18, 14, 4)
    g0.fillCircle(45, 12, 5)
    g0.fillCircle(30, 20, 3)
    // Tmavší trhliny
    g0.fillStyle(0xCC2200, 1)
    g0.fillRect(5, 28, 3, 16)
    g0.fillRect(28, 32, 3, 12)
    g0.fillRect(52, 26, 3, 18)
    this.outline(g0, 0xCC2200, 0, 0, W, H, 2)
    this.saveTexture(g0, 'lava', W, H)

    // Animovaný snímek 2 — posunuté vlny
    const g1 = this.add.graphics()
    this.rect(g1, 0xFF4500, 0, 0, W, H)
    this.rect(g1, 0xFF6A00, 0, 0, W, H * 0.5)
    g1.fillStyle(0xFF8C00, 1)
    g1.fillCircle(6, 8, 7)
    g1.fillCircle(28, 3, 9)
    g1.fillCircle(50, 9, 8)
    g1.fillStyle(0xFFD700, 0.8)
    g1.fillCircle(22, 16, 5)
    g1.fillCircle(42, 10, 4)
    g1.fillCircle(14, 22, 3)
    g1.fillStyle(0xCC2200, 1)
    g1.fillRect(12, 30, 3, 14)
    g1.fillRect(36, 26, 3, 18)
    g1.fillRect(58, 32, 3, 12)
    this.saveTexture(g1, 'lava2', W, H)
  }

  makeFireParticle() {
    // Soft radial glow — yellow core → orange → red edge
    const S = 24
    const canvas = document.createElement('canvas')
    canvas.width = S
    canvas.height = S
    const ctx = canvas.getContext('2d')
    const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
    g.addColorStop(0,    'rgba(255,255,200,1)')
    g.addColorStop(0.35, 'rgba(255,160,20,0.95)')
    g.addColorStop(0.70, 'rgba(220,50,0,0.65)')
    g.addColorStop(1,    'rgba(160,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, S, S)
    this.textures.addCanvas('fire_particle', canvas)
  }

  // ══════════════════════════════════════════
  // CANDY KINGDOM — Level 2 textury
  // ══════════════════════════════════════════

  makeCandyPlatform() {
    // Platforma z cukroví — růžová s proužky
    const W = 96, H = 32
    const gfx = this.add.graphics()
    // Základ — světle růžová
    this.rect(gfx, 0xFFB7C5, 0, 0, W, H)
    // Candy proužky
    for (let i = 0; i < 5; i++) {
      this.rect(gfx, 0xFF6B9D, i * 20, 0, 10, H)
    }
    // Horní glazura — bílá
    this.rect(gfx, 0xFFFFFF, 0, 0, W, 8)
    // Kapky glazury
    for (let i = 0; i < 4; i++) {
      this.circle(gfx, 0xFFFFFF, 12 + i * 24, 10, 6)
    }
    // Spodek — tmavší růžová
    this.rect(gfx, 0xE8557A, 0, H - 5, W, 5)
    this.outline(gfx, AT.outline, 0, 0, W, H, 3)
    this.saveTexture(gfx, 'candy_platform', W, H)
  }

  makeCandyGround() {
    // Dlaždice — dortový podklad s polevou
    const gfx = this.add.graphics()
    // Základ — krémová
    this.rect(gfx, 0xFFC8DD, 0, 0, 64, 64)
    // Horní vrstva — bílá poleva
    this.rect(gfx, 0xFFFFFF, 0, 0, 64, 14)
    // Kapky polevy
    this.circle(gfx, 0xFFFFFF, 10, 18, 7)
    this.circle(gfx, 0xFFFFFF, 32, 20, 6)
    this.circle(gfx, 0xFFFFFF, 54, 17, 7)
    // Cukrové krystaly
    gfx.fillStyle(0xFF6B9D, 1)
    gfx.fillRect(5, 22, 6, 6)
    gfx.fillRect(28, 28, 6, 6)
    gfx.fillRect(50, 24, 6, 6)
    gfx.fillStyle(0xC8A2C8, 1)
    gfx.fillRect(18, 35, 5, 5)
    gfx.fillRect(42, 40, 5, 5)
    this.outline(gfx, AT.outline, 0, 0, 64, 64, 2)
    this.saveTexture(gfx, 'candy_ground', 64, 64)
  }

  makeCandyEnemy() {
    // Nunja — obrázek z galerie
    this.textures.addCanvas('candy_enemy1', this.makeScaledCanvas('nunja_raw', 64, 64))
    this.textures.addCanvas('candy_enemy2', this.makeScaledCanvas('nunja_raw', 62, 66))
  }

  drawCandyEnemy(gfx, bob) {
    // Tělo — fialový bonbón
    this.circle(gfx, 0xC8A2C8, 32, 30 + bob, 22)
    // Proužky na bonbónu
    gfx.lineStyle(4, 0x9B6BB5, 1)
    gfx.beginPath()
    gfx.arc(32, 30 + bob, 22, -0.5, 0.5)
    gfx.strokePath()
    gfx.beginPath()
    gfx.arc(32, 30 + bob, 22, Math.PI - 0.5, Math.PI + 0.5)
    gfx.strokePath()
    // Oči — velké kulaté
    this.circle(gfx, AT.black, 24, 26 + bob, 6)
    this.circle(gfx, AT.black, 40, 26 + bob, 6)
    this.circle(gfx, AT.white, 26, 24 + bob, 2)
    this.circle(gfx, AT.white, 42, 24 + bob, 2)
    // Úsměv / zamračení
    gfx.lineStyle(2, AT.black, 1)
    gfx.beginPath()
    gfx.arc(32, 34 + bob, 7, 0, Math.PI, false)
    gfx.strokePath()
    // Nožičky
    this.rect(gfx, 0xC8A2C8, 20, 50 + bob, 10, 12)
    this.rect(gfx, 0xC8A2C8, 34, 50 + bob, 10, 12)
    this.rect(gfx, AT.outline, 18, 58 + bob, 14, 6)
    this.rect(gfx, AT.outline, 32, 58 + bob, 14, 6)
    // Obrys
    gfx.lineStyle(3, AT.outline, 1)
    gfx.strokeCircle(32, 30 + bob, 22)
  }

  makeCandyBackground() {
    const W = 960, H = 540
    const gfx = this.add.graphics()
    // Obloha — světle růžová přecházející do fialové
    this.rect(gfx, 0xFFB7C5, 0, 0, W, H * 0.55)
    this.rect(gfx, 0xE8A0BF, 0, H * 0.4, W, H * 0.6)
    // Vzdálené kopce z cukroví
    gfx.fillStyle(0xFF9EB5, 1)
    gfx.fillCircle(100, 380, 140)
    gfx.fillCircle(340, 360, 160)
    gfx.fillCircle(580, 375, 130)
    gfx.fillCircle(800, 365, 150)
    gfx.fillStyle(0xFFD1DC, 1)
    gfx.fillCircle(220, 390, 100)
    gfx.fillCircle(470, 385, 110)
    gfx.fillCircle(700, 388, 105)
    // Oblaka — cukrová vata
    gfx.fillStyle(0xFFE4EF, 0.95)
    this.drawCloud(gfx, 100, 70, 1.3)
    this.drawCloud(gfx, 360, 45, 1.0)
    this.drawCloud(gfx, 620, 80, 1.2)
    this.drawCloud(gfx, 860, 55, 0.9)
    // Jemné tečky — cukrové krystaly v obloze
    gfx.fillStyle(0xFF6B9D, 0.4)
    for (let i = 0; i < 20; i++) {
      gfx.fillCircle(50 + i * 46, 150 + (i % 3) * 40, 4)
    }
    this.saveTexture(gfx, 'candy_bg0', W, H)
  }

  makeCandyParallax() {
    // Lízátka a dortové věže v pozadí
    const gfx = this.add.graphics()
    gfx.fillStyle(0x00000000, 0)
    gfx.fillRect(0, 0, 960, 540)

    const lollipopX = [50, 180, 350, 500, 670, 820, 940]
    lollipopX.forEach((x, i) => {
      const colors = [0xFF6B9D, 0xC8A2C8, 0xFFB347, 0x87CEEB]
      const col = colors[i % colors.length]
      // Tyčka lízátka
      gfx.fillStyle(0xFFFFFF, 1)
      gfx.fillRect(x - 3, 280, 6, 120)
      gfx.lineStyle(1, AT.outline, 0.5)
      gfx.strokeRect(x - 3, 280, 6, 120)
      // Kulatá část
      gfx.fillStyle(col, 1)
      gfx.fillCircle(x, 255, 28)
      // Proužek na lízátku
      gfx.lineStyle(5, 0xFFFFFF, 0.6)
      gfx.beginPath()
      gfx.arc(x, 255, 20, -0.8, 0.8)
      gfx.strokePath()
      // Obrys
      gfx.lineStyle(2, AT.outline, 0.6)
      gfx.strokeCircle(x, 255, 28)
    })

    this.saveTexture(gfx, 'candy_layer1', 960, 540)
  }

  makeCandyBlock() {
    // Otazníkový blok v candy stylu — z dortu
    const gfx = this.add.graphics()
    this.rect(gfx, 0xFF6B9D, 0, 0, 48, 48)
    this.rect(gfx, 0xE8557A, 0, 40, 48, 8)
    this.rect(gfx, 0xFFB7C5, 0, 0, 48, 4)
    // Proužky
    this.rect(gfx, 0xFFFFFF, 10, 0, 6, 48)
    this.rect(gfx, 0xFFFFFF, 32, 0, 6, 48)
    // Otazník
    gfx.fillStyle(AT.white, 1)
    gfx.fillRect(18, 10, 12, 4)
    gfx.fillRect(26, 14, 6, 8)
    gfx.fillRect(18, 20, 10, 4)
    gfx.fillRect(21, 30, 6, 6)
    this.outline(gfx, AT.outline, 0, 0, 48, 48, 3)
    this.saveTexture(gfx, 'candy_block', 48, 48)
  }


  // ══════════════════════════════════════════
  // JAPAN — Level 3 textury
  // ══════════════════════════════════════════

  makeJapanBackground() {
    const W = 960, H = 540
    const gfx = this.add.graphics()

    // Obloha — oranžovo-růžový západ slunce
    this.rect(gfx, 0xFF6B35, 0, 0, W, H * 0.35)
    this.rect(gfx, 0xFF9A5C, 0, H * 0.25, W, H * 0.25)
    this.rect(gfx, 0xFFCB8A, 0, H * 0.45, W, H * 0.25)
    this.rect(gfx, 0x2C3E6B, 0, H * 0.65, W, H * 0.35)

    // Mraky — jemně průhledné, teplé bílé pro západ slunce
    gfx.fillStyle(0xFFEEDD, 0.75)
    this.drawCloud(gfx, 100, 60, 0.9)
    this.drawCloud(gfx, 320, 40, 0.7)
    this.drawCloud(gfx, 600, 70, 1.0)
    this.drawCloud(gfx, 860, 45, 0.8)
    // Druhá řada — menší, vyšší
    gfx.fillStyle(0xFFDDCC, 0.5)
    this.drawCloud(gfx, 200, 25, 0.6)
    this.drawCloud(gfx, 500, 20, 0.5)
    this.drawCloud(gfx, 750, 30, 0.55)

    // Temná základna — země v popředí
    this.rect(gfx, 0x1A2332, 0, H * 0.78, W, H * 0.22)

    // Třešňové stromy — siluety
    gfx.fillStyle(0x1A2332, 1)
    const treePositions = [60, 160, 820, 900]
    treePositions.forEach(x => {
      gfx.fillRect(x - 4, 350, 8, 80)
      gfx.fillStyle(0x8B1A4A, 0.8)
      gfx.fillCircle(x, 320, 35)
      gfx.fillCircle(x - 20, 335, 22)
      gfx.fillCircle(x + 20, 335, 22)
      gfx.fillStyle(0x1A2332, 1)
    })

    this.saveTexture(gfx, 'japan_bg0', W, H)
  }

  makeJapanParallax() {
    const W = 960, H = 540
    const gfx = this.add.graphics()
    gfx.fillStyle(0x00000000, 0)
    gfx.fillRect(0, 0, W, H)

    // Pagoda — japonská věž v pozadí
    const px = 750, py = 280
    // Patra pagody
    const floors = [
      { y: py,      w: 40, h: 20 },
      { y: py + 22, w: 60, h: 20 },
      { y: py + 44, w: 80, h: 20 },
      { y: py + 66, w: 60, h: 40 },
    ]
    floors.forEach(f => {
      gfx.fillStyle(0x8B1A1A, 0.85)
      gfx.fillRect(px - f.w / 2, f.y, f.w, f.h)
      // Střecha
      gfx.fillStyle(0x5C1010, 0.85)
      gfx.fillTriangle(px - f.w / 2 - 8, f.y, px + f.w / 2 + 8, f.y, px, f.y - 12)
      gfx.lineStyle(1, AT.outline, 0.4)
      gfx.strokeRect(px - f.w / 2, f.y, f.w, f.h)
    })
    // Jehlice nahoře
    gfx.fillStyle(0x5C1010, 0.85)
    gfx.fillRect(px - 2, py - 20, 4, 20)

    // Třešňové květy (sakura) — rozptýlené
    const pinkShades = [0xFFB7C5, 0xFF91A4, 0xFFC8D5]
    for (let i = 0; i < 18; i++) {
      const x = 30 + i * 52
      const y = 200 + Math.sin(i * 1.3) * 60
      gfx.fillStyle(pinkShades[i % 3], 0.7)
      gfx.fillCircle(x, y, 5)
    }

    // Torii brána — červená japonská brána
    gfx.fillStyle(0xCC2200, 0.9)
    gfx.fillRect(110, 340, 8, 100)    // levý sloup
    gfx.fillRect(190, 340, 8, 100)    // pravý sloup
    gfx.fillRect(100, 340, 108, 10)   // horní trám
    gfx.fillRect(105, 355, 98, 8)     // druhý trám
    gfx.lineStyle(2, 0x8B1500, 0.8)
    gfx.strokeRect(100, 340, 108, 10)

    this.saveTexture(gfx, 'japan_layer1', W, H)
  }

  makeJapanPlatform() {
    // Dřevěná platforma — bambus/chrámové dřevo
    const W = 96, H = 32
    const gfx = this.add.graphics()

    // Základ — tmavě červenohnědé dřevo (lacquer)
    this.rect(gfx, 0x8B1A1A, 0, 0, W, H)
    // Světlejší horní plocha
    this.rect(gfx, 0xA52020, 0, 0, W, 10)
    // Dřevěné prkna — svislé linie
    gfx.lineStyle(1, 0x6B1010, 0.7)
    for (let i = 0; i < 6; i++) {
      gfx.beginPath()
      gfx.moveTo(16 * i, 0)
      gfx.lineTo(16 * i, H)
      gfx.strokePath()
    }
    // Zlatý lem nahoře
    this.rect(gfx, 0xDAA520, 0, 0, W, 3)
    this.rect(gfx, 0xDAA520, 0, H - 3, W, 3)
    this.outline(gfx, AT.outline, 0, 0, W, H, 3)
    this.saveTexture(gfx, 'japan_platform', W, H)
  }

  makeJapanGround() {
    // Tmavá kamenná dlažba
    const gfx = this.add.graphics()
    this.rect(gfx, 0x2C3E6B, 0, 0, 64, 64)
    this.rect(gfx, 0x374A7A, 0, 0, 64, 12)
    // Kamenné spáry
    gfx.lineStyle(1, 0x1A2850, 0.8)
    gfx.beginPath(); gfx.moveTo(32, 0); gfx.lineTo(32, 64); gfx.strokePath()
    gfx.beginPath(); gfx.moveTo(0, 32); gfx.lineTo(64, 32); gfx.strokePath()
    // Zlatý lesk
    gfx.fillStyle(0xDAA520, 0.15)
    gfx.fillRect(0, 0, 64, 12)
    this.outline(gfx, 0x1A2850, 0, 0, 64, 64, 2)
    this.saveTexture(gfx, 'japan_ground', 64, 64)
  }

  makeJapanBlock() {
    // Lampion — kulatý tvar pomocí canvas clippingu
    const W = 56, H = 56, cx = 28, cy = 30, r = 22
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')

    // Závěs nahoře (mimo clip)
    ctx.fillStyle = '#DAA520'
    ctx.beginPath()
    ctx.arc(cx, 5, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(cx - 3, 5, 6, cy - r - 3)

    // Závěs dole (mimo clip)
    ctx.fillRect(cx - 3, cy + r, 6, 7)

    // Clip do kruhu — vše uvnitř je přesně oříznuté
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.clip()

    // Hlavní červené tělo
    ctx.fillStyle = '#CC2200'
    ctx.fillRect(0, 0, W, H)

    // Světlejší střed
    ctx.fillStyle = '#FF3311'
    ctx.beginPath()
    ctx.arc(cx, cy, r - 6, 0, Math.PI * 2)
    ctx.fill()

    // Zlaté proužky (automaticky oříznuté kruhem)
    ctx.fillStyle = '#DAA520'
    ctx.fillRect(0, cy - 7, W, 4)
    ctx.fillRect(0, cy + 4, W, 4)

    // Lesk vlevo nahoře
    ctx.fillStyle = 'rgba(255,120,80,0.55)'
    ctx.beginPath()
    ctx.arc(cx - 8, cy - 8, 9, 0, Math.PI * 2)
    ctx.fill()

    // Otazník
    ctx.fillStyle = 'white'
    ctx.font = 'bold 20px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('?', cx, cy + 1)

    ctx.restore()

    // Obrys kruhu
    ctx.strokeStyle = '#222222'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()

    this.textures.addCanvas('japan_block', canvas)
  }

  makeGodzilla() {
    // Sumo — obrázek z galerie
    this.textures.addCanvas('godzilla1', this.makeScaledCanvas('sumo_raw', 64, 64))
    this.textures.addCanvas('godzilla2', this.makeScaledCanvas('sumo_raw', 62, 66))
  }

  drawGodzilla(gfx, bob) {
    const green = 0x2D6A2D
    const lightGreen = 0x3D8A3D
    const darkGreen = 0x1A4A1A

    // Tělo
    this.rect(gfx, green, 16, 20 + bob, 40, 40)
    // Hlava
    this.rect(gfx, green, 18, 6 + bob, 36, 22)
    // Tlama — vystouplá
    this.rect(gfx, lightGreen, 22, 14 + bob, 28, 12)
    // Zuby
    this.rect(gfx, 0xFFFFFF, 24, 22 + bob, 5, 5)
    this.rect(gfx, 0xFFFFFF, 32, 22 + bob, 5, 5)
    this.rect(gfx, 0xFFFFFF, 40, 22 + bob, 5, 5)
    // Oči — žluté s černým středem
    gfx.fillStyle(0xFFFF00, 1)
    gfx.fillCircle(26, 10 + bob, 5)
    gfx.fillCircle(46, 10 + bob, 5)
    gfx.fillStyle(AT.black, 1)
    gfx.fillCircle(27, 10 + bob, 2)
    gfx.fillCircle(47, 10 + bob, 2)
    // Hřbet — ostré výběžky
    gfx.fillStyle(darkGreen, 1)
    gfx.fillTriangle(58, 20 + bob, 65, 8 + bob, 70, 20 + bob)
    gfx.fillTriangle(58, 30 + bob, 68, 20 + bob, 72, 32 + bob)
    gfx.fillTriangle(58, 42 + bob, 66, 33 + bob, 72, 44 + bob)
    // Nohy
    this.rect(gfx, green, 18, 58, 14, 18)
    this.rect(gfx, green, 40, 58, 14, 18)
    // Tlapy
    this.rect(gfx, darkGreen, 14, 72, 20, 8)
    this.rect(gfx, darkGreen, 38, 72, 20, 8)
    // Ocas
    gfx.fillStyle(green, 1)
    gfx.fillTriangle(16, 50, 0, 65, 16, 65)
    // Obrysy
    gfx.lineStyle(3, AT.outline, 1)
    gfx.strokeRect(16, 20 + bob, 40, 40)
    gfx.strokeRect(18, 6 + bob, 36, 22)
  }
}
