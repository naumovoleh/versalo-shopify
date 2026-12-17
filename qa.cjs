const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const url = process.argv[2] || pathToFileURL('index.html').href;
const canonical = 'https://naumovoleh.github.io/versalo-shopify/';

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    for (const width of [320,390,768,780,781,1366,1440]) {
      const page = await browser.newPage({viewport:{width,height:844}});
      page.setDefaultTimeout(3500);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', res => { if (res.status() >= 400) errors.push(res.url()); });
      if (width === 768) await page.addInitScript(() => window.dataLayer = [{event:'existing'}]);
      await page.goto(url);
      if (width === 768) assert.equal(await page.evaluate(()=>window.dataLayer[0].event),'existing');
      const leads = () => page.evaluate(()=>window.dataLayer.filter(x=>x.event==='generate_lead'));
      const fit = async () => assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth), width);
      await fit();
      assert.equal(await page.textContent('h1'),'Sell in 30 languages by Friday');
      assert.equal(await page.locator('article').count(),3);
      assert.equal(await page.textContent('#pricing h2'),'Starter');
      assert.equal(await page.textContent('.price'),'$19/month');
      assert(await page.title());
      for (const selector of ['name=description','property="og:title"','property="og:description"'])
        assert(await page.getAttribute('meta['+selector+']','content'));
      assert.equal(await page.getAttribute('link[rel=canonical]','href'),canonical);
      assert.equal(await page.getAttribute('meta[property="og:image"]','content'),canonical+'og.png');
      assert(await page.evaluate(()=>[...document.images].every(i=>i.alt!==undefined && i.naturalWidth>0)));
      assert(await page.evaluate(()=>[...document.links].every(a=>a.protocol==='https:' && a.target==='_blank' || document.getElementById(a.hash.slice(1)))));
      assert(await page.evaluate(()=>[...document.querySelectorAll('form input')].every(i=>i.labels.length && document.getElementById(i.getAttribute('aria-describedby')))));
      if(process.env.CAPTURE) await page.screenshot({path:'../work/screen-'+width+'.png',fullPage:true});
      await page.keyboard.press('Tab');
      assert(await page.locator('.skip:focus-visible').count());
      await page.keyboard.press('Enter');
      assert.equal(await page.isVisible('.try'), width <= 780);
      if (width <= 780) await page.click('.try');
      else await page.focus('.hero .primary');
      await page.keyboard.press('Tab');
      assert(await page.locator('.switch button:focus-visible').count());
      for (const [index,label] of ['Add to cart','Ajouter au panier','Añadir al carrito','In den Warenkorb','Aggiungi al carrello'].entries()) {
        if(index) await page.keyboard.press('Tab');
        await page.keyboard.press('Space');
        assert.equal(await page.textContent('#buy'),label);
        assert.equal(await page.locator('.switch [aria-pressed=true]').count(),1);
        await fit();
      }
      assert.equal(await page.textContent('#monthly'),'+$2,763');
      assert.equal(await page.textContent('#annual'),'$33,150 per year');
      await page.fill('#sessions','10000');
      await page.fill('#share','50');
      await page.fill('#conversion','2');
      await page.fill('#order','100');
      assert.equal(await page.textContent('#monthly'),'+$1,300');
      await page.locator('input[type=range]').first().press('Home');
      assert.equal(await page.textContent('#monthly'),'+$0');
      await page.fill('#share','101');
      assert.equal(await page.textContent('#monthly'),'—');
      await page.click('#reset');
      assert.equal(await page.textContent('#monthly'),'+$2,763');
      assert.deepEqual(await leads(),[]);
      await page.click('#calculator .btn');
      assert(await page.evaluate(()=>window.dataLayer.some(x=>x.event==='calculator_cta_click')));
      await page.click('.context');
      await page.keyboard.press('Tab');
      assert(await page.locator('#name:focus').count());
      await page.keyboard.press('Tab');
      assert(await page.locator('#email:focus').count());
      for(const [name,email,id] of [
        ['','alex@example.org','name'],['   ','alex@example.org','name'],
        ['Alex','','email'],['Alex','bad','email'],['Alex','a@b','email'],
        ['Alex','alex@@example.org','email'],['Alex','a..b@example.org','email']
      ]) {
        await page.fill('#name',name);
        await page.fill('#email',email);
        await page.press('#email','Enter');
        assert.deepEqual(await leads(),[], 'Invalid submission: '+email);
        assert(await page.isVisible('#'+id+'-error'));
        assert(await page.locator('#'+id+':focus').count());
        await fit();
      }
      const before = await page.evaluate(()=>performance.timeOrigin);
      await page.fill('#email','alex+shop@example.org');
      await page.dblclick('form button');
      await page.evaluate(()=>document.querySelector('form').requestSubmit());
      assert(await page.isVisible('#success'));
      assert.equal(await page.evaluate(()=>performance.timeOrigin),before);
      assert.deepEqual(await leads(),[{event:'generate_lead',plan:'starter'}]);
      assert(!/alex|example.org/i.test(await page.evaluate(()=>JSON.stringify(window.dataLayer))));
      for (const summary of await page.locator('summary').all()) {
        await summary.press('Enter');
        assert(await summary.evaluate(s=>s.parentElement.open));
        await fit();
      }
      assert.deepEqual(errors,[]);
      console.log(width, 'PASS: layout, SEO markup, keyboard, 5 languages, 7 invalid, 1 lead, FAQ');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1});

