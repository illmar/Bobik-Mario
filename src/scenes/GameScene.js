import { Player } from '../entities/Player.js'
import { Enemy } from '../entities/Enemy.js'

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' })
  }

  create() {
    const W = this.scale.width
    const H = this.scale.height

    this.WORLD_WIDTH = 3200
    this.score = this.registry.get('score') || 0
    this.coins = this.registry.get('coins') || 0
    this.lives = this.registry.get('lives') ?? 3
    this.transitioning = false
    this.losingLife = false

    this.level = this.registry.get('level') || 1

    this.buildBackground()
    this.buildLevel()
    this.buildDoor()
    this.buildPlayer()
    this.buildEnemies()
    this.buildCollisions()
    this.buildCamera()

    // Spustit UI scénu přes tuto
    this.scene.launch('UIScene', { gameScene: this })

    // Zobrazit aktuální skóre hned po startu levelu
    this.time.delayedCall(50, () => {
      this.events.emit('scoreUpdate', { score: this.score, coins: this.coins })
      this.events.emit('livesUpdate', this.lives)
    })
  }

  get skin() {
    if (this.level === 2) return 'candy'
    if (this.level >= 3) return 'japan'
    return 'default'
  }

  buildBackground() {
    const bg0key = this.skin === 'candy' ? 'candy_bg0' : this.skin === 'japan' ? 'japan_bg0' : 'bg_layer0'
    const bg1key = this.skin === 'candy' ? 'candy_layer1' : this.skin === 'japan' ? 'japan_layer1' : 'bg_layer1'
    this.bg0 = this.add.tileSprite(0, 0, this.WORLD_WIDTH, this.scale.height, bg0key)
      .setOrigin(0, 0).setScrollFactor(0)

    if (this.skin === 'japan') {
      const H = this.scale.height
      // Fuji — fixní v pozadí, centrovaná na obrazovce
      this.add.image(480, H * 0.6, 'jp_fuji')
        .setDisplaySize(760, 322).setScrollFactor(0)
      // Godzilla — velká silueta v pozadí (x≈2200)
      this.add.image(2200, H - 64 - 115, 'jp_godzilla')
        .setDisplaySize(220, 226)
    }

    this.bg1 = this.add.tileSprite(0, 0, this.WORLD_WIDTH, this.scale.height, bg1key)
      .setOrigin(0, 0).setScrollFactor(0.2)
  }

  buildLevel() {
    const H = this.scale.height

    // Statické skupiny
    this.platforms = this.physics.add.staticGroup()
    this.groundTiles = this.physics.add.staticGroup()
    this.blocks = this.physics.add.staticGroup()
    this.coinGroup = this.physics.add.staticGroup()
    this.lavaGroup = this.physics.add.staticGroup()
    this.cheeseGroup = this.physics.add.group()

    // Podlaha — s propastmi po celé délce mapy
    const gaps = [
      [800, 960],   // sekce 1
      [2000, 2200], // sekce 1→2
      [3600, 3800], // sekce 2
      [5200, 5450], // sekce 2→3
      [6800, 7050], // sekce 3
      [8400, 8650], // sekce 3→cíl
    ]
    for (let x = 0; x < this.WORLD_WIDTH; x += 64) {
      const inGap = gaps.some(([a, b]) => x >= a && x <= b)
      const groundKey = this.skin === 'candy' ? 'candy_ground' : this.skin === 'japan' ? 'japan_ground' : 'ground'
      if (!inGap) {
        this.groundTiles.create(x + 32, H - 16, groundKey).refreshBody()
      } else {
        // Láva na dně propasti — dvě řady pro vizuální hloubku
        this.lavaGroup.create(x + 32, H - 8, 'lava').refreshBody()
        this.lavaGroup.create(x + 32, H + 40, 'lava').refreshBody()
      }
    }

    // Plovoucí platformy — 3 sekce
    const platformData = [
      // Sekce 1 (0–3200)
      { x: 300,  y: H - 140 }, { x: 500,  y: H - 200 },
      { x: 700,  y: H - 160 }, { x: 1050, y: H - 180 },
      { x: 1300, y: H - 240 }, { x: 1500, y: H - 180 },
      { x: 1700, y: H - 140 }, { x: 2100, y: H - 200 },
      { x: 2300, y: H - 160 }, { x: 2500, y: H - 220 },
      { x: 2800, y: H - 180 }, { x: 3000, y: H - 240 },
      { x: 3200, y: H - 160 },
      // Sekce 2 (3200–6400) — těsněji, vyšší platformy
      { x: 3500, y: H - 200 }, { x: 3700, y: H - 260 },
      { x: 3900, y: H - 200 }, { x: 4100, y: H - 300 },
      { x: 4300, y: H - 220 }, { x: 4600, y: H - 180 },
      { x: 4900, y: H - 260 }, { x: 5100, y: H - 200 },
      { x: 5300, y: H - 160 }, { x: 5500, y: H - 280 },
      { x: 5800, y: H - 200 }, { x: 6000, y: H - 240 },
      { x: 6200, y: H - 160 },
      // Sekce 3 (6400–9600) — náročnější skoky
      { x: 6500, y: H - 220 }, { x: 6700, y: H - 300 },
      { x: 6900, y: H - 240 }, { x: 7100, y: H - 200 },
      { x: 7300, y: H - 280 }, { x: 7500, y: H - 180 },
      { x: 7700, y: H - 260 }, { x: 7900, y: H - 200 },
      { x: 8100, y: H - 300 }, { x: 8300, y: H - 220 },
      { x: 8500, y: H - 160 }, { x: 8700, y: H - 240 },
      { x: 8900, y: H - 200 }, { x: 9100, y: H - 280 },
      { x: 9300, y: H - 160 },
    ]
    const platformKey = this.skin === 'candy' ? 'candy_platform' : this.skin === 'japan' ? 'japan_platform' : 'platform'
    platformData.forEach(({ x, y }) => {
      this.platforms.create(x, y, platformKey).refreshBody()
    })

    // Otazníkové bloky
    const blockData = [
      { x: 350,  y: H - 220 }, { x: 550,  y: H - 280 },
      { x: 1100, y: H - 260 }, { x: 2350, y: H - 280 },
      { x: 3700, y: H - 340 }, { x: 4100, y: H - 380 },
      { x: 5500, y: H - 360 }, { x: 6700, y: H - 380 },
      { x: 7300, y: H - 360 }, { x: 8100, y: H - 380 },
    ]
    const blockKey = this.skin === 'candy' ? 'candy_block' : this.skin === 'japan' ? 'japan_block' : 'block'
    blockData.forEach(({ x, y }) => {
      const b = this.blocks.create(x, y, blockKey).refreshBody()
      b.hit = false
    })

    // Coiny v řadě
    const coinRows = [
      { startX: 200,  y: H - 180, count: 5 },
      { startX: 650,  y: H - 260, count: 4 },
      { startX: 1200, y: H - 220, count: 6 },
      { startX: 2400, y: H - 240, count: 5 },
      { startX: 3600, y: H - 280, count: 5 },
      { startX: 4400, y: H - 260, count: 6 },
      { startX: 5600, y: H - 300, count: 4 },
      { startX: 6600, y: H - 260, count: 5 },
      { startX: 7600, y: H - 220, count: 6 },
      { startX: 8600, y: H - 280, count: 5 },
      { startX: 9200, y: H - 200, count: 4 },
    ]
    coinRows.forEach(({ startX, y, count }) => {
      for (let i = 0; i < count; i++) {
        this.coinGroup.create(startX + i * 40, y, 'coin').refreshBody()
      }
    })
  }

  buildDoor() {
    const H = this.scale.height
    // Dveře na konci mapy, na zemi
    const doorKey = this.level >= 3 ? 'door_japan' : 'door'
    this.door = this.physics.add.staticImage(this.WORLD_WIDTH - 120, H - 16 - 55, doorKey)
    this.door.setDepth(3)
    this.door.refreshBody()

    // Blikající šipka nad dveřmi
    this.doorArrow = this.add.text(this.WORLD_WIDTH - 120, H - 200, '▼', {
      fontSize: '28px', fill: '#FFD700', stroke: '#1A1A1A', strokeThickness: 3
    }).setOrigin(0.5).setDepth(4)

    this.tweens.add({
      targets: this.doorArrow,
      y: H - 185,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })

    // Nápis nad dveřmi — dynamicky podle aktuálního levelu
    const doorLabel = this.level >= 3 ? 'EXIT' : `LEVEL ${this.level + 1}`
    this.add.text(this.WORLD_WIDTH - 120, H - 240, doorLabel, {
      fontSize: '20px', fill: '#FFD700', fontFamily: 'Georgia, serif',
      stroke: '#1A1A1A', strokeThickness: 4, fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(4)
  }

  buildPlayer() {
    this.player = new Player(this, 80, this.scale.height - 120)
  }

  buildEnemies() {
    this.enemies = this.physics.add.group()

    const enemyPositions = [
      // Sekce 1
      { x: 450,  patrol: 100 },
      { x: 900,  patrol: 120 },
      { x: 1400, patrol: 80  },
      { x: 2600, patrol: 150 },
      { x: 3100, patrol: 100 },
      // Sekce 2
      { x: 3500, patrol: 120 },
      { x: 4200, patrol: 100 },
      { x: 4700, patrol: 130 },
      { x: 5300, patrol: 90  },
      { x: 5900, patrol: 150 },
      { x: 6300, patrol: 100 },
      // Sekce 3
      { x: 6600, patrol: 120 },
      { x: 7200, patrol: 100 },
      { x: 7800, patrol: 130 },
      { x: 8300, patrol: 90  },
      { x: 8900, patrol: 150 },
      { x: 9200, patrol: 100 },
    ]

    const enemyKey1 = this.skin === 'candy' ? 'candy_enemy1' : this.skin === 'japan' ? 'godzilla1' : 'enemy_walk1'
    const enemyKey2 = this.skin === 'candy' ? 'candy_enemy2' : this.skin === 'japan' ? 'godzilla2' : 'enemy_walk2'
    enemyPositions.forEach(({ x, patrol }) => {
      const e = new Enemy(this, x, this.scale.height - 96, patrol, enemyKey1, enemyKey2)
      this.enemies.add(e)
    })
  }

  buildCollisions() {
    const { player } = this

    // Hráč na platformách a zemi
    this.physics.add.collider(player, this.groundTiles)
    this.physics.add.collider(player, this.platforms)

    // Nepřátelé na zemi a platformách
    this.physics.add.collider(this.enemies, this.groundTiles)
    this.physics.add.collider(this.enemies, this.platforms)

    // Hráč sbírá coiny
    this.physics.add.overlap(player, this.coinGroup, this.collectCoin, null, this)

    // Hráč vs nepřítel
    this.physics.add.overlap(player, this.enemies, this.hitEnemy, null, this)

    // Hráč vs bloky — úder zdola
    this.physics.add.collider(player, this.blocks, this.hitBlock, null, this)

    // Hráč vstoupí do dveří
    this.physics.add.overlap(player, this.door, this.enterDoor, null, this)

    // Hráč spadne do lávy
    this.physics.add.overlap(player, this.lavaGroup, this.touchLava, null, this)

    // Hráč sbírá sýr
    this.physics.add.overlap(player, this.cheeseGroup, this.collectCheese, null, this)
  }

  buildCamera() {
    this.physics.world.setBounds(0, 0, this.WORLD_WIDTH, this.scale.height)
    this.cameras.main.setBounds(0, 0, this.WORLD_WIDTH, this.scale.height)
    this.cameras.main.startFollow(this.player, true, 0.1, 1)
  }

  collectCoin(player, coin) {
    coin.destroy()
    this.coins++
    this.score += 1
    this.events.emit('scoreUpdate', { score: this.score, coins: this.coins })

    // Animace vyskočení
    const text = this.add.text(coin.x, coin.y, '+1', {
      fontSize: '18px', fill: '#FFD700', fontStyle: 'bold',
      stroke: '#1A1A1A', strokeThickness: 3
    }).setDepth(10)
    this.tweens.add({
      targets: text, y: coin.y - 60, alpha: 0, duration: 800,
      onComplete: () => text.destroy()
    })
  }

  spawnSausage(x, y) {
    const key = this.skin === 'japan' ? 'nigiri_raw'
              : this.skin === 'candy' ? 'banana_raw'
              : 'hotdog'
    const sizes = { nigiri_raw: [48, 48], banana_raw: [48, 48], hotdog: [60, 27] }
    const [w, h] = sizes[key]
    const item = this.physics.add.image(x, y, key)
    item.setDisplaySize(w, h)
    item.body.setSize(w, h)
    item.setDepth(6)
    this.cheeseGroup.add(item)
    item.setVelocity(Phaser.Math.Between(-40, 40), -180)
    this.physics.add.collider(item, this.groundTiles)
    this.physics.add.collider(item, this.platforms)
  }

  collectCheese(player, cheese) {
    cheese.destroy()
    this.score += 2
    this.coins += 2
    this.events.emit('scoreUpdate', { score: this.score, coins: this.coins })

    const text = this.add.text(cheese.x, cheese.y, '+2', {
      fontSize: '20px', fill: '#FFD700', fontStyle: 'bold',
      stroke: '#1A1A1A', strokeThickness: 3
    }).setDepth(10)
    this.tweens.add({
      targets: text, y: cheese.y - 70, alpha: 0, duration: 900,
      onComplete: () => text.destroy()
    })
  }

  hitBlock(player, block) {
    // Úder zdola — hráč letí nahoru A jeho hlava naráží do spodku bloku
    if (!block.hit && player.prevVelocityY < -100 && player.body.touching.up) {
      block.hit = true
      // Animace skoku bloku
      this.tweens.add({
        targets: block, y: block.y - 12, duration: 80, yoyo: true,
        onComplete: () => {
          block.setTexture(this.skin === 'candy' ? 'candy_block' : this.skin === 'japan' ? 'japan_block' : 'block')
          block.setTint(0x888888)
          block.refreshBody()
        }
      })
      // Vystřelí sýr
      const cheese = this.physics.add.image(block.x, block.y - 48, 'cheese')
      cheese.setDepth(6)
      this.cheeseGroup.add(cheese)
      this.tweens.add({
        targets: cheese, y: cheese.y - 70, duration: 350, ease: 'Quad.easeOut',
        onComplete: () => {
          // Sýr přistane nad blokem a čeká na sebrání
          this.tweens.add({
            targets: cheese, y: block.y - 52, duration: 200, ease: 'Bounce.easeOut'
          })
        }
      })
    }
  }

  touchLava() {
    if (this.losingLife || this.transitioning) return
    this.losingLife = true
    this.playFireDeathAnimation(() => {
      this.losingLife = false
      this.loseLife('lava')
    })
  }

  playFireDeathAnimation(callback) {
    const player = this.player
    const cx = player.x
    const cy = player.y

    // Freeze player in place
    player.body.setVelocity(0, 0)
    player.body.setAllowGravity(false)

    // Camera shake
    this.cameras.main.shake(700, 0.018)

    // Orange screen flash — anchored to screen centre, not world coords
    const W = this.scale.width
    const H = this.scale.height
    const flash = this.add.rectangle(W / 2, H / 2, W, H, 0xFF3300, 0.32)
      .setScrollFactor(0).setDepth(20)
    this.tweens.add({
      targets: flash, alpha: 0, duration: 750, ease: 'Quad.easeOut',
      onComplete: () => flash.destroy()
    })

    // Expanding heat-halo behind player (world-space, camera is frozen on player)
    const glow = this.add.rectangle(cx, cy, 80, 80, 0xFF6600, 0.65).setDepth(4)
    this.tweens.add({
      targets: glow,
      alpha: 0, scaleX: 3.2, scaleY: 3.2,
      duration: 680, ease: 'Quad.easeOut',
      onComplete: () => glow.destroy()
    })

    // 12 fire sparks rising from lava up through the player
    const bottom = cy + 32
    for (let i = 0; i < 12; i++) {
      const ox = Phaser.Math.Between(-38, 38)
      const spark = this.add.image(cx + ox, bottom, 'fire_particle')
        .setDepth(8)
        .setScale(Phaser.Math.FloatBetween(0.45, 1.15))
        .setAlpha(Phaser.Math.FloatBetween(0.75, 1.0))
      this.tweens.add({
        targets: spark,
        y: cy + Phaser.Math.Between(-95, -15),
        x: cx + ox + Phaser.Math.Between(-20, 20),
        scale: 0,
        alpha: 0,
        duration: Phaser.Math.Between(360, 660),
        delay: i * 38,
        ease: 'Quad.easeOut',
        onComplete: () => spark.destroy()
      })
    }

    // Tint transition: neutral → fiery orange (255, 255, 255) → (255, 60, 0)
    this.tweens.addCounter({
      from: 0, to: 100, duration: 400, ease: 'Cubic.easeIn',
      onUpdate: tw => {
        const t = tw.getValue() / 100
        player.setTint(Phaser.Display.Color.GetColor(
          255,
          Math.round(255 * (1 - t * 0.76)),
          Math.round(255 * (1 - t))
        ))
      }
    })

    // Squish on contact — contrasting impact feel
    this.time.delayedCall(180, () => {
      this.tweens.add({
        targets: player,
        scaleX: 1.35, scaleY: 0.72,
        duration: 110, yoyo: true,
        ease: 'Quad.easeOut'
      })
    })

    // Cleanup → callback
    this.time.delayedCall(830, () => {
      player.clearTint()
      player.setScale(1)
      player.body.setAllowGravity(true)
      callback()
    })
  }

  loseLife(reason) {
    if (this.losingLife || this.transitioning) return
    this.losingLife = true

    this.lives--
    this.registry.set('lives', this.lives)
    this.events.emit('livesUpdate', this.lives)

    if (this.lives <= 0) {
      // Game Over
      this.cameras.main.fade(800, 0, 0, 0, false, (cam, progress) => {
        if (progress === 1) {
          this.scene.stop('UIScene')
          this.registry.set('lives', 3)
          this.registry.set('score', 0)
          this.registry.set('coins', 0)
          this.scene.start('GameOverScene', { score: this.score, level: this.level })
        }
      })
      return
    }

    // Ještě má životy — respawn po krátké pauze
    this.player.setActive(false).setVisible(false)
    this.player.body.setVelocity(0, 0)

    this.time.delayedCall(800, () => {
      this.player.setPosition(80, this.scale.height - 120)
      this.player.setActive(true).setVisible(true)
      this.player.invincible = true
      this.player.invincibleTimer = 120
      this.losingLife = false
    })
  }

  enterDoor(player, door) {
    if (this.transitioning) return
    this.transitioning = true

    // Hráč zmizí do dveří
    this.tweens.add({
      targets: player,
      x: door.x,
      scaleX: 0,
      duration: 400,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.cameras.main.fade(600, 0, 0, 0, false, (cam, progress) => {
          if (progress === 1) {
            this.scene.stop('UIScene')
            if (this.level >= 3) {
              // Konec hry — výherní obrazovka
              this.scene.start('WinScene', { score: this.score })
            } else {
              this.registry.set('level', this.level + 1)
              this.registry.set('score', this.score)
              this.registry.set('coins', this.coins)
              this.registry.set('lives', this.lives)
              this.scene.restart()
            }
          }
        })
      }
    })
  }

  hitEnemy(player, enemy) {
    // Sešlápnutí: Bobík padal dolů + nožičky jsou nad spodními 20 % ninji
    const wasFalling = player.prevVelocityY > 0
    const stompLine = enemy.body.bottom - enemy.body.height * 0.2
    const stomp = wasFalling && player.body.bottom < stompLine

    if (stomp && !enemy.dead) {
      const ex = enemy.x, ey = enemy.y
      enemy.die()
      player.bounceOffEnemy()
      this.spawnSausage(ex, ey)
      this.score += 300
      this.events.emit('scoreUpdate', { score: this.score, coins: this.coins })
    } else if (!player.invincible && !enemy.dead) {
      player.takeDamage(this)
    }
  }

  update() {
    this.player.update()
    this.enemies.children.entries.forEach(e => e.update())
    // Parallax scroll
    this.bg1.tilePositionX = this.cameras.main.scrollX * 0.2
    // Animace lávy — střídání textur
    this.lavaTimer = (this.lavaTimer || 0) + 1
    if (this.lavaTimer % 30 === 0) {
      const key = this.lavaTimer % 60 < 30 ? 'lava' : 'lava2'
      this.lavaGroup.children.entries.forEach(t => t.setTexture(key))
    }
  }
}
