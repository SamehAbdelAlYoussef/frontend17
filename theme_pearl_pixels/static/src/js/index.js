/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";

publicWidget.registry.ScrollToTop = publicWidget.Widget.extend({
    selector: 'footer',
    events: {
        'click #scrolltotop': '_onClickScrollToTop',
    },

    _onClickScrollToTop: function (ev) {
        ev.preventDefault();
        $('html, body').animate({
            scrollTop: 0
        }, 'smooth');
    },
});

export default publicWidget.registry.ScrollToTop;
