# Etkileşimli Türkiye Haritası

81 ili gösteren, sayılara göre renklenen, tıklanabilir bir Türkiye haritası. Kütüphane ve kurulum gerektirmez.

**Denemek için:** `index.html` dosyasına çift tıklayın.

## Kullanım

```html
<div id="harita"></div>
<script src="turkey-map-data.js"></script>
<script src="turkey-map.js"></script>
<script>
  const harita = TurkeyMap.create(document.getElementById('harita'), {
    values: { 34: 950, '06': 620 },          // plaka kodu: sayı
    onClick: il => console.log(il.name, il.value)
  });
  harita.update({ 35: 100 });                // verileri sonradan değiştirme
</script>
```

| Seçenek | Açıklama |
|---|---|
| `values` | Plaka kodu → sıfırdan büyük sayı |
| `colors` | Düşükten yükseğe renk listesi |
| `emptyColor` | Verisi olmayan illerin rengi |
| `format(il)` | İpucu ve ekran okuyucu metni |
| `onClick(il)` | `{ plate, name, region, value }` |

Klavyeyle de kullanılır: Tab ile il seçilir, Enter ya da boşluk ile tıklanır.

## Dosyalar

- `turkey-map.js` : harita kodu
- `turkey-map-data.js` : çizimin betik hali (çift tıklayınca da çalışsın diye)
- `turkey-map.svg` : aynı çizim, tek başına kullanmak isteyenler için
- `index.html` : örnek sayfa

## Lisans

MIT. Harita çizimi [dnomak/svg-turkiye-haritasi](https://github.com/dnomak/svg-turkiye-haritasi) projesindendir (© Doğukan Güven Nomak, MIT). İki telif metni de `LICENSE` dosyasındadır.
