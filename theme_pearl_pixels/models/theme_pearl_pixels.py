from odoo import models


class ThemePearlPixels(models.AbstractModel):
    _inherit = 'theme.utils'

    def _theme_pearl_pixels_post_copy(self, mod):
        self.disable_view('website.header_text_element')
        self.enable_view('website.header_visibility_disappears')
        self.disable_view('portal.user_sign_in')
