/** @odoo-module **/

import publicWidget from '@web/legacy/js/public/public_widget';

publicWidget.registry.MultilevelDropdown = publicWidget.Widget.extend({
    selector: 'header, nav.navbar',
    disabledInEditableMode: true,

    events: {
        'click .dropdown-toggle': '_onDropdownToggleClick',
        'click .dropdown-menu': '_onDropdownMenuClick',
    },

    start: function () {
        this._super.apply(this, arguments);
        this._setupMultiLevelMenus();
        this._attachDocumentClickHandler();
        return Promise.resolve();
    },

    _setupMultiLevelMenus: function () {
        this.$('nav .dropdown-menu .dropdown-toggle').removeAttr('data-bs-toggle');
    },

    _onDropdownToggleClick: function (ev) {
        const $toggle = $(ev.currentTarget);
        const $parent = $toggle.parent('.dropdown');
        const $submenu = $toggle.next('.dropdown-menu');

        const isNested = $toggle.closest('.dropdown-menu').length > 0;

        if (!isNested) {
            return;
        }

        ev.preventDefault();
        ev.stopPropagation();

        if ($submenu.length === 0) {
            return;
        }

        const isOpen = $submenu.hasClass('show');

        if (isOpen) {
            this._closeDropdown($parent);
        } else {
            $parent.siblings('.dropdown').each((i, sibling) => {
                this._closeDropdown($(sibling));
            });
            this._openDropdown($parent, $toggle, $submenu);
        }
    },

    _openDropdown: function ($parent, $toggle, $submenu) {
        $submenu.addClass('show');
        $toggle.attr('aria-expanded', 'true');
        this._checkViewportOverflow($submenu);
    },

    _closeDropdown: function ($dropdown) {
        const $submenu = $dropdown.find('> .dropdown-menu');
        const $toggle = $dropdown.find('> .dropdown-toggle, > a.dropdown-toggle');

        $submenu.removeClass('show');
        $toggle.attr('aria-expanded', 'false');

        $submenu.find('.dropdown-menu').removeClass('show');
        $submenu.find('.dropdown-toggle').attr('aria-expanded', 'false');
    },

    _checkViewportOverflow: function ($submenu) {
        setTimeout(() => {
            const submenuOffset = $submenu.offset();
            const submenuWidth = $submenu.outerWidth();
            const windowWidth = $(window).width();

            if (submenuOffset && (submenuOffset.left + submenuWidth) > windowWidth) {
                $submenu.addClass('dropdown-menu-right');
            } else {
                $submenu.removeClass('dropdown-menu-right');
            }
        }, 10);
    },

    _onDropdownMenuClick: function (ev) {
        const $target = $(ev.target);
        if ($target.hasClass('dropdown-menu') || $target.closest('.dropdown-menu').length) {
            ev.stopPropagation();
        }
    },

    _attachDocumentClickHandler: function () {
        const self = this;
        $(document).on('click.multilevel_dropdown', function (e) {
            const $target = $(e.target);

            if (!$target.closest('nav, header').length) {
                self.$('.dropdown-menu .dropdown-menu').removeClass('show');
                self.$('.dropdown-menu .dropdown-toggle').attr('aria-expanded', 'false');
            }
        });
    },

    destroy: function () {
        $(document).off('click.multilevel_dropdown');
        this._super.apply(this, arguments);
    },
});

export default publicWidget.registry.MultilevelDropdown;
