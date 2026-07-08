from html.parser import HTMLParser

class MyHTMLParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.found_path = None

    def handle_starttag(self, tag, attrs):
        attrs_dict = dict(attrs)
        tag_desc = tag
        if 'id' in attrs_dict:
            tag_desc += '#' + attrs_dict['id']
        if 'class' in attrs_dict:
            tag_desc += '.' + '.'.join(attrs_dict['class'].split())
        self.stack.append(tag_desc)
        
        if attrs_dict.get('id') == 'instance-6-header':
            self.found_path = list(self.stack)

    def handle_endtag(self, tag):
        if self.stack:
            self.stack.pop()

parser = MyHTMLParser()
content = open('dashboard.html', 'r', encoding='utf-8', errors='ignore').read()
parser.feed(content)
if parser.found_path:
    print(" -> ".join(parser.found_path))
else:
    print("Element not found")
