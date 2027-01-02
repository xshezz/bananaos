# BananaOS — Derleme Kılavuzu

ISO, [live-build](https://salsa.debian.org/live-team/live-build) ile Debian 12 (bookworm)
üzerine kurulur. Sonuç: BIOS + UEFI önyüklenebilir hibrit ISO.

## Gereksinimler

| | |
|---|---|
| İşletim sistemi | Debian 12 / Ubuntu 22.04+ / WSL2 / Docker |
| Disk | ~15 GB boş alan (ara dosyalar dahil) |
| RAM | 4 GB+ |
| Süre | 20–60 dk (ilk derleme; önbellekli sonraki derlemeler daha hızlı) |
| Ağ | Tema hook'u GitHub'dan WhiteSur GTK/Shell (`2026-09-10`) indirir (zorunlu; başarısız olursa derleme durur); ikonlar Papirus-Dark paketinden gelir, `dash-to-panel`/`arcmenu` uzantıları `extensions.gnome.org`'dan indirilir |

> Windows'ta doğrudan derleme yoktur. Docker veya GitHub Actions kullan.

## Yöntem A — Docker (önerilen)

```bash
bash build/build-docker.sh
```

Ne yapar:
1. `build/Dockerfile` ile `debian:bookworm` tabanlı bir imaj hazırlar.
2. Konteyneri `--privileged` çalıştırır (live-build loop aygıtı ve mount kullanır).
3. ISO'yu `dist/` klasörüne bırakır.

Docker Desktop'ta "WSL 2 based engine" açık olmalı. Linux'ta `sudo` gerekmez,
kullanıcının `docker` grubunda olması yeterlidir.

## Yöntem B — Debian/Ubuntu makinesi

```bash
sudo apt update
sudo apt install -y live-build git ca-certificates xz-utils
cd build/live-build
sudo bash build.sh
```

Temizlik:

```bash
sudo bash build.sh clean
```

## Yöntem C — GitHub Actions

`.github/workflows/build-iso.yml`:

- `workflow_dispatch` ile elle,
- `v*` etiketiyle otomatik,
- `build/**` değişikliklerinde PR kontrolü olarak çalışır.

Derleme `debian:bookworm` konteynerinde, `--privileged` ile yapılır. ISO
`bananaos-iso` artifact'ı olarak 14 gün saklanır; tag push'unda Release'e eklenir.

## Çıktı

```text
dist/bananaos-amd64.hybrid.iso
```

Doğrulama:

```bash
sha256sum dist/bananaos-*.iso
```

## USB'ye yazma

```bash
# Linux / macOS
sudo dd if=dist/bananaos-amd64.hybrid.iso of=/dev/sdX bs=8M status=progress oflag=sync

# Windows
# Rufus veya balenaEtcher → ISO seç → yaz
```

> `/dev/sdX` gerçekten USB belleğin olmalı. `lsblk` ile kontrol et.

## Kurulum ekranı (Calamares)

ISO, canlı masaüstüyle birlikte **Calamares** kurulum sihirbazını içerir:

| Bileşen | Yol |
|---|---|
| Markalama | `config/includes.chroot/etc/calamares/branding/bananaos/` |
| Marka tanımı | `branding.desc`, `stylesheet.qss`, `logo.png`, `welcome.png` |
| Masaüstü kısayolu | `/usr/share/applications/bananaos-install.desktop` (`pkexec calamares`) |
| Varsayılan marka seçimi | `0200-branding.hook.chroot` → `settings.conf` içinde `branding: bananaos` |
| Karşılama düğmesi | `bananaos-welcome` → **Sistemi Kur** |

Canlı oturumda kurulumu başlatmak için:

1. Masaüstündeki **Sistem Kur** simgesine (görev çubuğu sık kullanılanları) tıkla.
2. Ya da **Hoş Geldiniz → Sistemi Kur**.
3. Ya da terminalde `pkexec calamares`.

Kurulum modülleri Debian'ın `calamares-settings-debian` paketinden gelir; bölümleme,
kullanıcı oluşturma, GRUB (UEFI + Legacy) ve dil ayarları bu paket tarafından yönetilir.
BananaOS yalnızca marka görsellerini, renkleri ve ürün metinlerini değiştirir.

> Kurulum akışı prototipte (`preview/#installer`) birebir canlandırılır. Gerçek ISO
> üzerinde Calamares'in açılması bu depoda test edilmedi; ilk denemeyi bir sanal makinede
> (boş disk) yapman önerilir.

## Görev çubuğu, Dock ve kabuk düzeni

Alt çubuk iki düzenden birine ayarlanabilir:

| Düzen | Uzantılar | Varsayılan |
|---|---|---|
| **Görev çubuğu** (Windows tarzı) | `dash-to-panel` + `arcmenu` | ✅ |
| **Dock** (macOS tarzı) | `dash-to-dock` | — |

Varsayılan görev çubuğunun başlat menüsü düğmesi ArcMenu'nün özel muz simgesidir
(`/usr/share/pixmaps/bananaos-start.png`, 30 px); Dash to Panel'in kendi “Uygulamaları
göster” düğmesi `panel-element-positions` ayarıyla gizlenir.

Geçiş ve ince ayar `bananaos-shell-mode` aracıyla yapılır (GTK arayüzü ve komut satırı):

```bash
bananaos-shell-mode --mode taskbar --size 48   # Windows tarzı alt panel (varsayılan)
bananaos-shell-mode --mode dock                # macOS tarzı Dock
bananaos-shell-mode --status                   # mevcut mod ve eklentiler
```

`00-bananaos` dconf varsayılanı etkin uzantıları şöyle ayarlar:
`dash-to-panel@jderose9.github.com`, `arcmenu@arcmenu.com`,
`ubuntu-appindicators@ubuntu.com` (Debian'ın `gnome-shell-extension-appindicator`
paketinin sistem tepsisi UUID'si) ve `user-theme@gnome-shell-extensions.gcampax.github.com`.
ArcMenu ayarları: `menu-layout='Windows'`, `menu-button-icon='Custom_Icon'`,
`custom-menu-button-icon='/usr/share/pixmaps/bananaos-start.png'`,
`custom-menu-button-icon-size=30.0`, `menu-button-appearance='Icon'`. `bananaos-shell-mode`
mod değiştirirken aynı ArcMenu ve Dash to Panel ayarlarını yazar; eski/yanlış
`appindicatorsupport@rgcjonas.gmail.com` UUID'sini listeden temizler; mod algılanamazsa
varsayılan olarak `dock` döner.

İlgili dosyalar:

| Dosya | İşlev |
|---|---|
| `usr/local/bin/bananaos-shell-mode` | Dock/görev çubuğu geçişi, panel boyutu |
| `etc/dconf/db/local.d/00-bananaos` | `enabled-extensions` (varsayılan görev çubuğu), `dash-to-dock`, `dash-to-panel`, `arcmenu` varsayılanları |
| `usr/share/pixmaps/bananaos-start.png` | Görev çubuğu başlat menüsü muz simgesi |
| `usr/share/applications/bananaos-shell-mode.desktop` | Uygulama menüsü girişi |
| `config/hooks/normal/0400-extensions.hook.chroot` | `dash-to-panel` + `arcmenu`'yü derleme sırasında `extensions.gnome.org`'dan kurar |

Bu iki uzantı Debian 12 deposunda **yoktur**; hook, GNOME 43 ile uyumlu sürümü indirip
`/usr/share/gnome-shell/extensions/` altına açar. Ağ erişimi yoksa hook uyarı verip
derlemeyi sürdürür (o durumda `bananaos-shell-mode --mode dock` ile Dock'a geçilebilir).
`user-theme` uzantısı ayrı paket değildir; `gnome-shell-extensions` paketiyle birlikte gelir.

Panelin birebir görünümü `dash-to-panel`/`arcmenu` sürümüne bağlıdır; GNOME **Uzantı
Ayarları** veya `gnome-extensions prefs dash-to-panel@jderose9.github.com` ile değiştirilir.

## Güncelleme denetimi (GitHub Releases)

`bananaos-updater`, GitHub Releases API'sinden en son sürümü okur ve mevcut sürümden
yeniyse “Yeni Güncelleme Var!” penceresini gösterir.

| Dosya | İşlev |
|---|---|
| `usr/local/bin/bananaos-updater` | GTK3 denetleyici (`--check`, `--autostart`) |
| `etc/bananaos/version` | Mevcut sürüm (`1.0 Plantain`) |
| `etc/bananaos/update.conf` | `REPO`, `CHANNEL`, `RELEASE_URL` |
| `etc/xdg/autostart/bananaos-updater.desktop` | Oturum açılışında otomatik denetim |
| `usr/share/applications/bananaos-updater.desktop` | Uygulama menüsü girişi |

Depoyu değiştirmek için `update.conf` içindeki `REPO` ve `RELEASE_URL` değerlerini kendi
GitHub deponuza göre düzenleyin. Örnek:

```ini
REPO="kullanici/bananaos"
RELEASE_URL="https://github.com/kullanici/bananaos/releases"
```

GitHub'a `v1.1` gibi bir tag ile Release yayınladığınızda, bir sonraki oturum açılışında
(veya `bananaos-updater` çalıştırıldığında) güncelleme penceresi görünür. “Sonraya Bırak”
`~/.config/bananaos/update-postponed` dosyasına yazar ve bir sonraki denetime kadar
pencereyi gizler. Güncelleme yoksa API hız sınırı / ağ hatası sessizce yutulur.

## Gizlilik araçları (IP / MAC maskeleme)

`bananaos-privacy`, aşağıdaki servisleri `pkexec` (polkit) ile yönetir:

| Katman | Araç | Komut |
|---|---|---|
| IP maskeleme | Tor + GNOME proxy | `systemctl start tor`, `gsettings set org.gnome.system.proxy mode manual` |
| MAC rastgeleleştirme | `macchanger` | `macchanger -r <iface>` |
| Şifreli DNS (isteğe bağlı) | `stubby` (DNS-over-TLS) | `systemctl start stubby` |
| Güvenlik duvarı | `ufw` | `ufw --force enable` |

```bash
bananaos-privacy            # GTK arayüzü
bananaos-privacy --status   # arayüz, MAC, çıkış IP'si ve servis durumu
```

İlgili dosyalar:

| Dosya | İşlev |
|---|---|
| `usr/local/bin/bananaos-privacy` | GTK3 gizlilik merkezi + `--status` |
| `usr/share/applications/bananaos-privacy.desktop` | Uygulama menüsü girişi |
| `config/package-lists/bananaos.list.chroot` | `tor`, `torsocks`, `macchanger`, `wireguard-tools`, `openvpn`, `proxychains4`, `firejail`, `bleachbit` |

> `dnscrypt-proxy` Debian 12'de bulunmadığı için paket listesinde yoktur; şifreli DNS
> istenirse `apt install stubby` ile DNS-over-TLS kullanılabilir.

> **Sınırlar:** Tor tüm uygulamaları otomatik proxy'lemez; GNOME proxy ayarı ve `torsocks`
> kullanılır. `macchanger` gerçek ağ arayüzünü ve root yetkisini gerektirir; Wi-Fi sürücüsü
> MAC değişimini desteklemiyorsa başarısız olabilir. Bu araçlar ISO üzerinde canlı test
> edilmedi.

## Akıllı tahta modu

`bananaos-smartboard`, dokunmatik akıllı tahtaları algılar ve oturum açılışında uyumlu
ayarları uygular (otomatik başlangıç: `etc/xdg/autostart/bananaos-smartboard.desktop`).

| Bileşen | Görev |
|---|---|
| `usr/local/bin/bananaos-smartboard` | Algılama + ayar + kalibrasyon (`--apply`, `--enable`, `--disable`, `--status`, `--calibrate`) |
| `etc/xdg/autostart/bananaos-smartboard.desktop` | Oturum açılışında `--apply` |
| `usr/share/applications/bananaos-smartboard.desktop` | Uygulama menüsünde **Akıllı Tahta Modu** |
| `etc/modules-load.d/bananaos-smartboard.conf` | `hid_multitouch`, `usbtouchscreen` |
| `package-lists/bananaos.list.chroot` | `onboard`, `xournalpp`, `xinput`, `xinput-calibrator`, `libinput-tools`, `evtest`, `python3-evdev`, Xorg giriş sürücüleri |

Algılama sırası:

1. `BANANAOS_SMARTBOARD=1` (aç) / `=0` (kapat) ortam değişkeni.
2. DMI veya giriş aygıtı adında akıllı tahta anahtar kelimeleri: `smartboard`,
   `promethean`, `mimio`, `seewo`, `iqboard`, `etkileşimli`, `akıllı tahta`,
   `dokunmatik`, `egalax`, `ilitek`, `weida`, `microtouch`, `penmount`, `elo touch`.
3. `INPUT_PROP_DIRECT` özellikli giriş aygıtı **ve** `xrandr` ile ölçülen fiziksel ekran
   genişliği ≥ 900 mm (büyük dokunmatik ekran).

Etkin modda uygulanan ayarlar: animasyonlar ve köşe tetikleyicileri kapalı,
`text-scaling-factor=1.15`, `cursor-size=34`, ekran kararma/kilidi kapalı,
`screen-keyboard-enabled=true` (GNOME yerleşik ekran klavyesi), Onboard otomatik
açılmaz ve açıldığında alt kenara kenetlenir; kullanıcı oturumunda tracker/localsearch
servisleri maskelenir. `--disable` bu ayarları varsayılana döndürür ve
`~/.config/bananaos/smartboard-mode` dosyasına `off` yazarak sonraki açılışlarda
otomatik etkinleşmeyi engeller; `--enable` yeniden açar.

Kalibrasyon `xinput_calibrator` ile Xorg oturumunda yapılır (Wayland'da desteklenmez;
BananaOS masaüstü zaten LightDM üzerinden `gnome-xorg` X11 oturumuyla açılır).

## Hız / başarım katmanı

| Bileşen | Ne yapar |
|---|---|
| `zram-tools` (`etc/default/zramswap`) | RAM'in %50'sini lz4 ile sıkıştırılmış takas olarak kullanır |
| `earlyoom` (`etc/default/earlyoom`) | Bellek %5'in altına düşünce donmayı önlemek için önce tarayıcı/ofis süreçlerini sonlandırır; masaüstünü korur |
| `preload` | Sık kullanılan uygulamaların sayfalarını önbelleğe alır (sysv-init üzerinden etkin) |
| `irqbalance` | Donanım kesmelerini çekirdeklere dağıtır |
| `etc/sysctl.d/99-bananaos-performance.conf` | `vm.swappiness=100`, `vm.vfs_cache_pressure=60`, kirli sayfa eşikleri |
| `etc/modprobe.d/bananaos-performance.conf` | `pcspkr`, `snd_pcsp`, `floppy` kara listesi |
| `auto/config` | Squashfs `zstd`, sessiz açılış cmdline'ı (`nowatchdog loglevel=2 vt.global_cursor_default=0 udev.log_level=3 logo.nologo consoleblank=0`) |
| `0500-performance.hook.chroot` | Servisleri etkinleştirir ve aşağıdaki servis/timer'ları maskeler |

Maskelenen servisler: `NetworkManager-wait-online.service`,
`systemd-networkd-wait-online.service`, `apt-daily.service`, `apt-daily.timer`,
`apt-daily-upgrade.service`, `apt-daily-upgrade.timer`, `motd-news.service`,
`motd-news.timer`, `ModemManager.service`, `cups-browsed.service`, `e2scrub_all.timer`,
`man-db.timer`. Apt güncelleme zamanlayıcıları güvenlik güncellemelerini otomatik
indirmediği için gerekirse `sudo systemctl unmask apt-daily.timer apt-daily-upgrade.timer
motd-news.timer` ile geri açılabilir.

Durum özeti (salt okunur):

```bash
bananaos-perf
```

Animasyonlar normal masaüstünde açık kalır; yalnızca sanal makine (`bananaos-vm-tweaks`)
ve akıllı tahta modunda kapatılır.

## Sanal makinede deneme

```bash
qemu-system-x86_64 -enable-kvm -m 4096 -smp 2 \
  -cdrom dist/bananaos-amd64.hybrid.iso -boot d
```

VirtualBox: yeni makine → 4 GB RAM, 20 GB disk → ISO'yu bağla → EFI açık/kapalı iki kez dene.

## Yapılandırma dosyaları

| Dosya | İşlev |
|---|---|
| `auto/config` | `lb config` parametreleri (dağıtım, mimari, ISO adı, boot parametreleri) |
| `config/package-lists/bananaos.list.chroot` | Kurulacak paketler (`gstreamer1.0-vaapi` bilinçli olarak yoktur: DRI2 başlatılamayan ekranlarda Xorg'u çökerten VA-API/GStreamer taramasını önler). Windows `.exe` desteği için `wine`, `wine64`, `wine32:i386` (chroot'ta `i386` yabancı mimarisini etkinleştirir), `wine-binfmt` ve `fonts-wine` içerir; systemd için asıl binfmt kuralı `usr/lib/binfmt.d/bananaos-wine.conf` dosyasındadır (`wine-binfmt` paketinin `/usr/lib/binfmt.d/wine` dosyası update-binfmts biçimindedir, systemd-binfmt okumaz) |
| `config/includes.chroot/` | Kök dosya sistemine kopyalanan dosyalar |
| `config/hooks/normal/0100-themes.hook.chroot` | WhiteSur GTK/Shell (`2026-09-10` etiketi; `-i gnome` + muz logosu, hata derlemeyi durdurur) + GTK varsayılanları + `/etc/skel/.config/gtk-4.0`; ikon teması Papirus-Dark |
| `config/hooks/normal/0200-branding.hook.chroot` | dconf, Plymouth, **LightDM giriş ekranı** (gdm3 devre dışı), Calamares markası, servisler |
| `config/hooks/normal/0250-xorg-dri2-fix.hook.chroot` | Xorg DRI2 assert çökmesini kapatmak için `xorg-server` kaynağını `usr/local/share/bananaos/xorg-dri2-assert.patch` (upstream `a0834009`) ile yeniden derler, `xserver-xorg-core` paketini kurar, derleme bağımlılıklarını ve geçici kaynak klasörünü temizler; `0300-cleanup`'tan önce çalışır |
| `config/hooks/normal/0300-cleanup.hook.chroot` | Boyut temizliği |
| `config/hooks/normal/0400-extensions.hook.chroot` | `dash-to-panel` + `arcmenu` uzantıları |
| `config/hooks/normal/0500-performance.hook.chroot` | zram/earlyoom/preload/irqbalance + servis maskeleri |
| `config/includes.chroot/etc/dconf/db/local.d/00-bananaos` | Masaüstü, duvar kağıdı (`arkaplan.png`), görev çubuğu (varsayılan: Dash to Panel + ArcMenu muz simgesi) ve Dock varsayılanları |
| `config/includes.chroot/etc/calamares/branding/bananaos/` | Kurulum ekranı markalaması |
| `config/includes.chroot/usr/share/applications/bananaos-install.desktop` | Kurulum kısayolu |
| `config/includes.chroot/usr/local/bin/bananaos-shell-mode` | Dock ↔ görev çubuğu geçişi (ArcMenu muz simgesi ve DTP başlat düğmesi gizleme dahil) |
| `config/includes.chroot/usr/share/pixmaps/bananaos-start.png` | Görev çubuğu başlat menüsü muz simgesi (512×512) |
| `config/includes.chroot/usr/share/backgrounds/bananaos/arkaplan.png` | Varsayılan duvar kağıdı (siyah `BANANAOS`) |
| `config/includes.chroot/usr/local/bin/bananaos-updater` | GitHub Releases güncelleme denetimi |
| `config/includes.chroot/usr/local/bin/bananaos-privacy` | IP/MAC maskeleme ve güvenlik |
| `config/includes.chroot/usr/local/bin/bananaos-smartboard` | Akıllı tahta algılama ve dokunmatik mod |
| `config/includes.chroot/usr/local/bin/bananaos-perf` | Hız/başarım durum özeti (salt okunur) |
| `config/includes.chroot/usr/local/bin/bananaos-accounts` | Masaüstü **Hesaplar** uygulaması (yerel hesap oluşturma, parola değiştirme, silme) ve `--first-boot` ile **ilk açılışta tam ekran hesap oluşturma** ekranı (ad soyad, kullanıcı adı, parola ×2, hesap türü; kapatılamaz) |
| `config/includes.chroot/usr/local/bin/bananaos-account-helper` | Root yardımcı: `create`, `passwd`, `delete`, `finish-first-boot`, `ping` (JSON stdin/stdout) |
| `config/includes.chroot/usr/share/xsessions/bananaos-setup.desktop` | İlk açılış hesap oluşturma X oturumu (`Exec=/usr/local/bin/bananaos-accounts --first-boot`, `NoDisplay=true`) |
| `config/includes.chroot/usr/local/bin/bananaos-first-boot` | İlk açılış / giriş hazırlığı: canlıda gerçek kullanıcı yoksa ve kurulum yapılmadıysa `/etc/lightdm/lightdm.conf` içinde `banana` + `bananaos-setup` otomatik girişini hazırlar (tam ekran hesap oluşturma); normal açılışta autologin anahtarlarını temizler, kurulu sistemde Calamares'in gerçek kullanıcı tercihini korur, `banana` oturum kayıtlarını temizler |
| `config/includes.chroot/etc/lightdm/lightdm.conf.d/50-bananaos.conf` | LightDM temel ayarları: `greeter-session=lightdm-gtk-greeter`, `user-session=gnome-xorg`, `greeter-hide-users=false`, `greeter-show-manual-login=true`, misafir/uzak giriş kapalı, `logind-check-graphical=false`, `xserver-command=X -s 0 -dpms` |
| `config/includes.chroot/etc/lightdm/lightdm-gtk-greeter.conf` | Greeter: `BananaOS-Login` teması, duvar kağıdı `arkaplan.png`, `hide-user-image=true`, üst çubuk göstergeleri (host, saat, dil, erişilebilirlik, güç) |
| `config/includes.chroot/usr/share/themes/BananaOS-Login/gtk-3.0/gtk.css` | Greeter teması: koyu yarı saydam yuvarlak kart, kullanıcı adı listesi + parola alanı, “Vazgeç” / “Oturum aç”, muz sarısı üst çubuk |
| `config/includes.chroot/etc/calamares/modules/displaymanager.conf` | Calamares yalnızca LightDM'yi yapılandırır (`lightdm.conf` içindeki `user-session` / `greeter-session` / `autologin-user` satırlarını günceller; gdm3'e dokunmaz) |
| `config/includes.chroot/etc/X11/xorg.conf.d/10-bananaos-no-blank.conf` | Xorg DPMS/ekran kararması kapalı (LightDM giriş ekranı dahil) |
| `config/includes.chroot/usr/local/share/bananaos/xorg-dri2-assert.patch` | Upstream Xorg DRI2 assert düzeltmesi (`a0834009`); `0250-xorg-dri2-fix` hook'u bunu `xorg-server` kaynağının `debian/patches/` klasörüne ekleyip yeniden derler |
| `config/includes.chroot/etc/systemd/system/bananaos-first-boot.service` + `*.service.d/` | İlk açılış / giriş hazırlığı servisi ve LightDM/display-manager/AccountsService sıralama drop-in'leri |
| `config/includes.chroot/etc/gdm3/daemon.conf` + `greeter.dconf-defaults` | gdm3 kurulu ama **etkin değil** (0200 hook'u gdm'yi devre dışı bırakır, `display-manager.service` → LightDM); bu dosyalar kullanılmaz |
| `config/includes.chroot/usr/share/applications/bananaos-accounts.desktop` | Masaüstü **Hesaplar** kısayolu (favorilerde) |
| `config/includes.chroot/etc/default/zramswap` | zram algoritması ve boyutu |
| `config/includes.chroot/etc/default/earlyoom` | Bellek darlığı koruması |
| `config/includes.chroot/etc/sysctl.d/99-bananaos-performance.conf` | Çekirdek bellek ayarları |
| `config/includes.chroot/etc/bananaos/` | `version` + `update.conf` |
| `config/includes.chroot/etc/xdg/autostart/bananaos-updater.desktop` | Açılışta güncelleme denetimi |
| `config/includes.chroot/etc/xdg/autostart/bananaos-smartboard.desktop` | Açılışta akıllı tahta algılama |
| `config/includes.chroot/usr/share/applications/bananaos-wine.desktop` | `.exe` için varsayılan Wine işleyicisi (`Exec=wine %f`, `NoDisplay=true`) |
| `config/includes.chroot/usr/share/applications/bananaos-winecfg.desktop` | Uygulama menüsünde **Wine Yapılandırması** (`winecfg`) |
| `config/includes.chroot/etc/xdg/mimeapps.list` | `application/x-ms-dos-executable` → `bananaos-wine.desktop` (çift tıkla açma) |
| `config/includes.chroot/usr/lib/binfmt.d/bananaos-wine.conf` | systemd-binfmt kuralı (`:wine:M::MZ::/usr/bin/wine:`); `MZ` başlıklı `.exe` dosyalarını `/usr/bin/wine` ile çalıştırır, çalıştırma izni olan `./dosya.exe` biçiminde terminalden açmayı sağlar (kayıt `/proc/sys/fs/binfmt_misc/wine`) |

## Önyükleme parametreleri

`auto/config` içinde:

```text
boot=live components quiet splash nowatchdog loglevel=2
vt.global_cursor_default=0 udev.log_level=3 rd.udev.log_level=3 logo.nologo noautologin consoleblank=0
locales=tr_TR.UTF-8,en_US.UTF-8
keyboard-layouts=tr,us
timezone=Europe/Istanbul
username=banana hostname=bananaos
```

`nowatchdog` çekirdek watchdog zamanlayıcısını kapatır. `loglevel=2` konsolda yalnızca
kritik ve acil mesajları bırakır; `KERN_ERR` düzeyindeki zararsız sürücü hataları da
(ör. VirtualBox VMSVGA'da `vmwgfx *ERROR* Failed to send host log message`) gizlenir.
`vt.global_cursor_default=0` metin konsolundaki yanıp sönen imleci gizler,
`udev.log_level=3` / `rd.udev.log_level=3` udev günlüklerini susturur, `logo.nologo`
açılış logosunu kaldırır, `consoleblank=0` metin konsolunun kararmasını engeller. Tüm
çekirdek günlüğü her zaman `dmesg` / `journalctl -k` ile okunabilir. Plymouth teması
(`bananaos`) initramfs'e `0200-branding.hook.chroot` içindeki `update-initramfs -u -k all`
ile girer; bu parametrelerle açılış sırasında
siyah ekranda komut/yazı akması engellenir. Squashfs sıkıştırması
`--chroot-squashfs-compression-type zstd` ile ayarlanır (daha hızlı açılış, daha küçük
görüntü). `--compression xz` yalnızca kaynak arşivini etkiler; squashfs'i değiştirmez.

`noautologin`, `live-config`'in LightDM'ye (ve konsol getty'lerine) otomatik giriş enjekte
etmesini engeller. Görüntü yöneticisi **LightDM**'dir: `config/package-lists/bananaos.list.chroot`
`lightdm` + `lightdm-gtk-greeter` paketlerini kurar; `0200-branding` hook'u `gdm.service` /
`gdm3.service` servislerini devre dışı bırakır, `lightdm.service`'i etkinleştirir,
`/etc/systemd/system/display-manager.service` bağlantısını `/lib/systemd/system/lightdm.service`'e
çevirir ve `/etc/X11/default-display-manager` dosyasına `/usr/sbin/lightdm` yazar. `gnome-core`
bağımlılığı olarak gelen `gdm3` paketi kurulu kalır ama çalışmaz. Debian'ın `lightdm`
paketi `/etc/lightdm/lightdm.conf` dosyasını gönderir (tüm anahtarları yorumludur,
`[Seat:*]` bölümü dosyanın ortasındadır); `bananaos-first-boot` autologin anahtarlarını bu
dosyanın `[Seat:*]` bölümünde düzenler, dosya yoksa oluşturur. Temel ayarlar
`/etc/lightdm/lightdm.conf.d/50-bananaos.conf` drop-in'indedir (LightDM önce `.conf.d`
dosyalarını, **en son** `/etc/lightdm/lightdm.conf` dosyasını okur; bu yüzden ana dosyadaki
bir anahtar drop-in'deki aynı anahtarı ezer). Açılışta LightDM'den önce çalışan
`bananaos-first-boot.service` (`bananaos-first-boot`, `Before=lightdm.service
display-manager.service`) şu kararı verir:

- **Canlı ilk açılış (`boot=live`, gerçek kullanıcı yok, `account-setup-done` yok):**
  `configure_setup_session` çalışır. `/etc/lightdm/lightdm.conf` `[Seat:*]` bölümüne
  `autologin-user=banana`, `autologin-user-timeout=0`, `autologin-session=bananaos-setup`
  yazılır. `/var/lib/AccountsService/users/banana` içine `RealName=banana` ile birlikte
  `XSession=bananaos-setup`, `Session=bananaos-setup`, `SessionType=x11`; `/home/banana/.dmrc`
  içine `Session=bananaos-setup` yazılır; `/run/bananaos/account-setup-pending` oluşturulur
  ve varsa `account-setup-done` silinir. LightDM `bananaos-setup` X oturumunu açar
  (`/usr/share/xsessions/bananaos-setup.desktop` → `bananaos-accounts --first-boot`):
  kapatılamayan tam ekran hesap oluşturma ekranı (ad soyad, kullanıcı adı, parola ×2,
  hesap türü). Pencere ekran boyutuna göre açılır; logo GdkPixbuf ile 72 piksele
  ölçeklenir ve form küçük ekranlarda dikey kaydırılabilir (pencere yöneticisi olmayan
  `bananaos-setup` oturumunda alt alanlara erişim için). **Hesabı Oluştur ve Devam Et**
  `bananaos-account-helper create` çağırır,
  ardından `finish-first-boot` otomatik giriş satırlarını siler, `banana` oturum
  kayıtlarını temizler (RealName korunur), `/var/lib/bananaos/account-setup-done` ve
  `first-boot-done` işaretlerini yazar, `accounts-daemon.service` servisini tazeler ve
  `systemd-run --on-active=1 /bin/systemctl restart lightdm.service` ile LightDM'yi
  yeniden başlatır; giriş ekranı yeni hesapla gelir.
- **Kalıcı canlı oturum / gerçek kullanıcı zaten var:** etkin `autologin-user`,
  `autologin-user-timeout` ve `autologin-session` satırları silinir; `banana` oturum
  kayıtları ve bekleyen kurulum işareti temizlenir, `account-setup-done` yazılır. LightDM
  giriş ekranı gelir; canlı oturuma `banana` / `live` (veya oluşturulmuş bir hesapla)
  girilir. Yeni hesaplar masaüstündeki **Hesaplar** uygulamasından oluşturulur.
- **Kurulu sistem (`boot=live` yok):** Calamares'te `banana` dışındaki gerçek bir kullanıcı
  için seçilmiş `autologin-user=<kullanıcı>` korunur (`autologin-user-timeout` /
  `autologin-session` satırları temizlenir). Etkin bir otomatik giriş yoksa ana dosyadaki
  otomatik giriş satırları temizlenir ve normal LightDM giriş ekranı gösterilir.
- **Oturum kaydı temizliği:** `/var/lib/AccountsService/users/banana` içindeki `XSession`,
  `Session`, `SessionType` anahtarları, `~/.dmrc` içindeki `Session=bananaos-setup` satırı
  (dosya silinir) ve `/run/bananaos/account-setup-pending` işareti kaldırılır; `RealName`
  korunur.

Canlıda `bananaos-first-boot` `/var/lib/bananaos/first-boot-done` işaretini yazar; canlı
oturumda `/var/lib/bananaos` RAM üzerindeki overlay'de olduğu için işaret kalıcı değildir,
servis her açılışta yeniden çalışır. `finish-first-boot` hesap oluşturulduktan sonra
`account-setup-done` işaretini de yazdığı için kalıcı canlı oturumda (veya gerçek kullanıcı
varsa) kurulum ekranı bir daha açılmaz. Diske kurulmamış normal bir canlı açılışta hesaplar
ve bu işaretler RAM overlay'de tutulduğundan yeniden başlatınca kaybolur ve **ilk açılış
hesap oluşturma ekranı her açılışta yeniden gelir**; kalıcı hesaplar için BananaOS'u diske
kurun (veya kalıcı canlı oturum kullanın).

**Kurulu sistemde Calamares (`displaymanager` modülü):** Calamares'in Debian'daki
`DMlightdm` uygulaması `/etc/lightdm/lightdm.conf` içine `sed` ile `user-session=gnome` ve
`greeter-session=lightdm-greeter` yazar, `autologin-user=` satırını kurulum tercihine göre
`autologin-user=<kullanıcı>` ya da `#autologin-user=` yapar ve dosyanın başına ikinci bir
`[Seat:*]` grubu ekler (GLib `GKeyFile` aynı adlı grupları birleştirir; zararsızdır).
`/usr/share/xsessions/gnome.desktop` ile `gnome-xorg.desktop` aynı `Exec=/usr/bin/gnome-session`
satırına sahiptir; LightDM yalnızca X11 oturumu başlattığı için `gnome` da GNOME'u Xorg'da
açar. `greeter-session=lightdm-greeter` ise `/etc/alternatives/lightdm-greeter` →
`/usr/share/xgreeters/lightdm-gtk-greeter.desktop` bağlantısıyla yine GTK+ greeter'ı
başlatır. Calamares kurulumda otomatik giriş seçilmedikçe `autologin-user` yorumlu kalır;
kurulu sistem de her açılışta giriş ekranını gösterir.

Masaüstünde **Hesaplar** uygulaması (`bananaos-accounts`) ya da **Ayarlar → Kullanıcılar**
ile yeni yerel hesap oluşturulabilir, parola değiştirilebilir ve hesap silinebilir. Aynı
uygulama `--first-boot` kipiyle ilk açılışta tam ekran hesap oluşturma ekranını gösterir;
hesap oluşturma `bananaos-account-helper create`, kurulumu bitirme `finish-first-boot` ile
yapılır. Uygulama `sudo -n` mümkünse onu, değilse `pkexec` ile `bananaos-account-helper`
çağırır. Yalnızca canlı oturumda değil, kurulu sistemde de çalışır. Canlı oturumda
oluşturulan hesaplar RAM üzerindeki overlay'de tutulur; yeniden başlatınca kaybolur ve ilk
açılış ekranı yeniden gelir. Canlı yedek kullanıcı `banana` / `live` olarak kalır.

LightDM giriş ekranı `lightdm-gtk-greeter` ile gelir ve `BananaOS-Login` temasını kullanır:

- **Kart:** `50-bananaos.conf` drop-in'indeki `greeter-hide-users=false`,
  `greeter-show-manual-login=true`, `greeter-show-remote-login=false` ayarları Debian'ın
  standart kullanıcı listesi yolunu açar: kartta **kullanıcı adı** açılır listesi
  (oluşturulan hesaplar, canlı yedek kullanıcı `banana` ve elle ad yazmak için “Diğer…”)
  ile **parola** alanı ve “Vazgeç” / “Oturum aç” düğmeleri her zaman görünür.
  `/etc/lightdm/lightdm-gtk-greeter.conf` içindeki `hide-user-image=true` avatarı
  gizler. (Önceki `greeter-hide-users=true` + `greeter-show-manual-login=false` ayarı bir
  ISO'da giriş ekranında oturum açma alanları görünmediği için bırakıldı.) Görünüm:
  duvar kağıdının (`/usr/share/backgrounds/bananaos/arkaplan.png`) ortasında koyu
  yarı saydam yuvarlak kart (`rgba(8,19,31,0.86)`, 22 px köşe), yarı saydam alanlar, odakta
  muz sarısı çerçeve, muz sarısı “Oturum aç” düğmesi. Hata şeridi kırmızı tonludur.
- **Üst çubuk:** koyu yarı saydam şerit; solda muz sarısı kalın `bananaos` (makine adı),
  ortada saat, sağda dil / erişilebilirlik / güç göstergeleri.
- **Kararmama:** `xserver-command=X -s 0 -dpms` (LightDM'nin başlattığı X sunucusunda ekran
  koruyucu ve DPMS kapalı), `/etc/X11/xorg.conf.d/10-bananaos-no-blank.conf` ve çekirdek
  `consoleblank=0`. Greeter'ın `screensaver-timeout` ayarı yalnızca kilit ekranı ipucuyla
  kullanılır; normal giriş ekranı kendiliğinden kararmaz.
- **Oturum:** `user-session=gnome-xorg`; giriş GNOME 43'ün X11 oturumunu açar.
- **Tema dosyası:** `/usr/share/themes/BananaOS-Login/gtk-3.0/gtk.css` Adwaita dark
  contained CSS'ini içe aktarır ve üst çubuk / kart / kullanıcı adı listesi / alanlar /
  düğmeler / güç penceresi için BananaOS stillerini uygular.
- **gdm3 maskesi:** `0200-branding` hook'u `gdm.service` ve `gdm3.service` servislerini
  devre dışı bırakıp maskeler ve `display-manager.service` bağlantısını
  `/lib/systemd/system/lightdm.service`'e yeniden yazar.

LightDM'yi elle yeniden başlatmak için `sudo systemctl restart lightdm.service` kullanın
(açık oturum kapanır). Gdm3'ün kalıntı dosyaları (`/etc/gdm3/...`) kurulu ama devre dışı
olan pakete aittir; giriş ekranını etkilemez. Eski bir kurulu sistemde hâlâ GDM açılıyorsa
`ls -l /etc/systemd/system/display-manager.service` çıktısının `lightdm.service`'e gittiğini
ve `/etc/X11/default-display-manager` içeriğinin `/usr/sbin/lightdm` olduğunu doğrulayın;
gerekirse `sudo dpkg-reconfigure lightdm` seçeneğiyle LightDM'yi seçin.

## Windows (.exe) desteği (Wine)

BananaOS, Windows uygulamalarını **Wine 8.0** ile çalıştırır. Paket listesinde `wine`,
`wine64` (amd64), `wine32:i386` (32 bit; live-build chroot'ta `i386` yabancı mimarisini
etkinleştirir), `wine-binfmt` ve `fonts-wine` bulunur (son ikisi `--apt-recommends false`
nedeniyle açıkça listelenir).

- **Çift tıkla açma:** shared-mime-info `.exe` dosyalarını
  `application/x-ms-dos-executable` türüyle tanır. `/etc/xdg/mimeapps.list` bu tür için
  `bananaos-wine.desktop` işleyicisini varsayılan yapar (`Exec=wine %f`,
  `NoDisplay=true`). Dosya yöneticisinde bir `.exe` dosyasına çift tıklamak onu Wine ile
  açar. `0200-branding` hook'u `update-desktop-database /usr/share/applications`
  çalıştırdığı için `mimeinfo.cache` güncel kalır.
- **Terminalden:** `wine dosya.exe` ya da `wine /tam/yol/dosya.exe`. `./dosya.exe`
  biçiminde doğrudan çalıştırma için dosyanın çalıştırma izni olmalıdır
  (`chmod +x dosya.exe`). BananaOS'un getirdiği `/usr/lib/binfmt.d/bananaos-wine.conf`
  kuralı (`:wine:M::MZ::/usr/bin/wine:`) `MZ` başlıklı dosyaları `/usr/bin/wine` ile açar
  (`systemd-binfmt.service`, kayıt `/proc/sys/fs/binfmt_misc/wine`). `wine-binfmt`
  paketinin `/usr/lib/binfmt.d/wine` dosyası update-binfmts biçiminde olduğu için
  systemd-binfmt tarafından okunmaz; bu yüzden kural ayrıca paketlenir.
- **Yapılandırma:** Uygulama menüsündeki **Wine Yapılandırması**
  (`bananaos-winecfg.desktop` → `winecfg`) Windows sürümünü, kitaplıkları ve sürücü
  eşlemelerini ayarlar. `/usr/bin/wine` ve `/usr/bin/winecfg`, `wine` paketinin
  `update-alternatives` bağlantılarıdır (`wine-stable` → `wine64` / `wine32`).
- **Önek:** İlk çalıştırmada kullanıcının `~/.wine` öneki kendiliğinden oluşturulur;
  Wine'ın ilk açılışta önerdiği Mono/Gecko kurulumu iptal edilebilir.
- **Sınırlar:** 64 bit ve 32 bit Windows uygulamaları çalışır; 16 bit DOS/Windows 1–3.x
  uygulamaları ve çekirdek sürücüsü isteyen oyun/anti-cheat yazılımları Wine ile
  çalışmaz. `--apt-recommends false` nedeniyle libwine'ın isteğe bağlı önerileri (ör.
  Direct3D için 32 bit `libgl1:i386`, ODBC) kurulu değildir; gerekirse
  `sudo apt install libgl1:i386` gibi ek kurulum yapılabilir.

## Sık karşılaşılan sorunlar

**`lb build` mount izni hatası**
Docker'da `--privileged`, Linux'ta `sudo` gerekir.

**Tema hook'u başarısız**
WhiteSur kurulumu artık zorunludur: `0100-themes` indirmeyi üç kez dener, kurulum sıfır
dışı dönerse veya dört varyantın (`WhiteSur-Dark`, `WhiteSur-Light`, `WhiteSur-Dark-solid`,
`WhiteSur-Light-solid`) `gtk-3.0/gtk.css`, `gtk-4.0/gtk.css`, `gnome-shell/gnome-shell.css`
dosyaları eksikse derleme `exit 1` ile durur ve logun son 80 satırı basılır. `git`,
`sassc`, `glib-compile-resources` (`libglib2.0-dev-bin`) ve `xmllint` (`libxml2-utils`)
paket listesinde olmalıdır. İkonlar her durumda paket listesindeki Papirus-Dark'tan gelir.

**ISO çok büyük**
`libreoffice-*`, `firefox-esr`, `chromium`, `blender` ve `calamares` en büyük kalemler.
`package-lists/bananaos.list.chroot` içinden çıkarabilirsin. Squashfs için varsayılan
`zstd` sıkıştırması kullanılır; daha küçük ISO için `auto/config` içinde
`--chroot-squashfs-compression-type xz` seçilebilir (daha yavaş açılış).

**Calamares açılmıyor**
`calamares` ve `calamares-settings-debian` paketlerinin chroot'a kurulduğunu doğrula
(`chroot chroot dpkg -l | grep calamares`). Marka seçimi `/etc/calamares/settings.conf`
içinde `branding: bananaos` olmalı. `pkexec` için polkit ajanının (GNOME'da hazır) çalıştığından
emin ol.

**LightDM açılmıyor / siyah ekran**
Önce ekranın gerçekten kapalı mı yoksa boşta kararmış mı olduğuna bakın: fare/klavye
hareketiyle geri geliyorsa kararma sorunudur. Bu ISO'da LightDM'nin başlattığı X sunucusu
için `xserver-command=X -s 0 -dpms`, ayrıca `/etc/X11/xorg.conf.d/10-bananaos-no-blank.conf`
ve çekirdek `consoleblank=0` kararmayı kapatır. Yine olursa:

```bash
cat /etc/lightdm/lightdm.conf
cat /etc/lightdm/lightdm.conf.d/50-bananaos.conf
cat /etc/lightdm/lightdm-gtk-greeter.conf
cat /etc/X11/xorg.conf.d/10-bananaos-no-blank.conf
journalctl -b -u lightdm.service --no-pager | tail -n 80
```

Sık nedenler: `lightdm.service` etkin değil (`systemctl status lightdm.service`),
`display-manager.service` hâlâ `gdm.service`'e gidiyor, `greeter-session` yanlış ya da
`/etc/lightdm/lightdm.conf` içinde bozuk bir `[Seat:*]` bölümü var (Calamares'in eklediği
ikinci `[Seat:*]` grubu GLib tarafından birleştirildiği için tek başına sorun değildir).
`nvidia` sürücüsü
kurulu değilse sorun olmamalı. Gerekirse `nomodeset` ekle.

**Xorg `dixGetPrivateAddr` assert'i / oturumun kendiliğinden kapanması (DRI2):**
VMSVGA/vmwgfx gibi 3B hızlandırmasız ekranlarda DRI2 başlatılamazsa `Xorg` günlüğünde
`DRI2Authenticate` ya da `DRI2CreateDrawable2` çağrısının ardından
`dixGetPrivateAddr: Assertion 'key->initialized' failed` ve `SIGABRT` görülür; LightDM
oturumu kapatıp yeniden açar. `0250-xorg-dri2-fix.hook.chroot` bu yüzden `xorg-server`
kaynağını upstream `a0834009` yamasıyla yeniden derleyip `xserver-xorg-core` paketini kurar
(`dpkg-query -W xserver-xorg-core`); `gstreamer1.0-vaapi` paket listesinden çıkarılmıştır.
Kaynak derlemesi başarısız olursa hook günlüğün son 80 satırını yazdırıp derlemeyi
durdurur (`journalctl -b -u lightdm.service`, `/var/log/Xorg.0.log`).

**Sanal makinede masaüstü kasıyor, ekran ara ara kararıyor**
En sık nedeni konuk eklentilerinin (Guest Additions) kurulu olmaması: GNOME yazılım
çizimine (llvmpipe) düşer. ISO'da `dkms`, `linux-headers-amd64` ve
`virtualbox-guest-additions-iso` hazır gelir; **Aygıtlar → Konuk Eklentileri CD'sini
Ekle** ile kurun. Ayrıca:

- VirtualBox: RAM ≥ 4096 MB, ≥ 2 CPU, **VMSVGA** + 128 MB video belleği, 3B hızlandırma açık.
- Giriş ekranı LightDM (X11) + masaüstü Xorg oturumudur (`user-session=gnome-xorg`).
  LightDM yalnızca `/usr/share/xsessions` altındaki X11 oturumlarını başlatır;
  `gnome.desktop` da `gnome-xorg.desktop` gibi `Exec=/usr/bin/gnome-session` çalıştırır, bu
  yüzden `user-session=gnome` yapmak Wayland'a geçirmez. Wayland oturumu için LightDM yerine
  GDM'nin yeniden etkinleştirilmesi gerekir (`gdm3` paketi kurulu, `0200-branding` hook'u
  devre dışı bırakır).
- Masaüstünde `idle-delay=0` ve ekran kilidi kapalıdır; LightDM giriş ekranında da kararma,
  ekran koruyucu ve uyku kapatılmıştır. VM algılanınca `bananaos-vm-tweaks` animasyonları
  da kapatır. Elle: `gsettings set org.gnome.desktop.interface enable-animations false`.
- Hâlâ kararıyorsa `journalctl -b -k | grep -iE "drm|vbox|error"` çıktısına bakın.

**Giriş ekranında kullanıcı adı/parola alanı yok ya da ekran “takılı” görünüyor**
Öncelikle canlı kullanıcının oluştuğunu doğrulayın: `live-build --apt-recommends false` ile
derlendiği için `live-config`'in **önerdiği** `user-setup` paketi listede açıkça
bulunmalıdır; yoksa `banana` kullanıcısı oluşmaz ve giriş yapılamaz. Giriş ekranı
`greeter-hide-users=false` ile avatar olmadan (`hide-user-image=true`) kullanıcı adı
listesi + parola alanı gösterir; liste boş görünse bile “Diğer…” seçilince kullanıcı adı
elle yazılır. Alanlar yine görünmüyorsa LightDM'nin ayarları okuduğunu doğrulamak ve
görüntü yöneticisinin gerçekten LightDM olduğunu görmek için:

```bash
systemctl status lightdm.service --no-pager | head -n 12
ls -l /etc/systemd/system/display-manager.service
cat /etc/X11/default-display-manager
cat /etc/lightdm/lightdm.conf.d/50-bananaos.conf
cat /etc/lightdm/lightdm-gtk-greeter.conf
readlink -f /usr/share/xgreeters/lightdm-gtk-greeter.desktop
```

`display-manager.service` → `/lib/systemd/system/lightdm.service` değilse veya
`/etc/X11/default-display-manager` `/usr/sbin/lightdm` değilse `sudo dpkg-reconfigure lightdm`
ile LightDM'yi seçin. `lightdm-gtk-greeter` paketi kurulu değilse giriş ekranı açılmaz:
`dpkg -l lightdm lightdm-gtk-greeter`.

**İlk açılışta tam ekran hesap oluşturma ekranı gelmiyorsa:** Canlı ISO'nun ilk açılışında
gerçek kullanıcı yoksa LightDM `bananaos-setup` oturumuyla otomatik girmelidir
(`/etc/lightdm/lightdm.conf` içinde `autologin-user=banana`, `autologin-user-timeout=0`,
`autologin-session=bananaos-setup`). Kontrol:

```bash
systemctl status bananaos-first-boot.service --no-pager
cat /etc/lightdm/lightdm.conf
ls -l /usr/share/xsessions/bananaos-setup.desktop
cat /var/lib/AccountsService/users/banana
ls -l /var/lib/bananaos /run/bananaos
journalctl -b -u bananaos-first-boot.service lightdm.service --no-pager | tail -n 80
```

`bananaos-first-boot.service` çalışmıyorsa veya `first-boot-done` yanlışlıkla varsa
`/var/lib/bananaos/first-boot-done` dosyasını silip yeniden başlatın. Hesap oluşturma
ekranı tamamlandıktan sonra `bananaos-account-helper finish-first-boot` otomatik giriş
satırlarını siler, `account-setup-done` + `first-boot-done` yazar ve LightDM'yi yeniden
başlatır. Kurulu sistemde Calamares'in oluşturduğu kullanıcı geçerlidir.

Canlı kullanıcı: **`banana` / `live`** (yalnızca canlı oturumda, acil durum / yedek giriş;
giriş ekranında kullanıcı adı alanına `banana`, parola alanına `live` yazılır). Canlı
oturumda oluşturulan yerel hesaplar ve `account-setup-done` işareti RAM üzerindeki
overlay'de tutulur; diske kurulmamış normal bir canlı açılışta yeniden başlatınca kaybolur
ve ilk açılış hesap oluşturma ekranı yeniden gelir. Kalıcı hesaplar için BananaOS'u diske
kurun (veya kalıcı canlı oturum kullanın). Sorun giderme:

```bash
cat /proc/cmdline | tr ' ' '\n' | grep -E 'noautologin|boot=live'
systemctl status bananaos-first-boot.service lightdm.service
cat /etc/lightdm/lightdm.conf
cat /etc/lightdm/lightdm.conf.d/50-bananaos.conf
cat /etc/lightdm/lightdm-gtk-greeter.conf
cat /var/lib/AccountsService/users/banana
ls -l /var/lib/bananaos /run/bananaos
journalctl -b -u bananaos-first-boot.service -u lightdm.service --no-pager | tail -n 60
```

**`.exe` dosyası açılmıyor / Wine başlamıyor**
`wine --version` (8.0 olmalı), `dpkg -l wine wine64 wine32:i386 wine-binfmt fonts-wine` ve
`dpkg --print-foreign-architectures` (`i386` görünmeli) çıktılarını kontrol edin. Dosya
ilişkilendirmesi için `gio mime application/x-ms-dos-executable` çıktısı
`bananaos-wine.desktop` olmalı (değilse `update-desktop-database /usr/share/applications`
çalıştırın); terminalde `wine /yol/dosya.exe` deneyin. `/usr/bin/wine`, `wine` paketinin
`update-alternatives` bağlantısıdır (`wine-stable` → `wine64` / `wine32`). İlk çalıştırmada
`~/.wine` öneki kendiliğinden oluşur; Wine'ın isteğe bağlı Mono/Gecko kurulum istemi
iptal edilebilir. `./dosya.exe` biçiminde doğrudan çalıştırma için dosyanın çalıştırma
izni olmalıdır (`chmod +x dosya.exe`); `systemctl status systemd-binfmt.service`,
`/proc/sys/fs/binfmt_misc/wine` ve `/usr/lib/binfmt.d/bananaos-wine.conf` dosyalarına
bakın; kayıt yoksa `systemctl restart systemd-binfmt.service` deneyin.

**Türkçe karakterler bozuk**
`locales=tr_TR.UTF-8` parametresi ve `locales` paketi kontrol edilmeli.

**Plymouth teması görünmüyor**
`plymouth-set-default-theme bananaos` ve `update-initramfs -u` hook içinde çalışır.
`/etc/default/grub` içinde `quiet splash` olduğundan emin ol.

**Dock / görev çubuğu yok ya da üst panel iki kez görünüyor**
Varsayılan düzen Windows tarzı görev çubuğudur (`dash-to-panel` + `arcmenu` +
`ubuntu-appindicators@ubuntu.com` + `user-theme`). `dash-to-panel` ve `dash-to-dock` aynı
anda etkinse çakışır; `bananaos-shell-mode --status` ile etkin uzantıları kontrol et,
`--mode dock` veya `--mode taskbar` ile teke indir. Eski
`appindicatorsupport@rgcjonas.gmail.com` UUID'si listede kalırsa `bananaos-shell-mode`
herhangi bir mod değişiminde onu temizler. `arcmenu` eksikse görev çubuğu modunda başlat
menüsü görünmez: `gnome-extensions enable arcmenu@arcmenu.com`. Başlat düğmesi muz simgesi
görünmüyorsa `/usr/share/pixmaps/bananaos-start.png` dosyasının varlığını ve
`gsettings get org.gnome.shell.extensions.arcmenu menu-button-icon` çıktısının
`'Custom_Icon'` olduğunu doğrula; iki başlat düğmesi görünüyorsa Dash to Panel'in
`panel-element-positions` ayarında `showAppsButton` gizli olmalıdır (`bananaos-shell-mode
--mode taskbar` bunu yeniden yazar). Dock görünmüyorsa
`gnome-extensions enable dash-to-dock@micxgx.gmail.com` ve `dconf update` sonrası oturumu
kapatıp aç.

**Güncelleme penceresi açılmıyor**
`bananaos-updater --check` çıktısına bak. `xshezz/bananaos` deposu gerçek bir Release
yayınlamadıysa “güncelleme yok” döner. Ağ yoksa veya GitHub API hız sınırına takılırsa
sessizce yutulur. `python3-gi` ve `gir1.2-gtk-3.0` kurulu olmalı.

**Gizlilik araçları çalışmıyor**
`bananaos-privacy --status` ile arayüz/IP/servis durumunu gör. `tor`, `macchanger` ve
`ufw` servisleri `pkexec` ister; polkit ajanı olmadan (ör. saf TTY) çalışmaz. Sanal
makinede `macchanger` genelde başarısız olur çünkü sanal ağ kartı MAC değişimini desteklemez.

## Yeniden üretilebilirlik notu

`lb config` her çalıştığında zaman damgası ve paket sürümleri değişebilir; bit-bit aynı ISO
için sabitlenmiş snapshot deposu (`snapshot.debian.org`) kullanmak gerekir. Bu depo
varsayılan olarak güncel bookworm depolarını kullanır.
