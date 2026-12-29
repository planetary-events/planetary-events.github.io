# IndexNow : prévient Bing, Yandex, Naver, Seznam, Yep… des adresses du plan du site. À lancer APRÈS la mise en ligne sur planetary-events.github.io.
import json, os, re, sys, urllib.request, urllib.error
D = os.path.dirname(os.path.abspath(__file__)); K = open(os.path.join(D, 'indexnow_key.txt')).read().strip(); H = 'planetary-events.github.io'
urls = [u.replace('&amp;', '&') for u in re.findall(r'<loc>(.*?)</loc>', open(os.path.join(D, 'pubsite', 'sitemap.xml')).read())]
# (la clé doit déjà être en ligne : https://planetary-events.github.io/<clé>.txt ; le site n'est pas joignable depuis l'environnement de publication)
req = urllib.request.Request('https://api.indexnow.org/indexnow', data=json.dumps({'host': H, 'key': K, 'keyLocation': f'https://{H}/{K}.txt', 'urlList': urls}).encode(), headers={'Content-Type': 'application/json; charset=utf-8'})
try: r = urllib.request.urlopen(req, timeout=30); print('IndexNow :', r.status, len(urls), 'adresses')
except urllib.error.HTTPError as e: print('IndexNow : erreur', e.code, e.read()[:200]); sys.exit(1)
