# -*- coding: utf-8 -*-

from odoo import http
from odoo.http import request
from odoo.addons.http_routing.models.ir_http import slug


class WebsitePortfolioController(http.Controller):

    @http.route(['/portfolio/<model("website.portfolio"):portfolio>'],
                type='http', auth="public", website=True, sitemap=True)
    def portfolio_detail(self, portfolio, **kwargs):
        """Display individual portfolio detail page"""

        images = portfolio._get_images()
        values = {
            'portfolio': portfolio,
            'main_object': portfolio,
            'portfolio_images': images,
            'portfolio_image_count': len(images),
        }

        return request.render('website_portfolio.portfolio_detail_template', values)
