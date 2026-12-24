"""Check object selection, coverage, source evidence, links and export in the published layout."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import csv, threading
from playwright.sync_api import sync_playwright

def exercise(page):
    page.locator('#summary h2').wait_for()
    assert '23.3%' in page.inner_text('#summary')
    page.locator('[data-s="7"]').click()
    assert '661' in page.inner_text('#summary')
    assert '30,206' in page.inner_text('#evidence')
    page.locator('#other button').nth(1).click()
    assert 'Footnote 14' in page.inner_text('#summary')
    page.select_option('#place','4')
    assert page.input_value('#year')=='2014'
    assert page.locator('#trend button:disabled').count()==14
    page.select_option('#kind','1')
    page.locator('#rank button').first.focus()
    page.keyboard.press('Enter')
    page.locator('#acts button').nth(1).click()
    page.select_option('#metric',index=1)
    page.locator('#trend button:enabled').first.click()
    assert page.input_value('#act')=='3'
    url=page.url
    page.reload()
    page.locator('#summary h2').wait_for()
    assert page.url==url and page.input_value('#year')=='2012'
    assert page.input_value('#kind')=='1' and 'view=share' in url
    with page.expect_download() as d:
        page.locator('#export').click()
    with d.value.path().open() as f:
        rows=list(csv.DictReader(f))
    assert len(rows)==1530 and rows[0]['Status']=='..' and rows[0]['Fires']==''
    page.select_option('#place','1')
    assert 'British Columbia' in page.inner_text('#coverage')
    page.locator('#all').click()
    assert 'All sources' in page.inner_text('#summary')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='dist'))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch()
            for width in [320,768,1240]:
                page=b.new_page(viewport={'width':width,'height':900})
                errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.goto('http://127.0.0.1:'+str(server.server_port))
                exercise(page)
                assert not errors,errors
                page.close()
            b.close()
    finally:
        server.shutdown()
