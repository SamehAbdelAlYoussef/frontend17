# -*- encoding: utf-8 -*-
{
    'name': "Maintenance",
    'summary': """
        Maintenance Theme for Odoo    """,
    'description': """
        Maintenance Theme 

    """,
    'author': "Ahmed Lakosha",
    'sequence': 1,
    'contributors': [
        "<Ahmed Lakosha>",
        "< Hasnaa Ayman>",
        "<Youssef Hussein >",
    ],
    'category': 'Theme',
    'version': '0.3',
    'depends': ['theme_common', 'social_media', 'mass_mailing', 'website', 'crm', 'website_service',
                'website_blog', 'portal'],
    'data': [
        'data/menu.xml',
        'data/pages/home_page.xml',
        'data/pages/about_page.xml',
        'data/pages/contact_page.xml',
        # 'data/pages/services_page.xml',
        'data/services/service_detail_override.xml',
        # Core Services
        'data/services/HVAC_Maintenance.xml',
        'data/services/Electrical_Maintenance.xml',
        'data/services/Plumbing_Services.xml',
        'data/services/Fire_Safety_Maintenance.xml',
        'data/services/Elevator_Maintenance.xml',
        'data/services/Control_Monitoring_Systems.xml',
        'data/services/External_Infrastructure.xml',
        # Support Services
        'data/services/Waste_Management.xml',
        'data/services/Landscaping_Services.xml',
        'data/services/Security_Services.xml',
        'data/services/Cleaning_Services.xml',
        'data/services/Call_Center_Services.xml',
        'data/services/Tenant_Relations.xml',
        'data/services/Logistics_Warehousing.xml',
        # 'data/services/All_Services.xml',
        'views/header.xml',
        'views/custom_footer.xml',
        'views/custom_blog.xml',
        'views/testimonial_options.xml',

    ],
    'images': [
        'static/description/maintenance_description.png',
        'static/description/maintenance_screenshot.png',
    ],
    'assets': {
        'web.assets_frontend': [
            'theme_maintenance/static/src/lib/owl-carousel/**/*',
            'theme_maintenance/static/src/lib/bootstrap-icons/bootstrap-icons.css',
            'theme_maintenance/static/src/scss/custom.scss',
            'theme_maintenance/static/src/scss/style1.scss',
            'theme_maintenance/static/src/scss/style2.scss',
            'theme_maintenance/static/src/scss/style3.scss',
            'theme_maintenance/static/src/js/snippets.component.js',
            'theme_maintenance/static/src/js/script.js',

        ],
        'web._assets_primary_variables': [
            'theme_maintenance/static/src/scss/primary_variables.scss',
        ],
    },
    'application': False,
    'license': 'LGPL-3',
}
