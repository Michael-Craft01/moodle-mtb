<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Configuration for theme_mtb.
 *
 * @package    theme_mtb
 * @copyright  2026 Management Training Bureau
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

// Include lib functions.
require_once(__DIR__ . '/lib.php');

$CFG->theme = 'mtb';

$THEME->name = 'mtb';
$THEME->sheets = [];
$THEME->editor_sheets = [];
$THEME->parents = ['boost'];
$THEME->enable_dock = false;

// Callbacks.
$THEME->extrascsscallback = 'theme_mtb_get_extra_scss';
$THEME->prescsscallback = 'theme_mtb_get_pre_scss';

$THEME->rendererfactory = 'theme_overridden_renderer_factory';
$THEME->iconsystem = \core\output\icon_system::FONTAWESOME;
$THEME->haseditswitch = true;
$THEME->usescourseindex = true;

// Custom SCSS processing.
$THEME->scss = function($theme) {
    return theme_mtb_get_main_scss_content($theme);
};

// Override the mydashboard page layout with our fully custom WS-driven layout.
// All other layouts inherit from the boost parent theme.
$THEME->layouts['mydashboard'] = [
    'file'          => 'dashboard.php',
    'regions'       => [],           // no block regions — WS replaces blocks
    'options'       => [
        'nonavbar'  => true,         // suppress Boost navbar on dashboard
        'langmenu'  => false,
    ],
];
