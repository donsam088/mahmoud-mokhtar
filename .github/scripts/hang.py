"""Hangs an approved visitor's picture on the wall. Runs only when a maintainer adds the label "approved"."""
import io, json, os, re, urllib.request
from PIL import Image
issue = json.load(open(os.environ['GITHUB_EVENT_PATH'], encoding='utf-8'))['issue']; n = int(issue['number'])
m = re.search(r'https://github\.com/user-attachments/assets/[0-9a-f-]{36}', issue.get('body') or '')
if not m: raise SystemExit('No attached picture in this issue.')
data = urllib.request.urlopen(m[0], timeout=60).read(12_000_001)
if len(data) > 12_000_000: raise SystemExit('Picture is too large.')
Image.MAX_IMAGE_PIXELS = 40_000_000
im = Image.open(io.BytesIO(data)).convert('RGB'); im.thumbnail((900, 900)); im.save(f'wall/{n}.webp', quality=84)
name = re.sub(r'\s+', ' ', re.sub(r'^عمل من الزوار:?', '', issue['title'])).strip()[:60] or 'زائر'
wall = [w for w in json.load(open('wall/wall.json', encoding='utf-8')) if w['file'] != f'{n}.webp'] + [{'file': f'{n}.webp', 'name': name}]
json.dump(wall, open('wall/wall.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
