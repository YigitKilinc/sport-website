# SportLive: Futbol Skor Uygulaması

Bu proje, Maçkolik ve SofaScore benzeri, React ve Spring Boot tabanlı bir futbol skor uygulamasıdır.

## 🚀 Başlangıç

### 1. Backend (Java Spring Boot)
Backend projesi H2 veritabanı kullanır ve 8080 portunda çalışır.

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

**Veritabanı Konsolu:** [http://localhost:8080/h2-console](http://localhost:8080/h2-console)
- JDBC URL: `jdbc:h2:mem:sportdb`
- Kullanıcı: `sa`
- Şifre: (boş)

### 2. Frontend (React + Vite)
Frontend projesi 5173 portunda çalışır.

```bash
npm install
npm run dev
```

## 🔑 Dış API Bağlantısı (API-Football)
Gerçek zamanlı verileri çekmek için bir API anahtarına ihtiyacınız vardır.
1. [API-Football](https://dashboard.api-football.com/) üzerinden kayıt olun ve API anahtarınızı alın.
2. `backend/src/main/java/com/sporsite/backend/client/SportsApiClient.java` dosyasındaki `apiKey` değişkenine kendi anahtarınızı yazın.

## 🇹🇷 Özellikler
- **Türkçe Arayüz:** Tüm bileşenler ve veriler yerelleştirilmiştir.
- **Premium Tasarım:** Karanlık tema, yumuşak geçişler ve modern tipografi.
- **Gerçek Logolar:** Takım logoları dış API üzerinden dinamik olarak çekilir.
- **Canlı Skorlar:** Dakika bazlı simülasyon ve canlı maç takibi.
