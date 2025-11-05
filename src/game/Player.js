export default class Player {
    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 40;

        // Hareket ve fizik
        this.velocityX = 0;
        this.velocityY = 0;
        this.gravity = 0.6;
        this.jumpPower = -12;
        this.moveSpeed = 5;
        this.maxHorizontalSpeed = 8;

        // Momentum sistemi
        this.momentum = 0;
        this.maxMomentum = 10;
        this.isOnGround = false;

        // Combo sistemi
        this.combo = 0;
        this.lastPlatformY = y;
        this.consecutiveJumps = 0;

        // Kontrol
        this.moveDirection = 0; // -1: sol, 0: duruyor, 1: sağ

        // Graphics
        this.graphics = scene.add.graphics();
        this.drawPlayer();

        // State
        this.isAlive = true;
    }

    drawPlayer() {
        this.graphics.clear();

        // Gövde (mavi)
        this.graphics.fillStyle(0x4169E1, 1);
        this.graphics.fillRect(
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height
        );

        // Göz beyazları
        this.graphics.fillStyle(0xFFFFFF, 1);
        this.graphics.fillCircle(this.x - 7, this.y - 10, 4);
        this.graphics.fillCircle(this.x + 7, this.y - 10, 4);

        // Göz bebekleri (bakış yönü)
        this.graphics.fillStyle(0x000000, 1);
        const eyeOffsetX = this.moveDirection * 2;
        this.graphics.fillCircle(this.x - 7 + eyeOffsetX, this.y - 10, 2);
        this.graphics.fillCircle(this.x + 7 + eyeOffsetX, this.y - 10, 2);

        // Gülümseme
        this.graphics.lineStyle(2, 0x000000, 1);
        this.graphics.beginPath();
        this.graphics.arc(this.x, this.y, 8, 0.2, Math.PI - 0.2, false);
        this.graphics.strokePath();
    }

    update(platforms) {
        if (!this.isAlive) return;

        // Yatay hareket
        this.velocityX = this.moveDirection * this.moveSpeed;

        // Momentum etkisi
        const momentumBonus = (this.momentum / this.maxMomentum) * 3;
        this.velocityX += this.moveDirection * momentumBonus;

        // Maksimum hız sınırı
        this.velocityX = Phaser.Math.Clamp(
            this.velocityX,
            -this.maxHorizontalSpeed,
            this.maxHorizontalSpeed
        );

        // Pozisyon güncelle
        this.x += this.velocityX;

        // Ekran sınırları (wrap around)
        const gameWidth = this.scene.cameras.main.width;
        if (this.x < -this.width / 2) {
            this.x = gameWidth + this.width / 2;
        } else if (this.x > gameWidth + this.width / 2) {
            this.x = -this.width / 2;
        }

        // Gravity
        this.velocityY += this.gravity;
        this.y += this.velocityY;

        // Collision detection
        this.isOnGround = false;
        this.checkPlatformCollisions(platforms);

        // Momentum azalması (havadayken)
        if (!this.isOnGround && this.momentum > 0) {
            this.momentum -= 0.1;
        }

        // Karakteri çiz
        this.drawPlayer();

        // Game over kontrolü
        const cameraY = this.scene.cameras.main.scrollY;
        if (this.y > cameraY + this.scene.cameras.main.height + 50) {
            this.die();
        }
    }

    checkPlatformCollisions(platforms) {
        platforms.forEach(platform => {
            // Sadece aşağı düşerken platform kontrolü
            if (this.velocityY > 0) {
                const playerBottom = this.y + this.height / 2;
                const playerTop = this.y - this.height / 2;
                const playerLeft = this.x - this.width / 2;
                const playerRight = this.x + this.width / 2;

                const platformTop = platform.bounds.top;
                const platformBottom = platform.bounds.bottom;
                const platformLeft = platform.bounds.left;
                const platformRight = platform.bounds.right;

                // AABB Collision
                const isAbovePlatform = playerBottom > platformTop && playerTop < platformBottom;
                const isHorizontallyAligned = playerRight > platformLeft && playerLeft < platformRight;

                // Önceki frame'de platformun üstündeydi mi?
                const wasAbovePlatform = (this.y - this.velocityY + this.height / 2) <= platformTop;

                if (isAbovePlatform && isHorizontallyAligned && wasAbovePlatform) {
                    // Platforma iniş yaptı
                    this.landOnPlatform(platform);
                }
            }
        });
    }

    landOnPlatform(platform) {
        // Pozisyonu ayarla
        this.y = platform.bounds.top - this.height / 2;
        this.velocityY = 0;
        this.isOnGround = true;

        // Platform callback
        platform.onPlayerLand();

        // Combo hesaplama
        const heightDiff = this.lastPlatformY - platform.y;
        if (heightDiff > 0) {
            // Yukarı çıktı
            this.consecutiveJumps++;

            if (this.consecutiveJumps >= 3) {
                this.combo = this.consecutiveJumps;
            }

            // Momentum artışı
            this.momentum = Math.min(this.maxMomentum, this.momentum + 1);
        } else {
            // Aşağı indi (combo bozuldu)
            this.resetCombo();
        }

        this.lastPlatformY = platform.y;

        // Auto-jump
        this.jump(platform.type);
    }

    jump(platformType = 'normal') {
        // Momentum bazlı zıplama gücü
        const momentumBonus = (this.momentum / this.maxMomentum) * 5;
        let jumpForce = this.jumpPower - momentumBonus;

        // Platform türüne göre özel zıplama
        if (platformType === 'bouncy') {
            jumpForce *= 1.5;
        }

        this.velocityY = jumpForce;
        this.isOnGround = false;
    }

    resetCombo() {
        this.combo = 0;
        this.consecutiveJumps = 0;
        this.momentum = Math.max(0, this.momentum - 2);
    }

    setMoveDirection(direction) {
        this.moveDirection = direction;
    }

    die() {
        this.isAlive = false;
        this.graphics.alpha = 0.5;
        this.scene.events.emit('playerDied');
    }

    getScore() {
        // Skor = Yükseklik bazlı
        const initialY = this.scene.cameras.main.height - 100;
        return Math.max(0, Math.floor((initialY - this.y) / 10));
    }

    getCombo() {
        return this.combo;
    }

    getMomentum() {
        return this.momentum;
    }

    destroy() {
        if (this.graphics) {
            this.graphics.destroy();
        }
    }
}
