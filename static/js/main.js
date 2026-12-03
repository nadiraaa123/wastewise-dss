// main.js
// Small shared UI interactions used across every page.

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.soft-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-2px)';
            card.style.transition = 'transform 0.2s ease';
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0px)';
        });
    });
});
