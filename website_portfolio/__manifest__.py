# -*- coding: utf-8 -*-
{
    'name': 'Website Portfolio',
    'version': '17.0.1.0.0',
    'category': 'Website',
    'summary': 'Manage and display portfolios on your website',
    'description': """
        Website Portfolio Module
        ======================
        This module allows you to:
        - Create and manage portfolios
        - Organize portfolios by types and tags
        - Display portfolios on website with professional layout
        - SEO optimization for portfolio pages
    """,
    'author': 'Your Company',
    'website': 'https://www.yourcompany.com',
    'depends': ['website', 'mail'],
    'data': [
        'security/ir.model.access.csv',
        'security/website_portfolio_security.xml',
        'views/website_portfolio_views.xml',
        # 'views/website_portfolio_type_views.xml',
        'views/website_portfolio_menu.xml',
        'views/portfolio_image_views.xml',
        'views/portfolio_templates.xml',
    ],
    'images': [
        'static/description/icon.jpg',
    ],
    'license': 'LGPL-3',
    'installable': True,
    'application': False,
    'auto_install': False,
}
