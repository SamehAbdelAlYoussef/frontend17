from odoo import models


class ThemeAfriqat(models.AbstractModel):
    _inherit = 'theme.utils'

    def _theme_afriqat_post_copy(self, mod):
        # Enable blog sidebar after theme installation
        self.disable_view('website.header_text_element')
        self.disable_view('portal.user_sign_in')
        self.enable_view('website_blog.opt_blog_post_sidebar')
        self.disable_view('website_blog.opt_blog_post_archive_display')
        self.disable_view('website_blog.opt_blog_post_author_avatar_display')
        self.disable_view('website_blog.opt_blog_post_blogs_display')
        self.enable_view('website_blog.opt_blog_post_share_links_display')
        self.disable_view('website_blog.opt_blog_post_tags_display')
        self.disable_view('website_blog.opt_blog_post_breadcrumb')
        self.disable_view('website_blog.opt_blog_post_read_next')
        self.disable_view('website.footer_no_copyright')
