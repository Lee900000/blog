import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { JSDOM } = createRequire(import.meta.url)('jsdom');
const route = 'http://localhost:4000/archives/5596f036.html';
const assetDir = 'source/assets/crypto-glossary/';
const turn = () => new Promise(resolve => setImmediate(resolve));

test('built glossary preserves the original terms and shows an independent searchable directory', async () => {
  const dom = new JSDOM(readFileSync('public/archives/5596f036.html', 'utf8'), {
    runScripts: 'outside-only', url: route
  });
  const { document, Event, HTMLElement } = dom.window;
  const requests = [];
  HTMLElement.prototype.scrollIntoView = () => {};
  dom.window.fetch = async url => {
    const filename = url.pathname.split('/').at(-1);
    requests.push(filename);
    if (requests.length === 1) return { ok: false };
    return { ok: true, json: async () => JSON.parse(readFileSync(assetDir + filename, 'utf8')) };
  };

  try {
    const fallback = document.querySelector('.dictionary-fallback');
    assert.ok(fallback.querySelector('#professional-dictionary .professional-record'));
    assert.equal(fallback.open, false);
    for (const file of ['concepts.js', 'editorial.js', 'beginner-trading.js', 'beginner-fields.js',
      'copy-dedup.js', 'concept-motion.js', 'markets.js', 'directory-reader.js']) {
      dom.window.eval(readFileSync(assetDir + file, 'utf8'));
    }
    document.dispatchEvent(new Event('DOMContentLoaded'));
    assert.equal(document.querySelectorAll('.dictionary-reader').length, 1);
    assert.ok(fallback.closest('.dictionary-original').hidden);
    assert.match(document.querySelector('.dr-content h3').textContent, /USDT/);
    assert.deepEqual(requests, []);

    const diagram = document.querySelector('.dr-content details.gm-expand');
    const toggle = async open => {
      const toggled = new Promise(resolve => diagram.addEventListener('toggle', resolve, { once: true }));
      diagram.open = open;
      await toggled;
      await turn();
    };
    await toggle(true);
    assert.match(diagram.textContent, /重试/);
    assert.match(document.querySelector('.dr-content h3').textContent, /USDT/);
    await toggle(false);
    await toggle(true);
    assert.ok(diagram.querySelector('figure[data-anim="usdt"]'));
    assert.deepEqual(requests, ['inline-scenes.json', 'inline-scenes.json']);

    const category = document.querySelector('.dr-category-label select');
    category.value = '传统金融与差价合约';
    category.dispatchEvent(new Event('change'));
    const search = document.querySelector('.dr-search input');
    search.value = 'USDx';
    search.dispatchEvent(new Event('input'));
    assert.match(document.querySelector('.dr-content h3').textContent, /USDx/);
    assert.match(document.querySelector('.dr-content').textContent, /统一显示和结算/);
    assert.match(document.querySelector('.dr-source-links a').href, /bitunix\.com.*id=264/);
    category.value = '全部分类';
    category.dispatchEvent(new Event('change'));
    for (const [query, title, definition, source] of [
      ['MT5', /MT5/, /经纪商服务器/, /metatrader5\.com/],
      ['換月', /展期与换月/, /切换参考合约/, /cmegroup\.com/],
    ]) {
      search.value = query;
      search.dispatchEvent(new Event('input'));
      assert.match(document.querySelector('.dr-content h3').textContent, title);
      assert.match(document.querySelector('.dr-content').textContent, definition);
      assert.match(document.querySelector('.dr-source-links a').href, source);
    }
    const markets = [...document.querySelectorAll('.dr-markets button')];
    assert.deepEqual(markets.map(button => button.textContent), [
      '全部市场', '永续合约', '交割合约', '期货', '期权', 'CFD', '外汇'
    ]);
    function searchIn(market, query) {
      markets.find(button => button.textContent === market).click();
      search.value = query;
      search.dispatchEvent(new Event('input'));
      assert.equal(document.querySelector('.dr-markets [aria-pressed="true"]').textContent, market);
    }
    for (const market of ['交割合约', '期货', 'CFD']) {
      searchIn(market, '換月');
      assert.match(document.querySelector('.dr-content h3').textContent, /展期与换月/);
      assert.match(document.querySelector('.dr-source-links').textContent, /CME.*期货到期与换月/);
      assert.ok(document.querySelector('.dr-source-links a[href*="ig.com/"]'));
    }
    for (const market of ['CFD', '外汇']) {
      searchIn(market, 'MT5');
      assert.match(document.querySelector('.dr-content h3').textContent, /MT5/);
    }
    searchIn('外汇', '外匯掉期');
    assert.match(document.querySelector('.dr-content h3').textContent, /外汇掉期/);
    assert.match(document.querySelector('.dr-source-links a').href, /bis\.org/);
    searchIn('外汇', '场外交易');
    assert.match(document.querySelector('.dr-content h3').textContent, /场外交易/);
    assert.ok(document.querySelector('.dr-source-links a[href*="bis.org/"]'));
    searchIn('期权', '行权与指派');
    assert.match(document.querySelector('.dr-content h3').textContent, /行权与指派/);
    searchIn('永续合约', '行权与指派');
    assert.match(document.querySelector('.dr-content').textContent, /没有找到/);
    assert.ok(document.querySelector('.dr-evidence').hidden);
    assert.deepEqual(requests, ['inline-scenes.json', 'inline-scenes.json']);
  } finally {
    dom.window.close();
  }
});
