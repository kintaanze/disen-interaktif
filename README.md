# DISEN INTERAKTIF — Dua Garis Mila

Jalankan lewat Laragon dengan menempatkan folder ini di www, lalu buka alamat lokal folder tersebut. VS Code Live Server juga dapat digunakan. Jangan membuka index.html langsung melalui file:// karena story.json dimuat dengan fetch.

## Kontrol

Klik Start game, lalu klik area atau pilihan yang tersedia pada frame. Pada layar kecil, teks dan tombol juga tersedia di bawah gambar. Tombol roda gigi membuka kontrol permainan. Toolbar menyediakan AUTO, HISTORY, SAVE, LOAD dan RESTART. Klik area permainan untuk melanjutkan dialog. Saat pilihan muncul, pilih salah satu jawaban. SAVE memakai satu slot localStorage pada browser dan alamat yang sama.

## Sumber

Data awal berasal dari ekspor Figma terdahulu. Teks dan navigasi bahasa Inggris diperbarui dari DISEN INTERAKTIF.fig (ekspor 30 Desember 2026) atas persetujuan pengguna. Frame, teks, ukuran, posisi, gambar dan navigasi awal berasal dari canvas Figma yang didekode. Pilihan Bahasa dapat dibuka dari ikon lobby atau toolbar saat bermain. Preferensi tersimpan di browser tanpa mengubah progres. ID frame dipertahankan dalam story.json. Font lokal disertakan bersama lisensi OFL. Aset awal tetap tersedia di assets, sedangkan gambar tambahan dari arsip Figma berada di assets/figma.

## Batas sumber

Frame 98:125 tidak memiliki navigasi lanjutan dalam data Figma yang dibaca. Rangkaian menuju BAD ENDING tidak terhubung dari lobby melalui aksi NAVIGATE yang ditemukan. Karena itu tidak dibuat sambungan cerita baru. BAD ENDING tetap tersimpan sebagai data referensi yang tidak dapat dimainkan. Tidak ada galeri ending dalam antarmuka. SECRET ENDING dan frame penutup bernama into good ending dapat dicapai melalui navigasi sumber.

Frame 134:581 memiliki teks ???? serta aksi klik dan drag dengan target berbeda. Pemutar mengikuti jenis interaksi yang tercatat. Konfirmasi perilaku final pada frame ini masih diperlukan. Tidak ada dialog pengganti yang dibuat.

Transisi menggunakan crossfade. Efek Smart Animate Figma dan detail rendering vektor yang tidak tersedia sebagai gambar belum direplikasi sepenuhnya. Audio asli disertakan, tetapi belum diputar karena hubungan audio dengan scene belum terverifikasi.

## Validasi

Dengan Node.js, jalankan node validate.cjs untuk memeriksa data dan navigasi. Untuk pengujian dalam browser, jalankan server lokal lalu buka tests/browser.html. Pengujian memakai antarmuka permainan di dalam iframe desktop, laptop dan mobile serta memeriksa semua transisi yang terjangkau dalam kedua bahasa dan pemuatan gambar. Gunakan alamat server pengujian terpisah agar slot simpan permainan pribadi tidak berubah.

Frame 92:274 memakai area klik karakter, dilanjutkan ke 92:282, 92:288, dan 92:294. Frame terakhir menyediakan Restart menuju lobby 102:9. Nama Neneng yang ganda di luar ponsel disembunyikan pada frame chat terkait. Dialog linear lainnya dapat dilanjutkan melalui seluruh area permainan. Frame yang tidak terhubung tetap disimpan sebagai referensi dan tidak dapat dimuat melalui permainan.
