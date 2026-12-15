import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    for v in ['OLY','CRU','CRN','KEY']: await pg.click(f'#fType .chip[data-v={v}]'); await pg.wait_for_timeout(200)
    print(await pg.evaluate("[[...F.types].join(','), shown.length]"))
    el=await pg.query_selector('#chart'); await el.screenshot(path='m30a.png')
    # clic sur une ligne SYR de la liste
    print(await pg.evaluate("document.querySelectorAll('#tbl tbody tr').length"))
    await pg.click('#tbl tbody tr'); await pg.wait_for_timeout(800)
    print('detail ouvert', await pg.evaluate("document.getElementById('detail').style.display"))
    await pg.evaluate("closeDetail()"); await pg.wait_for_timeout(300)
    await el.screenshot(path='m30b.png')
    print(errs)
    await b.close()
asyncio.run(main())
