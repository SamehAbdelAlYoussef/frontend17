# -*- encoding: utf-8 -*-
{
    'name': "Theme - AfriQat",
    'summary': """
    AfriQat was founded after the 2004 tsunami to deliver compassionate, efficient disaster aid and empower resilient communities.
    """,
    'description': """
    Born amid the devastation of the 2004 tsunami, AfriQat emerged to fill a critical gap in disaster response. 
    Its founders combined their skills to provide rapid, compassionate aid and empower communities to rebuild stronger.
    """,
    'sequence': 1,
    'category': 'Theme',
    'version': '17.0.1.0.0',
    'depends': ['theme_common', 'website_service', 'crm', 'website_blog', 'mass_mailing'],
    'data': [
        # Security
        'security/ir.model.access.csv',

        # Views
        "views/templates.xml",
        "views/blog_view.xml",
        "views/blog_main.xml",
        "views/single_blog.xml",
        "views/single_service.xml",

        # Data
        'data/assets.xml',
        'data/menu.xml',
        'data/pages/home_page.xml',
        'data/pages/aboutus.xml',
        'data/pages/services.xml',
        'data/pages/contactus_page.xml',

        # Services
        'data/services/strategic_investment_details.xml',
        'data/services/trading_services_details.xml',
        'data/services/procurement_details.xml',
        'data/services/supply_chain_details.xml',

        # Layout
        'views/layout/header.xml',
        'views/layout/footer.xml',
    ],
    'images': [
        'static/description/afriqat_description.png',
        'static/description/afriqat_screenshot.png',
    ],
    'application': False,
    'license': 'LGPL-3',
}
