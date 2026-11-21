# Takipteyim

Günlük alışkanlıklarını takip etmek, hedef koymak ve ilerlemeni görmek için bir mobil uygulama. Expo (React Native) ile yazıldı ve Android'de APK olarak çalışıyor.

## Özellikler

- **Bugün:** O günün alışkanlıklarını işaretle ve ruh halini (1–5) kaydet.
- **Hedefler:** Aylık, seri (streak) ya da elle takip edilen hedefler koy.
- **İstatistik:** Takvim görünümü, seriler, en iyi seri ve tamamlanma oranları.
- **Profil:** Görünen adını değiştir, hatırlatma ve haftalık özet tercihlerini ayarla.
- **Tanıtım (onboarding):** İlk açılışta hazır alışkanlıklardan seçim yap ya da örnek verilerle dene.
- Veriler telefonda saklanır (AsyncStorage). İnternet bağlantısı ya da hesap gerekmez.

## Teknik bilgiler

| | |
|---|---|
| Expo SDK | 58 |
| React Native | 0.88 |
| Yönlendirme | Expo Router (`src/app/`) |
| Yazı tipi | Geist |
| Android paket adı | `com.takipteyim.app` |
| EAS projesi | `@ardaylm/Takipteyim` |

### Klasör yapısı

```
src/
  app/                 Ekranlar (her dosya bir sayfa)
    (tabs)/            Alt menü: Bugün, Hedefler, İstatistik, Profil
    habit/[id].tsx     Alışkanlık detayı
    habit-form.tsx     Alışkanlık ekle/düzenle
    goal-form.tsx      Hedef ekle/düzenle
    edit-name.tsx      İsim düzenleme
    onboarding.tsx     İlk açılış tanıtımı
  components/          Ortak arayüz parçaları (ui, sheet)
  lib/                 Veri, mantık ve tema
    store.tsx          Uygulama verisi ve kayıt
    logic.ts           Seri, oran ve hedef hesapları
    types.ts           Veri tipleri
    templates.ts       Hazır alışkanlıklar ve örnek veri
    theme.ts           Renkler ve stiller
```

## Geliştirme

```powershell
npm install          # bağımlılıkları kur
npx expo start       # geliştirme sunucusunu başlat (Expo Go ile QR okut)
npx expo lint        # kod kontrolü
npx tsc --noEmit     # tip kontrolü
npx expo-doctor      # proje sağlık kontrolü
```

Yeni paket eklerken `npm install` yerine her zaman `npx expo install <paket>` kullan.

## APK alma (Android)

Bir kerelik kurulum tamamlandı: Expo hesabı, `eas.json` ve paket adı hazır.

Yeni APK almak için proje klasöründe şunu çalıştır:

```powershell
npx eas-cli@latest build -p android --profile preview
```

1. Derleme Expo'nun bulut sunucularında yapılır ve genelde 10–20 dakika sürer. Ücretsiz hesapta önce sırada beklenebilir.
2. İlerlemeyi expo.dev → **Takipteyim → Builds** sayfasından takip et.
3. Derleme bitince çıkan QR kodu telefonla okut ya da linki telefonda aç ve **Install**'a bas.
4. Yeni APK eski uygulamanın üzerine güncelleme olarak kurulur, veriler silinmez.

Terminal "Install and run the Android build on an emulator?" diye sorarsa **n** de.

## Güncelleme yolları

- **Yeni APK:** Yukarıdaki derleme komutunu kullan. Yeni bir native paket eklediğinde ya da `app.json` ayarlarını değiştirdiğinde bu yol gerekir.
- **EAS Update (APK'sız güncelleme):** Henüz kurulmadı. Kurulursa yalnızca ekran, tasarım ve yazı değişiklikleri `npx eas-cli@latest update` komutuyla yeni APK olmadan telefona gönderilebilir.
- **Web sitesinden derleme:** expo.dev'de GitHub reposu bağlanırsa **Builds → Build from GitHub** butonuyla terminal kullanmadan derleme başlatılabilir.
