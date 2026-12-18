Medieval PC Cafe
========================
we offer online billing service for pc cafes

Anggota Tim
-----------------------
| Nama | NIM | Job Desk |
|:---|:---:|:---|
| Jose Christian Medellu | 434251095 | <ul><li>Database Migrations</li> <li>Models</li> <li>ERD</li></ul>|
| Aksara Dayka Danurdara | 434251096 | <ul><li>Controllers</li> <li>Middleware</li> <li>Routes</li> <li>Git Repo</li> <li>Docker File</li></ul>|
| Fahri Dwi Saputra | 434251105 | <ul><li>Front-end</li> </ul>|

ERD
--------------------------

Matriks Hak Akses
--------------------------------------

>[!Important] Legenda  
> o = dapat mengakses halaman  
> x = tidak dapat mengakses

| Page/Role | Guest | Customer | Kasir | Admin |
|:---:|:---:|:---:|:---:|:---:|
| Login | o | x | x | x |
| Denah PC | o | o | x | x |
| self Top Up Billing | x | o | x | x |
| Account Profile | x | o | x | x |
| Dashboard Admin | x | x | x | o |
| Manajemen Akun | x | x | o | o |
| Manajemen Paket Billing | x | x | o | o |
| Manajemen PC | x | x | o | o |

Daftar Data Master dan Transaksi
---------------------------------

Langkah instalasi
-----------------------

konfigurasi .env
```
APP_NAME="Medieval-PC"
APP_ENV=production
APP_DEBUG=false
APP_URL=http://localhost:8080

LOG_LEVEL=error

DB_CONNECTION=pgsql
DB_HOST=db
DB_PORT=5432
DB_DATABASE=medieval-pc
DB_USERNAME=postgres
DB_PASSWORD=pgsql123

SESSION_DRIVER=file
```

1. >git clone https://github.com/Akkyra13/medieval-pc-cafe

2. *masuk ke folder proyek*

3. >sudo docker compose -f docker-compose.yml up -d --build

4. >sudo docker compose exec app composer install

5. >sudo docker compose exec app chmod -R 777 storage bootstrap/cache

6. >php artisan key:generate

7. >sudo docker compose exec app php artisan migrate:fresh --seed

>[!Important] URL
>website ada di localhost port 8080

Daftar Akun 
---------------------------------
