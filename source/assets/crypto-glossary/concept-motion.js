/* Optional glossary diagrams, loaded when a reader opens a disclosure. */
(() => {
  'use strict';
  function startMotion(container, signal) {
    var cards = container.querySelectorAll("[data-concept-anim]");
    if (!cards.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    // How long each step stays on screen (ms): the opening frame, three
    // middle steps, then the finished diagram before the loop starts again.
    var HOLD = [1400, 2200, 2200, 2200, 3200];

    var controllers = [];
    cards.forEach(function (card) {
      var stage = card.querySelector(".gm-stage");
      var captions = card.querySelectorAll("[data-motion-step]");
      var frames = card.querySelectorAll("[data-motion-frame]");
      var dots = card.querySelectorAll(".gm-dots b");
      var step = 0, timer = null;

      function render() {
        stage.dataset.step = String(step);
        stage.dataset.focus = captions[step].getAttribute("data-motion-focus") || "0";
        captions.forEach(function (line, i) { line.hidden = i !== step; });
        frames.forEach(function (frame, i) {
          frame.hidden = i !== step;
          if (i === step) stage.style.setProperty("--gm-position", Number(frame.dataset.position) + "%");
        });
        dots.forEach(function (dot, i) { dot.classList.toggle("on", i < step); });
      }
      // Jump back to the opening frame without animating the way there.
      function reset() {
        card.classList.add("is-resetting");
        step = 0;
        render();
        stage.getBoundingClientRect();
        card.classList.remove("is-resetting");
      }
      function tick() {
        timer = window.setTimeout(function () {
          if (step === 4) reset(); else { step += 1; render(); }
          tick();
        }, HOLD[step]);
      }
      function play() { if (!timer) tick(); }
      function pause() { window.clearTimeout(timer); timer = null; }

      var disclosure = card.closest('details.gm-expand');
      if (disclosure) disclosure.addEventListener('toggle', function () {
        if (disclosure.open) { pause(); reset(); if (!document.hidden) play(); }
        else pause();
      }, { signal });

      card.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest("a")) return;
        pause(); reset(); play();
      });
      card.classList.add("is-ready");
      card.querySelector(".gm-dots").hidden = false;
      reset();
      controllers.push({ card: card, play: play, pause: pause, seen: false });
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        controllers.forEach(function (c) {
          if (c.card !== entry.target) return;
          c.seen = entry.isIntersecting;
          if (c.seen && !document.hidden) c.play(); else c.pause();
        });
      });
    }, { threshold: 0.5 });
    controllers.forEach(function (c) { observer.observe(c.card); });
    document.addEventListener("visibilitychange", function () {
      controllers.forEach(function (c) { if (document.hidden) c.pause(); else if (c.seen) c.play(); });
    }, { signal });
    signal.addEventListener('abort', () => {
      observer.disconnect();
      controllers.forEach(controller => controller.pause());
    }, { once: true });
  }

  const targets = {
    stablecoin:'稳定币',usdc:'USDC',onramp:'入金 / 出金',premium:'溢价 / 折价',kyc:'KYC', '2fa':'双重验证',antiphishing:'防钓鱼码',whitelist:'提币白名单',por:'储备金证明',
    trc20:'网络与代币标准',memo:'Memo / Tag',txid:'交易哈希',gas:'Gas /',selfcustody:'托管钱包',seed:'私钥 / 助记词',approve:'智能合约与授权',halving:'减半',spot:'现货（',limit:'限价单',slippage:'滑点',spread:'买一 / 卖一',convert:'闪兑',pin:'插针',
    perp:'永续合约',futures:'交割合约',umargined:'U 本位',long:'做多 / 做空',margin:'保证金（',cross:'全仓 / 逐仓',liqprice:'强平价格 /',mmr:'维持保证金',markprice:'标记价格',tpsl:'止盈 / 止损',adl:'自动减仓',
    bucang:'补仓',jiacang:'加仓',gunchang:'滚仓',positionsize:'以损定仓',rr:'盈亏比',basis:'期现套利',ahr999:'AHR999',fng:'恐惧与贪婪指数',rainbow:'彩虹图',ath:'历史最高价',dominance:'比特币市值占比',bull:'牛市 / 熊市'
  };
  const inlineTargets = {usdt:'USDT / U',c2c:'C2C / P2P',network:'区块链 / 公链',poison:'地址投毒',maker:'挂单 / 吃单',leverage:'杠杆（',liquidation:'强平 / 爆仓',funding:'资金费率（',dca:'定投（',grid:'网格交易'};
  const assetBase = new URL('.', document.currentScript?.src || new URL('/assets/crypto-glossary/concept-motion.js', location.href));
  const requests = new Map();

  function loadScenes(file) {
    if (!requests.has(file)) {
      requests.set(file, fetch(new URL(file, assetBase)).then(response => {
        if (!response.ok) throw new Error('Animation data unavailable');
        return response.json();
      }).catch(error => {
        requests.delete(file);
        throw error;
      }));
    }
    return requests.get(file);
  }

  function renderScene(scene, heading, isInline) {
    const template = document.createElement('template');
    template.innerHTML = scene.html;
    const card = template.content.firstElementChild;
    if (isInline) {
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', heading + '：点击重播动画');
      function replay() {
        card.classList.remove('play');
        void card.offsetWidth;
        card.classList.add('play');
      }
      card.addEventListener('click', replay);
      card.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          replay();
        }
      });
    } else {
      const captions = window.glossarySceneCaptions?.[scene.key];
      card.querySelectorAll('.gm-steps li').forEach((line, index) => {
        const label = [...line.querySelectorAll('span')].at(-1);
        if (label && captions?.[index]) label.textContent = captions[index];
      });
    }
    return card;
  }

  function mount(container, headings, signal) {
    for (const [file, labels] of [
      ['concept-scenes.json', targets],
      ['inline-scenes.json', inlineTargets]
    ]) {
      for (const [key, label] of Object.entries(labels)) {
        const heading = headings.find(value => value.includes(label));
        if (!heading) continue;
        const disclosure = document.createElement('details');
        disclosure.className = 'gm-expand';
        const summary = document.createElement('summary');
        summary.textContent = '查看概念动画';
        summary.setAttribute('aria-label', '查看概念动画：' + heading.trim());
        const body = document.createElement('div');
        body.setAttribute('aria-live', 'polite');
        disclosure.append(summary, body);
        container.append(disclosure);

        let loading = false;
        let card;
        const isInline = labels === inlineTargets;
        disclosure.addEventListener('toggle', async () => {
          if (card && isInline) card.classList.toggle('play', disclosure.open);
          if (!disclosure.open || loading || card) return;
          loading = true;
          body.textContent = '动画加载中…';
          try {
            const scenes = await loadScenes(file);
            if (signal.aborted) return;
            const scene = scenes.find(item => item.key === key);
            if (!scene) throw new Error('Animation unavailable');
            card = renderScene(scene, heading.trim(), isInline);
            body.replaceChildren(card);
            if (isInline) card.classList.toggle('play', disclosure.open);
            else startMotion(body, signal);
          } catch {
            if (!signal.aborted) body.textContent = '动画暂时无法加载。收起后重新展开可重试。';
          } finally {
            loading = false;
          }
        }, { signal });
      }
    }
  }

  window.GlossaryMotion = { mount };
})();
