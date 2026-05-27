# -*- coding: utf-8 -*-

from odoo import api, fields, models, _
from odoo.tools import mute_logger
from odoo.tools.translate import html_translate
from odoo.osv import expression

from odoo.addons.http_routing.models.ir_http import slug


class WebsitePortfolio(models.Model):
    _name = 'website.portfolio'
    _inherit = [
        'mail.thread',
        'mail.activity.mixin',
        'image.mixin',
        'website.seo.metadata',
        'website.published.multi.mixin',
        'website.cover_properties.mixin',
        'website.searchable.mixin'
    ]
    _inherits = {'ir.ui.view': 'view_id'}  # Delegate to ir.ui.view (like website.page)
    _description = 'Portfolio'
    _order = 'sequence, id'
    _rec_name = 'name'

    name = fields.Char(
        string='Portfolio Name',
        required=True,
        translate=True,
        tracking=True
    )
    sequence = fields.Integer(
        string='Sequence',
        default=10,
        help="Gives the sequence order when displaying a list of portfolios."
    )

    # Theme integration fields (following website.page pattern from website_page.py:27-36)
    view_id = fields.Many2one(
        'ir.ui.view',
        string='View',
        required=True,
        ondelete="cascade"
    )
    theme_template_id = fields.Many2one(
        'theme.website.portfolio',
        string='Theme Template',
        copy=False,
        readonly=True
    )

    # Website assignment through view (like website.page line 45)
    website_id = fields.Many2one(
        'website',
        related='view_id.website_id',
        store=True,
        readonly=False,
        ondelete='cascade'
    )

    logo = fields.Image(
        string='Portfolio Logo',
        help="Upload a logo image for this portfolio",
    )
    icon = fields.Char(
        string='Icon',
        help="Icon class or name for this portfolio (e.g., fa-star)",
    )
    tec_name = fields.Char(
        string='Technology Name',
        translate=True,
        help="Name of the technology used in this portfolio",
    )
    description = fields.Text(
        string='Short Description',
        translate=True,
        help="Brief description of the portfolio"
    )
    arch = fields.Text(
        related='view_id.arch',
        readonly=False,
        depends_context=('website_id',)
    )
    tag_ids = fields.Many2many('website.tag', string="Tags")

    image_ids = fields.One2many(
        'portfolio.image', 'portfolio_id', string="Images"
    )

    # multi images
    def _get_images(self):
        """Return a list of records implementing `image.mixin` to
        display on the carousel on the website for this portfolio.

        This returns a list and not a recordset because the records might be
        from different models (template, portfolio and image).

        It contains in this order: the main image of the portfolio (which will fall back on the main
        image of the template, if unset), the portfolio Extra Images, and the Template Extra Images.
        """
        self.ensure_one()
        portfolio_images = list(self.image_ids)
        return [self] + portfolio_images

    @mute_logger('odoo.addons.base.models.ir_qweb')
    def _get_default_portfolio_description(self):
        return self.env['ir.qweb']._render(
            "website_portfolio.default_portfolio_description",
            raise_if_not_found=False
        )

    @api.model
    def create(self, vals):
        """Create a view if not provided (similar to website.page behavior)"""
        if 'view_id' not in vals:
            # Get or create arch content
            arch = vals.pop('arch', False)
            if not arch:
                arch = (
                    self._get_default_portfolio_description()
                    if hasattr(self, '_get_default_portfolio_description')
                    else '<div></div>'
                )

            # Create view following ir.ui.view pattern
            view_vals = {
                'name': vals.get('name', 'Portfolio View'),
                'type': 'qweb',
                'arch': arch,
                'key': 'website_portfolio.view_%s'
                       % (vals.get('name', '').lower().replace(' ', '_').replace('-', '_')),
                'website_id': vals.get(
                    'website_id',
                    self.env['website'].get_current_website().id
                    if self.env.context.get('website_id')
                    else False
                ),
            }
            view = self.env['ir.ui.view'].create(view_vals)
            vals['view_id'] = view.id
        return super().create(vals)

    def unlink(self):
        """Clean up views when deleting (like website.page:159-172)"""
        # When a record is deleted, delete its view if not used elsewhere
        views_to_delete = self.view_id.filtered(
            lambda v: not v.inherit_children_ids
        )
        # Rebind self to avoid issues with cascade delete
        self = self - views_to_delete.mapped(lambda v: v.portfolio_ids)
        views_to_delete.unlink()
        return super().unlink()

    @api.depends('name')
    def _compute_website_url(self):
        super(WebsitePortfolio, self)._compute_website_url()
        for portfolio in self:
            if portfolio.id:
                portfolio.website_url = "/portfolio/%s" % slug(portfolio)
            else:
                portfolio.website_url = "#"

    def open_website_url(self):
        """Open the portfolio page on the website"""
        return self.env['website'].get_client_action(self.website_url)

    @api.model
    def _search_get_detail(self, website, order, options):
        """Define search configuration for website search"""
        with_description = options.get('displayDescription', True)
        search_fields = ['name']
        fetch_fields = ['id', 'name']
        mapping = {
            'name': {'name': 'name', 'type': 'text', 'match': True},
            'website_url': {'name': 'url', 'type': 'text', 'truncate': False},
        }
        if with_description:
            search_fields.append('description')
            fetch_fields.append('description')
            mapping['description'] = {
                'name': 'description',
                'type': 'text',
                'match': True
            }

        return {
            'model': 'website.portfolio',
            'base_domain': [],
            'search_fields': search_fields,
            'fetch_fields': fetch_fields,
            'mapping': mapping,
            'icon': 'fa-gears',
            'order': 'name desc, id desc' if 'name desc' in order else 'name asc, id desc',
        }

    def _search_render_results(self, fetch_fields, mapping, icon, limit):
        """Customize search result URLs"""
        results_data = super()._search_render_results(fetch_fields, mapping, icon, limit)
        for data in results_data:
            data['url'] = '/portfolio/%s' % slug(self.browse(data['id']))
        return results_data

    @api.model
    def _search(self, domain, offset=0, limit=None, order=None, access_rights_uid=None):
        """
        Override _search to automatically filter by current website.
        This replaces the record rule because website.id is not available in record rule domains.
        Pattern follows Odoo's website.page filtering approach.
        """
        # Get current website from context or request
        website_id = self._context.get('website_id')
        if not website_id:
            try:
                website = self.env['website'].get_current_website()
                website_id = website.id if website else False
            except Exception:
                website_id = False

        # Add website filtering: show records from current website OR global (no website_id)
        if website_id:
            website_domain = self.env['website'].website_domain(website_id)
            domain = expression.AND([domain, website_domain])

        return super()._search(domain, offset=offset, limit=limit, order=order, access_rights_uid=access_rights_uid)

    def _default_website_meta(self):
        res = super(WebsitePortfolio, self)._default_website_meta()
        res['default_opengraph']['og:description'] = res['default_twitter']['twitter:description'] = self.description
        res['default_opengraph']['og:type'] = 'article'
        res['default_opengraph']['og:title'] = res['default_twitter']['twitter:title'] = self.name
        res['default_opengraph']['og:image'] = res['default_twitter']['twitter:image'] = self.env['website'].image_url(
            self, 'image_1920')
        return res
