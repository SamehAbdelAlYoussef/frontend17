# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo import api, models
from odoo.exceptions import UserError
from odoo.tools.translate import _


class WebsiteMenuMultilevel(models.Model):
    """
    Override website.menu to allow unlimited nesting levels.

    The core Odoo implementation restricts menus to 2 levels of hierarchy.
    This override removes that restriction while preserving:
    - Mega menu constraints (mega menus must stay at root level)
    """
    _inherit = 'website.menu'

    @api.constrains("parent_id", "child_id", "is_mega_menu", "mega_menu_content")
    def _validate_parent_menu(self):
        """
        Validate menu hierarchy with support for unlimited nesting.

        Rules enforced:
        - A mega menu must not have a parent or child.

        Rules REMOVED (from core):
        - Menus must not exceed two levels of nesting. (REMOVED)
        - Menus with children cannot be added as a submenu. (REMOVED)
        """
        for record in self:
            parent_menu = record.parent_id.sudo() if record.parent_id else None

            # REMOVED: Level check that limited to 2 levels
            # We now allow unlimited nesting

            if parent_menu:
                # Mega menu constraints - KEEP THESE
                # Mega menus cannot have parents (they must be at root level)
                if parent_menu.is_mega_menu:
                    raise UserError(_("A mega menu cannot have child menus."))

                # Mega menus cannot be nested under other menus
                if record.is_mega_menu:
                    raise UserError(_("A mega menu cannot have a parent menu."))

                # REMOVED: Submenu structure constraint that prevented
                # menus with children from being added as submenus
