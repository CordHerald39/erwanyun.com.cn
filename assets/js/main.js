/* 尔湾云 erwanyun.com.cn —— 站点交互脚本。原生 ES5 写法，无第三方依赖。 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     弹窗广告
     设计前提：每一次页面加载都必须弹出。
     因此这里不写 cookie、不写 localStorage、不写 sessionStorage，
     不做会话级记忆、不做频次上限、不做「今天已看过」判断。
     刷新页面 = 重新执行本脚本 = 再次弹出。
     关闭只影响当前这一次渲染，不落到任何持久化存储里。
     ------------------------------------------------------------------ */
  var popup = document.getElementById('popupAd');
  if (popup) {
    var closeBtn = popup.querySelector('.popup-close');
    var lastFocus = null;
    var queueTimer = null;
    var visible = false;

    function show() {
      if (visible) { return; }
      visible = true;
      lastFocus = document.activeElement;
      popup.hidden = false;
      popup.classList.add('is-visible');
      popup.removeAttribute('aria-hidden');
      document.body.classList.add('popup-open');
      if (closeBtn) { try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); } }
    }

    function hide() {
      if (!visible) { return; }
      visible = false;
      popup.classList.remove('is-visible');
      popup.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('popup-open');
      if (lastFocus && lastFocus.focus) {
        try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    function schedule(delay) {
      if (queueTimer) { clearTimeout(queueTimer); }
      queueTimer = setTimeout(function () { queueTimer = null; show(); }, delay);
    }

    /* 每次加载都排队一次，不看任何存储状态 */
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { schedule(600); });
    } else {
      schedule(600);
    }

    /* 浏览器后退/前进走回往返缓存时，同样重新弹出 */
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { show(); }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        hide();
      });
    }

    /* 点遮罩关闭 */
    popup.addEventListener('click', function (e) {
      if (e.target === popup) { hide(); }
    });

    /* Esc 关闭 */
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && visible) { hide(); }
    });
  }

  /* 广告图加载失败时换成本地同尺寸素材，避免弹窗出现空框 */
  (function () {
    var imgs = document.querySelectorAll('.popup-image');
    function guard(img) {
      var done = false;
      function swap() {
        if (done) { return; }
        var fallback = img.getAttribute('data-fallback');
        if (!fallback || img.getAttribute('src') === fallback) { return; }
        done = true;
        img.src = fallback;
      }
      if (img.complete && img.naturalWidth === 0) { swap(); }
      img.addEventListener('error', swap);
    }
    for (var i = 0; i < imgs.length; i++) { guard(imgs[i]); }
  })();

  /* 顶部提示条关闭（仅当次渲染，刷新后重新出现，不写存储） */
  var topbar = document.querySelector('.topbar');
  if (topbar) {
    var tx = topbar.querySelector('.topbar-x');
    if (tx) {
      tx.addEventListener('click', function () {
        if (topbar.parentNode) { topbar.parentNode.removeChild(topbar); }
      });
    }
  }

  /* 移动端导航开合 */
  var burger = document.querySelector('.navburger');
  var navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var links = navLinks.querySelectorAll('a');
    for (var j = 0; j < links.length; j++) {
      links[j].addEventListener('click', function () {
        navLinks.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* 回到顶部 */
  var toTop = document.querySelector('.totop');
  if (toTop) {
    var onScroll = function () {
      toTop.classList.toggle('show', window.pageYOffset > 620);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 首屏延迟数字极小幅浮动：只在页面已有基准值上下摆 0-3 ms，
     不新增线路、不改量级，纯视觉动效 */
  var cells = document.querySelectorAll('.rt .ms');
  if (cells.length) {
    setInterval(function () {
      for (var k = 0; k < cells.length; k++) {
        var el = cells[k];
        var base = parseInt(el.getAttribute('data-base'), 10);
        if (isNaN(base)) { continue; }
        el.textContent = (base + Math.round(Math.random() * 3)) + ' ms';
      }
    }, 3600);
  }
})();
