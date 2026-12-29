"""Doğrulanmış paket/kurulum bilgilerini ürün sayfalarındaki "Kurulum" tablosuna yazar.
Boş (null) alanlar görünmez kalır. Tekrar çalıştırılabilir. Kullanım: python tools/paket2_uygula.py [public klasörü]"""
import json, re, sys
from html import escape
from pathlib import Path
here = Path(__file__).resolve().parent
root = Path(sys.argv[1]) if len(sys.argv) > 1 else here.parent / 'public'
data = json.loads((here / 'paket2_bilgiler.json').read_text(encoding='utf-8'))
ortak = data['tum_modeller']
for slug, alanlar in data.items():
    if slug.startswith('_') or slug == 'tum_modeller':
        continue
    f = root / 'modeller' / slug / 'index.html'
    h = f.read_bytes().decode('utf-8')
    m = re.search(r'(<table aria-label="Paket ve kurulum bilgileri" class="st">)(.*?)(\s*</table>)', h, re.S)
    if not m:
        sys.exit(f'{slug}: kurulum tablosu bulunamadı, hiçbir şey yazılmadı')
    govde = m.group(2)
    for ad, deger in {**alanlar, **ortak}.items():
        satir = re.compile(r'\r?\n<tr[^>]*><th scope="row">' + re.escape(ad) + r'</th><td>.*?</td></tr>', re.S)
        if not deger:
            yeni = f'\n<tr class="pending-only"><th scope="row">{ad}</th><td></td></tr>' if satir.search(govde) else ''
        elif ad == 'Kurulum videosu':
            if not str(deger).startswith('https://'):
                sys.exit(f'{slug}: video adresi https:// ile başlamalı')
            yeni = f'\n<tr><th scope="row">{ad}</th><td><a href="{escape(deger)}" rel="noopener noreferrer" target="_blank">Videoyu izleyin</a></td></tr>'
        else:
            yeni = f'\n<tr><th scope="row">{ad}</th><td>{escape(str(deger))}</td></tr>'
        govde = satir.sub(lambda _: yeni, govde, count=1) if satir.search(govde) else govde + yeni
    yeni_h = h[:m.start(2)] + govde + h[m.end(2):]
    if yeni_h != h:
        f.write_bytes(yeni_h.encode('utf-8'))
        print(slug, 'güncellendi')
print('tamam')
