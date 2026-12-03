// alerts.js
// Logic for the Peringatan & Notifikasi (Alerts) page.
// Note: mobile sidebar toggle was dropped here since base.html's shared
// header doesn't currently expose a toggle button target — sidebar
// responsiveness should be handled once in base.html/main.js instead
// of per-page, to avoid duplicate/conflicting toggle logic.

document.querySelectorAll('.group').forEach(card => {
    card.addEventListener('click', () => {
        card.style.transform = 'scale(0.99)';
        setTimeout(() => { card.style.transform = 'scale(1)'; }, 100);
    });
});