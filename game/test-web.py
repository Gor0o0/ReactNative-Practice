import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH', '/tmp/chromium'), args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page = browser.new_page(viewport={"width":390,"height":844}, device_scale_factor=1, has_touch=True, is_mobile=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('http://127.0.0.1:8191', wait_until='networkidle')
    page.get_by_test_id('start').wait_for()
    page.screenshot(path='screenshots/01-start.png')
    page.get_by_test_id('start').tap()
    page.locator('[data-testid^="animal-"]').first.wait_for()
    target=page.locator('[data-testid^="animal-"]:not([data-testid="animal-panda"])')
    target.first.wait_for(timeout=10000)
    target.first.tap()
    target.first.wait_for(timeout=10000)
    page.screenshot(path='screenshots/02-play.png')
    assert '1/4' not in page.locator('body').inner_text(), 'tap unexpectedly registered a miss'
    box = page.get_by_test_id('board').bounding_box()
    for _ in range(4):
        page.touchscreen.tap(box['x'] + 4, box['y'] + 4)
    page.get_by_text('Игра окончена').wait_for()
    assert '4/4' in page.locator('body').inner_text()
    page.screenshot(path='screenshots/03-end.png')
    page.get_by_test_id('start').tap()
    page.get_by_test_id('start').wait_for(state='hidden')
    assert '0/4' in page.locator('body').inner_text()
    page.get_by_test_id('animal-panda').first.wait_for(timeout=12000)
    page.get_by_test_id('animal-panda').first.tap()
    page.get_by_text('Ты коснулся панды!').wait_for()
    print('Browser test passed: start, random animals, caught animal, four misses, restart, panda ends round; page errors:', errors)
    assert not errors
    browser.close()
