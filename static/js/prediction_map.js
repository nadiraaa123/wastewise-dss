// prediction_map.js
// Logic specific to the Peta Prediksi Sampah page.

document.addEventListener('DOMContentLoaded', () => {
    const districtMarker = document.querySelector('.animate-pulse');
    if (districtMarker) {
        districtMarker.addEventListener('click', () => {
            console.log('Region Details: Jakarta Timur');
        });
    }
});

// === TANGGAL & JAM REAL-TIME (WIB) ===
function updateLiveDateTime() {
    const now = new Date();
    const dateFormatter = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta'
    });
    const timeFormatter = new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta'
    });

    const dateEl = document.getElementById('live-date');
    if (dateEl) dateEl.textContent = dateFormatter.format(now);

    const footerTimeEl = document.getElementById('footer-last-update');
    if (footerTimeEl) footerTimeEl.textContent = `${timeFormatter.format(now)} WIB`;
}

updateLiveDateTime();
setInterval(updateLiveDateTime, 60 * 1000); // refresh tiap 1 menit