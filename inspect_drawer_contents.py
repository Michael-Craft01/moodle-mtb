import os
from html.parser import HTMLParser

class DrawerParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_drawer = False
        self.depth = 0
        self.drawer_depth = 0

    def handle_starttag(self, tag, attrs):
        attrs_dict = dict(attrs)
        self.depth += 1
        
        # Check if we enter the block drawer
        if tag == 'div' and attrs_dict.get('id') == 'theme_boost-drawers-blocks':
            self.in_drawer = True
            self.drawer_depth = self.depth
            print(f"Entering drawer: {tag} id={attrs_dict.get('id')} class={attrs_dict.get('class')}")
            return
            
        if self.in_drawer:
            indent = "  " * (self.depth - self.drawer_depth)
            # Print tags inside the drawer
            print(f"{indent}<{tag} class='{attrs_dict.get('class', '')}' id='{attrs_dict.get('id', '')}'>")

    def handle_endtag(self, tag):
        if self.in_drawer and self.depth == self.drawer_depth:
            self.in_drawer = False
            print("Exiting drawer")
        self.depth -= 1

path = 'dashboard.html'
if os.path.exists(path):
    with open(path, 'r', encoding='utf-8', errors='ignore') as f:
        html = f.read()
    
    parser = DrawerParser()
    parser.feed(html)
else:
    print("dashboard.html not found")
