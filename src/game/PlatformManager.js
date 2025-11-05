import Platform from './Platform.js';

export default class PlatformManager {
    constructor(scene) {
        this.scene = scene;
        this.platforms = [];
        this.lastPlatformY = scene.cameras.main.height - 100;
        this.verticalGap = 80; // Platformlar arası dikey mesafe
        this.minHorizontalGap = 80; // Minimum yatay mesafe
        this.maxHorizontalGap = 200; // Maximum yatay mesafe

        this.generateInitialPlatforms();
    }

    generateInitialPlatforms() {
        const gameWidth = this.scene.cameras.main.width;
        const gameHeight = this.scene.cameras.main.height;

        // İlk zemin platformu (büyük)
        this.createPlatform(gameWidth / 2, gameHeight - 50, 300, 'normal');

        // Yukarı doğru 15-20 platform oluştur
        for (let i = 0; i < 20; i++) {
            this.generateNextPlatform();
        }
    }

    generateNextPlatform() {
        const gameWidth = this.scene.cameras.main.width;

        // Yeni platform Y pozisyonu
        this.lastPlatformY -= this.verticalGap;

        // Random X pozisyonu (ekran sınırları içinde)
        const platformWidth = Phaser.Math.Between(80, 150);
        const minX = platformWidth / 2 + 20;
        const maxX = gameWidth - platformWidth / 2 - 20;
        const x = Phaser.Math.Between(minX, maxX);

        // Platform türünü rastgele belirle (çoğunlukla normal)
        let type = 'normal';
        const rand = Math.random();

        if (rand < 0.05) {
            type = 'bouncy';
        } else if (rand < 0.10) {
            type = 'moving';
        } else if (rand < 0.13) {
            type = 'breaking';
        }

        this.createPlatform(x, this.lastPlatformY, platformWidth, type);
    }

    createPlatform(x, y, width, type) {
        const platform = new Platform(this.scene, x, y, width, type);
        this.platforms.push(platform);
        return platform;
    }

    update(cameraY) {
        // Platformları güncelle
        this.platforms.forEach(platform => {
            platform.update();
        });

        // Ekranın altında kalan platformları temizle
        this.platforms = this.platforms.filter(platform => {
            if (platform.y > cameraY + this.scene.cameras.main.height + 100) {
                platform.destroy();
                return false;
            }
            return true;
        });

        // Yeni platformlar üret (kameranın üstünde yeterli platform olmalı)
        while (this.lastPlatformY > cameraY - 500) {
            this.generateNextPlatform();
        }
    }

    getPlatforms() {
        return this.platforms;
    }

    getHighestPlatform() {
        if (this.platforms.length === 0) return null;
        return this.platforms.reduce((highest, platform) =>
            platform.y < highest.y ? platform : highest
        );
    }

    destroy() {
        this.platforms.forEach(platform => platform.destroy());
        this.platforms = [];
    }
}
