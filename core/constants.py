"""
core/constants.py — Konstanta terpusat untuk WasteDSS Jakarta (versi Django).

Port 1:1 dari config.py (Flask). Semua angka "dummy" untuk demo lomba
disatukan di sini supaya dashboard, prediction_map, region_detail, dan
fleet SEMUA nunjuk ke satu sumber data yang sama.

Begitu dataset asli / ai_model.py siap, ganti isi dict di bawah lewat
data_access.py — struktur/key-nya biarin tetap sama supaya views.py &
template gak perlu diubah.
"""

import os

# =========================================================================
# 1. PALET WARNA (harus sinkron dengan tailwind.config di base.html)
# =========================================================================
COLORS = {
    "primary": "#446900",
    "primary_container": "#a3e635",
    "on_primary": "#ffffff",
    "on_primary_container": "#416400",
    "secondary": "#3e6a00",
    "secondary_container": "#b9f079",
    "tertiary": "#5f5e61",
    "error": "#ba1a1a",
    "error_container": "#ffdad6",
    "on_error_container": "#93000a",
    "background": "#f9f9f9",
    "surface": "#f9f9f9",
    "outline": "#727a64",
    "outline_variant": "#c2cab0",
}

# Warna badge tingkat risiko (dipakai di dashboard, prediction_map, region_detail)
RISK_COLORS = {
    "sangat_tinggi": "#ba1a1a",   # error
    "tinggi": "#f97316",           # orange-500
    "sedang": "#facc15",           # yellow-400
    "rendah": "#a3e635",           # primary-container
}


# =========================================================================
# 2. WILAYAH DKI JAKARTA — koordinat, kode, jumlah TPS
# =========================================================================
# Key HARUS konsisten dengan REGIONS di static/js/region_detail.js dan
# core/views.py — jangan ganti nama key tanpa update kedua tempat itu.
JAKARTA_COORDS = {
    "pusat":   {"name": "Jakarta Pusat",    "code": "JKT-PS-01", "lat": -6.1805, "lon": 106.8284},
    "utara":   {"name": "Jakarta Utara",    "code": "JKT-UT-02", "lat": -6.1214, "lon": 106.8451},
    "barat":   {"name": "Jakarta Barat",    "code": "JKT-BR-03", "lat": -6.1352, "lon": 106.7594},
    "timur":   {"name": "Jakarta Timur",    "code": "JKT-TM-04", "lat": -6.2250, "lon": 106.9004},
    "selatan": {"name": "Jakarta Selatan",  "code": "JKT-SL-05", "lat": -6.2615, "lon": 106.8106},
    "seribu":  {"name": "Kepulauan Seribu", "code": "JKT-KS-06", "lat": -5.7500, "lon": 106.5667},
}

DEFAULT_REGION = "timur"


# =========================================================================
# 3. THRESHOLD RISIKO (ton/hari) — dipakai buat nentuin badge warna
# =========================================================================
RISK_THRESHOLDS = {
    "sangat_tinggi": 2000,
    "tinggi": 1200,
    "sedang": 600,
    "rendah": 0,
}


def get_risk_level(volume_ton: float) -> str:
    """Konversi angka volume (ton) jadi label risiko, dipakai bareng
    oleh dashboard, prediction_map, dan region_detail biar konsisten."""
    if volume_ton >= RISK_THRESHOLDS["sangat_tinggi"]:
        return "Sangat Tinggi"
    if volume_ton >= RISK_THRESHOLDS["tinggi"]:
        return "Tinggi"
    if volume_ton >= RISK_THRESHOLDS["sedang"]:
        return "Sedang"
    return "Rendah"


# =========================================================================
# 4. KAPASITAS & ARMADA
# =========================================================================
TRUCK_CAPACITY_TON = 55          # NOTE: bukan kapasitas realistis (truk asli ~6-10 ton).
                                  # Diset 55 supaya rasio armada-dibutuhkan tetap masuk akal
                                  # untuk skala demo (148 unit armada se-DKI).
TPS_CAPACITY_TON_PER_DAY = 25    # asumsi ilustratif, bukan angka resmi

FLEET_POOL_TOTAL = 148           # total armada tersedia se-DKI (dummy, demo)


# =========================================================================
# 5. DATASET DUMMY TERPUSAT — fallback kalau DATASET.xlsx tidak ditemukan
# =========================================================================
REGION_DATASET = {
    "pusat":   {"jumlah_tps": 156, "volume_hari_ini": 1304.1, "tren_7_hari": [1182.5, 1102.6, 1144.7, 1350.2, 1382.9, 1421.4, 1304.1]},
    "utara":   {"jumlah_tps": 265, "volume_hari_ini": 1806.0, "tren_7_hari": [2082.3, 2105.1, 2235.9, 2078.2, 3134.9, 2536.2, 1806.0]},
    "barat":   {"jumlah_tps": 120, "volume_hari_ini": 968.5,  "tren_7_hari": [937.0, 978.9, 948.4, 990.4, 1140.0, 1616.5, 968.5]},
    "timur":   {"jumlah_tps": 331, "volume_hari_ini": 2608.4, "tren_7_hari": [2495.0, 2640.0, 2876.1, 2574.8, 2731.1, 3173.5, 2608.4]},
    "selatan": {"jumlah_tps": 193, "volume_hari_ini": 1530.9, "tren_7_hari": [1615.8, 1463.5, 1506.2, 1450.3, 1588.5, 1845.5, 1530.9]},
    "seribu":  {"jumlah_tps": 12,  "volume_hari_ini": 96.3,   "tren_7_hari": [94.8, 84.9, 102.2, 91.6, 118.3, 116.2, 96.3]},
}

# Rekomendasi armada per wilayah (dipakai fleet.html) — "tersedia" masih dummy
# manual dulu karena belum ada data armada real dari DLH.
FLEET_TABLE = [
    {"wilayah": "timur",   "tersedia": 24, "dibutuhkan": 42},
    {"wilayah": "barat",   "tersedia": 30, "dibutuhkan": 36},
    {"wilayah": "selatan", "tersedia": 28, "dibutuhkan": 30},
    {"wilayah": "utara",   "tersedia": 22, "dibutuhkan": 28},
    {"wilayah": "pusat",   "tersedia": 16, "dibutuhkan": 18},
    {"wilayah": "seribu",  "tersedia": 6,  "dibutuhkan": 8},
]
