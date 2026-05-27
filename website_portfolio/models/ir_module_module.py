# -*- coding: utf-8 -*-
"""
Extension of ir.module.module for theme support
Based on odoo/addons/website/models/ir_module_module.py
"""

from collections import OrderedDict
from odoo import api, models
import logging

_logger = logging.getLogger(__name__)


class IrModuleModule(models.Model):
    _inherit = 'ir.module.module'

    @property
    def _theme_model_names(self):
        """
        Extend parent's theme model names without replacing them
        Following pattern from ir_module_module.py:22-34
        """
        # Get parent's theme model names (from core Odoo)
        parent_models = super()._theme_model_names if hasattr(super(), '_theme_model_names') else OrderedDict()

        # Create a copy and append our models
        # Order matters! Dependencies must be created first
        models = OrderedDict(parent_models)
        models.update([
            ('website.portfolio', 'theme.website.portfolio'),  # Our model
        ])

        return models

    @property
    def _theme_translated_fields(self):
        """
        Extend parent's theme translated fields mapping
        Following pattern from ir_module_module.py:30-33

        Maps translatable fields from theme model to base model
        Format: 'theme.model.name,field_name' -> 'base.model.name,field_name'
        """
        # Get parent's translated fields (from core Odoo and other modules like website_service)
        parent_fields = super()._theme_translated_fields if hasattr(super(), '_theme_translated_fields') else {}

        # Create a copy and append our field mappings
        fields = dict(parent_fields)
        fields['theme.website.portfolio'] = [
            ('theme.website.portfolio,name', 'website.portfolio,name'),
            ('theme.website.portfolio,tec_name', 'website.portfolio,tec_name'),
            ('theme.website.portfolio,description', 'website.portfolio,description'),
        ]

        return fields

    def _theme_load(self, website):
        """
        Load theme for website (extending core behavior)
        Based on ir_module_module.py:228-250
        """
        # Ensure core theme models are loaded first
        result = super()._theme_load(website) if hasattr(super(), '_theme_load') else None

        # Load our theme models
        for module in self:
            if module.name.startswith('theme_'):
                # Process our model in the correct order
                if 'website.portfolio' in self._theme_model_names:
                    module._update_records('website.portfolio', website)

        return result

    def _update_records(self, model_name, website):
        """
        Update records for our model (extending core behavior)
        Based on ir_module_module.py:116-186
        """
        # Special handling for our model
        if model_name == 'website.portfolio':
            # Ensure views are created first (dependency)
            self._update_records('ir.ui.view', website)

            # Process our model using core logic
            remaining = self._get_module_data(model_name)
            last_len = -1

            while len(remaining) != last_len:
                last_len = len(remaining)
                for rec in remaining:
                    rec_data = rec._convert_to_base_model(website)
                    if not rec_data:
                        continue

                    # Find existing record
                    find = rec.with_context(active_test=False).mapped('copy_ids').filtered(
                        lambda m: m.website_id == website
                    )

                    if find:
                        # Update existing
                        imd = self.env['ir.model.data'].search([
                            ('model', '=', find._name),
                            ('res_id', '=', find.id)
                        ])
                        if not (imd and imd.noupdate):
                            find.update(rec_data)
                            self._post_copy(rec, find)
                    else:
                        # Create new
                        new_rec = self.env[model_name].create(rec_data)
                        self._post_copy(rec, new_rec)

                    remaining -= rec
        else:
            # Use default behavior for other models
            return super()._update_records(model_name, website)
