# -*- coding: utf-8 -*-
from odoo import models, _
from odoo.addons.http_routing.models.ir_http import url_for


class Website(models.Model):
    _inherit = "website"

    def get_suggested_controllers(self):
        """Add service controller to suggested controllers"""
        suggested_controllers = super(Website, self).get_suggested_controllers()
        suggested_controllers.append(
            (_('Website Service'), url_for('/services'), 'website_service'))
        return suggested_controllers

    def get_cta_data(self, website_purpose, website_type):
        """Add CTA data for website service"""
        cta_data = super(Website, self).get_cta_data(website_purpose, website_type)
        if website_purpose == 'website_service':
            cta_data.update({
                'cta_btn_text': _('View Services'),
                'cta_btn_href': '/services',
            })
        return cta_data

    def _search_get_details(self, search_type, order, options):
        """Add services to website search"""
        result = super()._search_get_details(search_type, order, options)
        if search_type in ['services', 'all']:
            result.append(self.env['website.service']._search_get_detail(self, order, options))
        return result
