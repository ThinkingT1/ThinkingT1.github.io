'use strict';

/* =========================================================
   Growth & Commerce Lab — shared page chrome
   Language, theme, scroll effects and pointer motion used by
   every lab page. Each page passes its own dictionary.
   ========================================================= */
window.Lab = (() => {
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const root = document.documentElement;

    let lang = localStorage.getItem('lang') === 'vn' ? 'vn' : 'en';
    let dict = { en: {}, vn: {} };

    function trackEvent(name, params) {
        if (typeof gtag === 'function') gtag('event', name, params);
    }

    // Translate a key; {placeholders} are filled from vars. Arrays are returned as-is.
    function t(key, vars) {
        let s = dict[lang][key] ?? dict.en[key] ?? key;
        if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
        return s;
    }

    const locale = () => (lang === 'vn' ? 'vi-VN' : 'en-US');
    const fmtNum = (n, digits = 0) => new Intl.NumberFormat(locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

    // ---------- Currency (₫ / $) ----------
    // All amounts are stored in VND. In USD mode they are converted for display
    // with a live rate (cached 12h), falling back to an approximate one.
    const FX_KEY = 'fx_usd_vnd';
    const FX_FALLBACK = 26000;
    let currency = localStorage.getItem('currency') === 'USD' ? 'USD' : 'VND';
    let fx = { rate: FX_FALLBACK, live: false, at: null };
    try {
        const cached = JSON.parse(localStorage.getItem(FX_KEY));
        if (cached && cached.rate > 1000) fx = { rate: cached.rate, live: true, at: cached.at };
    } catch (e) { /* ignore */ }

    const isUSD = () => currency === 'USD';
    const symbol = () => (isUSD() ? '$' : '₫');
    const toDisplay = vnd => (isUSD() ? vnd / fx.rate : vnd);
    const fromDisplay = x => (isUSD() ? x * fx.rate : x);

    // Format an amount that is already in the display currency
    function fmtDisplay(x) {
        const sign = x < 0 ? '−' : '';
        const a = Math.abs(x);
        if (!isUSD()) return `${sign}${fmtNum(Math.round(a))} ₫`;
        const digits = a < 100 ? 2 : 0;
        return `${sign}${new Intl.NumberFormat(locale(), { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(a)}`;
    }
    // Format a VND amount in the display currency
    const money = vnd => fmtDisplay(toDisplay(vnd));

    // The same amount in the *other* currency, e.g. "≈ $30.92" or "≈ 1,032,000 ₫"
    function altOfDisplay(x) {
        if (isUSD()) {
            const vnd = Math.round((x * fx.rate) / 1000) * 1000;
            return `≈ ${x < 0 ? '−' : ''}${fmtNum(Math.abs(vnd))} ₫`;
        }
        const usd = x / fx.rate;
        const a = Math.abs(usd);
        const digits = a < 100 ? 2 : 0;
        return `≈ ${usd < 0 ? '−' : ''}${new Intl.NumberFormat(locale(), { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(a)}`;
    }
    const altMoney = vnd => altOfDisplay(toDisplay(vnd));
    function rateNote() {
        const rate = fmtNum(Math.round(fx.rate));
        const kind = fx.live ? (lang === 'vn' ? 'tỷ giá trực tiếp' : 'live rate') : (lang === 'vn' ? 'tỷ giá ước tính' : 'approximate rate');
        return `1 USD ≈ ${rate} ₫ · ${kind}`;
    }
    // Small secondary amount as HTML; the rate is in the tooltip
    const altTagOfDisplay = x => `<span class="alt-money" title="${rateNote()}">${altOfDisplay(x)}</span>`;
    const altTag = vnd => altTagOfDisplay(toDisplay(vnd));
    // Compact form for chart axes, e.g. "5M ₫" / "$1.2K"
    const moneyCompactDisplay = x => new Intl.NumberFormat(locale(), {
        style: 'currency', currency: isUSD() ? 'USD' : 'VND', notation: 'compact', maximumFractionDigits: 1,
    }).format(x);

    async function loadRate() {
        if (fx.live && fx.at && Date.now() - fx.at < 12 * 3600 * 1000) return false;
        try {
            const res = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
            if (!res.ok) throw new Error('rate request failed');
            const data = await res.json();
            const rate = data && data.rates && data.rates.VND;
            if (!(rate > 1000)) throw new Error('no VND rate');
            fx = { rate, live: true, at: Date.now() };
            localStorage.setItem(FX_KEY, JSON.stringify(fx));
            return true;
        } catch (e) {
            console.warn('Exchange rate unavailable, using approximate rate.');
            return false;
        }
    }

    function applyCurrencyChrome() {
        const btn = $('#currency-toggle');
        if (btn) {
            btn.textContent = isUSD() ? '₫' : '$';
            btn.setAttribute('aria-label', isUSD()
                ? (lang === 'vn' ? 'Đổi sang VND' : 'Show prices in VND')
                : (lang === 'vn' ? 'Đổi sang USD' : 'Show prices in USD'));
            btn.title = btn.getAttribute('aria-label');
        }
        $$('[data-currency-symbol]').forEach(el => { el.textContent = symbol(); });
    }

    function applyStaticText() {
        root.lang = lang === 'vn' ? 'vi' : 'en';
        const btn = $('#lang-toggle');
        btn.textContent = lang === 'en' ? 'VN' : 'EN';
        btn.setAttribute('aria-label', lang === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English');
        $$('[data-i18n]').forEach(el => {
            const v = dict[lang][el.dataset.i18n];
            if (typeof v === 'string') el.innerHTML = v; // our own dictionary strings
        });
    }

    function initTheme() {
        const btn = $('#theme-toggle');
        const apply = theme => {
            root.setAttribute('data-theme', theme);
            btn.innerHTML = theme === 'dark' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
            const meta = $('meta[name="theme-color"]');
            if (meta) meta.setAttribute('content', theme === 'dark' ? '#07090d' : '#f4f6fb');
        };
        apply(localStorage.getItem('theme') === 'light' ? 'light' : 'dark');

        btn.addEventListener('click', e => {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            const swap = () => { apply(next); localStorage.setItem('theme', next); };
            if (!document.startViewTransition || reduceMotion) {
                swap();
            } else {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX || rect.left + rect.width / 2;
                const y = e.clientY || rect.top + rect.height / 2;
                const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
                document.startViewTransition(swap).ready.then(() => {
                    root.animate(
                        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                        { duration: 650, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' }
                    );
                });
            }
            trackEvent('theme_change', { selected_theme: next });
        });
    }

    function initScroll(sectionIds) {
        const progressBar = $('#scroll-progress');
        const navWrap = $('.nav-wrap');
        const backToTop = $('.back-to-top');
        let lastY = window.scrollY;
        let ticking = false;
        const frame = () => {
            const y = window.scrollY;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
            navWrap.classList.toggle('is-scrolled', y > 20);
            navWrap.classList.toggle('is-hidden', y > lastY && y > 500);
            lastY = y;
            backToTop.classList.toggle('is-visible', y > 600);
            ticking = false;
        };
        window.addEventListener('scroll', () => {
            if (!ticking) { requestAnimationFrame(frame); ticking = true; }
        }, { passive: true });
        frame();

        const links = $$('.nav-links a[href^="#"]');
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sectionIds.forEach(id => { const el = document.getElementById(id); if (el) observer.observe(el); });
    }

    const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) { entry.target.classList.add('in'); obs.unobserve(entry.target); }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    // Call again for elements added later (e.g. rendered by a page script)
    function observeReveals(scope = document) {
        $$('.reveal:not(.in)', scope).forEach(el => revealObserver.observe(el));
    }

    function bindSpotlight(el) {
        if (!finePointer || reduceMotion || el.dataset.spot) return;
        el.dataset.spot = '1';
        el.classList.add('spotlight');
        el.addEventListener('pointermove', e => {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--mx', `${e.clientX - r.left}px`);
            el.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    }

    function bindMagnetic(btn) {
        if (!finePointer || reduceMotion || btn.dataset.mag) return;
        btn.dataset.mag = '1';
        btn.addEventListener('pointermove', e => {
            const r = btn.getBoundingClientRect();
            btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    }

    function initPointer() {
        $$('.tile').forEach(bindSpotlight);
        $$('.magnetic').forEach(bindMagnetic);
        if (!finePointer || reduceMotion) return;
        const glow = $('.cursor-glow');
        let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, running = false;
        const loop = () => {
            gx += (tx - gx) * 0.12;
            gy += (ty - gy) * 0.12;
            glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
            if (Math.abs(tx - gx) > 0.5 || Math.abs(ty - gy) > 0.5) requestAnimationFrame(loop);
            else running = false;
        };
        window.addEventListener('pointermove', e => {
            tx = e.clientX; ty = e.clientY;
            glow.classList.add('is-active');
            if (!running) { running = true; requestAnimationFrame(loop); }
        }, { passive: true });
    }

    /**
     * Set up the page. `i18n` is { en: {...}, vn: {...} }; `onRender` re-renders
     * dynamic content. It runs once now and again whenever the language, the
     * currency or the exchange rate changes. `sections` drive the active nav link.
     */
    function initChrome({ i18n, onRender = () => {}, sections = [] }) {
        dict = i18n;
        const render = () => { applyStaticText(); applyCurrencyChrome(); onRender(); };
        $('#lang-toggle').addEventListener('click', () => {
            lang = lang === 'en' ? 'vn' : 'en';
            localStorage.setItem('lang', lang);
            render();
            trackEvent('language_switch', { selected_language: lang });
        });
        const curBtn = $('#currency-toggle');
        if (curBtn) {
            curBtn.addEventListener('click', () => {
                currency = isUSD() ? 'VND' : 'USD';
                localStorage.setItem('currency', currency);
                render();
                trackEvent('currency_switch', { currency });
            });
        }
        initTheme();
        render();
        // Converted amounts show in both modes, so re-render once the live rate arrives
        loadRate().then(updated => { if (updated) render(); });
        $$('.lab-hero .reveal').forEach((el, i) => el.style.setProperty('--i', i));
        initScroll(sections);
        observeReveals();
        initPointer();
    }

    return {
        $, $$, reduceMotion, finePointer, root,
        get lang() { return lang; },
        t, locale, fmtNum, trackEvent,
        get currency() { return currency; },
        isUSD, symbol, toDisplay, fromDisplay, fmtDisplay, money, moneyCompactDisplay,
        altMoney, altOfDisplay, altTag, altTagOfDisplay, rateNote,
        initChrome, observeReveals, bindSpotlight, bindMagnetic,
    };
})();
