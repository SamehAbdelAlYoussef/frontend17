# -*- coding: utf-8 -*-
from odoo import api, fields, models, tools, _


class PortfolioImage(models.Model):
    _name = 'portfolio.image'
    _description = "Portfolio Image"
    _inherit = ['image.mixin']
    _order = 'sequence , id'

    name = fields.Char("Name", required=True, translate=True)
    sequence = fields.Integer(default=10)

    image_1920 = fields.Image()
    portfolio_id = fields.Many2one('website.portfolio', string="Portfolio", index=True, ondelete='cascade')
