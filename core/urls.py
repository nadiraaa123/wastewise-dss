from django.urls import path

from core import views

urlpatterns = [
    path("", views.landing, name="landing"),
    path("dashboard/", views.dashboard, name="dashboard"),
    path("prediction-map/", views.prediction_map, name="prediction_map"),
    path("region/<str:kode_wilayah>/", views.region_detail, name="region_detail"),
    path("fleet/", views.fleet, name="fleet"),
    path("alerts/", views.alerts, name="alerts"),
    path("report-history/", views.report_history, name="report_history"),
    path("api/predict/", views.api_predict, name="api_predict"),
    path("api/region/<str:kode_wilayah>/", views.api_region_detail, name="api_region_detail"),
]
