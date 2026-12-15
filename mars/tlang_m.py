import asyncio, re
from playwright.async_api import async_playwright
FR=re.compile(r"\b(zone à aurores|méridien central|côté nuit|défaut|éclairé|nuit du|lever du jour|hauteur de|Campagne|Chargement|Afficher|Niveaux|Conseils|À définir|cette nuit|Phase et face|formation au|date clé|ligne verte|Éphémérides|Quadrature ouest|Opposition de Mars|saison martienne|du soir martien|du matin martien|Plus courte|Dates clés)\b",re.I)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L in ['fr','en','nl','de','es','it','pt','ja','zh']:
      pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet=mars'); await pg.wait_for_timeout(3500)
      await pg.evaluate("openDetail(shown.find(e=>e.f==='CRN')||shown[0])"); await pg.wait_for_timeout(800)
      txt=await pg.evaluate("document.body.innerText")
      hits=sorted(set(m.group(0) for m in FR.finditer(txt))) if L!='fr' else []
      # contexte des occurrences
      ctx=[txt[max(0,m.start()-40):m.end()+40].replace('\n',' | ') for m in FR.finditer(txt)][:6] if L!='fr' else []
      print(L,'erreurs',errs[:3],'FR restants',hits); [print('   ',c) for c in ctx]
      if L in ('en','ja'): await pg.screenshot(path=f'ml_{L}.png',full_page=True)
      await pg.close()
    await b.close()
asyncio.run(main())
