# -*- coding: utf-8 -*-
"""
Theme Mirror Models for Portfolio
Following Odoo core pattern from odoo/addons/website/models/theme_models.py
"""

from odoo import api, fields, models


class ThemeWebsitePortfolio(models.Model):
    """
    Theme template model for website.portfolio
    Based on theme.website.page pattern (theme_models.py:182-218)
    """
    _name = 'theme.website.portfolio'
    _description = 'Theme Portfolio'
    _inherit = ['image.mixin']

    # Core fields (following theme.website.page pattern)
    name = fields.Char(string='Name', required=True, translate=True)
    logo = fields.Image(string='Portfolio Logo')

    # View reference (like theme.website.page line 187)
    view_id = fields.Many2one(
        'theme.ir.ui.view',
        string='View',
        required=True,
        ondelete="cascade"
    )

    # Track website-specific copies (like theme.website.page line 197)
    copy_ids = fields.One2many(
        'website.portfolio',
        'theme_template_id',
        string='Portfolio using this template',
        copy=False,
        readonly=True
    )

    # Mirror model-specific fields
    sequence = fields.Integer(string='Sequence', default=10)
    icon = fields.Char(string='Icon', help="Icon class or name for this portfolio (e.g., fa-star)")
    tec_name = fields.Char(string='Technology Name', translate=True, help="Name of the technology used in this portfolio")
    description = fields.Text(string='Short Description', translate=True)

    # Publishing fields
    is_published = fields.Boolean(string='Is Published', default=True)

    def _convert_to_base_model(self, website, **kwargs):
        """
        Convert theme template to actual website.portfolio record
        Following pattern from theme.website.page._convert_to_base_model (line 200-218)
        """
        self.ensure_one()

        # Get the view copy for this website (line 202)
        view_id = self.view_id.copy_ids.filtered(lambda x: x.website_id == website)
        if not view_id:
            # View not yet created, queue for retry (line 204-205)
            return False

        # Prepare values for website.portfolio (line 207-217)
        new_rec = {
            'name': self.name,
            'view_id': view_id.id,
            'theme_template_id': self.id,
        }

        # Copy all mirrored fields
        for field_name in ['image_1920', 'logo', 'sequence', 'icon', 'tec_name', 'description']:
            if hasattr(self, field_name):
                new_rec[field_name] = getattr(self, field_name)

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

    # Add inverse relationship for portfolio
    portfolio_ids = fields.One2many(
        'website.portfolio',
        'view_id',
        string='Portfolios using this view',
        readonly=True
    )
