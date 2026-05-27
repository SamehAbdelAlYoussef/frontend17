# -*- coding: utf-8 -*-

from odoo import api, fields, models


class WebsiteTag(models.Model):
    _name = 'website.tag'
    _description = 'tags'
    _rec_name = 'name'
    name = fields.Char(
        string='Portfolio tag',
        required=True,
        translate=True,
        tracking=True
    )
