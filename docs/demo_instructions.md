# Hastane Randevu Sistemi - Demo Talimatları

Bu proje, Ruby on Rails (Backend) ve Vanilla JS (Frontend) kullanılarak geliştirilmiş bir Hastane Randevu Yönetim Sistemidir.
Proje, Cypress testleri, ElevenLabs seslendirmesi ve FFmpeg video işleme araçlarıyla tam otomatik bir demo videosu oluşturur.

## Klasör Yapısı
- **backend/**: Rails API kodları (Ruby yüklü olmadığı için çalıştırılmaz, kodlar hazırdır).
- **frontend/**: HTML/CSS/JS arayüz dosyaları.
- **cypress/**: E2E test senaryoları ve konfigürasyon.
- **scripts/**: Otomasyon scriptleri (Seslendirme, Video Birleştirme, Pipeline).
- **logs/**: Test sırasında üretilen Türkçe log dosyası.
- **docs/**: Dokümantasyon ve üretilen ses dosyası.

## Kurulum ve Çalıştırma

### 1. Gereksinimler
- Node.js (v18+)
- `ELEVENLABS_API_KEY` çevre değişkeni ayarlanmış olmalıdır.

### 2. Demo Pipeline'ı Çalıştırma (Tek Komut)
Tüm süreci (Frontend başlatma, Test, Seslendirme, Video Birleştirme) tek komutla başlatmak için:

```bash
npm run demo:pipeline
```

Bu komut sırasıyla şunları yapar:
1.  Frontend sunucusunu başlatır (http://127.0.0.1:3000).
2.  Cypress testini çalıştırır ve ekran kaydı alır.
3.  Test loglarını (`logs/demo_run_log.txt`) okuyarak ElevenLabs ile Türkçe seslendirme oluşturur.
4.  Video ve sesi senkronize bir şekilde birleştirir.

### 3. Sonuç
İşlem tamamlandığında, projenin ana dizininde **`demo_final.mp4`** dosyası oluşacaktır.

Dosya Yolu:
`C:\Users\Monster\OneDrive\Desktop\cdp\hospital_system\demo_final.mp4`

## Manuel Çalıştırma (Opsiyonel)

Frontend'i tek başına çalıştırmak için:
```bash
cd frontend
npx http-server -p 3000
```

Cypress testini arayüzlü açmak için:
```bash
npx cypress open
```
