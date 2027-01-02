"""Render the checked-out public product pages; never visit the live site or a workspace."""
import argparse
import base64
import hashlib
import http.server
import json
import mimetypes
import os
from pathlib import Path
import shutil
import socket
import subprocess
import tempfile
import threading
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
PUBLIC = Path(__file__).resolve().parent / 'public'
BASE = os.environ.get('FUNDLIX_VIEWPORT_BASE', '/')
if BASE not in ('/', '/fundlix/'):
    raise ValueError('Only brand root and legacy product mount are supported')
PAGES = [f'{BASE}{lang}{route}' for lang in ('', 'zh-CN/') for route in ('', 'product/', 'suite/', 'try/', 'engineering/', 'developers/', 'developers/agent/', 'developers/data/', 'developers/pass/')]
FIRST_IMPRESSION_PAGES = [f'{BASE}{lang}{route}' for lang in ('', 'zh-CN/') for route in ('', 'data/', 'eval/', 'suite/')]
NPM_GUIDE_PAGES = [f'{BASE}{lang}developers/{pkg}/' for lang in ('', 'zh-CN/') for pkg in ('cli','eval','suite')]
MENU_PAGES = [f'{BASE}{lang}{route}' for lang in ('', 'zh-CN/') for route in ('', 'roadmap/', 'data/', 'engineering/', 'learn/', 'learn/compound-returns/', 'learn/account-returns/', 'learn/cash-calendar/', 'learn/statement-integrity/', 'learn/kelly-growth/', 'learn/retirement-sequence/', 'learn/insurance-policy-records/', 'learn/fund-distributions/', 'learn/financial-data-handoff/', 'learn/currency-returns/', 'learn/retirement-available-principal/', 'learn/insurance-surrender-value/', 'learn/encrypted-backup-recovery/', 'learn/subscription-costs/', 'learn/household-saving-rate/', 'learn/fund-share-class-costs/', 'learn/medical-deductible/')]
KEYS = {'Tab': '\ue004', 'Enter': '\ue007', 'Escape': '\ue00c', 'ArrowRight': '\ue014'}
METRICS = """
const visible = e => e.checkVisibility({checkVisibilityCSS:true}) && e.getClientRects().length;
const width = document.documentElement.clientWidth;
const bounds = e => {const r=e.getBoundingClientRect();return {text:e.textContent.trim().slice(0,70),left:r.left,right:r.right}};
const controls = Array.from(document.querySelectorAll('a.button, button, summary, nav a')).filter(visible).filter(e=>!e.closest('.product-tabs'));
const headings = Array.from(document.querySelectorAll('h1,h2,h3,h4')).filter(visible).map(e=>e.textContent.trim());
const duplicateLinks=[];
for (const group of document.querySelectorAll('nav, .actions')) {
  const seen=new Set();
  for(const a of Array.from(group.querySelectorAll('a[href]')).filter(visible)){
    const key=[a.textContent.trim(),a.href].join(' ');
    if(seen.has(key))duplicateLinks.push(key);seen.add(key);
  }
}
return {width,rootWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
  viewport:innerWidth,controls:controls.length,overflowingControls:controls.map(bounds).filter(v=>v.left < -1 || v.right > width+1),
  adjacentRepeatedHeadings:headings.filter((h,i)=>i&&h===headings[i-1]),
  sameGroupRepeatedLinks:duplicateLinks,h1:document.querySelector('h1')?.textContent.trim()||null,
  loopbackLinks:Array.from(document.links).filter(a=>a.hostname==='localhost'||a.hostname==='127.0.0.1'||a.hostname==='[::1]').filter(a=>a.origin!==location.origin).length,
  offOriginResources:performance.getEntriesByType('resource').map(e=>e.name).filter(s=>new URL(s,location.href).origin!==location.origin)};
"""


FIRST_IMPRESSION_GRID = r"""
const layout=document.querySelector('.tool-links>div'),cards=[...layout.querySelectorAll(':scope>a')];
const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,href:e.getAttribute('href')}};
return {grid:box(layout),cards:cards.map(box),columns:getComputedStyle(layout).gridTemplateColumns.split(/\s+/).length,viewport:document.documentElement.clientWidth};
"""

FIRST_IMPRESSION_CHART = """
const chart=document.querySelector('.chart'),report=chart.closest('.report'),active=chart.querySelector('input:checked');
const plot=chart.querySelector(active.value==='gain'?'.view-0':'.view-1');
const lines=[...plot.querySelectorAll('polyline')];
return {metric:active.value,visible:getComputedStyle(plot).display!=='none',
 reportAnimation:getComputedStyle(report).animationName,reportOpacity:getComputedStyle(report).opacity,
 lines:lines.map(e=>({animation:getComputedStyle(e).animationName,dash:getComputedStyle(e).strokeDasharray,points:e.points.numberOfItems,length:e.getTotalLength()})),
 circles:plot.querySelectorAll('circle').length,focused:active.matches(':focus-visible'),
 outline:getComputedStyle(active.parentElement).outlineStyle};
"""

FIRST_IMPRESSION_RIBBON = """
const hero=document.querySelector('main>.intro'),note=document.querySelector('main>.sections>.product-update');
const r=note.getBoundingClientRect(),hr=hero.getBoundingClientRect(),a=note.querySelector('a'),ar=a.getBoundingClientRect();
const hit=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&(note===e||note.contains(e))};
return {gap:r.top-hr.bottom,client:note.clientWidth,scroll:note.scrollWidth,
 height:r.height,visible:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&r.height>0,
 contentFits:note.scrollHeight<=note.clientHeight+1,edgeHits:hit(r.left+8,r.top+8)&&hit(r.right-8,r.bottom-8),
 linkFits:ar.left>=r.left&&ar.right<=r.right&&ar.top>=r.top&&ar.bottom<=r.bottom,
 version:note.querySelector('.version-note')?.textContent.trim(),href:a.getAttribute('href')};
"""


DEVELOPER_TABS_METRICS = """
const nav=document.querySelector('.product-tabs');
const r=nav.getBoundingClientRect();
const targets=[...nav.querySelectorAll('a')].map(e=>e.getBoundingClientRect());
return {count:targets.length,
  fit:r.left>=-1&&r.right<=innerWidth+1,
  bodyFit:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,
  active:nav.querySelectorAll('[aria-current="page"]').length,
  allTargetsVisible:targets.every(t=>t.left>=r.left-1&&t.right<=r.right+1&&t.top>=r.top-1&&t.bottom<=r.bottom+1),
  usableTargets:targets.every(t=>t.width>=44&&t.height>=44),
  navScrollWidth:nav.scrollWidth,navClientWidth:nav.clientWidth};
"""


def developer_tabs_fit(result, expected_active):
    return (result['count'] == 7 and result['fit'] and result['bodyFit'] and
            result['active'] == expected_active and result['allTargetsVisible'] and
            result['usableTargets'] and result['navScrollWidth'] <= result['navClientWidth'] + 1)


def json_api(url, method='GET', body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = Request(url, data=data, method=method, headers={'Content-Type': 'application/json'})
    try:
        with urlopen(req, timeout=20) as response:
            return json.load(response)['value']
    except HTTPError as error:
        raise RuntimeError(f'WebDriver {method} {urlsplit(url).path}: {json.loads(error.read()).get('value', {}).get('message', 'unknown WebDriver error').splitlines()[0][:180]}') from error

def public_fixture():
    files = {BASE + p.relative_to(PUBLIC).as_posix(): p for p in PUBLIC.rglob('*') if p.is_file() and (not p.is_symlink())}

    class Handler(http.server.BaseHTTPRequestHandler):

        def log_message(self, *args):
            pass

        def do_GET(self):
            path = urlsplit(self.path).path
            p = files.get(path + 'index.html' if path.endswith('/') else path)
            if p is None:
                self.send_error(404)
                return
            body = p.read_bytes()
            self.send_response(200)
            self.send_header('Content-Type', mimetypes.guess_type(str(p))[0] or 'application/octet-stream')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
    return (http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler), files)

def run(out, scope="all"):
    pages = FIRST_IMPRESSION_PAGES if scope == "first-impression" else NPM_GUIDE_PAGES if scope == "npm-guides" else MENU_PAGES if scope == "menu" else PAGES
    sizes = ((320, 800), (760, 900), (1363, 936)) if scope == "first-impression" else ((320, 800),) if scope == "npm-guides" else ((320, 800), (360, 800), (390, 844), (430, 900), (1280, 800), (1363, 936)) if scope == "menu" else ((360, 800), (390, 844), (1280, 800))
    browser = os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
    driver = os.environ.get('CHROMEDRIVER') or shutil.which('chromedriver')
    if not (browser and driver):
        raise RuntimeError('Both a local Chrome/Chromium and matching ChromeDriver are required; nothing is installed automatically.')
    out.mkdir(parents=True, exist_ok=True)
    origin_server, files = public_fixture()
    threading.Thread(target=origin_server.serve_forever, daemon=True).start()
    origin = f'http://127.0.0.1:{origin_server.server_port}'
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        port = s.getsockname()[1]
    base = f'http://127.0.0.1:{port}'
    receipt = {'code': subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip(), 'scope': 'checked-out static files only; emulated CSS widths in desktop Chrome; not production, physical devices or user adoption', 'selection': scope, 'sources': {key: hashlib.sha256(p.read_bytes()).hexdigest() for key, p in sorted(files.items())}, 'pages': [], 'errors': []}
    session = None
    with tempfile.TemporaryDirectory() as profile, subprocess.Popen([driver, f'--port={port}'], stdout=subprocess.DEVNULL) as proc:
        try:
            for _ in range(100):
                try:
                    if json_api(base + '/status').get('ready'):
                        break
                except (URLError, ConnectionError):
                    pass
                if proc.poll() is not None:
                    raise RuntimeError('ChromeDriver exited before accepting a session')
                time.sleep(0.1)
            caps = {'browserName': 'chrome', 'goog:chromeOptions': {'binary': browser, 'args': ['--headless=new', '--disable-background-networking', '--disable-extensions', '--no-first-run', '--user-data-dir=' + profile, '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']}}
            sess = json_api(base + '/session', 'POST', {'capabilities': {'alwaysMatch': caps}})
            session = base + '/session/' + sess['sessionId']
            receipt['browser'] = sess['capabilities']['browserVersion']
            receipt['driver'] = sess['capabilities'].get('chrome', {}).get('chromedriverVersion', 'unknown').split(' ')[0]

            def post(path, data):
                return json_api(session + path, 'POST', data)

            def js(code, *args):
                return post('/execute/sync', {'script': code, 'args': list(args)})

            def cdp(cmd, params):
                return post('/goog/cdp/execute', {'cmd': cmd, 'params': params})

            def key(k):
                return post('/actions', {'actions': [{'type': 'key', 'id': 'reader', 'actions': [{'type': 'keyDown', 'value': KEYS[k]}, {'type': 'keyUp', 'value': KEYS[k]}]}]})

            def tab_to(selector):
                for i in range(160):
                    if js('return document.activeElement.matches(arguments[0])', selector):
                        return i
                    key('Tab')
                raise RuntimeError(f'unreachable by Tab: {selector}')
            cdp('DOM.enable', {})
            cdp('CSS.enable', {})
            cdp('Network.enable', {})
            cdp('Network.setBlockedURLs', {'urls': ['*://localhost:19876/*', '*://127.0.0.1:19876/*', 'https://*']})
            for width, height in sizes:
                cdp('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': False})
                for path in pages:
                    row = {'path': path, 'requestedWidth': width, 'requestedHeight': height}
                    receipt['pages'].append(row)
                    try:
                        post('/url', {'url': origin + path})
                        row.update(js(METRICS))
                        if '/zh-CN/' in path:
                            # Fontconfig coverage alone does not prove this browser painted Chinese.
                            # Compare actual glyph pixels in the heading's computed font. A missing
                            # fallback paints the same tofu rectangle for each unrelated character.
                            glyph = js("""
const c=document.createElement('canvas'); c.width=96; c.height=96;
const ctx=c.getContext('2d',{willReadFrequently:true});
ctx.font='48px '+getComputedStyle(document.querySelector('h1')).fontFamily;
const samples=Array.from('基金涨跌');
const masks=samples.map(ch=>{ctx.clearRect(0,0,96,96);ctx.fillText(ch,6,68);
return Array.from(ctx.getImageData(0,0,96,96).data).filter((_,i)=>i%4===3).join(',');});
return {sample:samples.join(''),distinctMasks:new Set(masks).size,
nonblank:masks.every(mask=>/[1-9]/.test(mask))};
""")
                            root = cdp('DOM.getDocument', {'depth': 0})['root']['nodeId']
                            h1 = cdp('DOM.querySelector', {'nodeId': root, 'selector': 'h1'})['nodeId']
                            faces = cdp('CSS.getPlatformFontsForNode', {'nodeId': h1})['fonts']
                            glyph['paintedHeadingFonts'] = [f['familyName'] for f in faces if f['glyphCount'] > 0]
                            row['cjkGlyphProbe'] = glyph
                            if not glyph['paintedHeadingFonts'] or not glyph['nonblank'] or glyph['distinctMasks'] != 4:
                                raise ValueError('Chinese glyphs did not render distinctly; screenshot is not visual proof')
                        file = f"{path.strip('/').replace('/', '-')}-{width}.png"
                        png = base64.b64decode(json_api(session + '/screenshot'))
                        (out / file).write_bytes(png)
                        row['screenshot'] = file
                        row['imageSize'] = [int.from_bytes(png[16:20], 'big'), int.from_bytes(png[20:24], 'big')]
                        if row['imageSize'] != [width, height] or row['viewport'] != width:
                            raise ValueError('requested CSS viewport not rendered')
                        if not row['h1'] or row['rootWidth'] > row['width'] + 1 or row['bodyWidth'] > row['width'] + 1 or row['overflowingControls'] or row['loopbackLinks'] or row['offOriginResources']:
                            raise ValueError('layout/link/resource check failed; see metrics')

                        if scope == 'first-impression':
                            if path in (BASE, BASE+'zh-CN/'):
                                chart = js(FIRST_IMPRESSION_CHART)
                                def complete_plot(result):
                                    return (result['visible'] and result['reportAnimation']=='none' and float(result['reportOpacity'])==1 and
                                            len(result['lines'])==2 and result['circles']==8 and
                                            all(l['animation']=='none' and l['dash']=='none' and l['points']==4 and l['length']>0 for l in result['lines']))
                                if chart['metric']!='gain' or not complete_plot(chart):
                                    raise ValueError('initial Return chart is incomplete or has delayed reveal')
                                row['chartDefault'] = chart
                                row['chartTabs'] = tab_to('.chart input[value=gain]')
                                focused = js(FIRST_IMPRESSION_CHART)
                                if not focused['focused'] or focused['outline']=='none':
                                    raise ValueError('chart radio must have visibly focused keyboard state')
                                key('ArrowRight')
                                alternate=js(FIRST_IMPRESSION_CHART)
                                if alternate['metric']!='drawdown' or not complete_plot(alternate):
                                    raise ValueError('keyboard Drawdown chart did not display full data')
                                row['chartKeyboard'] = alternate
                                cdp('Emulation.setEmulatedMedia', {'features':[{'name':'prefers-reduced-motion','value':'reduce'}]})
                                try:
                                    post('/url', {'url':origin+path})
                                    reduced=js(FIRST_IMPRESSION_CHART)
                                    if reduced['metric']!='gain' or not complete_plot(reduced):
                                        raise ValueError('reduced-motion chart is not complete')
                                    row['chartReducedMotion']=reduced
                                finally:
                                    cdp('Emulation.setEmulatedMedia', {'features':[]})
                                js("document.querySelector('.report').scrollIntoView({block:'center',behavior:'instant'})")
                                (out/f'{file[:-4]}-chart.png').write_bytes(base64.b64decode(json_api(session+'/screenshot')))
                                js("document.querySelector('.tool-links').scrollIntoView({block:'start',behavior:'instant'})")
                                grid=js(FIRST_IMPRESSION_GRID)
                                cards=grid['cards']
                                expected=1 if width<=560 else 2 if width<840 else 3
                                if grid['columns']!=expected or len(cards)!=9 or len(set(c['href'] for c in cards))!=9 or any(c['left']<0 or c['right']>grid['viewport']+1 for c in cards):
                                    raise ValueError('nine distinct calculator cards do not fit the expected responsive grid')
                                tops=[]
                                for card in cards:
                                    if not tops or abs(card['top']-tops[-1][0])>1:
                                        tops.append([card['top'],0])
                                    tops[-1][1]+=1
                                expected_rows=[1]*9 if expected==1 else [2,2,2,2,1] if expected==2 else [3,3,3]
                                if [count for _,count in tops]!=expected_rows or (expected==2 and abs(cards[-1]['width']-grid['grid']['width'])>1):
                                    raise ValueError('last calculator card leaves an unintended column gap')
                                row['calculatorGrid']=grid
                                (out/f'{file[:-4]}-calculators.png').write_bytes(base64.b64decode(json_api(session+'/screenshot')))
                            else:
                                js("document.querySelector('.product-update').scrollIntoView({block:'center',behavior:'instant'})")
                                ribbon=js(FIRST_IMPRESSION_RIBBON)
                                if ribbon['gap']<8 or ribbon['scroll']>ribbon['client']+1 or not all(ribbon[k] for k in ('visible','contentFits','edgeHits','linkFits','version','href')):
                                    raise ValueError('product version or source note meets the hero, overflows or is obscured')
                                row['ribbon']=ribbon
                                (out/f'{file[:-4]}-version.png').write_bytes(base64.b64decode(json_api(session+'/screenshot')))
                            row['status']='pass'
                            continue
                        if scope == 'npm-guides':
                            # Only six localized 320px package-guide pages; never install or execute npm examples.
                            npm = js("""
const code=document.getElementById('first-run-command'),button=document.querySelector('[data-copy-first-run]');
const r=e=>{const x=e.getBoundingClientRect();return {left:x.left,right:x.right,height:x.height,width:x.width};};
const blocks=[...document.querySelectorAll('#content pre')].map(e=>({ ...r(e),scroll:e.scrollWidth,client:e.clientWidth,overflow:getComputedStyle(e).overflowX,selectable:[e,e.querySelector('code')].filter(Boolean).every(n=>getComputedStyle(n).userSelect!=='none') }));
return {command:code?.textContent.trim()||'',copyHook:button?.dataset.copied||'',fallbackHook:button?.dataset.manual||'',blocks};
""")
                            row['npmGuide'] = npm
                            pkg = path.split('/')[-2]
                            if not npm['command'] or not npm['copyHook'] or not npm['fallbackHook'] or not npm['blocks'] or any(
                                b['left'] < -1 or b['right'] > row['width']+1 or not b['selectable'] or
                                (b['scroll']>b['client']+1 and b['overflow'] not in ('auto','scroll')) for b in npm['blocks']):
                                raise ValueError('first-run command, copy control or selectable command block missing or overflowing')
                            tabs = js(DEVELOPER_TABS_METRICS)
                            if not developer_tabs_fit(tabs,1):
                                raise ValueError('seven developer tabs do not fit or the current guide is not active')
                            row['developerTabs'] = tabs
                            expected_prefix = {'cli':'@fundlix/cli@', 'eval':'@fundlix/eval@', 'suite':'@fundlix/suite@'}[pkg]
                            if expected_prefix not in npm['command']:
                                raise ValueError('example missing its exact package selector')
                            if pkg == 'suite':
                                # Separate cards and separate commands, not a bundled install or init.
                                separation = js(r"""
const first=document.getElementById('first-run-command'), section=first.closest('section');
const initializers=[...section.querySelectorAll('.doc-card pre code')].filter(c=>/(?:^|\s)init(?:\s|$)/m.test(c.textContent));
return {demoOnly:/\s+demo\s*$/.test(first.textContent)&&!first.textContent.includes(' init'), distinct:initializers.length>0&&initializers.every(c=>c.closest('.doc-card')!==first.closest('.doc-card')), initHelp:initializers.some(c=>c.textContent.includes('init --help')), init:initializers.some(c=>/(?:^|\n)[^\n]*\sinit\s*(?:\n|$)/m.test(c.textContent))};
""")
                                if not all(separation.values()):
                                    raise ValueError('Suite demo and optional project initialization are not separate')
                                npm['suiteSeparation'] = separation
                            def focus_main(selector):
                                count = tab_to(selector)
                                target = js("""
const e=document.activeElement,r=e.getBoundingClientRect(),style=getComputedStyle(e);
return {focused:e.matches(arguments[0]),focusVisible:e.matches(':focus-visible'),outline:style.outlineStyle!=='none'&&parseFloat(style.outlineWidth)>0,
visible:e.checkVisibility({checkVisibilityCSS:true})&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1&&r.width>0&&r.height>0,
width:r.width,height:r.height};
""",selector)
                                if not all(target[k] for k in ('focused','focusVisible','outline','visible')):
                                    raise ValueError('main operation not visibly keyboard focused: '+selector)
                                return {'tabs':count,**target}
                            npm['copyFocus'] = focus_main('[data-copy-first-run]')
                            # Local in-page test double, not system clipboard permissions or a real copy of user data.
                            js("""
window.__npmGuideCopy={payload:null,fail:false};
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{if(window.__npmGuideCopy.fail)throw new Error('synthetic clipboard denial');window.__npmGuideCopy.payload=text;}}});
""")
                            key('Enter')
                            copied = js("""
const c=document.getElementById('first-run-command'),status=document.getElementById('first-run-copy-status');
return {same:window.__npmGuideCopy.payload===c.textContent,status:status.textContent,live:status.getAttribute('role')};
""")
                            if not copied['same'] or copied['status'] != npm['copyHook'] or copied['live']!='status':
                                raise ValueError('keyboard copy did not deliver exact command to the synthetic clipboard or announce success')
                            js("window.__npmGuideCopy.fail=true")
                            key('Enter')
                            fallback = js("""
const c=document.getElementById('first-run-command'),s=window.getSelection();
return {exact:s.toString()===c.textContent,status:document.getElementById('first-run-copy-status').textContent};
""")
                            if not fallback['exact'] or fallback['status'] != npm['fallbackHook']:
                                raise ValueError('clipboard-denial fallback did not select the exact manual-copy text')
                            npm['clipboardTestDouble'] = copied
                            npm['manualSelectionFallback'] = fallback
                            if pkg == 'eval':
                                # Both localized guides intentionally lead to the one existing Chinese offline workbench.
                                post('/url', {'url': origin + path})
                                npm['workbenchFocus'] = focus_main('#developer-eval-start a[href$="eval/workbench/"]')
                                key('Enter')
                                workbench = js("""
const pack=document.getElementById('pack'),freeze=document.getElementById('freeze');
return {path:location.pathname,title:!!document.getElementById('prepare-title'),packOptions:pack?.options.length||0,freeze:!!freeze&&!freeze.disabled,bodyFits:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1};
""")
                                if workbench['path'] != BASE+'eval/workbench/' or not workbench['title'] or not workbench['packOptions'] or not workbench['freeze'] or not workbench['bodyFits']:
                                    raise ValueError('Eval offline workbench did not land with a ready, fitting public prepare screen')
                                npm['workbench'] = workbench
                            row['status'] = 'pass'
                            continue
                        if scope == 'menu' and path.endswith('/engineering/'):
                            result=js("""const width=document.documentElement.clientWidth;
const visible=e=>e.checkVisibility({checkVisibilityCSS:true})&&e.getClientRects().length;
const links=[...document.querySelectorAll('.header-tools a,.surface-links a,.eng-actions a,.eng-product-links a')].filter(visible).map(e=>{const r=e.getBoundingClientRect();return {label:e.innerText,x:r.left,right:r.right,h:r.height};});
return {hero:!!document.querySelector('.eng-hero'),children:document.querySelectorAll('.eng-chain li').length,products:document.querySelectorAll('.eng-product').length,linksFit:links.every(r=>r.x>=-1&&r.right<=width+1),heroFit:[...document.querySelectorAll('.eng-pitch,.eng-evidence')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=width+1;})};""")
                            if not result['hero'] or result['children']!=4 or result['products']!=4 or not result['linksFit'] or not result['heroFit']:
                                raise ValueError('engineering hero, products or visible navigation do not fit')
                            row['engineering']=result
                            element=post('/element',{'using':'css selector','value':'.eng-secondary'})
                            post('/element/'+element['element-6066-11e4-a52e-4f735466cecf']+'/click',{})
                            expected=BASE+('zh-CN/' if '/zh-CN/' in path else '')+'developers/'
                            if js('return location.pathname')!=expected: raise ValueError('engineering-to-developer CTA failed')
                            row['status']='pass'
                            continue
                        if scope == 'menu':
                            def click(selector):
                                element = post('/element', {'using': 'css selector', 'value': selector})
                                eid = element['element-6066-11e4-a52e-4f735466cecf']
                                post('/element/' + eid + '/click', {})
                            def measure_menu():
                                return js("""const nav=document.querySelector('#main-nav'),toggle=document.querySelector('.menu-toggle');
const rect=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,right:r.right};};
return {shown:getComputedStyle(nav).display!=='none',toggle:rect(toggle),links:[...nav.querySelectorAll(':scope > a')].map(a=>({...rect(a),label:a.innerText,href:a.getAttribute('href')})),client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth};""")
                            initial=measure_menu()
                            mobile=width<=940
                            if len(initial['links']) != (4 if path.endswith('/data/') else 5) or initial['shown']==mobile:
                                raise ValueError('incorrect initial menu visibility or consumer/technical link count')
                            if mobile:
                                if initial['toggle']['h']<44: raise ValueError('small menu target')
                                click('.menu-toggle')
                                opened=measure_menu()
                                links=opened['links']
                                if not opened['shown'] or any(r['h']<44 or r['x']<0 or r['right']>opened['client']+1 for r in links) or max(r['w'] for r in links)-min(r['w'] for r in links)>1 or abs(links[0]['y']-links[1]['y'])>1 or abs(links[2]['y']-links[3]['y'])>1 or any(links[i]['y'] <= links[i-2]['y'] for i in range(2,len(links))) or opened['scroll']>opened['client']+1:
                                    raise ValueError('expanded menu is not a fitting two-column grid of equal usable targets')
                                menu_file=f'{file[:-4]}-menu.png'
                                (out/menu_file).write_bytes(base64.b64decode(json_api(session+'/screenshot')))
                                row['menuScreenshot']=menu_file
                                click('.menu-toggle')
                                if measure_menu()['shown']: raise ValueError('menu did not close')
                                click('.menu-toggle')
                            else:
                                opened=initial
                                if any(r['right']>opened['client']+1 or r['x']<0 for r in opened['links']) or opened['scroll']>opened['client']+1:
                                    raise ValueError('desktop header overflows')
                            row['menu']=opened
                            expected=BASE+('zh-CN/' if '/zh-CN/' in path else '')
                            if path.endswith('/data/'):
                                click('#main-nav a.button.primary')
                                if js('return location.pathname')!=expected+'developers/data/': raise ValueError('technical docs CTA failed')
                            else:
                                click('#main-nav a[href$="learn/"]')
                                if js('return location.pathname')!=expected+'learn/': raise ValueError('product articles navigation failed')
                                post('/url', {'url':origin+path})
                                if mobile: click('.menu-toggle')
                                click('#main-nav a[href$="engineering/"]')
                                if js('return location.pathname')!=expected+'engineering/': raise ValueError('engineering navigation failed')
                                post('/url', {'url':origin+path})
                                if mobile: click('.menu-toggle')
                                click('#main-nav a.button.primary')
                                if js('return location.pathname+location.hash')!=expected+'try/#household-trial': raise ValueError('trial navigation failed')
                            row['status']='pass'
                            continue
                        if path.endswith('/product/') and row['adjacentRepeatedHeadings']:
                            raise ValueError('adjacent repeated Product headings; see measured text')
                        if path in (BASE, BASE + 'zh-CN/'):
                            row['legacyEngineeringAnchors']=js("return ['suite','devops','eval-details','builder-path'].every(id=>!!document.getElementById(id))")
                            if not row['legacyEngineeringAnchors']:
                                raise ValueError('missing legacy engineering entry anchors')
                            row['tabsToEngineering']=tab_to('#developer-tools a[href$="engineering/"]')
                            key('Enter')
                            expected=BASE+('zh-CN/' if '/zh-CN/' in path else '')+'engineering/'
                            if js('return location.pathname')!=expected:
                                raise ValueError('user-to-technology navigation failed')
                        if path.endswith('/developers/') or '/developers/' in path:
                            result=js(DEVELOPER_TABS_METRICS)
                            expected_active=0 if path.endswith('/developers/') else 1
                            if not developer_tabs_fit(result, expected_active):
                                raise ValueError('not all developer tabs are visible, usable or active on the correct route')
                            row['developerTabs']=result
                            # At narrow widths a larger reader font should wrap the same navigation, not hide options.
                            if width <= 390:
                                try:
                                    js("document.documentElement.style.fontSize='200%'")
                                    zoomed=js(DEVELOPER_TABS_METRICS)
                                    row['developerTabsTextZoom']=zoomed
                                    if not developer_tabs_fit(zoomed, expected_active):
                                        raise ValueError('developer tabs overflow or hide options with enlarged text')
                                finally:
                                    js("document.documentElement.style.removeProperty('font-size')")
                            row['tabsToPass']=tab_to('.product-tabs a[href$="pass/"]' if not path.endswith('/pass/') else '.product-tabs a[aria-current="page"]')
                            visible=js('const x=document.activeElement.getBoundingClientRect();const n=x.width;return n>0&&x.left>=-1&&x.right<=innerWidth+1')
                            if not visible:
                                raise ValueError('keyboard-focused developer tab did not scroll into view')
                            key('Enter')
                            expected=BASE+('zh-CN/' if '/zh-CN/' in path else '')+'developers/pass/'
                            if js('return location.pathname')!=expected:
                                raise ValueError('developer tab keyboard navigation failed')
                            post('/url',{'url':origin+path})
                            row['tabsToLocale']=tab_to('.header-tools .locale-switch')
                            key('Enter')
                            expected=path.replace(BASE+'zh-CN/',BASE,1) if '/zh-CN/' in path else path.replace(BASE,BASE+'zh-CN/',1)
                            if js('return location.pathname')!=expected:
                                raise ValueError('same-product language navigation failed')
                        if path.endswith('/try/'):
                            post('/url', {'url': origin + path + '#household-trial'})
                            if not js("return !document.getElementById('household-controls').hidden"):
                                raise ValueError('the household calculator did not initialize')
                            # Use the public controls: native keyboard Enter and input events.
                            result = js("""
const calc=document.getElementById('household-trial');
const initial=location.href, storage=[localStorage.length,sessionStorage.length];
const count=performance.getEntriesByType('resource').length;
const set=(id,val)=>{const input=document.getElementById('household-'+id);input.value=val;input.dispatchEvent(new Event('input',{bubbles:true}));};
const amounts=()=>['missed','spent','remaining','unfunded'].map(id=>document.getElementById('household-'+id).textContent);
set('savings','2000');set('months','3');set('expense','4000');set('reserve','20000');
const scenario=amounts();set('reserve','');const empty=amounts();
set('reserve','20000');set('months','0');const zero=amounts();set('months','6');const shortage=amounts();
document.getElementById('household-reset').click();const reset=amounts();
document.getElementById('household-reserve').focus();
const controls=[...calc.querySelectorAll('input,button')].map(e=>e.getBoundingClientRect());
return {scenario,empty,zero,shortage,reset,initial,storage,count,
  formFields:calc.querySelectorAll('form,input[name]').length,
  controlsFit:controls.every(r=>r.height>=44&&r.left>=0&&r.right<=innerWidth)};
""")
                            key('Enter')
                            if (result['scenario'] != ['¥6,000','¥12,000','¥8,000','¥0'] or
                                result['empty'] != ['—']*4 or result['zero'] != ['¥0','¥0','¥20,000','¥0'] or
                                result['shortage'] != ['¥12,000','¥24,000','¥0','¥4,000'] or
                                result['reset'] != ['¥18,000','¥54,000','¥6,000','¥0'] or result['formFields'] or not result['controlsFit']):
                                raise ValueError('household trial values or mobile controls failed')
                            final_state = js("return {url:location.href,storage:[localStorage.length,sessionStorage.length],count:performance.getEntriesByType('resource').length}")
                            if final_state != {'url':result['initial'],'storage':result['storage'],'count':result['count']}:
                                raise ValueError('household input/Enter changed navigation, storage or resource count')
                            js("const x=document.getElementById('household-reserve');x.value='54321.12';x.dispatchEvent(new Event('input',{bubbles:true}));")
                            post('/refresh', {})
                            if js("return document.getElementById('household-reserve').value") != '60000':
                                raise ValueError('household values survived a refresh')
                            result['refreshResets'] = True
                            cdp('Emulation.setScriptExecutionDisabled', {'value': True})
                            try:
                                # Fresh navigation is required; changing only a fragment
                                # does not undo an already executed script.
                                post('/url', {'url': origin + path.removesuffix('try/')})
                                post('/url', {'url': origin + path + '#household-trial'})
                                root = cdp('DOM.getDocument', {'depth': 0})['root']['nodeId']
                                for selector, hidden in (('#household-controls', True), ('#household-fallback', False), ('#fund-vs-benchmark', False)):
                                    node = cdp('DOM.querySelector', {'nodeId': root, 'selector': selector})['nodeId']
                                    if not node:
                                        raise ValueError('missing no-script fallback: ' + selector)
                                    attrs = cdp('DOM.getAttributes', {'nodeId': node})['attributes']
                                    if ('hidden' in attrs[::2]) != hidden:
                                        raise ValueError('incorrect no-script fallback: ' + selector)
                                result['noScriptFallback'] = True
                            finally:
                                cdp('Emulation.setScriptExecutionDisabled', {'value': False})
                            row['householdTrial'] = result
                            post('/url', {'url': origin + path.removesuffix('try/')})
                            post('/url', {'url': origin + path})
                            row['tabsToExample'] = tab_to('a[href$="#fund-vs-benchmark"]')
                            row['exampleLinkText'] = js('return document.activeElement.innerText.trim()')
                            key('Enter')
                            row['exampleHash'] = js('return location.hash')
                            if row['exampleHash'] != '#fund-vs-benchmark':
                                raise ValueError('keyboard CTA did not navigate to the free example')
                            post('/url', {'url': origin + path})
                            row['tabsToLanguage'] = tab_to('a[hreflang]')
                            key('Enter')
                            nextpath = js('return location.pathname')
                            row['keyboardLanguagePath'] = nextpath
                            expected = BASE + 'try/' if '/zh-CN/' in path else BASE + 'zh-CN/try/'
                            if nextpath != expected:
                                raise ValueError('keyboard language navigation did not preserve route')
                        row['status'] = 'pass'
                    except Exception as error:
                        row['status'] = 'fail'
                        receipt['errors'].append([path, width, str(error)])
        finally:
            if session:
                try:
                    json_api(session, 'DELETE')
                except Exception:
                    pass
            proc.terminate()
            origin_server.shutdown()
            origin_server.server_close()
            (out / 'receipt.json').write_text(json.dumps(receipt, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f"{sum((r.get('status') == 'pass' for r in receipt['pages']))}/{len(pages) * len(sizes)} candidate routes/viewports passed")
    for error in receipt['errors']:
        print(error)
    return 0 if len(receipt['pages']) == len(pages) * len(sizes) and (not receipt['errors']) else 1
if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--scope', choices=('all','menu','npm-guides','first-impression'), default='all')
    args=parser.parse_args()
    raise SystemExit(run(args.output,args.scope))
