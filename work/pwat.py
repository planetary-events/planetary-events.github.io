import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx = await b.new_context(); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/'); await pg.wait_for_timeout(1500)
        print('sw', await pg.evaluate("navigator.serviceWorker.ready.then(r=>!!r.active)"))
        print('manifest', await pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json()).then(j=>j.short_name)"))
        await pg.reload(); await pg.wait_for_timeout(1000)
        await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(1500)
        print('offline title', (await pg.title())[:50], await pg.evaluate("EV.length"))
        print(errs); await b.close()
asyncio.run(main())
