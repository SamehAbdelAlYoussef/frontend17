# -*- coding: utf-8 -*-
from odoo import models, _


class Website(models.Model):
    _inherit = "website"

    def _search_get_details(self, search_type, order, options):
        """Add portfolios to website search"""
        result = super()._search_get_details(search_type, order, options)
        if search_type in ['portfolios', 'all']:
            result.append(self.env['website.portfolio']._search_get_detail(self, order, options))
        return result
