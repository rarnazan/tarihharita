# tarihharita · Osmanlı'dan Cumhuriyet'e animasyonlu harita

Türkçe, 24 saniyelik, 16:9 tarih haritası videosu. [explainer-video](https://github.com/doorlessai/explainer-video)
motorunun `nation-animated-chronicle` stilinden uyarlandı. Görüntülerin tamamı kodla (Canvas + Three.js) çizilir.

- `osmanli/index.html`: sahne dosyası (bölümler, altyazılar, harita, karakterler)
- `osmanli/out/`: render edilmiş MP4 ve poster
- `build/`: haritayı ve sahneyi üreten kaynaklar (`gen-geo.mjs` enlem-boylamdan atlas koordinatı üretir, `assemble.py` parçaları birleştirir)

Bölümler: Osmanlı · 1699 Karlofça · 1878 Berlin Kongresi · 1918 Mondros · 1923 Cumhuriyet.
Sınırlar şematiktir; tarihleri yayınlamadan önce kaynaklardan doğrulayın.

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
