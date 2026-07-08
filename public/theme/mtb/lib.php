<?php
// This file is part of Moodle - http://moodle.org/

/**
 * Lib functions for mtb
 *
 * @package   theme_mtb
 * @copyright 2024
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

/**
 * Returns the extra SCSS content.
 *
 * @param theme_config $theme The theme config object.
 * @return string
 */
function theme_mtb_get_extra_scss($theme) {
    global $CFG;
    $scss = '';
    $filename = $CFG->dirroot . '/theme/mtb/scss/mtb.scss';
    if (file_exists($filename)) {
        $scss .= file_get_contents($filename);
    }
    return $scss;
}

/**
 * Returns the pre SCSS content to override variables before boost is compiled.
 *
 * @param theme_config $theme The theme config object.
 * @return string
 */
function theme_mtb_get_pre_scss($theme) {
    global $CFG;
    $scss = '';
    $filename = $CFG->dirroot . '/theme/mtb/scss/mtb_pre.scss';
    if (file_exists($filename)) {
        $scss .= file_get_contents($filename);
    }
    return $scss;
}
