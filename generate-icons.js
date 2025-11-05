const { Jimp } = require('jimp');

async function generateIcons() {
    try {
        console.log('Generating app icons...');

        // 192x192 icon - create a new image
        const icon192 = new Jimp({width: 192, height: 192, color: 0x87CEEBFF});

        // Karakter çiz (basit versiyon)
        // Gövde (mavi)
        for (let x = 60; x < 132; x++) {
            for (let y = 70; y < 150; y++) {
                icon192.setPixelColor(0x4169E1FF, x, y);
            }
        }

        // Göz beyazları
        drawCircle(icon192, 80, 95, 12, 0xFFFFFFFF);
        drawCircle(icon192, 112, 95, 12, 0xFFFFFFFF);

        // Göz bebekleri
        drawCircle(icon192, 80, 95, 6, 0x000000FF);
        drawCircle(icon192, 112, 95, 6, 0x000000FF);

        // Platform çiz
        for (let x = 30; x < 162; x++) {
            for (let y = 160; y < 175; y++) {
                icon192.setPixelColor(0x8B4513FF, x, y);
            }
        }

        await icon192.write('./icon-192.png');
        console.log('✓ icon-192.png created');

        // 512x512 icon (resize from 192)
        const icon512 = icon192.clone();
        await icon512.resize({w: 512, h: 512});
        await icon512.write('./icon-512.png');
        console.log('✓ icon-512.png created');

        console.log('Icons generated successfully!');
    } catch (error) {
        console.error('Error generating icons:', error);
    }
}

function drawCircle(image, cx, cy, radius, color) {
    for (let y = -radius; y <= radius; y++) {
        for (let x = -radius; x <= radius; x++) {
            if (x * x + y * y <= radius * radius) {
                image.setPixelColor(color, cx + x, cy + y);
            }
        }
    }
}

generateIcons();
