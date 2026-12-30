# Plan du site (sitemap.xml) régénéré à chaque publication : toutes les adresses (Jupiter, Mars, Saturne × 9 langues, plus les racines),
# chacune avec ses versions dans les autres langues, et la date du jour.
import datetime, os
B = 'https://planetary-events.github.io/'
LANGS = [('fr', 'fr'), ('en', 'en'), ('nl', 'nl'), ('de', 'de'), ('es', 'es'), ('it', 'it'), ('pt', 'pt-BR'), ('ja', 'ja'), ('zh', 'zh')]
def url(pl, l=None):
    ps = ([f'planet={"saturn" if pl == "saturne" else pl}'] if pl != 'jupiter' else []) + ([f'lang={l}'] if l else [])
    return B + ('?' + '&amp;'.join(ps) if ps else '')
def build(dest):
    d = datetime.date.today().isoformat(); out = ['<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for pl in ('jupiter', 'mars', 'saturne'):
        alt = [f'    <xhtml:link rel="alternate" hreflang="{h}" href="{url(pl, l)}"/>' for l, h in LANGS] + \
              [f'    <xhtml:link rel="alternate" hreflang="x-default" href="{url(pl)}"/>']
        for loc in [url(pl)] + [url(pl, l) for l, _ in LANGS]:
            out += ['  <url>', f'    <loc>{loc}</loc>', f'    <lastmod>{d}</lastmod>', '    <changefreq>weekly</changefreq>'] + alt + ['  </url>']
    out.append('</urlset>'); open(dest, 'w').write('\n'.join(out) + '\n'); return d
if __name__ == '__main__':
    print('sitemap :', build(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pubsite', 'sitemap.xml')))
