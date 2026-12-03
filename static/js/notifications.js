// notifications.js
// Shared notification dropdown logic, used on every page via base.html.
// TODO: replace this static NOTIFICATIONS array with data fetched from
// a Flask endpoint (e.g. GET /api/notifications) once alerts.html is wired
// up to real data from ai_model.py / data_access.py.

const NOTIFICATIONS = [
    {
        icon: 'warning', color: 'error',
        title: 'Waste Surge in Senen',
        desc: 'Prediksi lonjakan volume sampah 35% di area Pasar Senen.',
        time: '10 menit yang lalu', unread: true
    },
    {
        icon: 'cloudy_snowing', color: 'tertiary',
        title: 'Peringatan Hujan Lebat',
        desc: 'Jakarta Utara berisiko banjir & sampah menyumbat saluran air.',
        time: '1 jam yang lalu', unread: true
    },
    {
        icon: 'event', color: 'secondary',
        title: 'GBK Concert Event',
        desc: 'Estimasi tambahan 12 ton sampah non-organik pasca acara.',
        time: '3 jam yang lalu', unread: true
    },
    {
        icon: 'check_circle', color: 'primary',
        title: 'Maintenance Truk Selesai',
        desc: '3 unit armada Jakarta Pusat siap beroperasi kembali.',
        time: '5 jam yang lalu', unread: false
    }
];

const COLOR_BG = {
    error: 'bg-error-container/20 text-error',
    tertiary: 'bg-tertiary-container/20 text-tertiary',
    secondary: 'bg-secondary-container/20 text-secondary',
    primary: 'bg-primary-container/20 text-primary'
};

function renderNotifications() {
    const list = document.getElementById('notif-list');
    if (!list) return;
    list.innerHTML = NOTIFICATIONS.map(n => `
        <div class="flex items-start gap-3 px-5 py-4 hover:bg-surface-container-low transition-colors cursor-pointer ${n.unread ? 'bg-primary-container/5' : ''}">
            <div class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${COLOR_BG[n.color]}">
                <span class="material-symbols-outlined text-[20px]">${n.icon}</span>
            </div>
            <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                    <p class="text-label-md font-bold text-on-surface truncate">${n.title}</p>
                    ${n.unread ? '<span class="w-2 h-2 rounded-full bg-error flex-shrink-0"></span>' : ''}
                </div>
                <p class="text-body-sm text-on-surface-variant mt-0.5">${n.desc}</p>
                <p class="text-body-sm text-on-surface-variant opacity-70 mt-1">${n.time}</p>
            </div>
        </div>
    `).join('');
    updateNotifDot();
}

function updateNotifDot() {
    const dot = document.getElementById('notif-dot');
    if (!dot) return;
    const hasUnread = NOTIFICATIONS.some(n => n.unread);
    dot.classList.toggle('hidden', !hasUnread);
}

document.addEventListener('DOMContentLoaded', () => {
    const notifBellBtn = document.getElementById('notif-bell-btn');
    const notifPanel = document.getElementById('notif-panel');
    const notifWrapper = document.getElementById('notif-wrapper');
    const notifMarkRead = document.getElementById('notif-mark-read');

    if (!notifBellBtn || !notifPanel || !notifWrapper) return;

    notifBellBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifPanel.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
        if (!notifWrapper.contains(e.target)) {
            notifPanel.classList.add('hidden');
        }
    });

    if (notifMarkRead) {
        notifMarkRead.addEventListener('click', () => {
            NOTIFICATIONS.forEach(n => n.unread = false);
            renderNotifications();
        });
    }

    renderNotifications();
});
