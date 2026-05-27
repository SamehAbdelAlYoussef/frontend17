/* @odoo-module */

import { Component, onWillStart, useState, markup } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";
import { registry } from "@web/core/registry";

export class Faqs extends Component {
  setup() {
    this.state = useState({
      faqIds: [],
    });
    this.rpc = useService("rpc");

    onWillStart(async () => {
      await this.fetchData();
    });
  }

  async fetchData() {
    try {
      const result = await this.rpc("/api/tawridat/get_fqs_data");
      if (result && result.data) {
        this.state.faqIds = result.data;
        this.state.faqIds = result.data.map((p) => ({
          ...p,
          description: markup(p.description || ""),
        }));
      }
    } catch (error) {
      console.error("Failed to fetch partners data:", error);
    }
  }

  static template = "theme_tawridat.Faqs";
}

registry.category("public_components").add("theme_tawridat.Faqs", Faqs);
