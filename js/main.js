/* =========================================================
   Cayman Archer — Portfolio interactions
   Libraries (loaded from CDN in the HTML):
     - GSAP + ScrollTrigger: reveal and scroll-linked animation
     - Lenis: smooth scrolling
   Everything degrades gracefully: with reduced motion or if the
   CDN fails, the content is fully visible and usable.
   ========================================================= */
(() => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const hasGsap = Boolean(window.gsap && window.ScrollTrigger);
    const animate = hasGsap && !reduceMotion;

    if (animate) {
        window.__animReady = true;
    } else {
        root.classList.remove('js-anim');
    }

    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

    if (hasGsap) gsap.registerPlugin(ScrollTrigger);

    /* ---------- Looping cover videos: hold still for reduced motion ---------- */
    if (reduceMotion) {
        $$('.project-media video[autoplay]').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });
    }

    /* ---------- Smooth scroll ---------- */
    let lenis = null;
    if (animate && window.Lenis) {
        lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    }

    const scrollToTarget = (target) => {
        if (lenis) {
            lenis.scrollTo(target, { offset: 0, duration: 1.4 });
        } else {
            const el = typeof target === 'number' ? null : target;
            if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
            else window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
        }
    };

    /* ---------- Theme toggle ---------- */
    const themeBtn = $('.theme-toggle');
    themeBtn?.addEventListener('click', () => {
        const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const current = root.getAttribute('data-theme') || (systemDark ? 'dark' : 'light');
        const next = current === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
        if (animate) gsap.fromTo(themeBtn, { rotate: -90 }, { rotate: 0, duration: 0.6, ease: 'back.out(2)' });
    });

    /* ---------- Fort Worth local time ---------- */
    const timeFmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' });
    const tick = () => $$('.local-time').forEach((el) => { el.textContent = timeFmt.format(new Date()); });
    tick();
    setInterval(tick, 30000);

    /* ---------- Mobile menu ---------- */
    const menuBtn = $('.menu-toggle');
    const menu = $('#mobile-menu');
    const setMenu = (open) => {
        document.body.classList.toggle('menu-open', open);
        menuBtn?.setAttribute('aria-expanded', String(open));
        menuBtn?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menu?.setAttribute('aria-hidden', String(!open));
        if (lenis) open ? lenis.stop() : lenis.start();
        if (open && animate) {
            gsap.fromTo($$('.mobile-menu li'), { yPercent: 60, opacity: 0 },
                { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.8, ease: 'expo.out', delay: 0.15 });
        }
    };
    menuBtn?.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
            setMenu(false);
            menuBtn?.focus();
        }
    });

    /* ---------- In-page anchor links ---------- */
    $$('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (e) => {
            const id = link.getAttribute('href');
            if (id.length < 2) return;
            const target = $(id);
            if (!target) return;
            e.preventDefault();
            if (document.body.classList.contains('menu-open')) setMenu(false);
            scrollToTarget(target);
            history.pushState(null, '', id);
        });
    });
    $('.back-top')?.addEventListener('click', () => scrollToTarget(0));

    /* ---------- Nav: solid on scroll, hide on scroll down, progress bar ---------- */
    const nav = $('.nav');
    const progress = $('.progress');
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        nav?.classList.toggle('is-scrolled', y > 30);
        const goingDown = y > lastY && y > 500;
        nav?.classList.toggle('is-hidden', goingDown && !document.body.classList.contains('menu-open'));
        if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        lastY = y;
        ticking = false;
    };
    window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();

    /* ---------- Highlight current section in nav ---------- */
    const navLinks = $$('.nav-links a[href^="#"]');
    if (navLinks.length && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                navLinks.forEach((a) => {
                    if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
                    else a.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        navLinks.forEach((a) => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
    }

    /* ---------- Copy email ---------- */
    const toast = $('.toast');
    let toastTimer;
    const showToast = (msg) => {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
    };
    $$('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(btn.dataset.copy);
                btn.textContent = 'Copied ✓';
                showToast('Email copied to clipboard');
                setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
            } catch (e) {
                showToast('Copy failed — the email is ' + btn.dataset.copy);
            }
        });
    });

    /* ---------- Lightbox ---------- */
    const lightbox = $('.lightbox');
    if (lightbox && typeof lightbox.showModal === 'function') {
        const lbImg = $('img', lightbox);
        const lbCap = $('p', lightbox);
        const triggers = $$('[data-lightbox]');
        // Only photos that actually loaded (gallery placeholders are disabled)
        const available = () => triggers.filter((b) => !b.disabled);
        let currentBtn = null;

        const show = (btn) => {
            currentBtn = btn;
            const img = $('img', btn);
            const caption = btn.closest('figure')?.querySelector('figcaption');
            lbImg.src = btn.dataset.lightbox;
            lbImg.alt = img?.alt || '';
            lbCap.textContent = btn.dataset.caption || (caption ? caption.textContent.replace(/\s+/g, ' ').trim() : '');
            lightbox.classList.toggle('has-nav', available().length > 1);
            if (animate) gsap.fromTo(lbImg, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out' });
        };
        const step = (dir) => {
            const list = available();
            if (list.length < 2) return;
            const i = list.indexOf(currentBtn);
            show(list[(i + dir + list.length) % list.length]);
        };

        triggers.forEach((btn) => {
            btn.addEventListener('click', () => {
                if (btn.disabled) return;
                show(btn);
                lightbox.showModal();
                lenis?.stop();
            });
        });
        lightbox.addEventListener('click', (e) => {
            if (e.target.closest('[data-prev]')) step(-1);
            else if (e.target.closest('[data-next]')) step(1);
            else if (e.target === lightbox || e.target.closest('[data-close]')) lightbox.close();
        });
        lightbox.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') step(-1);
            if (e.key === 'ArrowRight') step(1);
        });
        lightbox.addEventListener('close', () => lenis?.start());
    }

    /* ---------- Project filters ---------- */
    const filters = $$('.filter');
    const projects = $$('.project');
    filters.forEach((btn) => {
        const key = btn.dataset.filter;
        const count = key === 'all' ? projects.length : projects.filter((p) => p.dataset.category.split(' ').includes(key)).length;
        btn.insertAdjacentHTML('beforeend', `<sup>${count}</sup>`);

        btn.addEventListener('click', () => {
            filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
            const shown = [];
            projects.forEach((p) => {
                const match = key === 'all' || p.dataset.category.split(' ').includes(key);
                p.classList.toggle('is-hidden', !match);
                if (match) shown.push(p);
            });
            if (animate) {
                gsap.fromTo(shown, { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out', overwrite: true });
                ScrollTrigger.refresh();
            }
        });
    });

    /* =========================================================
       Everything below is animation-only
       ========================================================= */
    if (!animate) return;

    /* ---------- Text splitting helpers ---------- */
    const wrapTextNodes = (el, splitter) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach((node) => {
            const frag = document.createDocumentFragment();
            splitter(node.textContent).forEach((piece) => {
                if (/^\s+$/.test(piece)) {
                    frag.appendChild(document.createTextNode(piece));
                } else if (piece) {
                    const span = document.createElement('span');
                    span.textContent = piece;
                    frag.appendChild(span);
                }
            });
            node.replaceWith(frag);
        });
    };

    // Hero name: letter-by-letter rise
    $$('[data-split-chars]').forEach((el) => {
        el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
        $$('.line', el).forEach((line) => {
            line.setAttribute('aria-hidden', 'true');
            wrapTextNodes(line, (t) => t.split(/(\s+)|/).filter((c) => c !== undefined));
            $$('span:not(.line)', line).forEach((s) => s.classList.add('char'));
        });
    });

    // Section headings: masked line rise
    $$('[data-split-lines]').forEach((el) => {
        el.innerHTML = el.innerHTML
            .split(/<br\s*\/?>/i)
            .map((part) => `<span class="line"><span class="line-inner">${part.trim()}</span></span>`)
            .join('');
    });

    // Statement: words fill in as you scroll
    $$('[data-scrub-words]').forEach((el) => {
        wrapTextNodes(el, (t) => t.split(/(\s+)/));
        $$('span', el).forEach((s) => s.classList.add('word'));
    });

    /* ---------- Intro sequence ---------- */
    const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
    const has = (sel) => document.querySelector(sel) !== null;
    if (has('.hero-name .char')) intro.from('.hero-name .char', { yPercent: 115, rotate: 6, duration: 1.4, stagger: 0.045 }, 0.15);
    if (has('[data-hero-fade]')) intro.from('[data-hero-fade]', { opacity: 0, y: 40, duration: 1.2, stagger: 0.12 }, 0.6);
    if (has('.hero-photo .frame')) intro.from('.hero-photo .frame', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' }, 0.4);
    intro.from('.nav', { yPercent: -100, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0.5);

    // Hero name drifts apart as you scroll away
    const nameLines = $$('.hero-name .line');
    if (nameLines.length === 2) {
        const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
        gsap.to(nameLines[0], { xPercent: -6, ease: 'none', scrollTrigger: st });
        gsap.to(nameLines[1], { xPercent: 6, ease: 'none', scrollTrigger: { ...st } });
    }

    /* ---------- Heading reveals ---------- */
    $$('[data-split-lines]').forEach((el) => {
        gsap.from($$('.line-inner', el), {
            yPercent: 110,
            duration: 1.2,
            stagger: 0.1,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        });
    });

    /* ---------- Word scrub ---------- */
    $$('[data-scrub-words]').forEach((el) => {
        gsap.fromTo($$('.word', el), { opacity: 0.12 }, {
            opacity: 1,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
        });
    });

    /* ---------- Generic fade-up reveals ---------- */
    gsap.set('[data-reveal]:not([data-reveal="clip"])', { y: 50 });
    ScrollTrigger.batch('[data-reveal]:not([data-reveal="clip"])', {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, stagger: 0.1, ease: 'power3.out', clearProps: 'transform' }),
    });

    // Image wipe reveals
    $$('[data-reveal="clip"]').forEach((el) => {
        gsap.set(el, { opacity: 1, clipPath: 'inset(100% 0% 0% 0%)' });
        gsap.to(el, {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.5,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        });
    });

    /* ---------- Parallax images ---------- */
    $$('[data-parallax]').forEach((img) => {
        const amount = parseFloat(img.dataset.parallax) || -10;
        gsap.fromTo(img, { yPercent: 0 }, {
            yPercent: amount,
            ease: 'none',
            scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        });
    });

    /* ---------- Counters ---------- */
    $$('[data-count]').forEach((el) => {
        const end = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const obj = { v: 0 };
        el.textContent = (0).toFixed(decimals);
        gsap.to(obj, {
            v: end,
            duration: 1.8,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            onUpdate: () => { el.textContent = obj.v.toFixed(decimals); },
        });
    });

    /* ---------- Footer wordmark rises ---------- */
    const footerWord = $('.footer-word');
    if (footerWord) {
        gsap.from(footerWord, {
            yPercent: 60,
            ease: 'none',
            scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true },
        });
    }

    /* ---------- Pointer-only extras ---------- */
    if (finePointer) {
        // Magnetic buttons
        $$('[data-magnetic]').forEach((el) => {
            const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
            const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
            el.addEventListener('pointermove', (e) => {
                const r = el.getBoundingClientRect();
                xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
                yTo((e.clientY - (r.top + r.height / 2)) * 0.4);
            });
            el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
        });

        // Gentle 3D tilt on skill cards
        $$('.skill-group, .principle').forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                const r = card.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - 0.5;
                const py = (e.clientY - r.top) / r.height - 0.5;
                gsap.to(card, { rotateY: px * 6, rotateX: -py * 6, y: -6, transformPerspective: 900, duration: 0.6, ease: 'power2.out' });
            });
            card.addEventListener('pointerleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: 0.8, ease: 'power3.out' }));
        });
    }

    // Recalculate trigger positions once fonts and images have settled
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh());
})();
