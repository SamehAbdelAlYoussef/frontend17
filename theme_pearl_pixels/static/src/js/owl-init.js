/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";

publicWidget.registry.MyCustomWidget = publicWidget.Widget.extend({
    selector: '#facts-numbers',
    start: function () {
        const $carousel = $('#portfolio .owl-carousel').owlCarousel({
            margin: 10,
            nav: false,
            // loop: true,
            autoplay: false,
            autoplayTimeout: 3000,
            autoplayHoverPause: false,
            responsive: {
                0: {items: 1.1},
                600: {items: 1.1},
                1000: {items: 2}
            }
        });
        // add action element
        $('#portfolio .next-btn').click(function () {
            $carousel.trigger('next.owl.carousel');
            // $('#portfolio .item').css({
            //     'transform': 'scale(1.1)'
            // })
        });

        $('#portfolio .prev-btn').click(function () {
            $carousel.trigger('prev.owl.carousel');
        });

        this.numberElements = this.$el.find('h1');

        this.animateCounter = function (element, start, end, duration, suffix = '') {
            let startTime = null;
            /* <<<<<<<<<<<<<<  ✨ Windsurf Command ⭐ >>>>>>>>>>>>>>>> */
            /**
             * @function step
             * @description An animation step function that updates the text of an element with a
             *   current number based on the progress of the animation.
             * @param {number} currentTime - The current time of the animation.
             * @returns {void}
             */
            /* <<<<<<<<<<  daf10a91-45ee-4821-8f6a-88420dc91880  >>>>>>>>>>> */
            const step = (currentTime) => {
                if (!startTime) startTime = currentTime;
                const progress = Math.min((currentTime - startTime) / duration, 1);
                const currentNumber = Math.floor(progress * (end - start) + start);
                element.textContent = currentNumber.toString().padStart(2, '0') + suffix;
                if (progress < 1) {
                    requestAnimationFrame(step);
                }
            };
            requestAnimationFrame(step);
        };

        // إعداد Intersection Observer
        this.observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.numberElements.each((index, element) => {
                        const text = $(element).text().replace('+', '');
                        const endNumber = parseInt(text, 10);
                        const suffix = $(element).text().includes('+') ? '+' : '';
                        this.animateCounter(element, 0, endNumber, 2000, suffix);
                    });
                    observer.disconnect();
                }
            });
        }, {threshold: 0.5});

        this.observer.observe(this.$el[0]);

        return this._super.apply(this, arguments);
    },
});

