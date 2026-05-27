# -*- coding: utf-8 -*-
{
    'name': 'Website Blog Multi-Website Access Rights',
    'version': '17.0.1.0.0',
    'category': 'Website',
    'sequence': 1,
    'summary': 'Enforce website-specific access rights for blog records',
    'description': """
        This module adds record rules to filter blog.post and blog.blog
        records based on website assignment. Records are only visible on
        a website if they belong to that website or have no website assigned.
    """,
    'author': 'Custom',
    'depends': ['base', 'website', 'website_blog'],
    'data': [
        'security/website_blog_multiwebsite_security.xml',
     ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3',
}
