// landing.js
// Logic for the WasteWise DSS marketing/landing page only.
// Scroll-spy nav highlighting, mobile menu toggle, and hover tilt effect on cards.

const nav = document.getElementById('main-nav');
const sections = ['home', 'about', 'features', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);
const navLinks = Array.from(document.querySelectorAll('.nav-link'));

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        nav.classList.add('shadow-md', 'border-outline-variant');
    } else {
        nav.classList.remove('shadow-md', 'border-outline-variant');
    }

    let current = sections[0]?.id;
    sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 96) current = section.id;
    });
    navLinks.forEach(link => {
        const isCurrent = link.getAttribute('href') === `#${current}`;
        link.classList.toggle('active-link', isCurrent);
    });
});

const mobileBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
mobileBtn?.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    mobileMenu.classList.toggle('flex');
});
mobileMenu?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenu.classList.remove('flex');
    });
});

const cards = document.querySelectorAll('.soft-shadow');
cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
    });
});