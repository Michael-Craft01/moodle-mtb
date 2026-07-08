import os
import re

path = 'dashboard_main.html'
if os.path.exists(path):
    try:
        with open(path, 'r', encoding='utf-16') as f:
            html = f.read()
    except Exception:
        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
            html = f.read()

    # Let's find sections or divs representing blocks
    # e.g., <section class="card block block_timeline ..."> or similar
    blocks = re.findall(r'<section[^>]*class="[^"]*block[^"]*"[^>]*>', html)
    print(f"Found {len(blocks)} blocks:")
    for b in blocks:
        print(b)
        
    # Let's check if there is an outer div that holds the main content regions
    regions = re.findall(r'<div[^>]*data-region="[^"]*"[^>]*>', html)
    print("\nData regions:")
    for r in regions:
        print(r)
else:
    print("File not found")
