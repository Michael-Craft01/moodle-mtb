<?php
// This file is part of Moodle - http://moodle.org/

/**
 * Version details.
 *
 * @package    theme_mtb
 * @copyright  2024
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$plugin->version   = 2024070800; // The current plugin version (Date: YYYYMMDDXX)
$plugin->requires  = 2022041900; // Requires this Moodle version
$plugin->component = 'theme_mtb'; // Full name of the plugin (used for diagnostics)
$plugin->dependencies = [
    'theme_boost' => 2022041900,
];
