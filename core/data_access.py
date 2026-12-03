"""
core/data_access.py — Lapisan akses data untuk WasteDSS Jakarta (versi Django).

Port 1:1 dari data_access.py (Flask), hanya path resolusi dataset yang
disesuaikan supaya ambil dari BASE_DIR/data/DATASET.xlsx milik proyek Django.

Sumber data utama: DATASET.xlsx, berisi 3 sheet:
  - 01_tps_per_wilayah_real        : jumlah TPS per wilayah (data real SILIKA DLH)
  - 02_ringkasan_timbulan_dki_real : ringkasan timbulan sampah DKI per tahun (real)
  - 03_simulasi_volume_sampah_haria: volume sampah harian per wilayah, simulasi
                                      180 hari (2026-01-01 s.d. 2026-06-29)

SEMUA view di core/views.py & endpoint di chatbot ambil angka dari sini
(bukan hardcode manual), supaya dashboard, fleet, region_detail, alerts,
dan chatbot AI konsisten satu sama lain karena narik dari satu sumber data
yang sama.

Kalau DATASET.xlsx tidak ditemukan, otomatis fallback ke REGION_DATASET
dummy di constants.py supaya app tetap bisa jalan buat demo.
"""

import os
from functools import lru_cache

import pandas as pd
from django.conf import settings

from core.constants import (
    JAKARTA_COORDS,
    REGION_DATASET,
    TRUCK_CAPACITY_TON,
    FLEET_TABLE,
    get_risk_level,
)

DATASET_PATH = settings.DATASET_XLSX_PATH

# Nama wilayah (di dataset) -> key pendek yang dipakai di seluruh app.
# HARUS sinkron dengan key di JAKARTA_COORDS (constants.py) dan REGIONS di
# static/js/region_detail.js.
NAME_TO_KEY = {
    "Jakarta Pusat": "pusat",
    "Jakarta Utara": "utara",
    "Jakarta Barat": "barat",
    "Jakarta Timur": "timur",
    "Jakarta Selatan": "selatan",
    "Kepulauan Seribu": "seribu",
}


def dataset_available() -> bool:
    return os.path.exists(DATASET_PATH)


# --- Loader internal, di-cache biar file cuma dibaca sekali per proses ---

@lru_cache(maxsize=1)
def _load_tps() -> dict:
    """kode_key -> jumlah_tps (data real)."""
    if not dataset_available():
        return {k: v["jumlah_tps"] for k, v in REGION_DATASET.items()}
    df = pd.read_excel(DATASET_PATH, sheet_name="01_tps_per_wilayah_real")
    out = {}
    for _, row in df.iterrows():
        key = NAME_TO_KEY.get(row["wilayah"])
        if key:
            out[key] = int(row["jumlah_tps"])
    return out


@lru_cache(maxsize=1)
def _load_daily_volume() -> pd.DataFrame:
    """DataFrame kolom: tanggal, wilayah, kode_wilayah, volume_sampah_ton,
    ada_event_khusus, region_key. Kosong kalau dataset gak ada."""
    if not dataset_available():
        return pd.DataFrame()
    df = pd.read_excel(DATASET_PATH, sheet_name="03_simulasi_volume_sampah_haria")
    df["region_key"] = df["wilayah"].map(NAME_TO_KEY)
    df["tanggal"] = pd.to_datetime(df["tanggal"])
    return df.sort_values("tanggal")


@lru_cache(maxsize=1)
def _load_ringkasan_dki() -> dict:
    """Ringkasan timbulan sampah DKI per tahun (data real), buat landing page dll."""
    if not dataset_available():
        return {}
    df = pd.read_excel(DATASET_PATH, sheet_name="02_ringkasan_timbulan_dki_real")
    return {
        row["indikator"]: {
            "nilai_ton_per_tahun": row["nilai_ton_per_tahun"],
            "persentase": row["persentase"],
        }
        for _, row in df.iterrows()
    }


# --- Fungsi publik, dipakai views.py & chatbot ---

def get_region_meta(region_key: str) -> dict:
    """Nama, kode, koordinat wilayah — dari constants.py."""
    return JAKARTA_COORDS.get(region_key, JAKARTA_COORDS["timur"])


def get_region_trend(region_key: str, days: int = 7) -> list:
    """List volume_sampah_ton, N hari terakhir (urut lama -> baru), buat chart tren."""
    df = _load_daily_volume()
    if df.empty:
        return REGION_DATASET.get(region_key, REGION_DATASET["timur"])["tren_7_hari"]
    sub = df[df["region_key"] == region_key].sort_values("tanggal").tail(days)
    return sub["volume_sampah_ton"].round(1).tolist()


def get_latest_volume(region_key: str) -> float:
    """Volume di tanggal terakhir yang tersedia di dataset, untuk 1 wilayah."""
    df = _load_daily_volume()
    if df.empty:
        return REGION_DATASET.get(region_key, REGION_DATASET["timur"])["volume_hari_ini"]
    sub = df[df["region_key"] == region_key].sort_values("tanggal")
    if sub.empty:
        return 0.0
    return round(float(sub.iloc[-1]["volume_sampah_ton"]), 1)


def get_latest_date_label() -> str:
    """Tanggal terakhir dataset, format 'DD Bulan YYYY' (Indonesia)."""
    df = _load_daily_volume()
    if df.empty:
        return "-"
    bulan_id = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni",
                "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
    d = df["tanggal"].max()
    return f"{d.day} {bulan_id[d.month]} {d.year}"


def get_jumlah_tps(region_key: str) -> int:
    return _load_tps().get(region_key, 0)


def get_prediction_accuracy(region_key: str) -> float:
    """Skor 'akurasi prediksi' ilustratif berbasis jumlah TPS wilayah.
    Dipakai region_detail (kartu 'Akurasi Model'). Bukan metrik ML riil
    karena model AI penuh (ai_model.py) belum diaktifkan di tahap ini."""
    jumlah_tps = get_jumlah_tps(region_key)
    return round(96 + (jumlah_tps % 10) * 0.3, 1)


def get_all_regions_summary() -> list:
    """List per wilayah: key, name, code, volume_ton, jumlah_tps, risiko.
    Diurutkan volume tertinggi dulu -> dipakai buat 'Wilayah Prioritas' di dashboard."""
    out = []
    for key, meta in JAKARTA_COORDS.items():
        volume = get_latest_volume(key)
        out.append({
            "key": key,
            "name": meta["name"],
            "code": meta["code"],
            "volume_ton": volume,
            "jumlah_tps": get_jumlah_tps(key),
            "risiko": get_risk_level(volume),
        })
    out.sort(key=lambda r: r["volume_ton"], reverse=True)
    return out


def get_dashboard_kpi() -> dict:
    """KPI ringkas buat 4 kartu di atas dashboard + wilayah prioritas + tanggal data."""
    regions = get_all_regions_summary()
    total_hari_ini = round(sum(r["volume_ton"] for r in regions), 1)

    df = _load_daily_volume()
    total_kemarin = None
    if not df.empty and df["tanggal"].nunique() > 1:
        tanggal_unik = sorted(df["tanggal"].unique())
        prev_date = tanggal_unik[-2]
        total_kemarin = round(float(df[df["tanggal"] == prev_date]["volume_sampah_ton"].sum()), 1)

    pct_change = None
    if total_kemarin:
        pct_change = round((total_hari_ini - total_kemarin) / total_kemarin * 100, 1)

    wilayah_risiko_tinggi = sum(1 for r in regions if r["risiko"] in ("Sangat Tinggi", "Tinggi"))
    armada_tersedia = sum(row["tersedia"] for row in FLEET_TABLE)

    return {
        "total_prediksi_ton": total_hari_ini,
        "total_kemarin_ton": total_kemarin,
        "pct_change": pct_change,
        "wilayah_risiko_tinggi": wilayah_risiko_tinggi,
        "top_regions": regions[:3],
        "tanggal_data": get_latest_date_label(),
        "armada_tersedia": armada_tersedia,
    }


def get_ringkasan_dki() -> dict:
    return _load_ringkasan_dki()


def get_fleet_table() -> list:
    """Rekomendasi armada per wilayah. 'dibutuhkan' dihitung dari volume real
    dataset / TRUCK_CAPACITY_TON. 'tersedia' masih angka dummy manual (constants.py)
    karena belum ada data armada real."""
    tersedia_map = {row["wilayah"]: row["tersedia"] for row in FLEET_TABLE}

    out = []
    for key, meta in JAKARTA_COORDS.items():
        volume = get_latest_volume(key)
        dibutuhkan = max(1, round(volume / TRUCK_CAPACITY_TON))
        tersedia = tersedia_map.get(key, 0)
        selisih = tersedia - dibutuhkan
        out.append({
            "wilayah": meta["name"],
            "wilayah_key": key,
            "prediksi": f"{volume:,.0f}".replace(",", "."),
            "tersedia": tersedia,
            "dibutuhkan": dibutuhkan,
            "selisih": selisih,
            "aksi": f"Tambah {abs(selisih)} Unit" if selisih < 0 else "Cukup",
            "kritis": selisih <= -10,
        })
    out.sort(key=lambda r: r["selisih"])
    return out


def get_fleet_summary(fleet_table: list) -> dict:
    """Ringkasan angka total buat kartu atas fleet.html, dihitung dari fleet_table
    (bukan hardcode) supaya selalu konsisten sama tabel di bawahnya."""
    total_prediksi = sum(get_latest_volume(k) for k in JAKARTA_COORDS)
    total_tersedia = sum(r["tersedia"] for r in fleet_table)
    total_dibutuhkan = sum(r["dibutuhkan"] for r in fleet_table)
    wilayah_kritis = sum(1 for r in fleet_table if r["kritis"])
    return {
        "total_prediksi": f"{total_prediksi:,.0f}".replace(",", "."),
        "total_prediksi_raw": f"{total_prediksi:,.0f}".replace(",", "."),
        "armada_tersedia": total_tersedia,
        "armada_dibutuhkan": total_dibutuhkan,
        "kekurangan": max(0, total_dibutuhkan - total_tersedia),
        "wilayah_kritis": wilayah_kritis,
        "total_tersedia": total_tersedia,
        "total_dibutuhkan": total_dibutuhkan,
        "total_selisih": total_tersedia - total_dibutuhkan,
    }


def get_alert_summary(regions: list) -> dict:
    """Ringkasan angka untuk kartu di alerts.html, dihitung dari regions (real)."""
    tinggi = sum(1 for r in regions if r["risiko"] in ("Sangat Tinggi", "Tinggi"))
    sedang = sum(1 for r in regions if r["risiko"] == "Sedang")
    return {
        "tinggi": tinggi,
        "sedang": sedang,
        "total": len(regions),
    }


def get_chatbot_context() -> dict:
    """Ringkasan data real (bukan dummy) yang dikirim ke Groq sebagai konteks,
    supaya chatbot AI menjawab pertanyaan user berdasarkan DATASET.xlsx yang
    sebenarnya, bukan mengarang angka."""
    regions = get_all_regions_summary()
    kpi = get_dashboard_kpi()
    fleet_table = get_fleet_table()
    fleet_summary = get_fleet_summary(fleet_table)
    return {
        "sumber_data": "DATASET.xlsx" if dataset_available() else "dataset dummy (fallback)",
        "tanggal_data_terakhir": get_latest_date_label(),
        "ringkasan_dki_per_tahun": get_ringkasan_dki(),
        "total_prediksi_volume_hari_ini_ton": kpi["total_prediksi_ton"],
        "total_volume_kemarin_ton": kpi["total_kemarin_ton"],
        "persentase_perubahan": kpi["pct_change"],
        "jumlah_wilayah_risiko_tinggi": kpi["wilayah_risiko_tinggi"],
        "wilayah": [
            {
                "nama": r["name"],
                "kode": r["code"],
                "volume_hari_ini_ton": r["volume_ton"],
                "jumlah_tps": r["jumlah_tps"],
                "tingkat_risiko": r["risiko"],
                "tren_7_hari_ton": get_region_trend(r["key"], days=7),
            }
            for r in regions
        ],
        "rekomendasi_armada": fleet_table,
        "ringkasan_armada": fleet_summary,
    }
