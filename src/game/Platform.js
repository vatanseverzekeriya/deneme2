export default class Platform {
    constructor(scene, x, y, width, type = 'normal') {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = 15;
        this.type = type;
        this.velocity = 0;

        // Platform türüne göre renk
        const colors = {
            normal: 0x8B4513,
            bouncy: 0xFF6B6B,
            moving: 0x4ECDC4,
            breaking: 0xFFD93D
        };

        // Platform oluştur
        this.graphics = scene.add.graphics();
        this.updateGraphics();

        // Physics için rectangle bounds
        this.bounds = {
            left: this.x - this.width / 2,
            right: this.x + this.width / 2,
            top: this.y - this.height / 2,
            bottom: this.y + this.height / 2
        };

        // Hareketli platform için
        if (this.type === 'moving') {
            this.velocity = Phaser.Math.Between(1, 3) * (Math.random() > 0.5 ? 1 : -1);
            this.moveRange = 100;
            this.startX = x;
        }

        // Kırılan platform için
        if (this.type === 'breaking') {
            this.used = false;
        }
    }

    updateGraphics() {
        const colors = {
            normal: 0x8B4513,
            bouncy: 0xFF6B6B,
            moving: 0x4ECDC4,
            breaking: 0xFFD93D
        };

        this.graphics.clear();
        this.graphics.fillStyle(colors[this.type], 1);
        this.graphics.fillRect(
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height
        );

        // Bouncy platform için görsel efekt
        if (this.type === 'bouncy') {
            this.graphics.fillStyle(0xFFFFFF, 0.3);
            this.graphics.fillRect(
                this.x - this.width / 2 + 5,
                this.y - this.height / 2 + 2,
                this.width - 10,
                this.height / 2
            );
        }
    }

    update() {
        // Hareketli platform
        if (this.type === 'moving') {
            this.x += this.velocity;

            if (Math.abs(this.x - this.startX) > this.moveRange) {
                this.velocity *= -1;
            }

            this.updateBounds();
            this.updateGraphics();
        }

        // Kırılan platform efekti
        if (this.type === 'breaking' && this.used) {
            this.graphics.alpha -= 0.05;
            if (this.graphics.alpha <= 0) {
                this.destroy();
            }
        }
    }

    updateBounds() {
        this.bounds = {
            left: this.x - this.width / 2,
            right: this.x + this.width / 2,
            top: this.y - this.height / 2,
            bottom: this.y + this.height / 2
        };
    }

    onPlayerLand() {
        if (this.type === 'breaking' && !this.used) {
            this.used = true;
            this.scene.time.delayedCall(200, () => {
                this.graphics.alpha = 0.5;
            });
        }
    }

    isInBounds(playerX, playerY, playerWidth, playerHeight) {
        const playerLeft = playerX - playerWidth / 2;
        const playerRight = playerX + playerWidth / 2;
        const playerBottom = playerY + playerHeight / 2;
        const playerTop = playerY - playerHeight / 2;

        return (
            playerRight > this.bounds.left &&
            playerLeft < this.bounds.right &&
            playerBottom > this.bounds.top &&
            playerTop < this.bounds.bottom
        );
    }

    destroy() {
        if (this.graphics) {
            this.graphics.destroy();
        }
    }
}
