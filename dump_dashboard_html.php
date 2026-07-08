<?php
define('CLI_SCRIPT', true);
require(__DIR__ . '/config.php');
require_once($CFG->libdir . '/moodlelib.php');

$admin = get_complete_user_data('username', 'admin');
complete_user_login($admin);

$PAGE->set_url(new moodle_url('/my/'));
$PAGE->set_context(context_user::instance($USER->id));
$PAGE->set_pagelayout('mydashboard');

// Trigger basic bootstrap
$renderer = $PAGE->get_renderer('core');
echo $renderer->main_content();
