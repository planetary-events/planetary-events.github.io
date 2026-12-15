import asyncio, json
from playwright.async_api import async_playwright
store={}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx=await b.new_context(viewport={'width':1300,'height':900})
        posts=[]
        async def api(route):
            r=route.request
            if r.method=='OPTIONS': return await route.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET,POST'})
            if r.url.endswith('/add'):
                d=json.loads(r.post_data); posts.append(d); k=f"{round(d['lat'],1)},{round(d['lon'],1)}"
                s=store.setdefault(k,[round(d['lat'],1),round(d['lon'],1),d['name'],d['cc'],0]); s[4]+=1
                return await route.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},body='{"ok":true}',content_type='application/json')
            sites=list(store.values())+[[35.7,139.7,'Tokyo','JP',3],[48.9,2.4,'Paris','FR',5]]
            return await route.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},body=json.dumps({'sites':sites,'total':sum(s[4] for s in sites)}),content_type='application/json')
        await ctx.route('https://obs.test/**',api)
        await ctx.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',lambda r: r.fulfill(path='/home/claude/lf/package/dist/leaflet.js',content_type='application/javascript'))
        await ctx.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',lambda r: r.fulfill(path='/home/claude/lf/package/dist/leaflet.css',content_type='text/css'))
        await ctx.route('https://*.basemaps.cartocdn.com/**',lambda r: r.fulfill(status=200,body=b'',content_type='image/png'))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/obs_test.html?lang=fr'); await pg.wait_for_timeout(2500)
        print('posts au chargement (aucun site choisi)', posts)
        await pg.fill('#siteQ','Namur'); await pg.wait_for_timeout(400); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(800)
        print('après Namur', posts)
        await pg.reload(); await pg.wait_for_timeout(2500); print('après rechargement', len(posts))
        await pg.click('#obsShare'); await pg.fill('#siteQ','Arlon'); await pg.wait_for_timeout(400); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(800)
        print('décoché + Arlon', len(posts))
        await pg.click('#obsOpen'); await pg.wait_for_timeout(1500)
        print('compte', await pg.evaluate("document.getElementById('obsCount').textContent"), await pg.evaluate("document.querySelectorAll('.leaflet-interactive').length"))
        await pg.screenshot(path='obs_map.png')
        print(errs); await b.close()
asyncio.run(main())
