# Offline PO Web App

Aplikasi web statis untuk menampilkan spreadsheet Google Sheets, menyimpan data terakhir di browser, dan tetap menampilkan data tersebut saat offline.

## Konfigurasi
File `app.js` sudah diisi dengan Spreadsheet ID yang diberikan.
- `sheetName: ""` membaca tab pertama.
- Jika ingin tab tertentu, isi misalnya `sheetName: "PO DATABASE"` (harus sama persis dengan nama tab).

## Izin Google Sheets
Spreadsheet harus dapat dibaca oleh publik:
1. Buka Google Sheets.
2. Klik **Bagikan / Share**.
3. Pada General access pilih **Anyone with the link**.
4. Role pilih **Viewer**.
5. Simpan.

Jangan gunakan data rahasia atau sensitif pada spreadsheet publik.

## Deploy ke Vercel
1. Ekstrak ZIP ini.
2. Masuk ke https://vercel.com/ dan login.
3. Pilih **Add New → Project**.
4. Hubungkan GitHub, lalu upload folder ini ke repository GitHub baru (atau gunakan metode upload project yang tersedia di akun Vercel).
5. Saat import project, Framework Preset pilih **Other**. Build Command dan Output Directory dapat dikosongkan; Root Directory gunakan folder proyek.
6. Klik **Deploy**.
7. Vercel akan memberikan alamat seperti `https://nama-aplikasi.vercel.app`.

## Cara memakai offline
1. Buka link Vercel saat internet tersedia.
2. Tunggu data spreadsheet selesai dimuat.
3. Di Chrome/Edge pilih Install App atau Add to Home Screen.
4. Setelah pernah dibuka dan data tersinkron, aplikasi dapat dibuka tanpa internet pada perangkat/browser yang sama.
5. Saat online kembali, aplikasi mencoba sinkronisasi otomatis setiap 5 menit dan ketika koneksi pulih.

## Catatan penting
- Ini aplikasi read-only; tidak mengubah spreadsheet.
- Cache data disimpan di browser masing-masing perangkat. Tiap perangkat perlu sinkronisasi pertama kali saat online.
- Data offline adalah salinan sinkronisasi terakhir, bukan data live.
- Sinkronisasi membutuhkan spreadsheet dapat diakses tanpa login Google. Jika organisasi membatasi akses publik, gunakan backend autentikasi yang aman, bukan membuka data sensitif.
- Untuk file yang sangat besar, browser localStorage memiliki batas penyimpanan; gunakan IndexedDB bila data mencapai puluhan ribu baris atau berukuran besar.
