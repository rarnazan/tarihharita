# tarihharita · Osmanlı'dan Cumhuriyet'e animasyonlu harita

Türkçe, 24 saniyelik, 16:9 tarih haritası videosu. [explainer-video](https://github.com/doorlessai/explainer-video)
motorunun `nation-animated-chronicle` stilinden uyarlandı. Görüntülerin tamamı kodla (Canvas + Three.js) çizilir.

- `osmanli/index.html`: sahne dosyası (bölümler, altyazılar, harita, karakterler)
- `osmanli/out/`: render edilmiş MP4 ve poster
- `build/`: haritayı ve sahneyi üreten kaynaklar (`build-maps.mjs` gerçek sınır verisinden katman üretir, `assemble.py` parçaları birleştirir, `gen-geo.mjs` dağ ve nehir koordinatlarını üretir)

Bölümler: Osmanlı · 1699 Karlofça · 1878 Berlin Kongresi · 1918 Mondros · 1923 Cumhuriyet.
Harita artık gerçek tarihsel sınır verisinden üretilir; her bölümde kaybedilen alanlar alıcı devletin renginde, gerçek kıyı çizgisi üzerinde görünür. Alttaki panelde canlı geri sayım (m:ss ve boşalan halka) vardır.

## Veri kaynakları

- Sınırlar: [aourednik/historical-basemaps](https://github.com/aourednik/historical-basemaps) (GPL-3.0; yazarı sınırların yaklaşık olduğunu ve akademik kullanımdan önce doğrulanması gerektiğini belirtir)
- Kıyı çizgisi: [Natural Earth](https://www.naturalearthdata.com/) 50m land (kamu malı)
- Olaylar: Karlofça 1699, Berlin Kongresi 1878, Mondros 30 Ekim 1918, Sevr 1920, Lozan 24 Temmuz 1923, Cumhuriyet 29 Ekim 1923

`build/maps.js`, GPL-3.0 verisinden türetilmiştir. Bu depoyu yayınlamadan önce lisansı buna göre seçin.
Tarihsel adımlar: 1600→1700 (Karlofça), 1815→1880 (Balkanlar, Kars/Batum, Cezayir), 1880→1914 (Mısır, Libya, Tunus, Balkan Savaşları), 1914→1920 (mandalar), 1938 Türkiye (geri kazanılan Doğu Trakya ve Doğu Anadolu).
Berlin Kongresi bölümü 1878 ile 1913 arası kayıpları tek sahnede toplar.

## Konuya göre kıyafet (`CAST`)

Dört karakterin kıyafeti `osmanli/index.html` içindeki `CASTS` ayarından gelir. Sayfayı `?cast=` ile açarak
veya `CAST_ID` değerini değiştirerek seçilir:

| id | karakterler |
|---|---|
| `osmanli` | sarıklı padişah, peruklu/şapkalı Avusturyalı, kalpaklı Rus, silindir şapkalı İtilaf temsilcisi |
| `tanzimat` | fesli padişah + aynı yabancı güçler |
| `cumhuriyet` | genel Millî Mücadele kalpaklı önder, fesli paşa, subay, şapkalı devlet adamı |

Yeni bir set için `SPEC` içine {`coat`, `cloth`, `hat`, yüz kılları} tanımlayıp `CASTS`'a ekleyin.
Karakterler kurgusal kişileştirmelerdir; gerçek kişilerin portresi değildir.

## Render

Motor deposu gerekir (`/core/runtime/*` buradan yüklenir):

```bash
git clone --depth 1 https://github.com/doorlessai/explainer-video.git ~/.cache/doorlessai/explainer-video
npm --prefix ~/.cache/doorlessai/explainer-video install
pip install scipy numpy
cd ~/.cache/doorlessai/explainer-video
node core/render/readcheck.mjs /path/to/osmanli/index.html --aspect both
node core/build-film.mjs /path/to/osmanli/index.html --aspect 16:9 --bgm docu_drone --out out.mp4
```
