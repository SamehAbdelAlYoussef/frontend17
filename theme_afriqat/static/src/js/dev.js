/**
 * TODO: MODERNIZATION - Convert to Odoo module pattern for better integration
 *
 * Example Odoo widget pattern:
 *
 * import publicWidget from "@web/legacy/js/public/public_widget";
 *
 * publicWidget.registry.AfriQatScrollWidget = publicWidget.Widget.extend({
 *     selector: '.o_afriqat_scroll_section',
 *     start() { ... },
 *     destroy() { ... },
 * });
 *
 * Additional improvements:
 * - Add RTL/LTR support: document.dir === 'rtl' || document.body.classList.contains('o_rtl')
 */
function openCopyPopup() {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
        const popupText = document.getElementById('copiedUrlText');
        popupText.innerText = `Copied URL: ${url}`;
        document.getElementById('copyPopupOverlay').classList.remove('d-none');
        document.getElementById('copyPopupBox').classList.remove('d-none');

        // Automatically hide popup after 3 seconds
        setTimeout(() => closeCopyPopup(), 1500);
    });
}

function closeCopyPopup() {
    document.getElementById('copyPopupOverlay').classList.add('d-none');
    document.getElementById('copyPopupBox').classList.add('d-none');
}


/** timeline.js **/
document.addEventListener('DOMContentLoaded', () => {
    const items = document.querySelectorAll('.timeline-row');


    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, {threshold: 0.2});


    items.forEach(item => observer.observe(item));
});


// search box header
