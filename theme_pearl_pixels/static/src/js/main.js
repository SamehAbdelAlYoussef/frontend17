/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";

publicWidget.registry.TeamCarousel = publicWidget.Widget.extend({
    disabledInEditableMode: false,
    selector: ".js_carousel_snippet",

    start: function () {

        this.$row = this.$target.find(".js-team-carousel-row");
        if (!this.$row.length) {
            console.warn('[TeamCarousel] No .js-team-carousel-row found in', this.$target[0]);
            return;
        }

        // Support both .js-team-carousel-card and .item classes
        this.cards = this.$row.find(".js-team-carousel-card, .item").toArray();
        if (!this.cards.length) {
            console.warn('[TeamCarousel] No cards found in', this.$row[0]);
            return;
        }

        this.btnLeft = this.$target.find(".js-team-arrow-left")[0];
        this.btnRight = this.$target.find(".js-team-arrow-right")[0];

        if (!this.btnLeft || !this.btnRight) {
            console.warn('[TeamCarousel] Navigation buttons not found');
        }

        // Detect RTL mode - check both dir attribute AND Odoo's .o_rtl class
        this.isRTL = document.dir === 'rtl' ||
            document.documentElement.dir === 'rtl' ||
            getComputedStyle(document.documentElement).direction === 'rtl' ||
            document.body.classList.contains('o_rtl') ||
            document.getElementById('wrapwrap')?.classList.contains('o_rtl');

        this.cardWidth = 100; // card width + gap (will be recalculated)
        this.maxScroll = (this.cards.length - 1) * this.cardWidth;

        // Setup layout
        this._updateLayout();

        // Add resize listener for responsive behavior
        this._onResizeBound = this._onResize.bind(this);
        window.addEventListener("resize", this._onResizeBound);

        // Monitor images loading which might affect height
        this._watchImagesLoading();

        return this._super.apply(this, arguments);
    },

    // Handles editor vs. website mode
    _updateLayout: function () {
        if (this.editableMode) {
            this._toGrid();
        } else {
            this._toCarousel();
        }
    },

    // Get number of visible cards based on screen width
    _getVisibleCards: function () {
        const width = window.innerWidth;
        const section = this.$target.closest('section');
        const hasFourCards = section.hasClass('four_cards') || this.$target.hasClass('four_cards') || this.$row.hasClass('four_cards');
        if (section.hasClass('our_home_slider')) {
            if (width >= 992) return 2;
            return 1;
        }
        if (width >= 992) return hasFourCards ? 4 : 3;
        if (width >= 768) return 2;
        return 1;
    },

    // Apply folding carousel
    _toCarousel: function () {
        const row = this.$row[0];
        const container = row.parentElement;

        if (!row || !container) return;

        // Safety check: ensure cards array has elements
        if (!this.cards || this.cards.length === 0) return;

        // Get number of visible cards for current screen size
        this.visibleCards = this._getVisibleCards();

        // Calculate container width and gap
        const containerWidth = container.offsetWidth;
        const section = this.$target.closest('section');
        const hasFourCards = section.hasClass('four_cards') || this.$target.hasClass('four_cards') || this.$row.hasClass('four_cards');

        // Use smaller gap (24px) when four_cards class is present, otherwise use default gap from CSS
        if (hasFourCards) {
            this.gap = 24;
        } else {
            const style = window.getComputedStyle(this.cards[0]);
            this.gap = parseInt(style.marginRight) || parseInt(style.marginLeft) || 24; // Default gap 24px
        }

        // Calculate card width based on visible cards and container
        // Formula: (containerWidth - (gaps between visible cards)) / visibleCards
        this.cardWidth = (containerWidth - (this.gap * (this.visibleCards - 1))) / this.visibleCards;

        // Set card widths and positions
        this.cards.forEach((card, i) => {
            card.style.width = `${this.cardWidth}px`;

            // Use 'right' positioning in RTL mode to create scrollable space to the left
            if (this.isRTL) {
                card.style.right = `${i * (this.cardWidth + this.gap)}px`;
                card.style.left = 'auto'; // Clear any existing left value
            } else {
                card.style.left = `${i * (this.cardWidth + this.gap)}px`;
                card.style.right = 'auto'; // Clear any existing right value
            }

            card.style.position = "absolute";
            card.style.top = "0";
            card.style.zIndex = this.cardWidth + i;
        });

        // Force browser reflow before reading height to ensure accurate measurement
        // This is necessary because we just changed the width and the browser needs
        // to recalculate the layout before we can get the correct height
        void this.cards[0].offsetWidth; // Force reflow

        // Force row to recalculate scrollWidth after all cards are positioned
        // This is especially important in RTL mode where scrollWidth calculation is delayed
        void row.scrollWidth;

        // Now get the correct height after reflow
        const cardHeight = this.cards[0].getBoundingClientRect().height;
        row.style.setProperty('height', `${cardHeight}px`, 'important');

        // Set overflow to hidden to prevent horizontal scroll bars
        row.style.overflow = "hidden";
        row.style.position = "relative";

        // Calculate maxScroll from actual scrollable width to respect container padding
        // This ensures the last cards align properly with the container's end
        this.maxScroll = row.scrollWidth - row.clientWidth;

        // Attach navigation + scroll listeners
        this._attachNavigation();
        row.addEventListener("scroll", this._onScrollBound = this._onScroll.bind(this));

        // Initialize effect
        this._applyFoldEffect();

        // // Set initial navigation state
        this._updateNavigationState();
    },

    // Reset to grid mode inside editor
    _toGrid: function () {
        const row = this.$row[0];
        row.removeAttribute("style");
        this.cards.forEach(card => {
            card.removeAttribute("style");
        });
        this._detachNavigation();
    },

    // Helper: Get normalized scroll position for RTL
    // Returns: { position: number, maxScroll: number, atStart: boolean, atEnd: boolean }
    _getRTLScrollInfo: function (row) {
        const scrollLeft = row.scrollLeft;
        const scrollWidth = row.scrollWidth;
        const clientWidth = row.clientWidth;
        const maxScroll = scrollWidth - clientWidth;
        const tolerance = 2;

        if (!this.isRTL) {
            // LTR: straightforward
            const result = {
                position: scrollLeft,
                maxScroll: maxScroll,
                atStart: scrollLeft <= tolerance,
                atEnd: scrollLeft >= maxScroll - tolerance
            };
            return result;
        }

        // RTL: Detect browser type by checking scrollLeft value at presumed start
        // Chrome/Edge/Safari: scrollLeft is 0 or negative
        // Firefox: scrollLeft is positive (starts at max)

        if (scrollLeft <= 0) {
            // Chrome/Edge/Safari style: negative scrolling
            const normalizedPosition = Math.abs(scrollLeft);
            const result = {
                position: normalizedPosition,
                maxScroll: maxScroll,
                atStart: normalizedPosition <= tolerance,
                atEnd: normalizedPosition >= maxScroll - tolerance
            };
            return result;
        } else {
            // Firefox style: positive scrolling from max to 0
            const normalizedPosition = maxScroll - scrollLeft;
            const result = {
                position: normalizedPosition,
                maxScroll: maxScroll,
                atStart: scrollLeft >= maxScroll - tolerance,
                atEnd: scrollLeft <= tolerance
            };
            return result;
        }
    },

    // Handle arrow clicks
    _attachNavigation: function () {
        if (!this.$row || !this.$row.length) {
            console.warn('[TeamCarousel] Cannot attach navigation: no row');
            return;
        }

        const row = this.$row[0];
        const step = this.cardWidth + this.gap;

        // Initialize flag to prevent double clicks
        this._isScrolling = false;

        // With 'right' positioning in RTL, scrollLeft naturally matches visual direction
        // No need to invert - both LTR and RTL use the same scroll amounts
        const rightScrollAmount = step;    // Positive - scrolls right visually
        const leftScrollAmount = -step;    // Negative - scrolls left visually


        this._onRightClick = (e) => {

            // Check if button is disabled
            if (this.btnRight && this.btnRight.disabled) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }

            if (this._isScrolling) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            this._isScrolling = true;

            // Disable buttons visually and functionally
            if (this.btnRight) this.btnRight.style.pointerEvents = 'none';
            if (this.btnLeft) this.btnLeft.style.pointerEvents = 'none';

            row.scrollBy({left: rightScrollAmount, behavior: "smooth"});
            setTimeout(() => {

                this._limitScroll();
                this._isScrolling = false;

                // Re-enable buttons
                if (this.btnRight) this.btnRight.style.pointerEvents = '';
                if (this.btnLeft) this.btnLeft.style.pointerEvents = '';
            }, 600);
        };
        this._onLeftClick = (e) => {


            // Check if button is disabled
            if (this.btnLeft && this.btnLeft.disabled) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }

            if (this._isScrolling) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            this._isScrolling = true;

            // Disable buttons visually and functionally
            if (this.btnRight) this.btnRight.style.pointerEvents = 'none';
            if (this.btnLeft) this.btnLeft.style.pointerEvents = 'none';

            row.scrollBy({left: leftScrollAmount, behavior: "smooth"});
            setTimeout(() => {
                this._limitScroll();
                this._isScrolling = false;

                // Re-enable buttons
                if (this.btnRight) this.btnRight.style.pointerEvents = '';
                if (this.btnLeft) this.btnLeft.style.pointerEvents = '';
            }, 600);
        };

        if (this.btnRight) {
            this.btnRight.addEventListener("click", this._onRightClick);
        }
        if (this.btnLeft) {
            this.btnLeft.addEventListener("click", this._onLeftClick);
        }
    },

    _detachNavigation: function () {
        if (this.btnRight && this._onRightClick) {
            this.btnRight.removeEventListener("click", this._onRightClick);
        }
        if (this.btnLeft && this._onLeftClick) {
            this.btnLeft.removeEventListener("click", this._onLeftClick);
        }
        if (this.$row && this._onScrollBound) {
            this.$row[0].removeEventListener("scroll", this._onScrollBound);
        }
    },

    // Folding effect
    _applyFoldEffect: function () {
        const row = this.$row[0];

        // Get normalized scroll position for both LTR and RTL
        const scrollInfo = this._getRTLScrollInfo(row);
        const scroll = scrollInfo.position; // Always positive, normalized
        const cardStep = this.cardWidth + this.gap;

        this.cards.forEach((card, i) => {
            const offset = Math.max(0, scroll - i * cardStep);
            if (offset > this.cardWidth) {
                card.style.visibility = 'hidden'; // Hide card if fully behind
                card.style.zIndex = 0; // Lower z-index for hidden cards
            } else {
                card.style.visibility = 'visible';

                // In RTL, cards fold to the LEFT (negative transform)
                // In LTR, cards fold to the RIGHT (positive transform)
                const transformOffset = this.isRTL ? -offset : offset;
                card.style.transform = `translateX(${transformOffset}px)`;
                card.style.zIndex = offset > 0 ? 100 + i : this.cardWidth + i; // Adjust z-index based on position
            }
        });
    },

    _limitScroll: function () {
        const row = this.$row[0];
        if (row.scrollLeft > this.maxScroll) {
            row.scrollLeft = this.maxScroll;
        }
    },

    _onScroll: function () {
        this._limitScroll();
        this._applyFoldEffect();
        this._updateNavigationState();
    },

    // Update navigation button states based on scroll position
    _updateNavigationState: function () {
        const row = this.$row[0];
        if (!row || !this.btnLeft || !this.btnRight) return;

        // Get scroll info with proper RTL handling
        const scrollInfo = this._getRTLScrollInfo(row);

        // In RTL mode, visual left/right is swapped
        // Left button goes backward (to end), right button goes forward (to start)
        const leftBtnDisabled = this.isRTL ? scrollInfo.atEnd : scrollInfo.atStart;
        const rightBtnDisabled = this.isRTL ? scrollInfo.atStart : scrollInfo.atEnd;


        // Disable/enable left button
        if (leftBtnDisabled) {

            this.btnLeft.disabled = true;
            this.btnLeft.style.opacity = '0.5';
            this.btnLeft.style.cursor = 'not-allowed';
            this.btnLeft.style.pointerEvents = 'none';
        } else {
            this.btnLeft.disabled = false;
            this.btnLeft.style.opacity = '';
            this.btnLeft.style.cursor = '';
            this.btnLeft.style.pointerEvents = '';
        }

        // Disable/enable right button
        if (rightBtnDisabled) {
            this.btnRight.disabled = true;
            this.btnRight.style.opacity = '0.5';
            this.btnRight.style.cursor = 'not-allowed';
            this.btnRight.style.pointerEvents = 'none';
        } else {
            this.btnRight.disabled = false;
            this.btnRight.style.opacity = '';
            this.btnRight.style.cursor = '';
            this.btnRight.style.pointerEvents = '';
        }
    },

    // Monitor images loading to adjust height if needed
    _watchImagesLoading: function () {
        const images = this.$target.find("img").toArray();
        const totalImages = images.length;
        if (totalImages === 0) return;

        let loadedCount = 0;
        let resizeTimeout = null;

        // Helper: update height but debounce frequent calls
        const debouncedUpdateHeight = () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                if (!this.editableMode) {
                    this._updateRowHeight();
                }
            }, 80); // 80ms debounce prevents layout thrashing
        };

        images.forEach(img => {
            const onImgLoad = () => {
                loadedCount++;
                debouncedUpdateHeight();

                // Final check when all are done
                if (loadedCount === totalImages && !this.editableMode) {
                    setTimeout(() => this._updateRowHeight(), 150);
                }

                // Clean up listeners
                img.removeEventListener("load", onImgLoad);
                img.removeEventListener("error", onImgLoad);
            };

            if (img.complete) {
                // already cached or loaded
                loadedCount++;
            } else {
                img.addEventListener("load", onImgLoad);
                img.addEventListener("error", onImgLoad);
            }
        });

        // Initial adjustment if all were cached
        if (loadedCount === totalImages && !this.editableMode) {
            setTimeout(() => this._updateRowHeight(), 100);
        }
    },

    // Update row height (used after images load)
    _updateRowHeight: function () {
        const row = this.$row[0];
        if (!row || this.editableMode) return;

        // Safety check: ensure cards array has elements
        if (!this.cards || this.cards.length === 0) return;

        // Force reflow and get accurate height
        void this.cards[0].offsetWidth;
        const cardHeight = this.cards[0].getBoundingClientRect().height;
        row.style.setProperty('height', `${cardHeight}px`, 'important');
    },

    // Handle window resize for responsive behavior
    _onResize: function () {
        if (!this.editableMode && this.$row && this.$row.length) {
            // Debounce resize events
            clearTimeout(this._resizeTimeout);
            this._resizeTimeout = setTimeout(() => {
                const row = this.$row[0];

                // Detach current setup
                this._detachNavigation();
                if (this._onScrollBound) {
                    row.removeEventListener("scroll", this._onScrollBound);
                }

                // Reset scroll position to prevent misalignment
                // In RTL mode, some browsers need to scroll to max to start
                if (this.isRTL) {
                    // Set to start position (which may be 0 or max depending on browser)
                    row.scrollLeft = 0;
                } else {
                    row.scrollLeft = 0;
                }

                // Recalculate and reinitialize carousel
                this._toCarousel();
            }, 150);
        }
    },

    destroy: function () {
        this._detachNavigation();
        if (this._onResizeBound) {
            window.removeEventListener("resize", this._onResizeBound);
        }
        if (this._resizeTimeout) {
            clearTimeout(this._resizeTimeout);
        }
        return this._super.apply(this, arguments);
    }
});

publicWidget.registry.ContactSmoothScroll = publicWidget.Widget.extend({
    selector: '#wrap.main__content-area-contact',  // only runs in contact page

    start() {
        // Select the button directly by ID
        this.$scrollBtn = this.$('#scroll_to_form');
        // Initialize flag to prevent double clicks
        this._isScrolling = false;
        if (this.$scrollBtn.length) {
            this.$scrollBtn.on('click', this._onSmoothScroll.bind(this));
        }
        return this._super(...arguments);
    },

    _onSmoothScroll(ev) {
        ev.preventDefault();
        ev.stopPropagation();

        // Prevent double clicks
        if (this._isScrolling) return;
        this._isScrolling = true;

        const $target = $('#form_contact');
        if (!$target.length) {
            this._isScrolling = false;
            return;
        }

        window.scrollTo({
            top: $target.offset().top - 100, // adjust header offset if needed
            behavior: 'smooth',
        });

        // Prevent hash update to allow repeated scrolls
        history.replaceState(null, '', ' ');

        // Reset flag after scroll animation completes (typical smooth scroll duration)
        setTimeout(() => {
            this._isScrolling = false;
        }, 800);
    },

    destroy() {
        if (this.$scrollBtn) {
            this.$scrollBtn.off('click');
        }
        return this._super(...arguments);
    },
});

publicWidget.registry.snippetComponent = publicWidget.Widget.extend({
    disabledInEditableMode: false,
    selector: '.js_snippet_component',

    start: function () {
        let self = this

        let $component = self.$target.find('owl-component')
        if ($component) {
            if (this.editableMode) {
                $component.empty()
            }
        }
    },
})

publicWidget.registry.FactsCounter = publicWidget.Widget.extend({
    disabledInEditableMode: true,
    selector: '#facts-numbers',

    start: function () {
        this.counters = this.$target.find('.js-counter').toArray();
        if (!this.counters.length) return this._super.apply(this, arguments);

        this._animated = false;

        // Use IntersectionObserver to trigger animation when section is visible
        this._setupObserver();

        return this._super.apply(this, arguments);
    },

    _setupObserver: function () {
        const options = {
            root: null,
            rootMargin: '0px',
            threshold: 0.3 // Trigger when 30% of section is visible
        };

        this._observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this._animated) {
                    this._animated = true;
                    this._animateCounters();
                }
            });
        }, options);

        this._observer.observe(this.$target[0]);
    },

    _animateCounters: function () {
        const duration = 2000; // Animation duration in ms
        const frameDuration = 1000 / 60; // 60fps
        const totalFrames = Math.round(duration / frameDuration);

        this.counters.forEach(counter => {
            const target = parseInt(counter.dataset.target, 10);
            const suffix = counter.dataset.suffix || '';
            let frame = 0;

            const animate = () => {
                frame++;
                // Easing function for smooth animation (ease-out)
                const progress = frame / totalFrames;
                const easeOutQuad = 1 - Math.pow(1 - progress, 3);
                const currentValue = Math.round(target * easeOutQuad);

                counter.textContent = currentValue + suffix;

                if (frame < totalFrames) {
                    requestAnimationFrame(animate);
                } else {
                    counter.textContent = target + suffix;
                }
            };

            requestAnimationFrame(animate);
        });
    },

    destroy: function () {
        if (this._observer) {
            this._observer.disconnect();
        }
        return this._super.apply(this, arguments);
    }
});

publicWidget.registry.threeColumnsCarousel = publicWidget.Widget.extend({
    disabledInEditableMode: false,
    selector: 'section.s_three_columns',

    start: function () {
        this.$row = this.$target.find('> .container-fluid > .row.d-flex');
        if (!this.$row.length) return;

        this._updateLayout();
        return this._super.apply(this, arguments);
    },

    _updateLayout: function () {
        if (this.editableMode) {
            this._toGrid();
        } else {
            this._toCarousel();
        }
    },

    _toCarousel: function () {
        if (this.$row.hasClass('owl-loaded')) return;

        // Check if Owl Carousel is available
        if (typeof $.fn.owlCarousel !== 'function') {
            console.warn('Owl Carousel not loaded');
            return;
        }

        // Use image count from server (data-image-count) if available, else count children
        var imageCount = parseInt(this.$target.attr('data-image-count')) || this.$row.children().length;
        var shouldSlide = imageCount > 5;

        // Remove grid mode classes
        this.$row.removeClass('grid-mode');

        // Save original grid classes and prepare for carousel
        this.$row.children().each(function () {
            const $col = $(this);
            if (!$col.data('grid-classes')) {
                $col.data('grid-classes', $col.attr('class'));
            }

            // Remove grid-specific classes and unwrap grid-content
            $col.removeClass('grid-item');
            if ($col.find('.grid-content').length) {
                $col.find('.grid-content').children().unwrap();
                $col.find('.grid-content').remove();
            }

            $col.attr('class', 'item');
        });

        this.$row.addClass('owl-carousel').owlCarousel({
            loop: shouldSlide,
            margin: 24,
            nav: false,
            dots: shouldSlide,
            stagePadding: 35,
            autoplay: shouldSlide,
            autoplayTimeout: 3000,
            autoplayHoverPause: true,
            mouseDrag: shouldSlide,
            touchDrag: shouldSlide,
            responsive: {
                0: {items: 1},
                576: {items: 2},
                768: {items: 3},
                992: {items: 4},
                1200: {items: 5}
            }
        });

        // Attach navigation handlers
        this._attachNavigation();
    },

    _toGrid: function () {
        if (this.$row.hasClass('owl-carousel')) {
            // Remove navigation handlers
            this._detachNavigation();

            // Destroy carousel
            this.$row.trigger('destroy.owl.carousel')
                .removeClass('owl-carousel owl-loaded');
            this.$row.find('.owl-stage-outer').children().unwrap();
            this.$row.find('.owl-stage').children().unwrap();
        }

        // Apply grid mode classes
        this.$row.addClass('grid-mode');

        // Restore original classes and add grid-specific classes
        this.$row.children().each(function () {
            const $item = $(this);
            const orig = $item.data('grid-classes');
            if (orig) {
                $item.attr('class', orig + ' grid-item');
            } else {
                $item.addClass('grid-item');
            }

            // Wrap content for better styling control
            if (!$item.find('.grid-content').length) {
                $item.wrapInner('<div class="grid-content"></div>');
            }
        });
    },

    _attachNavigation: function () {
        const self = this;
        // Initialize flag to prevent double clicks
        this._isNavigating = false;

        $('.scroll-left').off('click.threeColumns').on('click.threeColumns', function (e) {
            e.preventDefault();
            if (self._isNavigating) return;
            self._isNavigating = true;
            self.$row.trigger('prev.owl.carousel');
            setTimeout(() => {
                self._isNavigating = false;
            }, 600);
        });
        $('.scroll-right').off('click.threeColumns').on('click.threeColumns', function (e) {
            e.preventDefault();
            if (self._isNavigating) return;
            self._isNavigating = true;
            self.$row.trigger('next.owl.carousel');
            setTimeout(() => {
                self._isNavigating = false;
            }, 600);
        });
    },

    _detachNavigation: function () {
        $('.scroll-left, .scroll-right').off('click.threeColumns');
    },

    destroy: function () {
        this._detachNavigation();
        if (this.$row && this.$row.hasClass('owl-carousel')) {
            this.$row.trigger('destroy.owl.carousel');
        }
        this._super.apply(this, arguments);
    }
})