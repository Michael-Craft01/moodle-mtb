<?php
$ini_path = '/opt/bitnami/php/etc/php.ini';
if (!file_exists($ini_path)) {
    die("php.ini not found at $ini_path\n");
}

$content = file_get_contents($ini_path);

// Define replacements
$replacements = [
    '/opcache\.enable\s*=\s*\d+/' => 'opcache.enable = 1',
    '/opcache\.enable_cli\s*=\s*\d+/' => 'opcache.enable_cli = 1',
    '/opcache\.memory_consumption\s*=\s*\d+/' => 'opcache.memory_consumption = 512',
    '/opcache\.interned_strings_buffer\s*=\s*\d+/' => 'opcache.interned_strings_buffer = 32',
    '/opcache\.max_accelerated_files\s*=\s*\d+/' => 'opcache.max_accelerated_files = 60000',
    '/opcache\.revalidate_freq\s*=\s*\d+/' => 'opcache.revalidate_freq = 0',
    '/;opcache\.validate_timestamps\s*=\s*\d+/' => 'opcache.validate_timestamps = 1',
];

foreach ($replacements as $pattern => $replacement) {
    $content = preg_replace($pattern, $replacement, $content);
}

// Make sure validate_timestamps is uncommented and set if not matched
if (strpos($content, 'opcache.validate_timestamps = 1') === false) {
    $content = str_replace('[opcache]', "[opcache]\nopcache.validate_timestamps = 1", $content);
}

if (file_put_contents($ini_path, $content) === false) {
    die("Failed to write updated php.ini\n");
}

echo "Successfully updated php.ini with optimized Moodle OPcache settings!\n";
