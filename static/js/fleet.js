// fleet.js
// Logic for the Fleet Recommendation / Allocation page.
//
// TODO (next step): if fleet table rows are ever swapped dynamically
// (e.g. after a filter/export action re-renders <tbody>), re-run
// initFleetTableHover() after the DOM update since it only binds
// listeners to rows present at load time.

function initFleetTableHover() {
    document.querySelectorAll('tbody tr').forEach(row => {
        const firstCell = row.querySelector('td:first-child');
        if (!firstCell) return;
        row.addEventListener('mouseenter', () => {
            firstCell.classList.add('text-primary');
        });
        row.addEventListener('mouseleave', () => {
            firstCell.classList.remove('text-primary');
        });
    });
}

document.addEventListener('DOMContentLoaded', initFleetTableHover);