# Part of Odoo. See LICENSE file for full copyright and licensing details.

{
    'name': 'Website Menu Multi-Level',
    'version': '17.0.1.0.0',
    'summary': 'Enable unlimited nesting levels for website menus',
    'description': """
Website Menu Multi-Level
========================

This module extends the Odoo website menu system to support unlimited nesting levels
(3rd, 4th, etc.) via drag-and-drop in the menu editor, overriding the default 2-level
restriction.

Features:
- Drag-and-drop menu items to create deeply nested submenus
- Desktop: Nested dropdowns appear on hover
- Mobile: Accordion-style nested menu expansion
- Proper viewport edge detection (submenu flips direction)
- Full RTL support
- Preserves mega menu restrictions (mega menus stay at root level)

Technical Details:
- Overrides the Python constraint that limits menu depth to 2 levels
- Patches the JavaScript menu editor to allow unlimited nesting
- Adds CSS styles for displaying nested dropdown menus
- Uses publicWidget for frontend dropdown interaction handling
    """,
    'category': 'Website/Website',
    'author': 'TaqaTechno',
    'website': 'https://www.taqatechno.com/',
    'support': 'info@taqatechno.com',
    'license': 'LGPL-3',
    'depends': ['website'],
    'data': [],
    'assets': {
        'web.assets_backend': [
            'website_menu_multilevel/static/src/js/edit_menu_patch.js',
        ],
        'web.assets_frontend': [
            'website_menu_multilevel/static/src/js/multilevel_dropdown.js',
            'website_menu_multilevel/static/src/scss/multilevel_menu.scss',
        ],
    },
    'installable': True,
    'auto_install': False,
    'application': False,
}
