export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' })
  }

  init(data) {
    this.finalScore = data.score || 0
    this.level = data.level || 1
  }

  create() {
    const cx = this.scale.width / 2
    const cy = this.scale.height / 2

    // Tmavé pozadí
    this.add.rectangle(cx, cy, this.scale.width, this.scale.height, 0x1A1A2E, 1).setOrigin(0.5)

    // Nápis GAME OVER
    this.add.text(cx, cy - 100, 'GAME OVER', {
      fontSize: '64px', fill: '#FF4444', fontFamily: 'Georgia, serif', fontStyle: 'bold',
      stroke: '#1A1A1A', strokeThickness: 6
    }).setOrigin(0.5)

    // Skóre
    this.add.text(cx, cy - 10, `Skóre: ${this.finalScore}`, {
      fontSize: '32px', fill: '#FFD700', fontFamily: 'Georgia, serif',
      stroke: '#1A1A1A', strokeThickness: 4
    }).setOrigin(0.5)

    // Instrukce pro restart
    const restartText = this.add.text(cx, cy + 70, 'Stiskni ENTER nebo SPACE pro restart', {
      fontSize: '22px', fill: '#FFFFFF', fontFamily: 'Georgia, serif',
      stroke: '#1A1A1A', strokeThickness: 3
    }).setOrigin(0.5)

    // Blikání textu
    this.tweens.add({
      targets: restartText, alpha: 0.2, duration: 700, yoyo: true, repeat: -1
    })

    // Restart klávesy
    this.input.keyboard.once('keydown-ENTER', () => this.restartGame())
    this.input.keyboard.once('keydown-SPACE', () => this.restartGame())
    this.input.keyboard.once('keydown-R', () => this.restartGame())
  }

  restartGame() {
    this.cameras.main.fade(400, 0, 0, 0, false, (cam, progress) => {
      if (progress === 1) {
        this.registry.set('level', 1)
        this.scene.start('GameScene')
      }
    })
  }
}
