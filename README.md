# Portal Yuran SRAR Al-Ulum — GitHub Pages + Google Apps Script

Laman ini menggunakan HTML/CSS/JavaScript biasa untuk frontend, GitHub Pages untuk hosting statik dan Google Sheets/Drive + Apps Script sebagai backend. Tiada hosting berbayar diperlukan untuk mula menggunakannya.

## 1. Muat naik ke GitHub
1. Extract ZIP ini.
2. Buka repositori GitHub `firdausrozman/yuran`.
3. Upload semua kandungan folder ini ke root repositori (pastikan `index.html` berada di root).
4. Commit perubahan.

## 2. Sediakan Google Sheets dan Apps Script
1. Cipta Google Sheet baharu milik akaun sekolah.
2. Dalam Google Sheet: **Extensions → Apps Script**.
3. Gantikan kandungan `Code.gs` dengan fail `google-apps-script/Code.gs` daripada ZIP.
4. Simpan. Pilih fungsi `setup` dan tekan **Run** sekali; beri kebenaran Google.
5. Buka **Project Settings → Script Properties**. Tukar `ADMIN_PASSWORD` kepada kata laluan admin yang kuat. Jangan kongsi kata laluan.
6. Deploy → **New deployment** → pilih **Web app**.
7. Execute as: **Me**. Who has access: **Anyone**. Semak dasar akaun Google sekolah sebelum memilih akses ini.
8. Tekan Deploy dan salin URL yang berakhir dengan `/exec`.

## 3. Sambungkan frontend
1. Buka `config.js` dalam GitHub.
2. Gantikan `TAMPAL_URL_WEB_APP_DI_SINI` dengan URL `/exec` tadi.
3. Semak semula nama sekolah, nama pemegang akaun dan nombor akaun sebelum diterbitkan. Nombor akaun yang disertakan perlu disahkan dengan pihak sekolah.
4. Commit perubahan.

## 4. Aktifkan GitHub Pages
1. Repositori → **Settings → Pages**.
2. Build and deployment: **Deploy from a branch**.
3. Branch: `main`; folder: `/ (root)`.
4. Save. Tunggu sehingga GitHub Pages beri alamat laman.

## 5. Penggunaan
- Murid/penjaga buka laman utama dan hantar maklumat serta bukti transaksi.
- Admin buka `.../admin.html`, log masuk menggunakan `ADMIN_PASSWORD`, semak rekod, buka pautan resit dan pilih Lulus/Tolak.
- Eksport CSV untuk muat turun rekod.

## Penting: keselamatan & batasan
- GitHub Pages hanya hos fail statik. Jangan simpan kata laluan admin atau rahsia backend dalam `config.js`.
- Resit disimpan dalam folder Google Drive peribadi pemilik Apps Script. Jangan ubah kebenaran folder kepada umum. Pautan resit hanya boleh dibuka oleh akaun Google yang diberi akses.
- Frontend menggunakan permintaan `no-cors`; pelayar tidak boleh membaca jawapan server. Oleh itu laman memaklumkan permohonan dihantar, tetapi admin mesti sahkan rekod dalam panel.
- Tetapkan had fail resit; kod memampatkan gambar dan menghadkan saiz sekitar 900KB.
- Sebelum guna sebenar, buat ujian dengan rekod contoh dan sahkan spreadsheet, resit dan perubahan status.
- “Percuma selama-lamanya” tidak boleh dijamin. GitHub Pages dan Apps Script/Sheets mempunyai syarat, kuota dan polisi yang boleh berubah. Penggunaan percuma tertakluk kepada had semasa Google dan GitHub.
- Maklumat akaun bank, harga yuran dan kandungan borang mesti disahkan oleh pihak sekolah sebelum diterbitkan.
