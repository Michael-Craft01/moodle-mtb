<?php
$start = microtime(true);
$html = @file_get_contents('http://localhost:8080/login/index.php');
if ($html === false) {
    $err = error_get_last();
    echo "Fetch failed: " . $err['message'] . "\n";
} else {
    echo "Fetch Time: " . (microtime(true) - $start) . " seconds\n";
    echo "Length: " . strlen($html) . "\n";
}
