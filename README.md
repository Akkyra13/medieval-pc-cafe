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

![ERD Medieval PC Cafe](erd.svg)

### Trigger & Aturan Integritas
- `trg_before_insert_pc` (`fn_generate_id_pc`): auto-generate `id_pc` per zona (`CM-01`, `NB-01`, `RY-01`, maksimal 99 unit/zona).
- Event `creating` di model `Pc`: auto-assign `ip_address` berformat `192.168.{id_zona}.{n}` dengan batas oktet ke-4 maksimal `.254`.
- `trg_before_insert_transaksi` (`fn_generate_id_transaksi`): auto-generate `id_transaksi` berformat `TRX-000001` s.d. `TRX-999999`.
- `trg_sync_status_pc` (`fn_sync_status_pc`): otomatis mengubah `status_pc` menjadi `'O'` saat sesi aktif di-insert, menolak login ke PC `'M'` atau yang sedang terpakai (`FOR UPDATE`), dan mengembalikan status ke `'A'` saat logout atau sesi aktif dihapus.
- Composite key `saldo_waktu`: ditangani di model `SaldoWaktu` lewat `$incrementing = false`, override `setKeysForSaveQuery()`, helper `findComposite()`, serta relasi pivot `belongsToMany` di `Akun` dan `Zona`.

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
| Manajemen PC | x | x | o | o |
| Manajemen Paket Billing | x | x | x | o |

Daftar Data Master dan Transaksi
---------------------------------

### Data Master & Tabel Referensi

| Kategori | Nama Tabel | Primary Key | Keterangan |
|:---|:---|:---|:---|
| Data Master | `akun` | `id_akun` | Pengelolaan data akun Admin, Kasir, dan Pelanggan beserta `saldo_deposit` |
| Data Master | `pc` | `id_pc` (`CHAR(5)`) | Pengelolaan unit PC per zona, IP otomatis (maks. `.254`), dan status (`A`/`O`/`M`) |
| Data Master | `paket_billing` | `id_paket` | Pengelolaan katalog paket reguler & hemat per zona, durasi, harga, dan status aktif |
| Referensi RBAC | `hak_akses` | `id_akses` | Referensi peran pengguna (`Admin`, `Kasir`, `Pelanggan`) |
| Referensi Zona | `zona` | `id_zona` | Referensi kelas area PC (`Commoner`, `Noble`, `Royalty`) beserta spesifikasi hardware |
| Tabel Saldo | `saldo_waktu` | `(id_akun, id_zona)` | Dompet sisa waktu bermain pelanggan per zona |

### Transaksi

| Proses Transaksi | Tabel Terkait | Pelaku & Mekanisme |
|:---|:---|:---|
| Self Top Up / Pembelian Paket Billing | `transaksi`, `detail_transaksi` | Pelanggan membuat pesanan multi-item (*header–detail* dengan `qty`) secara non-tunai (`id_akun_kasir` bernilai `null`, `kode_referensi` terisi) |
| Transaksi Tunai di Kasir | `transaksi`, `detail_transaksi`, `saldo_waktu` | Kasir/Admin memproses pembelian tunai (`id_akun_kasir` terisi) dan menambah `sisa_waktu_menit` pada `saldo_waktu` |
| Perubahan / Pelunasan Status Transaksi | `transaksi`, `saldo_waktu` | Alur lintas role: pembaruan `status_pembayaran` menjadi `'Lunas'` sekaligus memperbarui saldo waktu pelanggan |
| Mulai Sesi Bermain (Login PC) | `sesi_bermain`, `pc` | Mencatat `waktu_login` pelanggan; trigger `trg_sync_status_pc` otomatis mengubah `status_pc` menjadi `'O'` (*Occupied*) dan menolak PC `'M'` atau terpakai |
| Akhiri Sesi Bermain (Logout PC) | `sesi_bermain`, `pc`, `saldo_waktu` | Mencatat `waktu_logout` dan `durasi_terpakai_menit`; trigger mengembalikan `status_pc` menjadi `'A'` (*Available*) dan memotong `saldo_waktu` |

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

Seluruh akun bawaan dari `DatabaseSeeder.php` menggunakan **password default: `123456`**.

| ID | Username | Nama | Hak Akses | No. Telp | Saldo Deposit |
| :-: | :--- | :--- | :--- | :--- | ---: |
| 1 | `admin_fahri` | OP Fahri (Admin) | Admin (`1`) | `081200001111` | Rp 0 |
| 2 | `kasir_renata` | OP Renata (Shift Pagi) | Kasir (`2`) | `081200002222` | Rp 0 |
| 3 | `capuri` | Oguri "Devour" Cap | Pelanggan (`3`) | `081299881122` | Rp 45.000 |
| 4 | `viper987` | Alex "Viper" Pratama | Pelanggan (`3`) | `081234567890` | Rp 15.000 |
| 5 | `waylay1023` | Waylay Pro | Pelanggan (`3`) | `084823484583` | Rp 120.000 |
