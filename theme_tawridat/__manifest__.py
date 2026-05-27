# -*- encoding: utf-8 -*-
{
    'name': "tawridat",
    'summary': """
        A modern theme for sustainability-focused businesses, entrepreneurs, and humanitarian initiatives.
    """,
    'description': """
     
    """,
    'author': "samehashraf947@gmail.com",
    'sequence': 1,
    'contributors': [
        "<smaeh abdlal> <<samehashraf947@gmail.com>>",
    ],
    'category': 'Theme',
    'version': '0.1',
    'depends': ['theme_common', 'website_blog','crm', 'mass_mailing','social_media', 'web', 'website', 'multiple_websites_models'],
    'data': [
        'security/ir.model.access.csv',
        'views/template.xml',
        'views/snippets.xml',
        'views/customize_template.xml',
        'views/blogs.xml',
        'data/pages/home_page.xml',
        'data/pages/about_page.xml',
        'data/pages/building_contracting.xml',
        'data/pages/Digital_Solutions.xml',
        'data/pages/contact_page.xml',
        'data/pages/trade_solutions.xml',
        'data/assets.xml',
        'data/menus/menu.xml',
    ],
    'images': [
        'static/description/twradaet_description.png',
        'static/description/twradaet_screenshot.png',
    ],
    'application': False,
    'license': 'LGPL-3',
}
