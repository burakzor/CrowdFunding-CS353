# Başka modüllerle kesişen yerler (BE3 – money)

BE3 modülleri: `wallet`, `pledge`, `survey`, `fulfillment`, `analytics`.

Kimse kendi klasörünün dışına çıkmazsa git conflict'i beklenmez. Asıl risk, merge
temiz geçtiği hâlde metot adı, parametre veya davranış uyuşmadığı için kodun
derlenmemesi ya da yanlış çalışmasıdır. Bu dosya o bağlantıları listeler.

Durumlar:
- **Var**: kod şu an bu branch'te mevcut.
- **Eksik**: henüz kimse yazmadı.

Java yolları `backend/src/main/java/com/crowdfunding/backend/` altına,
SQL yolları `backend/src/main/resources/db/` altına göredir.

## 1. BE3'ün çağıracağı, başkalarına ait kod

| Dosya | Kısım | BE3'te kullanılacağı yer | Durum |
|---|---|---|---|
| `features/campaign/service/CampaignService.java` | `void unlockStretchGoals(int campaignId)` | `pledge`: pledge onayı (P2, 4. adım) | Var |
| aynı | `void changeStatus(int campaignId, String status)`, `"SUCCESSFUL"` | `pledge`: deadline işi (DL3) | Var |
| aynı | `changeStatus`, `"FAILED"` | `pledge`: deadline işi (DL4) | Var |
| `features/notification/service/NotificationService.java` | `notify(memberId, campaignId, type, message)` | `fulfillment`: teslimat raporu sonuçlanınca | Var |
| `features/notification/model/NotificationType.java` | `REPORT_RESOLVED` | `fulfillment` | Var |
| `config/PlatformProperties.java` | `platformFeeRate`, `referralRate` | `pledge`: deadline işi (DL3) | Var |
| `config/SchedulingConfig.java` | `@Scheduled` desteği | `pledge`: deadline işi | Var |
| `security/AuthUser.java` | `userId()` | Tüm BE3 controller'ları | Var |
| `common/exception/`, `common/response/` | Hata sınıfları, `PageResponse` | Tüm BE3 modülleri | Var |

### Campaign bağlantısı: `features/pledge/service/CampaignGateway.java`

Pledge modülü campaign metotlarını yalnızca bu dosyadan çağırır. Bağlantı yapıldı ve
gerçek campaign koduyla test edildi. Campaign tarafında şunlar değişirse BE3 bozulur:

- `changeStatus`, kampanya `LIVE` değilse hata verir. Ödemenin iki kez yapılmasını bu da önler.
- `changeStatus` ekibe ve backer'lara bildirimi **kendisi gönderir**. BE3 ayrıca göndermez, yoksa herkes çift bildirim alır.
- Bildirim yalnızca `HELD` pledge'lere gider. Bu yüzden `changeStatus`, pledge durumu değişmeden **önce** çağrılır.
- İki metot da çağıranın transaction'ına katılır (`REQUIRES_NEW` olmamalı).
- `unlockStretchGoals` kendisi kilit almaz. Aynı anda gelen pledge'leri BE3, kampanya satırını `FOR UPDATE` ile kilitleyerek sıraya sokar.

## 2. Başkalarının çağıracağı, BE3'e ait kod

| Dosya | Kısım | Kullanan | Durum |
|---|---|---|---|
| `features/wallet/service/WalletService.java` | `createWallet(memberId)` | `features/user/service/AuthService.java`, `register` | Var, imzası değişmemeli |
| `features/pledge/service/PledgeReleaseService.java` | `int releasePledges(int campaignId)` | Kampanyayı askıya alma | Var, henüz çağıran yok |

### Eksik: kampanyayı askıya alma

Proje şartı 3a, adminin kampanyayı askıya alıp bekleyen pledge'leri iade edebilmesini istiyor.
İki parça da hazır ama bunları çağıran bir admin ucu yok. Sırası, tek transaction içinde:
1. `CampaignService.changeStatus(campaignId, "SUSPENDED")`: durumu değiştirir ve bildirimleri gönderir.
2. `PledgeReleaseService.releasePledges(campaignId)`: parayı iade eder ve pledge'leri `REFUNDED` yapar.

## 3. Ortak SQL dosyaları

BE3 bu dosyaları değiştirmeden kullanır. Yapıları değişirse BE3 sorguları bozulabilir.

| Dosya | Kısım | BE3'te kullanıldığı yer |
|---|---|---|
| `triggers.sql` | T1, `trg_pledge_eligibility` (sorumlusu BE3) | `pledge`: pledge kaydı |
| `views.sql` | V1, `CampaignProgress` | `wallet`: aktif blokeler (W3); `pledge`: P3; `analytics` |
| `seed.sql` | Tüm demo verisi | BE3 testleri |
| `schema/01_user.sql` | `Users`, `Member`, `Backer` | `pledge`: S2, RF1; `fulfillment`: adres kopyalama |
| `schema/03_campaign.sql` | `Campaign`, `TeamMember`, `StretchGoal` | `pledge`: S3, DL1, DL2, P5; `survey` ve `fulfillment`: sahiplik kontrolü |
| `schema/04_reward.sql` | `RewardTier`, `Includes`, `PhysicalItem`, `ShippingRegion`, `Ships` | `pledge`: S1, S3, P4; `fulfillment`: tahmini teslimat |

`analytics` yalnızca okur, hiçbir tabloya yazmaz. Başkalarına ait olanlardan `Creator`,
`Users`, `Category`, `Campaign`, `RewardTier`, `Includes`, `Ships` ve `CampaignProgress`'i kullanır.

## 4. URL'ler

`security/SecurityConfig.java`:
- `GET /api/campaigns/**` herkese açık. BE3'ün kişisel verileri bu yolun altına konmayacak.
- `/api/admin/**` yalnızca admin. Teslimat raporu yönetimi bu yolun altında olacak.
- Listede olmayan diğer yollar yalnızca `MEMBER` rolüne açık. Cüzdan, pledge ve anket uçları buraya girer.

## 5. Raporda olmayan, ekipçe bilinmesi gereken kararlar

### Creator güvenilirlik skoru (`analytics`)

Proje şartı 3b skorun başarı oranı, zamanında teslimat ve onaylanmış raporlardan
hesaplanmasını istiyor, ama formül vermiyor. BE3 şunu uyguladı:

> **Skor = başarı yüzdesi − geç teslimat yüzdesi − onaylanmış rapor yüzdesi** (en az 0, tam sayıya yuvarlanır)

- Başarı yüzdesi: biten kampanyalar (`SUCCESSFUL`, `FAILED`, `SUSPENDED`) içinde `SUCCESSFUL` olanlar.
- Diğer iki yüzde, sonuçlanmış veya tahmini tarihi geçmiş fiziksel ödüllere göre hesaplanır.
- Geç teslimat: tahmini tarihten sonra gelen, tarihi geçtiği hâlde gelmeyen, kaybolan veya iade edilen ödül. Gönderi hiç oluşturulmamışsa da sayılır.
- Onaylanmış rapor: yalnızca `RESOLVED` raporlar.
- Hiç kampanyası bitmemiş creator'ın skoru `null` döner; frontend bunu "henüz skor yok" gibi göstermeli.
- Kod: `features/analytics/repository/AnalyticsRepository.java`, `findCreatorRecords`.
- Frontend'deki örnek sayılar (`admin/reports/_lib/sample-data.ts`) bu formülle birebir tutmaz.

### Yetkiler
Anketleri ve gönderileri kampanya sahibi ve **bütün ekip üyeleri** yönetebilir (proje şartı 2e).
Kabul edilmemiş davet yetki vermez. Ödeme bilgisi içeren kampanya analizini yalnızca sahibi görür.

### Frontend ile uyuşmayan yerler
- **Referral linki:** Backend, raporda yazdığı gibi kullanıcı ID'si bekler. Frontend örneği kullanıcı adı taşıyor (`?ref=talhab`).
- **Gönderi adresi:** Backend, raporda yazdığı gibi adresi backer profilinden kopyalar. Frontend'deki metin anket cevabından alındığını söylüyor.
- **Gönderi oluşturma:** Gönderiler kendiliğinden oluşmaz. Ekibin `POST /api/shipments` çağırması için bir buton gerekir.

### Eksik bildirim tipi
Anket gönderilince bildirim gitmez, çünkü `NotificationType` ve `12_notification.sql` içinde anket tipi yok.

## Kontrol listesi
- [x] `CampaignGateway.java` gerçek campaign servisine bağlandı.
- [x] Pledge onayı, deadline işi ve iade, gerçek campaign koduyla test edildi (119 test).
- [ ] Askıya alma için admin ucu yazıldı.
- [ ] Uygulama tarayıcıdan uçtan uca denendi.
