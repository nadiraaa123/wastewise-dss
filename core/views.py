"""
core/views.py — View utama WasteDSS Jakarta (versi Django).

Port 1:1 dari app.py (Flask). Semua angka diambil dari core/data_access.py
(yang baca DATASET.xlsx), bukan hardcode manual, supaya landing, dashboard,
prediction_map, region_detail, fleet, dan alerts SEMUA konsisten satu sama
lain karena narik dari satu sumber data yang sama.

TODO (tahap berikutnya): /api/predict masih pakai heuristik sederhana
(rata-rata 7 hari terakhir) sebagai placeholder. Ganti dengan panggilan
ke ai_model.py (RandomForestRegressor) begitu modelnya siap dipakai.
"""

import json

from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from core import data_access as da
from core.constants import JAKARTA_COORDS, DEFAULT_REGION, get_risk_level


def landing(request):
    ringkasan = da.get_ringkasan_dki()
    return render(request, "landing.html", {"ringkasan": ringkasan})


def dashboard(request):
    kpi = da.get_dashboard_kpi()
    return render(request, "dashboard.html", {
        "active_page": "dashboard",
        "kpi": kpi,
        "top_regions": kpi["top_regions"],
    })


def prediction_map(request):
    regions = da.get_all_regions_summary()
    kpi = da.get_dashboard_kpi()
    return render(request, "prediction_map.html", {
        "active_page": "prediction_map",
        "regions": regions,
        "top_regions": regions[:3],
        "kpi": kpi,
    })


def region_detail(request, kode_wilayah):
    active_region = kode_wilayah if kode_wilayah in JAKARTA_COORDS else DEFAULT_REGION
    region = da.get_region_meta(active_region)
    volume = da.get_latest_volume(active_region)

    return render(request, "region_detail.html", {
        "active_page": "prediction_map",
        "active_region": active_region,
        "region_name": region["name"],
        "region_code": region["code"],
        "volume_ton": volume,
        "risiko": get_risk_level(volume),
        "jumlah_tps": da.get_jumlah_tps(active_region),
        "tren_7_hari": da.get_region_trend(active_region, days=7),
        "tanggal_data": da.get_latest_date_label(),
        "akurasi": da.get_prediction_accuracy(active_region),
    })


def fleet(request):
    fleet_table = da.get_fleet_table()
    fleet_summary = da.get_fleet_summary(fleet_table)
    return render(request, "fleet.html", {
        "active_page": "fleet",
        "fleet_summary": fleet_summary,
        "fleet_table": fleet_table,
    })


def alerts(request):
    regions = da.get_all_regions_summary()
    alert_summary = da.get_alert_summary(regions)
    return render(request, "alerts.html", {
        "active_page": "alerts",
        "alert_summary": alert_summary,
        "regions": regions,
    })


def report_history(request):
    # TODO: data_access — kirim list laporan asli kalau sudah ada tabel laporan.
    # report_history.js akan fallback ke dataset ilustratif kalau `reports` kosong.
    reports = []
    return render(request, "report_history.html", {
        "active_page": "report_history",
        "reports": reports,
    })


@csrf_exempt
@require_POST
def api_predict(request):
    try:
        data = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        data = {}

    wilayah = data.get("wilayah")
    tanggal = data.get("tanggal")

    if not wilayah or not tanggal:
        return JsonResponse({"error": "wilayah dan tanggal wajib diisi"}, status=400)

    if wilayah not in JAKARTA_COORDS:
        return JsonResponse({"error": f"wilayah '{wilayah}' tidak dikenal"}, status=400)

    # --- PLACEHOLDER sebelum ai_model.py siap ---
    # Heuristik sederhana: rata-rata tren 7 hari terakhir wilayah tsb dari
    # dataset asli. Confidence sengaja diset moderat karena ini bukan model ML.
    tren = da.get_region_trend(wilayah, days=7)
    prediksi = round(sum(tren) / len(tren), 1) if tren else 0.0

    hasil = {
        "wilayah": wilayah,
        "wilayah_nama": JAKARTA_COORDS[wilayah]["name"],
        "tanggal": tanggal,
        "prediksi_volume_ton": prediksi,
        "confidence_score": 65,
        "risiko": get_risk_level(prediksi),
        "catatan": "Estimasi sementara dari rata-rata 7 hari terakhir dataset real. "
                   "Akan digantikan model AI (ai_model.py) di tahap berikutnya.",
    }
    return JsonResponse(hasil)


@require_GET
def api_region_detail(request, kode_wilayah):
    """GET /api/region/<kode_wilayah>/ — data real per wilayah (bukan dummy),
    dipakai oleh static/js/region_detail.js saat user ganti wilayah lewat dropdown."""
    active_region = kode_wilayah if kode_wilayah in JAKARTA_COORDS else DEFAULT_REGION
    meta = da.get_region_meta(active_region)
    volume = da.get_latest_volume(active_region)
    tren = da.get_region_trend(active_region, days=7)

    return JsonResponse({
        "key": active_region,
        "name": meta["name"],
        "code": meta["code"],
        "lat": meta["lat"],
        "lon": meta["lon"],
        "jumlah_tps": da.get_jumlah_tps(active_region),
        "volume_hari_ini": volume,
        "tren_7_hari": tren,
        "risiko": get_risk_level(volume),
        "akurasi": da.get_prediction_accuracy(active_region),
        "tanggal_data": da.get_latest_date_label(),
    })
