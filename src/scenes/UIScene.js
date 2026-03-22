export class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' })
  }

  init(data) {
    this.gameScene = data.gameScene
  }

  create() {
    const pad = 16

    // Pozadí HUD
    this.add.rectangle(0, 0, this.scale.width, 50, 0x2D2D5E, 0.85).setOrigin(0, 0)

    // Score
    this.scoreText = this.add.text(pad, 14, 'SKÓRE: 0', {
      fontSize: '20px', fill: '#FFFFFF', fontFamily: 'Georgia, serif',
      stroke: '#1A1A1A', strokeThickness: 3
    })

    // Coiny
    this.add.image(260, 25, 'coin').setScale(0.8)
    this.coinText = this.add.text(278, 14, '× 0', {
      fontSize: '20px', fill: '#FFD700', fontFamily: 'Georgia, serif',
      stroke: '#1A1A1A', strokeThickness: 3
    })

    // Životy — 3 srdíčka
    this.hearts = []
    for (let i = 0; i < 3; i++) {
      const heart = this.add.text(430 + i * 36, 14, '❤', {
        fontSize: '24px', stroke: '#1A1A1A', strokeThickness: 3
      })
      this.hearts.push(heart)
    }

    // Level badge
    const level = this.gameScene?.level || 1
    this.add.rectangle(this.scale.width - 120, 25, 110, 28, 0x2D2D5E, 0.9).setOrigin(0.5)
    this.add.text(this.scale.width - 120, 25, `LEVEL ${level}`, {
      fontSize: '16px', fill: '#FFD700', fontFamily: 'Georgia, serif', fontStyle: 'bold',
      stroke: '#1A1A1A', strokeThickness: 3
    }).setOrigin(0.5)

    // Ovládání
    this.add.text(pad, this.scale.height - 30, '← → Pohyb   ↑ / SPACE Skok   R Restart', {
      fontSize: '13px', fill: '#FFFFFF', fontFamily: 'Georgia, serif',
      stroke: '#000000', strokeThickness: 2, alpha: 0.7
    })

    // Události z GameScene
    this.gameScene.events.on('scoreUpdate', ({ score, coins }) => {
      this.scoreText.setText(`SKÓRE: ${score}`)
      this.coinText.setText(`× ${coins}`)
    })

    this.gameScene.events.on('livesUpdate', (lives) => {
      this.hearts.forEach((heart, i) => {
        heart.setText(i < lives ? '❤' : '🖤')
        heart.setAlpha(i < lives ? 1 : 0.4)
      })
    })
  }
}
