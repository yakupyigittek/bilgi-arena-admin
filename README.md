# Bilgi Arena Admin Paneli

Bilgi Arena bilgi yarışması uygulamasının yönetim paneli. Yetkili yöneticiler; soru, kategori ve yarışmaları yönetebilir, katılımcı/cevap verilerini ve puan istatistiklerini inceleyebilir. Bu depo **admin arayüzünü** içerir.

## Özellikler

- Firebase Authentication ile yönetici girişi
- Dashboard üzerinde yarışma, kullanıcı, katılım ve puan istatistikleri
- Soru ekleme, düzenleme, silme, arama ve filtreleme
- Quiz oluşturma/düzenleme ve soruları quiz'lere bağlama
- Kategori yönetimi
- Katılımcı ve cevap kayıtlarını inceleme
- Zorluk seviyelerine göre puan ayarları
- CSV/JSON içe ve dışa aktarma
- Material UI tabanlı arayüz ve koyu tema

## Ekran görüntüsü

### Dashboard

![Bilgi Arena Admin Paneli — dashboard](screenshots/Ekran%20görüntüsü%202026-12-18%20051531.png)

### Soru yönetimi

![Bilgi Arena Admin Paneli — soru yönetimi](screenshots/Ekran%20görüntüsü%202026-12-18%20051544.png)

## Teknolojiler

- React 19 ve Create React App (`react-scripts`)
- React Router 7
- Material UI 7, Emotion
- Firebase 12: Authentication ve Cloud Firestore
- date-fns, PapaParse ve file-saver

## Gereksinimler

- Node.js ve npm
- Firebase projesi
- Firebase Authentication'da Email/Password sağlayıcısı
- Uygulamanın kullandığı koleksiyonlar için yapılandırılmış Cloud Firestore

## Yerel kurulum

1. Depoyu klonlayıp bağımlılıkları yükleyin:

	```bash
	npm install
	```

2. Örnek ortam dosyasını kopyalayın ve kendi Firebase Web App yapılandırmanızla doldurun:

	```bash
	cp .env.example .env
	```

	Windows PowerShell'de:

	```powershell
	Copy-Item .env.example .env
	```

	Firebase Console'da **Project settings → General → Your apps** bölümünden Web App yapılandırmasını alın. Gerekli değişkenler `.env.example` içinde listelenmiştir. `.env` Git tarafından yok sayılır; gerçek proje değerlerinizi commit etmeyin.

3. Firebase Console'da **Authentication → Sign-in method** bölümünden **Email/Password** sağlayıcısını etkinleştirin. Firestore'u oluşturun ve uygulamanızın ihtiyaçlarına uygun, kısıtlayıcı güvenlik kurallarını yapılandırın.

4. Bir yönetici hesabı oluşturun:
	- Firebase Console → **Authentication → Users** bölümünde güçlü ve benzersiz parolalı kullanıcı oluşturun.
	- Kullanıcının UID'sini alın.
	- Firestore'da `admin` koleksiyonuna, belge kimliği bu UID olacak şekilde belge ekleyin. Belge en azından `email` alanını Authentication e-posta adresiyle aynı içermelidir; isteğe bağlı olarak `ad_soyad` ekleyebilirsiniz.
	- Parolayı Firestore'a veya kaynak koduna yazmayın. Uygulama artık varsayılan yönetici oluşturmaz.

	Var olan Firebase projenizde eski `admin/default` belgesi varsa, mevcut yöneticinin belgesini kullanıcı UID'siyle eşleşecek şekilde Firebase Console'da taşıyın/oluşturun.

5. Geliştirme sunucusunu başlatın:

	```bash
	npm start
	```

	Uygulama genellikle `http://localhost:3000` adresinde açılır.

## NPM komutları

| Komut | Açıklama |
| --- | --- |
| `npm start` | Geliştirme sunucusunu başlatır |
| `npm test` | Jest/React Testing Library testlerini izleme modunda çalıştırır |
| `npm run build` | Üretim derlemesi oluşturur |

## Firestore veri modeli

Panel, mevcut Bilgi Arena Firebase projesindeki şu koleksiyonlarla çalışacak şekilde hazırlanmıştır:

`admin`, `kullanici`, `kategori`, `soru`, `yarisma`, `yarisma_soru`, `yarisma_katilim`, `kullanici_cevap` ve `config`.