export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player_idle')
    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setCollideWorldBounds(true)
    this.body.setSize(36, 56).setOffset(14, 6)
    this.setDepth(5)

    // Stav
    this.isGrounded = false
    this.canJump = true
    this.coyoteTime = 0
    this.jumpBuffer = 0
    this.invincible = false
    this.invincibleTimer = 0
    this.frameTimer = 0
    this.currentFrame = 0
    this.prevVelocityY = 0

    // Klávesy
    this.cursors = scene.input.keyboard.createCursorKeys()
    this.wasd = scene.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE
    })
    this.restartKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R)

    // Restart
    this.restartKey.on('down', () => {
      scene.registry.set('score', 0)
      scene.registry.set('coins', 0)
      scene.registry.set('lives', 3)
      scene.registry.set('level', 1)
      scene.scene.restart()
    })
  }

  update() {
    const { cursors, wasd, body } = this
    const onGround = body.blocked.down
    // Uložit rychlost před fyzikálním krokem
    this.prevVelocityY = body.velocity.y

    // Coyote time
    if (onGround) {
      this.coyoteTime = 10
      this.isGrounded = true
    } else {
      this.coyoteTime = Math.max(0, this.coyoteTime - 1)
      this.isGrounded = false
    }

    // Jump buffer
    const jumpPressed = Phaser.Input.Keyboard.JustDown(cursors.up)
      || Phaser.Input.Keyboard.JustDown(wasd.up)
      || Phaser.Input.Keyboard.JustDown(wasd.space)
      || Phaser.Input.Keyboard.JustDown(cursors.space)

    if (jumpPressed) this.jumpBuffer = 8
    else this.jumpBuffer = Math.max(0, this.jumpBuffer - 1)

    // Pohyb vlevo/vpravo
    const left = cursors.left.isDown || wasd.left.isDown
    const right = cursors.right.isDown || wasd.right.isDown
    const run = cursors.shift?.isDown
    const speed = run ? 240 : 180

    if (left) {
      body.setVelocityX(-speed)
      this.setFlipX(true)
    } else if (right) {
      body.setVelocityX(speed)
      this.setFlipX(false)
    } else {
      body.setVelocityX(body.velocity.x * 0.8)
    }

    // Skok
    if (this.jumpBuffer > 0 && this.coyoteTime > 0) {
      body.setVelocityY(-620)
      this.coyoteTime = 0
      this.jumpBuffer = 0
    }

    // Variabilní výška skoku — pustit dřív = nižší skok
    const jumpHeld = cursors.up.isDown || wasd.up.isDown || cursors.space?.isDown
    if (!jumpHeld && body.velocity.y < -200) {
      body.setVelocityY(body.velocity.y * 0.88)
    }

    // Animace
    this.updateAnimation(onGround, left || right)

    // Invincibility blink
    if (this.invincible) {
      this.invincibleTimer--
      this.setAlpha(this.invincibleTimer % 6 < 3 ? 0.4 : 1)
      if (this.invincibleTimer <= 0) {
        this.invincible = false
        this.setAlpha(1)
      }
    }

    // Záchranná síť — pokud by hráč propadl pod lávu
    if (this.y > this.scene.scale.height + 150) {
      this.scene.loseLife('pit')
    }
  }

  updateAnimation(onGround, moving) {
    this.frameTimer++
    if (!onGround) {
      this.setTexture('player_jump')
      return
    }
    if (moving) {
      if (this.frameTimer > 10) {
        this.frameTimer = 0
        this.currentFrame = (this.currentFrame + 1) % 2
      }
      this.setTexture(this.currentFrame === 0 ? 'player_idle' : 'player_walk')
    } else {
      this.setTexture('player_idle')
    }
  }

  bounceOffEnemy() {
    this.body.setVelocityY(-400)
  }

  takeDamage(scene) {
    if (this.invincible) return
    this.invincible = true
    this.invincibleTimer = 90

    // Odskočení od ninji
    const dir = this.body.velocity.x >= 0 ? -1 : 1
    this.body.setVelocity(dir * 200, -300)

    scene.cameras.main.shake(200, 0.01)
    scene.loseLife('ninja')
  }
}
