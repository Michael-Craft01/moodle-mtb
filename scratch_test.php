<?php
$lines = file('C:\Users\kudzi\.gemini\antigravity-ide\brain\b5531aba-0a76-44ee-8423-a5e179779ec3\.system_generated\logs\transcript_full.jsonl');
foreach ($lines as $i => $line) {
    if (strpos($line, '"type":"text"') !== false) {
        echo "Found at line " . ($i + 1) . "\n";
        // print snippet of 200 chars
        echo substr($line, strpos($line, '"type":"text"') - 100, 300) . "\n";
    }
}
