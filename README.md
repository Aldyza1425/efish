# Fisch Enchanting Encyclopedia

Website statis (HTML, CSS, JavaScript, JSON). Tanpa backend.

## Menjalankan di komputer
    python -m http.server 8000
Buka http://localhost:8000. Membuka index.html langsung dari folder tidak bisa karena browser memblokir fetch JSON.

## Deploy ke GitHub Pages
1. Buat repository, unggah seluruh isi folder ini (index.html di root).
2. Settings > Pages > Deploy from a branch > main / (root).
3. Buka URL yang diberikan dan uji ulang semua halaman.

## Memperbarui data
Edit file di `data/`, lalu tambahkan catatan di `changelog.json`.
- Nilai yang belum diketahui isi `null` (tampil sebagai N/A).
- `status`: `verified`, `community`, atau `experimental`.
- Setiap data wajib punya `id` unik, `source`, dan `lastUpdated`.
- Sovereign tidak boleh digabung dengan primary/secondary; affix maksimal satu per pilar.

## Gambar
Taruh PNG di `assets/images/rods/<id>.png` atau `relics/<id>.png`. Jika tidak ada, tampil gambar pengganti.

## Status data (31 Desember 2026)
Semua entri `verified: false`: diambil dari wiki komunitas dan situs panduan, belum diuji di game. Rarity rod/relic belum tersedia (N/A). Wiki resmi fischipedia.org tidak dapat dibuka langsung saat penyusunan; hanya cuplikan hasil pencarian yang dipakai.
