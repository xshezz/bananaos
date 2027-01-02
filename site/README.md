# BananaOS tanıtım sitesi

`site/` klasörü BananaOS için **tamamen statik** bir tanıtım sitesidir: derleme adımı,
sunucu tarafı kod, harici CDN veya yazı tipi isteği yoktur. Paylaşımlı web barındırmaya
(cPanel, Plesk, FTP), GitHub Pages'e, Netlify/Cloudflare Pages'e olduğu gibi yüklenebilir.

## Yerel önizleme

- `site/index.html` dosyasını tarayıcıda açmak yeterlidir.
- Ya da basit bir sunucuyla:

```bash
python3 -m http.server 8000 --directory site
# http://localhost:8000
```

## Web barındırmaya yükleme

1. `site/` klasörünün **içindekileri** (klasörün kendisini değil) barındırma hesabındaki
   `public_html/` (veya `www/`, `httpdocs/`) dizinine yükle.
2. `index.html` kökte olmalı. Alt klasöre de yükleyebilirsin (`example.com/bananaos/`);
   tüm bağlantılar göreli olduğu için sorunsuz çalışır.
3. `site/index.html` ve `site/demo/index.html` birlikte kopyalanır; "Tarayıcıda Dene"
   düğmesi `demo/` altına gider.

Hazır zip de üretilebilir:

```bash
cd site && zip -r ../dist/bananaos-site.zip . -x '.*'
```

(Aynı dosya `dist/bananaos-site.zip` olarak da bırakılır; `dist/` git'e girmez.)

GitHub Pages / Netlify / Cloudflare Pages kullanacaksan **yayın dizini** olarak `site`
klasörünü seçmen yeterlidir.

## Dosya yapısı

```text
site/
├── index.html            # tek sayfa: hero, özellikler, galeri, indir, kurulum, SSS
├── styles.css            # açık cam teması, muz sarısı vurgu, bilgisayar süsleri, duyarlı düzen
├── app.js                # mobil menü, galeri ışık kutusu, kopyala, kaydırma animasyonu
├── robots.txt
├── assets/
│   ├── favicon.svg       # muz logosu
│   ├── apple-touch-icon.png / icon-512.png
│   ├── og.jpg            # 1200×630 paylaşım görseli
│   ├── screenshots/      # 1440×810 JPG ekran görüntüleri (her biri ~60-100 KB)
│   └── branding/         # prototip için logo + optimize duvar kağıtları (JPG)
└── demo/                 # preview/ prototipinin site içi kopyası
```

## İçerik güncelleme

- **ISO bilgileri** (`site/index.html`, "İndir" bölümü):
  - `#iso-size` → yeni ISO'nun bayt cinsinden boyutu (ör. `3.402.448.896 bayt (≈ 3,17 GiB)`)
  - `#iso-sha` → 64 haneli SHA-256 (kopyala düğmesi bu biçimi doğrular)
  - `#iso-actions-link` → ilgili GitHub Actions koşusunun bağlantısı (`https://github.com/xshezz/bananaos/actions/runs/<run>`)
  - `#iso-release` → güncel derleme koşusunun bağlantısı (Actions artifact'ı `bananaos-iso`); yayınlanmış bir Release yoksa kırık `releases/latest` bağlantısı kullanılmaz
- **Telif temizliği:** sitede ve demo'da Apple'a ait simgeler (Finder, Safari, Photos,
  Launchpad renkli kareleri…) kullanılmaz; görünen adlar Gezgin, Uygulamalar, Hızlı Arama
  ve Yakın Paylaşım'dır. Gerçek sistemde Papirus-Dark ikonları kullanılır; WhiteSur
  GTK/Shell teması GNOME simgesiyle (`-i gnome`) üretilir ve üst çubuk etkinlik simgesi
  muz logosuyla değiştirilir. Varsayılan kabuk düzeni Windows tarzı **görev çubuğudur**
  (`dash-to-panel` + `arcmenu`; başlat menüsü tuşu muz simgesi `bananaos-start.png`);
  macOS tarzı Dock (`dash-to-dock`) `bananaos-shell-mode` ile seçilir. Varsayılan duvar
  kağıdı `arkaplan.png`'dir (siyah `BANANAOS`).
- **Hesaplar / giriş:** sitede canlı ISO'nun ilk açılışında tam ekran hesap oluşturma
  ekranının (`bananaos-setup` oturumu, `bananaos-accounts --first-boot`; ad soyad, kullanıcı
  adı, parola ×2, hesap türü) geldiği; hesap oluşturulunca `finish-first-boot` otomatik girişi
  kapatıp LightDM'yi yeniden başlattığı ve **temalı LightDM giriş ekranının** açıldığı
  anlatılır. Giriş ekranı: duvar kağıdı üzerinde koyu yarı saydam yuvarlak kart; kullanıcı adı
  listesi (oluşturulan hesaplar, canlı yedek kullanıcı `banana`, elle ad için “Diğer…”),
  parola alanı ve “Vazgeç” / “Oturum aç” düğmeleri; avatar yok; muz sarısı vurgu ve koyu üst
  çubuk; boşta kararma/uyku kapalı. **Kurulu sistemde** Calamares'in gerçek kullanıcısı ve
  otomatik giriş tercihi korunur; yoksa giriş ekranı gelir. Masaüstündeki **Hesaplar**
  uygulamasıyla ikinci ve sonraki hesaplar oluşturulur. Canlı yedek kullanıcı `banana` /
  `live`; canlı oturumda oluşturulan hesaplar ve `account-setup-done` işareti RAM'de tutulur,
  yeniden başlatınca kaybolur ve ilk açılış hesap oluşturma ekranı yeniden gelir. Sitede
  “canlı ISO doğrudan masaüstüne açılır / giriş ekranı göstermez” gibi eski ifadeler
  kullanılmaz.
- **Windows (.exe) desteği:** sitede Wine 8.0 (32 + 64 bit) ile `.exe` dosyalarının çift
  tıkla (`bananaos-wine.desktop`) ya da terminalden `wine dosya.exe` / çalıştırma izniyle
  `./dosya.exe` (`chmod +x dosya.exe`; `/usr/lib/binfmt.d/bananaos-wine.conf` kuralı)
  açılabildiği, uygulama menüsünde **Wine Yapılandırması** (`winecfg`) bulunduğu anlatılır.
- **Xorg DRI2 düzeltmesi:** "Sanal makine notları" kartında `0250-xorg-dri2-fix` hook'unun
  upstream `a0834009` yamasıyla yeniden derlediği `xserver-xorg-core` ve
  `gstreamer1.0-vaapi`'nin kurulmadığı anlatılır; DRI2 başlatamayan VMSVGA/vmwgfx
  ekranlarda `libva` istemcilerinin Xorg'u çökertmesi engellenir.
- **Akıllı tahta ve hız:** site metinlerinde `bananaos-smartboard` (dokunmatik algılama,
  ekran klavyesi, kalibrasyon) ve hız katmanı (zram, earlyoom, preload, irqbalance, zstd
  squashfs, servis maskeleri) anlatılır; ilgili ekran görüntüleri prototipten yenilenir.
- **Sürüm adı** değişince `index.html` içindeki "1.0 “Plantain”" metinleri ve
  `branding/logo` ile `docs/BUILD.md` güncellenir.
- **Ekran görüntüleri** `assets/screenshots/*.jpg` olarak 1440×810'dir. Yeni görüntü
  eklerken `docs/screenshots/` PNG'lerini JPG'ye (kalite ~80) küçültüp `gallery`
  bölümüne bir `<button class="shot" data-caption="...">` ekle.
- **Prototip (`demo/`)**: `preview/` değiştiğinde `preview/index.html`, `styles.css`,
  `app.js` dosyalarını `site/demo/` içine kopyala ve şu yolları değiştir:
  - `../branding/logo/bananaos-logo.svg` → `../assets/branding/logo/bananaos-logo.svg`
  - `../branding/wallpapers/bananaos-default.png` → `../assets/branding/wallpapers/bananaos-default.jpg`
  - `../branding/wallpapers/bananaos-dawn.png` → `../assets/branding/wallpapers/bananaos-dawn.jpg`
  - Kilit ekranı sade karttır: `#lock-user`, `#lock-pass`, `#lock-error`, `#lock-go`.
    Saat/tarih/avatar ve `.lock-hint` kaldırıldı; boş alanla giriş engellenir.

## Notlar

- Sitede emoji yoktur; tüm simgeler satır içi SVG'dir.
- Dış istek yoktur (GitHub bağlantıları hariç), bu yüzden çevrimdışı da açılır.
- Erişilebilirlik: "İçeriğe geç" bağlantısı, `aria-*` etiketleri, klavye ile galeri
  gezinme (Esc / ← / →), `prefers-reduced-motion` desteği.
- SEO: `<title>`, açıklama, Open Graph ve Twitter kartı etiketleri, `og.jpg`.
  Yayınladıktan sonra `index.html` içindeki `og:url` ve canonical etiketlerini kendi
  alan adınla ekleyebilirsin.
