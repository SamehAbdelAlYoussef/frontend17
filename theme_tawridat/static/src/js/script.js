/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";

publicWidget.registry.blogCarousel = publicWidget.Widget.extend({
    selector: '.box-blogs',

    start: function () {
        this._super.apply(this, arguments);
        this.$el.owlCarousel({
            margin: 36,
            loop: true,
            autoplay: true,
            touchDrag: true,
            nav: false,
            dots: true,
            center: false,
            autoplayTimeout: 3000,
            lazyLoad: true,
            autoplayHoverPause: true,
            responsive: {
                0: { items: 1 },
                992: { items: 2 },
                1200: { items: 3 },
            },
        });
    },
});

publicWidget.registry.testimonialsCarousel = publicWidget.Widget.extend({
    disabledInEditableMode: false,
    selector: '.box-testimonials',

    start: function () {
        this._super.apply(this, arguments);
        if (this.editableMode) {
            // In edit mode: show as grid so user can select/duplicate/edit cards
            this.$el.addClass('d-flex flex-wrap');
            this.$el.find('.testimonial-card').css('width', '50%');
        } else {
            // In view mode: initialize owl carousel
            this.$el.addClass('owl-carousel owl-theme');
            this.$el.owlCarousel({
                margin: 36,
                loop: true,
                autoplay: true,
                touchDrag: true,
                nav: false,
                dots: true,
                center: true,
                autoplayTimeout: 3000,
                lazyLoad: true,
                autoplayHoverPause: true,
                responsive: {
                    0: { items: 1 },
                    768: { items: 2 },
                    1200: { items: 3 },
                },
            });
        }
    },
});
