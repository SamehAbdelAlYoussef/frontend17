/* @odoo-module */

import { Component, onWillStart, useState, useRef, onMounted } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";
import { registry } from "@web/core/registry";

export class testimonials extends Component {
  setup() {
    this.state = useState({
      testimonialsList: [],
      loading: false,
    });

    this.carouselRef = useRef("carousel");
    this.rpc = useService("rpc");

    onWillStart(async () => {
      await this.fetchData();
    });

    onMounted(() => {
      if (this.carouselRef.el) {
        $(this.carouselRef.el).owlCarousel({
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
            992: { items: 2 },
            1200: { items: 3 },
          },
        });
      }
    });
  }

  async fetchData() {
    try {
      const result = await this.rpc("/api/tawridat/get_teams_data");
      if (result && !result.error) {
        this.state.testimonialsList = result || [];
        this.state.loading = true;
      }
    } catch (error) {
      console.error("Failed to fetch teams data:", error);
    }
  }

  static template = "theme_tawridat.Testimonials";
}

registry
  .category("public_components")
  .add("theme_tawridat.Testimonials", testimonials);
