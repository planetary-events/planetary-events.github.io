import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/pubsite/index.html?planet=jupiter&lang=fr&t=2026-12-20T22:00Z'); await pg.wait_for_timeout(3000)
    s=lambda P: pg.evaluate(f"[location.search, document.getElementById('{P}H').textContent]")
    print('1 J lien',await s('jn'))
    await pg.evaluate("document.getElementById('jnNow').click()"); await pg.wait_for_timeout(300); print('2 J ↺',await s('jn'))
    await pg.click('#pM'); await pg.wait_for_timeout(3500); print('3 → Mars',await s('mn'))
    await pg.evaluate("document.getElementById('mnNext').click(); document.getElementById('mnNext').click()"); await pg.wait_for_timeout(300); print('4 M +2',await s('mn'))
    await pg.click('#pJ'); await pg.wait_for_timeout(3500); print('5 → Jupiter',await s('jn'))
    await pg.click('#pM'); await pg.wait_for_timeout(3500); print('6 → Mars',await s('mn'))
    await b.close()
asyncio.run(main())
