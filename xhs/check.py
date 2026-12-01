"""
Smoke test of xhs/dist in Chromium and WebKit under the container's CSP, with a
mocked window.xhs: generate, reroll, save to album, permission failure, share,
and the no-conic-gradient fallback. Saved posters go to xhs/dist-check/.
Run after `bun run build:xhs`:
  uv run --with playwright --with pillow playwright install chromium-headless-shell webkit
  uv run --with playwright --with pillow xhs/check.py
"""
import base64
import io
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import expect, sync_playwright
import re

root = Path(__file__).parent

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Content-Security-Policy',
                         "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
                         "img-src 'self' data: blob:; font-src 'self'; frame-src 'none'; "
                         "worker-src 'none'; connect-src 'none'; form-action 'none';")
        super().end_headers()

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=root / 'dist'))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:' + str(server.server_port)

(root / 'dist-check').mkdir(exist_ok=True)
with sync_playwright() as p:
    for name in ['chromium', 'webkit']:
        browser = getattr(p, name).launch()
        page = browser.new_page(viewport={'width': 390, 'height': 760}, is_mobile=True, has_touch=True)
        errors = []
        requests = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
        page.on('request', lambda request: requests.append(request.url))
        page.add_init_script("""
          window.captures = [];
          window.xhs = {
            launchOptions: { miniToolEnv: { buildVersion: 9533004 } },
            miniTool: {
              saveImageToPhotosAlbum({filePath}) {
                window.savedFilePath = filePath;
                if (window.denyPhoto) return Promise.reject({errCode: 1002});
                if (filePath.startsWith('data:')) window.captures.push(filePath);
                return Promise.resolve({});
              },
              writeTempFile({data}) {
                window.captures.push(data);
                return Promise.resolve({filePath: 'mock-local-file-path'});
              },
              share(options) { window.shared = options; return Promise.resolve({}); }
            }
          };
        """)
        page.goto(url, wait_until='load')
        page.locator('#poster .stage .chunk').first.wait_for()
        expect(page.locator('#source-credit')).to_contain_text('dragon-fish/beautiful-wordart')
        assert page.locator('#source-credit a').count() == 0
        page.locator('#text').fill('你好 世界 真的 好丑')
        page.get_by_role('button', name='生成').click()
        assert page.locator('#poster .stage').text_content() == '你好世界真的好丑'
        assert page.url.rstrip('/') == url
        page.evaluate('document.fonts.ready')
        families = page.evaluate("Array.from(document.fonts).filter(face => face.status === 'loaded').map(face => face.family)")
        assert len(families) == 4, families
        assert len(set(page.locator('#poster .stage .chunk').evaluate_all('(chunks) => chunks.map(chunk => chunk.style.fontFamily)'))) >= 2
        print(name, 'loaded offline faces:', ', '.join(families))
        page.get_by_role('button', name='分享工具').click()
        assert page.evaluate('window.shared.type') == 'card'
        for i in range(3):
            ref = Image.open(io.BytesIO(page.locator('#poster > .wordart').screenshot())).convert('RGB')
            page.get_by_role('button', name='保存相册').click()
            expect(page.locator('#toast')).to_have_text('已保存到相册', timeout=10000)
            png = page.evaluate('window.captures[' + str(i) + ']').split(',', 1)[1]
            image = Image.open(io.BytesIO(base64.b64decode(png)))
            assert image.size in {(1600, 900), (1200, 1200), (1080, 1350)}, image.size
            assert image.getextrema()[-1] == (255,255), image.getextrema()
            assert sum(ImageStat.Stat(image.convert('RGB')).stddev) > 40
            distance = sum(ImageStat.Stat(ImageChops.difference(image.convert('RGB').resize(ref.size, Image.Resampling.LANCZOS), ref)).mean) / 3
            assert distance < 45, f'{name} sample {i}: mean pixel difference {distance:.1f}'
            image.save(root / 'dist-check' / f'{name}-{i}.png')
            print(name, 'sample', i, image.size, 'mean pixel difference', round(distance, 1))
            previous = page.locator('#poster > .wordart').inner_html()
            page.get_by_role('button', name='换一张').click()
            assert page.locator('#poster > .wordart').inner_html() != previous
            assert page.locator('#poster .stage').text_content() == '你好世界真的好丑'
        long_text = '我已经完全学会了设计请问各位有没有想要修改的地方再改最后一版谢谢'
        page.locator('#text').fill(long_text)
        page.get_by_role('button', name='生成').click()
        assert page.locator('#poster .stage').text_content() == long_text
        page.get_by_role('button', name='保存相册').click()
        expect(page.locator('#toast')).to_have_text('已保存到相册', timeout=12000)
        assert len(page.evaluate('window.captures')) == 4
        page.evaluate('window.denyPhoto = true')
        page.get_by_role('button', name='保存相册').click()
        expect(page.locator('#toast')).to_have_text(re.compile('^保存失败'), timeout=10000)
        assert not errors, errors
        assert all(request.startswith(url + '/') for request in requests), requests
        print(name, 'generate, reroll, photo handoff, permission failure, share and CSP passed')
        legacy = browser.new_page(viewport={'width': 320, 'height': 640}, is_mobile=True, has_touch=True)
        legacy.add_init_script('''
            // Exercise the conic-gradient fallback and the unknown-client path.
            const supports = CSS.supports.bind(CSS);
            CSS.supports = (key, value) => supports(key, value) && !String(value).includes('conic-gradient');
        ''')
        legacy.goto(url)
        legacy.locator('#text').fill('<测试> 一二三')
        legacy.locator('#text').press('Enter')
        assert legacy.locator('#poster .stage').text_content() == '<测试>一二三'
        assert legacy.get_by_role('button', name='分享工具').count() == 0
        legacy.get_by_role('button', name='保存相册').click()
        expect(legacy.locator('#toast')).to_have_text('请在支持保存相册的小红书 App 中打开')
        for _ in range(6):
            assert legacy.locator('#poster .layer').evaluate('(element) => getComputedStyle(element).backgroundImage') != 'none'
            assert legacy.evaluate('document.documentElement.scrollWidth === 320')
            legacy.get_by_role('button', name='换一张').click()
        print(name, 'normal browser, IME-safe Enter, literal input, and background fallback passed')
        browser.close()
