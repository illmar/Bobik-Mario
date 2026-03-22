export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, patrolRange = 100, key1 = 'enemy_walk1', key2 = 'enemy_walk2') {
    super(scene, x, y, key1)
    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setCollideWorldBounds(true)
    this.body.setSize(48, 50).setOffset(8, 8)
    this.setDepth(4)

    this.startX = x
    this.patrolRange = patrolRange
    this.speed = 80
    this.direction = 1
    this.dead = false
    this.frameTimer = 0
    this.currentFrame = 0
    this.key1 = key1
    this.key2 = key2
  }

  update() {
    if (this.dead) return

    const { body } = this
    body.setVelocityX(this.speed * this.direction)

    // Otočení na kraji patrolní zóny
    if (this.x > this.startX + this.patrolRange) {
      this.direction = -1
      this.setFlipX(true)
    } else if (this.x < this.startX - this.patrolRange) {
      this.direction = 1
      this.setFlipX(false)
    }

    // Animace
    this.frameTimer++
    if (this.frameTimer > 15) {
      this.frameTimer = 0
      this.currentFrame = this.currentFrame === 0 ? 1 : 0
      this.setTexture(this.currentFrame === 0 ? this.key1 : this.key2)
    }
  }

  die() {
    if (this.dead) return
    this.dead = true
    this.body.setVelocity(0, -200)
    this.setTint(0x888888)
    this.setFlipY(true)

    this.scene.tweens.add({
      targets: this,
      y: this.y + 100,
      alpha: 0,
      duration: 500,
      onComplete: () => this.destroy()
    })
  }
}
