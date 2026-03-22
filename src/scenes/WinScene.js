const MESSAGES = [
  'Bobík zachránil svět! ...nebo alespoň snídani.',
  'Gratulujeme! Godzilla ti bude psát vánoční přání.',
  'Tři levely, stovky mincí, jeden statečný pes. Legenda.',
  'Ninjas poraženi. Sumo ponížen. Sushi snědeno. Hrdina.',
  'Bobík for president! Ninjové jsou v šoku.',
  'Konec hry! Bobík si jde domů na zasloužený šlofíček.',
  'Vyhrál jsi! Godzilla pláče. Nebo jen prší. Těžko říct.',
  'Mise splněna! Bobík si objednává sushi k oslavě.',
  'Překonal jsi 3 levely! Teď si zasloužíš pauzu na párky.',
  'Bobík je nejlepší! I když většinu času jen padal do lávy.',
]

export class WinScene extends Phaser.Scene {
  constructor() {
    super({ key: 'WinScene' })
  }

  init(data) {
    this.finalScore = data.score || 0
  }

  create() {
    const cx = this.scale.width / 2
    const cy = this.scale.height / 2
    const msg = MESSAGES[Phaser.Math.Between(0, MESSAGES.length - 1)]

    // Pozadí — zlatý gradient přes obdélníky
    this.add.rectangle(cx, cy, this.scale.width, this.scale.height, 0x1A1A2E).setOrigin(0.5)
    this.add.rectangle(cx, cy - 80, this.scale.width, 160, 0xDAA520, 0.15).setOrigin(0.5)

    // Nadpis
    this.add.text(cx, cy - 170, '🎉 KONEC HRY 🎉', {
      fontSize: '52px', fill: '#FFD700', fontFamily: 'Georgia, serif', fontStyle: 'bold',
      stroke: '#1A1A1A', strokeThickness: 6
    }).setOrigin(0.5)

    // Skóre
    this.add.text(cx, cy - 90, `Celkové skóre: ${this.finalScore}`, {
      fontSize: '34px', fill: '#FFFFFF', fontFamily: 'Georgia, serif',
      stroke: '#1A1A1A', strokeThickness: 4
    }).setOrigin(0.5)

    // Hláška
    this.add.text(cx, cy - 20, `"${msg}"`, {
      fontSize: '18px', fill: '#FFD700', fontFamily: 'Georgia, serif', fontStyle: 'italic',
      stroke: '#1A1A1A', strokeThickness: 3,
      wordWrap: { width: 800 }, align: 'center'
    }).setOrigin(0.5)

    // Oddělovač
    this.add.rectangle(cx, cy + 60, 500, 2, 0xFFD700, 0.5).setOrigin(0.5)

    // Otázka
    this.add.text(cx, cy + 90, 'Chceš hrát znovu od začátku?', {
      fontSize: '22px', fill: '#FFFFFF', fontFamily: 'Georgia, serif',
      stroke: '#1A1A1A', strokeThickness: 3
    }).setOrigin(0.5)

    // Tlačítka ANO / NE
    const yesBtn = this.add.text(cx - 100, cy + 150, '[ ANO ]', {
      fontSize: '28px', fill: '#44FF88', fontFamily: 'Georgia, serif', fontStyle: 'bold',
      stroke: '#1A1A1A', strokeThickness: 4
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    const noBtn = this.add.text(cx + 100, cy + 150, '[ NE ]', {
      fontSize: '28px', fill: '#FF4444', fontFamily: 'Georgia, serif', fontStyle: 'bold',
      stroke: '#1A1A1A', strokeThickness: 4
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    // Hover efekty
    yesBtn.on('pointerover', () => yesBtn.setScale(1.15))
    yesBtn.on('pointerout',  () => yesBtn.setScale(1))
    noBtn.on('pointerover',  () => noBtn.setScale(1.15))
    noBtn.on('pointerout',   () => noBtn.setScale(1))

    // Klávesy — ENTER / Y = ANO, ESC / N = NE
    this.input.keyboard.once('keydown-ENTER', () => this.restart())
    this.input.keyboard.once('keydown-Y',     () => this.restart())
    this.input.keyboard.once('keydown-R',     () => this.restart())
    this.input.keyboard.once('keydown-ESC',   () => this.quit())
    this.input.keyboard.once('keydown-N',     () => this.quit())

    yesBtn.on('pointerup', () => this.restart())
    noBtn.on('pointerup',  () => this.quit())

    // Nápověda kláves
    const hint = this.add.text(cx, cy + 210, 'ENTER / Y = ano    ESC / N = ne', {
      fontSize: '14px', fill: '#888888', fontFamily: 'Georgia, serif'
    }).setOrigin(0.5)
    this.tweens.add({ targets: hint, alpha: 0.3, duration: 1200, yoyo: true, repeat: -1 })
  }

  restart() {
    this.cameras.main.fade(400, 0, 0, 0, false, (cam, progress) => {
      if (progress === 1) {
        this.registry.set('level', 1)
        this.registry.set('score', 0)
        this.registry.set('coins', 0)
        this.registry.set('lives', 3)
        this.scene.start('GameScene')
      }
    })
  }

  quit() {
    // Zůstat na obrazovce — jen poděkování
    this.children.removeAll()
    const cx = this.scale.width / 2
    const cy = this.scale.height / 2
    this.add.rectangle(cx, cy, this.scale.width, this.scale.height, 0x1A1A2E).setOrigin(0.5)
    this.add.text(cx, cy, 'Díky za hraní! 🐾', {
      fontSize: '42px', fill: '#FFD700', fontFamily: 'Georgia, serif', fontStyle: 'bold',
      stroke: '#1A1A1A', strokeThickness: 6
    }).setOrigin(0.5)
    this.add.text(cx, cy + 70, 'Bobík se těší příště!', {
      fontSize: '24px', fill: '#FFFFFF', fontFamily: 'Georgia, serif',
      stroke: '#1A1A1A', strokeThickness: 3
    }).setOrigin(0.5)

    // Po 4 vteřinách nabídnout restart
    this.time.delayedCall(4000, () => {
      this.input.keyboard.once('keydown-R', () => this.restart())
      this.add.text(cx, cy + 130, '(R = restart)', {
        fontSize: '16px', fill: '#888888', fontFamily: 'Georgia, serif'
      }).setOrigin(0.5)
    })
  }
}
