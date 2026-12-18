# Başka modüllerle kesişen yerler (BE3 – money)

BE3 modülleri: `wallet`, `pledge`, `survey`, `fulfillment`, `analytics`.

Kimse kendi klasörünün dışına çıkmazsa git conflict'i beklenmez. Asıl risk, merge
temiz geçtiği hâlde metot adı, parametre veya davranış uyuşmadığı için kodun
derlenmemesi ya da yanlış çalışmasıdır. Bu dosya o bağlantıları listeler.

Durumlar:
- **Var**: kod şu an bu branch'te mevcut.
- **Merge bekliyor**: arkadaşımız yazdığını söyledi, bu branch'te henüz yok, imzası doğrulanmadı.

Java yolları `backend/src/main/java/com/crowdfunding/backend/` altına,
SQL yolları `backend/src/main/resources/db/` altına göredir.

## 1. BE3'ün çağıracağı, başkalarına ait kod

| Dosya | Kısım | BE3'te kullanılacağı yer | Durum |
|---|---|---|---|
| `features/campaign/service/` (dosya adı merge sonrası netleşecek) | `unlockStretchGoals` | `pledge`: pledge onayı (P2, 4. adım) | Merge bekliyor |
| aynı | `changeStatus` → `SUCCESSFUL` | `pledge`: deadline işi (DL3, 1. adım) | Merge bekliyor |
| aynı | `changeStatus` → `FAILED` | `pledge`: deadline işi (DL4, 1. adım) | Merge bekliyor |
| `features/notification/service/NotificationService.java` | `notifyBackers(campaignId, type, message)` | `pledge`: deadline işi ve pledge iadesi | Var |
| aynı | `notifyTeam(campaignId, type, message)` | `pledge`: deadline işi | Var |
| aynı | `notify(memberId, campaignId, type, message)` | `fulfillment`: teslimat raporu sonuçlanınca | Var |
| `features/notification/model/NotificationType.java` | `CAMPAIGN_FUNDED`, `CAMPAIGN_FAILED`, `REPORT_RESOLVED` | `pledge`, `fulfillment` | Var |
| `config/PlatformProperties.java` | `platformFeeRate`, `referralRate` | `pledge`: deadline işi (DL3) | Var |
| `config/SchedulingConfig.java` | `@Scheduled` desteği | `pledge`: deadline işi | Var |
| `security/AuthUser.java` | `userId()` | Tüm BE3 controller'ları | Var |
| `common/exception/`, `common/response/` | Hata sınıfları, `PageResponse` | Tüm BE3 modülleri | Var |

`notifyBackers` yalnızca `HELD` pledge'lere bildirim gönderir. Bu yüzden pledge
durumu değişmeden **önce** çağrılmalıdır.

### Merge sonrası bağlanacak tek dosya: `features/pledge/service/CampaignGateway.java`

Pledge modülü campaign metotlarını yalnızca bu dosyadan çağırır. Üç metodun içi
merge sonrası gerçek çağrılarla değiştirilecek, başka dosya değişmeyecek:

| `CampaignGateway` metodu | Çağıracağı kod | Merge öncesi davranış |
|---|---|---|
| `unlockStretchGoals` | campaign `unlockStretchGoals` | Log'a uyarı yazar, pledge normal kaydedilir |
| `markSuccessful` | campaign `changeStatus` → `SUCCESSFUL` | Hata verir, deadline işlemi geri alınır, para hareket etmez |
| `markFailed` | campaign `changeStatus` → `FAILED` | Aynı |

### Campaign metotları için merge sonrası kontrol
- [ ] `changeStatus`, kampanya beklenen durumda (`LIVE`) değilse güncelleme yapmıyor ve bunu çağırana bildiriyor. Aksi hâlde ödeme iki kez yapılabilir.
- [ ] İki metot da çağıranın transaction'ına katılıyor (`REQUIRES_NEW` değil).
- [ ] `unlockStretchGoals`, toplamı hesaplamadan önce `StretchGoal` satırlarını ayrı bir `SELECT ... FOR UPDATE` ile kilitliyor.

## 2. Başkalarının çağıracağı, BE3'e ait kod

| Dosya | Kısım | Kullanan | Durum |
|---|---|---|---|
| `features/wallet/service/WalletService.java` | `createWallet(memberId)` | `features/user/service/AuthService.java`, `register` | Var, imzası değişmemeli |
| `features/pledge/service/PledgeReleaseService.java` | `releasePledges(campaignId, type, backerMessage)` | `campaign`: kampanyayı askıya alma | Var |

Askıya alma sırası, tek transaction içinde:
1. Kampanya durumu `SUSPENDED` yapılır.
2. `releasePledges(campaignId, NotificationType.CAMPAIGN_SUSPENDED, mesaj)` çağrılır. Parayı iade eder, backer'lara bildirim gönderir, pledge'leri `REFUNDED` yapar.

`PledgeReleaseService`, campaign servisini çağırmaz. Çağırırsa Spring'de döngüsel
bağımlılık oluşur ve uygulama açılmaz.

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

`analytics` bunlara ek olarak diğer tabloları da okuyabilir. Modül yazılınca burası güncellenecek.

## 4. URL'ler

`security/SecurityConfig.java`:
- `GET /api/campaigns/**` herkese açık. BE3'ün kişisel verileri bu yolun altına konmayacak.
- `/api/admin/**` yalnızca admin. Teslimat raporu yönetimi bu yolun altında olacak.
- Listede olmayan diğer yollar yalnızca `MEMBER` rolüne açık. Cüzdan, pledge ve anket uçları buraya girer.

## Merge sonrası
- [ ] `backend` klasöründe `.\mvnw.cmd compile` hatasız çalışıyor.
- [ ] `CampaignGateway.java` gerçek campaign servisine bağlandı.
- [ ] `changeStatus` ve `unlockStretchGoals` gerçek imzaları 1. tabloya yazıldı.
- [ ] Pledge onayı, deadline işi ve askıya alma uçtan uca denendi.
