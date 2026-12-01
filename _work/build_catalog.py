import requests, re, html
from pathlib import Path
from bs4 import BeautifulSoup
root=Path.cwd(); out=root/'assets'/'catalog'; out.mkdir(parents=True,exist_ok=True)
s=BeautifulSoup(requests.get('https://superhivemarket.com/creators/mambacg',timeout=30).text,'html.parser')
items=[]
for a in s.select('a[href*="/products/"]'):
    img=a.find('img')
    if not img or 'in Addons' not in a.parent.get_text(' ',strip=True): continue
    href=a['href']; slug=href.rstrip('/').split('/')[-1]
    title=a.parent.get_text(' ',strip=True).split(' $')[0].replace('–','—').replace('�','—')
    src=img['src']; ext=Path(src.split('?')[0]).suffix or '.jpg'; path=out/(slug+ext)
    response=requests.get(src,timeout=30); response.raise_for_status(); path.write_bytes(response.content)
    items.append((title,'https://superhivemarket.com'+href,'assets/catalog/'+path.name))
card='\n'.join(f'      <a class="product" href="{html.escape(url,quote=True)}" target="_blank" rel="noopener noreferrer"><img src="{html.escape(image,quote=True)}" alt="{html.escape(title,quote=True)}" loading="lazy"><span class="name">{html.escape(title)}</span><span class="more">View on Superhive <span aria-hidden="true">↗</span></span></a>' for title,url,image in items)
page=f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Mamba CG Blender add-ons catalog with product images and direct Superhive links.">
  <title>Mamba CG — Blender Add-ons</title>
  <style>
    :root {{ color-scheme: light; font-family: Arial, Helvetica, sans-serif; color: #242424; }}
    * {{ box-sizing: border-box; }}
    html, body {{ margin: 0; background: transparent; }}
    body {{ padding: clamp(20px, 4vw, 56px); }}
    main {{ max-width: 1200px; margin: 0 auto; }}
    header {{ display: flex; align-items: baseline; justify-content: space-between; gap: 20px; margin-bottom: 32px; }}
    h1 {{ font-size: clamp(28px, 4vw, 44px); font-weight: 700; letter-spacing: -.04em; margin: 0; }}
    header a {{ color: inherit; text-underline-offset: 3px; white-space: nowrap; }}
    .grid {{ display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px 20px; }}
    .product {{ display: block; min-width: 0; color: inherit; text-decoration: none; }}
    .product img {{ display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; background: #e8e8e8; }}
    .name {{ display: block; font-size: 18px; font-weight: 700; line-height: 1.3; margin-top: 12px; }}
    .more {{ display: inline-block; font-size: 13px; margin-top: 7px; text-decoration: underline; text-underline-offset: 3px; }}
    .product:hover .more, .product:focus-visible .more {{ text-decoration-thickness: 2px; }}
    .product:focus-visible {{ outline: 2px solid currentColor; outline-offset: 5px; }}
    @media (max-width: 760px) {{ .grid {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }} }}
    @media (max-width: 520px) {{ header {{ display: block; }} header a {{ display: inline-block; margin-top: 12px; }} .grid {{ grid-template-columns: 1fr; }} }}
  </style>
</head>
<body>
  <main>
    <header><h1>Mamba CG Add-ons</h1><a href="https://superhivemarket.com/creators/mambacg" target="_blank" rel="noopener noreferrer">Superhive profile ↗</a></header>
    <div class="grid" aria-label="Blender add-ons">
{card}
    </div>
  </main>
</body>
</html>
'''
(root/'catalog.html').write_text(page,encoding='utf-8')
print(f'Created catalog.html with {len(items)} add-ons; images: {len(list(out.iterdir()))}')
