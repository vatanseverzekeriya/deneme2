import Player from './Player.js';
import PlatformManager from './PlatformManager.js';

export default class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        console.log('GameScene created!');

        // Oyun durumu
        this.isGameOver = false;
        this.score = 0;
        this.highScore = localStorage.getItem('icyTowerHighScore') || 0;

        // Platform Manager
        this.platformManager = new PlatformManager(this);

        // Player
        const startX = this.cameras.main.width / 2;
        const startY = this.cameras.main.height - 150;
        this.player = new Player(this, startX, startY);

        // Touch kontrol
        this.setupTouchControls();

        // Kamera ayarları
        this.cameras.main.setBounds(0, -10000, this.cameras.main.width, 20000);
        this.cameras.main.startFollow(this.player.graphics, false, 0, 0.1);

        // HUD (UI)
        this.setupHUD();

        // Event listeners
        this.events.on('playerDied', this.handleGameOver, this);
    }

    setupTouchControls() {
        // Touch/Mouse input
        this.input.on('pointerdown', this.handlePointerDown, this);
        this.input.on('pointerup', this.handlePointerUp, this);
        this.input.on('pointermove', this.handlePointerMove, this);

        // Klavye kontrol (desktop test için)
        this.cursors = this.input.keyboard.createCursorKeys();

        this.touchStartX = null;
        this.isPointerDown = false;
    }

    handlePointerDown(pointer) {
        this.touchStartX = pointer.x;
        this.isPointerDown = true;
        this.updatePlayerDirection(pointer.x);
    }

    handlePointerUp() {
        this.isPointerDown = false;
        this.player.setMoveDirection(0);
    }

    handlePointerMove(pointer) {
        if (this.isPointerDown) {
            this.updatePlayerDirection(pointer.x);
        }
    }

    updatePlayerDirection(pointerX) {
        const screenCenter = this.cameras.main.width / 2;

        if (pointerX < screenCenter - 30) {
            this.player.setMoveDirection(-1);
        } else if (pointerX > screenCenter + 30) {
            this.player.setMoveDirection(1);
        } else {
            this.player.setMoveDirection(0);
        }
    }

    setupHUD() {
        // HUD için container (kamera takip etmesin)
        this.scoreText = this.add.text(20, 20, 'Skor: 0', {
            fontSize: '24px',
            fill: '#fff',
            stroke: '#000',
            strokeThickness: 4,
            fontStyle: 'bold'
        }).setScrollFactor(0).setDepth(100);

        this.comboText = this.add.text(20, 50, '', {
            fontSize: '20px',
            fill: '#FFD700',
            stroke: '#000',
            strokeThickness: 3,
            fontStyle: 'bold'
        }).setScrollFactor(0).setDepth(100);

        this.momentumText = this.add.text(20, 75, '', {
            fontSize: '16px',
            fill: '#4ECDC4',
            stroke: '#000',
            strokeThickness: 2
        }).setScrollFactor(0).setDepth(100);

        this.highScoreText = this.add.text(
            this.cameras.main.width - 20,
            20,
            `En İyi: ${this.highScore}`,
            {
                fontSize: '18px',
                fill: '#FFD700',
                stroke: '#000',
                strokeThickness: 3
            }
        ).setScrollFactor(0).setDepth(100).setOrigin(1, 0);

        // Touch kontrol ipuçları
        this.controlHintLeft = this.add.graphics();
        this.controlHintLeft.fillStyle(0x4169E1, 0.2);
        this.controlHintLeft.fillRect(0, 0, this.cameras.main.width / 2, this.cameras.main.height);
        this.controlHintLeft.setScrollFactor(0).setDepth(0);

        this.controlHintRight = this.add.graphics();
        this.controlHintRight.fillStyle(0xFF6B6B, 0.2);
        this.controlHintRight.fillRect(
            this.cameras.main.width / 2,
            0,
            this.cameras.main.width / 2,
            this.cameras.main.height
        );
        this.controlHintRight.setScrollFactor(0).setDepth(0);

        // Kontrol ipuçları 3 saniye sonra kaybolsun
        this.time.delayedCall(3000, () => {
            this.tweens.add({
                targets: [this.controlHintLeft, this.controlHintRight],
                alpha: 0,
                duration: 1000,
                onComplete: () => {
                    this.controlHintLeft.destroy();
                    this.controlHintRight.destroy();
                }
            });
        });

        // Başlangıç talimatları
        this.instructionText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            'Sol/Sağ dokun = Hareket\n\nPlatformlara otomatik zıplar',
            {
                fontSize: '20px',
                fill: '#fff',
                stroke: '#000',
                strokeThickness: 4,
                align: 'center'
            }
        ).setScrollFactor(0).setDepth(100).setOrigin(0.5);

        this.time.delayedCall(4000, () => {
            this.tweens.add({
                targets: this.instructionText,
                alpha: 0,
                duration: 1000,
                onComplete: () => {
                    this.instructionText.destroy();
                }
            });
        });
    }

    update() {
        if (this.isGameOver) return;

        // Klavye kontrol (test için)
        if (this.cursors && !this.isPointerDown) {
            if (this.cursors.left.isDown) {
                this.player.setMoveDirection(-1);
            } else if (this.cursors.right.isDown) {
                this.player.setMoveDirection(1);
            } else {
                this.player.setMoveDirection(0);
            }
        }

        // Player güncelle
        this.player.update(this.platformManager.getPlatforms());

        // Platform manager güncelle
        this.platformManager.update(this.cameras.main.scrollY);

        // HUD güncelle
        this.updateHUD();
    }

    updateHUD() {
        // Skor
        this.score = this.player.getScore();
        this.scoreText.setText(`Skor: ${this.score}`);

        // Combo
        const combo = this.player.getCombo();
        if (combo > 0) {
            this.comboText.setText(`COMBO x${combo}!`);
            this.comboText.setScale(1 + Math.sin(this.time.now / 100) * 0.1);
        } else {
            this.comboText.setText('');
        }

        // Momentum göstergesi
        const momentum = this.player.getMomentum();
        if (momentum > 0) {
            const bars = '█'.repeat(Math.floor(momentum));
            this.momentumText.setText(`Momentum: ${bars}`);
        } else {
            this.momentumText.setText('');
        }

        // High score güncelle
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreText.setText(`En İyi: ${this.highScore}`);
        }
    }

    handleGameOver() {
        this.isGameOver = true;

        // High score kaydet
        if (this.score > localStorage.getItem('icyTowerHighScore')) {
            localStorage.setItem('icyTowerHighScore', this.score);
        }

        // Game Over UI
        const gameOverBg = this.add.graphics();
        gameOverBg.fillStyle(0x000000, 0.7);
        gameOverBg.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);
        gameOverBg.setScrollFactor(0).setDepth(200);

        const gameOverText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2 - 60,
            'GAME OVER',
            {
                fontSize: '48px',
                fill: '#FF6B6B',
                stroke: '#000',
                strokeThickness: 6,
                fontStyle: 'bold'
            }
        ).setOrigin(0.5).setScrollFactor(0).setDepth(201);

        const finalScoreText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            `Skor: ${this.score}`,
            {
                fontSize: '32px',
                fill: '#fff',
                stroke: '#000',
                strokeThickness: 4
            }
        ).setOrigin(0.5).setScrollFactor(0).setDepth(201);

        const highScoreText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2 + 40,
            `En İyi: ${this.highScore}`,
            {
                fontSize: '24px',
                fill: '#FFD700',
                stroke: '#000',
                strokeThickness: 3
            }
        ).setOrigin(0.5).setScrollFactor(0).setDepth(201);

        const restartText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2 + 100,
            'Tekrar Oyna',
            {
                fontSize: '28px',
                fill: '#4ECDC4',
                stroke: '#000',
                strokeThickness: 4,
                fontStyle: 'bold'
            }
        ).setOrigin(0.5).setScrollFactor(0).setDepth(201)
            .setInteractive({ useHandCursor: true });

        // Restart butonu animasyonu
        this.tweens.add({
            targets: restartText,
            scaleX: 1.1,
            scaleY: 1.1,
            yoyo: true,
            repeat: -1,
            duration: 500
        });

        // Restart click
        restartText.on('pointerdown', () => {
            this.scene.restart();
        });

        // Ekrana dokunarak da restart
        this.input.once('pointerdown', () => {
            this.time.delayedCall(100, () => {
                this.scene.restart();
            });
        });
    }

    shutdown() {
        // Cleanup
        this.events.off('playerDied');
        this.input.off('pointerdown');
        this.input.off('pointerup');
        this.input.off('pointermove');

        if (this.player) {
            this.player.destroy();
        }

        if (this.platformManager) {
            this.platformManager.destroy();
        }
    }
}
