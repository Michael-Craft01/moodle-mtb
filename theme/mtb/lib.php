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
 * Lib functions for theme_mtb.
 *
 * @package    theme_mtb
 * @copyright  2026 Management Training Bureau
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

/**
 * Returns the main SCSS content.
 *
 * @param theme_config $theme The theme config object.
 * @return string
 */
function theme_mtb_get_main_scss_content($theme) {
    global $CFG;

    $scss = '';
    // Load parent preset (default.scss or setting preset)
    $filename = !empty($theme->settings->preset) ? $theme->settings->preset : null;
    $fs = get_file_storage();

    $context = context_system::instance();
    if ($filename == 'default.scss') {
        $scss .= file_get_contents($CFG->dirroot . '/theme/boost/scss/preset/default.scss');
    } else if ($filename == 'plain.scss') {
        $scss .= file_get_contents($CFG->dirroot . '/theme/boost/scss/preset/plain.scss');
    } else if ($filename && ($presetfile = $fs->get_file($context->id, 'theme_boost', 'preset', 0, '/', $filename))) {
        $scss .= $presetfile->get_content();
    } else {
        // Safety fallback.
        $scss .= file_get_contents($CFG->dirroot . '/theme/boost/scss/preset/default.scss');
    }

    // Now append our custom overrides from theme/mtb/scss/post.scss.
    $postscss = $CFG->dirroot . '/theme/mtb/scss/post.scss';
    if (file_exists($postscss)) {
        $scss .= file_get_contents($postscss);
    }

    return $scss;
}

/**
 * Get SCSS to prepend.
 *
 * @param theme_config $theme The theme config object.
 * @return string
 */
function theme_mtb_get_pre_scss($theme) {
    $scss = '';
    // Delegate to theme_boost's pre-scss function if defined.
    if (file_exists(dirname(__DIR__) . '/boost/lib.php')) {
        require_once(dirname(__DIR__) . '/boost/lib.php');
        if (function_exists('theme_boost_get_pre_scss')) {
            $scss .= theme_boost_get_pre_scss($theme);
        }
    }
    return $scss;
}

/**
 * Inject additional SCSS.
 *
 * @param theme_config $theme The theme config object.
 * @return string
 */
function theme_mtb_get_extra_scss($theme) {
    $content = '';
    // Delegate to theme_boost's extra scss function if defined.
    if (file_exists(dirname(__DIR__) . '/boost/lib.php')) {
        require_once(dirname(__DIR__) . '/boost/lib.php');
        if (function_exists('theme_boost_get_extra_scss')) {
            $content .= theme_boost_get_extra_scss($theme);
        }
    }
    return $content;
}

/**
 * Serves any files associated with the theme settings.
 *
 * @param stdClass $course
 * @param stdClass $cm
 * @param context $context
 * @param string $filearea
 * @param array $args
 * @param bool $forcedownload
 * @param array $options
 * @return bool
 */
function theme_mtb_pluginfile($course, $cm, $context, $filearea, $args, $forcedownload, array $options = array()) {
    if ($context->contextlevel == CONTEXT_SYSTEM && ($filearea === 'logo' || $filearea === 'backgroundimage' ||
        $filearea === 'loginbackgroundimage')) {
        $theme = theme_config::load('mtb');
        if (!array_key_exists('cacheability', $options)) {
            $options['cacheability'] = 'public';
        }
        return $theme->setting_file_serve($filearea, $args, $forcedownload, $options);
    } else {
        send_file_not_found();
    }
}
