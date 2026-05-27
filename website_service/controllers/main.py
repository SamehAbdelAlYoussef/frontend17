# -*- coding: utf-8 -*-

from odoo import http
from odoo.http import request
from odoo.addons.http_routing.models.ir_http import slug
from werkzeug.exceptions import NotFound


class WebsiteServiceController(http.Controller):

    @http.route(['/service/<model("website.service"):service>'],
                type='http', auth="public", website=True, sitemap=True)
    def service_detail(self, service, **kwargs):
        """Display individual service detail page"""

        values = {
            'service': service,
            'main_object': service,
        }

        return request.render('website_service.service_detail_template', values)

    @http.route(['/service/<string:service_slug>'],
                type='http', auth="public", website=True, sitemap=False)
    def service_detail_by_slug(self, service_slug, **kwargs):
        """Fallback: resolve service by name slug (without database ID).
        Handles URLs like /service/strategic-investment-opportunities
        so menu links remain stable across theme updates."""
        name = service_slug.replace('-', ' ')
        service = request.env['website.service'].sudo().search(
            [('name', '=ilike', name)], limit=1,
        )
        if not service:
            raise NotFound()
        return request.redirect('/service/%s' % slug(service), code=301)
