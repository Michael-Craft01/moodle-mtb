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
 * MTB custom dashboard AMD module.
 *
 * Responsibilities:
 *  1. Dynamic time-of-day greeting and live date/time display
 *  2. User dropdown menu toggle (topbar avatar chip)
 *  3. Sidebar collapse/expand toggle (stored in localStorage)
 *  4. Parallel web service calls:
 *       - core_course_get_enrolled_courses_by_timeline_classification → course cards
 *       - core_calendar_get_calendar_upcoming_view → upcoming event banner + countdown
 *
 * No data is hard-coded; every piece of content comes from the Moodle backend.
 *
 * @module     theme_mtb/dashboard
 * @copyright  2026 Management Training Bureau
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['core/ajax', 'core/notification'], function(Ajax, Notification) {
    'use strict';

    // ── Private state ──────────────────────────────────────────────────────────
    var countdownInterval = null;

    // ── DOM selectors ──────────────────────────────────────────────────────────
    var SEL = {
        LAYOUT:          '#mtb-layout',
        SIDEBAR:         '#mtb-sidebar',
        SIDEBAR_TOGGLE:  '#mtb-sidebar-toggle',
        MAIN_WRAP:       '#mtb-main-wrap',
        GREETING:        '#mtb-greeting',
        DATE:            '#mtb-date',
        USER_BTN:        '#mtb-user-btn',
        USER_DROPDOWN:   '#mtb-user-dropdown',
        UPCOMING_WRAP:   '#mtb-upcoming-wrap',
        COURSES_GRID:    '#mtb-courses-grid'
    };

    var STORAGE_KEY = 'mtb_sidebar_collapsed';
    var COLLAPSED_CLASS = 'mtb-sidebar-collapsed';

    // ── Utilities ──────────────────────────────────────────────────────────────

    /**
     * Return a time-appropriate greeting.
     * @param  {string} firstname
     * @return {string}
     */
    function buildGreeting(firstname) {
        var h = new Date().getHours();
        var salutation = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
        return salutation + ', ' + firstname;
    }

    /**
     * Format the current local date/time as "Today, Wednesday Jul 8, 2026 | 9:05 AM".
     * @return {string}
     */
    function buildDateString() {
        var now = new Date();
        var days   = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul',
                      'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        var h = now.getHours(), m = now.getMinutes();
        var ampm  = h >= 12 ? 'PM' : 'AM';
        var hDisp = (h % 12) || 12;
        return 'Today, ' + days[now.getDay()] + ' ' + months[now.getMonth()] +
               ' ' + now.getDate() + ', ' + now.getFullYear() +
               ' \u2022 ' + hDisp + ':' + String(m).padStart(2, '0') + ' ' + ampm;
    }

    /**
     * Strip HTML tags and collapse whitespace.
     * @param  {string} html
     * @return {string}
     */
    function stripHtml(html) {
        var div = document.createElement('div');
        div.innerHTML = html || '';
        return (div.textContent || div.innerText || '').replace(/\s+/g, ' ').trim();
    }

    /**
     * Truncate plain text to maxLen characters.
     * @param  {string} html
     * @param  {number} maxLen
     * @return {string}
     */
    function truncate(html, maxLen) {
        var text = stripHtml(html);
        return text.length > maxLen ? text.substring(0, maxLen).trim() + '\u2026' : text;
    }

    /**
     * Format a Unix timestamp as HH:MM:SS countdown (or human label).
     * @param  {number} unix - seconds since epoch
     * @return {string}
     */
    function formatCountdown(unix) {
        var diff = Math.max(0, unix - Math.floor(Date.now() / 1000));
        if (diff === 0) { return 'Starting now'; }
        var days = Math.floor(diff / 86400);
        if (days > 1)  { return 'In ' + days + ' days'; }
        var h = Math.floor((diff % 86400) / 3600);
        var m = Math.floor((diff % 3600) / 60);
        var s = diff % 60;
        return [h, m, s].map(function(v) { return String(v).padStart(2, '0'); }).join(':');
    }

    /**
     * Format a Unix timestamp as a locale time string, e.g. "9:30 AM".
     * @param  {number} unix
     * @return {string}
     */
    function formatTime(unix) {
        return new Date(unix * 1000).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
    }

    // ── Renderers ──────────────────────────────────────────────────────────────

    /**
     * Render the upcoming-event banner from a Moodle calendar event object.
     * Clears the skeleton placeholder.  Hides the entire section when no event exists.
     *
     * @param {Object|null} event - Calendar event from core_calendar_get_calendar_upcoming_view.
     */
    function renderUpcoming(event) {
        var wrap = document.querySelector(SEL.UPCOMING_WRAP);
        if (!wrap) { return; }

        if (!event) {
            wrap.innerHTML = '';
            wrap.style.display = 'none';
            return;
        }

        var courseName = (event.course && event.course.fullname) ? event.course.fullname : '';
        var timeLabel  = 'Available at ' + formatTime(event.timestart);

        wrap.innerHTML =
            '<div class="mtb-upcoming-banner">' +
                '<div class="mtb-upcoming-content">' +
                    '<p class="mtb-upcoming-label">Upcoming Event</p>' +
                    '<h3 class="mtb-upcoming-title">' + event.name + '</h3>' +
                    (courseName ? '<p class="mtb-upcoming-course">' + courseName + '</p>' : '') +
                '</div>' +
                '<div class="mtb-upcoming-timer">' +
                    '<p class="mtb-upcoming-time-label">' + timeLabel + '</p>' +
                    '<div id="mtb-countdown" class="mtb-countdown" aria-live="off">--:--:--</div>' +
                '</div>' +
            '</div>';

        // Start live countdown ticker.
        var tick = function() {
            var el = document.getElementById('mtb-countdown');
            if (!el) { clearInterval(countdownInterval); return; }
            el.textContent = formatCountdown(event.timestart);
        };
        tick();
        if (countdownInterval) { clearInterval(countdownInterval); }
        countdownInterval = setInterval(tick, 1000);
    }

    /**
     * Render enrolled course cards into the courses grid.
     * Clears skeleton placeholders and updates aria-busy.
     *
     * @param {Array} courses - Courses from core_course_get_enrolled_courses_by_timeline_classification.
     */
    function renderCourses(courses) {
        var grid = document.querySelector(SEL.COURSES_GRID);
        if (!grid) { return; }

        grid.setAttribute('aria-busy', 'false');

        if (!courses || courses.length === 0) {
            grid.innerHTML =
                '<div class="mtb-empty-state">' +
                    '<i class="fa fa-graduation-cap mtb-empty-icon" aria-hidden="true"></i>' +
                    '<p>No courses enrolled yet.</p>' +
                    '<a href="/my/courses.php" class="mtb-empty-link">Browse courses</a>' +
                '</div>';
            return;
        }

        var html = '';
        courses.forEach(function(course) {
            var progress   = (course.progress !== null && course.progress !== undefined)
                             ? Math.round(course.progress) : null;
            var instructor = (course.contacts && course.contacts.length > 0)
                             ? course.contacts[0].fullname : '';
            var desc       = truncate(course.summary || '', 90);
            var courseUrl  = M.cfg.wwwroot + '/course/view.php?id=' + course.id;
            var imgStyle   = course.courseimage
                ? 'background-image:url("' + course.courseimage + '");background-size:cover;background-position:center;'
                : 'background:linear-gradient(135deg,#0b2545 0%,#1a4a8a 60%,#00d4b2 150%);';

            html +=
                '<article class="mtb-course-card">' +
                    '<a href="' + courseUrl + '" class="mtb-course-thumb" style="' + imgStyle + '" tabindex="-1" aria-hidden="true"></a>' +
                    '<div class="mtb-course-body">' +
                        '<h3 class="mtb-course-title">' +
                            '<a href="' + courseUrl + '">' + course.fullname + '</a>' +
                        '</h3>' +
                        (desc ? '<p class="mtb-course-desc">' + desc + '</p>' : '') +
                        (instructor
                            ? '<p class="mtb-course-instructor">' +
                                  '<i class="fa fa-user-o" aria-hidden="true"></i> by ' + instructor +
                              '</p>'
                            : '') +
                        (progress !== null
                            ? '<div class="mtb-progress-row">' +
                                  '<div class="mtb-progress-track" role="progressbar" ' +
                                       'aria-valuenow="' + progress + '" aria-valuemin="0" aria-valuemax="100">' +
                                      '<div class="mtb-progress-fill" style="width:' + progress + '%"></div>' +
                                  '</div>' +
                                  '<span class="mtb-progress-pct">' + progress + '%</span>' +
                              '</div>'
                            : '') +
                    '</div>' +
                '</article>';
        });
        grid.innerHTML = html;
    }

    // ── UI Interactions ────────────────────────────────────────────────────────

    /**
     * Wire up the user-avatar chip to open/close the dropdown menu.
     */
    function initUserDropdown() {
        var btn  = document.querySelector(SEL.USER_BTN);
        var menu = document.querySelector(SEL.USER_DROPDOWN);
        if (!btn || !menu) { return; }

        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            var open = menu.classList.toggle('mtb-dropdown-open');
            btn.setAttribute('aria-expanded', String(open));
            menu.setAttribute('aria-hidden', String(!open));
        });

        // Close on any outside click.
        document.addEventListener('click', function() {
            if (menu.classList.contains('mtb-dropdown-open')) {
                menu.classList.remove('mtb-dropdown-open');
                btn.setAttribute('aria-expanded', 'false');
                menu.setAttribute('aria-hidden', 'true');
            }
        });

        // Close on Escape key.
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                menu.classList.remove('mtb-dropdown-open');
                btn.setAttribute('aria-expanded', 'false');
                menu.setAttribute('aria-hidden', 'true');
                btn.focus();
            }
        });
    }

    /**
     * Wire up the sidebar hamburger toggle.
     * Collapsed state (icon-only, 64px) persisted in localStorage.
     */
    function initSidebarToggle() {
        var layout  = document.querySelector(SEL.LAYOUT);
        var toggle  = document.querySelector(SEL.SIDEBAR_TOGGLE);
        if (!layout || !toggle) { return; }

        // Restore previous state.
        if (localStorage.getItem(STORAGE_KEY) === '1') {
            layout.classList.add(COLLAPSED_CLASS);
            toggle.setAttribute('aria-expanded', 'false');
        }

        toggle.addEventListener('click', function() {
            var isNowCollapsed = layout.classList.toggle(COLLAPSED_CLASS);
            toggle.setAttribute('aria-expanded', String(!isNowCollapsed));
            localStorage.setItem(STORAGE_KEY, isNowCollapsed ? '1' : '0');
        });
    }

    // ── Public API ─────────────────────────────────────────────────────────────

    return {
        /**
         * Initialise the dashboard module.
         *
         * @param {Object} params
         * @param {number} params.userid    Current Moodle user ID.
         * @param {string} params.firstname Current user's first name.
         */
        init: function(params) {
            // Greeting & live date.
            var greetingEl = document.querySelector(SEL.GREETING);
            var dateEl     = document.querySelector(SEL.DATE);
            if (greetingEl) { greetingEl.textContent = buildGreeting(params.firstname); }
            if (dateEl)     { dateEl.textContent     = buildDateString(); }
            setInterval(function() {
                if (dateEl) { dateEl.textContent = buildDateString(); }
            }, 60000);

            // UI interactions.
            initUserDropdown();
            initSidebarToggle();

            // Only fetch dashboard data if we are on the dashboard.
            var grid = document.querySelector(SEL.COURSES_GRID);
            if (!grid) {
                return;
            }

            // Parallel WS calls.
            var requests = Ajax.call([
                {
                    methodname: 'core_course_get_enrolled_courses_by_timeline_classification',
                    args: {
                        classification: 'all',
                        limit: 12,
                        offset: 0,
                        sort: 'ul.timeaccess desc'
                    }
                },
                {
                    methodname: 'core_calendar_get_calendar_upcoming_view',
                    args: {courseid: 0, categoryid: 0}
                }
            ]);

            requests[0]
                .then(function(response) {
                    renderCourses(response.courses || []);
                })
                .catch(function(err) {
                    Notification.exception(err);
                    renderCourses([]);
                });

            requests[1]
                .then(function(response) {
                    var events = (response && response.events) ? response.events : [];
                    renderUpcoming(events.length > 0 ? events[0] : null);
                })
                .catch(function() {
                    renderUpcoming(null);
                });
        }
    };
});
