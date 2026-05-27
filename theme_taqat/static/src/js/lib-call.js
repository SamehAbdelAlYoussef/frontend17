$(function () {
  "use strict";
  function isRTL() {
    return (
      $("html").attr("dir") === "rtl" || $("html").attr("lang") === "ar-001"
    );
  }

  // Store carousel instances for editor control
  var carouselInstances = [];

  // Store references to editable carousels
  var programsCarouselRef = null;
  var blogCarouselRef = null;
  var servicesCarouselRef = null;

  // Store carousel configurations
  var programsConfig = {
    items: 1,
    margin: 36,
    autoHeight: false,
    autoHeightClass: "owl-height",
    touchDrag: true,
    dots: false,
    nav: true,
    loop: true,
    autoplay: true,
    autoplayHoverPause: true,
    autoplayTimeout: 3000,
    rtl: isRTL()
  };

  var blogConfig = {
    items: 1,
    margin: 36,
    autoHeight: false,
    autoHeightClass: "owl-height",
    touchDrag: true,
    dots: false,
    nav: true,
    rtl: isRTL()
  };

  var servicesConfig = {
    loop: true,
    margin: 36,
    autoHeight: false,
    touchDrag: true,
    dots: false,
    nav: false,
    rtl: isRTL(),
    responsive: {
      0: { items: 1 },
      800: { items: 2 },
      1200: { items: 3 }
    }
  };

  // Function to stop all carousels
  function stopCarousels() {
    carouselInstances.forEach(function(carousel) {
      if (carousel && carousel.length) {
        carousel.trigger('stop.owl.autoplay');
      }
    });
  }

  // Function to start all carousels
  function startCarousels() {
    carouselInstances.forEach(function(carousel) {
      if (carousel && carousel.length) {
        carousel.trigger('play.owl.autoplay');
      }
    });
  }

  // Function to destroy editable carousels for editor mode
  function destroyEditableCarousels() {
    // Destroy programs carousel
    var $programsCarousel = $("#programs .programs-container");
    if ($programsCarousel.length && $programsCarousel.hasClass("owl-loaded")) {
      $programsCarousel.trigger("destroy.owl.carousel");
      $programsCarousel.removeClass("owl-loaded owl-drag owl-grab");
      // Remove from instances array
      if (programsCarouselRef) {
        var index = carouselInstances.indexOf(programsCarouselRef);
        if (index > -1) {
          carouselInstances.splice(index, 1);
        }
        programsCarouselRef = null;
      }
    }

    // Destroy blog carousel
    var $blogCarousel = $("#blog_post .owl-carousel");
    if ($blogCarousel.length && $blogCarousel.hasClass("owl-loaded")) {
      $blogCarousel.trigger("destroy.owl.carousel");
      $blogCarousel.removeClass("owl-loaded owl-drag owl-grab");
      // Remove from instances array
      if (blogCarouselRef) {
        var index = carouselInstances.indexOf(blogCarouselRef);
        if (index > -1) {
          carouselInstances.splice(index, 1);
        }
        blogCarouselRef = null;
      }
    }

    // Destroy services carousel
    var $servicesCarousel = $("#africat_services .owl-carousel");
    if ($servicesCarousel.length && $servicesCarousel.hasClass("owl-loaded")) {
      $servicesCarousel.trigger("destroy.owl.carousel");
      $servicesCarousel.removeClass("owl-loaded owl-drag owl-grab");
      // Remove from instances array
      if (servicesCarouselRef) {
        var index = carouselInstances.indexOf(servicesCarouselRef);
        if (index > -1) {
          carouselInstances.splice(index, 1);
        }
        servicesCarouselRef = null;
      }
    }
  }

  // Function to reinitialize editable carousels when editor closes
  function reinitEditableCarousels() {
    // Reinitialize programs carousel (only on desktop >= 768px)
    var $programsCarousel = $("#programs .programs-container");
    if ($(window).width() >= 768 && $programsCarousel.length && !$programsCarousel.hasClass("owl-loaded")) {
      programsCarouselRef = $programsCarousel.owlCarousel(programsConfig);
      // Add to instances array
      if (carouselInstances.indexOf(programsCarouselRef) === -1) {
        carouselInstances.push(programsCarouselRef);
      }
    }

    // Reinitialize blog carousel (all screen sizes)
    var $blogCarousel = $("#blog_post .owl-carousel");
    if ($blogCarousel.length && !$blogCarousel.hasClass("owl-loaded")) {
      blogCarouselRef = $blogCarousel.owlCarousel(blogConfig);
      // Add to instances array
      if (carouselInstances.indexOf(blogCarouselRef) === -1) {
        carouselInstances.push(blogCarouselRef);
      }
    }

    // Reinitialize services carousel (all screen sizes)
    var $servicesCarousel = $("#africat_services .owl-carousel");
    if ($servicesCarousel.length && !$servicesCarousel.hasClass("owl-loaded")) {
      servicesCarouselRef = $servicesCarousel.owlCarousel(servicesConfig);
      // Add to instances array
      if (carouselInstances.indexOf(servicesCarouselRef) === -1) {
        carouselInstances.push(servicesCarouselRef);
      }
    }
  }

  // Monitor editor state changes
  function setupEditorMonitoring() {
    // Check if editor is already active on page load
    if ($('body').hasClass('editor_enable')) {
      stopCarousels();
      destroyEditableCarousels();
    }

    // Watch for editor state changes using MutationObserver
    var observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          if ($('body').hasClass('editor_enable')) {
            // Editor opened: destroy editable carousels
            stopCarousels();
            destroyEditableCarousels();
          } else {
            // Editor closed: reinitialize carousels
            reinitEditableCarousels();
            startCarousels();
          }
        }
      });
    });

    // Start observing body class changes
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class']
    });
  }

  // select function
  $(document).ready(function () {
    var partnersCarousel = $("#partners .owl-carousel").owlCarousel({
      margin: 36,
      autoHeight: false,
      autoHeightClass: "owl-height",
      loop: true,
      autoplay: true,
      autoplayTimeout: 3000,
      touchDrag: true,
      dots: false,
      nav: false,
      rtl: isRTL(),
      responsive: {
        0: {
          items: 3,
        },
        768: {
          items: 5,
        },
        992: {
          items: 6,
        },
        1200: {
          items: 8,
        },
      },
    });
    carouselInstances.push(partnersCarousel);

    // Initialize blog carousel (all screen sizes)
    blogCarouselRef = $("#blog_post .owl-carousel").owlCarousel(blogConfig);
    carouselInstances.push(blogCarouselRef);

    // Initialize programs carousel with responsive behavior
    $(document).ready(function () {
      function initProgramsCarousel() {
        var $programsCarousel = $("#programs .programs-container");
        // Only initialize carousel on desktop (>= 768px)
        if ($(window).width() >= 768) {
          if ($programsCarousel.length && !$programsCarousel.hasClass("owl-loaded")) {
            programsCarouselRef = $programsCarousel.owlCarousel(programsConfig);
            // Add to instances array if not already present
            if (carouselInstances.indexOf(programsCarouselRef) === -1) {
              carouselInstances.push(programsCarouselRef);
            }
          }
        } else {
          // On mobile/tablet (< 768px), destroy carousel and show stacked items
          if (programsCarouselRef && $programsCarousel.hasClass("owl-loaded")) {
            programsCarouselRef.trigger("destroy.owl.carousel");
            $programsCarousel.removeClass("owl-loaded owl-drag owl-grab");
            // Remove from instances array
            var index = carouselInstances.indexOf(programsCarouselRef);
            if (index > -1) {
              carouselInstances.splice(index, 1);
            }
            programsCarouselRef = null;
          }
        }
      }
      initProgramsCarousel();
      $(window).resize(function () {
        // Don't reinit during resize if editor is open
        if (!$('body').hasClass('editor_enable')) {
          initProgramsCarousel();
        }
      });
    });
    $(document).ready(function () {
      servicesCarouselRef = $("#africat_services .owl-carousel").owlCarousel(servicesConfig);
      carouselInstances.push(servicesCarouselRef);

      $("#africat_services .scroll-btn.left").click(function () {
        servicesCarouselRef.trigger("prev.owl.carousel");
      });

      $("#africat_services .scroll-btn.right").click(function () {
        servicesCarouselRef.trigger("next.owl.carousel");
      });
    });

    // Initialize editor monitoring after all carousels are set up
    setupEditorMonitoring();
  });
});
