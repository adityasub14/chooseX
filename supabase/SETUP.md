# Menyambungkan chooseX ke Supabase

Situs tetap statis di GitHub Pages. Supabase menyediakan database Postgres, login, realtime, dan penyimpanan foto. Selama `lib/cx-config.js` kosong, semua halaman berjalan dalam mode demo.

## 1. Buat project

1. Buka https://supabase.com/dashboard lalu klik **New project**
2. Nama `choosex`, region **Southeast Asia (Singapore)**, simpan password database di tempat aman

## 2. Jalankan skema

1. Buka **SQL Editor > New query**
2. Tempel seluruh isi `supabase/schema.sql`, klik **Run**
3. Skema aman dijalankan ulang bila nanti ada pembaruan

Isinya: 17 tabel sesuai dokumen analisis kebutuhan, Row Level Security di setiap tabel, fungsi RPC untuk semua penulisan nilai dan perubahan status, perhitungan skor di server, audit trail, bucket foto privat `object-photos`, dan realtime untuk tabel `sessions`.

## 3. Atur login

Di **Authentication**:

- **URL Configuration**: Site URL `https://choosex.gunungkebun.com`, tambahkan Redirect URL `https://choosex.gunungkebun.com/**`
- **Sign In / Providers > Email**: aktifkan Email, aktifkan **Confirm email**
- **Email Templates**: di templat **Confirm signup**, **Magic Link**, dan **Reset Password**, pastikan isi email memuat kode `{{ .Token }}` karena halaman masuk meminta kode 6 digit. Contoh isi:

  ```
  <h2>Kode chooseX kamu</h2>
  <p>Masukkan kode ini di halaman masuk: <b>{{ .Token }}</b></p>
  ```

- **SMTP Settings**: layanan email bawaan Supabase hanya mengirim beberapa email per jam. Untuk dipakai sungguhan, sambungkan SMTP sendiri (misalnya Resend, Brevo, atau email domain gunungkebun.com)
- Google dan Microsoft (opsional): aktifkan di **Providers**, Microsoft memakai provider **Azure**

## 4. Isi konfigurasi situs

Di **Project Settings > API** salin **Project URL** dan kunci **anon / publishable**, lalu isi `lib/cx-config.js`:

```js
window.CX_CONFIG = {
  supabaseUrl: 'https://xxxx.supabase.co',
  supabaseAnonKey: 'eyJ...'
};
```

Kunci anon aman di situs publik karena semua akses dijaga RLS. Kunci `service_role` tidak boleh pernah masuk ke repo.

Tambahkan `?demo` di akhir URL halaman mana pun untuk tetap melihat mode demo.

## Cara kerja singkat

- Admin mendaftar di `/auth/`, setelah kode terverifikasi fungsi `cx_bootstrap` membuat ruang kerja (organisasi) dan menjadikannya owner
- Undangan penilai dibuat dari halaman Tim, dasbor menampilkan tombol **Salin tautan** untuk dikirim manual (pengiriman email otomatis menyusul lewat Edge Function)
- Penilai yang menerima undangan otomatis ditugaskan menilai semua kandidat di sesi itu
- Nilai hanya bisa masuk lewat `cx_submit_evaluation`, yang memvalidasi rentang dan langkah skala, mencegah kiriman ganda dengan kunci idempotensi, menghitung skor tertimbang, lalu menaikkan versi hasil
- Kanal realtime hanya membawa baris sesi (nomor versi), bukan nilai mentah, lalu dasbor mengambil ulang ringkasan sesuai hak aksesnya

## Belum termasuk tahap ini

- Aplikasi penilai di ponsel (RPC `cx_my_assignments`, `cx_save_draft`, `cx_submit_evaluation` sudah siap dipakai)
- 2FA aplikasi autentikator untuk admin (Supabase MFA)
- Ekspor PDF dan Excel di server, email undangan otomatis
