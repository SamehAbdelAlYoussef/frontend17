# -*- coding: utf-8 -*-
"""
Theme Mirror Models for Service
Following Odoo core pattern from odoo/addons/website/models/theme_models.py
"""

from odoo import api, fields, models
from odoo.tools.translate import html_translate
from odoo.tools.json import scriptsafe as json_safe


class ThemeWebsiteService(models.Model):
    """
    Theme template model for website.service
    Based on theme.website.page pattern (theme_models.py:182-218)
    """
    _name = 'theme.website.service'
    _description = 'Theme Service'
    _inherit = ['image.mixin']

    # Core fields (following theme.website.page pattern)
    name = fields.Char(string='Name', required=True, translate=True)

    # View reference (like theme.website.page line 187)
    view_id = fields.Many2one(
        'theme.ir.ui.view',
        string='View',
        required=True,
        ondelete="cascade"
    )

    # Track website-specific copies (like theme.website.page line 197)
    copy_ids = fields.One2many(
        'website.service',
        'theme_template_id',
        string='Service using this template',
        copy=False,
        readonly=True
    )

    # Mirror model-specific fields
    sequence = fields.Integer(string='Sequence', default=10)
    image_card = fields.Image(string='icon card home ')
    tec_name = fields.Text(string='Technical Name', translate=True)
    icon = fields.Char(string='SVG Icon')
    description = fields.Text(string='Short Description', translate=True)
    we_provide_items = fields.Html(string='We Provide Items', translate=html_translate, sanitize_attributes=False)
    cover_properties = fields.Text(
        'Cover Properties',
        default=lambda s: json_safe.dumps({
            "background_color_class": "o_cc3",
            "background-image": "none",
            "opacity": "0.2",
            "resize_class": "o_half_screen_height",
        })
    )

    # Publishing fields
    is_published = fields.Boolean(string='Is Published', default=True)
    is_featured = fields.Boolean(string='Is Featured', default=False)
    teaser = fields.Text(string='Teaser', translate=True, help="Short teaser text for the service")

    # Service Type
    type_id = fields.Many2one('website.service.type', string='Service Type', ondelete='restrict')

    def _convert_to_base_model(self, website, **kwargs):
        """
        Convert theme template to actual website.service record
        Following pattern from theme.website.page._convert_to_base_model (line 200-218)
        """
        self.ensure_one()

        # Get the view copy for this website (line 202)
        view_id = self.view_id.copy_ids.filtered(lambda x: x.website_id == website)
        if not view_id:
            # View not yet created, queue for retry (line 204-205)
            return False

        # Prepare values for website.service (line 207-217)
        new_rec = {
            'name': self.name,
            'view_id': view_id.id,
            'theme_template_id': self.id,
        }

        # Copy all mirrored fields
        for field_name in ['image_1920', 'image_card', 'sequence', 'tec_name', 'icon', 'description',
                           'we_provide_items', 'cover_properties', 'is_featured', 'teaser']:
            if hasattr(self, field_name):
                new_rec[field_name] = getattr(self, field_name)

        # Handle Many2one fields separately (need .id not recordset)
        if self.type_id:
            new_rec['type_id'] = self.type_id.id

        # Publishing fields
        if hasattr(self, 'is_published'):
            new_rec['is_published'] = self.is_published

        return new_rec


class ThemeIrUiView(models.Model):
    """Extension to track theme views (if not already inherited)"""
    _inherit = 'theme.ir.ui.view'

    # This model is already defined in Odoo core
    # We're just documenting that our theme views will use it


class IrUiView(models.Model):
    """Extension to track theme template relationship"""
    _inherit = 'ir.ui.view'

    # Add inverse relationship for service
    service_ids = fields.One2many(
        'website.service',
        'view_id',
        string='Services using this view',
        readonly=True
    )
