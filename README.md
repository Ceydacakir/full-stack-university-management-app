# Proje - 2 / Temel Üniversite Yönetim Sistemi

Bu proje .NET 8 Web API ve React (Vite) kullanılarak geliştirilmiştir. Docker ve Yerel çalışma talimatları aşağıdadır.

---

## Docker ile Çalıştırma
Bilgisayarınızda kuracağınız **Docker Desktop** ile çalıştırabilirsiniz.

1. Ana dizinde terminali açın.
2. Komutu çalıştırın:
   ```bash
   docker-compose up -d --build
   ```
3. **Erişim:** 
   - **Frontend:** `http://localhost:5173`
   - **Backend (Scalar):** `http://localhost:7125/scalar/`

---

## Yerel Çalıştırma
Geliştirme ortamınızda çalıştırmak için:

### 1. Veritabanı (SQL Server)
`appsettings.Development.json` içindeki `DefaultConnection` bilgisinin yerel SQL Server'ınızla eşleştiğinden emin olun.

### 2. Backend
```bash
cd UniversityManagement
dotnet restore
dotnet ef database update --project UniversityManagement.DataAccess --startup-project UniversityManagement.API
dotnet run --project UniversityManagement.API
```

### 3. Frontend
Yeni terminal açın:
```bash
cd Frontend/university-management-frontend
npm install
npm run dev
```

---

## Giriş Bilgileri

Sistemde 1 tane admin kullanıcısı vardır. Giriş yapıp birkaç fakülte/bölüm ekleyin.

- **Kullanıcı Adı:** `admin`
- **Şifre:** `admin`

---

## Teknolojiler
- **Backend:** .NET 8, EF Core 8, SQL Server
- **Frontend:** React 19, Vite, Tailwind CSS
- **Güvenlik:** JWT, BCrypt Hashing
- **Altyapı:** Docker & Docker Compose