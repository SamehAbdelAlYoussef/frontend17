/* @odoo-module */

import { Component, useState, onWillStart, useRef, onMounted } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";
import { registry } from "@web/core/registry";
export class blogs extends Component {
  static template = "theme_tawridat.blogs";
  setup() {
    this.rpc = useService("rpc");
    this.state = useState({
      posts: [],
      loading: true,
    });
    this.carouselRef = useRef("carousel");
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
      }
    });
  }

  async fetchData() {
    try {
      const result = await this.rpc("/api/property/get_post_data");
      if (result && !result.error) {
        this.state.loading = false;
        console.log(result.post_ids.blog_id);
        const withCovers = result.post_ids.map((post) => {
          let coverUrl = "";
          try {
            const props = JSON.parse(post.cover_properties || "{}");
            coverUrl = props["background-image"]
              .replace(/^url\(['"]?/, "")
              .replace(/['"]?\)$/, "");
          } catch (e) {
            console.warn("bad cover_properties for post", post.id, e);
          }
          console.log({
            ...post,
            coverUrl,
            formattedDate: this.formatDate(post.post_date),
          });
          return {
            ...post,
            coverUrl,
            formattedDate: this.formatDate(post.post_date),
          };
        });
        console.log(withCovers);
        this.state.posts = withCovers || [];
        this.state.laoding = false;
      } else {
        console.error("Error fetching posts data:", result.message);
      }
    } catch (error) {
      console.error("Failed to fetch posts data:", error);
    }
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  }
}

registry.category("public_components").add("theme_tawridat.blogs", blogs);
