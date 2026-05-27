# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.tests import TransactionCase, tagged
from odoo.exceptions import UserError


@tagged('post_install', '-at_install')
class TestMenuMultilevel(TransactionCase):
    """
    Test cases for multi-level website menu nesting.

    These tests verify that:
    - Menus can be nested more than 2 levels deep
    - Mega menu restrictions are preserved
    """

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.website = cls.env['website'].search([], limit=1)
        if not cls.website:
            cls.website = cls.env['website'].create({
                'name': 'Test Website',
            })

        # Get or create root menu
        cls.root_menu = cls.env['website.menu'].search([
            ('website_id', '=', cls.website.id),
            ('parent_id', '=', False),
        ], limit=1)
        if not cls.root_menu:
            cls.root_menu = cls.env['website.menu'].create({
                'name': 'Root Menu',
                'website_id': cls.website.id,
                'url': '/',
            })

    def test_01_create_level_3_menu(self):
        """Test creating a 3-level deep menu hierarchy."""
        # Level 1: Direct child of root
        level1 = self.env['website.menu'].create({
            'name': 'Level 1 Menu',
            'website_id': self.website.id,
            'parent_id': self.root_menu.id,
            'url': '/level1',
        })

        # Level 2: Child of level 1
        level2 = self.env['website.menu'].create({
            'name': 'Level 2 Menu',
            'website_id': self.website.id,
            'parent_id': level1.id,
            'url': '/level1/level2',
        })

        # Level 3: Child of level 2 - This should now work!
        level3 = self.env['website.menu'].create({
            'name': 'Level 3 Menu',
            'website_id': self.website.id,
            'parent_id': level2.id,
            'url': '/level1/level2/level3',
        })

        # Verify the hierarchy
        self.assertEqual(level3.parent_id, level2)
        self.assertEqual(level2.parent_id, level1)
        self.assertEqual(level1.parent_id, self.root_menu)

    def test_02_create_level_4_menu(self):
        """Test creating a 4-level deep menu hierarchy."""
        level1 = self.env['website.menu'].create({
            'name': 'Deep Level 1',
            'website_id': self.website.id,
            'parent_id': self.root_menu.id,
            'url': '/deep1',
        })

        level2 = self.env['website.menu'].create({
            'name': 'Deep Level 2',
            'website_id': self.website.id,
            'parent_id': level1.id,
            'url': '/deep2',
        })

        level3 = self.env['website.menu'].create({
            'name': 'Deep Level 3',
            'website_id': self.website.id,
            'parent_id': level2.id,
            'url': '/deep3',
        })

        level4 = self.env['website.menu'].create({
            'name': 'Deep Level 4',
            'website_id': self.website.id,
            'parent_id': level3.id,
            'url': '/deep4',
        })

        # Verify the deep hierarchy
        self.assertEqual(level4.parent_id, level3)
        self.assertEqual(level3.parent_id, level2)
        self.assertEqual(level2.parent_id, level1)

    def test_03_mega_menu_cannot_have_parent(self):
        """Test that mega menus cannot have a parent (must stay at root)."""
        level1 = self.env['website.menu'].create({
            'name': 'Parent Menu',
            'website_id': self.website.id,
            'parent_id': self.root_menu.id,
            'url': '/parent',
        })

        with self.assertRaises(UserError):
            self.env['website.menu'].create({
                'name': 'Mega Menu Under Parent',
                'website_id': self.website.id,
                'parent_id': level1.id,
                'is_mega_menu': True,
                'mega_menu_content': '<div>Mega content</div>',
                'url': '#',
            })

    def test_04_mega_menu_cannot_have_children(self):
        """Test that mega menus cannot have child menus."""
        mega_menu = self.env['website.menu'].create({
            'name': 'Mega Menu',
            'website_id': self.website.id,
            'parent_id': self.root_menu.id,
            'is_mega_menu': True,
            'mega_menu_content': '<div>Mega content</div>',
            'url': '#',
        })

        with self.assertRaises(UserError):
            self.env['website.menu'].create({
                'name': 'Child of Mega',
                'website_id': self.website.id,
                'parent_id': mega_menu.id,
                'url': '/child-of-mega',
            })

    def test_05_menu_with_children_can_be_submenu(self):
        """Test that menus with children CAN now be added as submenus."""
        # Create a menu with a child
        parent = self.env['website.menu'].create({
            'name': 'Parent With Child',
            'website_id': self.website.id,
            'parent_id': self.root_menu.id,
            'url': '/parent-with-child',
        })

        child = self.env['website.menu'].create({
            'name': 'Child Menu',
            'website_id': self.website.id,
            'parent_id': parent.id,
            'url': '/child',
        })

        # Create another menu to nest under
        new_parent = self.env['website.menu'].create({
            'name': 'New Parent',
            'website_id': self.website.id,
            'parent_id': self.root_menu.id,
            'url': '/new-parent',
        })

        # Move the parent (which has children) under new_parent
        # This should now work with multilevel support!
        parent.write({
            'parent_id': new_parent.id,
        })

        # Verify the new hierarchy
        self.assertEqual(parent.parent_id, new_parent)
        self.assertEqual(child.parent_id, parent)

    def test_06_get_tree_supports_deep_nesting(self):
        """Test that get_tree() returns deeply nested menus correctly."""
        level1 = self.env['website.menu'].create({
            'name': 'Tree Level 1',
            'website_id': self.website.id,
            'parent_id': self.root_menu.id,
            'url': '/tree1',
        })

        level2 = self.env['website.menu'].create({
            'name': 'Tree Level 2',
            'website_id': self.website.id,
            'parent_id': level1.id,
            'url': '/tree2',
        })

        level3 = self.env['website.menu'].create({
            'name': 'Tree Level 3',
            'website_id': self.website.id,
            'parent_id': level2.id,
            'url': '/tree3',
        })

        # Get the tree
        tree = self.env['website.menu'].get_tree(self.website.id, self.root_menu.id)

        # Find our nested structure in the tree
        def find_menu_in_tree(node, name):
            if node.get('fields', {}).get('name') == name:
                return node
            for child in node.get('children', []):
                result = find_menu_in_tree(child, name)
                if result:
                    return result
            return None

        level1_node = find_menu_in_tree(tree, 'Tree Level 1')
        self.assertIsNotNone(level1_node, "Level 1 should be in tree")

        level2_node = find_menu_in_tree(level1_node, 'Tree Level 2')
        self.assertIsNotNone(level2_node, "Level 2 should be nested under Level 1")

        level3_node = find_menu_in_tree(level2_node, 'Tree Level 3')
        self.assertIsNotNone(level3_node, "Level 3 should be nested under Level 2")
