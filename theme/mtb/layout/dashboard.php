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
 * Custom dashboard layout controller for theme_mtb.
 *
 * This layout completely replaces the default block-based Moodle dashboard with
 * a custom WS-driven UI.  Block regions are disabled; all course and event data
 * is fetched client-side via Moodle web services and rendered by dashboard.js.
 *
 * @package   theme_mtb
 * @copyright 2026 Management Training Bureau
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

global $CFG, $USER, $SITE, $PAGE, $OUTPUT;

// ── User avatar URL ────────────────────────────────────────────────────────────
$userpictureurl = '';
if (!empty($USER->id)) {
    $userpicobj       = new user_picture($USER);
    $userpicobj->size = 80;
    $userpictureurl   = $userpicobj->get_url($PAGE)->out(false);
}

// ── Active-state detection ─────────────────────────────────────────────────────
$currentpath = $PAGE->url->out_as_local_url(false);

/** @param string[] ...$patterns Substrings to match against $currentpath */
$isactive = static function(string ...$patterns) use ($currentpath): bool {
    foreach ($patterns as $p) {
        if (strpos($currentpath, $p) !== false) {
            return true;
        }
    }
    return false;
};

// ── Sidebar navigation items ───────────────────────────────────────────────────
$navitems = [
    [
        'label'       => 'Overview',
        'url'         => (new moodle_url('/my/'))->out(false),
        'faclass'     => 'fa-th-large',
        'activeclass' => (!$isactive('/my/courses')) ? 'mtb-nav-active' : '',
    ],
    [
        'label'       => 'My Courses',
        'url'         => (new moodle_url('/my/courses.php'))->out(false),
        'faclass'     => 'fa-book',
        'activeclass' => $isactive('/my/courses') ? 'mtb-nav-active' : '',
    ],
    [
        'label'       => 'Schedule',
        'url'         => (new moodle_url('/calendar/view.php', ['view' => 'month']))->out(false),
        'faclass'     => 'fa-calendar',
        'activeclass' => $isactive('/calendar/') ? 'mtb-nav-active' : '',
    ],
    [
        'label'       => 'Discussion',
        'url'         => (new moodle_url('/mod/forum/index.php'))->out(false),
        'faclass'     => 'fa-comments',
        'activeclass' => $isactive('/mod/forum/') ? 'mtb-nav-active' : '',
    ],
    [
        'label'       => 'Settings',
        'url'         => (new moodle_url('/user/preferences.php'))->out(false),
        'faclass'     => 'fa-cog',
        'activeclass' => $isactive('/user/preferences') ? 'mtb-nav-active' : '',
    ],
];

// ── Template context ───────────────────────────────────────────────────────────
$templatecontext = [
    'output'         => $OUTPUT,
    'bodyattributes' => $OUTPUT->body_attributes(['mtb-dash-body']),
    'sitename'       => format_string($SITE->shortname, true, [
        'context' => context_course::instance(SITEID),
        'escape'  => false,
    ]),
    'navitems'       => $navitems,
    'firstname'      => $USER->firstname ?? '',
    'fullname'       => fullname($USER),
    'userpictureurl' => $userpictureurl,
    'userid'         => (int) ($USER->id ?? 0),
    'profileurl'     => (new moodle_url('/user/profile.php', ['id' => $USER->id]))->out(false),
    'logouturl'      => (new moodle_url('/login/logout.php', ['sesskey' => sesskey()]))->out(false),
    'preferencesurl' => (new moodle_url('/user/preferences.php'))->out(false),
];

echo $OUTPUT->render_from_template('theme_mtb/dashboard', $templatecontext);
