import GameScene from './game/GameScene.js';

// Ekran boyutlarını hesapla
const width = window.innerWidth;
const height = window.innerHeight;

// Phaser konfigürasyonu
const config = {
    type: Phaser.AUTO,
    width: width,
    height: height,
    parent: 'game-container',
    backgroundColor: '#87CEEB',
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [GameScene],
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 }, // Manuel gravity kullanacağız
            debug: false
        }
    }
};

// Oyunu başlat
const game = new Phaser.Game(config);

// Ekran boyutu değiştiğinde resize
window.addEventListener('resize', () => {
    game.scale.resize(window.innerWidth, window.innerHeight);
});

// Mobil cihazlarda orientation değişikliğinde
window.addEventListener('orientationchange', () => {
    setTimeout(() => {
        game.scale.resize(window.innerWidth, window.innerHeight);
    }, 100);
});

console.log('Icy Tower game started!');
console.log(`Game size: ${width}x${height}`);
