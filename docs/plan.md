# Dokumen Rencana Aplikasi POS Toko Buah

## Ringkasan

Aplikasi tahap pertama adalah POS `touch-first` untuk tablet yang mengikuti cara kerja toko buah tradisional: harga sangat dinamis, satu jenis buah bisa dijual dengan harga berbeda pada hari yang sama, dan kasir sering melayani beberapa pelanggan paralel. Sistem tidak akan memakai model POS retail biasa yang menganggap satu produk punya satu harga tetap. Sebagai gantinya, sistem memakai konsep `display aktif`, yaitu representasi buah yang benar-benar sedang dipajang di rak/keranjang dengan harga aktif tertentu.

Tujuan tahap pertama:

- mempercepat dan merapikan transaksi kasir
- mencatat penjualan per buah dan per display
- membedakan penjualan stok lama vs stok baru lewat display
- memungkinkan perubahan harga instan
- mendukung banyak transaksi terbuka sekaligus
- mencetak struk thermal sederhana

## Model Operasional

Unit operasional utama adalah `display aktif`, bukan sekadar master buah.

Contoh:

- `Salak Rak A` -> stok lama -> `19.000/kg`
- `Salak Rak B` -> stok baru -> `21.000/kg`

Dengan model ini:

- kasir menjual berdasarkan buah yang benar-benar ada di rak
- perubahan harga tidak perlu membuat produk baru
- toko tetap bisa menganalisis penjualan per kelompok stok/display
- sistem tetap dekat dengan cara kerja lapangan saat ini

Master buah tetap ada, tetapi hanya sebagai referensi dasar. Penjualan, harga aktif, dan laporan harian berjalan di level display.

## Pengguna dan Peran

- `Kasir`
  Mengelola transaksi, memilih display, input berat, parkir transaksi, ubah harga cepat bila diizinkan, checkout tunai, dan cetak struk.
- `Admin`
  Menyiapkan daftar buah/display aktif, mengubah harga banyak item, mengaktifkan/nonaktifkan display, dan melihat laporan.

Tahap pertama cukup mendukung satu titik kasir aktif dengan satu tablet dan satu printer thermal.

## Fitur Inti Tahap 1

### 1. Master Buah

Admin dapat membuat dan mengelola daftar buah dasar:

- nama buah
- singkatan/kode opsional
- status aktif/nonaktif

Master ini tidak menyimpan satu harga tetap yang dipakai transaksi. Harga transaksi berasal dari display aktif.

### 2. Display Aktif

Display adalah entitas yang dipakai kasir saat menjual. Setiap display minimal menyimpan:

- buah yang direferensikan
- nama/label display
- harga aktif per kg
- catatan asal stok, misalnya `stok lama` atau `stok baru`
- status aktif/nonaktif
- waktu terakhir perubahan harga

Aturan:

- harga display berlaku langsung saat disimpan
- harga display boleh diubah admin atau kasir sesuai hak akses
- display dapat dibuat sebelum toko buka atau spontan saat toko berjalan

### 3. Transaksi Draft dan Parkir

Kasir tidak hanya menangani satu transaksi penuh dari awal sampai akhir. Sistem harus mendukung:

- draft aktif
- transaksi parkir
- kembali membuka transaksi parkir untuk menambah item
- checkout saat pelanggan benar-benar selesai

Parkir transaksi memakai `warna kartu` sebagai bantuan visual cepat. Warna:

- dipilih saat kasir menekan tombol `Parkir`
- tidak wajib unik
- boleh dipakai ulang tanpa batas

Karena warna tidak unik, tiap kartu parkir harus menampilkan:

- warna kartu
- total sementara
- jumlah item
- waktu terakhir aktif

Opsional untuk tahap lanjut:

- ikon tambahan
- label singkat
- urutan prioritas visual

### 4. Input Item

Alur item:

1. kasir pilih display
2. kasir input berat manual dari timbangan
3. sistem hitung subtotal
4. item masuk ke draft aktif

Data yang disimpan per item:

- display
- nama buah/display saat itu
- berat
- harga/kg saat itu
- subtotal
- waktu input

Aturan penting:

- harga item terkunci saat item dimasukkan
- perubahan harga display setelah itu tidak mengubah item lama
- jika salah input, item dihapus lalu diinput ulang
- tahap 1 tidak menyediakan edit inline item

### 5. Checkout Tunai

Saat pelanggan selesai:

- kasir buka draft terkait
- kasir melihat total transaksi
- kasir input uang tunai diterima
- sistem hitung kembalian
- sistem simpan transaksi final
- sistem cetak struk
- draft ditutup dan slot dibersihkan

Tahap 1 hanya mendukung tunai. QRIS, transfer, split payment, retur, dan void pasca-checkout belum masuk.

### 6. Struk

Struk dicetak via browser ke printer thermal. Isi minimum:

- nomor transaksi
- tanggal/jam
- daftar item
- berat per item
- harga/kg per item
- subtotal per item
- total belanja
- uang diterima
- kembalian

Tujuan tahap 1 adalah struk sederhana yang bisa langsung dipakai operasional, bukan integrasi printer tingkat lanjut.

### 7. Laporan Harian

Laporan minimum tahap 1:

- total penjualan harian
- penjualan per buah
- penjualan per display
- jumlah item/baris terjual
- omzet per display
- pembandingan display yang mewakili stok lama vs baru

Laporan ini hanya memakai transaksi yang sudah selesai checkout.

## Alur Penggunaan

### Setup Harian

- admin membuka daftar buah/display
- admin mengaktifkan display yang akan dijual hari itu
- admin mengisi atau memperbarui harga aktif
- bila ada kebutuhan mendadak, kasir tetap bisa membuat display baru

### Transaksi Biasa

- pelanggan datang membawa buah
- kasir timbang dan input item
- jika pelanggan selesai, langsung checkout
- jika pelanggan pergi memilih buah lain, transaksi diparkir

### Transaksi Paralel

- pelanggan A ditimbang lalu pergi lagi
- kasir parkir transaksi A dengan warna
- pelanggan B dilayani pada draft lain
- pelanggan A kembali
- kasir memilih kartu parkir A berdasarkan warna + total + jumlah item + waktu aktif
- kasir menambah item dan melanjutkan transaksi

### Perubahan Harga Cepat

- admin/kasir mengubah harga display
- perubahan berlaku langsung untuk item berikutnya
- item lama di draft tetap memakai harga saat awal dimasukkan

## Struktur Data Konseptual

Entitas utama:

- `Fruit`
- `Display`
- `SaleDraft`
- `SaleItem`
- `CompletedSale`

Relasi:

- satu `Fruit` dapat punya banyak `Display`
- satu `SaleDraft` punya banyak `SaleItem`
- satu `CompletedSale` adalah snapshot final dari satu draft saat checkout

## Aturan Bisnis

- harga berlaku instan saat disimpan
- harga terkunci per item saat item dibuat
- display adalah unit jual utama
- warna transaksi parkir bukan identifier unik
- koreksi item dilakukan lewat hapus dan input ulang
- checkout menutup transaksi permanen
- laporan hanya menghitung transaksi selesai

## Batas Scope Tahap 1

Tidak dibangun dulu:

- integrasi timbangan otomatis
- QRIS/transfer/split payment
- retur/void setelah checkout
- penjadwalan harga masa depan
- manajemen stok detail dan sisa stok realtime
- perhitungan laba/margin detail
- multi-cabang
- multi-kasir serentak
- audit log kompleks
- label pelanggan berbasis teks wajib

## Kriteria Sukses

Tahap pertama dianggap berhasil jika:

- kasir dapat melayani beberapa pelanggan paralel tanpa menghafal manual
- perubahan harga dapat dilakukan cepat tanpa membingungkan histori transaksi
- penjualan per display dapat dilacak dengan rapi
- transaksi tunai dan struk berjalan stabil di tablet
- admin bisa menyiapkan display harian tanpa proses rumit
- data penjualan harian cukup untuk evaluasi buah/display yang paling laku

## Risiko Utama dan Mitigasi

- `Terlalu banyak input`
  Mitigasi: UI sentuh, tombol besar, minim teks, parkir pakai warna.
- `Kasir salah pilih transaksi parkir`
  Mitigasi: kartu besar dengan total, item count, dan waktu aktif.
- `Harga sering berubah`
  Mitigasi: ubah harga instan langsung dari kasir/admin, histori tetap aman per item.
- `Display terlalu banyak`
  Mitigasi: manajemen display aktif/nonaktif dan pencarian/filter sederhana pada UI kasir.
- `Tablet dan printer thermal tidak konsisten`
  Mitigasi: gunakan cetak berbasis browser dulu pada tahap 1, bukan integrasi driver khusus.

## Arah Implementasi Setelah Dokumen Ini

Tahap implementasi sebaiknya dibagi menjadi:

1. fondasi data `fruit`, `display`, `draft`, `sale`, `sale_item`
2. layar kasir touch-first
3. parkir transaksi berwarna
4. checkout tunai dan struk
5. manajemen display/harga
6. laporan harian per buah/display

## Asumsi yang Dikunci

- perangkat utama kasir adalah tablet
- ada satu printer thermal
- berat diinput manual dari timbangan yang sudah ada
- pembayaran tahap 1 hanya tunai
- satu titik kasir aktif pada tahap pertama
- warna slot boleh dipakai ulang dan tidak membatasi jumlah transaksi terbuka
