# BAÜDAKS

BAÜDAKS için etkinlik, duyuru ve yazı sayfaları içeren bir web sitesi. Depoda ayrıca Express tabanlı bir mini içerik yönetim sistemi (CMS) bulunur.

## Yerel önizleme

Depo kökünde, Python 3 ile yalnızca statik sayfaları önizleyebilirsiniz.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Tarayıcıda `http://localhost:8000` adresini açın. CMS’ye bağlı içerik ve PHP iletişim formu bu önizlemede çalışmaz.

## Depo yapısı

- [`index.html`](index.html), [`category.html`](category.html) ve [`single-post.html`](single-post.html) ziyaretçi sayfalarıdır.
- [`assets/`](assets/) stilleri, tarayıcı kodunu, görselleri ve şablonun kullandığı kütüphaneleri içerir.
- [`forms/`](forms/) PHP iletişim formunu içerir.
- [`project-root/`](project-root/) Express uygulamasını, yönetim arayüzünü, JSON tabanlı içerik verilerini ve yüklenen dosyaları içerir. Bağımlılıklar ve geliştirme komutu [`project-root/package.json`](project-root/package.json) içinde tanımlıdır.

Yayınlanan sayfalarda kullanılan göreli dosya yollarını, içerik örneklerini ve kilit dosyasını koruyun. Kişisel yapılandırma, test amaçlı yüklemeler ve yerel bağımlılıklar commit edilmemelidir. HTML şablonunun mevcut BootstrapMade atıfları kaynak dosyalardadır.
