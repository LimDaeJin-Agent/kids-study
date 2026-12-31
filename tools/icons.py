# 안드로이드 아이콘 그림으로 웹용 PNG를 만든다: python tools/icons.py
import re, os, fitz
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
os.makedirs(os.path.join(R, 'tools', 'icons'), exist_ok=True)
for g in ('g1', 'g3'):
    res = os.path.join(R, 'android/app/src', g, 'res')
    x = open(os.path.join(res, 'drawable/icon.xml'), encoding='utf-8').read()
    bg = re.search(r'icon_bg">(#\w+)<', open(os.path.join(res, 'values/strings.xml'), encoding='utf-8').read()).group(1)
    ps = ''
    for p in re.findall(r'<path (.*?)/>', x):
        a = dict(re.findall(r'android:(\w+)="([^"]*)"', p))
        ps += f'<path d="{a["pathData"]}" fill="{a.get("fillColor", "none")}" stroke="{a.get("strokeColor", "none")}" stroke-width="{a.get("strokeWidth", 0)}" stroke-linecap="{a.get("strokeLineCap", "butt")}" stroke-linejoin="{a.get("strokeLineJoin", "miter")}"/>'
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="108" height="108" viewBox="12 12 84 84"><rect width="108" height="108" fill="{bg}"/>{ps}</svg>'
    d = fitz.open(stream=svg.encode(), filetype='svg')
    for s in (180, 192, 512):
        d[0].get_pixmap(matrix=fitz.Matrix(s / d[0].rect.width, s / d[0].rect.height)).save(os.path.join(R, 'tools/icons', f'{g}-{s}.png'))
