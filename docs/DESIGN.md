# BananaOS — Tasarım Sistemi

Bu belge, prototipteki (`preview/`) görsel dili ve bunun gerçek masaüstünde
(GNOME 43 + WhiteSur GTK/Shell + Papirus-Dark) hangi ayarlara karşılık geldiğini açıklar.

## 1. İlkeler

1. **Sakin yüzeyler** — arayüz bağırmaz; duvar kağıdı ve içerik öne çıkar.
2. **Tek vurgu rengi** — muz sarısı. Geri kalan her şey nötr griler.
3. **Yumuşak derinlik** — 12 px köşe, geniş ve düşük opaklıklı gölgeler, arka plan bulanıklığı.
4. **Tanıdık düzen** — üst menü çubuğu ve macOS pencereleri sabittir; alt çubuk varsayılan
   olarak Windows tarzı, özelleştirilebilir bir görev çubuğudur (başlat menüsü tuşu muz
   simgesi), istenirse klasik Dock'a dönüşebilir.
5. **Türkçe önce** — tüm metinler Türkçe, tarih/saat `tr-TR` biçiminde.

## 2. Renkler

| Token | Değer | Kullanım |
|---|---|---|
| `--accent` | `#F0B429` | Birincil düğme, seçim |
| `--accent-2` | `#FFD60A` | Parlak muz sarısı, vurgu |
| `--accent-fg` | `#2B1D00` | Vurgu üzerindeki metin |
| Gece zemini | `#07131D` → `#0E2A3A` | Duvar kağıdı, koyu tema |
| Koyu pencere | `rgba(32,32,38,.82)` | Pencere yüzeyi |
| Koyu metin | `#F2F2F4` | Ana metin |
| Soluk metin | `#A1A1A8` | İkincil metin |
| Açık pencere | `rgba(250,250,252,.94)` | Açık tema yüzeyi |
| Açık metin | `#1D1D1F` | Açık tema ana metin |
| Ayırıcı | `rgba(255,255,255,.10)` | Çizgiler |

Ek vurgular (kullanıcı seçimi): `orange #FF9F0A`, `mint #2DD4BF`, `blue #0A84FF`,
`pink #FF375F`.

## 3. İkon dili

- **Emoji yok.** Dock, Uygulamalar, Hızlı Arama, mağaza ve kurulum ekranındaki tüm simgeler
  özgün, elle çizilmiş inline SVG vektörlerdir (`preview/app.js` → `ICONS`).
- **Apple simgeleri yok.** Finder yüzü, Safari pusulası, Photos yelpazesi, App Store
  çantası, Music notası, Notlar sayfası ve Launchpad'in 3×3 renkli kareleri gibi
  Apple'a özgü tasarımlar kaldırıldı. Yerlerine BananaOS'a özgü muz çizgili klasör, mavi
  küre, fotoğraf kartları, hasır sepet, plak, halkalı bloknot, altın sürgülü ayar karosu
  ve koyu zeminli 3×3 krem nokta ızgarası çizildi. Ekranda Apple'a ait adlar yerine
  Türkçe adlar kullanılır: **Gezgin**, **Uygulamalar**, **Hızlı Arama**, **Yakın Paylaşım**.
- Her ikon 48×48 `viewBox`, 11 px köşe yarıçapı ve dikey renk geçişli zemin kullanır;
  Dock'ta 52 px, Uygulamalar'da 74 px, Hızlı Arama'da 26 px ölçeğinde keskin kalır.
- Gerçek sistemde ikon teması dağıtımla gelen özgür **Papirus-Dark**'tır
  (`papirus-icon-theme`). Telifli Apple görselleri içeren WhiteSur ikon teması kurulmaz;
  WhiteSur yalnızca GPL-3.0 GTK/Shell teması olarak kalır (`2026-09-10` etiketi, GNOME Shell
  `-i gnome` ile üretilir; dört varyantın üst çubuk etkinlik simgesi BananaOS muz
  logosuyla değiştirilir).
- Marka işareti muzdur; Apple logosu hiçbir yerde kullanılmaz. Menü çubuğunda monokrom
  muz silueti (prototip) / muz logosu (gerçek sistem), kilit ekranı ve uygulama
  simgelerinde renkli muz logosu yer alır.
- Üçüncü taraf uygulamalar (GIMP, VLC, Blender…) mağaza listesinde harf/şekil tabanlı
  kendi renkli kutucuklarıyla temsil edilir; marka logoları dağıtılmaz.

## 4. Tipografi

| Rol | Yazı tipi | Boyut / ağırlık |
|---|---|---|
| Arayüz | Inter | 13 px, 400–500 |
| Başlık | Inter | 19–30 px, 700–800, `-0.03em` |
| Menü çubuğu | Inter | 12.5 px, 400 |
| Kod / terminal | JetBrains Mono | 12.5 px |

SF Pro yerine Inter kullanılır: metrik olarak yakın, açık lisanslı ve Debian deposunda
(`fonts-inter`) mevcut. Apple yazı tipleri dağıtılmaz.

## 5. Ölçüler

| Öğe | Değer |
|---|---|
| Pencere köşe yarıçapı | 12 px |
| Pencere başlığı | 46 px (mobil 42 px) |
| Trafik ışığı | 12 px, 8 px boşluk, sol üstte |
| Menü çubuğu | 28 px |
| Dock simgesi | 52 px (ayarlanabilir 40–72) |
| Dock köşe | 20 px, alt boşluk 8 px |
| Görev çubuğu yüksekliği | 46 px (ayarlanabilir 36–72) |
| Görev çubuğu simgesi | yüksekliğin ≈%50'si, 7–8 px köşe |
| Başlat menüsü | 620 px genişlik, 16 px köşe |
| Panel bulanıklığı | 28–34 px blur + %180 doygunluk |
| Gölge | `0 30px 80px -18px rgba(0,0,0,.75)` |

## 6. Bileşen davranışları

### Menü çubuğu
- Sol: muz logosu → sistem menüsü, aktif uygulama adı, Dosya/Düzen/Görünüm/Geliştirici/Pencere/Yardım.
- Sağ: pil, Wi-Fi, arama, denetim merkezi, tarih-saat (`19 Kas 20:05`).
- Yarı saydam; duvar kağıdına göre okunabilirlik için `saturate(190%)`.

### Dock
- Varsayılan kabuk düzeni. Alt ortada, ekran kenarından 8 px.
- İmleç yaklaştıkça komşularıyla birlikte büyür (gauss eğrisi, tepe ≈ 1.5×).
- Çalışan uygulamaların altında 4 px nokta.
- Açma animasyonu: aşağıdan yukarı yaylanma.

### Görev çubuğu (Windows tarzı)
- Alternatif kabuk düzeni (`bananaos-shell-mode --mode taskbar`). Ekranın altında tam
  genişlik, 46 px yükseklik.
- Sol: muz (başlat) düğmesi, arama, sabitlenmiş uygulamalar, çalışan uygulamalar.
- Sağ: güncelleme zili, Wi-Fi, pil, tarih-saat (iki satır), masaüstünü göster şeridi.
- Çalışan uygulamada altta 2.5 px muz sarısı çizgi; odaklı olanda daha uzun.
- Etiketler açık/kapalı, hizalama sol/orta, otomatik gizleme ve saydamlık ayarlanabilir.
- Ayarlar: **Sistem Ayarları → Görev Çubuğu**. Prototipte `data-tb-*` öznitelikleri ve
  CSS değişkenleri (`--tb-size`); gerçek sistemde `dash-to-panel` şeması.

### Başlat menüsü
- Görev çubuğundaki muz düğmesinden açılır; alttan yukarı 12 px süzülür.
- Üstte kullanıcı + arama, ortada “Sabitlenenler” ızgarası (6 sütun) ve “Tüm uygulamalar”
  listesi, altta Ayarlar / Gizlilik / Güncellemeler ve güç düğmeleri (kilit, yeniden başlat, kapat).
- Arama kutusu yazdıkça ızgara ve liste anında filtrelenir.

### Güncelleme bildirimi
- Üst ortada 640 px cam kart; muz sarısı halka gölgesi.
- Başlık: **Yeni Güncelleme Var!**, sürüm ve ilk iki yenilik satırı.
- Eylemler: **İndir** (birincil) ve **Sonraya Bırak**; sağ üstte kapat.
- İndirme ilerlemesi Güncellemeler uygulamasındaki kartta çubuk olarak görünür.

### Gizlilik Merkezi
- Teal (mint) vurgulu; koruma açıkken başlık yeşil, kapalıyken kırmızı rozet.
- IP ve MAC kartları, katman anahtarları (DNS, WebRTC, izleyici, çerez, güvenlik duvarı)
  ve gerçek sistem komutlarını gösteren terminal kartı.

### Güncellemeler uygulaması
- Lacivert vurgulu sürüm kartı: sürüm adı, boyut, tarih, İndir / Sonraya Bırak / Kur.
- Kanal, son denetim ve otomatik denetim meta kutuları; altında yenilikler listesi.

### Pencereler
- Trafik ışıkları: kapat `#FF5F57`, küçült `#FEBC2E`, büyüt `#28C840`.
- Odak dışı pencerede düğmeler griye döner.
- Sürükleme başlık çubuğundan; büyütme ekranı doldurur (Dock gizlenir).
- Küçültme Dock'a doğru küçülerek kaybolur.

### Hızlı Arama
- `Ctrl/⌘ + Boşluk`, ortada 620 px panel.
- Uygulama + sistem komutu sonuçları, `↑ ↓` ile gezinme, `Enter` ile açma.

### Denetim Merkezi
- Wi-Fi / Bluetooth / Yakın Paylaşım anahtarları, Odak, ekran ve ses kaydırıcıları.
- Ekran kaydırıcısı duvar kağıdının parlaklığını gerçekten değiştirir (prototipte).

### Kilit / giriş ekranı
- Sade koyu cam kart: **Kullanıcı adı** ve **parola** olmak üzere yalnızca iki alan,
  “Giriş Yap” düğmesi ve hata satırı. Saat, tarih, avatar ve süs öğeleri yok.
- Boş alanla giriş engellenir; kullanıcı adı + parola girilince masaüstüne dönülür.
- Arka plan: bulanık duvar kağıdı + %58 karartma.

### Windows uygulamaları (Wine)
- `.exe` dosyalarının simgesi Papirus-Dark'ın `wine` simgesidir; çift tıklamak dosyayı
  varsayılan işleyici `bananaos-wine.desktop` (`Exec=wine %f`, `NoDisplay=true`) ile Wine'da
  açar. Uygulama menüsünde **Wine Yapılandırması** (`winecfg`) kısayolu bulunur.
- Wine pencereleri GNOME/WhiteSur pencere çerçevesini kullanır; Windows uygulamalarının
  kendi arayüzü (menüler, iletişim kutuları) değiştirilmez — BananaOS yalnızca çalıştırma
  ortamını ve dosya ilişkilendirmesini sağlar.
- 32 bit ve 64 bit uygulamalar desteklenir (`wine32:i386` + `wine64`); 16 bit DOS
  uygulamaları kapsam dışıdır.

## 7. Duvar kağıtları

| Ad | Dosya | Karakter |
|---|---|---|
| Varsayılan | `branding/wallpapers/arkaplan.png` | Siyah zemin üzerinde `BANANAOS` yazısı; canlı masaüstü, giriş ekranı ve ekran koruyucu |
| Banana Gecesi | `branding/wallpapers/bananaos-default.*` | Derin lacivert zemin, akan sarı/teal kurdeleler (alternatif) |
| Banana Şafağı | `branding/wallpapers/bananaos-dawn.*` | Krem-amber gradyan, yumuşak mint vurgu (alternatif) |
| Grafit | (CSS) | Nötr koyu gri, sade (prototip) |

ISO'da varsayılan duvar kağıdı `/usr/share/backgrounds/bananaos/arkaplan.png` yolundadır;
`00-bananaos` dconf dosyası `picture-uri`, `picture-uri-dark` ve screensaver `picture-uri`
anahtarlarını bu dosyaya yönlendirir (`primary-color='#000000'`). LightDM greeter'ı da
aynı görseli kullanır. `Banana Gecesi` / `Banana Şafağı` **SVG** kaynağından 2560×1440
PNG'ye rasterlenir; `arkaplan.png` 1920×1080 RGB olarak projeye eklenmiştir.

## 8. Prototip → gerçek sistem eşlemesi

| Prototip | Debian/GNOME karşılığı |
|---|---|
| Üst menü çubuğu | GNOME Shell top bar (`org.gnome.shell` saat biçimi) |
| Görev çubuğu (varsayılan) | `dash-to-panel` (`panel-position='BOTTOM'`, `panel-size=46`) + `arcmenu` (`menu-layout='Windows'`; Dash to Panel'in kendi başlat düğmesi `panel-element-positions` ile gizli) |
| Başlat menüsü tuşu (varsayılan) | ArcMenu `menu-button-icon='Custom_Icon'`, `custom-menu-button-icon='/usr/share/pixmaps/bananaos-start.png'`, `custom-menu-button-icon-size=30.0`, `menu-button-appearance='Icon'` |
| Dock (alternatif) | `dash-to-dock` (`dock-position='BOTTOM'`, `running-indicator-style='DOTS'`) |
| Sistem tepsisi | `ubuntu-appindicators@ubuntu.com` (Debian paketi UUID'si) |
| Kabuk düzeni seçimi | `bananaos-shell-mode` (`--mode dock|taskbar`, `--size`; varsayılan `taskbar`) |
| Trafik ışıkları solda | `org.gnome.desktop.wm.preferences button-layout='close,minimize,maximize:'` |
| GTK görünümü | WhiteSur-Dark / WhiteSur-Light (+ `-solid`; `2026-09-10` etiketi); libadwaita için `/etc/skel/.config/gtk-4.0` |
| İkonlar | Papirus-Dark (WhiteSur ikonları telif nedeniyle kullanılmaz; Shell `-i gnome` + muz logosu) |
| Hızlı Arama | GNOME Shell arama (Super tuşu) |
| Denetim Merkezi | GNOME hızlı ayarlar menüsü |
| Güncelleme bildirimi | `bananaos-updater` (GitHub Releases API) + otomatik başlangıç |
| Gizlilik Merkezi | `bananaos-privacy` (Tor, macchanger, ufw) |
| Akıllı tahta | `bananaos-smartboard` (dokunmatik algılama, ölçekli arayüz, ekran klavyesi) |
| Hız | zram (lz4), earlyoom, preload, irqbalance, zstd squashfs, servis maskeleri |
| Sistem Ayarları | `gnome-control-center` + BananaOS görev çubuğu/Gizlilik girişleri |
| Terminal | `gnome-terminal` + koyu profil |
| Karşılama | `bananaos-welcome` (GTK3/PyGObject) |
| Giriş ekranı | **LightDM + lightdm-gtk-greeter**, `BananaOS-Login` teması: duvar kağıdı üzerinde koyu yarı saydam yuvarlak kart; kullanıcı adı listesi (oluşturulan hesaplar, canlı yedek kullanıcı `banana`, elle ad için “Diğer…”), parola alanı, “Vazgeç” / “Oturum aç” düğmeleri (avatar yok); koyu yarı saydam üst çubukta muz sarısı `bananaos`, saat, dil / erişilebilirlik / güç. Boşta kararma kapalı (`xserver-command=X -s 0 -dpms`). gdm3 kurulu ama devre dışı ve maskeli. İlk açılış hesap kurulumu tamamlandıktan sonra ve normal açılışlarda gelir |
| Kilit ekranı | GNOME ekran kilidi (masaüstü oturumu içinde; LightDM yalnızca açılıştaki giriş ekranıdır) |
| Hesaplar | `bananaos-accounts` (GTK3; masaüstü **Hesaplar** + `--first-boot` tam ekran kurulum) + `bananaos-account-helper` (root JSON yardımcı, `finish-first-boot` dahil) |
| Giriş akışı | Canlı ilk açılışta tam ekran hesap oluşturma (`bananaos-setup` oturumu) → hesap oluşturulunca LightDM giriş ekranı; sonraki canlı açılışlarda ve kurulu sistemde giriş ekranı (Calamares otomatik giriş tercihi korunur); canlı yedek giriş `banana` / `live`; yeni hesaplar masaüstündeki Hesaplar uygulamasından |
| Windows uygulamaları | Wine 8.0 (32 + 64 bit: `wine`, `wine64`, `wine32:i386`, `wine-binfmt`, `fonts-wine`); `.exe` → `bananaos-wine.desktop` (`Exec=wine %f`, `/etc/xdg/mimeapps.list`), terminalde `wine dosya.exe` / çalıştırma izniyle `./dosya.exe` (binfmt `MZ` → `/usr/bin/wine`, `/usr/lib/binfmt.d/bananaos-wine.conf`), uygulama menüsünde **Wine Yapılandırması** (`winecfg`) |
| Açılış ekranı | Plymouth `bananaos` teması |

## 9. Akıllı tahta modu

Dokunmatik akıllı tahtalarda hedefler parmakla rahat kullanım ve ders sırasında
kesintisiz görünürlüktür:

| Öğe | Değer / davranış |
|---|---|
| Metin ölçeği | `text-scaling-factor=1.15` |
| İmleç | 34 px (dokunmatikte görünürlük için) |
| Animasyonlar | Kapalı (`enable-animations=false`) |
| Ekran klavyesi | GNOME yerleşik OSK açık; Onboard yalnızca elle açılır, alt kenara kenetlenir |
| Ekran kararma / kilit | Kapalı (`idle-delay=0`, `lock-enabled=false`) |
| Dizinleyiciler | Tracker/localsearch kullanıcı servisleri maskeli |
| Kalibrasyon | `bananaos-smartboard --calibrate` (Xorg) |
| Çizim / not | `xournalpp`, dokunmatik sürücüler ve `libinput-tools` kurulu |

Normal masaüstünde animasyonlar açık kalır; akıllı tahta modu yalnızca algılanan
donanımda veya `bananaos-smartboard --enable` ile etkinleşir.

## 10. Hesaplar ve giriş

`bananaos-accounts` (GTK3/PyGObject) masaüstünde **Hesaplar** uygulaması olarak çalışır ve
gerçek sistemde prototipteki koyu cam dilini sürdürür (zemin `#12141A`, başlık gradyanı
`#2C2210 → #12141A`, vurgu `#F0B429`).

### Giriş akışı

- **Canlı ilk açılış:** Gerçek bir kullanıcı yoksa `bananaos-first-boot.service` LightDM'yi
  geçici olarak `banana` + `bananaos-setup` oturumuyla otomatik girer; tam ekran, kapatılamaz
  hesap oluşturma ekranı (`bananaos-accounts --first-boot`) gelir. Hesap oluşturulunca
  `bananaos-account-helper finish-first-boot` otomatik girişi kapatır, `account-setup-done` ve
  `first-boot-done` işaretlerini yazar, `accounts-daemon` servisini tazeler, LightDM'yi
  yeniden başlatır ve giriş ekranı yeni hesapla gelir.
- **Giriş ekranı:** LightDM + lightdm-gtk-greeter; koyu yuvarlak kartta kullanıcı adı
  listesi (oluşturulan hesaplar, canlı yedek kullanıcı `banana`, elle ad için “Diğer…”),
  parola alanı ve muz sarısı “Oturum aç” düğmesi; üstte BananaOS temalı koyu yarı saydam
  çubuk (solda `bananaos`, ortada saat, sağda dil / erişilebilirlik / güç).
- Canlı oturumda yedek/acil durum girişi `banana` / `live` ile yapılır. Canlı oturumda
  oluşturulan hesaplar ve `account-setup-done` işareti RAM üzerindeki overlay'de tutulur;
  diske kurulmamış normal bir canlı açılışta yeniden başlatınca kaybolur ve ilk açılış hesap
  oluşturma ekranı yeniden gelir. Kalıcı canlı oturumda ve kurulu sistemde sonraki
  açılışlarda giriş ekranı gelir.
- Kurulu sistemde Calamares'te `banana` dışındaki gerçek kullanıcı için seçilmiş
  `autologin-user=<kullanıcı>` korunur (yalnızca bu anahtar kalır); etkin otomatik giriş
  yoksa giriş ekranı gelir.
- Yeni yerel hesaplar masaüstündeki **Hesaplar** uygulaması ya da **Ayarlar → Kullanıcılar**
  ile oluşturulur, parolası değiştirilir veya silinir.
- **Xorg DRI2 dayanıklılığı:** VMSVGA gibi DRI2'yi başlatamayan ekranlarda `libva`
  istemcilerinin (GStreamer VA-API, VLC VA-API) tetiklediği `dixGetPrivateAddr` assert
  çökmesi, `0250-xorg-dri2-fix` hook'uyla upstream `a0834009` yamasını taşıyan
  `xserver-xorg-core` derlenerek kapatılır; `gstreamer1.0-vaapi` kurulmaz.

### İlk açılış — Hesap oluşturma (`bananaos-accounts --first-boot`)

- Tam ekran, dekorasyonsuz, kapatılamaz pencere (Escape ve pencereyi kapatma engellenir);
  masaüstünden bağımsız `bananaos-setup` X oturumunda çalışır.
- Üstte muz logosu, **BananaOS'a Hoş Geldiniz** başlığı, kısa açıklama ve
  “İlk açılış · Hesap oluşturma” rozeti.
- Form kartı: **Ad soyad**, **Kullanıcı adı**, **Parola** ve **Parola (tekrar)** alanları,
  **Hesap türü** (Yönetici — önerilen / Standart), hata satırı ve
  **Hesabı Oluştur ve Devam Et** düğmesi.
- Bilgi notları: canlı oturumda hesabın yeniden başlatana kadar RAM'de kaldığını ve acil
  girişin `banana` / `live` olduğunu; kurulu sistemde hesabın kalıcı olduğunu açıklar.
- Başarıda “Hesabın hazır, <ad>!” mesajı ve “Giriş ekranı açılıyor…” döngüsü gösterilir;
  LightDM birkaç saniye içinde giriş ekranına döner.
- Doğrulama kuralları masaüstü Hesaplar uygulamasıyla aynıdır (aşağıdaki tablo).

### Masaüstü — Hesaplar (`bananaos-accounts`)

- 900×650 pencere; üstte 60 px logo, **Hesaplar** başlığı, “Bu bilgisayardaki yerel hesapları
  oluştur ve yönet.” alt başlığı ve **Sistem Ayarları** düğmesi.
- Araç çubuğu: birincil **Yeni Hesap**, **Parolayı Değiştir**, kırmızı **Hesabı Sil**, sağda
  **Yenile** (F5).
- Kullanıcı listesi: 44 px baş harf avatarı (muz sarısı zemin), ad soyad, `@kullanıcı · rol`
  satırı ve sağda **Yönetici**, **Şu an açık**, canlı oturumda `banana` için **Canlı yedek**
  rozetleri. Satıra çift tıklamak parola penceresini açar; kendi hesabın silinemez.
- Yeni hesap / parola pencereleri 470 px genişlikte koyu diyalogdur; doğrulama hataları
  formun içinde kırmızı satırda gösterilir, işlem sürerken pencere kapanmaz.
- Canlı oturumda alt not kullanıcıya hesapların RAM'de kaldığını açıkça söyler.

### Yerel hesap kuralları

| Kural | Değer |
|---|---|
| Kullanıcı adı | `^[a-z][a-z0-9_-]{0,30}[a-z0-9]$` (2–32 karakter), ayrılmış adlar yasak |
| Parola | 6–128 karakter; satır sonu/`\0` yasak; iki alan eşleşmeli |
| Ad soyad | 2–64 karakter; `:`, `,`, sekme ve kontrol karakterleri temizlenir |
| Yönetici grupları | `sudo, adm, cdrom, floppy, audio, dip, video, plugdev, netdev, lpadmin, scanner, bluetooth` |
| Standart gruplar | `sudo` ve `adm` hariç aynı liste |
| Korunanlar | `banana`, `live`, sistem hesapları (UID < 1000 veya ≥ 60000); oturum açık hesap silinemez |

## 11. Erişilebilirlik

- Tüm metin/zemin çiftleri WCAG AA kontrast hedefler (koyu temada 12:1 üzeri).
- `prefers-reduced-motion` desteklenir: animasyonlar kapanır.
- Odak halkaları `:focus-visible` ile korunur (gerçek GNOME'da klavye gezinmesi).
- Vurgu rengi değişse bile `--accent-fg` kontrastı korunacak şekilde seçilir.
- Akıllı tahta modu metin ölçeğini, imleci ve dokunma hedeflerini büyütür.

## 12. Yapılmaması gerekenler

- Üçüncü bir vurgu rengi eklemek (tek vurgu ilkesi).
- Pencere gölgesini sertleştirmek veya köşeleri 8 px altına indirmek.
- Menü çubuğunu opak yapmak.
- Pencere düğmelerini sağa almak (görev çubuğu Windows tarzı olsa da pencereler macOS düzenini korur).
- Apple'a ait logo, simge, yazı tipi veya duvar kağıdı kullanmak; Apple simgelerini
  taklit eden (Finder yüzü, Safari pusulası, Launchpad renkli kareleri vb.) ikonlar çizmek.
