<?php
$start = microtime(true);
$conn = new mysqli('mariadb', 'bn_moodle', 'moodlepassword', 'bitnami_moodle');
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
echo "Database Connection Time: " . (microtime(true) - $start) . " seconds\n";
