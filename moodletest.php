<?php
define('CLI_SCRIPT', true);
$start = microtime(true);
require('config.php');
echo "Moodle Bootstrap Time: " . (microtime(true) - $start) . " seconds\n";
