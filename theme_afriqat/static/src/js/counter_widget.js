/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";

publicWidget.registry.CounterWidget = publicWidget.Widget.extend({
    selector: '.counter-widget',

    start() {
        this._initObserver();
        return this._super(...arguments);
    },

    _initObserver() {
        if (!('IntersectionObserver' in window)) {
            this._animateCounters();
            return;
        }

        this.observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this._animateCounters();
                    this.observer.disconnect();
                }
            });
        }, {threshold: 0.3});

        this.observer.observe(this.el);
    },

    _parseNumber(text) {
        // Convert Arabic-Indic digits to Western digits
        const arabicToWestern = text.replace(/[٠-٩]/g, d => d.charCodeAt(0) - '٠'.charCodeAt(0));
        return parseInt(arabicToWestern.replace(/[^\d]/g, ''), 10) || 0;
    },

    _formatValue(value, target, hasPlus) {
        let formatted;

        if (target >= 1_000_000) {
            formatted = Math.floor(value / 1_000_000) + 'M';
        } else if (target >= 1_000) {
            formatted = Math.floor(value / 1_000) + 'K';
        } else {
            formatted = value.toLocaleString(); // This respects browser locale
        }

        return hasPlus ? `+${formatted}` : formatted;
    },

    _animateCounters() {
        const counters = this.el.querySelectorAll('.counter');

        counters.forEach(counter => {
            const target = this._parseNumber(counter.textContent);
            const hasPlus = counter.dataset.plus === "true";
            const duration = 1200;
            const startTime = performance.now();

            const animate = (now) => {
                const progress = Math.min((now - startTime) / duration, 1);
                const current = Math.floor(progress * target);

                counter.textContent = this._formatValue(current, target, hasPlus);

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    counter.textContent = this._formatValue(target, target, hasPlus);
                }
            };

            counter.textContent = hasPlus ? '+0' : '0';
            requestAnimationFrame(animate);
        });
    },
});
