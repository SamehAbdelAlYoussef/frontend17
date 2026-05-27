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
            ('website.service', 'theme.website.service'),  # Our model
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
        # Get parent's translated fields (from core Odoo)
        parent_fields = super()._theme_translated_fields if hasattr(super(), '_theme_translated_fields') else {}

        # Create a copy and append our field mappings
        fields = dict(parent_fields)
        fields['theme.website.service'] = [
            ('theme.website.service,name', 'website.service,name'),
            ('theme.website.service,tec_name', 'website.service,tec_name'),
            ('theme.website.service,description', 'website.service,description'),
            ('theme.website.service,we_provide_items', 'website.service,we_provide_items'),
            ('theme.website.service,teaser', 'website.service,teaser'),
        ]

        return fields

