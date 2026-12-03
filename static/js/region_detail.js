// region_detail.js
// Logic for the Detail Wilayah page. Works for ANY region (Jakarta Pusat,
// Utara, Barat, Timur, Selatan, Kepulauan Seribu) - not hardcoded to one.
//
// Data wilayah (volume, jumlah TPS, tren 7 hari, akurasi, risiko) diambil
// REALTIME dari endpoint Django GET /api/region/<kode_wilayah>/, yang
// dihitung langsung dari DATASET.xlsx lewat core/data_access.py. Tidak ada
// lagi dummy dict di file ini.

document.querySelectorAll('.card-shadow').forEach(card => {
    card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-4px)';
        card.style.transition = 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0px)';
    });
});

window.addEventListener('load', () => {
    const bars = document.querySelectorAll('.bg-primary\\/10, .bg-primary\\/15, .bg-primary\\/20, .bg-primary\\/30, .bg-primary\\/25');
    bars.forEach(bar => {
        const targetHeight = bar.style.height;
        bar.style.height = '0';
        setTimeout(() => {
            bar.style.transition = 'height 1s cubic-bezier(0.34, 1.56, 0.64, 1)';
            bar.style.height = targetHeight;
        }, 300);
    });
});

// === DATA WILAYAH DKI JAKARTA (koordinat kota administrasi, dipakai buat cuaca) ===
const REGIONS = {
    pusat:   { name: 'Jakarta Pusat',   code: 'JKT-PS-01', lat: -6.1805, lon: 106.8284 },
    utara:   { name: 'Jakarta Utara',   code: 'JKT-UT-02', lat: -6.1214, lon: 106.8451 },
    barat:   { name: 'Jakarta Barat',   code: 'JKT-BR-03', lat: -6.1352, lon: 106.7594 },
    timur:   { name: 'Jakarta Timur',   code: 'JKT-TM-04', lat: -6.2250, lon: 106.9004 },
    selatan: { name: 'Jakarta Selatan', code: 'JKT-SL-05', lat: -6.2615, lon: 106.8106 },
    seribu:  { name: 'Kepulauan Seribu',code: 'JKT-KS-06', lat: -5.7500, lon: 106.5667 }
};

// currentRegion is seeded from Django via INITIAL_REGION (set inline in region_detail.html)
let currentRegion = typeof INITIAL_REGION !== 'undefined' ? INITIAL_REGION : 'timur';

// === LIVE WEATHER (Open-Meteo, gratis, tanpa API key, real-time) ===
const WEATHER_CODE_MAP = {
    0: ['Cerah', 'sunny'],
    1: ['Cerah Berawan', 'partly_cloudy_day'],
    2: ['Berawan Sebagian', 'partly_cloudy_day'],
    3: ['Berawan', 'cloud'],
    45: ['Berkabut', 'foggy'],
    48: ['Berkabut Tebal', 'foggy'],
    51: ['Gerimis Ringan', 'rainy_light'],
    53: ['Gerimis', 'rainy_light'],
    55: ['Gerimis Lebat', 'rainy'],
    61: ['Hujan Ringan', 'rainy_light'],
    63: ['Hujan', 'rainy'],
    65: ['Hujan Lebat', 'rainy_heavy'],
    80: ['Hujan Lokal', 'rainy'],
    81: ['Hujan Lokal Lebat', 'rainy_heavy'],
    82: ['Hujan Sangat Lebat', 'rainy_heavy'],
    95: ['Badai Petir', 'thunderstorm']
};

async function loadLiveWeather(regionKey) {
    const region = REGIONS[regionKey];
    document.getElementById('weather-desc').textContent = 'Memuat cuaca...';
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${region.lat}&longitude=${region.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Asia%2FJakarta`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Gagal mengambil data cuaca');
        const data = await res.json();
        const cur = data.current;
        const [desc, icon] = WEATHER_CODE_MAP[cur.weather_code] || ['Cerah Berawan', 'sunny'];

        document.getElementById('weather-desc').textContent = desc;
        document.getElementById('weather-temp').textContent = `Suhu saat ini: ${Math.round(cur.temperature_2m)}°C`;
        document.getElementById('weather-icon').textContent = icon;
        document.getElementById('weather-humidity').textContent = `${Math.round(cur.relative_humidity_2m)}%`;
        document.getElementById('weather-wind').textContent = `${Math.round(cur.wind_speed_10m)} km/h`;
    } catch (err) {
        console.warn('Live weather gagal dimuat, pakai data cadangan:', err);
        document.getElementById('weather-desc').textContent = 'Cerah Berawan';
        document.getElementById('weather-temp').textContent = 'Suhu saat ini: 32°C';
        document.getElementById('weather-humidity').textContent = '65%';
        document.getElementById('weather-wind').textContent = '12 km/h';
    }
}

function switchRegion(regionKey) {
    currentRegion = regionKey;
    const region = REGIONS[regionKey];
    document.getElementById('region-name').textContent = region.name;
    document.getElementById('region-name-subtitle').textContent = region.name;
    document.getElementById('region-code').textContent = region.code;
    loadLiveWeather(regionKey);
    loadRegionDataset(regionKey);
}

document.getElementById('region-select').addEventListener('change', (e) => {
    switchRegion(e.target.value);
});

// === RISIKO: warna badge sesuai tingkat risiko (sinkron dengan core/constants.py) ===
const RISK_BADGE_STYLE = {
    'Sangat Tinggi': { bg: 'bg-error-container', text: 'text-on-error-container' },
    'Tinggi':        { bg: 'bg-orange-100',      text: 'text-orange-700' },
    'Sedang':        { bg: 'bg-yellow-100',      text: 'text-yellow-800' },
    'Rendah':        { bg: 'bg-primary-container', text: 'text-on-primary-container' },
};

function updateRiskBadge(risiko) {
    const badge = document.getElementById('region-risk-badge');
    if (!badge) return;
    const style = RISK_BADGE_STYLE[risiko] || RISK_BADGE_STYLE['Sedang'];
    badge.className = `${style.bg} ${style.text} px-4 py-1.5 rounded-full text-label-md font-bold flex items-center gap-2`;
    badge.innerHTML = `<span class="material-symbols-outlined text-[18px]">warning</span>Risiko ${risiko}`;
}

// === DATASET REAL: diambil dari GET /api/region/<key>/ (bukan dummy lagi) ===
async function loadRegionDataset(regionKey) {
    try {
        const res = await fetch(`/api/region/${regionKey}/`);
        if (!res.ok) throw new Error(`API /api/region/${regionKey}/ gagal: ${res.status}`);
        const d = await res.json();
        applyRegionDataset(d);
    } catch (err) {
        console.error('Gagal memuat data wilayah dari server:', err);
        const volEl = document.getElementById('volume-value');
        if (volEl) volEl.innerHTML = `-- <span class="text-body-md font-normal">Tons</span>`;
    }
}

function applyRegionDataset(d) {
    const volEl = document.getElementById('volume-value');
    if (volEl) {
        volEl.innerHTML = `${Number(d.volume_hari_ini).toLocaleString('id-ID', {maximumFractionDigits: 1})} <span class="text-body-md font-normal">Tons</span>`;
    }

    const accEl = document.getElementById('accuracy-value');
    if (accEl) accEl.textContent = `${d.akurasi}%`;

    updateRiskBadge(d.risiko);

    const tren = d.tren_7_hari || [];
    if (tren.length) {
        const maxVal = Math.max(...tren);
        tren.forEach((val, i) => {
            const bar = document.querySelector(`[data-bar-index="${i}"]`);
            const tooltip = document.querySelector(`[data-bar-tooltip="${i}"]`);
            if (bar) {
                const heightPct = Math.max(Math.round((val / maxVal) * 100), 8);
                bar.style.height = `${heightPct}%`;
            }
            if (tooltip) {
                tooltip.textContent = val >= 1000 ? `${(val / 1000).toFixed(1)}k` : `${Math.round(val)}`;
            }
        });
    }
}

// === JAM & TANGGAL REAL-TIME (WIB) ===
function updateLiveTimestamp() {
    const now = new Date();
    const timeFormatter = new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta'
    });
    const el = document.getElementById('last-update');
    if (el) el.textContent = `Update terakhir: ${timeFormatter.format(now)} WIB`;
}

loadLiveWeather(currentRegion);
updateLiveTimestamp();
loadRegionDataset(currentRegion);
setInterval(() => loadLiveWeather(currentRegion), 10 * 60 * 1000); // refresh cuaca tiap 10 menit
setInterval(updateLiveTimestamp, 60 * 1000);   // refresh jam tiap 1 menit
