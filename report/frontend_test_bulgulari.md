# Frontend test bulguları (24 Aralık 2026)

Testler gerçek tarayıcıda, geçici bir veritabanında yapıldı. Yollar `frontend/src/app` altındadır.

## Düzeltilmesi gerekenler

| # | Sorun | Nasıl görülür | Nerede |
|---|---|---|---|
| 1 | Referral linki çalışmıyor: tier seçilince `ref` kayboluyor, davet eden kişi kaydedilmiyor ve kredi alamıyor. Link pledge sayfasına elle eklenince her şey doğru çalışıyor. | `/campaigns/1?ref=4` aç, "Select this reward"e bas; adres `/campaigns/1/pledge?tier=2` oluyor. | `(member-layout)/campaigns/[id]/_components/RewardTierCard.tsx:90` |
| 2 | "Suspend" onay istemiyor. Tek tıkla kampanya kapanıyor ve bütün pledge'ler iade ediliyor; geri alınamıyor. | Admin → Campaign review → Suspend | `(admin-layout)/admin/review/_components/ReviewBoard.tsx:222` |
| 3 | Arama kutusu "creators" diyor ama creator adıyla arama sonuç vermiyor. | Explore'da `mert` ara: 0 sonuç. | Arama metni (frontend) veya `CampaignRepository` (backend) |

## Küçük sorunlar

| # | Sorun | Nerede |
|---|---|---|
| 4 | İnceleme kuyruğunda "submitted 40d left" yazıyor; bu, gönderim tarihi değil kalan gün. | `ReviewBoard.tsx:44` |
| 5 | "Approved this week" ve "Rejected this week" yalnızca sayfa açıkken yapılan işlemleri sayıyor, yenileyince 0 oluyor. | `ReviewBoard.tsx:81` |
| 6 | "Approving sets the campaign live on its start date" yanlış: onaylanan kampanya hemen yayına giriyor. | `DecisionPanel.tsx:84` |
| 7 | Kampanya onaylanınca "Approved" mesajı liste yenilenir yenilenmez kayboluyor, ekran sıradaki kampanyaya geçiyor. | `ReviewBoard.tsx` |
| 8 | Askıya alınmış kampanyada yorum kutusu hâlâ açık; gönderince 409 dönüyor. | `campaigns/[id]/comments` |
| 9 | Ekip üyesi kampanyayı seçince "Couldn't load this campaign's numbers" hatası görüyor. İstatistik yalnızca sahibine açık, üyeye bu bölüm hiç gösterilmemeli. | `CampaignPerformance.tsx` |
| 10 | Kategori tablosu başarı oranına göre sıralı ama alt kategoriler girintili, bu yüzden yanlış üst kategorinin altında görünüyorlar (Software, Games altında). | `admin/analytics/_components/AnalyticsBoard.tsx` |
| 11 | Giriş gerektiren sayfadan login'e gidince, girişten sonra o sayfaya değil Explore'a dönülüyor. | `(auth-layout)/login` |
| 12 | Login sayfasındaki "Lumen, 166%" kampanyası örnek veri, veritabanında yok. | `login/_components/FeaturedCampaignCard.tsx` |
| 13 | Kampanya görselleri ve videosu yer tutucu ("Campaign video", "Product photo"). | Kampanya sayfası |
| 14 | Bildirimde ham durum yazıyor: "Campaign status: SUCCESSFUL". | Backend, campaign özelliğinin bildirim metni |
| 15 | Ödüllerde bölge hep listenin ilki (Europe) ile açılıyor. Adresi Türkiye olan kullanıcı, yalnızca Türkiye'ye gönderilen ödülde "Doesn't ship to Europe" görüyor; bölgeyi elle değiştirmesi gerekiyor. | `campaigns/[id]/_components/RewardsPanel.tsx` |

## Tekrarlanamayan

İlk taramada `/start-campaign` ve `/admin/reports` sayfalarında React hydration uyarısı çıktı. Her sayfayı 7 kez daha açınca tekrar etmedi.

## Sorunsuz çalışanlar

Kayıt ve giriş kontrolleri, arama ve filtreler, takip, hatırlatıcı, cüzdana para ekleme, adres kuralı, pledge kontrolleri ve onayı, yorum, yanıt ve silme, taslak hazırlama, item, tier, stretch goal, ekip daveti ve kabulü, reddetme ve yeniden gönderme, onaylama, süre dolunca ödeme ve iade, anket, kargo, teslimat raporu, kategori işlemleri, admin oluşturma ve hesap askıya alma.

## Yeni hesaplarla uçtan uca senaryo

Yeni açılan bir admin, bir creator ve iki backer hesabıyla tek akış olarak denendi: kategori ekleme, taslak, onay, iki pledge (100 + 86 $), yorum ve yanıt, süre dolumu, ödeme (186,00 − 9,30 komisyon = 176,70 $), anket ve cevap, kargo, kayıp paket raporu ve çözümü, hesap askıya alma ve açma. Süre dolumu test veritabanında tarih öne çekilerek canlandırıldı.
