# Seedline (CrowdFunding-CS353) — Birleştirilmiş E2E Bug Listesi ve İş Bölümü

**Tarih:** 25 Aralık 2026  
**Baz Alınan Commit:** `main` (`e87d242` — `fix/frontend-test-findings` merge edilmiş hal)  
**Kaynak:** 4 paralel adversariyel QA ajanının canlı E2E testleri + ekip içi ikinci bağımsız QA turunun tekilleştirilmiş ve kaynak kod (`file:line`) seviyesinde doğrulanmış birleşik listesi.

---

## Özet Tablo

| Sorumlu | Critical | High | Medium | Low | Toplam |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Backend — Burak** *(Kampanya & Ödül)* | 1 | 2 | 3 | 1 | **7** |
| **Backend — Yavuz** *(Para, Teslimat & Analitik)* | 0 | 2 | 4 | 0 | **6** |
| **Backend — Taha** *(Oturum, Güvenlik & Yorumlar)* | 0 | 3 | 4 | 0 | **7** *(+1 CORS notu)* |
| **Frontend — Talha (Group A)** | 1 | 8 | 19 | 7 | **35** *(dosya çakışması yok)* |
| **Frontend — Ege (Group B)** | 1 | 6 | 8 | 7 | **22** *(dosya çakışması yok)* |
| **Tekilleştirilmiş Genel Toplam** | **1** | **16** | **30** | **12** | **59 benzersiz açık bug** |

> **Not:** İkinci QA turunda raporlanan 4 madde (`?ref=` kaybolması, Admin `Suspend` onay diyaloğu, Admin onay sonrası `Approved` mesajının kalması, `"submitted 20d left"` etiketi) `fix/frontend-test-findings` ile `main` (`e87d242`) üzerinde **zaten düzeltilmiştir** ve aşağıdaki açık listeye dahil edilmemiştir.

---

## 1. Backend Ekibi (20 Bug + 1 Config Notu)

> **Bölüşüm:** Burak 7, Yavuz 6, Taha 7 bug + CORS notu. Her bug tek kişide sayılır ve dosyalar çakışmayacak şekilde ayrılmıştır. Tek istisna BUG-03: `CampaignService.eligibility()` kısmını Burak yapar, bug Taha'da sayılır.

### 1.1 Backend — Burak (7 Bug) — Kampanya & Ödül

> **Kapsam:** `features/campaign` (`CampaignService`, `CampaignRepository`, `CampaignRequest`) ve `features/reward` (`RewardService`, `ItemRequest`, `ShippingRequest`).

#### Critical (1)
- **[BUG-01] Dijital ödül indirme linkinde Stored XSS (`javascript:` / `data:` kabul ediliyor)** *(Ortak — BE kısmı)*
  - **Yer:** `backend/src/main/java/com/crowdfunding/backend/features/reward/dto/request/ItemRequest.java:16`, `RewardService.java:70-85`
  - **Sorun:** `link` alanında protokol kontrolü yok; `javascript:alert(1)` ve `data:text/html,...` `201 Created` ile kaydediliyor.
  - **Çözüm:** `URI.create(link)` ile yalnızca `http` / `https` şeması ve geçerli `host` zorunlu kılınmalı.

#### High (2)
- **[BUG-05] `LIVE`, `SUCCESSFUL`, `FAILED` ve `SUSPENDED` kampanyalarda ekip daveti açılıp kabul edilebiliyor**
  - **Yer:** `CampaignService.java:209-237`, `CampaignRepository.java:328-349`
  - **Sorun:** `invite()` ve `respond(accept=true)` kampanya durumunu (`status`) kontrol etmiyor; askıya alınmış veya bitmiş kampanyalara yeni ekip üyesi eklenebiliyor.
  - **Çözüm:** Davet oluşturma ve kabul etmede kampanya durumu kontrol edilmeli (`SUSPENDED`/`FAILED`/`SUCCESSFUL` durumlarında `409 CAMPAIGN_NOT_EDITABLE`).
- **[BUG-07] 60 gün / 0 gün (bugün) kampanya süresi off-by-one çelişkisi** *(Ortak — BE kısmı)*
  - **Yer:** `CampaignRepository.java:213`, `CampaignRequest.java`
  - **Sorun:** Tam 60 gün (`bugün + 60g`) `CURRENT_TIMESTAMP + INTERVAL '60 days'` nedeniyle reddedilirken, bugün (`0 gün`) bitişli kampanya `POST /submit` ile `204` geçiyor.
  - **Çözüm:** `submit` en az 24 saat, en fazla 60×24 saat kabul eder. Üst sınır takvim gününe gevşetilmez: `chk_campaign_duration` (`03_campaign.sql:24`) onay anında aynı 60×24 saati kontrol ediyor. Frontend buna göre 1–59 gün seçtirir (Talha kısmı).

#### Medium (3)
- **[BUG-16] Explore aramasında kaçışsız `ILIKE` joker karakterleri (`%`, `_`)** — `CampaignRepository.java:108,126`: `?q=%25` veya `_` tüm kampanyaları döndürüyor (`STRPOS(LOWER(...), LOWER(:q)) > 0` kullanılmalı).
- **[BUG-25] Fiziksel ödül tahmini teslimat tarihi kampanya bitişinden önce seçilebiliyor** *(Ortak — BE kısmı)* — `ShippingRequest.java:14`, `RewardService.saveItem`, `CampaignRepository.submit`: `estimated_delivery_date > deadline` kontrolü eklenmeli.
- **[BUG-29] `fundingGoal` yükseltilince mevcut stretch goal'lar sessizce geçersizleşiyor** *(Ortak — BE kısmı)* — `CampaignRepository.save()`: yeni `fundingGoal` mevcut stretch goal'lardan büyük/eşitse uyarı/hata verilmeli.

#### Low (1)
- **[BUG-59] Davetli kişi kampanyaya bağış yapınca daveti kabul edemiyor, davet reddedilene kadar pending kalıyor** *(Yeni)* — Destek kaydı oluşunca bekleyen davet otomatik geçersizleştirilebilir veya UI/BE mesajı netleştirilebilir.

#### Ortak iş (sayıya dahil değil)
- **[BUG-03 — Burak kısmı]** `CampaignService.java:287-293`: `eligibility()` admin kullanıcılar için üye olmadığını belirtmeli. Bug'ın kendisi ve `SecurityConfig` kısmı Taha'da (1.3).

### 1.2 Backend — Yavuz (6 Bug) — Para, Teslimat & Analitik

> **Kapsam:** `features/pledge`, `features/wallet`, `features/fulfillment`, `features/analytics`, `views.sql`, `GlobalExceptionHandler.java` ve BUG-12 için `UserService.java`.

#### High (2)
- **[BUG-12] Destekçi bölge kısıtını atlayabiliyor ve aktif fiziksel desteği varken adresini silebiliyor**
  - **Yer:** `PledgeRepository.java:144-150`, `UserService.java:47-61`
  - **Sorun:** `validate()` yalnızca `b.street IS NOT NULL` bakıyor (ülke-bölge eşleşmesi yok); `PUT /api/me/address` aktif `HELD` veya gönderilmemiş `CAPTURED` fiziksel destek varken adresin tamamen silinmesine (`NULL`) izin veriyor ve fulfillment aşamasında `422 ADDRESS_MISSING` kırılmasına yol açıyor.
  - **Çözüm:** Aktif/kargolanmamış fiziksel desteği olan üyenin adresini boşaltması engellenmeli (veya destek anında adres snapshot'ı alınmalı) ve bölge-ülke uyumu kontrol edilmeli.
- **[BUG-57] Kampanya sahibi/ekip üyesi kendi kampanyasında referans olup %2 kredi alabiliyor** *(Yeni)*
  - **Yer:** `PledgeRepository.java:184-195` (`findReferrer`)
  - **Sorun:** `findReferrer` yalnızca `m.user_id <> :backerId` kontrol ediyor; referans olan kişinin kampanyanın sahibi (`creator_id`) veya `TeamMember` üyesi olup olmadığına bakmıyor.
  - **Çözüm:** `findReferrer` `campaignId` alarak kampanya sahibi ve ekip üyelerini referans olarak hariç tutmalı.

#### Medium (4)
- **[BUG-26] Final teslimat raporu durumlarında boşluklu `resolutionNote` kabul ediliyor** — `DeliveryReportService.java:74-82`: `next.isFinal() && note == null` ise `400 RESOLUTION_NOTE_REQUIRED` dönülmeli.
- **[BUG-32] Admin analytics ters tarih aralığını (`from > to`) `200` ile kabul ediyor ve askıdaki kampanyalar gelecekteki `deadline` gününde sayılıyor** — `AnalyticsService.java:53-76`, `AnalyticsRepository.java:203-210`.
- **[BUG-34] Cüzdan `NUMERIC(12,2)` taşması yanıltıcı `409 CONSTRAINT_VIOLATION` dönüyor** — `WalletRepository.java:58-68`, `GlobalExceptionHandler.java:70-74`: `SQLSTATE 22003` / bakiye üst sınırı `422 WALLET_BALANCE_LIMIT_EXCEEDED` dönmeli.
- **[BUG-58] Çok küçük hedefe büyük bağışta (`$0.01` / `$3M`) `progress_pct` 32-bit `INT` taşması (`409`)** *(Yeni)* — `backend/src/main/resources/db/views.sql:8`: `FLOOR(100 * SUM / goal)::INT` cast'i taşıyor; `BIGINT` veya üst tavan (`LEAST(..., 2147483647)`) kullanılmalı.

### 1.3 Backend — Taha (7 Bug + Config Notu) — Oturum, Güvenlik & Yorumlar

> **Kapsam:** `SecurityConfig.java`, `features/user` (`AuthService`, `UserRepository`, `LoginRequest`; `UserService` hariç), `features/comment`, `application.properties`.

#### High (3)
- **[BUG-03] Admin'in üye uçlarına isteğinde boş gövdeli `403` ve yanlış `eligibility` yanıtı** *(Ortak — BE kısmı)*
  - **Yer:** `SecurityConfig.java:49-50`, `CampaignService.java:287-293`
  - **Sorun:** `403` yanıtında standart JSON `ErrorResponse` dönmüyor; `GET /api/campaigns/{id}/eligibility` admin oturumuna `{"campaignIsLive":true,"notOwnerOrTeam":true}` dönüyor.
  - **Çözüm:** `accessDeniedHandler` standart JSON `ErrorResponse` dönmeli; `eligibility()` admin kullanıcılar için üye olmadığını belirtmeli.
- **[BUG-09] `SUSPENDED` / `DISABLED` hesaplar girişte yanıltıcı "Wrong password" (`401`) alıyor**
  - **Yer:** `UserRepository.java:74-83`, `AuthService.java:70-75`
  - **Sorun:** `findActiveByLogin()` sorgusunda `AND account_status = 'ACTIVE'` bulunduğu için askıdaki hesap doğru şifreyle bile `401 INVALID_CREDENTIALS` alıyor.
  - **Çözüm:** Kullanıcı durum filtresi olmadan çekilip şifre doğrulandıktan sonra `account_status != ACTIVE` ise `403 ACCOUNT_SUSPENDED` / `ACCOUNT_DISABLED` dönülmeli.
- **[BUG-10] `GET /api/pledges/shipping-options` oturumsuz kullanıcıya `401` dönüyor** *(Ortak — BE kısmı)*
  - **Yer:** `SecurityConfig.java:53-63`
  - **Sorun:** Salt-okunur herkese açık kargo seçenekleri ucu `.hasRole("MEMBER")` altında kaldığı için oturumsuz `/campaigns/[id]/pledge` sayfası kırılıyor.
  - **Çözüm:** `GET /api/pledges/shipping-options` `permitAll()` yapılmalı.

#### Medium (4)
- **[BUG-17] Yorumda uzunluk sınırı yok (100KB–200KB kabul ediliyor)** *(Ortak — BE kısmı)* — `CommentRequest.java:9-12`: `@Size(max = 4000)` eklenmeli.
- **[BUG-18] 2+ seviye yanıta yanıt kabul ediliyor ama UI'da kayboluyor** *(Ortak — BE kısmı)* — `CommentRepository.java:59-65`: `hasParent()` içine `AND parent_comment_id IS NULL` eklenmeli.
- **[BUG-21] "Keep me logged in" (opsiyonel)** *(Ortak — BE kısmı)* — Desteklenecekse `LoginRequest.rememberMe` ile oturum çerezi ömrü uzatılmalı (yoksa FE kutuyu kaldıracak).
- **[BUG-30] Jackson `ACCEPT_FLOAT_AS_INT` ondalıklı sayıları integer alanlarda sessizce kesiyor** — `application.properties`: `spring.jackson.deserialization.accept-float-as-int=false` eklenmeli (`1.5` → `1` kesmesi önlensin).

#### Config Notu
- **[NOT — CORS]** Backend şu an yalnızca `localhost:3000` origin'ini kabul ediyor (`3001` → `403`). Geliştirme ortamında başka port kullanılacaksa `application.properties` üzerinden eklenebilir.

---

## 2. Frontend — Talha (Group A — 35 Bug)

> **Kapsam (0 çakışma):** Auth (`/login`, `/register`, `useAuth`), Home (`/`), Explore (`/explore`), Kampanya Detay çekirdeği & Yorumlar (`/campaigns/[id]`, `/campaigns/[id]/comments`), Taslak Editörü (`/start-campaign`), Profil (`/account/profile`), Admin Review & Users (`/admin/review`, `/admin/users`), Genel Üst Çubuk/Mobil Menü (`MemberHeader`, `AccountAvatarLink`, `PublicHeader`, `AdminMobileMenu`, `MobileTabBar`), `lib/format.ts`, `globals.css`.

### Critical (1)
- **[BUG-01] Dijital ödül indirme linki protokol kısıtı** *(Ortak — FE/Talha)* — `start-campaign/_lib/schemas.ts:69`: `z.string().trim().url(...)` içine `https?://` protokol doğrulaması ekle.

### High (8)
- **[BUG-02] Open Redirect (`/login?next=/\evil.com`) & Admin `next` kontrolü** — `login/_components/LoginForm.tsx:22-26,66-70`: ters eğik çizgi/kontrol karakterlerini engelle, same-origin doğrula; `ADMIN` girişinde `/admin*` dışı yolları `routes.adminReview` yap.
- **[BUG-03] Admin oturumunda üye navigasyonu & detay/profil korumaları** *(Ortak — Talha kısmı)* — `AccountAvatarLink.tsx:78-112`, `PrimaryNav.tsx`, `MobileTabBar.tsx:39-70`, `CampaignDetailView.tsx:52,128-140`, `AccountProfilePanels.tsx`: `ADMIN` için üye linklerini ve "Back this campaign" aksiyonunu gizle/engelle.
- **[BUG-04] Logout / hesap değişiminde eksik TanStack Query cache temizliği** — `hooks/useAuth.ts:24-59`: `useLogout` (ve `useLogin`/`useRegister`) içinde `queryClient.clear()` ile önceki kullanıcının tüm önbelleğini sil.
- **[BUG-06] `/start-campaign?id=<id>` salt-okunur ve sahiplik kilidi** — `CampaignDraftEditor.tsx:99,179,223-233,251-329`, `TeamSection.tsx:50`: sahip/`MANAGER` yetki kapısı, `locked` durumunu `SubmitPanel` ve `DraftHeader`'a taşıma, `usePendingInvitations` yalnızca sahip için aktif.
- **[BUG-07] 60 gün / 0 gün süre çelişkisi** *(Ortak — Talha)* — `start-campaign/_lib/utils.ts:12-26`, `schemas.ts:35-48`: banner, kontrol listesi ve Zod doğrulaması **1–59 gün** kabul etsin (bugün + 1 ile bugün + 59 arası); `BasicsSection.tsx:117` ("Up to 60 days from today") ve `CampaignDraftEditor.tsx:104` metinleri de güncellensin. Bitiş saati gün sonu gönderildiği için 60. gün, backend'in 60×24 saat sınırını aşıyor.
- **[BUG-14] `< 900px` mobil/tablet'te `Log out`, `Log in` ve `Start a campaign` yokluğu** — `MemberHeader.tsx`, `AccountAvatarLink.tsx:36,58`, `MobileTabBar.tsx:17-27`, `AccountProfilePanels.tsx`: mobilde erişilebilir giriş/çıkış ve kampanya başlatma bağlantıları ekle.
- **[BUG-15] `768px–899px` tablet navigasyon ölü bölgesi** *(Talha kısmı)* — `MemberHeaderSlot.tsx:17`, `CampaignMobileHeader.tsx`, `MobileTabBar.tsx:39`: kırılma noktalarını tek eşikte (`nav:` / `900px` veya `md:` / `768px`) birleştir *(Ege `PledgeMobileHeader.tsx`'i aynı eşiğe çeker)*.
- **[BUG-53] `/start-campaign` kaydedilmemiş değişiklikleri kaydetmeden incelemeye gönderiyor** *(Yeni)* — `CampaignDraftEditor.tsx:161-178`: `handleSubmit()` öncesinde kirli (unsaved) Step 1 değişikliklerini `PUT` ile kaydet veya kaydetmeye zorla.

### Medium (19)
- **[BUG-17]** `comments/_lib/schemas.ts:21-25` `.max(4000)` + `CommentThreadCard.tsx:65` & `CommentReplyItem.tsx:28` `break-words` ekle.
- **[BUG-18]** `CampaignCommentsView.tsx:41-88` `buildThreads` içindeki yanıt/etiket yapısını tek seviye kuralıyla hizala.
- **[BUG-19]** `CampaignCommentsView.tsx:66-69` `canDelete` yetkisine `teamData` içindeki `MANAGER` rolünü ekle.
- **[BUG-20]** `lib/sample-data/campaigns.ts:135-138` `parseNumericId` için `/^[1-9]\d*$/` ve `<= 2_147_483_647` kontrolü ekle.
- **[BUG-21]** `LoginForm.tsx:136` "Keep me logged in" (bağla veya kaldır), `PasswordField.tsx:35-48` açık/kapalı göz SVG'si, `PasswordStrengthField.tsx` görünürlük toggle'ı.
- **[BUG-22]** `explore/_components/CampaignBrowser.tsx` & `ExploreHeader.tsx`: filtre/arama/sıralamayı URL query ile senkronize et, aramaya 250–300ms debounce ve `maxLength={200}` ekle.
- **[BUG-23]** `CampaignDetailView.tsx:90-93` *(Talha kısmı)*: oturumsuz kullanıcıya ve admin/sahibe yanıltıcı referral linkini gizle/giriş davetine çevir.
- **[BUG-24]** `CommentThreadCard.tsx`, `CommentReplyItem.tsx`, `CommentComposer.tsx`: silme butonunu `isPending` sırasında kilitle; `setDraft('')` / `setReplyOpen(false)` işlemlerini yalnızca `onSuccess` içine taşı.
- **[BUG-25]** `start-campaign/_lib/schemas.ts:53`: fiziksel ödül teslimat tarihinde `estimatedDeliveryDate > deadline` kontrolü ekle.
- **[BUG-28]** `ReviewBoard.tsx:66-69,78,148,225`: kuyruk yenilenince `decisions` haritasını temizle; canlı moderasyon listesinde `size: 12` üstü için sayfalama/arama ekle.
- **[BUG-29]** `start-campaign/_lib/schemas.ts:91-94`, `CampaignDraftEditor.tsx:96-105`: stretch goal `targetAmount > fundingGoal` doğrulaması + `SubmitPanel` kontrol maddesi.
- **[BUG-31]** `start-campaign/_lib/schemas.ts:28-94`, `CampaignDraftEditor.tsx:142,152`: sayısal alanlara max 2 ondalık/basamak sınırı + backend `error.fieldErrors` hatalarını ilgili alanlarda göster.
- **[BUG-38]** `MemberHeader.tsx:5,16,33`, `AccountAvatarLink.tsx:35-48`: `SAMPLE_VIEWER` (`"TB"`) fallback'ini kaldırıp nötr yükleme iskeleti göster.
- **[BUG-39]** `PublicMobileMenu.tsx`, `AccountAvatarLink.tsx`, `AdminMobileMenu.tsx`: `Escape` tuşu ve dış tıklamayla kapanma + `PublicMobileMenu` `X` ikonu.
- **[BUG-40]** `PublicHeader.tsx`, `CreatorsSection.tsx:48`: `/` ana sayfada oturumlu kullanıcıya doğru header ve `/start-campaign` CTA göster.
- **[BUG-41]** *(Talha kısmı)* `/login`, `/register` (`BrandHeadline`/`AuthHeading`), `/campaigns/[id]`, `/explore`, `/start-campaign` 404 ekranlarındaki `<h1>` hiyerarşisini düzelt.
- **[BUG-42]** `TeamSection.tsx:194-198`, `UsersPanel.tsx:78,125-129`, `UserStatusSelect.tsx:36-40`: ham `MANAGER`/`ACTIVE` enum'ları yerine okunabilir etiketler göster.
- **[BUG-54] Bitiş tarihinin UTC+3'te 1 gün kayması** *(Yeni)* — `CampaignDraftEditor.tsx:136` & `lib/campaigns/mappers.ts`: bitiş tarihini yerel saat kayması olmadan (UTC gün tutarlılığıyla) kaydet ve göster.
- **[BUG-55] Kuruşlu tutarların yuvarlanması (`$10.10` → `$10`)** *(Yeni)* — `lib/format.ts:1-4`: `formatCurrency` tam dolarlarda `$10`, kuruş varsa `$10.10` gösterecek şekilde düzeltilmeli.

### Low (7)
- **[BUG-43]** `/campaigns/[id]` — seçili kargo bölgesini `?region=` ile pledge linkine aktar; ölü `#stretch`/`#team` sekmelerini gizle; breadcrumb'a `categoryId` ekle; `ReferralLink`/`ShareButton` clipboard `try/catch` + timer reset; `SUSPENDED` için doğru kilit metni.
- **[BUG-44]** `LoginForm.tsx:44-47` sekme değişiminde `setFieldErrors({})`; `lib/auth/schemas.ts:46-50` yalnızca boşluktan oluşan şifreyi reddet.
- **[BUG-45]** *(Talha kısmı)* `campaigns/[id]/page.tsx:23-29`: geçersiz ID `notFound()` çağrısını `<Suspense>` dışına alarak gerçek HTTP `404` dön.
- **[BUG-47]** `CampaignDraftEditor.tsx:136-140,311` taslak oluşturma toast'unun remount ile silinmesini önle; `RewardTiersSection.tsx:148-160` silinen öğe için açık tier formundaki stale `itemId` temizliği.
- **[BUG-48]** `CategoryTree.tsx:44-56` rename hatasında edit modunu kapatma + `CategoriesPanel.tsx:107` `maxLength={50}`.
- **[BUG-50]** *(Talha kısmı)* `account/profile/_components/AddressForm.tsx:83-123`: `city`, `postalCode`, `country` alan hata metinlerini de render et.
- **[BUG-52]** *(Talha kısmı)* `globals.css:43-44` `--color-placeholder` / `--color-muted` kontrastını `>= 4.5:1` yap; `FeaturedCampaignCard.tsx:48` `1 day to go` tekil kontrolü.

---

## 3. Frontend — Ege (Group B — 22 Bug)

> **Kapsam (0 çakışma):** Cüzdan (`/account/wallet`, `WalletLink`), Destek Akışı (`/campaigns/[id]/pledge`, `/pledge/success`, `PledgeMobileHeader`), Desteklerim (`/account/pledges`), Kampanyalarım (`/account/campaigns`), Takip & Yaratıcılar (`/following`, `/creators/[id]`, `FollowButton`), Bildirimler & Hatırlatıcılar (`/notifications`, `NotificationsLink`, `DeadlineReminder`, `MobileFundingActions`), Admin Raporlar & Analitik (`/admin/reports`, `/admin/analytics`), `QueryErrorMessage`.

### Critical (1)
- **[BUG-01] Dijital ödül indirme `<a href>` güvenli protokol filtresi** *(Ortak — FE/Ege)* — `account/pledges/_components/PledgeOverview.tsx:56-62`: yalnızca `http:` / `https:` protokolüne sahip linkleri tıklanabilir `<a>` olarak render et.

### High (6)
- **[BUG-03] Admin oturumunda Group B sayfaları & sonsuz 10sn polling düzeltmesi** *(Ortak — Ege kısmı)* — `NotificationsPanel.tsx:15-16` (`useUnreadCount` yalnızca `isMember` iken çalışsın — sonsuz 401/403 polling biter!), `QueryErrorMessage.tsx:21-46` (`403` rol uyarısı), `WalletLink.tsx`/`NotificationsLink.tsx` (yalnızca `isMember`), `/account/wallet`, `/account/pledges`, `/account/campaigns`, `/following`, `/notifications`, `/campaigns/[id]/pledge` için `MEMBER` rol kapısı.
- **[BUG-08] Sahip olmayan ekip üyelerinde `New survey` butonunun kilitli kalması** — `FundedCampaignPanels.tsx:16,21`, `NewSurveyForm.tsx:28`: `tiers` listesini sahip-özel `useCampaignAnalytics` yerine `useCampaignTiers(campaignId)`'den çek ve `NewSurveyForm` varsayılan tier'ını senkronize et.
- **[BUG-10] Oturumsuz `/pledge` ekranında `shippingOptions` loading/error durumunda `ships = false` kırılması** *(Ortak — Ege kısmı)* — `PledgeForm.tsx:53-65,76`: yüklenme/hata durumunu "gönderilmiyor" ile karıştırma (özellikle dijital-only tier'da).
- **[BUG-11] Kargo açılmamış `CAPTURED` fiziksel destekte `DeliveryReportPanel` gizli kalıyor** — `PledgesBrowser.tsx:78-84`: `shipment || report` kısıtını kaldırıp `selected.status === 'CAPTURED'` (ve fiziksel ödül veya mevcut rapor) koşuluyla göster.
- **[BUG-13] `/admin/analytics` mobil (`390px`) `+164px` yatay taşma** — `AnalyticsBoard.tsx:161-162,199`: `Top creators` ve `Top referrers` `<Card>` öğelerine `min-w-0` ekle.
- **[BUG-15] Tablet (`768–899px`) `PledgeMobileHeader` kırılma noktası uyumu** *(Ege kısmı)* — `PledgeMobileHeader.tsx`: Talha'nın `MemberHeaderSlot` kırılma noktasıyla aynı eşiğe hizala.

### Medium (8)
- **[BUG-20]** *(Ege kısmı)* `pledge/_lib/utils.ts:69-73` `parseIdParam` içine `<= 2_147_483_647` (`INT32_MAX`) kontrolü ekle.
- **[BUG-23]** *(Ege kısmı)* `useReminders.ts:15-20`, `DeadlineReminder.tsx:34`, `MobileFundingActions.tsx:26`, `FollowButton.tsx`, `CreatorHero.tsx:68-77`: `useCampaignReminder` yalnızca `isMember` iken çalışsın; admin/kendi yaratıcısında `Follow` gizlensin; oturumsuz `FollowButton` login linki versin.
- **[BUG-27]** `PledgesBrowser.tsx:48-49`, `ReportsBoard.tsx:34-36`, `ReportsTable.tsx:24-31`, `AnalyticsBoard.tsx:135-231`: boş filtre sekmesinde `selected` yalnızca `visible` listesinden seçilsin, boş tablo başlıkları gizlensin, analytics boş/yükleniyor satırları eklensin.
- **[BUG-33]** `pledge/_lib/utils.ts:80-83`, `PledgeForm.tsx:161`, `PledgeSummary.tsx:85,93`: 3 ondalıklı sessiz yuvarlamayı (`54.999 -> 55`) engelle, `+` butonlarında tam sent aritmetiği kullan (`65.289999...` hatası), negatif tutarda özette `—` göster, üst sınır doğrula.
- **[BUG-35]** `PledgeSuccessScreen.tsx:76-80,106`, `SuccessHero.tsx:26`: `CAPTURED`/`REFUNDED` için "Total collected"/"Total released" etiketi kullan ve `campaign.status !== 'LIVE'` ise `ReminderCard`'ı gizle.
- **[BUG-36]** `useNotifications.ts:18,25-36`: bildirim silindikten sonra `FEED_KEY` önbelleğini sunucuyla yenile (sayfalama kırılmasın / öğe atlanmasın).
- **[BUG-37]** `FollowingList.tsx:19-20,73`: unfollow sonrası `me.following` cache'ini bayat işaretle (`refetchType: 'none'` veya `staleTime: 0`) ve satır bazlı `pendingIds` tut.
- **[BUG-41]** *(Ege kısmı)* `PledgeMobileHeader.tsx:28`: `/campaigns/[id]/pledge` sayfasındaki ikinci `<h1>` etiketini `<span>`/`<p>` yap.

### Low (7)
- **[BUG-45]** *(Ege kısmı)* `creators/[id]/page.tsx:24-31`: geçersiz ID `notFound()` çağrısını `<Suspense>` dışına alarak gerçek HTTP `404` dön.
- **[BUG-46]** `account/campaigns/_components/CampaignOverview.tsx:37-52`: `PENDING_REVIEW` metnini inceleme süresince düzenlemenin kilitli olduğunu belirtecek şekilde düzelt ve "Edit draft" butonunu yalnızca sahip/`MANAGER` için göster.
- **[BUG-49]** `DeadlineReminder.tsx:21,70`, `AddReminderForm.tsx:92-109`, `(member-layout)/_lib/schemas.ts:47-51`: kalan saatten büyük hatırlatıcı seçeneklerini gizle/kapat, seçim değişince hata sıfırla, boş saat girdisinde doğru mesaj göster.
- **[BUG-50]** *(Ege kısmı)* `AddFundsForm.tsx:35-44,89-99`: `deposit.reset()`, `if (deposit.isPending) return;`, `type="text" inputMode="decimal"`.
- **[BUG-51]** `PledgeForm.tsx:100-107` non-401 check hatasında `confirmState = 'blocked'`; `useConfirmPledge.ts:17-22` destek sonrası `/explore` önbelleğini (`queryKeys.campaigns.all`) geçersiz kıl.
- **[BUG-52]** *(Ege kısmı)* `AnalyticsBoard.tsx:225-228`: `Top referrers` satırında tutarlı para birimi formatı kullan.
- **[BUG-56] Mobil hatırlatıcı 48 saate sabit** *(Yeni)* — `MobileFundingActions.tsx:23,41-44`: kampanyanın kalan süresi 48 saatten azsa uygun daha kısa süre seç (veya 1 saatten azsa gizle) ki `422 REMINDER_TIME_PASSED` hatası vermesin; `copyReferral` içine `try/catch` + reset ekle.
