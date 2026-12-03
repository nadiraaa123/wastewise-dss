# WasteWise DSS — DLH DKI Jakarta (versi Django)

Hasil konversi dari versi Flask (`wastedss-flask.zip`) ke **Django**, dengan
UI dan fitur asli dipertahankan 1:1, ditambah:

1. **Chatbot AI floating** (kanan bawah, semua halaman) — ditenagai **Groq**,
   dibekali konteks data REAL dari `DATASET.xlsx` (bukan dummy), jadi bisa
   ditanya soal volume prediksi, wilayah risiko tinggi, rekomendasi armada, dll.
2. **Integrasi dataset nyata** — dashboard, prediction map, detail wilayah,
   fleet, dan alerts sekarang menarik angka langsung dari `data/DATASET.xlsx`
   lewat `core/data_access.py`, bukan angka hardcode di HTML/JS lagi.

## Struktur proyek

```
wastewise_django/
├── manage.py
├── wastedss/            # settings, urls utama
├── core/                # app utama: views, data_access, constants
│   ├── views.py         # port dari app.py (Flask)
│   ├── data_access.py   # baca DATASET.xlsx (pandas)
│   ├── constants.py     # port dari config.py (Flask)
│   └── templatetags/waste_extras.py  # filter `to_json` (pengganti `tojson` Jinja)
├── chatbot/              # app chatbot AI (Groq)
│   ├── services.py       # panggilan ke Groq API + builder konteks data
│   └── views.py          # endpoint POST /api/chatbot/
├── templates/             # semua .html (base, landing, dashboard, dst)
├── static/
│   ├── js/                # js asli + chatbot.js (baru) + region_detail.js (direvisi)
│   └── css/chatbot.css    # style widget chatbot
└── data/DATASET.xlsx      # dataset asli (3 sheet: TPS, ringkasan DKI, simulasi harian)
```

## Instalasi & menjalankan

```bash
# 1. Buat & aktifkan virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Konfigurasi environment
cp .env.example .env
# Buka .env, isi GROQ_API_KEY (daftar gratis di https://console.groq.com)

# 4. Migrasi database (hanya untuk kebutuhan bawaan Django: admin/session)
python manage.py migrate

# 5. Jalankan server
python manage.py runserver
```

Buka `http://127.0.0.1:8000/`.

## Rute halaman (sama seperti versi Flask, path disesuaikan gaya Django)

| Flask (lama)                              | Django (baru)                     |
|--------------------------------------------|------------------------------------|
| `/`                                        | `/`                                 |
| `/dashboard`                               | `/dashboard/`                       |
| `/prediction-map`                          | `/prediction-map/`                  |
| `/region/<kode_wilayah>`                   | `/region/<kode_wilayah>/`           |
| `/fleet`                                   | `/fleet/`                           |
| `/alerts`                                  | `/alerts/`                          |
| `/report-history`                          | `/report-history/`                  |
| `POST /api/predict`                        | `POST /api/predict/`                |
| —                                          | `GET /api/region/<kode_wilayah>/` (baru, dipakai region_detail.js) |
| —                                          | `POST /api/chatbot/` (baru, chatbot AI) |

## Chatbot AI (Groq)

- Endpoint: `POST /api/chatbot/`, body `{"message": "...", "history": [...]}`.
- Setiap request, `chatbot/services.py` memanggil `core/data_access.get_chatbot_context()`
  untuk membangun ringkasan data **real** terbaru (total volume, per-wilayah,
  tren 7 hari, rekomendasi armada) dan mengirimkannya sebagai system prompt ke Groq.
- Kalau `GROQ_API_KEY` belum diisi di `.env`, chatbot akan membalas pesan error yang jelas
  (bukan crash), supaya sisa aplikasi tetap bisa didemokan tanpa API key.
- Model default: `llama-3.3-70b-versatile` (ganti lewat `GROQ_MODEL` di `.env` kalau
  Groq mengganti/deprecate nama model — cek https://console.groq.com/docs/models).

## Integrasi dataset (bukan dummy lagi)

- `core/data_access.py` membaca `data/DATASET.xlsx` (3 sheet: TPS per wilayah,
  ringkasan timbulan DKI per tahun, simulasi volume harian 180 hari) memakai `pandas`.
- Semua angka di dashboard (KPI, wilayah prioritas), prediction map (sidebar +
  popup peta), fleet (kartu ringkasan + tabel armada), alerts (kartu ringkasan),
  dan region detail (volume, akurasi, tren 7 hari, badge risiko) sekarang
  dihitung dari dataset ini — bukan hardcode manual.
- `static/js/region_detail.js` sekarang fetch data wilayah dari
  `GET /api/region/<key>/` (real-time saat ganti wilayah lewat dropdown),
  menggantikan dictionary dummy `REGION_DATASET` yang sebelumnya hardcode di JS.
- Kalau `DATASET.xlsx` tidak ditemukan, sistem otomatis fallback ke data dummy
  di `core/constants.py` supaya aplikasi tetap bisa jalan untuk demo/testing.

## Catatan pengembangan lanjutan

- `POST /api/predict/` masih pakai heuristik sederhana (rata-rata 7 hari
  terakhir) sebagai placeholder — ganti dengan model ML asli begitu
  `ai_model.py` (RandomForestRegressor, disebut di rencana awal) selesai dilatih.
- Kartu contoh di `alerts.html` dan `notifications.js` (mis. "Waste Surge in
  Senen", notifikasi toast) masih skenario ilustratif karena dataset belum
  punya tabel log kejadian/notifikasi real — hanya angka ringkasannya
  (`alert_summary`) yang sudah ditarik dari data real.
- `report_history.html` masih menerima list `reports` kosong dari view
  (belum ada tabel laporan di dataset) — `report_history.js` akan fallback ke
  contoh ilustratif jika `REPORTS_DATA` kosong.

## Deploy production (ringkas)

- Set `DJANGO_DEBUG=false`, isi `SECRET_KEY` acak, isi `ALLOWED_HOSTS`.
- `python manage.py collectstatic` (WhiteNoise akan melayani file statis).
- Jalankan lewat `gunicorn wastedss.wsgi:application`.

## Deploy ke Vercel

Project ini sudah siap deploy ke Vercel (`vercel.json` + `app` di `wastedss/wsgi.py`).
Set environment variables di Vercel → Project → Settings → Environment Variables:

| Key | Nilai |
|---|---|
| `SECRET_KEY` | string acak panjang |
| `DJANGO_DEBUG` | `false` |
| `ALLOWED_HOSTS` | `.vercel.app` |
| `GROQ_API_KEY` | API key Groq kamu (jangan pernah di-commit) |

`.env` asli **tidak** ikut di-commit (lihat `.gitignore`); pakai `.env.example` sebagai template.
