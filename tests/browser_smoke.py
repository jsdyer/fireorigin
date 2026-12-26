"""Check object selection, coverage, source evidence, links and export in the published layout."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import csv, os, threading
from playwright.sync_api import sync_playwright

def comparison(page,base):
    page.goto(base)
    page.locator('#pick-flame').wait_for()
    assert page.input_value('#fire-place')=='2'
    assert page.is_hidden('#fire-plot') and not page.is_visible('#fire-check')
    assert page.url==base
    page.press('#pick-stove','Enter')
    assert page.url==base+'#compare=answer&place=2&year=2021&type=2'
    assert '3 reports apart' in page.inner_text('#fire-verdict')
    assert 'You chose cooking equipment' in page.inner_text('#fire-details')
    assert '1,876' in page.inner_text('#fire-context')
    assert '5,686' in page.inner_text('#fire-context')
    assert page.locator('#fire-plot .empty').count()==3
    assert page.locator('#fire-plot i').count()==40
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.click('#fire-zoom')
    assert 'zero' in page.inner_text('#fire-scale')
    assert page.locator('#fire-plot i').count()==2
    page.click('#fire-zoom')
    page.click('#fire-check summary')
    assert '29,441' in page.inner_text('#fire-rows')
    assert 'v113538768' in page.inner_text('#fire-rows')
    page.reload()
    page.locator('#fire-plot').wait_for()
    assert 'You chose' not in page.inner_text('#fire-details')
    page.click('#fire-prev')
    assert page.input_value('#fire-year')=='2019'
    assert page.input_value('#year')=='2019'
    assert page.is_hidden('#fire-plot')
    page.click('#pick-stove')
    assert '115 reports apart' in page.inner_text('#fire-verdict')
    assert page.is_hidden('#fire-zoom')
    page.click('#pick-stove')
    assert '1,080' in page.inner_text('#summary')
    assert page.url.endswith('#place=2&year=2019&type=2&source=2&act=1')
    page.select_option('#place','4')
    page.click('#fire-launch')
    assert page.input_value('#fire-year')=='2014'
    assert page.locator('#fire-year option').count()==3
    page.click('#fire-more')
    assert page.input_value('#fire-place')!='4'
    assert page.input_value('#fire-year')=='2014'
    page.goto(base+'#compare=answer&place=4&year=2021&type=2')
    page.locator('#fire-issue').wait_for()
    assert page.is_hidden('#fire-plot')
    page.goto(base+'#compare=play&place=7&year=2021&type=2')
    page.locator('#fire-issue').wait_for(state='hidden')
    page.click('#pick-even')
    assert 'An exact tie' in page.inner_text('#fire-verdict')
    page.click('#fire-open')
    assert 'All sources' in page.inner_text('#summary')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(base+'#place=6&year=2021&type=2&source=2&act=1')
    page.locator('#duet').wait_for(state='hidden')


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
            b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
            for width in [320,768,1240]:
                page=b.new_page(viewport={'width':width,'height':900})
                errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                comparison(page,'http://127.0.0.1:'+str(server.server_port)+'/')
                exercise(page)
                assert not errors,errors
                page.close()
            b.close()
    finally:
        server.shutdown()
