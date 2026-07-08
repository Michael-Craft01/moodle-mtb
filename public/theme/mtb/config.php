<?php
// This file is part of Moodle - http://moodle.org/

/**
 * Theme configuration for mtb
 *
 * @package   theme_mtb
 * @copyright 2024
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$THEME->name = 'mtb';
$THEME->parents = ['boost'];
$THEME->enable_dock = false;

$THEME->layouts = [
    'login' => array(
        'file' => 'login.php',
        'regions' => array(),
        'options' => array('langmenu' => true),
    ),
];

$THEME->rendererfactory = 'theme_overridden_renderer_factory';

$THEME->prescsscallback = 'theme_mtb_get_pre_scss';
$THEME->extrascsscallback = 'theme_mtb_get_extra_scss';
