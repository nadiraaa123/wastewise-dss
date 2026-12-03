// report_history.js
// Logic for the Riwayat Laporan (Report History) page.
//
// TODO (next step): once /report-history route sends real data via
// data_access.py, REPORTS_DATA (injected inline in report_history.html from
// Flask) will be populated and this file no longer needs the fallback below.
// Basis wilayah & jumlah TPS mengacu pada dataset SILIKA DLH DKI Jakarta
// (DATASET.csv). Detail per-laporan pada FALLBACK_REPORTS adalah data
// ilustratif yang disusun mengikuti proporsi jumlah TPS tiap wilayah pada
// dataset asli, karena dataset sumber hanya berisi agregat per wilayah
// (belum berupa log laporan individual).
const FALLBACK_REPORTS = [{"id": "RPT-20260707-004", "tanggal": "2026-07-07", "lokasi": "TPS Cipayung", "kecamatan": "Cipayung", "wilayah": "Jakarta Timur", "kode_wilayah": "JKT-TM-04", "volume": 6.7, "status": "Diproses"}, {"id": "RPT-20260707-012", "tanggal": "2026-07-07", "lokasi": "TPS Kawasan Sawah Besar", "kecamatan": "Sawah Besar", "wilayah": "Jakarta Pusat", "kode_wilayah": "JKT-PS-01", "volume": 40.1, "status": "Menunggu Verifikasi"}, {"id": "RPT-20260707-022", "tanggal": "2026-07-07", "lokasi": "TPS Kawasan Kalideres", "kecamatan": "Kalideres", "wilayah": "Jakarta Barat", "kode_wilayah": "JKT-BR-03", "volume": 10.0, "status": "Selesai"}, {"id": "RPT-20260706-018", "tanggal": "2026-07-06", "lokasi": "Pasar Johar Baru", "kecamatan": "Johar Baru", "wilayah": "Jakarta Pusat", "kode_wilayah": "JKT-PS-01", "volume": 10.5, "status": "Selesai"}, {"id": "RPT-20260705-031", "tanggal": "2026-07-05", "lokasi": "TPS Sementara Jl. Kramat Jati Raya", "kecamatan": "Kramat Jati", "wilayah": "Jakarta Timur", "kode_wilayah": "JKT-TM-04", "volume": 37.5, "status": "Ditolak"}, {"id": "RPT-20260705-033", "tanggal": "2026-07-05", "lokasi": "TPS Kawasan Pademangan", "kecamatan": "Pademangan", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 18.8, "status": "Menunggu Verifikasi"}, {"id": "RPT-20260702-013", "tanggal": "2026-07-02", "lokasi": "TPS Kawasan Tanjung Priok", "kecamatan": "Tanjung Priok", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 24.3, "status": "Diproses"}, {"id": "RPT-20260701-029", "tanggal": "2026-07-01", "lokasi": "Pasar Kembangan", "kecamatan": "Kembangan", "wilayah": "Jakarta Barat", "kode_wilayah": "JKT-BR-03", "volume": 10.8, "status": "Selesai"}, {"id": "RPT-20260630-008", "tanggal": "2026-06-30", "lokasi": "TPS 3R Palmerah", "kecamatan": "Palmerah", "wilayah": "Jakarta Barat", "kode_wilayah": "JKT-BR-03", "volume": 24.2, "status": "Diproses"}, {"id": "RPT-20260629-010", "tanggal": "2026-06-29", "lokasi": "Bank Sampah Kalideres", "kecamatan": "Kalideres", "wilayah": "Jakarta Barat", "kode_wilayah": "JKT-BR-03", "volume": 47.1, "status": "Selesai"}, {"id": "RPT-20260628-003", "tanggal": "2026-06-28", "lokasi": "TPS Kawasan Sawah Besar", "kecamatan": "Sawah Besar", "wilayah": "Jakarta Pusat", "kode_wilayah": "JKT-PS-01", "volume": 29.1, "status": "Selesai"}, {"id": "RPT-20260627-019", "tanggal": "2026-06-27", "lokasi": "Bank Sampah Kebon Jeruk", "kecamatan": "Kebon Jeruk", "wilayah": "Jakarta Barat", "kode_wilayah": "JKT-BR-03", "volume": 34.2, "status": "Ditolak"}, {"id": "RPT-20260626-017", "tanggal": "2026-06-26", "lokasi": "TPS Sementara Jl. Cilincing Raya", "kecamatan": "Cilincing", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 42.4, "status": "Selesai"}, {"id": "RPT-20260626-024", "tanggal": "2026-06-26", "lokasi": "Pasar Ciracas", "kecamatan": "Ciracas", "wilayah": "Jakarta Timur", "kode_wilayah": "JKT-TM-04", "volume": 9.0, "status": "Selesai"}, {"id": "RPT-20260626-034", "tanggal": "2026-06-26", "lokasi": "TPS Sementara Jl. Pademangan Raya", "kecamatan": "Pademangan", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 14.4, "status": "Menunggu Verifikasi"}, {"id": "RPT-20260625-015", "tanggal": "2026-06-25", "lokasi": "TPS 3R Pancoran", "kecamatan": "Pancoran", "wilayah": "Jakarta Selatan", "kode_wilayah": "JKT-SL-05", "volume": 19.6, "status": "Menunggu Verifikasi"}, {"id": "RPT-20260624-028", "tanggal": "2026-06-24", "lokasi": "TPS 3R Tanjung Priok", "kecamatan": "Tanjung Priok", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 9.5, "status": "Selesai"}, {"id": "RPT-20260623-036", "tanggal": "2026-06-23", "lokasi": "Bank Sampah Tambora", "kecamatan": "Tambora", "wilayah": "Jakarta Barat", "kode_wilayah": "JKT-BR-03", "volume": 45.3, "status": "Selesai"}, {"id": "RPT-20260622-011", "tanggal": "2026-06-22", "lokasi": "TPS Sementara Jl. Tanah Abang Raya", "kecamatan": "Tanah Abang", "wilayah": "Jakarta Pusat", "kode_wilayah": "JKT-PS-01", "volume": 25.8, "status": "Selesai"}, {"id": "RPT-20260619-005", "tanggal": "2026-06-19", "lokasi": "TPS Sementara Jl. Kelapa Gading Raya", "kecamatan": "Kelapa Gading", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 28.0, "status": "Selesai"}, {"id": "RPT-20260617-032", "tanggal": "2026-06-17", "lokasi": "TPS Cilincing", "kecamatan": "Cilincing", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 44.0, "status": "Diproses"}, {"id": "RPT-20260616-009", "tanggal": "2026-06-16", "lokasi": "Bank Sampah Pademangan", "kecamatan": "Pademangan", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 17.6, "status": "Selesai"}, {"id": "RPT-20260615-037", "tanggal": "2026-06-15", "lokasi": "TPS Kramat Jati", "kecamatan": "Kramat Jati", "wilayah": "Jakarta Timur", "kode_wilayah": "JKT-TM-04", "volume": 24.9, "status": "Selesai"}, {"id": "RPT-20260614-002", "tanggal": "2026-06-14", "lokasi": "TPS Kawasan Penjaringan", "kecamatan": "Penjaringan", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 23.4, "status": "Selesai"}, {"id": "RPT-20260612-006", "tanggal": "2026-06-12", "lokasi": "Bank Sampah Tebet", "kecamatan": "Tebet", "wilayah": "Jakarta Selatan", "kode_wilayah": "JKT-SL-05", "volume": 29.3, "status": "Selesai"}, {"id": "RPT-20260612-021", "tanggal": "2026-06-12", "lokasi": "TPS Kawasan Koja", "kecamatan": "Koja", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 4.7, "status": "Selesai"}, {"id": "RPT-20260611-030", "tanggal": "2026-06-11", "lokasi": "Pasar Duren Sawit", "kecamatan": "Duren Sawit", "wilayah": "Jakarta Timur", "kode_wilayah": "JKT-TM-04", "volume": 13.4, "status": "Diproses"}, {"id": "RPT-20260608-016", "tanggal": "2026-06-08", "lokasi": "TPS Sementara Jl. Kramat Jati Raya", "kecamatan": "Kramat Jati", "wilayah": "Jakarta Timur", "kode_wilayah": "JKT-TM-04", "volume": 14.0, "status": "Selesai"}, {"id": "RPT-20260606-020", "tanggal": "2026-06-06", "lokasi": "TPS Sementara Jl. Pademangan Raya", "kecamatan": "Pademangan", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 14.6, "status": "Selesai"}, {"id": "RPT-20260605-007", "tanggal": "2026-06-05", "lokasi": "TPS Kawasan Penjaringan", "kecamatan": "Penjaringan", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 31.4, "status": "Diproses"}, {"id": "RPT-20260605-014", "tanggal": "2026-06-05", "lokasi": "Pasar Duren Sawit", "kecamatan": "Duren Sawit", "wilayah": "Jakarta Timur", "kode_wilayah": "JKT-TM-04", "volume": 35.0, "status": "Selesai"}, {"id": "RPT-20260605-025", "tanggal": "2026-06-05", "lokasi": "TPS Sementara Jl. Kebayoran Baru Raya", "kecamatan": "Kebayoran Baru", "wilayah": "Jakarta Selatan", "kode_wilayah": "JKT-SL-05", "volume": 23.7, "status": "Ditolak"}, {"id": "RPT-20260605-027", "tanggal": "2026-06-05", "lokasi": "TPS Cipayung", "kecamatan": "Cipayung", "wilayah": "Jakarta Timur", "kode_wilayah": "JKT-TM-04", "volume": 31.2, "status": "Menunggu Verifikasi"}, {"id": "RPT-20260604-001", "tanggal": "2026-06-04", "lokasi": "Pasar Pademangan", "kecamatan": "Pademangan", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 27.8, "status": "Selesai"}, {"id": "RPT-20260604-023", "tanggal": "2026-06-04", "lokasi": "Bank Sampah Cipayung", "kecamatan": "Cipayung", "wilayah": "Jakarta Timur", "kode_wilayah": "JKT-TM-04", "volume": 42.4, "status": "Selesai"}, {"id": "RPT-20260602-035", "tanggal": "2026-06-02", "lokasi": "Bank Sampah Jagakarsa", "kecamatan": "Jagakarsa", "wilayah": "Jakarta Selatan", "kode_wilayah": "JKT-SL-05", "volume": 38.9, "status": "Ditolak"}, {"id": "RPT-20260601-026", "tanggal": "2026-06-01", "lokasi": "TPS Gambir", "kecamatan": "Gambir", "wilayah": "Jakarta Pusat", "kode_wilayah": "JKT-PS-01", "volume": 27.8, "status": "Diproses"}, {"id": "RPT-20260601-038", "tanggal": "2026-06-01", "lokasi": "TPS Kawasan Koja", "kecamatan": "Koja", "wilayah": "Jakarta Utara", "kode_wilayah": "JKT-UT-02", "volume": 32.9, "status": "Selesai"}];

// REPORTS_DATA is injected inline in report_history.html from the Flask route.
// Fall back to the illustrative dataset above if Flask hasn't wired it up yet.
const REPORTS = (typeof REPORTS_DATA !== 'undefined' && REPORTS_DATA.length > 0)
    ? REPORTS_DATA
    : FALLBACK_REPORTS;

const STATUS_STYLE = {
    'Selesai': 'bg-primary-container text-on-primary-container',
    'Diproses': 'bg-tertiary-container text-on-tertiary-container',
    'Menunggu Verifikasi': 'bg-secondary-container text-on-secondary-container',
    'Ditolak': 'bg-error-container text-on-error-container'
};

const ROWS_PER_PAGE = 10;
let currentPage = 1;
let filteredReports = [...REPORTS];

function formatTanggal(isoDate) {
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatVolume(vol) {
    return `${vol.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Ton`;
}

function renderSummary() {
    const total = REPORTS.length;
    const selesai = REPORTS.filter(r => r.status === 'Selesai').length;
    const proses = REPORTS.filter(r => r.status === 'Diproses' || r.status === 'Menunggu Verifikasi').length;
    const totalVolume = REPORTS.reduce((sum, r) => sum + r.volume, 0);

    document.getElementById('stat-total').textContent = `${total} Laporan`;
    document.getElementById('stat-selesai').textContent = `${selesai} Laporan`;
    document.getElementById('stat-proses').textContent = `${proses} Laporan`;
    document.getElementById('stat-volume').textContent = `${totalVolume.toLocaleString('id-ID', { maximumFractionDigits: 1 })} Ton`;
}

function applyFilters() {
    const query = (document.getElementById('table-search').value || '').toLowerCase().trim();
    const status = document.getElementById('filter-status').value;
    const wilayah = document.getElementById('filter-wilayah').value;

    filteredReports = REPORTS.filter(r => {
        const matchQuery = !query ||
            r.id.toLowerCase().includes(query) ||
            r.lokasi.toLowerCase().includes(query) ||
            r.kecamatan.toLowerCase().includes(query);
        const matchStatus = !status || r.status === status;
        const matchWilayah = !wilayah || r.wilayah === wilayah;
        return matchQuery && matchStatus && matchWilayah;
    });

    currentPage = 1;
    renderTable();
}

function renderTable() {
    const tbody = document.getElementById('report-table-body');
    const totalRows = filteredReports.length;
    const totalPages = Math.max(1, Math.ceil(totalRows / ROWS_PER_PAGE));
    currentPage = Math.min(currentPage, totalPages);

    const start = (currentPage - 1) * ROWS_PER_PAGE;
    const pageRows = filteredReports.slice(start, start + ROWS_PER_PAGE);

    if (pageRows.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-12 text-on-surface-variant">
                    <div class="flex flex-col items-center gap-2">
                        <span class="material-symbols-outlined text-[40px] opacity-40">search_off</span>
                        <p class="font-body-md text-body-md">Tidak ada laporan yang cocok dengan pencarian/filter Anda.</p>
                    </div>
                </td>
            </tr>`;
    } else {
        tbody.innerHTML = pageRows.map(r => `
            <tr class="border-b border-outline-variant last:border-0 transition-colors">
                <td class="py-3.5 px-3 font-label-md text-label-md text-primary whitespace-nowrap">${r.id}</td>
                <td class="py-3.5 px-3 font-body-md text-body-md text-on-surface-variant whitespace-nowrap">${formatTanggal(r.tanggal)}</td>
                <td class="py-3.5 px-3 font-body-md text-body-md text-on-surface">${r.lokasi}</td>
                <td class="py-3.5 px-3 font-body-md text-body-md text-on-surface-variant whitespace-nowrap">${r.kecamatan}</td>
                <td class="py-3.5 px-3 font-body-md text-body-md text-on-surface-variant whitespace-nowrap">${r.wilayah}</td>
                <td class="py-3.5 px-3 font-label-md text-label-md text-on-surface text-right whitespace-nowrap">${formatVolume(r.volume)}</td>
                <td class="py-3.5 px-3">
                    <span class="status-pill ${STATUS_STYLE[r.status] || 'bg-surface-container text-on-surface-variant'}">${r.status}</span>
                </td>
                <td class="py-3.5 px-3">
                    <div class="flex items-center justify-center gap-2">
                        <button class="w-9 h-9 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-all" title="Lihat Detail" onclick="viewDetail('${r.id}')">
                            <span class="material-symbols-outlined text-[20px]">visibility</span>
                        </button>
                        <button class="w-9 h-9 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-all" title="Download Laporan" onclick="downloadReport('${r.id}')">
                            <span class="material-symbols-outlined text-[20px]">download</span>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    document.getElementById('table-count-info').textContent =
        `Menampilkan ${pageRows.length} dari ${totalRows} laporan`;

    renderPagination(totalPages, totalRows);
}

function renderPagination(totalPages, totalRows) {
    const controls = document.getElementById('pagination-controls');
    const info = document.getElementById('pagination-info');
    info.textContent = totalRows === 0 ? 'Halaman 0 dari 0' : `Halaman ${currentPage} dari ${totalPages}`;

    let html = `
        <button class="w-10 h-10 flex items-center justify-center rounded-lg border border-outline-variant hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed" ${currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})">
            <span class="material-symbols-outlined">chevron_left</span>
        </button>`;

    const maxButtons = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    startPage = Math.max(1, endPage - maxButtons + 1);

    for (let p = startPage; p <= endPage; p++) {
        if (p === currentPage) {
            html += `<button class="w-10 h-10 flex items-center justify-center rounded-lg bg-primary text-on-primary font-bold">${p}</button>`;
        } else {
            html += `<button class="w-10 h-10 flex items-center justify-center rounded-lg border border-outline-variant hover:bg-surface-container-low" onclick="goToPage(${p})">${p}</button>`;
        }
    }

    html += `
        <button class="w-10 h-10 flex items-center justify-center rounded-lg border border-outline-variant hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed" ${currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})">
            <span class="material-symbols-outlined">chevron_right</span>
        </button>`;

    controls.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    renderTable();
    document.querySelector('.overflow-x-auto').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function viewDetail(id) {
    const report = REPORTS.find(r => r.id === id);
    if (!report) return;
    alert(
        `Detail Laporan ${report.id}\n\n` +
        `Tanggal: ${formatTanggal(report.tanggal)}\n` +
        `Lokasi: ${report.lokasi}\n` +
        `Kecamatan: ${report.kecamatan}\n` +
        `Wilayah: ${report.wilayah} (${report.kode_wilayah})\n` +
        `Volume Sampah: ${formatVolume(report.volume)}\n` +
        `Status: ${report.status}`
    );
}

function downloadReport(id) {
    const report = REPORTS.find(r => r.id === id);
    if (!report) return;
    const content =
        `LAPORAN PENGANGKUTAN SAMPAH\n` +
        `============================\n` +
        `ID Laporan   : ${report.id}\n` +
        `Tanggal      : ${formatTanggal(report.tanggal)}\n` +
        `Lokasi       : ${report.lokasi}\n` +
        `Kecamatan    : ${report.kecamatan}\n` +
        `Wilayah      : ${report.wilayah} (${report.kode_wilayah})\n` +
        `Volume Sampah: ${formatVolume(report.volume)}\n` +
        `Status       : ${report.status}\n\n` +
        `Dokumen ini dihasilkan otomatis oleh sistem DLH DKI Jakarta AI Decision Support.\n`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// === Event listeners ===
document.getElementById('table-search').addEventListener('input', applyFilters);
document.getElementById('filter-status').addEventListener('change', applyFilters);
document.getElementById('filter-wilayah').addEventListener('change', applyFilters);
document.getElementById('reset-filter').addEventListener('click', () => {
    document.getElementById('table-search').value = '';
    document.getElementById('filter-status').value = '';
    document.getElementById('filter-wilayah').value = '';
    applyFilters();
});

// === Inisialisasi ===
renderSummary();
renderTable();