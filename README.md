# LoFi Metro v0.1.0 · İlk Sefer

**Oynat** düğmesine basınca trenin, müziğin ve anonsların sesi açılır. İlk görüntü Ayışığı ile Eski Liman arasındaki yolculuktan. Tren 30 saniye içinde Eski Liman’a varır. Normal tur 23 dakika 24 saniye sürer. Tren her istasyonda 18 saniye bekler. Yolculuk kendiliğinden tekrarlanır.

## Nasıl kullanılır?

- **Hat haritası** üzerinden bir istasyona dokun. Tren o perona yaklaşık 14 saniye kala yolculuğa devam eder. Haritadaki sayaç önce varışa, peronda ise kalkışa kalan zamanı gösterir.
- **Ses ve görüntü** menüsünde müzik, ray sesleri, çevre ve anonsları ayrı ayrı ayarla. Saf Yolculuk müziği kapatır. Saf Lo-Fi sadece parçaları çalar. Müziği duraklattığında metro ilerlemeye devam eder. Treni ayrıca duraklatabilirsin.
- **Çalma listesi** için kapak resmine veya liste simgesine dokun. Zaman çubuğundan parça içinde ilerle. Parçalar yaklaşık beş saniye boyunca birbirinin üzerine yumuşakça karışır. İstasyonlar parça sırasını değiştirmez.
- **Görüntü** için çift dokun veya iki parmağını aç. Dört kata kadar büyütebilir, tek parmakla kaydırabilirsin. Sığdır düğmesi ilk kadraja döner. Tam ekranı ve yatay görünümü dene. Kontroller gizlendiğinde ekrana bir kez dokun.
- **Klavye** ile boşluk tuşu müziği, P treni, M tüm sesleri, F tam ekranı, C sinema modunu değiştirir. A ayarlar, H harita, L liste içindir. Sağ ve sol oklarla parçayı değiştir. + ve − ile yaklaş veya uzaklaş. 0 kadrajı sıfırlar. Esc açık paneli veya sinema modunu kapatır.
- **Performans** için 30 kare/sn varsayılandır. Ayarlarda 15 ve 60 seçenekleri de var. Cihazın güç yönetimi, arka plandaki sesi sınırlayabilir. Sekme görünür değilken yolculuk görüntüsü ve istasyon saati bekletilir.

## GitHub Pages

1. ZIP içeriğini ayrı bir depoda yayın klasörüne çıkar. Bu sürümde index.html doğrudan yayın klasörünün kökünde durur. audio ve pixel klasör adlarını koru.
2. GitHub’da Add file → Upload files ile dosyaları ve klasörleri yükle. Yalnızca ZIP dosyasını yüklemek uygulamayı çalıştırmaz. Değişiklikleri kaydet.
3. Settings → Pages üzerinden yayın dalını ve dosyaların bulunduğu kök klasörü seç. Derleme gerekmez.
4. Yayın adresini HTTPS ile aç. Ayarların altında “Müzikler ve hat çevrimdışı hazır” görünene kadar bağlantıyı açık tut. Tarayıcı destekliyorsa uygulamayı ana ekrana ekle. Kurulduktan sonra ilk açılışı da bağlantı varken yap. Önbellek silinirse çevrimiçi olarak tekrar aç.

Tek HTML dosyasında tüm içerik gömülüdür. Dosyayı doğrudan bir tarayıcıyla aç. Telefonda dosya önizleyicisi etkileşimleri engelliyorsa Pages sürümünü kullan.

## Sürüm içeriği

Ayışığı, Eski Liman, Yağmur Meydanı, Kayıp Sokaklar, Saklı Bahçe, Gece Kütüphanesi, Sisli Köprü ve Şafak Tepesi. Sekiz özgün enstrümantal parça, Türkçe kurgu anons sesi, mekanik kapı, ray, peron ve yağmur sesleri için Sound ile üretilen kayıtlar düzenlenip dengelendi. Kapı uyarıları Web Audio ile zamanlanır. DM Sans yazı tipinin lisansı OFL.txt dosyasındadır.

Piksel motoru 640 × 360 çözünürlükte çalışır. Yolculuğu ride.js, sesleri sound.js, katmanları ve kumandaları metro.js yönetir. Grafikler değiştirilecekse kaynak çizim kodu art klasöründedir. Node.js ile art klasöründen node engine.cjs komutunu çalıştırabilirsin. Ardından yayın klasöründen node art/offline.cjs ile önbellek listesini yenile. Bu iki adım yalnızca geliştirme için kullanılır.
