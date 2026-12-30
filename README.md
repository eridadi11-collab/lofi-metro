# LoFi Metro v0.2.4 · Şehrin Nabzı

Ortadaki **Oynat** düğmesiyle M1 Gece Hattı’na bin. İlk istasyon Eski Liman’a 30 saniye içinde varırsın. İlk yaklaşma anonsu yaklaşık 18. saniyede başlar. Vagon 18 saniye peronda bekler. Sekiz duraklık yolculuk 23 dakika 24 saniyede tamamlanır ve kendiliğinden yeniden başlar.

## Pencere kenarı

- **Ay simgesi** günün saati ve hava panelini açar. Döngü saat 23.00’te başlar. On iki dakikada bir gün geçer. Cihaz saati seçeneği bulunduğun cihazın yerel saatine uyar. Gece, şafak, gündüz veya gün batımını sabitlemek için istediğin resme dokun.
- **Hava** otomatikken güzergâh ve yolculuk süresiyle değişir. Açık, yağmur, kar ve sis seçenekleriyle kendi havanı seçebilirsin. Hava kurgusaldır. Peronlar ve tüneller örtülüdür. Dışarıdaki hava en iyi açık hatlarda görünür.
- **Hat haritası** üzerinden bir istasyon seçince tren oraya yaklaşık 14 saniye kala yoluna devam eder. Parça kesilmez. Ayışığı, Eski Liman, Yağmur Meydanı, Kayıp Sokaklar, Saklı Bahçe, Gece Kütüphanesi, Sisli Köprü ve Şafak Tepesi boyunca farklı peronlar, yolcular ve ışıklar görürsün.
- **Görüntüyü büyütmek** için manzaraya çift dokun, tekerleği kullan veya iki parmağını aç. Dört kata kadar yaklaşabilir, sürükleyerek kadrajı kaydırabilirsin. Sığdır düğmesi ilk kadraja döner. Küçük ekranlarda yatay görünümü dene. Sinema modundan çıkmak için manzaraya dokun.

## Şehrin Nabzı · v0.2.4

- Yeni eklemli yürüyüş: kişi konumundan bağımsız kare döngüsü yerine adım uzunluğu ve hız eşleşir. Bir ayak basarken diğeri salınır; normal yürüyenler yapay duraklamaz, platform sonunda yumuşakça yavaşlar. Kadın ve erkek karakter için geçerli.
- Binaların bazı pencerelerindeki ışıklar zamanla geçişli açılıp kapanır; nadiren televizyon renkleri ve içerideki gölgeler değişir.
- Bazı istasyon ziyaretlerinde temizlik çalışanı, güvenlik görevlisi ya da görevli bulunur. Temizlik sesi konuma ve kapı açıklığına göre değişir. Ses panelinde İstasyon seviyesi ayrıdır.

## Doğanın Nefesi · v0.2.3

- Güvercin, serçe, martı ve karga farklı istasyonlarda, saate ve havaya bağlı görünür; yere konmuş kuşlar zaman zaman havalanır. Kuşlar kadrajdan çıkınca hemen başa dönmez.
- Nadir güve ve ateşböceği hareketleri, rüzgâr ve günün saatine bağlıdır.
- Yağmur zemini ıslatır; yağış bitince yavaşça kurur. Perondaki küçük su birikintileri ışığı yansıtır, damlalar halkalar oluşturur. Sokakta ıslak zemin yansımaları bulunur. Zeminin durumu hava panelindedir.
- Doğa için ayrı ses seviyesi. Kuş sesleri, cırcır böceği ve süpürme efektleri üretim ve özgün ses senteziyle hazırlanmıştır. Bunlar gerçek hayvan alan kayıtları değildir.

## Rüzgârın İzleri · v0.2.2

- **Dinamik rüzgâr:** aynı kuvvet ve yön vektörü dışarıdaki yağış, bitki örtüsü, su yüzeyi ve peron nesnelerini etkiler. Saat ve hava panelinde Otomatik, Sakin, Esintili veya Rüzgârlı modunu seçebilirsin. Tünelde tren hareketinin oluşturduğu hava basıncı, doğal rüzgârdan ayrı hesaplanır.
- **Yapraklar ve poşet:** kuru ve uygun peronlarda olaylar her ziyaret için yalnızca bir kez seçilir. Yerde sürüklenen yapraklar %25, küçük girdap %8, büyük girdap %1; uygun açık peronlarda beyaz poşet %2 olasılıkla seçilir. Bu oranlar olayın seçilme olasılığıdır; gerçekten havalanması uygun rüzgâra bağlıdır. Nesneler dünya koordinatlarında kalır, kuvvet ve yerçekimiyle ilerler ve zemine iner. Yağmur ve karda kuru yaprak olayları seçilmez.
- **Uzamsal rüzgâr sesi:** kapı, tünel, istasyon açıklığı, hız ve esintinin yönüne göre filtrelenir. HRTF desteği bulunan tarayıcılarda binaural konumlandırma, diğerlerinde stereo panning vardır. Ses ve görüntü panelinde Rüzgâr düzeyi ayrıdır.
- Eski ayarlar, müzik, anons, yolcu ve hayvan sistemleri korunur. Rüzgâr efektleri düşük maliyetli parçacıklar ve küçük saydam piksel katmanları kullanır.

## Yaşayan Peronlar · v0.2.1

- Her istasyona varış, tek ve kalıcı bir peron nüfusu oluşturur. Yürüyüş çizgileri dünya koordinatlarında hesaplanır. Tren durduğunda yürüyüş devam eder; kadrajdan çıkan yolcular başa sarılmaz. Yoğunluk istasyona ve günün saatine bağlıdır. Bazı peronlar boş kalır.
- Konuşan veya telefonla konuşan yolcuların sesleri sahnedeki konumlarıyla eşleşir. Konuşma algısı oluşturan kısa, anlaşılmaz ses parçaları kullanılır. Kulaklıkla HRTF uzamsal ses, desteklenmeyen tarayıcılarda stereo konumlandırma kullanılır. Kapı, mesafe ve peron akustiği sesin düzeyini ve berraklığını değiştirir.
- Uygun bir ziyaret için kedi %8, köpek %4, yalnız Saklı Bahçe ve Şafak Tepesi'nde tek tavuk %1 olasılıkla görünebilir. Bunlar rastlantısaldır, her durakta görülmez. Hayvanlar peron çizgisini aşmaz. Vagon kedisi korunur.
- Sekiz özgün müzik, anonslar, rota ve mevcut tercihler korunmuştur.

## Ses ve görüntü

- Başlangıçta müzik %70, metro ve ray %55, çevre %35, anonslar %45, kapılar %55, yolcular %52, hayvanlar %46, rüzgâr %46, doğa %40, istasyon %37 ve ana ses %80. Önceki sürümle aynı tarayıcı ve adreste kişiselleştirdiğin ayarlar korunur. Yeni dengeyi denemek için **Varsayılan ses düzeylerine dön** seçeneğini kullan.
- **Saf Yolculuk** müziği kapatır. **Saf Lo-Fi** ile yalnızca müzik çalar. Oynatıcıdan müziği duraklattığında tren ilerler. Ayarlardan treni duraklattığında müzik devam eder. Sekme görünür değilken sahne ve yolculuk saati bekler. Cihazın güç yönetimi arka planda sesi kısıtlayabilir.
- **Çalma listesi** için kapak resmine veya liste simgesine dokun. İlerleme çubuğundan parça içinde gezinebilirsin. Sonraki parça 4,8 saniyeye kadar yumuşak geçişle başlar.
- **Görsel kalite** için Ekonomik 15, Dengeli 30, Sinematik 60 kare/sn sınırıyla başlar. Sınırı ayrıca değiştirebilirsin. Uzun süre düşük performans ölçülürse sistem parçacık ve yansıma yoğunluğunu azaltır. Yük düşünce kademeli olarak geri yükseltir. Kare hızı ekrana ve cihaza bağlıdır.
- **Klavye** ile boşluk tuşu müziği, P treni, M tüm sesleri, F tam ekranı, C sinema modunu değiştirir. D saat ve hava, A ayarlar, H harita, L liste içindir. Sağ ve sol oklarla parçayı değiştir. + ve − ile yaklaş veya uzaklaş. 0 kadrajı sıfırlar. Esc açık paneli veya sinema modunu kapatır.

## GitHub Pages ve çevrimdışı kullanım

1. ZIP paketini çıkar. Yayın klasörünün kökünde index.html, sw.js ve manifest.webmanifest bulunmalı. audio ve pixel klasörlerinin adlarını koru.
2. Dosya ve klasörleri GitHub’da Add file → Upload files üzerinden yükle. Bu yayın paketinde büyük kaynak çizimleri (art klasörü) bulunmaz. ZIP dosyasını ve tek HTML sürümünü depoya yüklemek gerekmez.
3. Settings → Pages bölümünden yayın dalını ve kök klasörü seç. Uygulama herhangi bir derleme istemez.
4. Adresi HTTPS ile aç. Ses ve görüntü panelinde “Müzikler ve hat çevrimdışı hazır” mesajını bekle. Eski sürüm açık kaldıysa bağlantı varken sayfayı yenile. Desteklenen tarayıcılarda ana ekrana ekleyebilirsin. Önbelleği silersen tekrar çevrimiçi açman gerekir.

Tek HTML sürümünde tüm içerik gömülüdür. Dosyayı tarayıcıyla açabilirsin. Mobil dosya önizleyicisi JavaScript’i engelliyorsa kurulu web sürümünü tercih et.

## Geliştirme

640 × 360 piksel çözünürlüklü sanatı world.js, trenin rotasını ride.js, kalıcı peron canlılarını life.js, rüzgâr ve parçacık fiziğini wind.js, doğa ve yaşayan binaları world.js, konumsal sesleri presence.js, Web Audio ve çalma listesini sound.js, dokunmatik görünüm ve arayüzü metro.js yönetir. Çizimlerde özgün yapay zekâ görselleri, tek tek çizilmiş piksel öğeleri, hareketli nesneler ve ışık katmanları birlikte kullanıldı. v0.1.0’daki sekiz özgün müzik, kurgu Türkçe anonslar ve ortam kayıtları korunmuştur. DM Sans lisansı OFL.txt içindedir.

- Rota ve görsel kontrolleri için Node.js ile geliştirme deposunda `node art/tests.cjs` çalıştır.
- Geliştirme deposunda grafik katmanlarını yenilemek istersen art klasöründeki kaynak görselleri ve build.cjs dosyasını kullan. Node.js 24 ve sharp 0.35.6 ile test edildi. art klasöründen `node build.cjs` çalıştır. Paket, v0.1.0’dan korunan kapakları, simgeleri, köprüyü ve korkulukları hazır PNG olarak içerir.
- Yayın dosyaları değiştiğinde yayın klasöründen `node art/offline.cjs` çalıştırıp sw.js dosyasını güncelle. Geliştirici araçları ve kaynak çizimler çevrimdışı uygulama önbelleğine girmez.
