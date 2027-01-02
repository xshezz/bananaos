# <img src="branding/logo/bananaos-logo.svg" width="34" alt=""> BananaOS

[![BananaOS ISO](https://github.com/xshezz/bananaos/actions/workflows/build-iso.yml/badge.svg)](https://github.com/xshezz/bananaos/actions/workflows/build-iso.yml)
[![Lisans: GPL-3.0](https://img.shields.io/badge/lisans-GPL--3.0-f0b429.svg)](LICENSE.md)

**Debian 12 tabanlı, macOS esintili işletim sistemi.**

BananaOS; Debian'ın sağlamlığını, macOS'un sakin ve tanıdık masaüstü diliyle birleştirir:
üstte yarı saydam menü çubuğu, macOS tarzı pencereler, solda trafik ışıkları, siyah
`BANANAOS` duvar kağıdı (`arkaplan.png`), muz sarısı bir kimlik — ve varsayılan olarak
Windows tarzı, özelleştirilebilir bir görev çubuğu; başlangıç menüsü tuşu muz simgesidir.
Canlı ISO'nun ilk açılışında tam ekran hesap oluşturma ekranı gelir; hesap oluşturulunca
temalı LightDM giriş ekranı açılır ve kurulu sistemde sonraki açılışlarda da gelir. Windows
`.exe` dosyaları **Wine 8.0 (32 + 64 bit)** ile çift tıkla ya da terminalden çalıştırılabilir.
Ayrıca GitHub Releases tabanlı güncelleme bildirimi, IP/MAC maskeleme merkezi, **akıllı
tahta (dokunmatik) modu**, masaüstünden yerel hesap yönetimi (`bananaos-accounts`), açılışı
hızlandıran zram/earlyoom/preload katmanı içerir. Apple'a ait logo, simge, yazı tipi veya
duvar kağıdı kullanılmaz.

<p align="center">
  <img src="docs/screenshots/desktop-dark.png" width="49%" alt="BananaOS koyu masaüstü">
  <img src="docs/screenshots/desktop-light.png" width="49%" alt="BananaOS açık masaüstü">
</p>

> **Durum:** Bu depo iki parçadan oluşur — (1) tarayıcıda çalışan **tam etkileşimli arayüz prototipi**,
> (2) gerçek **boot edilebilir ISO** üreten live-build altyapısı. ISO, GitHub Actions ile
> otomatik derlenir; **Actions → BananaOS ISO → `bananaos-iso` artifact'ı**ndan indirilir.

---

## 1) Arayüzü hemen gör

Kurulum yok, derleme yok:

```text
preview/index.html        ← çift tıkla, tarayıcıda açılır
```

Web sitesi sürümü: `site/` klasörü tamamen statik bir tanıtım sitesidir (indirme,
ekran görüntüleri, kurulum, SSS ve `demo/` altında prototipin kendisi). Paylaşımlı
barındırmaya `site/` içindekileri yüklemek yeterlidir; ayrıntılar [`site/README.md`](site/README.md).

Tarayıcıda çalışan bu prototip gerçek bir masaüstü gibi davranır:

| Ne yapabilirsin | Nasıl |
|---|---|
| Uygulama aç | Görev çubuğu / Dock simgelerine tıkla |
| Pencere taşı / küçült / büyüt / kapat | Başlık çubuğu, trafik ışıkları |
| Başlat menüsü | Görev çubuğu solundaki muz düğmesi (Windows tarzı) |
| Görev çubuğunu özelleştir | Sistem Ayarları → Görev Çubuğu (Dock / görev çubuğu, boyut, etiket, hizalama, otomatik gizle, saydamlık) |
| Güncelleme bildirimi | GitHub Releases denetimi; ekranda **Yeni Güncelleme Var!** kartı, İndir / Sonraya Bırak |
| Gizlilik | Gizlilik uygulaması: IP gizleme (Tor), MAC rastgeleleştirme, DNS/WebRTC/izleyici/çerez/güvenlik duvarı |
| Hızlı Arama | `Ctrl` + `Boşluk` (veya `⌘` + `Boşluk`) |
| Uygulamalar | Başlat menüsü → Uygulamalar (Dock modunda Dock'taki 3×3 ızgara simgesi) |
| Denetim Merkezi | Sağ üstteki kontrol simgesi |
| Tema değiştir | Sistem Ayarları → Görünüm ya da Denetim Merkezi |
| Duvar kağıdı değiştir | Masaüstüne sağ tık → Duvar Kağıdını Değiştir |
| Kilit ekranı | Sol üstteki muz menüsü → Ekranı Kilitle ya da `Ctrl` + `Alt` + `L` |
| Terminal | Görev çubuğu → Terminal; `help`, `neofetch`, `ls`, `open gizlilik` dene |
| Uygulama Mağazası | Görev çubuğu → sepet simgesi; Firefox, GIMP, VLC, OBS ve daha fazlası |
| Kurulum sihirbazı | Hoş Geldiniz → **Sistemi Kur** (Calamares akışının prototipi) |

**Doğrudan bağlantılar:** `index.html#files`, `#firefox`, `#store`, `#installer`,
`#settings`, `#shell`, `#start`, `#privacy`, `#updates`, `#terminal`, `#notes`,
`#launchpad`, `#spotlight`, `#control`, `#lock`, `?theme=light`, `?shell=dock`,
`?tbalign=center`.

<p align="center">
  <img src="docs/screenshots/files.png" width="49%" alt="Dosyalar">
  <img src="docs/screenshots/terminal.png" width="49%" alt="Terminal">
</p>
<p align="center">
  <img src="docs/screenshots/launchpad.png" width="49%" alt="Uygulamalar">
  <img src="docs/screenshots/spotlight.png" width="49%" alt="Hızlı Arama">
</p>
<p align="center">
  <img src="docs/screenshots/settings-light.png" width="49%" alt="Sistem Ayarları">
  <img src="docs/screenshots/control-center.png" width="32%" alt="Denetim Merkezi">
</p>
<p align="center">
  <img src="docs/screenshots/firefox.png" width="49%" alt="Firefox">
  <img src="docs/screenshots/store.png" width="49%" alt="Uygulama Mağazası">
</p>
<p align="center">
  <img src="docs/screenshots/installer.png" width="72%" alt="Calamares kurulum sihirbazı">
</p>

### Görev çubuğu, başlat menüsü ve kabuk düzeni

Pencereler macOS düzenini korur; alt çubuk ise Windows tarzı görev çubuğu ya da klasik
Dock olarak seçilebilir. Boyut, etiket, hizalama, otomatik gizleme ve saydamlık
**Sistem Ayarları → Görev Çubuğu** bölümünden yönetilir.

<p align="center">
  <img src="docs/screenshots/taskbar.png" width="49%" alt="Windows tarzı görev çubuğu">
  <img src="docs/screenshots/start-menu.png" width="49%" alt="Başlat menüsü">
</p>
<p align="center">
  <img src="docs/screenshots/shell-settings.png" width="72%" alt="Görev çubuğu ayarları">
</p>

### Güncelleme bildirimi ve gizlilik merkezi

Yeni bir GitHub Release yayınlandığında masaüstünde **Yeni Güncelleme Var!** kartı çıkar;
İndir ya da Sonraya Bırak seçilebilir. Gizlilik Merkezi ise IP ve MAC maskeleme ile
DNS/WebRTC/izleyici/çerez/güvenlik duvarı katmanlarını tek yerden yönetir.

<p align="center">
  <img src="docs/screenshots/update-banner.png" width="49%" alt="Yeni Güncelleme Var bildirimi">
  <img src="docs/screenshots/updates.png" width="49%" alt="Güncellemeler uygulaması">
</p>
<p align="center">
  <img src="docs/screenshots/privacy.png" width="72%" alt="Gizlilik Merkezi">
</p>

---

## 2) Gerçek ISO'yu üret

### Docker ile (Windows / macOS / Linux — en kolay)

```bash
bash build/build-docker.sh
# çıktı: dist/bananaos-*.iso
```

Docker Desktop açık olmalı; konteyner `--privileged` çalışır (loop aygıtları için).

### Debian / Ubuntu üzerinde

```bash
sudo apt install live-build git
sudo bash build/live-build/build.sh
```

### GitHub Actions ile (bulutta)

1. Depoyu GitHub'a it (kök dizin `BananaOS` olacak şekilde).
2. **Actions → BananaOS ISO → Run workflow**.
3. Bitince `bananaos-iso` artifact'ını indir. `v1.0` gibi bir tag atarsan otomatik Release oluşur.

Hazır derlenmiş ISO (Actions run `51847133651`, `main` @ `c0961ee`):

| | |
|---|---|
| Dosya | `dist/bananaos-amd64.hybrid.iso` (3.402.448.896 bayt ≈ 3,17 GiB; artefakt zip'i 3.382.794.343 bayt ≈ 3,38 GB) |
| SHA-256 | `3add15d4c9fbf7c342692ed603039bcea2dd02f7377984099696005d316af7f4` |
| Canlı kullanıcı | `banana` / `live` (yedek/acil durum girişi; ilk açılışta hesap oluşturma ekranından sonra LightDM giriş ekranında kullanıcı adı + parola) |

### USB'ye yazma

```bash
# Linux / macOS
sudo dd if=dist/bananaos-amd64.hybrid.iso of=/dev/sdX bs=8M status=progress oflag=sync

# Windows: Rufus veya balenaEtcher (UEFI + Legacy desteklenir)
```

Ayrıntılar: [`docs/BUILD.md`](docs/BUILD.md)

### Sanal makinede deneme (VirtualBox / VMware / QEMU)

BananaOS giriş ekranı için **LightDM + lightdm-gtk-greeter** (X11), masaüstü için
**GNOME 43 Xorg oturumu** (`user-session=gnome-xorg`) kullanır. İlk açılışta tam ekran
hesap oluşturma ekranı (`bananaos-setup` oturumu) gelir; hesap oluşturulunca ve sonraki
açılışlarda LightDM giriş ekranı açılır. Giriş ekranı ayarları
`/etc/lightdm/lightdm.conf.d/50-bananaos.conf` içinde tanımlıdır. Sanal makinelerde
GDM/GNOME Shell greeter (Wayland + VMSVGA) yazılım çizimine düşüp siyah ekran
verebildiği için X11 tabanlı LightDM tercih edildi.

**VirtualBox ayarları (önerilen):**

| Ayar | Değer |
|---|---|
| RAM | 4096 MB veya üzeri |
| CPU | 2 veya daha fazla çekirdek |
| Ekran → Grafik Denetleyicisi | **VMSVGA** |
| Ekran → Video Belleği | 128 MB (en az 64 MB) |
| Ekran → 3B Hızlandırma | **Açık** (açıkken kasıyorsa kapatıp deneyin) |
| Sistem → Ana Kart → EFI | Kapalı (BIOS) veya açık, ikisi de desteklenir |

**Konuk eklentileri (Guest Additions):** ISO'da `dkms`, `linux-headers-amd64` ve
`virtualbox-guest-additions-iso` hazır gelir. VirtualBox menüsünden
**Aygıtlar → Konuk Eklentileri CD'sini Ekle** deyip uçbirimde:

```bash
sudo mount /dev/cdrom /mnt
sudo /mnt/VBoxLinuxAdditions.run
sudo reboot
```

Kurulumdan sonra pano paylaşımı, pencere yeniden boyutlandırma ve daha akıcı çizim çalışır.
VMware için `open-vm-tools-desktop`, QEMU/SPICE için `spice-vdagent` ve
`qemu-guest-agent` ISO'da kuruludur.

**Ekran kararması / kasma:** ISO'da `idle-delay=0` ve kilit kapalıdır; LightDM giriş
ekranı için de kararma/uyku kapatıldı:
`/etc/lightdm/lightdm.conf.d/50-bananaos.conf` içinde `xserver-command=X -s 0 -dpms`,
ayrıca `/etc/X11/xorg.conf.d/10-bananaos-no-blank.conf` (BlankTime/DPMS 0) ve çekirdek
`consoleblank=0` parametresi devrede. Sanal makine algılanırsa `bananaos-vm-tweaks`
oturum açılışında animasyonları da kapatır. Yine kararıyorsa uçbirimde:

```bash
gsettings set org.gnome.desktop.interface enable-animations false
gsettings set org.gnome.desktop.session idle-delay 0
```

---

## 3) İçinde ne var?

| Katman | Uygulama |
|---|---|
| Taban | Debian 12 *bookworm* (main + contrib + non-free + non-free-firmware) |
| Masaüstü | GNOME 43 (`gnome-core`) + LightDM (gdm3 kurulu ama devre dışı) |
| Görsel tema | [WhiteSur](https://github.com/vinceliuice/WhiteSur-gtk-theme) GTK/Shell (`2026-09-10` etiketi; `-i gnome` + muz logosu, Apple simgesi yok) + **Papirus-Dark** ikonları (WhiteSur ikon teması telif nedeniyle kurulmaz); libadwaita için `/etc/skel/.config/gtk-4.0` |
| Pencere düğmeleri | Solda `close,minimize,maximize` (macOS düzeni) |
| Duvar kağıdı | Varsayılan: siyah `BANANAOS` görseli `arkaplan.png` (`/usr/share/backgrounds/bananaos/arkaplan.png`); alternatif `bananaos-default.png` |
| Alt çubuk | Varsayılan: Windows tarzı **görev çubuğu** (`dash-to-panel` + `arcmenu`, alt panel, başlat menüsü muz simgesi `bananaos-start.png`). Alternatif: macOS tarzı Dock (`dash-to-dock`, alt ortada, sistem tepsisi `ubuntu-appindicators`). `bananaos-shell-mode` ile geçiş ve boyut ayarı |
| Görev çubuğu | Varsayılan görev çubuğu: muz simgeli ArcMenu başlat menüsü, sabitlenmiş uygulamalar, çalışan pencere göstergesi, sistem tepsisi, saat, masaüstünü göster. Dock modunda: sabitlenmiş uygulamalar, çalışan uygulama noktaları, sistem tepsisi |
| Güncelleme | `bananaos-updater`: GitHub Releases denetimi, “Yeni Güncelleme Var!” penceresi, İndir / Sonraya Bırak, oturum açılışında otomatik denetim |
| Gizlilik | `bananaos-privacy`: Tor ile IP maskeleme, `macchanger` ile MAC rastgeleleştirme, ufw, GNOME proxy (şifreli DNS için isteğe bağlı `stubby`) |
| Arama | GNOME arama + prototipte Hızlı Arama |
| Akıllı tahta | `bananaos-smartboard`: dokunmatik/akıllı tahta algılama, büyük arayüz, ekran klavyesi (GNOME OSK + Onboard), kalibrasyon, `xournalpp`, dokunmatik sürücüler |
| Hız | `zram-tools` (lz4, %50 RAM), `earlyoom`, `preload`, `irqbalance`; squashfs `zstd`; `nowatchdog loglevel=2` ve sessiz açılış parametreleri (`vt.global_cursor_default=0`, `udev.log_level=3`, `logo.nologo`, `consoleblank=0`); gereksiz servis/timer maskeleri; sysctl/modprobe iyileştirmeleri |
| Kurulum | **Calamares** + `calamares-settings-debian`, BananaOS markalaması |
| Açılış ekranı | Plymouth `bananaos` teması (muz sarısı başlık + animasyon) |
| Giriş ekranı | **LightDM + lightdm-gtk-greeter** (`BananaOS-Login` teması, `arkaplan.png`): duvar kağıdı üzerinde koyu yarı saydam yuvarlak kart; içinde **kullanıcı adı listesi** (oluşturulan hesaplar, canlı yedek kullanıcı `banana` ve elle ad yazmak için “Diğer…”) ile **parola** alanı ve “Vazgeç” / “Oturum aç” düğmeleri (avatar yok). Üstte koyu yarı saydam çubuk: solda muz sarısı `bananaos`, ortada saat, sağda dil / erişilebilirlik / güç. Muz sarısı vurgu; boşta kararmaz. İlk açılış hesap kurulumu tamamlandıktan sonra ve normal açılışlarda gelir |
| Hesap / giriş | Canlı ISO'nun ilk açılışında, gerçek kullanıcı yoksa **tam ekran hesap oluşturma** ekranı (`bananaos-setup` oturumu, `bananaos-accounts --first-boot`; ad soyad, kullanıcı adı, parola ×2, hesap türü) gelir; hesap oluşturulunca otomatik giriş kapanır ve LightDM giriş ekranı açılır. Kalıcı canlı oturumda ve kurulu sistemde sonraki açılışlarda giriş ekranı gelir. Masaüstünde **Hesaplar** uygulaması (`bananaos-accounts`) ve Ayarlar → Kullanıcılar ile yerel hesap oluşturma, parola değiştirme, silme; yönetici/standart seçimi (`bananaos-account-helper`, `bananaos-first-boot`) |
| Windows uygulamaları | **Wine 8.0 (32 + 64 bit)** (`wine`, `wine64`, `wine32:i386`, `wine-binfmt`, `fonts-wine`): `.exe` dosyaları çift tıkla (`bananaos-wine.desktop`, `/etc/xdg/mimeapps.list`) ya da terminalden `wine dosya.exe` / çalıştırma izniyle `./dosya.exe` (`/usr/lib/binfmt.d/bananaos-wine.conf`) ile açılır; **Wine Yapılandırması** (`winecfg`) uygulama menüsünde |
| Karşılama | `bananaos-welcome` — GTK3 tabanlı karşılama penceresi; Hesaplar, kurulum, gizlilik ve güncelleme düğmeleri |
| Dil | Türkçe varsayılan, `tr_TR.UTF-8`, Europe/Istanbul |
| Yazı tipleri | Inter (arayüz), JetBrains Mono (kod), Noto Color Emoji |
| Vurgu rengi | Muz sarısı `#F0B429` / `#FFD60A` |

### Kurulu uygulamalar

| Kategori | Uygulamalar |
|---|---|
| Tarayıcı / internet | Firefox ESR (TR), Chromium, Thunderbird (TR), Transmission, Remmina, FileZilla |
| Medya | VLC, Rhythmbox, Celluloid, MPV, Kdenlive, HandBrake, Audacity, OBS Studio, Cheese, Shotwell, yt-dlp |
| Grafik | GIMP, Inkscape, Krita, Blender, Darktable, Scribus |
| Ofis | LibreOffice (Writer/Calc/Impress, TR), Calibre, GNOME Takvim, Kişiler, Haritalar |
| Oyun | AisleRiot, GNOME Sudoku, Mayın Tarlası, Satranç, 2048, Stellarium |
| Geliştirici | Git, Neovim, Python 3 + pip/venv + PyGObject, build-essential, ripgrep, fd, shellcheck |
| Sanallaştırma | GNOME Boxes, Virt-Manager, QEMU |
| Gizlilik | Tor, torsocks, macchanger, WireGuard, OpenVPN, proxychains4, Firejail, BleachBit, Deja Dup, Seahorse, KeePassXC |
| Windows uyumluluğu | Wine 8.0 (32 + 64 bit), Wine Yapılandırması (`winecfg`), `wine-binfmt` + `/usr/lib/binfmt.d/bananaos-wine.conf` (`chmod +x` sonrası `./dosya.exe`) |
| Sistem | GParted, Baobab, Synaptic, Timeshift, Gufw, fwupd, GNOME Extension Manager, Flatpak + GNOME Software |

> Prototipteki **Uygulama Mağazası**, bu paketlerin bir bölümünü görsel olarak listeler;
> gerçek sistemde kurulumlar `apt` ve Flatpak üzerinden yapılır.

> **Bookworm'da bulunmayanlar:** `dash-to-panel` ve `arcmenu` Debian deposunda yoktur;
> ISO derlemesi sırasında `0400-extensions` hook'u bunları `extensions.gnome.org`'dan
> (GNOME 43 sürümü) kurar. `dnscrypt-proxy`, `childsplay` ve `gimp-help-tr` bookworm'da
> bulunmadığı için paket listesinden çıkarıldı.

---

## 4) Depo yapısı

```text
BananaOS/
├── preview/                 # Tarayıcıda çalışan masaüstü prototipi
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── site/                    # Statik tanıtım sitesi (web barındırmaya hazır)
│   ├── index.html           # tanıtım sayfası (indir, ekran görüntüleri, kurulum, SSS)
│   ├── styles.css / app.js
│   ├── assets/              # optimize JPG ekran görüntüleri, logo, OG görseli
│   └── demo/                # prototipin site içi kopyası (Tarayıcıda Dene)
├── branding/
│   ├── logo/                # SVG logo, PNG (256/512) ve kelime markası
│   ├── calamares/           # Kurulum ekranı karşılama görseli
│   └── wallpapers/          # arkaplan.png (varsayılan) + Banana Gecesi / Banana Şafağı (SVG + 2560×1440 PNG)
├── build/
│   ├── Dockerfile           # ISO derleme imajı
│   ├── build-docker.sh      # Docker ile derleme
│   └── live-build/
│       ├── auto/config      # lb config
│       ├── build.sh
│       └── config/
│           ├── package-lists/bananaos.list.chroot
│           ├── hooks/normal/        # 0100 tema, 0200 markalama, 0300 temizlik, 0400 uzantılar, 0500 başarım
│           └── includes.chroot/
│               ├── etc/bananaos/    # version + update.conf
│               ├── etc/dconf/       # masaüstü, görev çubuğu (varsayılan) ve Dock varsayılanları
│               ├── etc/default/     # zramswap, earlyoom
│               ├── etc/sysctl.d/    # hız için çekirdek ayarları
│               ├── etc/xdg/autostart/  # bananaos-updater, bananaos-smartboard
│               ├── etc/xdg/mimeapps.list  # .exe → bananaos-wine.desktop (Wine)
│               ├── etc/lightdm/     # lightdm.conf.d/50-bananaos.conf + lightdm-gtk-greeter.conf
│               ├── etc/calamares/modules/displaymanager.conf  # yalnız LightDM
│               ├── etc/gdm3/        # gdm3 kurulu ama etkin değil (kullanılmaz)
│               ├── etc/systemd/system/  # bananaos-first-boot.service + lightdm/AccountsService drop-in'leri
│               ├── usr/local/bin/   # welcome, accounts, account-helper, first-boot, updater, privacy, shell-mode, smartboard, perf
│               └── usr/share/       # ikonlar (bananaos-start.png), duvar kağıtları (arkaplan.png), .desktop, themes/BananaOS-Login, xsessions/bananaos-setup.desktop
├── docs/
│   ├── BUILD.md             # derleme kılavuzu
│   ├── DESIGN.md            # tasarım sistemi
│   └── screenshots/
└── .github/workflows/build-iso.yml
```

---

## 5) Özelleştirme

**Duvar kağıdı:** Varsayılan duvar kağıdı `branding/wallpapers/arkaplan.png` dosyasıdır
(ISO'da `/usr/share/backgrounds/bananaos/arkaplan.png`). Değiştirmek için
`branding/wallpapers/` içine yeni PNG koy, `build/live-build/config/includes.chroot/usr/share/backgrounds/bananaos/`
altına kopyala ve `build/live-build/config/includes.chroot/etc/dconf/db/local.d/00-bananaos`
içindeki `picture-uri` yollarını güncelle.

**Paket ekle/çıkar:** `config/package-lists/bananaos.list.chroot`.

**Renkler:** `--accent` değişkeni prototipte `preview/styles.css`, gerçek sistemde
`#F0B429` tonları ve WhiteSur tema varyantı üzerinden yönetilir.

**Tema sürümü:** `config/hooks/normal/0100-themes.hook.chroot` WhiteSur GTK/Shell temasını
`2026-09-10` etiketinden (commit `99247ecd219bdc1c7409baff062b4aafcf1102a7`) kurar. İndirme
üç kez denenir; yine başarısız olursa veya beklenen dört varyantın (`WhiteSur-Dark`,
`WhiteSur-Light`, `WhiteSur-Dark-solid`, `WhiteSur-Light-solid`) `gtk-3.0`, `gtk-4.0` ve
`gnome-shell` dosyaları eksikse derleme durdurulur (sessiz Adwaita fallback yok). GNOME Shell
`-i gnome` ile üretilir (Apple logosu yok); dört varyantın üst çubuk etkinlik simgesi
`bananaos-logo.svg` muz logosuyla değiştirilir. İkon teması her zaman dağıtımdan gelen
**Papirus-Dark**'tır (`papirus-icon-theme`); telif riski taşıyan WhiteSur ikonları hiç
indirilmez. libadwaita uygulamaları için `WhiteSur-Dark/gtk-4.0` içeriği
`/etc/skel/.config/gtk-4.0` dizinine kopyalanır (yeni hesaplar ve canlı `banana` kullanıcısı
buradan alır).

**Görev çubuğu / Dock:** Prototipte **Sistem Ayarları → Görev Çubuğu**. Gerçek sistemde
varsayılan olarak Windows tarzı **görev çubuğu** (`dash-to-panel` + `arcmenu`) gelir; başlat
menüsü tuşu `/usr/share/pixmaps/bananaos-start.png` muz simgesidir (Dash to Panel'in kendi
“Uygulamaları göster” düğmesi gizlenir). `bananaos-shell-mode` (GTK) ya da komut satırıyla
macOS tarzı Dock'a geçilir:

```bash
bananaos-shell-mode --mode taskbar --size 48   # Windows tarzı alt panel (varsayılan)
bananaos-shell-mode --mode dock                # macOS tarzı Dock
bananaos-shell-mode --status
```

Dock `dash-to-dock`; görev çubuğu `dash-to-panel` + `arcmenu` ile çalışır. Sistem tepsisi
Debian paketinin UUID'si olan `ubuntu-appindicators@ubuntu.com` ile gelir; kullanıcı teması
`user-theme@gnome-shell-extensions.gcampax.github.com` etkindir. İnce ayar için **Uzantı
Ayarları** düğmesi veya GNOME Extension Manager kullanılır.

**Hesaplar / giriş ekranı:** Giriş ekranı **LightDM + lightdm-gtk-greeter**'dır ve
`BananaOS-Login` temasıyla gelir: `arkaplan.png` duvar kağıdı üzerinde koyu yarı saydam
yuvarlak kart, içinde **kullanıcı adı listesi** (oluşturulan hesaplar, canlı yedek kullanıcı
`banana` ve elle ad yazmak için “Diğer…”) ile **parola** alanı ve “Vazgeç” / “Oturum aç”
düğmeleri vardır (avatar yok: `hide-user-image=true`). Kullanıcı listesi Debian'ın standart
`greeter-hide-users=false` + `greeter-show-manual-login=true` yoluyla açılır; böylece
kullanıcı adı ve parola alanları her koşulda kartta görünür. Üstteki koyu yarı saydam
çubukta solda muz sarısı `bananaos`, ortada saat, sağda dil / erişilebilirlik / güç
göstergeleri bulunur. Giriş ekranı boşta kararmaz/uyumaz (`xserver-command=X -s 0 -dpms`).
Temel ayarlar `/etc/lightdm/lightdm.conf.d/50-bananaos.conf`, görünüm
`/etc/lightdm/lightdm-gtk-greeter.conf` ve
`/usr/share/themes/BananaOS-Login/gtk-3.0/gtk.css` dosyalarındadır. `gdm3` paketi
`gnome-core` bağımlılığı olarak kurulu kalır ama `0200-branding` hook'u
`gdm.service` / `gdm3.service` servislerini maskeleyip devre dışı bırakır;
`display-manager.service` LightDM'ye yönlendirilir.

**İlk açılış (canlı ISO):** `bananaos-first-boot.service` açılışta LightDM'den önce çalışır
ve `/etc/lightdm/lightdm.conf` içindeki otomatik giriş anahtarlarını düzenler. Canlı oturumda
gerçek bir kullanıcı yoksa ve hesap kurulumu henüz tamamlanmadıysa LightDM geçici olarak
`banana` kullanıcısı + `bananaos-setup` oturumuyla otomatik girer; böylece **ilk açılışta tam
ekran hesap oluşturma ekranı** (`bananaos-accounts --first-boot`) gelir. Ekran kapatılamaz;
ad soyad, kullanıcı adı, parola (iki kez) ve hesap türü (Yönetici / Standart) istenir. Hesap
`bananaos-account-helper create` ile oluşturulur; ardından `finish-first-boot` otomatik girişi
kapatır, `banana` için geçici oturum kayıtlarını temizler, `account-setup-done` ve
`first-boot-done` işaretlerini yazar, `accounts-daemon` servisini tazeler ve LightDM'yi
yeniden başlatır; giriş ekranı yeni hesapla gelir. Kalıcı canlı oturumda sonraki açılışlarda
ve **kurulu sistemde** otomatik giriş kapatılır; Calamares'te `banana` dışındaki gerçek bir
kullanıcı için seçilmiş `autologin-user=<kullanıcı>` korunur. Canlı oturumun yedek/acil
girişi giriş ekranında **`banana` / `live`** ile yapılır. Masaüstü duvar kağıdı `arkaplan.png`,
görev çubuğu başlat menüsü muz simgesiyle gelir.

**Xorg DRI2 çökme düzeltmesi (VM'ler):** VMSVGA/vmwgfx gibi 3B hızlandırmasız
ekranlarda DRI2 başlatılamadığında `libva` kullanan bir istemci (GStreamer'ın VA-API
eklentisi ya da VLC'nin VA-API çıkışı) Xorg 21.1.7'yi
`dixGetPrivateAddr: Assertion 'key->initialized' failed` iletisiyle `SIGABRT`'a düşürüyor,
LightDM oturumu kapatıp yeniden açıyordu. `0250-xorg-dri2-fix.hook.chroot` Debian'ın aynı
`xorg-server` kaynağını upstream'deki `a0834009`
(`dri2: Protect against dri2ClientPrivate assertion failures`) yamasıyla yeniden derleyip
kurar; `DRI2Authenticate` ve `DRI2CreateDrawable2` artık DRI2 başlatılmamış ekranlarda
Xorg'u çökertmez. Ayrıca `gstreamer1.0-vaapi` paket listesinden çıkarıldı; VLC, Chromium
gibi diğer istemciler yamalı Xorg ile çalışmaya devam eder.

**Kurulu sistem:** Kurulu sistemde (`boot=live` yok) Calamares'te `banana` dışındaki gerçek
bir kullanıcı için seçilmiş `autologin-user=<kullanıcı>` satırı `bananaos-first-boot`
tarafından korunur (yalnızca bu anahtar kalır). Etkin bir otomatik giriş yoksa otomatik giriş
satırları silinir ve yukarıdaki **LightDM + lightdm-gtk-greeter** giriş ekranı gelir.
`bananaos-first-boot` ayrıca `banana` için geçici `bananaos-setup` oturum kayıtlarını
temizler; `RealName` korunur.

**Windows `.exe` uygulamaları (Wine):** ISO'da Wine 8.0 (32 + 64 bit; `wine`, `wine64`,
`wine32:i386`, `wine-binfmt`, `fonts-wine`) kuruludur. `.exe` dosyaları dosya yöneticisinde
çift tıkla (`bananaos-wine.desktop`, `/etc/xdg/mimeapps.list` içindeki
`application/x-ms-dos-executable` varsayılanı) ya da terminalden `wine dosya.exe` /
çalıştırma izni varsa (`chmod +x dosya.exe`) `./dosya.exe` ile açılır. `./dosya.exe` için
MZ başlığını `/usr/bin/wine` ile çalıştıran systemd binfmt kuralı
`/usr/lib/binfmt.d/bananaos-wine.conf` dosyasındadır (`wine-binfmt` paketinin kendi
`/usr/lib/binfmt.d/wine` dosyası update-binfmts biçiminde olduğundan systemd tarafından
okunmaz). Uygulama menüsündeki **Wine Yapılandırması** (`winecfg`) Windows sürümünü
ayarlar; ilk çalıştırmada `~/.wine` öneki oluşur. 16 bit DOS uygulamaları ve çekirdek
sürücüsü isteyen oyunlar kapsam dışıdır.

Canlı kullanıcı **`banana` / `live`** olarak kalır. Masaüstünde **Hesaplar** uygulaması
(`bananaos-accounts`) ya da **Ayarlar → Kullanıcılar** ile yeni yerel hesap açabilir, parola
değiştirebilir, hesap silebilirsin:

```bash
bananaos-accounts                         # Hesaplar penceresi (sudo -n ya da pkexec ile yetki)
sudo bananaos-account-helper ping         # yardımcı komutlar: create | passwd | delete | finish-first-boot | ping (JSON stdin'den)
```

Yardımcı JSON'u stdin'den okur, tek satır JSON döndürür. Yerel hesap oluşturma
`useradd -m -U` + `chpasswd` ile yapılır; **Yönetici** hesaplar `sudo, adm, …` gruplarına
eklenir. LightDM'yi elle yeniden başlatmak için `sudo systemctl restart lightdm.service`.
Canlı oturumda oluşturulan hesaplar RAM üzerindeki overlay'de tutulur; yeniden başlatınca
kaybolur ve ilk açılış hesap oluşturma ekranı yeniden gelir. Kalıcı hesaplar için BananaOS'u
diske kur.

**Güncelleme deposu:** `etc/bananaos/update.conf` içindeki `REPO` ve `RELEASE_URL`
değerlerini kendi GitHub deponuza göre değiştirin. `bananaos-updater --check` ile
terminalden denetleyebilirsiniz. Yeni sürüm yayınlandığında oturum açılışında
“Yeni Güncelleme Var!” penceresi çıkar.

**Gizlilik:** `bananaos-privacy` uygulaması Tor, macchanger ve ufw
servislerini `pkexec` ile yönetir. Komut satırı durumu: `bananaos-privacy --status`.

**Akıllı tahta modu:** Dokunmatik akıllı tahtalar oturum açılışında otomatik algılanır
(`bananaos-smartboard --apply`). Büyük ekran, büyük imleç, animationsuz arayüz, ekran
klavyesi ve kenetlenen Onboard uygulanır. Elle yönetim:

```bash
bananaos-smartboard --enable      # koşulsuz aç
bananaos-smartboard --disable     # kapat (sonraki açılışlarda da kapalı kalır)
bananaos-smartboard --status      # algılama ve ayar özeti
bananaos-smartboard --calibrate   # dokunmatik kalibrasyonu (Xorg oturumu)
```

Uygulama menüsündeki **Akıllı Tahta Modu** kısayolu da aynı betiği çağırır. Algılama
sırası: `BANANAOS_SMARTBOARD=1` ortam değişkeni, DMI/giriş aygıtı adı (Promethean, Seewo,
eGalax, ILITEK, Weida, dokunmatik, akıllı tahta…), ardından `INPUT_PROP_DIRECT` özellikli
ve fiziksel genişliği ≥ 90 cm olan ekran. Ekran klavyesi için GNOME'un yerleşik OSK'si
birincildir; Onboard uygulama menüsünden açıldığında alt kenara kenetlenir.

**Hız / başarım:** Açılış ve günlük kullanım için zram (lz4, %50 RAM), earlyoom, preload,
irqbalance, `zstd` squashfs sıkıştırması, `nowatchdog loglevel=2` ve açılışta metin
akmasını gizleyen `vt.global_cursor_default=0` / `udev.log_level=3` / `logo.nologo`
çekirdek parametreleri,
sysctl/modprobe ayarları ve maskelenen servisler (NetworkManager-wait-online, apt-daily,
motd-news, ModemManager, cups-browsed, e2scrub_all, man-db) devrededir. Durum özeti:

```bash
bananaos-perf
```

Apt güncelleme zamanlayıcılarını geri açmak isterseniz:
`sudo systemctl unmask apt-daily.timer apt-daily-upgrade.timer motd-news.timer`

---

## 6) Bilinen sınırlar

- **Arayüz / tema (VM'de doğrulanmadı):** macOS esintili görünüm WhiteSur GTK/Shell teması
  (sabit `2026-09-10` etiketi) ile sağlanır; tema kurulamazsa derleme durur, sessiz Adwaita
  fallback yoktur. GNOME Shell `-i gnome` ile üretilir, dört varyantın üst çubuk simgesi
  muz logosudur; Apple'a ait logo/simge kullanılmaz. Varsayılan kabuk düzeni Windows tarzı
  görev çubuğudur (`dash-to-panel` + `arcmenu`, muz simgeli başlat menüsü); Dock
  (`dash-to-dock`) `bananaos-shell-mode` ile seçilir. Duvar kağıdı `arkaplan.png`'dir.
  Tema, görev çubuğu ve duvar kağıdı yeni ISO'da yalnızca dosya/shell düzeyinde doğrulandı;
  gerçek görünüm bir sanal makinede denenmeyi bekliyor.
- **Giriş ekranı LightDM'dir:** GDM 43'ün GNOME Shell greeter'ı 3B hızlandırmasız sanal
  makinelerde siyah ekranda kalabildiği ve sade kullanıcı adı + parola kartı sunmadığı için
  giriş ekranı **LightDM + lightdm-gtk-greeter**'dır. `gdm3` paketi kurulu kalır ama
  `0200-branding` hook'u onu devre dışı bırakır, `gdm.service` / `gdm3.service`
  servislerini maskeler ve `display-manager.service` LightDM'ye yönlendirilir. Canlı ISO'nun
  ilk açılışında LightDM geçici olarak tam ekran hesap oluşturma oturumunu (`bananaos-setup`)
  açar; hesap oluşturulunca giriş ekranı gelir. Önceki ISO'da `greeter-hide-users=true`
  (elle kullanıcı adı yolu) ile giriş ekranında oturum açma alanları görünmüyordu; bu yüzden
  kullanıcı listesi açık standart yola (`greeter-hide-users=false`,
  `greeter-show-manual-login=true`, avatar için `hide-user-image=true`) geçildi.
  `--apt-recommends false` nedeniyle `user-setup` eksik kaldığı için canlı kullanıcı
  (`banana`) oluşmuyordu; paket listesine `user-setup`, `live-tools`, `xwayland` ve
  `xserver-xorg` eklendi. Kurulum ekranı (Calamares) ve disk kurulumu hâlâ bir VM'de
  doğrulanmayı bekliyor.
- **Canlı ilk açılış ve hesaplar:** Canlı ISO'nun ilk açılışında gerçek kullanıcı yoksa
  `bananaos-first-boot.service` LightDM'yi `banana` kullanıcısı + `bananaos-setup` oturumuyla
  otomatik başlatır (`bananaos-accounts --first-boot`: kapatılamayan tam ekran hesap
  oluşturma ekranı; ad soyad, kullanıcı adı, parola ×2, hesap türü). Hesap oluşturulunca
  `bananaos-account-helper finish-first-boot` otomatik girişi kapatır, `account-setup-done`
  ve `first-boot-done` işaretlerini yazar, `accounts-daemon` servisini tazeler ve LightDM'yi
  yeniden başlatır; giriş ekranı yeni hesapla gelir. Sonraki açılışlarda ve kurulu sistemde
  LightDM giriş ekranı gelir; çoklu hesap masaüstündeki **Hesaplar** uygulaması
  (`bananaos-accounts`) ya da Ayarlar → Kullanıcılar ile yönetilir. Canlı oturumun
  yedek/acil girişi `banana` / `live`'dır. **Canlı oturumda oluşturulan hesaplar ve
  `account-setup-done` işareti RAM üzerindeki overlay'de tutulur; diske kurulmamış normal bir
  canlı açılışta yeniden başlatınca kaybolur ve ilk açılış hesap oluşturma ekranı her açılışta
  yeniden gelir.** Kalıcı hesaplar için BananaOS'u diske kurun (Calamares kullanıcıyı diske
  yazar) veya kalıcı canlı oturum kullanın. Bu akış yeni ISO'da sanal makinede
  doğrulanmayı bekliyor.
- **Masaüstü Xorg oturumu açar:** İlk açılış hesap oluşturma oturumu (`bananaos-setup`) ve
  LightDM girişi `user-session=gnome-xorg` ile GNOME 43'ün X11 oturumunu başlatır.
  Sanal makinede ve NVIDIA sürücülerinde belirgin biçimde daha akıcı
  olduğu için bu tercih yapıldı. LightDM yalnızca `/usr/share/xsessions` altındaki X11
  oturumlarını başlatır; `gnome.desktop` da `gnome-xorg.desktop` gibi
  `Exec=/usr/bin/gnome-session` ile Xorg'da açılır, dolayısıyla `user-session=gnome`
  yapmak Wayland'a geçirmez. Wayland oturumu için LightDM yerine GDM'nin yeniden
  etkinleştirilmesi gerekir (`gdm3` paketi kurulu, `0200-branding` hook'u devre dışı bırakır).
- **Görev çubuğu birebir aynı değil:** Prototipteki özel görev çubuğu/başlat menüsü
  tarayıcıda çalışır. Varsayılan Windows tarzı görev çubuğu gerçek GNOME oturumunda
  `dash-to-panel` + `arcmenu` uzantılarıyla (muz simgeli başlat menüsü), alternatif Dock ise
  `dash-to-dock` ile yapılır; görünüm birebir aynı olmayabilir. Uzantı ayarları ISO üzerinde
  açılmadan doğrulanamaz.
- **Güncelleme deposu:** `xshezz/bananaos` deposunda henüz bir Release yayınlanmadığı
  sürece gerçek sistem “güncelleme yok” der; prototip tanıtım amaçlı 1.1 “Cavendish”
  sürümünü gösterir. GitHub API hız sınırına takılırsa sessizce güncelliği korur.
- **Gizlilik araçları donanım ister:** `macchanger`, Tor ve ufw gerçek ağ arayüzünde ve
  polkit yetkisiyle çalışır. Tor, tüm uygulamaları otomatik proxy'lemez; GNOME proxy
  ayarı ve `torsocks` kullanılır. Bu davranış bu depoda canlı test edilmedi.
- **Güvenli önyükleme (Secure Boot):** imzalı değildir; BIOS'ta kapatılmalı veya kendi
  anahtarınla imzalanmalı.
- **Apple varlıkları yok:** SF Pro, macOS duvar kağıtları veya Apple ikonları kullanılmaz.
  "macOS esintili", genel tasarım diline (yarı saydamlık, Dock, trafik ışıkları) bir göndermedir.
- **ISO yerelde derlenmez:** geliştirme ortamı Windows olduğu için derleme GitHub Actions
  (veya Docker/live-build bulunan bir Linux makinesi) üzerinden yapılır. Uzantılar derleme
  sırasında ağdan indirildiği için CI'da internet erişimi gerekir.
- **Prototip ikonları:** arayüzde emoji yok; tüm uygulama simgeleri özgün, elle çizilmiş
  inline SVG vektörlerdir (Apple'ın Finder/Safari/Photos gibi simgeleri kullanılmaz).
  Gerçek sistemde dağıtımın özgür **Papirus-Dark** ikon teması kullanılır; WhiteSur ikon
  teması telif gerekçesiyle kurulmaz, yalnızca GPL-3.0 WhiteSur GTK/Shell teması kalır.
- **Akıllı tahta algılama:** Masaüstünde otomatik algılama DMI/aygıt adına ve ekran
  boyutuna dayanır; egzotik bir tahtada tetiklenmezse `bananaos-smartboard --enable`
  veya `BANANAOS_SMARTBOARD=1` kullanılabilir. Kalibrasyon yalnızca Xorg oturumunda çalışır.
- **Hız ayarları canlı test bekliyor:** zram/earlyoom/preload/irqbalance ve servis
  maskeleri yeni ISO'da derlenir; gerçek açılış süresi ölçümü bu depoda yapılmadı.

---

## 7) Yol haritası

- [x] Calamares ile disk kurulumu (markalama + masaüstü kısayolu)
- [x] Emoji yerine SVG ikon seti + muz logosu
- [x] Geniş uygulama seti (Firefox, GIMP, VLC, OBS, Flatpak…)
- [x] Varsayılan Windows tarzı görev çubuğu (muz simgeli başlat menüsü) + alternatif macOS tarzı Dock (prototip ve GNOME uzantıları)
- [x] GitHub Releases güncelleme bildirimi ve `bananaos-updater`
- [x] IP/MAC maskeleme ve gizlilik merkezi (`bananaos-privacy`)
- [x] Telif temizliği: özgün SVG ikon seti + Papirus-Dark; WhiteSur `-i gnome` + muz logosu (Apple simgesi yok)
- [x] Akıllı tahta modu: dokunmatik algılama, ekran klavyesi, kalibrasyon (`bananaos-smartboard`)
- [x] Hız katmanı: zram, earlyoom, preload, irqbalance, zstd squashfs, servis maskeleri
- [x] Canlı ISO'da ilk açılışta tam ekran hesap oluşturma + LightDM giriş ekranı + çoklu hesap yönetimi (Hesaplar uygulaması, `bananaos-account-helper`)
- [x] Windows `.exe` desteği: Wine 8.0 (32 + 64 bit), çift tıkla açma ve `wine-binfmt` ile terminalden çalıştırma
- [ ] Secure Boot imzalama
- [ ] BananaOS Mağaza arka ucu (apt + Flatpak API)
- [ ] Dinamik duvar kağıtları (saate göre gece/şafak)
- [ ] ARM64 imajı (Raspberry Pi / Apple Silicon VM)

## Lisans

Kod: **GPL-3.0-or-later** · Görseller: **CC BY-SA 4.0**
Debian, GNOME, WhiteSur ve Papirus kendi lisanslarına tabidir. Apple, macOS ve ilgili markalar
Apple Inc.'e aittir; bu proje bağımsızdır ve Apple'a ait görsel varlık içermez.
