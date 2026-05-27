/* @odoo-module */

import { Component, onWillStart, useState } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";
import { registry } from "@web/core/registry";

export class Partners extends Component {
  setup() {
    this.state = useState({
      partners: [],
    });
    this.rpc = useService("rpc");

    onWillStart(async () => {
      await this.fetchData();
    });
  }

  async fetchData() {
    try {
      const result = await this.rpc("/api/tawridat/get_partners_data");
      if (result && result.data) {
        this.state.partners = result.data;
      }
    } catch (error) {
      console.error("Failed to fetch partners data:", error);
    }
  }

  static template = "theme_tawridat.partner";
}

registry.category("public_components").add("theme_tawridat.partner", Partners);
