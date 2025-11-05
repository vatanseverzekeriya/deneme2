# 🎮 Icy Tower Mobile - Android APK Build Guide

Mobil uyumlu Icy Tower klonu oyunu. Bu rehber oyunu Android APK olarak nasıl build edeceğinizi gösterir.

## 🎯 Oyun Hakkında

**Icy Tower** tarzı dikey platform oyunu:
- 🎮 Touch/Swipe kontrol (mobil optimize)
- 🚀 Momentum sistemi (hız = daha yüksek zıplama)
- 🔥 Combo sistemi (arka arkaya platformlar = bonus)
- 🎨 4 farklı platform tipi
- 📊 Skor takibi ve high score

## 📦 Gereksinimler

APK build etmek için aşağıdakilere ihtiyacınız var:

### 1. Node.js ve npm
```bash
node --version  # v18+ önerilir
npm --version
```

### 2. Java JDK (11 veya 17)
```bash
java --version
```

**Windows için:** [Oracle JDK](https://www.oracle.com/java/technologies/downloads/) veya [OpenJDK](https://adoptium.net/)

### 3. Android Studio
- [Android Studio'yu indir](https://developer.android.com/studio)
- Android SDK kurulumu yap
- Android SDK Tools yükle

### 4. Gradle
Android Studio ile birlikte gelir, ayrıca kurulum gerekmez.

## 🚀 Kurulum

### 1. Projeyi Klonla ve Dependencies Kur
```bash
git clone <repo-url>
cd deneme2
npm install
```

### 2. Icon'ları Oluştur (Zaten oluşturuldu ama tekrar için)
```bash
node generate-icons.js
```

### 3. Web Dosyalarını www Klasörüne Kopyala
```bash
# www klasörüne dosyaları kopyala (zaten yapıldı)
cp index.html style.css manifest.json icon-*.png www/
cp -r src www/
```

### 4. Capacitor Sync
```bash
npx cap sync android
```

## 📱 APK Build Etme

### Yöntem 1: Android Studio ile (Önerilen - Kolay)

1. **Android Studio'da Aç:**
```bash
npx cap open android
```

2. **Projeyi Build Et:**
   - Android Studio'da üst menüden: `Build > Build Bundle(s) / APK(s) > Build APK(s)`
   - Build tamamlandığında sağ altta bildirim çıkacak
   - `locate` butonuna tıkla

3. **APK Konumu:**
```
android/app/build/outputs/apk/debug/app-debug.apk
```

### Yöntem 2: Komut Satırı ile (Gelişmiş)

1. **Debug APK Build:**
```bash
cd android
./gradlew assembleDebug
```

APK konumu: `android/app/build/outputs/apk/debug/app-debug.apk`

2. **Release APK Build (İmzalı):**

Önce keystore oluştur:
```bash
keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

Sonra build et:
```bash
./gradlew assembleRelease
```

## 📲 Telefonuna Yükleme

### USB ile Yükleme

1. **USB Debugging Aç:**
   - Telefonda: Ayarlar > Geliştirici Seçenekleri > USB Debugging
   - (Geliştirici seçenekleri gizliyse: Ayarlar > Hakkında > Yapı Numarası'na 7 kez tıkla)

2. **Telefonu Bilgisayara Bağla:**
```bash
# Telefon bağlı mı kontrol et
adb devices
```

3. **APK'yı Yükle:**
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

### Doğrudan Telefondan Yükleme

1. APK dosyasını telefona kopyala (USB, e-posta, Drive, vb.)
2. Telefonda dosya yöneticisini aç
3. APK'ya dokun ve yükle
4. "Bilinmeyen kaynaklardan yükleme" iznini ver (gerekirse)

## 🎮 Oyunu Test Etme

### Tarayıcıda Test (Hızlı)

```bash
# Kök dizinde
python3 -m http.server 8000
```

Tarayıcıda aç: `http://localhost:8000`

### Android Emülatörde Test

```bash
npx cap run android
```

## 🔧 Sorun Giderme

### "Gradle sync failed"
```bash
cd android
./gradlew clean
./gradlew assembleDebug
```

### "SDK location not found"
`local.properties` dosyası oluştur:
```
sdk.dir=/path/to/Android/Sdk
```

Windows örneği:
```
sdk.dir=C:\\Users\\YourName\\AppData\\Local\\Android\\Sdk
```

### "Java version mismatch"
Java 11 veya 17 kullanın:
```bash
# Java versiyonunu kontrol et
java --version

# JAVA_HOME ayarla (Linux/Mac)
export JAVA_HOME=/path/to/jdk-17

# Windows
set JAVA_HOME=C:\Program Files\Java\jdk-17
```

### Build çok yavaş
Gradle daemon kullan:
```bash
# gradle.properties dosyasına ekle
org.gradle.daemon=true
org.gradle.parallel=true
org.gradle.configureondemand=true
```

## 📂 Proje Yapısı

```
deneme2/
├── www/                    # Web build klasörü
│   ├── index.html         # Ana HTML
│   ├── style.css          # Stiller
│   ├── manifest.json      # PWA manifest
│   ├── icon-*.png         # App icons
│   └── src/               # JavaScript kaynak kodları
│       ├── main.js        # Entry point
│       └── game/          # Oyun mantığı
├── android/               # Android native proje
│   └── app/
│       └── build/
│           └── outputs/
│               └── apk/   # APK çıktı klasörü
├── package.json           # Node dependencies
├── capacitor.config.json  # Capacitor config
└── generate-icons.js      # Icon generator

```

## 🎯 Komut Referansı

```bash
# Dependencies kur
npm install

# Icon oluştur
node generate-icons.js

# Android platform ekle (ilk sefer)
npx cap add android

# Sync (kod değişikliklerinden sonra)
npx cap sync android

# Android Studio'da aç
npx cap open android

# Debug APK build (komut satırı)
cd android && ./gradlew assembleDebug

# Release APK build
cd android && ./gradlew assembleRelease

# Telefonuna yükle
adb install android/app/build/outputs/apk/debug/app-debug.apk

# Tarayıcıda test
python3 -m http.server 8000
```

## 🎮 Oyun Kontrolleri

- **Sol taraf dokun** = Sola hareket
- **Sağ taraf dokun** = Sağa hareket
- Auto-jump: Platformlara değince otomatik zıplar
- **Desktop test:** Ok tuşları da çalışır

## 🚀 Sonraki Adımlar

Oyunu build ettikten sonra:

1. ✅ Telefonunda test et
2. ✅ Arkadaşlarınla paylaş
3. 🎨 Özellikleri ekle (ses, animasyon, vb.)
4. 📱 Google Play Store'a yükle (release APK ile)

## 📝 Notlar

- **Debug APK:** Test için, herkes yükleyebilir
- **Release APK:** Google Play için, imzalanmalı
- **APK Boyutu:** ~3-5 MB
- **Minimum Android:** 5.0 (API 21)
- **Hedef Android:** 13+ (API 33)

## 🆘 Yardım

Sorun yaşarsan:
1. Bu README'yi baştan oku
2. `npx cap doctor` komutunu çalıştır
3. Android Studio'nun loglarını kontrol et
4. Google'da ara: "capacitor android build error [hata mesajı]"

---

**İyi Oyunlar! 🎮**
