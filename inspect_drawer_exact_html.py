import os

path = 'dashboard.html'
if os.path.exists(path):
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        html = f.read()

    # Find the index of the drawer div
    idx = html.find('id="theme_boost-drawers-blocks"')
    if idx != -1:
        # Find the start of that tag (<div ...)
        start = html.rfind('<div', 0, idx)
        
        # Let's count matching divs to extract the whole block
        depth = 0
        end = start
        while end < len(html):
            if html[end:end+4] == '<div' or html[end:end+4] == '<nav' or html[end:end+8] == '<section':
                depth += 1
            elif html[end:end+6] == '</div' or html[end:end+6] == '</nav' or html[end:end+10] == '</section':
                depth -= 1
                if depth == 0:
                    end += 6  # include the closing tag
                    break
            end += 1
            
        segment = html[start:end]
        with open('drawer_segment.html', 'w', encoding='utf-8') as sf:
            sf.write(segment)
        print("Successfully wrote drawer_segment.html")
    else:
        print("Drawer ID not found in HTML")
else:
    print("dashboard.html not found")
