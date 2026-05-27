jQuery(function ($) {

    let $list = $('.list_search_js');
    let $form = $('.input_search');
    let $btnSearchButton = $('.filter_blogs .oe_search_button');
    let $submitSearch = $('.submit_search_js');

    $submitSearch.on('click', function () {
        $list.addClass('d-none');
        $form.removeClass('d-none').hide().fadeIn(300);
    });

    $btnSearchButton.on('click', function () {
        $form.addClass('d-none');
        $list.removeClass('d-none').hide().fadeIn(300);
    });

    jQuery(function ($) {
        var $track = $('.s_references .slider-track');
        if (!$track.length) return;

        var pos = 0;
        var speed = 60; // Smooth scrolling speed
        var lastTime;
        var rafId;
        var trackWidth;
        var $originalChildren = $track.children().clone(true);
        var isRunning = false;
        var isPaused = false;
        var isRTL = $('html').attr('dir') === 'rtl' || $('body').css('direction') === 'rtl';

        function fillTrack() {
            $track.empty();
            $track.append($originalChildren.clone(true));
            var $items = $track.children();
            // Clone enough items to create continuous visible loops
            while ($track[0].scrollWidth < $track.parent().outerWidth() * 6) {
                $track.append($items.clone(true));
            }
            trackWidth = $track[0].scrollWidth / 2;
        }

        function resetToOriginal() {
            $track.empty().append($originalChildren.clone(true));
        }

        function step(now) {
            if (!isRunning || isPaused) {
                if (!isPaused) {
                    lastTime = null;
                }
                rafId = requestAnimationFrame(step);
                return;
            }

            if (!lastTime) lastTime = now;
            var dt = now - lastTime;
            lastTime = now;

            // Reverse direction for RTL
            if (isRTL) {
                pos += speed * (dt / 500);
            } else {
                pos -= speed * (dt / 500);
            }

            // Seamless loop reset
            if (Math.abs(pos) >= trackWidth) {
                pos = pos % trackWidth;
            }

            $track.css('transform', 'translateX(' + pos + 'px)');
            rafId = requestAnimationFrame(step);
        }

        function startSlider() {
            if ($('body').hasClass('editor_enable')) {
                stopSlider();
                $track.css('transform', 'translateX(0px)');
                $('.slider-track').css('overflow', 'auto');
                return;
            }
            if (isRunning) return;
            fillTrack();
            isRunning = true;
            isPaused = false;
            lastTime = null;
            rafId = requestAnimationFrame(step);
        }

        function stopSlider() {
            if (!isRunning) return;
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            isRunning = false;
            isPaused = false;
            resetToOriginal();
            pos = 0;
            $track.css('transform', 'translateX(0px)');
        }

        function pauseSlider() {
            isPaused = true;
        }

        function resumeSlider() {
            if (isRunning) {
                isPaused = false;
                lastTime = null;
            }
        }

        function checkScreen() {
            if ($('body').hasClass('editor_enable')) {
                $track.css('transform', 'translateX(0px)');
                stopSlider();
                return;
            }

            // Desktop only: width > 999px
            if ($(window).width() > 999) {
                startSlider();
                $track.css({
                    'display': 'flex',
                    'flex-wrap': 'nowrap',
                    'overflow': 'visible'
                });
            } else {
                // Mobile: show static wrapped logos
                stopSlider();
                $track.css({
                    'display': 'flex',
                    'flex-wrap': 'wrap',
                    'justify-content': 'center',
                    'overflow': 'visible'
                });
            }
        }

        // Initialize
        checkScreen();

        // Handle window resize
        $(window).on('resize', checkScreen);

        // Pause on hover, resume on leave (desktop only)
        $track.on('mouseenter', function () {
            if ($(window).width() > 999 && !$('body').hasClass('editor_enable')) {
                pauseSlider();
            }
        });

        $track.on('mouseleave', function () {
            if ($(window).width() > 999 && !$('body').hasClass('editor_enable')) {
                resumeSlider();
            }
        });

        // Stop in editor mode
        if ($('body').hasClass('editor_enable')) {
            stopSlider();
        }

    });

});
