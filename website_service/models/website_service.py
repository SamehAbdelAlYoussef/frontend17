# -*- coding: utf-8 -*-

from odoo import api, fields, models
from odoo.addons.http_routing.models.ir_http import slug
from odoo.osv import expression
from odoo.tools.translate import html_translate


class WebsiteService(models.Model):
    _inherits = {'ir.ui.view': 'view_id'}  # Delegate to ir.ui.view (like website.page)
    _name = 'website.service'
    _inherit = ['mail.thread', 'mail.activity.mixin', 'image.mixin',
                'website.seo.metadata', 'website.published.multi.mixin',
                'website.cover_properties.mixin',
                'website.searchable.mixin']
    _description = 'Service'
    _order = 'sequence, id'
    _rec_name = 'name'

    name = fields.Char(
        string='Service Name',
        required=True,
        translate=True,
        tracking=True
    )

    image_card = fields.Image(
        string='icon card home ',
    )
    sequence = fields.Integer(
        string='Sequence',
        default=10,
        help="Gives the sequence order when displaying a list of services."
    )

    # Theme integration fields (following website.page pattern from website_page.py:27-36)
    view_id = fields.Many2one(
        'ir.ui.view',
        string='View',
        required=True,
        ondelete="cascade"
    )
    theme_template_id = fields.Many2one(
        'theme.website.service',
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

    # FIX: Use arch field with Text type (like website.page line 46)
    arch = fields.Text(
        related='view_id.arch',
        readonly=False,
        depends_context=('website_id',)
    )
    tec_name = fields.Text(
        string='Technical Name',
        translate=True,
        help="Brief description of the service"
    )
    icon = fields.Char(
        string='SVG Icon',
        help="SVG code for the icon (e.g., '<svg>...</svg>')",
    )
    description = fields.Text(
        string='Short Description',
        translate=True,
        help="Brief description of the service"
    )
    we_provide_items = fields.Html(
        string='We Provide Items',
        translate=html_translate,
        sanitize_attributes=False,
        help="List of items to be displayed on the website under 'We Provide'"
    )
    type_id = fields.Many2one(
        'website.service.type',
        string='Service Type',
        ondelete='restrict'
    )
    is_featured = fields.Boolean('Is Featured')
    teaser = fields.Text(string='Teaser', translate=True, help="Short teaser text for the service")

    @api.depends('name')
    def _compute_website_url(self):
        super(WebsiteService, self)._compute_website_url()
        for service in self:
            if service.id:
                service.website_url = "/service/%s" % slug(service)
            else:
                service.website_url = "#"

    @api.model
    def create(self, vals):
        """Create a view if not provided (similar to website.page behavior)"""
        if 'view_id' not in vals:
            # Get or create arch content
            arch = vals.pop('arch', False)
            if not arch:
                arch = self._get_default_service_description() if hasattr(self,
                                                                          '_get_default_service_description') else '<div></div>'

            # Create view following ir.ui.view pattern
            view_vals = {
                'name': vals.get('name', 'Service View'),
                'type': 'qweb',
                'arch': arch,
                'key': 'website_service.view_%s' % (vals.get('name', '').lower().replace(' ', '_').replace('-', '_')),
                'website_id': vals.get('website_id',
                                       self.env['website'].get_current_website().id if self.env.context.get(
                                           'website_id') else False),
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
        self = self - views_to_delete.mapped(lambda v: v.service_ids)
        views_to_delete.unlink()
        return super().unlink()

    def open_website_url(self):
        """Open the service page on the website"""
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
            mapping['description'] = {'name': 'description', 'type': 'text', 'match': True}

        return {
            'model': 'website.service',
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
            data['url'] = '/service/%s' % slug(self.browse(data['id']))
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
        res = super(WebsiteService, self)._default_website_meta()
        res['default_opengraph']['og:description'] = res['default_twitter']['twitter:description'] = self.description
        res['default_opengraph']['og:type'] = 'article'
        res['default_opengraph']['og:title'] = res['default_twitter']['twitter:title'] = self.name
        res['default_opengraph']['og:image'] = res['default_twitter']['twitter:image'] = self.env['website'].image_url(
            self, 'image_1920')
        return res

    def _get_background(self, height=None, width=None):
        """Override to use image_1920 if cover_properties doesn't have a background image."""
        self.ensure_one()
        # First try the parent implementation (from cover_properties)
        bg = super()._get_background(height=height, width=width)

        # If no background is set in cover_properties, use image_1920
        if bg == 'none' and self.image_1920:
            suffix = ""
            if height is not None:
                suffix += "&height=%s" % height
            if width is not None:
                suffix += "&width=%s" % width
            img_url = "/web/image/%s/%s/image_1920" % (self._name, self.id)
            if suffix:
                img_url += "?%s" % suffix.lstrip("&")
            return "url(%s)" % img_url

        return bg
