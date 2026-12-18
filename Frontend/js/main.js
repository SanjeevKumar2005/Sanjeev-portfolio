/* ============================================================
MAIN.JS — Sanjeev Kumar Singh Portfolio (Complete Error-Free)
============================================================ */

'use strict';

const IS_LOCAL = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const PORTFOLIO_API_BASE = IS_LOCAL
    ? 'http://localhost:5000'
    : 'https://sanjeev-portfolio-api.onrender.com';


/* ============================================================
1. CINEMATIC SPLIT-SHUTTER PRELOADER (Fast & Never Gets Stuck)
============================================================ */
;(function () {
    const preloader = document.getElementById('preloader');
    const fill      = document.getElementById('preloader-fill');
    const percentEl = document.getElementById('preloader-percent');
    const bigNumEl  = document.getElementById('preloader-big-num');
    const statusEl  = document.getElementById('preloader-status');
    if (!preloader) return;

    document.body.classList.add('is-loading');

    const stages = [
        [25, 'Booting AI/ML Neural Core...'],
        [55, 'Rendering 4K Season Engine...'],
        [85, 'Syncing Live GitHub & MongoDB...'],
        [100, 'Experience Ready.']
    ];

    let progress = 0;
    let pageLoaded = document.readyState === 'complete';
    let finished = false;

    window.addEventListener('load', () => {
        pageLoaded = true;
    });

    function updateUI(val) {
        const rounded = Math.round(val);
        const padded  = String(rounded).padStart(2, '0');
        if (fill) fill.style.width = `${rounded}%`;
        if (percentEl) percentEl.textContent = `${padded}%`;
        if (bigNumEl) bigNumEl.textContent = padded;

        if (statusEl) {
            const match = stages.find(([limit]) => rounded <= limit) || stages[stages.length - 1];
            statusEl.textContent = match[1];
        }
    }

    function finishPreloader() {
        if (finished) return;
        finished = true;
        updateUI(100);

        setTimeout(() => {
            preloader.classList.add('is-splitting');
            setTimeout(() => {
                preloader.classList.add('is-hidden');
                document.body.classList.remove('is-loading');
                setTimeout(() => preloader.remove(), 950);
            }, 340);
        }, 180);
    }

    const timer = setInterval(() => {
        const cap = pageLoaded ? 100 : 92;
        const step = pageLoaded ? 4.5 : Math.max(1.6, (cap - progress) * 0.14);
        progress = Math.min(cap, progress + step);
        updateUI(progress);

        if (progress >= 100) {
            clearInterval(timer);
            finishPreloader();
        }
    }, 28);

    setTimeout(() => {
        clearInterval(timer);
        finishPreloader();
    }, 1200);
})();

/* ============================================================
2. NAV TOGGLE (Mobile)
============================================================ */
const navList   = document.getElementById('nav-list');
const navToggle = document.getElementById('nav-toggle');
const navClose  = document.getElementById('nav-close');

if (navToggle && navList) {
    navToggle.addEventListener('click', () => navList.classList.add('show-menu'));
}
if (navClose && navList) {
    navClose.addEventListener('click', () => navList.classList.remove('show-menu'));
}
if (navList) {
    document.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', () => navList.classList.remove('show-menu'));
    });
}

/* ============================================================
3. HEADER SCROLL & SCROLL-UP BUTTON
============================================================ */
const header      = document.getElementById('header');
const scrollUpBtn = document.getElementById('scroll-up');

function handleScrollUI() {
    if (header) header.classList.toggle('scroll-header', window.scrollY >= 50);
    if (scrollUpBtn) scrollUpBtn.classList.toggle('show-scroll', window.scrollY >= 400);
}
window.addEventListener('scroll', handleScrollUI, { passive: true });
handleScrollUI();

/* ============================================================
4. ACTIVE NAV LINK ON SCROLL
============================================================ */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__link');

if (sections.length > 0 && navLinks.length > 0 && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    navLinks.forEach(link => {
                        link.classList.remove('active-link');
                        if (link.getAttribute('href') === `#${entry.target.id}`) {
                            link.classList.add('active-link');
                        }
                    });
                }
            });
        },
        { root: null, rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach(section => sectionObserver.observe(section));
}

/* ============================================================
5. SWIPER — Projects Carousel
============================================================ */
if (typeof Swiper !== 'undefined' && document.querySelector('.projects__swiper')) {
    const projectSlides = document.querySelectorAll('.projects__swiper .swiper-slide');
    new Swiper('.projects__swiper', {
        loop: projectSlides.length > 3,
        grabCursor: true,
        centeredSlides: false,
        slidesPerView: 1,
        spaceBetween: 24,
        navigation: { nextEl: '.projects__next', prevEl: '.projects__prev' },
        pagination: { el: '.projects__pagination', clickable: true },
        breakpoints: {
            768:  { slidesPerView: 2, spaceBetween: 24 },
            1150: { slidesPerView: 3, spaceBetween: 32 },
        },
    });
}

/* ============================================================
6. SCROLLREVEAL — Entrance Animations
============================================================ */
if (typeof ScrollReveal !== 'undefined') {
    const sr = ScrollReveal({
        origin: 'bottom',
        distance: '40px',
        duration: 700,
        delay: 100,
        easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
        reset: false,
    });

    sr.reveal('.home__greeting',       { delay: 100 });
    sr.reveal('.home__name',           { delay: 200 });
    sr.reveal('.home__role',           { delay: 300 });
    sr.reveal('.home__intro',          { delay: 400 });
    sr.reveal('.home__buttons',        { delay: 500 });
    sr.reveal('.home__socials',        { delay: 600 });
    sr.reveal('.home__code-block',     { origin: 'right', delay: 400 });
    sr.reveal('.about__img-wrap',      { origin: 'left',  delay: 200 });
    sr.reveal('.about__data',          { origin: 'right', delay: 300 });
    sr.reveal('.contact__form',        { origin: 'right', delay: 200 });
    sr.reveal('.section__subtitle',    { delay: 100 });
    sr.reveal('.section__title',       { delay: 200 });
    sr.reveal('.section__description', { delay: 300 });
    sr.reveal('.edu-card',             { interval: 100 });
}

/* ============================================================
7. CONTACT FORM — Backend API (/api/contact)
============================================================ */
const contactForm = document.getElementById('contact-form');
const formBtn     = document.getElementById('form-btn');
const formSuccess = document.getElementById('form-success');
const formError   = document.getElementById('form-error');

if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const nameEl    = document.getElementById('name');
        const emailEl   = document.getElementById('email');
        const messageEl = document.getElementById('message');
        if (!nameEl || !emailEl || !messageEl) return;

        if (formBtn) {
            formBtn.disabled = true;
            formBtn.innerHTML = '<i class="ri-loader-4-line"></i> Sending…';
        }
        if (formSuccess) formSuccess.style.display = 'none';
        if (formError)   formError.style.display   = 'none';

                fetch(`${PORTFOLIO_API_BASE}/api/contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: nameEl.value.trim(),
                email: emailEl.value.trim(),
                message: messageEl.value.trim()
            })
        })
        .then(async res => {
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success) {
                if (formSuccess) formSuccess.style.display = 'flex';
                contactForm.reset();
            } else if (formError) {
                formError.style.display = 'flex';
            }
        })
        .catch(() => {
            if (formError) formError.style.display = 'flex';
        })
        .finally(() => {
            if (formBtn) {
                formBtn.disabled = false;
                formBtn.innerHTML = '<i class="ri-send-plane-line"></i> Send Message';
            }
        });
    });
}

/* ============================================================
8. FOOTER YEAR & THEME TOGGLE (Light / Dark)
============================================================ */
const footerYear = document.getElementById('footer-year');
if (footerYear) footerYear.textContent = new Date().getFullYear();

const themeToggle = document.getElementById('theme-toggle');
const themeIcon   = themeToggle ? themeToggle.querySelector('i') : null;

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (themeIcon) themeIcon.className = 'ri-sun-line';
    } else {
        document.documentElement.removeAttribute('data-theme');
        if (themeIcon) themeIcon.className = 'ri-moon-line';
    }
}

const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
const systemTheme = darkMediaQuery.matches ? 'dark' : 'light';

let savedTheme = systemTheme;
try {
    savedTheme = localStorage.getItem('theme') || systemTheme;
} catch (e) {}

applyTheme(savedTheme);

// Agar visitor ne manual button nahi dabaya aur device ka theme live badle
darkMediaQuery.addEventListener('change', (e) => {
    try {
        if (!localStorage.getItem('theme')) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    } catch (err) {}
});

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem('theme', next); } catch (e) {}
    });
}



/* ============================================================
9. EXPERIENCE & CERTIFICATIONS — REVEAL + FILTERS + MODAL
============================================================ */
const expCards = document.querySelectorAll('.exp-card');
if (expCards.length > 0) {
    if ('IntersectionObserver' in window) {
        const expObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry, i) => {
                if (entry.isIntersecting) {
                    setTimeout(() => entry.target.classList.add('is-visible'), i * 80);
                    expObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        expCards.forEach(card => expObserver.observe(card));
    } else {
        expCards.forEach(card => card.classList.add('is-visible'));
    }
}

const expTabs  = document.querySelectorAll('.exp-tab');
const expItems = document.querySelectorAll('.exp-filter-item');
expTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        expTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.getAttribute('data-target');
        expItems.forEach(item => {
            const show = target === 'all' || target === item.getAttribute('data-category');
            item.style.display = show ? 'block' : 'none';
            if (show) item.querySelectorAll('.exp-card').forEach(c => c.classList.add('is-visible'));
        });
    });
});

const certModal         = document.getElementById('certificate-modal');
const closeModalBtn     = document.getElementById('close-modal');
const closeModalTextBtn = document.getElementById('close-modal-btn');
const modalTitle        = document.getElementById('modal-title');
const modalSubtitle     = document.getElementById('modal-subtitle');
const modalImg          = document.getElementById('modal-img');
const downloadBtn       = document.getElementById('download-btn');
const viewImgBtn        = document.getElementById('view-img-btn');
const zoomBtn           = document.getElementById('zoom-btn');
let isZoomed = false;

document.querySelectorAll('.open-cert-modal').forEach(btn => {
    btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (!certModal) return;

        const title    = this.getAttribute('data-title') || 'Certificate';
        const subtitle = this.getAttribute('data-subtitle') || '';
        const imgSrc   = this.getAttribute('data-img') || '';
        const pdfSrc   = this.getAttribute('data-pdf') || '';

        if (modalTitle) modalTitle.textContent = title;
        if (modalSubtitle) modalSubtitle.textContent = subtitle;
        if (modalImg) modalImg.src = imgSrc;

        if (pdfSrc && pdfSrc !== '#') {
            if (viewImgBtn) { viewImgBtn.href = pdfSrc; viewImgBtn.innerHTML = '<i class="ri-file-pdf-line"></i> PDF View'; }
            if (downloadBtn) { downloadBtn.href = pdfSrc; downloadBtn.setAttribute('download', ''); downloadBtn.innerHTML = '<i class="ri-download-2-line"></i> Download PDF'; }
        } else {
            if (viewImgBtn) { viewImgBtn.href = imgSrc; viewImgBtn.innerHTML = '<i class="ri-image-line"></i> View Full Image'; }
            if (downloadBtn) { downloadBtn.href = imgSrc; downloadBtn.setAttribute('download', title.replace(/\s+/g, '-').toLowerCase() + '.png'); downloadBtn.innerHTML = '<i class="ri-download-2-line"></i> Download Image'; }
        }

        isZoomed = false;
        if (modalImg) { modalImg.style.transform = 'scale(1)'; modalImg.style.cursor = 'default'; }
        if (zoomBtn)  { zoomBtn.style.background = '#374151'; zoomBtn.style.color = '#e5e7eb'; }

        certModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
});

if (zoomBtn && modalImg) {
    zoomBtn.addEventListener('click', function (e) {
        e.preventDefault();
        isZoomed = !isZoomed;
        modalImg.style.transform = isZoomed ? 'scale(1.5)' : 'scale(1)';
        modalImg.style.cursor    = isZoomed ? 'zoom-out' : 'zoom-in';
        zoomBtn.style.background = isZoomed ? 'var(--color-accent)' : '#374151';
        zoomBtn.style.color      = isZoomed ? '#000' : '#e5e7eb';
    });
}

function closeCertModal() {
    if (!certModal) return;
    certModal.classList.remove('active');
    document.body.style.overflow = '';
    isZoomed = false;
    if (modalImg) modalImg.style.transform = 'scale(1)';
    if (zoomBtn) { zoomBtn.style.background = '#374151'; zoomBtn.style.color = '#e5e7eb'; }
}
if (closeModalBtn) closeModalBtn.addEventListener('click', closeCertModal);
if (closeModalTextBtn) closeModalTextBtn.addEventListener('click', closeCertModal);
if (certModal) certModal.addEventListener('click', e => { if (e.target === certModal) closeCertModal(); });

const certTabs  = document.querySelectorAll('.cert-tab');
const certCards = document.querySelectorAll('.cert-card');
const certGrid  = document.querySelector('.cert-grid');

function revealVisibleCerts() {
    let idx = 0;
    certCards.forEach(card => {
        if (!card.classList.contains('hide')) {
            setTimeout(() => card.classList.add('is-visible'), Math.min(idx++ * 45, 400));
        }
    });
}

if (certGrid && certCards.length > 0) {
    if ('IntersectionObserver' in window) {
        const certObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) { revealVisibleCerts(); certObserver.disconnect(); }
        }, { threshold: 0.08 });
        certObserver.observe(certGrid);
    } else {
        revealVisibleCerts();
    }
}

certCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
});

certTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        certTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const filter = tab.dataset.filter;
        certCards.forEach(card => card.classList.toggle('hide', filter !== 'all' && card.dataset.category !== filter));
        revealVisibleCerts();
    });
});

/* ============================================================
10. HERO CODE BLOCK — Typing Animation
============================================================ */
;(function () {
    const el = document.getElementById('code-typing');
    if (!el) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sleep  = ms => new Promise(r => setTimeout(r, ms));
    const lines = [
        [['c-kw', 'const'], [null, ' '], ['c-var', 'developer'], [null, ' = {']],
        [[null, '  '], ['c-key', 'name'], [null, ': '], ['c-str', '"Sanjeev Kumar Singh"'], [null, ',']],
        [[null, '  '], ['c-key', 'focus'], [null, ': ['], ['c-str', '"AI/ML"'], [null, ', '], ['c-str', '"Full-Stack"'], [null, '],']],
        [[null, '  '], ['c-key', 'skills'], [null, ': ['], ['c-str', '"Python"'], [null, ', '], ['c-str', '"React"'], [null, ', '], ['c-str', '"Node.js"'], [null, ', '], ['c-str', '"MongoDB"'], [null, '],']],
        [[null, '  '], ['c-key', 'available'], [null, ': '], ['c-bool', 'true'], [null, ',']],
        [[null, '};']],
        [],
        [['c-fn', 'console'], [null, '.'], ['c-fn', 'log'], [null, '('], ['c-str', '"Let\'s build!"'], [null, ');']],
    ];

    const cursor = document.createElement('span');
    cursor.className = 'type-cursor';
    el.textContent = '';
    el.appendChild(cursor);

    (async function () {
        await sleep(reduce ? 0 : 800);
        for (let l = 0; l < lines.length; l++) {
            for (const [cls, text] of lines[l]) {
                const span = document.createElement('span');
                if (cls) span.className = cls;
                el.insertBefore(span, cursor);
                if (reduce) { span.textContent = text; continue; }
                for (const ch of text) {
                    span.textContent += ch;
                    await sleep(18 + Math.random() * 22);
                }
            }
            if (l < lines.length - 1) el.insertBefore(document.createTextNode('\n'), cursor);
            if (!reduce) await sleep(l === 5 ? 450 : 160);
        }
    })();
})();

/* ============================================================
11. SKILLS HUB & PROJECTS REVEAL
============================================================ */
;(function () {
    const hub  = document.getElementById('skill-hub');
    const svg  = document.getElementById('hub-lines');
    const core = document.getElementById('hub-core');
    if (!hub || !svg || !core) return;

    const NS   = 'http://www.w3.org/2000/svg';
    const ins  = [...hub.querySelectorAll('.hub-tile')];
    const outs = [...hub.querySelectorAll('.hub-out')];
    let n = 0;

    function center(el) {
        const r = el.getBoundingClientRect();
        const h = hub.getBoundingClientRect();
        return { x: r.left - h.left + r.width / 2, y: r.top - h.top + r.height / 2 };
    }

    function cable(a, b, delay) {
        const ym = (a.y + b.y) / 2;
        const d  = `M${a.x},${a.y} C${a.x},${ym} ${b.x},${ym} ${b.x},${b.y}`;
        const base = document.createElementNS(NS, 'path');
        base.setAttribute('d', d); base.setAttribute('pathLength', '1'); base.setAttribute('class', 'hub-cable');
        const flow = document.createElementNS(NS, 'path');
        flow.setAttribute('d', d); flow.setAttribute('pathLength', '1'); flow.setAttribute('class', 'hub-flow');
        flow.style.animationDelay = delay + 's';
        svg.append(base, flow);
    }

    function link(items, kind, c) {
        const rows = new Map();
        items.forEach(el => {
            const k = el.offsetTop;
            if (!rows.has(k)) rows.set(k, []);
            rows.get(k).push(el);
        });
        let keys = [...rows.keys()].sort((a, b) => a - b);
        if (kind === 'out') keys = keys.reverse();

        let prev = null;
        keys.forEach(k => {
            const row = rows.get(k).sort((a, b) => a.offsetLeft - b.offsetLeft);
            const pts = row.map(center);
            pts.forEach((p, i) => {
                const target = !prev
                    ? { x: c.x + (row.length > 1 ? (i / (row.length - 1) - 0.5) * 80 : 0), y: c.y }
                    : prev.reduce((best, q) => Math.abs(q.x - p.x) < Math.abs(best.x - p.x) ? q : best);
                const delay = (kind === 'in' ? 0 : 1.3) + (n++ * 0.37) % 2.6;
                cable(kind === 'in' ? p : target, kind === 'in' ? target : p, delay);
            });
            prev = pts;
        });
    }

    function draw() {
        const h = hub.getBoundingClientRect();
        if (!h.width || !h.height) return;
        svg.setAttribute('viewBox', `0 0 ${h.width} ${h.height}`);
        svg.replaceChildren();
        n = 0;
        const c = center(core);
        link(ins, 'in', c);
        link(outs, 'out', c);
    }

    draw();
    window.addEventListener('load', draw);
    window.addEventListener('skillhub:redraw', draw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    let t;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 120); });

    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) { hub.classList.add('is-visible'); io.disconnect(); }
        }, { threshold: 0.25 });
        io.observe(hub);
    } else {
        hub.classList.add('is-visible');
    }
})();

const projectCards = document.querySelectorAll('.project__card');
const projectsWrap = document.querySelector('.projects__swiper');
if (projectCards.length > 0 && projectsWrap) {
    if ('IntersectionObserver' in window) {
        const projectObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                projectCards.forEach((card, i) => setTimeout(() => card.classList.add('is-visible'), i * 140));
                projectObserver.disconnect();
            }
        }, { threshold: 0.1 });
        projectObserver.observe(projectsWrap);
    } else {
        projectCards.forEach(card => card.classList.add('is-visible'));
    }
}

/* ============================================================
12. CINEMATIC DSLR SEASON ENGINE (60fps GPU-Optimized)
============================================================ */
;(function () {
    const canvas = document.getElementById('season-canvas');
    if (!canvas) return;

    const ctx    = canvas.getContext('2d', { alpha: true });
    const root   = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 0, H = 0, isMob = false;
    let targetSp = 0, sp = 0, lastSp = -1, time = 0;
    let rafId = null;

    function readScroll() {
        const max = root.scrollHeight - window.innerHeight;
        targetSp = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    }

    function resize() {
        W     = window.innerWidth;
        H     = window.innerHeight;
        isMob = W < 768;
        // 1x buffer for background weather cuts GPU fill load by 4x with zero visible loss
        canvas.width  = W;
        canvas.height = H;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        readScroll();
        lastSp = -1;
    }

    resize();
    sp = targetSp;
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', readScroll, { passive: true });

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const blend3 = (cS, cA, cW, s, a, w, alpha = 1) => {
        const r = Math.round(cS[0] * s + cA[0] * a + cW[0] * w);
        const g = Math.round(cS[1] * s + cA[1] * a + cW[1] * w);
        const b = Math.round(cS[2] * s + cA[2] * a + cW[2] * w);
        return alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
    };

    const swayTrees = [
        { rx: 0.015, scale: 1.35, seed: 1.1 },
        { rx: 0.075, scale: 0.92, seed: 2.7 },
        { rx: 0.925, scale: 0.95, seed: 4.3 },
        { rx: 0.985, scale: 1.40, seed: 5.8 },
    ];

    const motes = Array.from({ length: 18 }, () => {
        const depth = 0.25 + Math.random() * 0.75;
        return { x: Math.random(), y: Math.random(), r: 1.2 + depth * 1.8, vy: -(0.00014 + depth * 0.00022), vx: 0.00008 + Math.random() * 0.00014, phase: Math.random() * Math.PI * 2 };
    });

    const birds = Array.from({ length: 7 }, (_, i) => ({
        x: Math.random() * 1.2, y: 0.11 + (i % 4) * 0.055 + Math.random() * 0.03,
        speed: 0.00032 + Math.random() * 0.00028, wing: Math.random() * Math.PI * 2,
        glide: Math.random() * Math.PI * 2, size: 5 + Math.random() * 4.5, depth: 0.45 + Math.random() * 0.55,
    }));

    const leafColors = ['#e06d24', '#c93b1c', '#e69e28', '#b02b20', '#ebb838'];
    const leaves = Array.from({ length: 20 }, (_, i) => {
        const depth = 0.4 + Math.random() * 0.9;
        return {
            x: Math.random(), y: Math.random(), size: 6 + depth * 7,
            vy: 0.00075 + depth * 0.00095, vx: 0.00032 + depth * 0.00048,
            sway: Math.random() * Math.PI * 2, rot: Math.random() * Math.PI * 2,
            rotS: (Math.random() - 0.5) * 0.036, flip: Math.random() * Math.PI * 2,
            flipS: 0.022 + Math.random() * 0.025, color: leafColors[i % leafColors.length], depth,
        };
    });

    const flakes = Array.from({ length: 58 }, () => {
        const depth = Math.pow(Math.random(), 1.35);
        return { x: Math.random(), y: Math.random(), r: 1.3 + depth * 4.2, vy: 0.00065 + depth * 0.0018, vx: (Math.random() - 0.5) * 0.00035, drift: Math.random() * Math.PI * 2, alpha: 0.35 + depth * 0.55 };
    });

    function drawSunAndRays(sW, aW, wW, isDark) {
        const ox = W * (0.80 - sp * 0.52);
        const oy = Math.max(isMob ? 98 : 118, H * (0.17 + Math.sin(sp * Math.PI) * 0.08));
        const pulse = 1 + Math.sin(time * 0.7) * 0.025;
        const discR = (isMob ? 15 : 22) * pulse;
        const glowR = (isMob ? 130 : 210) * pulse;

        ctx.save();
        ctx.globalCompositeOperation = isDark ? 'screen' : 'source-over';

        const haze = ctx.createRadialGradient(ox, oy, 0, ox, oy, glowR * 1.7);
        haze.addColorStop(0,    blend3([255, 232, 165], [255, 162, 78], [195, 224, 255], sW, aW, wW, isDark ? 0.40 : 0.32));
        haze.addColorStop(0.32, blend3([255, 202, 108], [238, 114, 46], [135, 188, 245], sW, aW, wW, isDark ? 0.16 : 0.14));
        haze.addColorStop(1,    'rgba(0, 0, 0, 0)');
        ctx.fillStyle = haze;
        ctx.beginPath(); ctx.arc(ox, oy, glowR * 1.7, 0, Math.PI * 2); ctx.fill();

        const coronaR = discR * 3.2;
        const discGrad = ctx.createRadialGradient(ox, oy, discR * 0.35, ox, oy, coronaR);
        discGrad.addColorStop(0,    `rgba(255, 254, 248, ${isDark ? 0.98 : 0.95})`);
        discGrad.addColorStop(0.28, blend3([255, 246, 210], [255, 206, 135], [238, 248, 255], sW, aW, wW, isDark ? 0.85 : 0.82));
        discGrad.addColorStop(0.55, blend3([255, 218, 128], [248, 136, 58],  [175, 215, 255], sW, aW, wW, isDark ? 0.32 : 0.28));
        discGrad.addColorStop(1,    'rgba(0, 0, 0, 0)');
        ctx.fillStyle = discGrad;
        ctx.beginPath(); ctx.arc(ox, oy, coronaR, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    function drawSwayingTree(x, scale, bodyCol, snowO, sway, seed) {
        const sc = scale * (isMob ? 0.58 : 1);
        const h  = 195 * sc;
        ctx.save(); ctx.translate(x, H + 12); ctx.rotate(sway);
        ctx.fillStyle = bodyCol;
        ctx.fillRect(-5 * sc, -h * 0.82, 10 * sc, h * 0.85);
        for (let i = 0; i < 7; i++) {
            const frac = i / 6, ty = -h + frac * (h * 0.82), hw = (14 + frac * 54) * sc, drop = (20 + frac * 18) * sc;
            const tipSway = Math.sin(time * 2.0 + seed + i * 0.6) * (2.5 + frac * 3.5);
            ctx.fillStyle = bodyCol;
            ctx.beginPath();
            ctx.moveTo(0, ty);
            ctx.quadraticCurveTo(hw * 0.55, ty + drop * 0.42, hw + tipSway, ty + drop);
            ctx.quadraticCurveTo(hw * 0.35, ty + drop * 0.72, 0, ty + drop * 0.92);
            ctx.quadraticCurveTo(-hw * 0.35, ty + drop * 0.72, -hw + tipSway, ty + drop);
            ctx.quadraticCurveTo(-hw * 0.55, ty + drop * 0.42, 0, ty);
            ctx.closePath(); ctx.fill();

            if (snowO > 0.08) {
                ctx.fillStyle = `rgba(235, 246, 255, ${snowO * (0.45 + (1 - frac) * 0.35)})`;
                ctx.beginPath();
                ctx.moveTo(0, ty);
                ctx.quadraticCurveTo(hw * 0.45, ty + drop * 0.3, hw * 0.75 + tipSway * 0.7, ty + drop * 0.62);
                ctx.quadraticCurveTo(0, ty + drop * 0.35, -hw * 0.75 + tipSway * 0.7, ty + drop * 0.62);
                ctx.quadraticCurveTo(-hw * 0.45, ty + drop * 0.3, 0, ty);
                ctx.closePath(); ctx.fill();
            }
        }
        ctx.restore();
    }

    function drawMapleLeaf(l, alpha) {
        ctx.save();
        ctx.translate(l.x * W, l.y * H);
        ctx.rotate(l.rot);
        ctx.scale(Math.cos(l.flip) * 0.72 + 0.28, 1);
        ctx.globalAlpha = alpha * (0.6 + l.depth * 0.35);
        const s = l.size;
        ctx.fillStyle = l.color;
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.26, -s * 0.38); ctx.lineTo(s * 0.88, -s * 0.42);
        ctx.lineTo(s * 0.46, s * 0.06); ctx.lineTo(s * 0.72, s * 0.52); ctx.lineTo(s * 0.14, s * 0.36);
        ctx.lineTo(0, s * 0.78); ctx.lineTo(-s * 0.14, s * 0.36); ctx.lineTo(-s * 0.72, s * 0.52);
        ctx.lineTo(-s * 0.46, s * 0.06); ctx.lineTo(-s * 0.88, -s * 0.42); ctx.lineTo(-s * 0.26, -s * 0.38);
        ctx.closePath(); ctx.fill();
        ctx.restore();
    }

    function shouldPause() {
        return document.hidden || document.body.classList.contains('is-intro-active');
    }

    function render() {
        if (shouldPause()) {
            rafId = null;
            return;
        }

        sp += (targetSp - sp) * 0.08;
        if (!reduce) time += 0.016;

        const sW = clamp(1 - (sp - 0.18) / 0.24, 0, 1);
        const wW = clamp((sp - 0.58) / 0.24, 0, 1);
        const aW = clamp(1 - sW - wW, 0, 1);

        // CRITICAL FIX: Update root CSS variables ONLY when scroll actually changes
        if (Math.abs(sp - lastSp) > 0.0004) {
            lastSp = sp;
            root.style.setProperty('--sp', sp.toFixed(4));
            root.style.setProperty('--summer-o', sW.toFixed(3));
            root.style.setProperty('--autumn-o', aW.toFixed(3));
            root.style.setProperty('--winter-o', wW.toFixed(3));
        }

        ctx.clearRect(0, 0, W, H);
        const isDark = root.getAttribute('data-theme') === 'dark';
        const gust   = reduce ? 0 : (Math.sin(time * 0.48) * 0.55 + Math.sin(time * 1.15) * 0.25);

        drawSunAndRays(sW, aW, wW, isDark);

        if (isDark) {
            const treeCol = blend3([14, 24, 15], [32, 16, 10], [16, 28, 44], sW, aW, wW, 0.82);
            swayTrees.forEach(tr => drawSwayingTree(tr.rx * W, tr.scale, treeCol, wW, reduce ? 0 : Math.sin(time * 1.3 + tr.seed) * 0.028 + gust * 0.018, tr.seed));
        }

        if (reduce) {
            rafId = null;
            return;
        }

        if (sW > 0.02) {
            ctx.fillStyle = isDark ? '#ffeaa5' : '#da981c';
            for (let i = 0; i < (isMob ? 10 : motes.length); i++) {
                const m = motes[i];
                m.phase += 0.026; m.y += m.vy; m.x += m.vx + Math.sin(m.phase) * 0.00022;
                if (m.y < -0.03) { m.y = 1.03; m.x = Math.random(); }
                if (m.x > 1.03) m.x = -0.03;
                ctx.globalAlpha = sW * (0.35 + 0.5 * Math.sin(m.phase));
                ctx.beginPath();
                ctx.arc(m.x * W, m.y * H, m.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        const birdO = clamp(sW + aW * 0.45, 0, 1);
        if (birdO > 0.03) {
            ctx.lineCap = 'round';
            for (let i = 0; i < (isMob ? 4 : birds.length); i++) {
                const b = birds[i];
                b.x = (b.x + b.speed) % 1.24; b.wing += 0.11 + b.depth * 0.03; b.glide += 0.018;
                const bx = (b.x - 0.12) * W, by = b.y * H + Math.sin(b.glide) * 8;
                const flap = Math.sin(b.wing) * b.size * 0.52 * (Math.sin(b.glide) > 0.35 ? 0.22 : 1);
                ctx.strokeStyle = isDark ? `rgba(255, 224, 175, ${birdO * b.depth * 0.68})` : `rgba(34, 26, 18, ${birdO * b.depth * 0.65})`;
                ctx.lineWidth = 1.4 + b.depth * 0.8;
                ctx.beginPath();
                ctx.moveTo(bx - b.size, by + flap);
                ctx.quadraticCurveTo(bx - b.size * 0.38, by - b.size * 0.45, bx, by);
                ctx.quadraticCurveTo(bx + b.size * 0.38, by - b.size * 0.45, bx + b.size, by + flap);
                ctx.stroke();
            }
        }

        if (aW > 0.02) {
            for (let i = 0; i < (isMob ? 10 : leaves.length); i++) {
                const l = leaves[i];
                l.sway += 0.024; l.rot += l.rotS + gust * 0.01; l.flip += l.flipS;
                l.y += l.vy; l.x += l.vx + gust * 0.00065 + Math.sin(l.sway) * 0.00075;
                if (l.y > 1.05) { l.y = -0.05; l.x = Math.random(); }
                if (l.x > 1.05) l.x = -0.05;
                if (l.x < -0.05) l.x = 1.05;
                drawMapleLeaf(l, aW);
            }
        }

        if (wW > 0.02) {
            ctx.fillStyle = isDark ? '#eef7ff' : '#7ab2e3';
            for (let i = 0; i < (isMob ? 28 : flakes.length); i++) {
                const f = flakes[i];
                f.drift += 0.016; f.y += f.vy; f.x += f.vx + gust * 0.00055 + Math.sin(f.drift) * 0.0004;
                if (f.y > 1.03) { f.y = -0.03; f.x = Math.random(); }
                if (f.x < -0.03) f.x = 1.03;
                if (f.x > 1.03) f.x = -0.03;
                ctx.globalAlpha = wW * f.alpha;
                ctx.beginPath();
                ctx.arc(f.x * W, f.y * H, f.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        rafId = requestAnimationFrame(render);
    }

    function ensureRunning() {
        if (!rafId && !shouldPause()) {
            rafId = requestAnimationFrame(render);
        }
    }

    document.addEventListener('visibilitychange', ensureRunning);
    window.addEventListener('resize', ensureRunning);
    if (typeof MutationObserver !== 'undefined') {
        new MutationObserver(ensureRunning).observe(document.body, {
            attributes: true,
            attributeFilter: ['class']
        });
    }

    ensureRunning();
})();

/* ============================================================
13. GITHUB CONTRIBUTIONS & ACTIVITY ENGINE (Cached + Never Stuck)
============================================================ */
;(function () {
    const sec = document.getElementById('activity');
    if (!sec) return;

    const USER      = 'SanjeevKumar2005';
    const CACHE_KEY = 'sk_gh_cache_v2';
    const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

    const elAvatar    = document.getElementById('gh-avatar');
    const elName      = document.getElementById('gh-name');
    const elBio       = document.getElementById('gh-bio');
    const elLoc       = document.getElementById('gh-location');
    const elRepos     = document.getElementById('gh-repos');
    const elFollowers = document.getElementById('gh-followers');
    const elContribs  = document.getElementById('gh-contribs');
    const elRefresh   = document.getElementById('gh-refresh-btn');
    const elEvents    = document.getElementById('gh-events-list');
    const elReposList = document.getElementById('gh-repos-list');
    const elHabitGrid = document.getElementById('gh-habit-grid');
    const elHabitSub  = document.getElementById('gh-habit-sub');
    const filterBtns  = document.querySelectorAll('.gh-filter');
    const cntAll      = document.getElementById('cnt-all');
    const cntPush     = document.getElementById('cnt-push');
    const cntCreate   = document.getElementById('cnt-create');
    const cntOther    = document.getElementById('cnt-other');

    const langColors = {
        JavaScript: '#f1e05a', Python: '#3572A5', HTML: '#e34c26',
        CSS: '#7b5ea7', Java: '#b07219', 'C++': '#f34b7d',
        PHP: '#4F5D95', TypeScript: '#3178c6', 'Jupyter Notebook': '#DA5B0B'
    };

    const fallbackRepos = [
        {
            name: 'Amazon-Sales-Analysis-PowerBI',
            html_url: `https://github.com/${USER}/Amazon-Sales-Analysis-PowerBI`,
            description: 'Power BI executive dashboard & Python ETL analyzing 89,000+ Amazon sales records.',
            language: 'Python',
            stargazers_count: 0,
            pushed_at: '2026-03-20T10:00:00Z'
        },
        {
            name: 'PG-Life-Project',
            html_url: `https://github.com/${USER}/PG-Life-Project`,
            description: 'Full-stack web application helping students find and book affordable PG accommodations.',
            language: 'PHP',
            stargazers_count: 0,
            pushed_at: '2025-07-15T10:00:00Z'
        }
    ];

    let allEvents = [], currentFilter = 'all';

    const esc = s => String(s || '').replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));

    function timeAgo(iso) {
        if (!iso) return 'recent';
        const d = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
        if (d < 60) return `${d}s ago`;
        if (d < 3600) return `${Math.floor(d / 60)}m ago`;
        if (d < 86400) return `${Math.floor(d / 3600)}h ago`;
        const days = Math.floor(d / 86400);
        if (days < 30) return `${days}d ago`;
        const mos = Math.floor(days / 30);
        return mos < 12 ? `${mos}mo ago` : `${Math.floor(mos / 12)}y ago`;
    }

    const classify = ev => ev.type === 'PushEvent' ? 'push' : ev.type === 'CreateEvent' ? 'create' : 'other';

    function renderProfile(u) {
        if (!u) return;
        if (u.avatar_url && elAvatar) elAvatar.src = u.avatar_url;
        if (u.name && elName) elName.textContent = u.name;
        if (u.bio && elBio) elBio.textContent = u.bio;
        if (u.location && elLoc) elLoc.innerHTML = `<i class="ri-map-pin-line"></i> ${esc(u.location)}`;
        if (elRepos && u.public_repos != null) elRepos.textContent = u.public_repos;
        if (elFollowers && u.followers != null) elFollowers.textContent = u.followers;
    }

    function renderRepos(repos) {
        if (!elReposList) return;
        const list = Array.isArray(repos) && repos.length ? repos.slice(0, 4) : fallbackRepos;
        elReposList.innerHTML = list.map(r => {
            const col = langColors[r.language] || '#caa34e';
            return `<a href="${esc(r.html_url)}" target="_blank" rel="noopener" class="gh-repo-card"><div class="gh-repo__top"><span class="gh-repo__name"><i class="ri-book-2-line"></i> ${esc(r.name)}</span><i class="ri-external-link-line gh-repo__ext"></i></div><p class="gh-repo__desc">${esc(r.description || 'Open-source project repository on GitHub.')}</p><div class="gh-repo__foot"><span class="gh-repo__lang">${r.language ? `<i class="gh-lang-dot" style="background:${col}"></i>${esc(r.language)}` : 'Code'}</span><span class="gh-repo__meta"><span><i class="ri-star-line"></i> ${r.stargazers_count || 0}</span><span><i class="ri-time-line"></i> ${timeAgo(r.pushed_at || r.updated_at)}</span></span></div></a>`;
        }).join('');
    }

    function renderEventCard(ev) {
        const repoFull = ev.repo?.name || `${USER}/repo`;
        const repoShort = repoFull.includes('/') ? repoFull.split('/')[1] : repoFull;
        const repoUrl = `https://github.com/${repoFull}`;
        let icon = 'ri-git-commit-line', badge = 'ACTIVITY', commitsHtml = '';
        let headline = `Updated <a href="${esc(repoUrl)}" target="_blank" rel="noopener" class="gh-event__repo">${esc(repoShort)}</a>`;

        if (ev.type === 'PushEvent') {
            badge = 'CODE PUSH';
            const branch = (ev.payload?.ref || 'refs/heads/main').replace('refs/heads/', '');
            headline = `Pushed to <span class="gh-event__branch"><i class="ri-git-branch-line"></i>${esc(branch)}</span> at <a href="${esc(repoUrl)}" target="_blank" rel="noopener" class="gh-event__repo">${esc(repoShort)}</a>`;
            const commits = ev.payload?.commits || [];
            if (commits.length > 0) {
                const shown = commits.slice(0, 2).map(c => `<li>${esc((c.message || '').split('\n')[0])}</li>`).join('');
                const extra = commits.length > 2 ? `<li class="gh-event__more">+${commits.length - 2} more commit${commits.length - 2 > 1 ? 's' : ''}</li>` : '';
                commitsHtml = `<ul class="gh-event__commits">${shown}${extra}</ul>`;
            } else if (ev.payload?.head) {
                commitsHtml = `<ul class="gh-event__commits"><li>Pushed commit ${esc(ev.payload.head.slice(0, 7))} to ${esc(branch)} in ${esc(repoShort)}</li></ul>`;
            }
        } else if (ev.type === 'CreateEvent') {
            icon = 'ri-add-circle-line'; badge = 'CREATED';
            const refType = ev.payload?.ref_type || 'repository';
            const refName = ev.payload?.ref ? ` <span class="gh-event__branch">${esc(ev.payload.ref)}</span> in` : '';
            headline = `Created ${esc(refType)}${refName} <a href="${esc(repoUrl)}" target="_blank" rel="noopener" class="gh-event__repo">${esc(repoShort)}</a>`;
        } else if (ev.type === 'WatchEvent') {
            icon = 'ri-star-line'; badge = 'STARRED';
            headline = `Starred <a href="${esc(repoUrl)}" target="_blank" rel="noopener" class="gh-event__repo">${esc(repoFull)}</a>`;
        } else if (ev.type === 'ForkEvent') {
            icon = 'ri-git-fork-line'; badge = 'FORKED';
            headline = `Forked <a href="${esc(repoUrl)}" target="_blank" rel="noopener" class="gh-event__repo">${esc(repoFull)}</a>`;
        } else if (ev.type === 'PullRequestEvent') {
            icon = 'ri-git-pull-request-line'; badge = 'PULL REQUEST';
            const act = ev.payload?.action || 'updated';
            headline = `${esc(act.charAt(0).toUpperCase() + act.slice(1))} PR in <a href="${esc(repoUrl)}" target="_blank" rel="noopener" class="gh-event__repo">${esc(repoShort)}</a>`;
        }

        return `<article class="gh-event-card"><div class="gh-event__icon"><i class="${icon}"></i></div><div class="gh-event__body"><div class="gh-event__top"><span class="gh-event__badge">${badge}</span><span class="gh-event__time">${timeAgo(ev.created_at)}</span></div><p class="gh-event__headline">${headline}</p>${commitsHtml}</div></article>`;
    }

    function applyEvents(events, rateLimited = false) {
        allEvents = Array.isArray(events) ? events : [];
        const pC = allEvents.filter(e => classify(e) === 'push').length;
        const cC = allEvents.filter(e => classify(e) === 'create').length;
        if (cntAll) cntAll.textContent = allEvents.length;
        if (cntPush) cntPush.textContent = pC;
        if (cntCreate) cntCreate.textContent = cC;
        if (cntOther) cntOther.textContent = allEvents.length - pC - cC;
        renderEvents(rateLimited);
    }

    function renderEvents(rateLimited = false) {
        if (!elEvents) return;
        const visible = (currentFilter === 'all' ? allEvents : allEvents.filter(ev => classify(ev) === currentFilter)).slice(0, 6);
        if (visible.length) {
            elEvents.innerHTML = visible.map(renderEventCard).join('');
        } else if (rateLimited) {
            elEvents.innerHTML = `<div class="gh-empty">GitHub API hourly limit reached (60/hr). <a href="https://github.com/${USER}" target="_blank" rel="noopener" class="gh-event__repo">View live commits on GitHub</a> or refresh in a few minutes.</div>`;
        } else {
            elEvents.innerHTML = '<div class="gh-empty">No recent public activity in this category.</div>';
        }
    }

    function renderContribs(days) {
        if (!Array.isArray(days) || !days.length) return;
        const total = days.reduce((s, d) => s + (d.count || 0), 0);
        if (elContribs) elContribs.textContent = total.toLocaleString('en-IN');
        if (elHabitSub) elHabitSub.textContent = `${total} contributions in the last year · Last 6 weeks shown`;
        if (elHabitGrid) {
            elHabitGrid.innerHTML = days.slice(-42)
                .map(d => `<span class="gh-habit-cell" data-level="${d.level ?? 0}" title="${d.count} contribution${d.count === 1 ? '' : 's'} on ${d.date}"></span>`)
                .join('');
        }
    }

    function readCache() {
        try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch { return null; }
    }

    function writeCache(payload) {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), ...payload })); } catch {}
    }

    filterBtns.forEach(btn => btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderEvents(false);
    }));

    async function loadAllGitHub(force = false) {
        const cached = readCache();
        if (!force && cached && (Date.now() - cached.ts) < CACHE_TTL) {
            renderProfile(cached.user);
            renderRepos(cached.repos);
            applyEvents(cached.events, false);
            if (cached.days) renderContribs(cached.days);
            return;
        }

        if (elRefresh) elRefresh.classList.add('is-spinning');
        let userData = cached?.user || null;
        let reposData = cached?.repos || null;
        let eventsData = cached?.events || null;
        let daysData = cached?.days || null;
        let rateLimited = false;

        try {
            const [uRes, rRes, eRes] = await Promise.all([
                fetch(`https://api.github.com/users/${USER}`),
                fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=12`),
                fetch(`https://api.github.com/users/${USER}/events/public?per_page=30`)
            ]);

            if (uRes.ok) userData = await uRes.json();
            if (rRes.ok) reposData = await rRes.json();
            if (eRes.ok) eventsData = await eRes.json();
            if (uRes.status === 403 || rRes.status === 403 || eRes.status === 403) rateLimited = true;
        } catch (err) {
            rateLimited = true;
        }

        // Always update UI so skeletons never get stuck
        renderProfile(userData);
        renderRepos(reposData);
        applyEvents(eventsData || [], rateLimited && !(eventsData && eventsData.length));

        try {
            const cRes = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`);
            if (!cRes.ok) throw new Error();
            daysData = (await cRes.json()).contributions || [];
            renderContribs(daysData);
        } catch (err) {
            if (daysData) renderContribs(daysData);
            else {
                if (elContribs && elContribs.textContent === '--') elContribs.textContent = 'Live';
                if (elHabitGrid) {
                    elHabitGrid.style.display = 'block';
                    elHabitGrid.innerHTML = `<img src="https://ghchart.rshah.org/22c55e/${USER}" alt="GitHub Contributions" style="width:100%;border-radius:6px;" />`;
                }
            }
        } finally {
            if (userData || reposData || eventsData || daysData) {
                writeCache({ user: userData, repos: reposData, events: eventsData, days: daysData });
            }
            if (elRefresh) setTimeout(() => elRefresh.classList.remove('is-spinning'), 450);
        }
    }

    if (elRefresh) elRefresh.addEventListener('click', () => loadAllGitHub(true));
    loadAllGitHub(false);
})();

/* ============================================================
14. AGENTIC AI CONCIERGE v3 — DEEP CONTROL + CALL + SMART PING
============================================================ */
;(function () {
    const API_BASE    = PORTFOLIO_API_BASE;
    const EMAIL_ADDR  = 'sanjeevksingh.dev@gmail.com';
    const island      = document.getElementById('ai-island');
    const panel       = document.getElementById('ai-island-panel');
    const orbEl       = island ? island.querySelector('.ai-island__orb') : null;
    const toggleBtn   = document.getElementById('ai-island-toggle');
    const closeBtn    = document.getElementById('ai-island-close');
    const voiceBtn    = document.getElementById('ai-voice-toggle');
    const voiceIcon   = document.getElementById('ai-voice-icon');
    const micBtn      = document.getElementById('ai-mic-btn');
    const seasonBtn   = document.getElementById('ai-pill-season');
    const seasonIcon  = document.getElementById('ai-season-icon');
    const seasonLabel = document.getElementById('ai-season-label');
    const statusEl    = document.getElementById('ai-backend-status');
    const viewsEl     = document.getElementById('live-views');
    const clapsEl     = document.getElementById('live-claps');
    const clapBtn     = document.getElementById('live-clap-btn');
    const tabs        = document.querySelectorAll('.ai-tab');
    const paneChat    = document.getElementById('ai-pane-chat');
    const panePing    = document.getElementById('ai-pane-ping');
    const form        = document.getElementById('ai-island-form');
    const input       = document.getElementById('ai-island-input');
    const sendBtn     = document.getElementById('ai-send-btn');
    const pingForm    = document.getElementById('ai-ping-form');
    const pingName    = document.getElementById('ping-name');
    const pingEmail   = document.getElementById('ping-email');
    const pingMsg     = document.getElementById('ping-msg');
    const pingStatus  = document.getElementById('ping-status');
    const pingBtn     = document.getElementById('ping-submit-btn');

    if (!island || !toggleBtn || !paneChat) return;

    /* ----------------------------------------------------------
    A. MULTI-TURN AGENTIC UI + PERSONA MODE + LIVE CALL BAR
    ---------------------------------------------------------- */
    Array.from(paneChat.children).forEach(child => {
        if (child !== form) child.style.display = 'none';
    });

    const oldLangBtn = document.getElementById('ai-mic-lang');
    if (oldLangBtn) oldLangBtn.remove();
    if (input) input.placeholder = 'Ask anything or give a command (e.g. "Message Sanjeev...")...';

    const SESSION_KEY = 'sk_ai_thread_v3';
    const PERSONA_KEY = 'sk_ai_persona_v3';
    let personaMode   = sessionStorage.getItem(PERSONA_KEY) === 'tech' ? 'tech' : 'recruiter';
    let sessionLog    = [];
    let callMode      = false;
    let callTimer     = null;

    const agentBar = document.createElement('div');
    agentBar.className = 'ai-agent-bar';
    agentBar.innerHTML = `
        <span class="ai-agent-bar__badge"><i></i>AGENTIC AI · HERO</span>
        <div class="ai-agent-bar__tools">
            <button type="button" class="ai-mini-btn ai-mini-btn--call" id="ai-call-btn" title="Hands-Free Live Voice Call">
                <i class="ri-phone-line"></i> Call
            </button>
            <button type="button" class="ai-mini-btn ai-mini-btn--stop" id="ai-stop-voice" title="Stop speaking">
                <i class="ri-stop-circle-line"></i> Stop
            </button>
            <button type="button" class="ai-mini-btn" id="ai-copy-email" title="Copy Sanjeev's Email">
                <i class="ri-mail-line"></i> Email
            </button>
            <button type="button" class="ai-mini-btn" id="ai-clear-chat" title="Clear conversation">
                <i class="ri-delete-bin-6-line"></i> Clear
            </button>
        </div>
    `;

    const modeBar = document.createElement('div');
    modeBar.className = 'ai-mode-bar';
    modeBar.innerHTML = `
        <button type="button" class="ai-mode-btn ${personaMode === 'recruiter' ? 'is-active' : ''}" data-mode="recruiter">
            <i class="ri-briefcase-4-line"></i> Recruiter Mode
        </button>
        <button type="button" class="ai-mode-btn ${personaMode === 'tech' ? 'is-active' : ''}" data-mode="tech">
            <i class="ri-code-s-slash-line"></i> Tech Deep-Dive
        </button>
    `;

    const threadEl = document.createElement('div');
    threadEl.className = 'ai-thread';
    threadEl.id = 'ai-chat-thread';

    const dynChipsEl = document.createElement('div');
    dynChipsEl.className = 'ai-dyn-chips';
    dynChipsEl.id = 'ai-dyn-chips';

    paneChat.insertBefore(agentBar, form);
    paneChat.insertBefore(modeBar, form);
    paneChat.insertBefore(threadEl, form);
    paneChat.insertBefore(dynChipsEl, form);

    const callBtn      = document.getElementById('ai-call-btn');
    const stopVoiceBtn = document.getElementById('ai-stop-voice');
    const copyEmailBtn = document.getElementById('ai-copy-email');
    const clearChatBtn = document.getElementById('ai-clear-chat');
    const modeBtns     = modeBar.querySelectorAll('.ai-mode-btn');

    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            personaMode = btn.dataset.mode === 'tech' ? 'tech' : 'recruiter';
            sessionStorage.setItem(PERSONA_KEY, personaMode);
            modeBtns.forEach(b => b.classList.toggle('is-active', b.dataset.mode === personaMode));
            if (statusEl) {
                statusEl.textContent = personaMode === 'tech'
                    ? 'Tech Deep-Dive · Architecture Focus'
                    : 'Recruiter Mode · Hiring & Impact Focus';
            }
            if (personaMode === 'tech') {
                renderDynamicChips(['Portfolio Architecture', '3D Skills Core Math', 'Backend Security Stack']);
            } else {
                renderDynamicChips(['Why hire Sanjeev?', 'Check JD fit for AI/ML Intern', 'Draft recruiter message']);
            }
        });
    });


    /* ----------------------------------------------------------
    B. SWEET ENGLISH VOICE SYNTHESIS + HANDS-FREE LIVE CALL
    ---------------------------------------------------------- */
    const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
    let voiceEnabled = localStorage.getItem('sk_ai_voice') !== 'off';
    let cachedVoices = [];
    let chatHistory  = [];
    let activeStreamJob = 0;

    function loadVoices() { if (synth) cachedVoices = synth.getVoices() || []; }
    if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

    function pickEnglishVoice() {
        if (!cachedVoices.length) loadVoices();
        const preferred = [
            v => /neerja/i.test(v.name) && /natural|online/i.test(v.name),
            v => /aria|jenny|sonia|ava/i.test(v.name) && /natural|online/i.test(v.name),
            v => /google uk english female/i.test(v.name),
            v => /neerja|heera|veena|samantha|karen|moira/i.test(v.name),
            v => /en[-_]IN/i.test(v.lang) && /female|google|natural/i.test(v.name),
            v => /en[-_]IN/i.test(v.lang),
            v => /^en/i.test(v.lang) && /female|zira|google|natural/i.test(v.name),
            v => /^en/i.test(v.lang)
        ];
        for (const match of preferred) {
            const found = cachedVoices.find(match);
            if (found) return found;
        }
        return null;
    }

    function prepareSweetSpeech(rawText) {
        return String(rawText || '')
            .replace(/https?:\/\/\S+/g, '')
            .replace(/[*#_`~•]/g, '')
            .replace(/\bB\.?\s*Tech\s+CSE\b/gi, 'B Tech in Computer Science')
            .replace(/\bB\.?\s*Tech\b/gi, 'B Tech')
            .replace(/\bCSE\b/g, 'Computer Science')
            .replace(/\bAI\s*\/\s*ML\b/gi, 'AI and Machine Learning')
            .replace(/\bHTML\s*\/\s*CSS\b/gi, 'HTML and CSS')
            .replace(/\bNode\.js\b/gi, 'Node J S')
            .replace(/C\+\+/g, 'C plus plus')
            .replace(/\bDSA\b/g, 'Data Structures and Algorithms')
            .replace(/\b(\d{4})\s*[–—-]\s*(\d{4})\b/g, '$1 to $2 batch')
            .replace(/\(([^)]+)\)/g, ', $1,')
            .replace(/[—–|]/g, ', ')
            .replace(/\n+/g, '. ')
            .replace(/\s*,\s*,+/g, ',')
            .replace(/\.\s*\.+/g, '.')
            .replace(/\s+/g, ' ')
            .trim();
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null, isListening = false;

    function setCallMode(on) {
        callMode = Boolean(on);
        clearTimeout(callTimer);
        if (callBtn) {
            callBtn.classList.toggle('is-calling', callMode);
            callBtn.innerHTML = callMode
                ? '<i class="ri-phone-off-line"></i> End'
                : '<i class="ri-phone-line"></i> Call';
            callBtn.title = callMode ? 'End Hands-Free Voice Call' : 'Start Hands-Free Live Voice Call';
        }
        if (!callMode) {
            if (isListening && recognition) { try { recognition.stop(); } catch (e) {} }
            if (input) input.placeholder = 'Ask anything or give a command...';
            return;
        }
        if (!voiceEnabled) {
            voiceEnabled = true;
            localStorage.setItem('sk_ai_voice', 'on');
            syncVoiceUI();
        }
        stopSpeaking(false);
        if (recognition && !isListening) {
            try { recognition.start(); } catch (e) {}
        }
    }

    function stopSpeaking(endCall = false) {
        clearTimeout(callTimer);
        if (synth) synth.cancel();
        if (orbEl) orbEl.classList.remove('is-speaking');
        if (stopVoiceBtn) stopVoiceBtn.classList.remove('is-live');
        if (endCall && callMode) setCallMode(false);
    }

    function speakText(rawText) {
        if (!synth || !voiceEnabled || !rawText) return;
        stopSpeaking(false);
        const clean = prepareSweetSpeech(rawText);
        if (!clean) return;
        const utter = new SpeechSynthesisUtterance(clean);
        const voice = pickEnglishVoice();
        if (voice) { utter.voice = voice; utter.lang = voice.lang; }
        else { utter.lang = 'en-IN'; }
        utter.rate  = 0.95;
        utter.pitch = 1.07;
        utter.onstart = () => {
            if (orbEl) orbEl.classList.add('is-speaking');
            if (stopVoiceBtn) stopVoiceBtn.classList.add('is-live');
        };
        utter.onend = () => {
            if (orbEl) orbEl.classList.remove('is-speaking');
            if (stopVoiceBtn) stopVoiceBtn.classList.remove('is-live');
            if (callMode && island.classList.contains('is-open') && recognition && !isListening) {
                callTimer = setTimeout(() => {
                    if (callMode && island.classList.contains('is-open') && !isListening) {
                        try { recognition.start(); } catch (e) {}
                    }
                }, 480);
            }
        };
        utter.onerror = () => {
            if (orbEl) orbEl.classList.remove('is-speaking');
            if (stopVoiceBtn) stopVoiceBtn.classList.remove('is-live');
        };
        synth.speak(utter);
    }

    function syncVoiceUI() {
        if (!voiceBtn || !voiceIcon) return;
        voiceBtn.classList.toggle('is-muted', !voiceEnabled);
        voiceIcon.className = voiceEnabled ? 'ri-volume-up-line' : 'ri-volume-mute-line';
        voiceBtn.title = voiceEnabled ? 'Voice ON (Click to mute)' : 'Voice Muted (Click to unmute)';
    }
    syncVoiceUI();

    if (voiceBtn) {
        voiceBtn.addEventListener('click', () => {
            voiceEnabled = !voiceEnabled;
            localStorage.setItem('sk_ai_voice', voiceEnabled ? 'on' : 'off');
            syncVoiceUI();
            if (!voiceEnabled) stopSpeaking(true);
            else speakText('Voice assistant enabled. How can I help you explore Sanjeev’s portfolio?');
        });
    }
    if (stopVoiceBtn) stopVoiceBtn.addEventListener('click', () => stopSpeaking(true));
    window.addEventListener('beforeunload', () => stopSpeaking(true));

    if (!SpeechRec && callBtn) callBtn.style.display = 'none';
    if (callBtn && SpeechRec) {
        callBtn.addEventListener('click', () => setCallMode(!callMode));
    }

    if (micBtn) {
        if (!SpeechRec) {
            micBtn.style.display = 'none';
        } else {
            recognition = new SpeechRec();
            recognition.lang = 'en-IN';
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;
            recognition.onstart = () => {
                isListening = true;
                stopSpeaking(false);
                micBtn.classList.add('is-listening');
                if (input) input.placeholder = callMode ? 'Live Call ON · Speak now...' : 'Listening... speak in English';
            };
            recognition.onresult = (e) => {
                const spoken = e.results?.[0]?.[0]?.transcript?.trim();
                if (spoken) { askAgent(spoken); if (input) input.value = ''; }
            };
            recognition.onerror = (e) => {
                isListening = false;
                micBtn.classList.remove('is-listening');
                if (callMode && (e.error === 'no-speech' || e.error === 'not-allowed' || e.error === 'service-not-allowed')) {
                    setCallMode(false);
                    if (input) input.placeholder = e.error === 'no-speech' ? 'Call paused (no speech). Click Call to resume.' : 'Mic permission blocked.';
                } else if (input) {
                    input.placeholder = 'Ask anything or give a command...';
                }
            };
            recognition.onend = () => {
                isListening = false;
                micBtn.classList.remove('is-listening');
                if (!callMode && input) input.placeholder = 'Ask anything or give a command...';
            };
            micBtn.addEventListener('click', () => {
                if (isListening) recognition.stop();
                else recognition.start();
            });
        }
    }

    /* ----------------------------------------------------------
    C. SAFE FORMATTING + PAGE CONTEXT + DEEP UI EXECUTOR
    ---------------------------------------------------------- */
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatMarkdown(raw) {
        const safe = escapeHtml(raw);
        const lines = safe.split('\n');
        return lines.map(line => {
            const styled = line
                .replace(/`([^`]+)`/g, '<code>$1</code>')
                .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*\*/g, '');
            if (/^\s*[-*•]\s+/.test(styled)) {
                return `<span class="ai-li">• ${styled.replace(/^\s*[-*•]\s+/, '')}</span>`;
            }
            return styled;
        }).join('<br>');
    }

    const sectionLabels = {
        home: 'Hero', about: 'About', skills: '3D Skills', projects: 'Projects',
        experience: 'Internships', education: 'Education', certifications: 'Certificates',
        activity: 'GitHub', suite: 'Recruiter Lab', contact: 'Contact'
    };

    function getCurrentSection() {
        const secs = document.querySelectorAll('section[id]');
        let activeId = 'home';
        const marker = window.innerHeight * 0.42;
        secs.forEach(sec => {
            const r = sec.getBoundingClientRect();
            if (r.top <= marker && r.bottom >= 100) activeId = sec.id;
        });
        return activeId;
    }

    function syncContextBadge() {

        const badge = agentBar.querySelector('.ai-agent-bar__badge');
        if (!badge) return;
        const secId = getCurrentSection();
        const label = (sectionLabels[secId] || secId).toUpperCase();
        badge.innerHTML = `<i></i>AGENTIC AI · ${escapeHtml(label)}`;
    }
    window.addEventListener('scroll', syncContextBadge, { passive: true });
    syncContextBadge();

        /* --- Step 4A: Proactive Section Whisper Nudges --- */
    const whisperPrompts = {
        skills: {
            label: 'Filter 3D Core by AI/ML or Full-Stack?',
            query: 'Highlight AI Skills'
        },
        projects: {
            label: 'Inspect Amazon Sales 89k+ ETL architecture?',
            query: 'Amazon Sales Architecture'
        },
        experience: {
            label: 'See IBM & Microsoft internship highlights?',
            query: 'Tell me about Sanjeev internships'
        },
        suite: {
            label: 'Generate a 1-click Recruiter Hiring Pitch?',
            query: 'Generate recruiter hiring pitch'
        }
    };

    const whisperEl = document.createElement('div');
    whisperEl.className = 'ai-whisper';
    whisperEl.innerHTML = `
        <button type="button" class="ai-whisper__btn" id="ai-whisper-trigger">
            <i class="ri-sparkling-2-line"></i>
            <span id="ai-whisper-text"></span>
        </button>
        <button type="button" class="ai-whisper__close" id="ai-whisper-close" title="Dismiss">
            <i class="ri-close-line"></i>
        </button>
    `;
    island.appendChild(whisperEl);

        const whisperTrigger    = document.getElementById('ai-whisper-trigger');
    const whisperTextEl     = document.getElementById('ai-whisper-text');
    const whisperCloseEl    = document.getElementById('ai-whisper-close');
    const dismissedWhispers = new Set();
    let lastWhisperSec      = '';
    let whisperTimer        = null;
    let activeWhisperQ      = '';

    function hideWhisper() {
        clearTimeout(whisperTimer);
        whisperEl.classList.remove('is-visible');
    }

    if (whisperCloseEl) {
        whisperCloseEl.addEventListener('click', () => {
            const cur = getCurrentSection();
            if (cur) dismissedWhispers.add(cur);
            hideWhisper();
        });
    }
    if (whisperTrigger) {
        whisperTrigger.addEventListener('click', () => {
            const q = activeWhisperQ;
            hideWhisper();
            if (q) {
                setOpen(true);
                askAgent(q);
            }
        });
    }

    function scheduleSectionWhisper() {
        if (island.classList.contains('is-open')) return;
        const sec = getCurrentSection();
        if (sec !== lastWhisperSec) {
            lastWhisperSec = '';
        }
        const cfg = whisperPrompts[sec];
        if (!cfg || dismissedWhispers.has(sec) || lastWhisperSec === sec) return;

        clearTimeout(whisperTimer);
        whisperTimer = setTimeout(() => {
            if (island.classList.contains('is-open') || getCurrentSection() !== sec) return;
            lastWhisperSec = sec;
            activeWhisperQ = cfg.query;
            if (whisperTextEl) whisperTextEl.textContent = cfg.label;
            whisperEl.classList.add('is-visible');
            setTimeout(() => whisperEl.classList.remove('is-visible'), 7500);
        }, 1800);
    }
    window.addEventListener('scroll', scheduleSectionWhisper, { passive: true });



    function scrollToSeason(target) {
        const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const cur = (seasonLabel?.textContent || 'Summer').toLowerCase();
        const next = target === 'cycle'
            ? (cur === 'summer' ? 'autumn' : cur === 'autumn' ? 'winter' : 'summer')
            : target;
        const ratio = next === 'autumn' ? 0.48 : next === 'winter' ? 0.88 : 0;
        window.scrollTo({ top: Math.round(max * ratio), behavior: 'smooth' });
        return next.charAt(0).toUpperCase() + next.slice(1);
    }

    function executeUiCommand(cmd) {
        if (!cmd || typeof cmd !== 'string') return null;
        const colonIdx = cmd.indexOf(':');
        if (colonIdx === -1) return null;
        const type   = cmd.slice(0, colonIdx).toLowerCase().trim();
        const rawVal = cmd.slice(colonIdx + 1).trim();
        const val    = rawVal.toLowerCase();

        if (type === 'scroll' && val) {
            const target = document.getElementById(val);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                if (window.innerWidth < 600) setTimeout(() => setOpen(false), 900);
                return `Navigated to ${sectionLabels[val] || val}`;
            }
        }

        if (type === 'theme') {
            const root = document.documentElement;
            const cur  = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            const want = val === 'toggle' ? (cur === 'dark' ? 'light' : 'dark') : val;
            if (want !== cur) {
                const btn = document.getElementById('theme-toggle') || document.querySelector('.theme-toggle');
                if (btn) btn.click();
                else root.setAttribute('data-theme', want);
            }
            return `Theme switched to ${want === 'dark' ? 'Dark' : 'Light'} Mode`;
        }

        if (type === 'season') {
            const sName = scrollToSeason(val || 'cycle');
            return `Season set to ${sName}`;
        }

        if (type === 'resume') {
            const cv = document.querySelector('a[href*="Resume"], a[href*="resume"], a[download]');
            if (cv) cv.click();
            return 'Resume download started';
        }

        if (type === 'copy' && val === 'email') {
            if (navigator.clipboard) navigator.clipboard.writeText(EMAIL_ADDR).catch(() => {});
            return `Copied ${EMAIL_ADDR}`;
        }

        if (type === 'tab' && val === 'ping') {
            setTimeout(() => switchTab('ping'), 650);
            return 'Opened Quick Ping form';
        }

        /* --- Step 3: Agentic Auto-Fill Outreach (Smart Ping) --- */
        if (type === 'ping' && rawVal) {
            const sep = rawVal.indexOf('|');
            const sender = sep !== -1 ? rawVal.slice(0, sep).trim() : 'Recruiter';
            const draft  = sep !== -1 ? rawVal.slice(sep + 1).trim() : rawVal;
            setTimeout(() => {
                switchTab('ping');
                if (pingName && sender) pingName.value = sender;
                if (pingMsg && draft)   pingMsg.value  = draft;
                if (pingStatus) {
                    pingStatus.className = 'ai-ping-status is-ok';
                    pingStatus.textContent = 'Drafted by AI — enter your email & click Send!';
                }
                if (pingEmail) pingEmail.focus();
            }, 650);
            return 'Auto-filled Quick Ping draft';
        }

        if (type === 'terminal') {
            const btn = document.getElementById('open-terminal-btn') || document.getElementById('dev-term-open');
            if (btn) { setOpen(false); btn.click(); return 'Opened Developer Terminal'; }
            const termEl = document.getElementById('dev-term');
            if (termEl) {
                setOpen(false);
                termEl.classList.add('is-open');
                termEl.setAttribute('aria-hidden', 'false');
                return 'Opened Developer Terminal';
            }
        }

        if (type === 'tour') {
            const btn = document.getElementById('ai-tour-trigger') || document.getElementById('tour-btn');
            if (btn) { setOpen(false); btn.click(); return 'Started 60s Voice Tour'; }
        }

        if (type === 'arch' && val) {
            const cards = Array.from(document.querySelectorAll('.project__card'));
            const matchCard = cards.find(card => {
                const t = (card.querySelector('.project__title')?.textContent || '').toLowerCase();
                return t.includes(val) || (val === 'pg' && t.includes('pg')) || (val === 'salary' && t.includes('salary'));
            }) || cards[0];

            if (matchCard) {
                const title = matchCard.querySelector('.project__title')?.textContent?.trim() || 'Project';
                const archBtn = Array.from(matchCard.querySelectorAll('button')).find(b => /architecture/i.test(b.textContent));
                document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                if (archBtn) {
                    setTimeout(() => { setOpen(false); archBtn.click(); }, 550);
                    return `Opened ${title} Architecture`;
                }
            }
        }

        if (type === 'cert' && val) {
            const allCertBtns = Array.from(document.querySelectorAll('.open-cert-modal'));
            const matchBtn = allCertBtns.find(btn => {
                const cardTxt = btn.closest('.cert-card, .exp-card')?.textContent || '';
                const hay = `${btn.getAttribute('data-title') || ''} ${btn.getAttribute('data-subtitle') || ''} ${cardTxt}`.toLowerCase();
                return hay.includes(val);
            }) || allCertBtns[0];

            if (matchBtn) {
                const parentCard = matchBtn.closest('.cert-card');
                if (parentCard && parentCard.classList.contains('hide')) {
                    document.querySelector('.cert-tab[data-filter="all"]')?.click();
                }
                const title = matchBtn.getAttribute('data-title') || 'Certificate';
                document.getElementById('certifications')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setTimeout(() => { setOpen(false); matchBtn.click(); }, 550);
                return `Opened ${title}`;
            }
        }

        if (type === 'skills' && val) {
            document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (val === 'circuit' || val === 'globe') {
                document.querySelector(`.skills-switch__btn[data-view="${val}"]`)?.click();
                return `Skills View → ${val === 'circuit' ? 'Circuit View' : '3D Neural Core'}`;
            }
            const cat = ['ai', 'web', 'core', 'all'].includes(val) ? val : 'all';
            document.querySelector('.skills-switch__btn[data-view="globe"]')?.click();
            document.querySelector(`.skills-cat-btn[data-cat="${cat}"]`)?.click();
            const names = { ai: 'AI / ML', web: 'Full-Stack', core: 'Data & Core', all: 'All 16 Skills' };
            return `3D Skills Filtered → ${names[cat]}`;
        }

        if (type === 'jd' && rawVal) {
            const jdInput = document.getElementById('jd-input');
            const jdForm  = document.getElementById('jd-match-form');
            const suite   = document.getElementById('suite');
            if (suite) suite.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (jdInput && jdForm) {
                jdInput.value = rawVal;
                setTimeout(() => {
                    setOpen(false);
                    if (typeof jdForm.requestSubmit === 'function') jdForm.requestSubmit();
                    else document.getElementById('jd-submit-btn')?.click();
                }, 650);
                return 'Running Live JD Fit Analysis';
            }
        }

        return null;
    }

    /* ----------------------------------------------------------
    D. COLD-START SHIELD (MODE-AWARE + PAGE-AWARE + SMART PING)
    ---------------------------------------------------------- */
    function buildSmartPingCommand(rawQuery) {
        const nameMatch = rawQuery.match(/\b(?:i am|i'm|this is|from)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
        const sender = nameMatch ? nameMatch[1] : 'Recruiter';
        const roleMatch = rawQuery.match(/\b(?:for|about|regarding)\s+([^.?!]{4,70})/i);
        const topic = roleMatch ? roleMatch[1].trim() : 'an AI/ML or Full-Stack Software Engineering opportunity';
        const draft = `Hi Sanjeev, I reviewed your portfolio and would love to connect regarding ${topic}. Please share a good time to discuss.`;
        return `ping:${sender}|${draft}`;
    }

    function localAgentBrain(rawQuery, currentSec = 'home') {
        const q = rawQuery.toLowerCase();
                // Conversational Intents
        const wordCount = q.split(/\s+/).filter(Boolean).length;
        const hasTopic = /\b(project\w*|skill\w*|intern\w*|certif\w*|resume|cv|arch\w*|jd|email|tour|terminal|theme|dark|light|winter|autumn|summer)\b/.test(q);

        if (!hasTopic && wordCount <= 6 && /\b(hi|hello|hey|hii+|good morning|good afternoon|good evening|namaste)\b/.test(q)) {
            return {
                reply: personaMode === 'tech'
                    ? "Hello! Welcome to **Sanjeev's Tech Deep-Dive AI**. Ask me about **Portfolio Architecture**, **3D Skills Core math**, **Backend Security**, or his **AI/ML & MERN projects**."
                    : "Hello! Welcome to **Sanjeev Kumar Singh's portfolio**. Would you like to explore his **Featured Projects**, check his **Internships**, or run a **JD Role-Fit** check?",
                suggestions: personaMode === 'tech'
                    ? ['Portfolio Architecture', '3D Skills Core Math', 'Backend Security Stack']
                    : ['Featured Projects', 'Internship Experience', 'Why hire Sanjeev?']
            };
        }
        if (/\b(thank\w*|thx|tysm|appreciate)\b/.test(q)) {
            return {
                reply: "You're very welcome! I'm glad I could help. Would you like to download **Sanjeev's Resume** or send him a quick message?",
                action: { label: 'Open Quick Ping', action: 'open-ping' },
                suggestions: ['Download Resume', 'Draft recruiter message', 'Copy Email']
            };
        }
        if (!hasTopic && /\b(excellent|exclient|awesome|amazing|impressive|great|superb|fantastic|brilliant|nice|cool|love it|well done)\b/.test(q)) {
            return {
                reply: "Thank you so much! Sanjeev put a lot of care into combining **AI/ML engineering** with clean interactive design. Want to inspect his **Projects** or test a live **JD Fit** score?",
                action: { label: 'Explore Projects', href: '#projects' },
                suggestions: ['Amazon Sales Architecture', 'Highlight AI Skills', 'Check JD fit for AI/ML Intern']
            };
        }
        if (/\b(who are you|what are you|what can you do|your name|help me)\b/.test(q)) {
            return {
                reply: "I'm **Sanjeev Kumar Singh's Agentic Portfolio AI**. I can walk you through his **AI/ML & Full-Stack work**, open **System Architecture modals & Certificates**, run a **JD Fit check**, or **auto-draft a message** to him!",
                suggestions: ['Amazon Sales Architecture', 'Open ISRO Certificate', 'Draft recruiter message']
            };
        }
        if (!hasTopic && /\b(bye|goodbye|see you|take care|good night)\b/.test(q)) {
            return {
                reply: "Goodbye, and thank you for visiting **Sanjeev's portfolio**! Feel free to connect anytime at **`sanjeevksingh.dev@gmail.com`**.",
                action: { label: 'Send Quick Ping', action: 'open-ping' },
                suggestions: ['Download Resume', 'Copy Email', 'Featured Projects']
            };
        }


        // 0. Smart Ping Auto-Draft

                // 0B. Step 4B: Instant Recruiter Hiring Pitch Generator
        if (/\b(hiring pitch|recruiter pitch|executive summary|pitch for|why shortlist|shortlist summary)\b/.test(q)) {
            const roleHint = /full[\s-]*stack|mern|web|sde|software/.test(q)
                ? 'Full-Stack / Software Engineering Intern'
                : 'AI/ML & Full-Stack Engineering Intern';
            return {
                reply:
                    `**Candidate Pitch — Sanjeev Kumar Singh (${roleHint}):**\n` +
                    `- **Education:** B.Tech CSE (2023–2027), Sityog Institute of Technology.\n` +
                    `- **Verified Industry Experience:** AI Intern at **IBM** (ML salary modeling) & Power BI Intern at **Microsoft Elevate × AICTE** (89k+ row ETL & KPIs).\n` +
                    `- **Core Stack:** Python, Scikit-Learn, RAG/Agentic AI, React, Node.js/Express, MongoDB, and Java DSA.\n` +
                    `- **Ready to Contribute:** Click the copy icon below to paste this brief directly to your hiring team!`,
                action: { label: 'Draft Interview Invite', action: 'open-ping' },
                suggestions: ['Check JD fit for AI/ML Intern', 'Download Resume', 'Draft recruiter message']
            };
        }

        if (/\b(message|ping|draft|write to|reach out to|send note)\b.*\b(sanjeev|him|recruiter|internship|role|job)\b|\b(draft recruiter message)\b/.test(q)) {
            return {
                reply: "I've opened **Quick Ping** and drafted a professional message to Sanjeev for you — just enter your email address and hit **Send**!",
                uiCommand: buildSmartPingCommand(rawQuery),
                suggestions: ['Download Resume', 'Copy Email', 'Why hire Sanjeev?']
            };
        }

                // 1. Portfolio Architecture (Recruiter Overview vs Tech Deep-Dive)
        if (/\b(portfolio architecture|website architecture|this site.*architecture|how.*built)\b/.test(q) || (personaMode === 'tech' && /\b(backend security|3d skills.*math|fibonacci|60fps|canvas)\b/.test(q))) {
            if (personaMode !== 'tech') {
                return {
                    reply: "**Portfolio Highlights (Recruiter Overview):**\n- Built end-to-end on the **MERN Stack** with live **MongoDB Atlas** visitor telemetry, a **JD-to-PDF Brief Generator**, and a **Voice AI Concierge**.\n- Demonstrates production full-stack ownership, clean UI/UX engineering, and practical AI integration.",
                    action: { label: 'Try JD Fit Analyzer', href: '#suite' },
                    suggestions: ['Why hire Sanjeev?', 'Check JD fit for AI/ML Intern', 'Download Resume']
                };
            }
            if (/\b(3d|globe|math|fibonacci)\b/.test(q)) {
                return {
                    reply: "**3D Neural Skills Core Internals:**\n- Maps 16 DOM nodes onto a **3D Fibonacci Sphere** using golden-angle projection (`fov / (fov - z*r)`).\n- Renders synaptic pulses and a rotating octahedron on HTML5 Canvas, auto-pausing off-screen via `IntersectionObserver`.",
                    uiCommand: 'skills:globe',
                    suggestions: ['Backend Security Stack', 'Portfolio Architecture', 'Switch to Circuit View']
                };
            }
            if (/\b(security|backend|express|mongo|rate)\b/.test(q)) {
                return {
                    reply: "**Backend Security & API Stack:**\n- **Node.js + Express + MongoDB Atlas** hardened with `helmet`, route-specific `express-rate-limit`, and `express-validator`.\n- **Gemini Agentic API** enforces strict JSON output with a 10s `AbortController` timeout and instant cold-start fallback.",
                    suggestions: ['Portfolio Architecture', '3D Skills Core Math', 'Open Terminal']
                };
            }
            return {
                reply: "**Portfolio System Architecture:**\n- **Frontend:** Vanilla ES6+, 60fps 1x-DPR **Season Canvas Engine**, 3D Fibonacci Skills Core, and Web Speech API with hands-free loop.\n- **Backend:** Express REST API + MongoDB Atlas (Visits, Claps, Projects, Guestbook) + **Gemini Agentic Tool-Calling**.",
                suggestions: ['Backend Security Stack', '3D Skills Core Math', 'Amazon Sales Architecture']
            };
        }


        // 2. Deep UI Modals, 3D Globe, JD Analyzer, Tour, Terminal
        if (/\b(architecture|arch|pipeline|system design)\b/.test(q) && !/\b(portfolio|website|this site)\b/.test(q)) {
            if (/amazon|sales|power\s*bi/.test(q)) {
                return { reply: 'Opening the **Amazon Sales Analysis** system architecture showing the 89k+ row Python ETL and Power BI DAX pipeline.', uiCommand: 'arch:amazon', suggestions: ['Salary Prediction Architecture', 'Open Microsoft Certificate', 'Show Tech Stack'] };
            }
            if (/pg[\s-]*life|accommodation|php|mysql/.test(q)) {
                return { reply: 'Opening the **PG-Life** full-stack architecture showing the frontend, PHP API, and MySQL database flow.', uiCommand: 'arch:pg', suggestions: ['Amazon Sales Architecture', 'Highlight Full-Stack Skills', 'Download Resume'] };
            }
            return { reply: 'Opening the **Employee Salary Prediction** ML architecture built during Sanjeev’s IBM AI Internship.', uiCommand: 'arch:salary', suggestions: ['Amazon Sales Architecture', 'PG-Life Architecture', 'Highlight AI Skills'] };
        }

        if (/\b(open|show|view)\b.*\b(certif\w*|cert|badge)\b|\b(isro|oracle|google|ibm|nptel|microsoft)\b.*\b(certif\w*|cert)\b/.test(q)) {
            const key = /isro|iirs|geodata/.test(q) ? 'isro'
                : /oracle|agentic/.test(q) ? 'oracle'
                : /google|prompt/.test(q) ? 'google'
                : /microsoft|power\s*bi/.test(q) ? 'microsoft'
                : /nptel|swayam/.test(q) ? 'nptel' : 'ibm';
            return {
                reply: `Opening Sanjeev's verified **${key.toUpperCase()} Certificate** in the zoomable viewer for you.`,
                uiCommand: `cert:${key}`,
                suggestions: ['Open Oracle Certificate', 'Open ISRO Certificate', 'Show Internships']
            };
        }

        if (/\b(jd|job description|role fit|check fit|analyze fit)\b/.test(q)) {
            const cleanRole = rawQuery.replace(/^.*?\b(for|with|on|:)\s*/i, '').trim();
            const roleText = cleanRole.length >= 8 ? cleanRole : 'AI/ML & Full-Stack Developer Intern skilled in Python, React, Node.js, MongoDB, and Java DSA';
            return {
                reply: `Running the live **Recruiter JD Match Analyzer** for **"${roleText.slice(0, 75)}"** — you can also export the 1-page PDF brief right after!`,
                uiCommand: `jd:${roleText}`,
                suggestions: ['Download Resume', 'Why hire Sanjeev?', 'Draft recruiter message']
            };
        }

        if (/\b(circuit view|circuit)\b/.test(q)) {
            return { reply: 'Switching the Skills section to the animated **Circuit View**.', uiCommand: 'skills:circuit', suggestions: ['Switch to 3D Neural Core', 'Highlight AI Skills', 'Show Projects'] };
        }
        if (/\b(3d globe|3d core|neural core|globe view)\b/.test(q)) {
            return { reply: 'Switching back to the interactive **3D Neural Skills Core** — drag to rotate 360°!', uiCommand: 'skills:globe', suggestions: ['Highlight AI Skills', 'Highlight Full-Stack Skills', 'Switch to Circuit View'] };
        }
        if (/\b(highlight|filter|focus|show)\b.*\b(ai|ml|machine learning)\b.*\b(skill|stack|node)?\b/.test(q)) {
            return { reply: 'Focusing the **3D Neural Skills Core** on Sanjeev’s **AI / ML** stack (Python, Machine Learning, RAG & GenAI, Agentic AI, Pandas/NumPy).', uiCommand: 'skills:ai', suggestions: ['Highlight Full-Stack Skills', 'Highlight Core CS Skills', 'Salary Prediction Architecture'] };
        }
        if (/\b(highlight|filter|focus|show)\b.*\b(full[\s-]*stack|web|mern)\b.*\b(skill|stack|node)?\b/.test(q)) {
            return { reply: 'Focusing the **3D Neural Skills Core** on Sanjeev’s **Full-Stack Web** stack (React, Node.js, Express, MongoDB, JavaScript, HTML/CSS).', uiCommand: 'skills:web', suggestions: ['Highlight AI Skills', 'PG-Life Architecture', 'Download Resume'] };
        }
        if (/\b(highlight|filter|focus|show)\b.*\b(core|data|dsa|java)\b.*\b(skill|stack|node)?\b/.test(q)) {
            return { reply: 'Focusing the **3D Neural Skills Core** on **Data & Core CS** (Java DSA, C++, SQL/MySQL, Power BI, Git & GitHub).', uiCommand: 'skills:core', suggestions: ['Highlight AI Skills', 'Amazon Sales Architecture', 'Download Resume'] };
        }

        if (/\b(tour|auto[\s-]*pilot|guide me|walkthrough)\b/.test(q)) {
            return { reply: 'Starting the **60-Second Auto-Pilot Voice Tour** across Sanjeev’s portfolio. Press `Esc` anytime to pause or stop.', uiCommand: 'tour:start', suggestions: ['Featured Projects', 'Download Resume', 'Open Terminal'] };
        }
        if (/\b(terminal|cli|console)\b/.test(q)) {
            return { reply: 'Opening the interactive **Developer CLI Terminal** — try typing `help`, `skills`, or `ls projects` inside!', uiCommand: 'terminal:open', suggestions: ['Show Projects', 'GitHub Activity', 'Start 60s Tour'] };
        }

        // 3. Theme, Season, Resume, Email, Live Stats
        if (/\b(dark mode|dark theme|switch to dark)\b/.test(q)) {
            return { reply: 'Switched the portfolio to **Dark Obsidian-Gold Mode**.', uiCommand: 'theme:dark', suggestions: ['Switch to Light Mode', 'Preview Winter', 'Show Projects'] };
        }
        if (/\b(light mode|bright mode|light theme|switch to light)\b/.test(q)) {
            return { reply: 'Switched the portfolio to **Bright Luxury Mode**.', uiCommand: 'theme:light', suggestions: ['Switch to Dark Mode', 'Show Tech Stack', 'Download Resume'] };
        }
        if (/\b(toggle theme|change theme)\b/.test(q)) {
            return { reply: 'Toggled the portfolio theme! You can also preview Summer, Autumn, or Winter seasons.', uiCommand: 'theme:toggle', suggestions: ['Preview Autumn', 'Preview Winter', 'Show Projects'] };
        }
        if (/\b(winter|snow)\b/.test(q)) {
            return { reply: 'Transitioning the 4K scenery to **Winter Mode** with live snowfall.', uiCommand: 'season:winter', suggestions: ['Preview Summer', 'Preview Autumn', 'GitHub Activity'] };
        }
        if (/\b(autumn|fall|leaves)\b/.test(q)) {
            return { reply: 'Transitioning the 4K scenery to **Autumn Mode** with falling maple leaves.', uiCommand: 'season:autumn', suggestions: ['Preview Winter', 'Preview Summer', 'Show Projects'] };
        }
        if (/\b(summer|sun)\b/.test(q)) {
            return { reply: 'Transitioning the 4K scenery back to **Summer Mode**.', uiCommand: 'season:summer', suggestions: ['Preview Autumn', 'Highlight AI Skills', 'Download Resume'] };
        }
        if (/\b(resume|cv|download)\b/.test(q)) {
            return { reply: "Starting the download for **Sanjeev Kumar Singh's latest Resume (PDF)**. You can also drop a quick note in the **Quick Ping** tab.", uiCommand: 'resume:download', action: { label: 'Open Quick Ping', action: 'open-ping' }, suggestions: ['Why hire Sanjeev?', 'Draft recruiter message', 'Copy Email'] };
        }
        if (/\b(copy email|email|gmail|mail)\b/.test(q)) {
            return { reply: `Copied Sanjeev's email **\`${EMAIL_ADDR}\`** to your clipboard. Feel free to use **Quick Ping** to message him directly.`, uiCommand: 'copy:email', action: { label: 'Send Quick Ping', action: 'open-ping' }, suggestions: ['Download Resume', 'Draft recruiter message', 'Why hire Sanjeev?'] };
        }
        if (/\b(views|claps|analytics|visitors|stats|telemetry)\b/.test(q)) {
            const vTxt = viewsEl?.textContent || 'live';
            const cTxt = clapsEl?.textContent || '24+';
            return {
                reply: `**Live Portfolio Telemetry:** Currently showing **${vTxt} views** and **${cTxt} appreciation claps** tracked via MongoDB Atlas.`,
                suggestions: ['GitHub Activity', 'Why hire Sanjeev?', 'Download Resume']
            };
        }

        // 4. Page-Aware Context
        if (/\b(this section|this page|explain this|what am i looking at|compare these|tell me about this)\b/.test(q)) {
            const map = {
                projects: { reply: "You're viewing **Sanjeev's Featured Projects** — **Employee Salary Prediction (ML)**, **Amazon Sales Analysis (89k+ rows Power BI)**, and **PG-Life (Full-Stack)**. Ask me to open any project's interactive architecture diagram!", suggestions: ['Amazon Sales Architecture', 'Salary Prediction Architecture', 'PG-Life Architecture'] },
                skills: { reply: "You're exploring the **3D Neural Skills Core** with 16 production technologies across AI/ML, MERN Full-Stack, and Core CS. Drag to spin it or ask me to filter by **AI/ML** or **Full-Stack**.", suggestions: ['Highlight AI Skills', 'Highlight Full-Stack Skills', 'Switch to Circuit View'] },
                experience: { reply: "You're viewing **Sanjeev's Internships** — **Microsoft Elevate × AICTE (Power BI Intern)** and **IBM (Artificial Intelligence Intern)**.", suggestions: ['Open IBM Certificate', 'Amazon Sales Architecture', 'Download Resume'] },
                certifications: { reply: "You're in **Verified Certifications** covering **ISRO (IIRS)**, **Oracle Agentic AI**, **Google AI**, **IBM**, and **NPTEL**. Ask me to open any certificate directly!", suggestions: ['Open ISRO Certificate', 'Open Oracle Certificate', 'Show Internships'] },
                activity: { reply: "You're looking at **Live GitHub Activity** synced directly from `SanjeevKumar2005`, showing real commits, repositories, and contribution streaks.", suggestions: ['Show Projects', 'Open Terminal', 'Download Resume'] },
                suite: { reply: "You're in the **Recruiter Lab** featuring the live **JD Match Analyzer** (with 1-page PDF brief export) and the MongoDB **Visitor Wall**.", suggestions: ['Check JD fit for AI/ML Intern', 'Open Terminal', 'Download Resume'] }
            };
            if (map[currentSec]) return map[currentSec];
        }

        // 5. Mode-Aware Knowledge Base (Tech Deep-Dive vs Recruiter)
        if (/\b(project\w*|built|work|amazon|pg life|salary|portfolio)\b/.test(q)) {
            if (personaMode === 'tech') {
                return {
                    reply: "**Projects — System & Code Breakdown:**\n- **Employee Salary Prediction:** Scikit-Learn regression pipeline with Pandas preprocessing and cross-validation.\n- **Amazon Sales Analysis:** Python ETL over 89k+ rows + star-schema DAX data modeling in Power BI.\n- **PG-Life:** Normalized MySQL relational database, PHP session auth, and dynamic JS filters.",
                    uiCommand: 'scroll:projects',
                    action: { label: 'Explore Projects', href: '#projects' },
                    suggestions: ['Amazon Sales Architecture', 'Salary Prediction Architecture', 'Portfolio Architecture']
                };
            }
            return {
                reply: "**Sanjeev's Featured Projects:**\n- **Employee Salary Prediction:** Python & Scikit-Learn ML pipeline built during his IBM Internship.\n- **Amazon Sales Analysis:** Power BI dashboard + Python ETL over 89,000+ rows.\n- **PG-Life:** Full-stack accommodation web platform (HTML, CSS, JS, PHP, MySQL).",
                uiCommand: 'scroll:projects',
                action: { label: 'Explore Projects', href: '#projects' },
                suggestions: ['Why hire Sanjeev?', 'Check JD fit for AI/ML Intern', 'Download Resume']
            };
        }
        if (/\b(skill\w*|tech|stack|language|java|python|mern|dsa|ai|ml)\b/.test(q)) {
            if (personaMode === 'tech') {
                return {
                    reply: "**Technical Stack — Architecture Level:**\n- **AI / ML:** Python, Scikit-Learn, Pandas/NumPy ETL, RAG retrieval pipelines, and JSON-schema Agentic AI.\n- **Full-Stack:** React, Node.js/Express REST APIs, MongoDB Atlas, MySQL, and 60fps HTML5 Canvas.\n- **Core CS:** Java Data Structures & Algorithms, C++ OOP, and Git workflows.",
                    uiCommand: 'scroll:skills',
                    action: { label: 'Open 3D Skills Core', href: '#skills' },
                    suggestions: ['3D Skills Core Math', 'Backend Security Stack', 'Highlight AI Skills']
                };
            }
            return {
                reply: "**Core Technical Stack:**\n- **AI / ML:** Python, Machine Learning, RAG workflows, Agentic AI, Pandas/NumPy.\n- **Full-Stack:** React, Node.js, Express, MongoDB, JavaScript, HTML5/CSS3, REST APIs.\n- **Core CS & BI:** Java (DSA), C++, SQL/MySQL, Power BI, Git/GitHub.",
                uiCommand: 'scroll:skills',
                action: { label: 'Open 3D Skills Core', href: '#skills' },
                suggestions: ['Highlight AI Skills', 'Check JD fit for Full-Stack Intern', 'Download Resume']
            };
        }
        if (/\b(intern\w*|experience|ibm|microsoft|company)\b/.test(q)) {
            if (personaMode === 'tech') {
                return {
                    reply: "**Internship Engineering Details:**\n- **IBM (AI Intern, Jun–Jul 2025):** Built supervised ML pipelines for salary estimation — data cleaning, feature encoding, and metric tuning.\n- **Microsoft Elevate × AICTE (Power BI Intern, Feb–Mar 2026):** Designed multi-source ETL and DAX KPI models over 89,000+ records.",
                    uiCommand: 'scroll:experience',
                    action: { label: 'View Experience', href: '#experience' },
                    suggestions: ['Amazon Sales Architecture', 'Salary Prediction Architecture', 'Open ISRO Certificate']
                };
            }
            return {
                reply: "**Internship Experience:**\n- **Microsoft Elevate × AICTE** — Power BI Intern (Feb–Mar 2026), built executive KPI dashboards over 89k+ rows.\n- **IBM** — Artificial Intelligence Intern (Jun–Jul 2025), delivered ML modeling pipelines.",
                uiCommand: 'scroll:experience',
                action: { label: 'View Experience', href: '#experience' },
                suggestions: ['Open ISRO Certificate', 'Why hire Sanjeev?', 'Download Resume']
            };
        }
        if (/\b(certif\w*|isro|oracle|google|nptel|swayam|badge)\b/.test(q)) {
            return {
                reply: "**Verified Certifications:**\n- **ISRO (IIRS)** — AI/ML for Geodata Analytics\n- **Oracle University** — Agentic AI Foundations\n- **Google** AI & Prompting Essentials, **IBM** AI Fundamentals & **NPTEL**",
                uiCommand: 'scroll:certifications',
                action: { label: 'View Certifications', href: '#certifications' },
                suggestions: ['Open ISRO Certificate', 'Open Oracle Certificate', 'Show Internships']
            };
        }
        if (/\b(education|college|degree|b\.?tech|sityog|study|batch)\b/.test(q)) {
            return {
                reply: "**Education:**\nPursuing **B.Tech in Computer Science & Engineering (2023–2027)** at **Sityog Institute of Technology**, Aurangabad, Bihar — focusing on AI/ML, Java DSA, and Full-Stack Engineering.",
                uiCommand: 'scroll:education',
                action: { label: 'View Education', href: '#education' },
                suggestions: ['Show Internships', 'Featured Projects', 'Download Resume']
            };
        }
        if (/\b(github|activity|commit|repo|open source)\b/.test(q)) {
            return {
                reply: "Jumping to the live **GitHub Activity** section synced with `SanjeevKumar2005`, tracking commits, repositories, and contribution streaks.",
                uiCommand: 'scroll:activity',
                action: { label: 'View GitHub Activity', href: '#activity' },
                suggestions: ['Featured Projects', 'Open Terminal', 'Copy Email']
            };
        }
        if (/\b(hire|recruiter|contact|reach|available|opportunity|why)\b/.test(q)) {
            return {
                reply: "**Why Hire Sanjeev?**\n- Combines **Java DSA** fundamentals with hands-on **MERN Full-Stack** and **AI/ML** engineering.\n- Industry-validated through **IBM** and **Microsoft Elevate** internships.\n- Actively open to **SWE, Full-Stack, and AI/ML internships & roles**.",
                action: { label: 'Message via Quick Ping', action: 'open-ping' },
                suggestions: ['Draft recruiter message', 'Check JD fit for Full-Stack Intern', 'Download Resume']
            };
        }

        if (personaMode === 'tech') {
            return {
                reply: "**Tech Deep-Dive Ready:** Ask me about **Portfolio Architecture**, **3D Skills Core Math**, **Backend Security**, or **Projects & Internships** from an engineering angle.",
                suggestions: ['Portfolio Architecture', '3D Skills Core Math', 'Backend Security Stack']
            };
        }

        return {
            reply: "I'd love to help! Ask me about **Sanjeev's Projects, Internships, or Certifications**, or try **\"Why hire Sanjeev?\"** and **\"Draft recruiter message\"**.",
            suggestions: ['Why hire Sanjeev?', 'Check JD fit for AI/ML Intern', 'Draft recruiter message']
        };
    }

    /* ----------------------------------------------------------
    E. RENDER BUBBLES, STREAMING & SESSIONSTORAGE MEMORY
    ---------------------------------------------------------- */
    function scrollThreadBottom() {
        threadEl.scrollTop = threadEl.scrollHeight;
    }

    function renderDynamicChips(list) {
        const items = Array.isArray(list) && list.length
            ? list.slice(0, 4)
            : ['Featured Projects', 'Show Tech Stack', 'Why hire Sanjeev?', 'Download Resume'];
        dynChipsEl.innerHTML = '';
        items.forEach(label => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ai-dyn-chip';
            btn.innerHTML = `<i class="ri-sparkling-line"></i> ${escapeHtml(label)}`;
            btn.addEventListener('click', () => askAgent(label));
            dynChipsEl.appendChild(btn);
        });
    }

    function appendUserBubble(text) {
        const wrap = document.createElement('div');
        wrap.className = 'ai-msg ai-msg--user';
        wrap.innerHTML = `<div class="ai-msg__bubble">${escapeHtml(text)}</div>`;
        threadEl.appendChild(wrap);
        scrollThreadBottom();
    }

    function appendThinkingBubble() {
        const wrap = document.createElement('div');
        wrap.className = 'ai-msg ai-msg--ai';
        wrap.innerHTML = `<div class="ai-msg__bubble"><span class="ai-thinking"><span></span><span></span><span></span></span></div>`;
        threadEl.appendChild(wrap);
        scrollThreadBottom();
        return wrap;
    }

    function attachBubbleFooter(wrap, fullText, action, execLabel) {
        const bubble = wrap.querySelector('.ai-msg__bubble');
        if (execLabel && bubble) {
            const pill = document.createElement('div');
            pill.className = 'ai-exec-pill';
            pill.innerHTML = `<i class="ri-flashlight-line"></i> ${escapeHtml(execLabel)}`;
            bubble.appendChild(pill);
        }

        const foot = document.createElement('div');
        foot.className = 'ai-msg__foot';

        const left = document.createElement('div');
        if (action) {
            const btn = document.createElement(action.href ? 'a' : 'button');
            btn.className = 'ai-action-btn';
            btn.innerHTML = `${escapeHtml(action.label)} <i class="ri-arrow-right-up-line"></i>`;
            if (action.href) {
                btn.href = action.href;
                if (action.href.startsWith('#')) btn.addEventListener('click', () => setOpen(false));
            } else if (action.action === 'open-ping') {
                btn.type = 'button';
                btn.addEventListener('click', () => switchTab('ping'));
            }
            left.appendChild(btn);
        }

        const utils = document.createElement('div');
        utils.className = 'ai-msg__utils';

        const replayBtn = document.createElement('button');
        replayBtn.type = 'button';
        replayBtn.className = 'ai-icon-util';
        replayBtn.title = 'Read aloud';
        replayBtn.innerHTML = '<i class="ri-volume-up-line"></i>';
        replayBtn.addEventListener('click', () => speakText(fullText));

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'ai-icon-util';
        copyBtn.title = 'Copy reply';
        copyBtn.innerHTML = '<i class="ri-file-copy-line"></i>';
        copyBtn.addEventListener('click', () => {
            if (navigator.clipboard) navigator.clipboard.writeText(fullText).catch(() => {});
            copyBtn.innerHTML = '<i class="ri-check-line"></i>';
            setTimeout(() => { copyBtn.innerHTML = '<i class="ri-file-copy-line"></i>'; }, 1200);
        });

        utils.append(replayBtn, copyBtn);
        foot.append(left, utils);
        wrap.appendChild(foot);
        scrollThreadBottom();
    }

    function saveSession() {
        try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionLog.slice(-16)));
        } catch (e) {}
    }

    function streamIntoBubble(wrap, text, { action = null, uiCommand = null, suggestions = null, speechText = null, speak = true, persist = true } = {}) {
        const job = ++activeStreamJob;
        const bubble = wrap.querySelector('.ai-msg__bubble');
        if (!bubble) return;

        const execLabel = executeUiCommand(uiCommand);
        if (persist) {
            sessionLog.push({ role: 'assistant', text, action, execLabel });
            saveSession();
        }
        if (speak) speakText(speechText || text);

        let idx = 0;
        const stepSize = Math.max(4, Math.ceil(text.length / 42));
        (function tick() {
            if (job !== activeStreamJob) return;
            idx += stepSize;
            if (idx < text.length) {
                bubble.innerHTML = formatMarkdown(text.slice(0, idx));
                scrollThreadBottom();
                setTimeout(tick, 14);
            } else {
                bubble.innerHTML = formatMarkdown(text);
                attachBubbleFooter(wrap, text, action, execLabel);
                if (suggestions) renderDynamicChips(suggestions);
            }
        })();
    }

    function seedWelcome(forceFresh = false) {
        threadEl.innerHTML = '';
        chatHistory = [];
        sessionLog  = [];

        let saved = null;
        if (!forceFresh) {
            try { saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); } catch (e) {}
        }

        if (Array.isArray(saved) && saved.length > 0) {
            sessionLog = saved;
            saved.forEach(item => {
                if (item.role === 'user') {
                    appendUserBubble(item.text);
                    chatHistory.push({ role: 'user', content: item.text });
                } else {
                    const msgEl = document.createElement('div');
                    msgEl.className = 'ai-msg ai-msg--ai';
                    msgEl.innerHTML = `<div class="ai-msg__bubble">${formatMarkdown(item.text)}</div>`;
                    attachBubbleFooter(msgEl, item.text, item.action || null, item.execLabel || null);
                    threadEl.appendChild(msgEl);
                    chatHistory.push({ role: 'assistant', content: item.text });
                }
            });
            scrollThreadBottom();
        } else {
            const welcome = document.createElement('div');
            welcome.className = 'ai-msg ai-msg--ai';
            const text = "Hi! I'm **Sanjeev's Agentic Portfolio AI**. Switch between **Recruiter** & **Tech Deep-Dive** modes above, click **Call** for hands-free voice chat, or say **\"Draft recruiter message\"**.";
            welcome.innerHTML = `<div class="ai-msg__bubble">${formatMarkdown(text)}</div>`;
            attachBubbleFooter(welcome, text, null, null);
            threadEl.appendChild(welcome);
        }

        renderDynamicChips(
            personaMode === 'tech'
                ? ['Portfolio Architecture', '3D Skills Core Math', 'Backend Security Stack']
                : ['Amazon Sales Architecture', 'Highlight AI Skills', 'Draft recruiter message']
        );
    }
    seedWelcome(false);

    if (clearChatBtn) {
        clearChatBtn.addEventListener('click', () => {
            stopSpeaking(true);
            try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
            seedWelcome(true);
        });
    }

    if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', () => {
            if (navigator.clipboard) navigator.clipboard.writeText(EMAIL_ADDR).catch(() => {});
            copyEmailBtn.innerHTML = '<i class="ri-check-line"></i> Copied';
            setTimeout(() => { copyEmailBtn.innerHTML = '<i class="ri-mail-line"></i> Email'; }, 1400);
        });
    }

    /* ----------------------------------------------------------
    F. ASK BACKEND AI + TRIPLE-SAFE INPUT SUBMIT HANDLER
    ---------------------------------------------------------- */
    async function fetchWithTimeout(url, options, ms = 8500) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), ms);
        try {
            return await fetch(url, { ...options, signal: ctrl.signal });
        } finally {
            clearTimeout(timer);
        }
    }

    async function askAgent(message) {
        const cleanMsg = String(message || '').trim();
        if (!cleanMsg) return;

        const currentSection = getCurrentSection();
        switchTab('chat');
        stopSpeaking(false);
        appendUserBubble(cleanMsg);
        sessionLog.push({ role: 'user', text: cleanMsg });
        saveSession();

        const thinkingWrap = appendThinkingBubble();
        if (sendBtn) sendBtn.disabled = true;

        const historyPayload = chatHistory.slice(-6);
        chatHistory.push({ role: 'user', content: cleanMsg });

        try {
            const res = await fetchWithTimeout(`${API_BASE}/api/ai-chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: cleanMsg,
                    history: historyPayload,
                    currentSection,
                    persona: personaMode
                })
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.message || 'Backend error');

            if (statusEl) {
                statusEl.textContent = data.mode === 'gemini-live'
                    ? 'Agentic Gemini AI · Live Grounded'
                    : 'Agentic AI · Live DB Connected';
            }

            const localHint = localAgentBrain(cleanMsg, currentSection);
            const isPortfolioArch = /\b(portfolio|website|this site)\b.*\b(architecture|arch|stack)\b/i.test(cleanMsg);
            const deepRegex = /\b(dark|light|winter|autumn|summer|resume|copy email|terminal|cli|tour|architecture|arch|certificate|cert|isro|oracle|google|ibm|nptel|microsoft|jd|job description|role fit|circuit|3d globe|3d core|highlight|filter|message|ping|draft)\b/i;
            const uiCommand = isPortfolioArch ? null : (data.uiCommand || (deepRegex.test(cleanMsg) ? localHint.uiCommand : null));

            chatHistory.push({ role: 'assistant', content: data.reply });
            streamIntoBubble(thinkingWrap, data.reply, {
                action: data.action || null,
                uiCommand,
                suggestions: data.suggestions || localHint.suggestions,
                speechText: data.speechText || data.reply
            });
        } catch (err) {
            const local = localAgentBrain(cleanMsg, currentSection);
            if (statusEl) statusEl.textContent = 'Agentic Smart Mode · Live Grounded';
            chatHistory.push({ role: 'assistant', content: local.reply });
            streamIntoBubble(thinkingWrap, local.reply, local);
        } finally {
            if (sendBtn) sendBtn.disabled = false;
            if (chatHistory.length > 12) chatHistory = chatHistory.slice(-12);
        }
    }

    function submitInputMessage(e) {
        if (e) e.preventDefault();
        if (!input) return;
        const val = input.value.trim();
        if (!val) return;
        input.value = '';
        askAgent(val);
    }

    if (form) form.addEventListener('submit', submitInputMessage);
    if (sendBtn) sendBtn.addEventListener('click', submitInputMessage);
    if (input) {
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) submitInputMessage(e);
        });
    }

    /* ----------------------------------------------------------
    G. TABS, PANEL FOCUS FIX, SEASON PILL, METRICS & PING
    ---------------------------------------------------------- */
    function switchTab(name) {
        if (name !== 'chat') stopSpeaking(true);
        tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
        if (paneChat) paneChat.classList.toggle('is-active', name === 'chat');
        if (panePing) panePing.classList.toggle('is-active', name === 'ping');
        if (name === 'chat' && input) setTimeout(() => input.focus(), 80);
        if (name === 'ping' && pingName) setTimeout(() => pingName.focus(), 80);
    }

    function setOpen(open) {
        if (!open && panel && panel.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        island.classList.toggle('is-open', open);
        if (panel) panel.setAttribute('aria-hidden', String(!open));
        if (!open) {
            stopSpeaking(true);
            if (isListening && recognition) recognition.stop();
        } else if (paneChat.classList.contains('is-active') && input) {
            setTimeout(() => input.focus(), 120);
        }
    }

    tabs.forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
    toggleBtn.addEventListener('click', () => setOpen(!island.classList.contains('is-open')));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            setOpen(!island.classList.contains('is-open'));
        } else if (e.key === 'Escape' && island.classList.contains('is-open')) {
            setOpen(false);
        }
    });

    document.addEventListener('click', (e) => {
        if (island.classList.contains('is-open') && !island.contains(e.target)) setOpen(false);
    });

    function syncSeasonPill() {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const sp = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
        if (sp < 0.30) { if (seasonLabel) seasonLabel.textContent = 'Summer'; if (seasonIcon) seasonIcon.className = 'ri-sun-line'; }
        else if (sp < 0.68) { if (seasonLabel) seasonLabel.textContent = 'Autumn'; if (seasonIcon) seasonIcon.className = 'ri-leaf-line'; }
        else { if (seasonLabel) seasonLabel.textContent = 'Winter'; if (seasonIcon) seasonIcon.className = 'ri-snowy-line'; }
    }
    window.addEventListener('scroll', syncSeasonPill, { passive: true });
    syncSeasonPill();

    if (seasonBtn) {
        seasonBtn.addEventListener('click', () => {
            const name = scrollToSeason('cycle');
            if (island.classList.contains('is-open')) {
                const wrap = appendThinkingBubble();
                streamIntoBubble(wrap, `Season switched to **${name}**! Enjoy the smooth atmospheric transition.`, { speak: false });
            }
        });
    }

    async function syncLiveMetrics() {
        try {
            const visited = sessionStorage.getItem('sk_portfolio_visited');
            const res = await fetch(visited ? `${API_BASE}/api/metrics` : `${API_BASE}/api/metrics/visit`, { method: visited ? 'GET' : 'POST' });
            if (!res.ok) throw new Error();
            const data = await res.json();
            if (data.success) {
                if (!visited) sessionStorage.setItem('sk_portfolio_visited', '1');
                if (viewsEl) viewsEl.textContent = Number(data.visits).toLocaleString('en-IN');
                if (clapsEl) clapsEl.textContent = Number(data.claps).toLocaleString('en-IN');
                if (statusEl) statusEl.textContent = 'Live MongoDB + Agentic AI Connected';
            }
        } catch (err) {
            if (viewsEl) viewsEl.textContent = 'Live';
            if (clapsEl) clapsEl.textContent = '24';
            if (statusEl) statusEl.textContent = 'Agentic Smart Mode · Start server.js for Live DB';
        }
    }
    syncLiveMetrics();

    if (clapBtn) {
        clapBtn.addEventListener('click', async () => {
            clapBtn.classList.add('is-pop');
            setTimeout(() => clapBtn.classList.remove('is-pop'), 260);
            const curNum = parseInt((clapsEl?.textContent || '0').replace(/,/g, ''), 10);
            if (!Number.isNaN(curNum) && clapsEl) clapsEl.textContent = (curNum + 1).toLocaleString('en-IN');
            try {
                const res = await fetch(`${API_BASE}/api/metrics/clap`, { method: 'POST' });
                if (res.ok) { const d = await res.json(); if (d.success && clapsEl) clapsEl.textContent = Number(d.claps).toLocaleString('en-IN'); }
            } catch (e) {}
        });
    }

    if (pingForm) {
        pingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!pingName || !pingEmail || !pingMsg) return;
            const payload = { name: pingName.value.trim(), email: pingEmail.value.trim(), message: pingMsg.value.trim() };
            if (!payload.message) {
            if (pingStatus) { pingStatus.className = 'ai-ping-status is-err'; pingStatus.textContent = 'Please write a message.'; }
            return;
            }

            if (pingBtn) pingBtn.disabled = true;
            if (pingStatus) { pingStatus.className = 'ai-ping-status'; pingStatus.textContent = 'Sending to MongoDB & Gmail...'; }

            try {
                const res = await fetch(`${API_BASE}/api/contact`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (res.ok && data.success) {
                    if (pingStatus) { pingStatus.className = 'ai-ping-status is-ok'; pingStatus.textContent = 'Sent & saved to MongoDB!'; }
                    pingForm.reset();
                } else {
                    if (pingStatus) { pingStatus.className = 'ai-ping-status is-err'; pingStatus.textContent = data.errors?.[0]?.msg || data.message || 'Validation failed'; }
                }
            } catch (err) {
                if (pingStatus) { pingStatus.className = 'ai-ping-status is-err'; pingStatus.textContent = 'Start backend server (port 5000).'; }
            } finally {
                if (pingBtn) pingBtn.disabled = false;
            }
        });
    }
})();


/* ============================================================
15. 5-IN-1 SUITE (JD Match, Visitor Wall, Arch, CLI, 3D Tilt)
============================================================ */
;(function () {
    const API_BASE = PORTFOLIO_API_BASE;
    const esc = s => String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

    /* --- JD Match Analyzer --- */
    const jdForm   = document.getElementById('jd-match-form');
    const jdInput  = document.getElementById('jd-input');
    const jdBtn    = document.getElementById('jd-submit-btn');
    const jdResult = document.getElementById('jd-result');
    const jdScore  = document.getElementById('jd-score-num');
    const jdVerd   = document.getElementById('jd-verdict');
    const jdSkills = document.getElementById('jd-skills');
    const jdProjs  = document.getElementById('jd-projects');

    document.querySelectorAll('.jd-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            if (jdInput) jdInput.value = btn.dataset.jd || '';
            if (jdForm) jdForm.requestSubmit();
        });
    });

    if (jdForm && jdInput) {
        jdForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const jd = jdInput.value.trim();
            if (jd.length < 8) return;
            if (jdBtn) { jdBtn.disabled = true; jdBtn.innerHTML = '<i class="ri-loader-4-line"></i> Analyzing...'; }

            try {
                const res = await fetch(`${API_BASE}/api/jd-match`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ jd })
                });
                const data = await res.json();
                if (!res.ok || !data.success) throw new Error();
                if (jdResult) jdResult.hidden = false;
                if (jdScore)  jdScore.textContent = `${data.score}%`;
                if (jdVerd)   jdVerd.textContent  = data.verdict;
                if (jdSkills) jdSkills.innerHTML  = (data.matchedSkills || []).map(s => `<span class="jd-tag">${esc(s)}</span>`).join('');
                if (jdProjs)  jdProjs.innerHTML   = `<strong>Recommended Projects:</strong> ${esc((data.recommendedProjects || []).join(' · '))}`;
            } catch (err) {
                const lower = jd.toLowerCase();
                const allSkills = ['Python', 'Machine Learning', 'AI', 'React', 'Node.js', 'Express', 'MongoDB', 'SQL', 'JavaScript', 'Java', 'Power BI', 'Pandas', 'NumPy', 'RAG'];
                const matched = allSkills.filter(s => lower.includes(s.toLowerCase()));
                const score = Math.min(95, Math.max(78, 74 + matched.length * 4));
                if (jdResult) jdResult.hidden = false;
                if (jdScore)  jdScore.textContent = `${score}%`;
                if (jdVerd)   jdVerd.textContent  = 'Strong alignment across AI/ML and Full-Stack Development backed by IBM and Microsoft Elevate internships.';
                if (jdSkills) jdSkills.innerHTML  = (matched.length ? matched : ['Python', 'React', 'Node.js', 'MongoDB']).map(s => `<span class="jd-tag">${esc(s)}</span>`).join('');
                if (jdProjs)  jdProjs.innerHTML   = '<strong>Recommended Projects:</strong> Employee Salary Prediction · Amazon Sales Analysis · PG-Life';
            } finally {
                if (jdBtn) { jdBtn.disabled = false; jdBtn.innerHTML = '<i class="ri-sparkling-2-line"></i> Analyze Fit'; }
            }
        });
    }

    /* --- Live Visitor Wall --- */
    const gbForm   = document.getElementById('gb-form');
    const gbName   = document.getElementById('gb-name');
    const gbRole   = document.getElementById('gb-role');
    const gbMsg    = document.getElementById('gb-msg');
    const gbStatus = document.getElementById('gb-status');
    const gbList   = document.getElementById('gb-list');

    async function loadGuestbook() {
        if (!gbList) return;
        try {
            const res = await fetch(`${API_BASE}/api/guestbook`);
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error();
            gbList.innerHTML = data.data.length
                ? data.data.map(n => `<div class="gb-item"><div class="gb-item__top"><span class="gb-item__name">${esc(n.name)}</span><span class="gb-item__role">${esc(n.role || 'Visitor')}</span></div><p class="gb-item__msg">${esc(n.message)}</p></div>`).join('')
                : "<div class=\"gb-empty\">Be the first to leave a note on Sanjeev's wall!</div>";
        } catch (e) {
            gbList.innerHTML = '<div class="gb-empty">Live visitor wall is waking up — feel free to drop a note above!</div>';
        }
    }
    loadGuestbook();

    if (gbForm) {
        gbForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (gbStatus) gbStatus.textContent = 'Saving to MongoDB...';
            try {
                const res = await fetch(`${API_BASE}/api/guestbook`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: gbName.value.trim(), role: gbRole.value.trim(), message: gbMsg.value.trim() })
                });
                const data = await res.json();
                if (!res.ok || !data.success) throw new Error(data.message || 'Could not save note');
                if (gbStatus) gbStatus.textContent = 'Posted live to MongoDB!';
                gbForm.reset();
                loadGuestbook();
            } catch (err) {
                if (gbStatus) gbStatus.textContent = err.message || 'Backend offline.';
            }
        });
    }

    /* --- System Architecture Modal --- */
    const archData = {
        'Employee Salary Prediction': {
            nodes: [['CSV Dataset', 'Demographics'], ['Pandas / NumPy', 'Preprocessing'], ['ML Model', 'Scikit-Learn'], ['Salary Output', 'Prediction UI']],
            problem: 'HR teams need fast, data-backed salary estimates from candidate demographics and role attributes.',
            highlight: 'End-to-end feature encoding, model evaluation, and clean inference pipeline built during the IBM AI Internship.'
        },
        'Amazon Sales Analysis': {
            nodes: [['89k+ Rows', 'Raw Sales Data'], ['Python ETL', 'Pandas Cleaning'], ['Data Model', 'DAX Measures'], ['Power BI', 'Interactive KPIs']],
            problem: 'Raw e-commerce transaction logs hide regional revenue drops and category-level trends.',
            highlight: 'Cleaned 89,000+ records and built drill-down executive dashboards for the Microsoft Elevate capstone.'
        },
        'PG-Life': {
            nodes: [['Frontend UI', 'HTML / CSS / JS'], ['Backend', 'PHP Auth & API'], ['Database', 'MySQL Tables'], ['PG Booking', 'Filter & Save']],
            problem: 'Students relocating to new cities struggle to compare verified, budget-friendly PG accommodations.',
            highlight: 'Full-stack authentication, city-based filtering, and relational MySQL schema for listings and user bookmarks.'
        }
    };

    const archModal = document.getElementById('arch-modal');
    const archClose = document.getElementById('arch-close');
    const archTitle = document.getElementById('arch-title');
    const archFlow  = document.getElementById('arch-flow');
    const archProb  = document.getElementById('arch-problem');
    const archHigh  = document.getElementById('arch-highlight');

    document.querySelectorAll('.project__card').forEach(card => {
        const titleEl = card.querySelector('.project__title');
        const linksEl = card.querySelector('.project__links');
        if (!titleEl || !linksEl) return;
        const name = titleEl.textContent.trim();
        const info = archData[name];
        if (!info) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn--sm btn--primary';
        btn.innerHTML = '<i class="ri-node-tree"></i> Architecture';
        btn.addEventListener('click', () => {
            if (!archModal) return;
            if (archTitle) archTitle.textContent = name;
            if (archProb)  archProb.textContent  = info.problem;
            if (archHigh)  archHigh.textContent  = info.highlight;
            if (archFlow) {
                archFlow.innerHTML = info.nodes.map((n, idx) =>
                    `<div class="arch-node">${esc(n[0])}<small>${esc(n[1])}</small></div>${idx < info.nodes.length - 1 ? '<i class="ri-arrow-right-line arch-arrow"></i>' : ''}`
                ).join('');
            }
            archModal.classList.add('is-open');
            archModal.setAttribute('aria-hidden', 'false');
        });
        linksEl.appendChild(btn);
    });

        function closeArch() {
        if (!archModal) return;
        if (archModal.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        archModal.classList.remove('is-open');
        archModal.setAttribute('aria-hidden', 'true');
    }
    if (archClose) archClose.addEventListener('click', closeArch);
    if (archModal) archModal.addEventListener('click', e => { if (e.target === archModal) closeArch(); });

          /* --- Developer Terminal (Ctrl + `) + Secret Owner Admin Mode --- */
    const ADMIN_API_BASE = PORTFOLIO_API_BASE;
    const term      = document.getElementById('dev-term');
    const termOpen  = document.getElementById('open-terminal-btn');
    const termClose = document.getElementById('dev-term-close');
    const termOut   = document.getElementById('dev-term-output');
    const termForm  = document.getElementById('dev-term-form');
    const termIn    = document.getElementById('dev-term-input');

    const ADMIN_SESSION_KEY = 'sk_cli_admin_key';
    let adminKey = '';
    try { adminKey = sessionStorage.getItem(ADMIN_SESSION_KEY) || ''; } catch (e) {}
    let lastAdminList = [];
    let lastAdminType = '';

    function printTerm(text, cls = '') {
        if (!termOut) return;
        const div = document.createElement('div');
        if (cls) div.className = cls;
        div.textContent = text;
        termOut.appendChild(div);
        termOut.scrollTop = termOut.scrollHeight;
    }

    function toggleTerm(open) {
        if (!term) return;
        if (!open && term.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        term.classList.toggle('is-open', open);
        term.setAttribute('aria-hidden', String(!open));
        if (open) {
            if (termOut && !termOut.childElementCount) {
                printTerm("Welcome to Sanjeev Kumar Singh's Interactive CLI v2.0", 'dev-term__line--ok');
                printTerm('Type "help" to see available commands.\n');
            }
            if (termIn) setTimeout(() => termIn.focus(), 60);
        }
    }

    if (termOpen)  termOpen.addEventListener('click', () => toggleTerm(true));
    if (termClose) termClose.addEventListener('click', () => toggleTerm(false));
    if (term) term.addEventListener('click', e => { if (e.target === term) toggleTerm(false); });

    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === '`') { e.preventDefault(); toggleTerm(!term?.classList.contains('is-open')); }
        else if (e.key === 'Escape') { toggleTerm(false); closeArch(); }
    });

    async function adminFetch(path, options = {}) {
        const extraHeaders = options.headers ? options.headers : {};
        const res = await fetch(ADMIN_API_BASE + path, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'x-admin-key': adminKey,
                ...extraHeaders
            }
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
            const errMsg = data && data.message ? data.message : ('HTTP ' + res.status);
            throw new Error(errMsg);
        }
        return data;
    }

    function resolveTargetId(arg, expectedType) {
        const clean = String(arg || '').trim().replace(/^#/, '');
        if (!clean) return null;
        if (/^\d+$/.test(clean) && lastAdminType === expectedType) {
            const idx = parseInt(clean, 10) - 1;
            return lastAdminList[idx]?._id || null;
        }
        return clean;
    }

    async function handleAdminCommand(raw) {
        const rest = raw.slice(5).trim();
        const [subRaw] = rest.split(/\s+/);
        const sub  = (subRaw || 'help').toLowerCase();
        const arg  = rest.slice((subRaw || '').length).trim();

        if (sub === 'help') {
            printTerm(
                'Owner Admin Commands:\n' +
                '  admin login <password>                          — Unlock admin mode\n' +
                '  admin messages                                  — Read Contact / Quick Ping inbox\n' +
                '  admin del-msg <#num | id>                       — Delete a contact message\n' +
                '  admin notes                                     — List Visitor Wall notes\n' +
                '  admin del-note <#num | id>                      — Delete spam Visitor Wall note\n' +
                '  admin projects                                  — List MongoDB AI projects\n' +
                '  admin add-project Title | Tech | Desc | URL     — Add new project to MongoDB\n' +
                '  admin del-project <#num | id>                   — Delete project from MongoDB\n' +
                '  admin logout                                    — Lock admin session',
                'dev-term__line--ok'
            );
            return;
        }

        if (sub === 'login') {
            if (!arg) { printTerm('Usage: admin login <password>'); return; }
            try {
                adminKey = arg;
                await adminFetch('/api/admin/verify', { method: 'POST' });
                try { sessionStorage.setItem(ADMIN_SESSION_KEY, adminKey); } catch (e) {}
                printTerm('Admin Mode UNLOCKED. Type "admin help" to manage MongoDB.', 'dev-term__line--ok');
            } catch (err) {
                adminKey = '';
                try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
                printTerm('Access Denied: ' + err.message);
            }
            return;
        }

        if (sub === 'logout') {
            adminKey = '';
            lastAdminList = [];
            lastAdminType = '';
            try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
            printTerm('Admin session locked.', 'dev-term__line--ok');
            return;
        }

        if (!adminKey) {
            printTerm('Locked. Run "admin login <password>" first.');
            return;
        }

        try {
            if (sub === 'messages' || sub === 'inbox') {
                const { data } = await adminFetch('/api/admin/messages');
                lastAdminList = data || [];
                lastAdminType = 'msg';
                if (!lastAdminList.length) { printTerm('Inbox is empty.'); return; }
                printTerm('--- Contact & Quick Ping Inbox (' + lastAdminList.length + ') ---', 'dev-term__line--ok');
                lastAdminList.forEach((m, i) => {
                    const dt = m.createdAt ? new Date(m.createdAt).toLocaleDateString('en-IN') : '';
                    printTerm(`#${i + 1} [${dt}] ${m.name} <${m.email}>\n    "${m.message}"\n    ID: ${m._id}`);
                });
                return;
            }

            if (sub === 'del-msg') {
                const id = resolveTargetId(arg, 'msg');
                if (!id) { printTerm('Run "admin messages" first, then use: admin del-msg 1'); return; }
                await adminFetch('/api/admin/messages/' + encodeURIComponent(id), { method: 'DELETE' });
                printTerm('Message deleted from MongoDB.', 'dev-term__line--ok');
                return;
            }

            if (sub === 'notes' || sub === 'guestbook') {
                const { data } = await adminFetch('/api/admin/guestbook');
                lastAdminList = data || [];
                lastAdminType = 'note';
                if (!lastAdminList.length) { printTerm('Visitor Wall has no notes.'); return; }
                printTerm('--- Live Visitor Wall Notes (' + lastAdminList.length + ') ---', 'dev-term__line--ok');
                lastAdminList.forEach((n, i) => {
                    const roleLabel = n.role ? n.role : 'Visitor';
                    printTerm(`#${i + 1}${n.name} (${roleLabel}): "${n.message}"\n    ID: ${n._id}`); }); return; }  if (sub === 'del-note') { const id = resolveTargetId(arg, 'note'); if (!id) { printTerm('Run "admin notes" first, then use: admin del-note 1'); return; } await adminFetch('/api/admin/guestbook/' + encodeURIComponent(id), { method: 'DELETE' }); printTerm('Spam note removed & Visitor Wall refreshed!', 'dev-term__line--ok'); if (typeof loadGuestbook === 'function') loadGuestbook(); return; }  if (sub === 'projects') { const { data } = await adminFetch('/api/admin/projects'); lastAdminList = data || []; lastAdminType = 'proj'; if (!lastAdminList.length) { printTerm('No projects in MongoDB yet.'); return; } printTerm('--- MongoDB Projects (' + lastAdminList.length + ') ---', 'dev-term__line--ok'); lastAdminList.forEach((p, i) => { const techLabel = p.tech ? p.tech : 'Tech'; const descLabel = p.desc ? p.desc : ''; printTerm(`#${i + 1} ${p.title} (${techLabel})\n    ${descLabel}\n    ID:${p._id}`);
                });
                return;
            }

            if (sub === 'add-project') {
                const parts = arg.split('|').map(s => s.trim());
                if (parts.length < 3 || !parts[0] || !parts[1] || !parts[2]) {
                    printTerm('Usage: admin add-project Title | Tech Stack | Short Description | Optional GitHub URL');
                    return;
                }
                const [title, tech, desc, link] = parts;
                const { data } = await adminFetch('/api/admin/projects', {
                    method: 'POST',
                    body: JSON.stringify({ title, tech, desc, link })
                });
                printTerm(`Saved to MongoDB: "${data.title}" (ID: ${data._id}) — AI Concierge now knows this project!`, 'dev-term__line--ok');
                return;
            }

            if (sub === 'del-project') {
                const id = resolveTargetId(arg, 'proj');
                if (!id) { printTerm('Run "admin projects" first, then use: admin del-project 1'); return; }
                await adminFetch('/api/admin/projects/' + encodeURIComponent(id), { method: 'DELETE' });
                printTerm('Project removed from MongoDB.', 'dev-term__line--ok');
                return;
            }

            printTerm(`Unknown admin subcommand "${sub}". Type "admin help".`);
        } catch (err) {
            printTerm('Admin Error: ' + err.message);
        }
    }

    if (termForm && termIn) {
        termForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const raw = termIn.value.trim();
            if (!raw) return;
            termIn.value = '';

            const displayCmd = /^admin\s+login\s+/i.test(raw)
                ? 'admin login ••••••••'
                : raw;
            const promptUser = adminKey ? 'admin@sanjeev:~#' : 'visitor@sanjeev:~$';
            printTerm(`${promptUser}${displayCmd}`, 'dev-term__line--cmd');

            const cmd = raw.toLowerCase();
            if (cmd === 'admin' || cmd.startsWith('admin ')) {
                await handleAdminCommand(raw);
                return;
            }
            if (cmd === 'help') printTerm('Commands: whoami | skills | ls projects | internships | contact | resume | clear | exit | admin help');
            else if (cmd === 'whoami') printTerm('Sanjeev Kumar Singh — B.Tech CSE (2023-2027), AI/ML & Full-Stack Developer from Sasaram, Bihar.');
            else if (cmd === 'skills') printTerm('AI/ML: Python, ML, RAG, Agentic AI, Power BI\nFull-Stack: React, Node.js, Express, MongoDB, SQL, HTML/CSS\nCore: Java (DSA), C++, Git & GitHub');
            else if (cmd === 'ls projects' || cmd === 'projects') printTerm('1. Employee Salary Prediction (Python, ML)\n2. Amazon Sales Analysis (Power BI, 89k+ rows)\n3. PG-Life (Full-Stack Web App)\n4. AI Voice Concierge Portfolio (Node.js, MongoDB, Gemini)');
            else if (cmd === 'internships') printTerm('- Microsoft Elevate x AICTE: Power BI Intern (Feb–Mar 2026)\n- IBM: Artificial Intelligence Intern (Jun–Jul 2025)');
            else if (cmd === 'contact') printTerm('Email: sanjeevksingh.dev@gmail.com | GitHub: github.com/SanjeevKumar2005');
            else if (cmd === 'resume') { const cv = document.querySelector('a[href*="Resume"], a[download]'); if (cv) cv.click(); printTerm('Downloading assets/docs/Sanjeev Kumar Singh_Resume.pdf...', 'dev-term__line--ok'); }
            else if (cmd === 'clear') termOut.innerHTML = '';
            else if (cmd === 'exit') toggleTerm(false);
            else printTerm(`Command not found: "${raw}". Type "help" for valid commands.`);
        });
    }



    /* --- 3D Tilt & Magnetic Hover --- */
    if (window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.project__card, .suite__card').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
                const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
                card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
            });
            card.addEventListener('mouseleave', () => { card.style.transform = ''; });
        });

        document.querySelectorAll('.btn--primary, .ai-pill__trigger').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const r = btn.getBoundingClientRect();
                const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
                const dy = (e.clientY - (r.top + r.height / 2)) * 0.14;
                btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
            });
            btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
        });
    }
})();



/* ============================================================
16. AUTO-PILOT 60s VOICE TOUR + DYNAMIC JD-TO-PDF BRIEF
============================================================ */
;(function () {
    const esc = s => String(s || '').replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));

    /* ----------------------------------------------------------
    A. SELF-DRIVING 60-SECOND VOICE TOUR ("AUTO-PILOT PITCH")
    ---------------------------------------------------------- */
    const pill      = document.getElementById('ai-island-pill');
    const aiToggle  = document.getElementById('ai-island-toggle');
    const aiIsland  = document.getElementById('ai-island');
    const synth     = 'speechSynthesis' in window ? window.speechSynthesis : null;

    if (pill && aiToggle) {
        const tourBtn = document.createElement('button');
        tourBtn.type = 'button';
        tourBtn.className = 'ai-pill__tour';
        tourBtn.id = 'ai-tour-trigger';
        tourBtn.title = 'Start 60-second self-driving voice tour';
        tourBtn.innerHTML = '<i class="ri-play-circle-line"></i><span>Tour</span>';
        pill.insertBefore(tourBtn, aiToggle);

        const hud = document.createElement('div');
        hud.className = 'tour-hud';
        hud.id = 'tour-hud';
        hud.setAttribute('aria-hidden', 'true');
        hud.innerHTML = `
            <div class="tour-hud__top">
                <div class="tour-hud__meta">
                    <span class="tour-hud__live-dot"></span>
                    <span id="tour-step-label">AUTO-PILOT TOUR · 1/6</span>
                </div>
                <div class="tour-hud__controls">
                    <button type="button" class="tour-ctrl" id="tour-prev" title="Previous stop"><i class="ri-skip-back-mini-fill"></i></button>
                    <button type="button" class="tour-ctrl" id="tour-pause" title="Pause / Resume"><i class="ri-pause-mini-fill"></i></button>
                    <button type="button" class="tour-ctrl" id="tour-next" title="Next stop"><i class="ri-skip-forward-mini-fill"></i></button>
                    <button type="button" class="tour-ctrl" id="tour-mute" title="Mute / Unmute narration"><i class="ri-volume-up-line"></i></button>
                    <button type="button" class="tour-ctrl tour-ctrl--stop" id="tour-stop" title="Stop tour (Esc)"><i class="ri-close-line"></i></button>
                </div>
            </div>
            <p class="tour-hud__caption" id="tour-caption"></p>
            <div class="tour-hud__bars" id="tour-bars"></div>
        `;
        document.body.appendChild(hud);

        const stops = [
            {
                selector: '#home',
                label: 'INTRO',
                narration: "Welcome to Sanjeev Kumar Singh's portfolio. He is a B.Tech Computer Science student building practical AI, Machine Learning, and Full-Stack applications."
            },
            {
                selector: '#skills',
                label: 'TECH STACK',
                narration: 'Here is his core engineering stack — combining Python, Machine Learning, React, Node.js, MongoDB, Java DSA, and Power BI into end-to-end systems.'
            },
            {
                selector: '#projects',
                label: 'PROJECTS',
                narration: 'Explore real-world builds including Employee Salary Prediction, an 89,000-row Amazon Sales Power BI Dashboard, and PG-Life — each with an interactive system architecture breakdown.'
            },
            {
                selector: '#experience',
                label: 'INTERNSHIPS',
                narration: 'Sanjeev brings industry exposure through internships with Microsoft Elevate and AICTE in Power BI, and IBM in Artificial Intelligence.'
            },
            {
                selector: '#activity',
                label: 'LIVE GITHUB',
                narration: 'This activity dashboard syncs live with GitHub, tracking real-time commits, active repositories, and yearly contribution habits.'
            },
            {
                selector: '#suite',
                label: 'RECRUITER LAB',
                narration: 'Finally, paste any job description in the Role-Fit Analyzer to generate a tailored one-page PDF brief, or press Control Backtick to explore via the developer terminal.'
            }
        ];

        const stepLabelEl = document.getElementById('tour-step-label');
        const captionEl   = document.getElementById('tour-caption');
        const barsEl      = document.getElementById('tour-bars');
        const btnPrev     = document.getElementById('tour-prev');
        const btnPause    = document.getElementById('tour-pause');
        const btnNext     = document.getElementById('tour-next');
        const btnMute     = document.getElementById('tour-mute');
        const btnStop     = document.getElementById('tour-stop');

        let active = false;
        let paused = false;
        let muted  = false;
        let idx    = 0;
        let stepTimer = null;
        let activeSection = null;
        let runToken = 0;

        function clearSpotlight() {
            if (activeSection) {
                activeSection.classList.remove('tour-spotlight');
                activeSection = null;
            }
        }

        function pickTourVoice() {
            if (!synth) return null;
            const voices = synth.getVoices() || [];
            return (
                voices.find(v => /en[-_]IN/i.test(v.lang) && /google|neerja|natural|ravi/i.test(v.name)) ||
                voices.find(v => /en[-_]IN/i.test(v.lang)) ||
                voices.find(v => /^en/i.test(v.lang)) ||
                null
            );
        }

        function renderBars() {
            if (!barsEl) return;
            barsEl.innerHTML = stops.map((_, i) => {
                const cls = i < idx ? 'is-done' : i === idx ? 'is-current' : '';
                return `<span class="tour-hud__bar ${cls}"></span>`;
            }).join('');
        }

        function stopTour() {
            active = false;
            paused = false;
            runToken++;
            clearTimeout(stepTimer);
            if (synth) synth.cancel();
            clearSpotlight();
            hud.classList.remove('is-active');
            hud.setAttribute('aria-hidden', 'true');
            tourBtn.classList.remove('is-running');
            tourBtn.innerHTML = '<i class="ri-play-circle-line"></i><span>Tour</span>';
            if (btnPause) btnPause.innerHTML = '<i class="ri-pause-mini-fill"></i>';
        }

        function playStop(targetIdx) {
            if (!active) return;
            if (targetIdx < 0) targetIdx = 0;
            if (targetIdx >= stops.length) {
                stopTour();
                return;
            }

            idx = targetIdx;
            const token = ++runToken;
            clearTimeout(stepTimer);
            if (synth) synth.cancel();
            clearSpotlight();

            const stop = stops[idx];
            const el = document.querySelector(stop.selector);
            if (el) {
                const top = el.getBoundingClientRect().top + window.scrollY - 82;
                window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
                el.classList.add('tour-spotlight');
                activeSection = el;
            }

            if (stepLabelEl) stepLabelEl.textContent = `AUTO-PILOT · ${idx + 1}/${stops.length} · ${stop.label}`;
            if (captionEl)   captionEl.textContent   = stop.narration;
            renderBars();

            const fallbackMs = Math.max(5800, stop.narration.length * 68);
            const advance = () => {
                if (!active || paused || token !== runToken) return;
                playStop(idx + 1);
            };

            if (synth && !muted) {
                const utter = new SpeechSynthesisUtterance(stop.narration);
                const voice = pickTourVoice();
                if (voice) { utter.voice = voice; utter.lang = voice.lang; }
                else utter.lang = 'en-IN';
                utter.rate = 1.02;

                let moved = false;
                const safeNext = () => {
                    if (moved || !active || paused || token !== runToken) return;
                    moved = true;
                    clearTimeout(stepTimer);
                    stepTimer = setTimeout(advance, 900);
                };
                utter.onend   = safeNext;
                utter.onerror = safeNext;
                synth.speak(utter);

                // Safety fallback if browser speech pauses or drops onend
                stepTimer = setTimeout(safeNext, fallbackMs + 4500);
            } else {
                stepTimer = setTimeout(advance, fallbackMs);
            }
        }

        function startTour() {
            if (aiIsland && aiIsland.classList.contains('is-open')) {
                aiIsland.classList.remove('is-open');
            }
            active = true;
            paused = false;
            hud.classList.add('is-active');
            hud.setAttribute('aria-hidden', 'false');
            tourBtn.classList.add('is-running');
            tourBtn.innerHTML = '<i class="ri-stop-circle-line"></i><span>Stop</span>';
            if (btnPause) btnPause.innerHTML = '<i class="ri-pause-mini-fill"></i>';
            playStop(0);
        }

        tourBtn.addEventListener('click', () => {
            if (active) stopTour();
            else startTour();
        });

        if (btnStop) btnStop.addEventListener('click', stopTour);
        if (btnPrev) btnPrev.addEventListener('click', () => { if (active) { paused = false; if (btnPause) btnPause.innerHTML = '<i class="ri-pause-mini-fill"></i>'; playStop(idx - 1); } });
        if (btnNext) btnNext.addEventListener('click', () => { if (active) { paused = false; if (btnPause) btnPause.innerHTML = '<i class="ri-pause-mini-fill"></i>'; playStop(idx + 1); } });

        if (btnPause) {
            btnPause.addEventListener('click', () => {
                if (!active) return;
                paused = !paused;
                btnPause.innerHTML = paused ? '<i class="ri-play-mini-fill"></i>' : '<i class="ri-pause-mini-fill"></i>';
                if (paused) {
                    clearTimeout(stepTimer);
                    if (synth) synth.cancel();
                } else {
                    playStop(idx);
                }
            });
        }

        if (btnMute) {
            btnMute.addEventListener('click', () => {
                muted = !muted;
                btnMute.innerHTML = muted ? '<i class="ri-volume-mute-line"></i>' : '<i class="ri-volume-up-line"></i>';
                if (active && !paused) playStop(idx);
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && active) stopTour();
        });
        window.addEventListener('beforeunload', () => {
            if (synth) synth.cancel();
        });
    }

    /* ----------------------------------------------------------
    B. DYNAMIC JD -> TAILORED 1-PAGE CANDIDATE BRIEF (PDF)
    ---------------------------------------------------------- */
    const jdResult = document.getElementById('jd-result');
    if (jdResult && !document.getElementById('jd-brief-btn')) {
        const wrap = document.createElement('div');
        wrap.className = 'jd-brief-wrap';
        wrap.innerHTML = `
            <button type="button" class="jd-brief-btn" id="jd-brief-btn">
                <i class="ri-file-text-line"></i> Download Tailored 1-Page Brief (PDF)
            </button>
            <span class="jd-brief-note" id="jd-brief-note">ATS-ready role summary</span>
        `;
        jdResult.appendChild(wrap);

        const briefBtn  = document.getElementById('jd-brief-btn');
        const briefNote = document.getElementById('jd-brief-note');

        briefBtn.addEventListener('click', () => {
            const jdText  = (document.getElementById('jd-input')?.value || '').trim();
            const score   = (document.getElementById('jd-score-num')?.textContent || '90%').trim();
            const verdict = (document.getElementById('jd-verdict')?.textContent || '').trim();
            const matchedSkills = [...document.querySelectorAll('#jd-skills .jd-tag')].map(el => el.textContent.trim());
            const recProjectsRaw = (document.getElementById('jd-projects')?.textContent || '').replace(/^Recommended Projects:\s*/i, '').trim();

            const allProjects = [
                {
                    title: 'Employee Salary Prediction',
                    stack: 'Python, Machine Learning, Scikit-Learn, Pandas',
                    desc: 'Built an end-to-end salary estimation ML pipeline during the IBM AI Internship with feature preprocessing and evaluation.'
                },
                {
                    title: 'Amazon Sales Analysis Dashboard',
                    stack: 'Power BI, Python, Pandas, NumPy, DAX',
                    desc: 'Cleaned and analyzed 89,000+ e-commerce rows to deliver interactive executive KPIs for the Microsoft Elevate capstone.'
                },
                {
                    title: 'PG-Life Full-Stack Web App',
                    stack: 'HTML, CSS, JavaScript, PHP, MySQL',
                    desc: 'Developed a full-stack accommodation discovery platform with user authentication, city filters, and relational booking storage.'
                },
                {
                    title: 'AI Voice Concierge Portfolio Platform',
                    stack: 'Node.js, Express, MongoDB, Gemini AI, Web Speech API',
                    desc: 'Engineered a full-stack portfolio featuring multilingual voice AI, live MongoDB analytics, JD fit scoring, and an interactive CLI.'
                }
            ];

            // Sort recommended projects to the very top based on pasted JD
            const lowerRec = (recProjectsRaw + ' ' + jdText).toLowerCase();
            const prioritized = [...allProjects].sort((a, b) => {
                const aHit = lowerRec.includes(a.title.toLowerCase().split(' ')[0]) ? 1 : 0;
                const bHit = lowerRec.includes(b.title.toLowerCase().split(' ')[0]) ? 1 : 0;
                return bHit - aHit;
            });

            const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
            const skillsHtml = (matchedSkills.length ? matchedSkills : ['Python', 'Machine Learning', 'React', 'Node.js', 'MongoDB', 'Java DSA'])
                .map(s => `<span class="chip">${esc(s)}</span>`).join('');

            const projectsHtml = prioritized.slice(0, 3).map(p => `
                <div class="proj">
                    <div class="proj-head"><strong>${esc(p.title)}</strong><span>${esc(p.stack)}</span></div>
                    <p>${esc(p.desc)}</p>
                </div>
            `).join('');

            const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Sanjeev Kumar Singh — Role-Tailored Candidate Brief</title>
<style>
    @page { size: A4; margin: 13mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1a1510; background: #f6f3ec; padding: 20px; line-height: 1.48; }
    .toolbar { max-width: 780px; margin: 0 auto 14px; display: flex; justify-content: space-between; align-items: center; background: #1a130b; color: #f3d27a; padding: 10px 16px; border-radius: 10px; font-size: 13px; }
    .toolbar button { background: #e6bf5e; color: #1a130b; border: none; padding: 7px 14px; border-radius: 999px; font-weight: 700; cursor: pointer; }
    .sheet { max-width: 780px; margin: 0 auto; background: #fff; padding: 28px 32px; border-radius: 10px; box-shadow: 0 12px 34px rgba(0,0,0,0.08); }
    .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #caa34e; padding-bottom: 14px; margin-bottom: 16px; gap: 16px; }
    .name { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; color: #140f08; }
    .role { font-size: 12.5px; color: #875300; font-weight: 600; margin-top: 2px; }
    .contact { font-size: 11px; color: #4a4338; margin-top: 6px; }
    .score-box { text-align: center; background: #fdf6e4; border: 1.5px solid #caa34e; border-radius: 10px; padding: 8px 14px; flex-shrink: 0; }
    .score-num { font-size: 22px; font-weight: 800; color: #875300; line-height: 1; }
    .score-lbl { font-size: 9.5px; letter-spacing: 0.08em; text-transform: uppercase; color: #5c4b2d; margin-top: 3px; }
    .section { margin-bottom: 14px; }
    .sec-title { font-size: 11px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #875300; border-bottom: 1px solid #ece4d0; padding-bottom: 4px; margin-bottom: 8px; }
    .verdict { font-size: 12.5px; background: #faf7f0; border-left: 3px solid #caa34e; padding: 8px 12px; border-radius: 4px; }
    .jd-ref { font-size: 10.5px; color: #665d4f; margin-top: 6px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { font-size: 11px; font-weight: 600; background: #f8eed4; color: #6b4100; border: 1px solid #e2c57c; padding: 3px 9px; border-radius: 999px; }
    .proj { margin-bottom: 9px; }
    .proj-head { display: flex; justify-content: space-between; gap: 10px; font-size: 12.5px; }
    .proj-head span { font-size: 10.5px; color: #875300; font-weight: 600; }
    .proj p { font-size: 11.5px; color: #3d372e; margin-top: 2px; }
    .two-col { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 18px; }
    .item { margin-bottom: 7px; font-size: 11.5px; }
    .item strong { display: block; font-size: 12px; color: #140f08; }
    .item small { color: #7a6d59; font-size: 10.5px; }
    .foot { margin-top: 12px; padding-top: 8px; border-top: 1px solid #ece4d0; display: flex; justify-content: space-between; font-size: 10px; color: #7a6d59; }
    @media print {
        body { background: #fff; padding: 0; }
        .toolbar { display: none; }
        .sheet { box-shadow: none; padding: 0; border-radius: 0; max-width: 100%; }
    }
</style>
</head>
<body>
    <div class="toolbar">
        <span>Role-Tailored 1-Page Executive Brief · Generated Live</span>
        <button type="button" onclick="window.print()">Save / Print as PDF</button>
    </div>
    <div class="sheet">
        <div class="head">
            <div>
                <div class="name">Sanjeev Kumar Singh</div>
                <div class="role">AI/ML &amp; Full-Stack Web Developer · B.Tech CSE (2023–2027)</div>
                <div class="contact">sanjeevksingh.dev@gmail.com &nbsp;|&nbsp; github.com/SanjeevKumar2005 &nbsp;|&nbsp; Sasaram, Bihar, India</div>
            </div>
            <div class="score-box">
                <div class="score-num">${esc(score)}</div>
                <div class="score-lbl">Role Match</div>
            </div>
        </div>

        <div class="section">
            <div class="sec-title">Tailored Role Alignment</div>
            <div class="verdict">${esc(verdict || 'Strong technical fit across AI/ML and Full-Stack Development backed by IBM and Microsoft Elevate internships.')}</div>
            ${jdText ? `<div class="jd-ref"><strong>Target Role Context:</strong> ${esc(jdText.slice(0, 180))}${jdText.length > 180 ? '...' : ''}</div>` : ''}
        </div>

        <div class="section">
            <div class="sec-title">Key Matched Skills</div>
            <div class="chips">${skillsHtml}</div>
        </div>

        <div class="section">
            <div class="sec-title">Most Relevant Projects</div>
            ${projectsHtml}
        </div>

        <div class="two-col">
            <div class="section">
                <div class="sec-title">Internship Experience</div>
                <div class="item"><strong>Power BI Intern — Microsoft Elevate × AICTE</strong><small>Feb 2026 – Mar 2026 · Built executive dashboards &amp; multi-source ETL models</small></div>
                <div class="item"><strong>Artificial Intelligence Intern — IBM</strong><small>Jun 2025 – Jul 2025 · Delivered applied AI/ML models &amp; software design</small></div>
            </div>
            <div class="section">
                <div class="sec-title">Education &amp; Credentials</div>
                <div class="item"><strong>B.Tech in Computer Science &amp; Engg.</strong><small>Sityog Institute of Technology · CGPA: 7.93 (2023–2027)</small></div>
                <div class="item"><strong>Verified Certifications</strong><small>ISRO (IIRS) AI/ML · Oracle Agentic AI · Google AI · IBM AI</small></div>
            </div>
        </div>

        <div class="foot">
            <span>Generated via Sanjeev Kumar Singh's Interactive AI Portfolio</span>
            <span>Date: ${esc(today)}</span>
        </div>
    </div>
</body>
</html>`;

            const win = window.open('', '_blank', 'width=880,height=980');
            if (!win) {
                if (briefNote) briefNote.textContent = 'Allow popups to open the PDF brief.';
                return;
            }
            win.document.open();
            win.document.write(html);
            win.document.close();
            if (briefNote) briefNote.textContent = 'Brief opened — choose "Save as PDF"!';
            setTimeout(() => {
                try { win.focus(); win.print(); } catch (e) {}
            }, 350);
        });
    }
})();


/* ============================================================
17. LUXURY MICRO-ANIMATIONS (Scroll Bar, Count-Up, Wave, Cursor, Sparkles)
============================================================ */
;(function () {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* --- 1. Hairline Gold Scroll Progress Bar --- */
    const progWrap = document.createElement('div');
    progWrap.className = 'scroll-progress';
    progWrap.setAttribute('aria-hidden', 'true');
    const progBar = document.createElement('div');
    progBar.className = 'scroll-progress__bar';
    progWrap.appendChild(progBar);
    document.body.appendChild(progWrap);

    function syncProgressBar() {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
        progBar.style.transform = `scaleX(${pct.toFixed(4)})`;
    }
    window.addEventListener('scroll', syncProgressBar, { passive: true });
    window.addEventListener('resize', syncProgressBar);
    syncProgressBar();

    /* --- 2. Unified Golden Mouse-Follow Spotlight --- */
    const spotlightSelectors = '.edu-card, .contact__card, .about__stat-box, .gh-profile-card, .gh-event-card, .gh-repo-card, .suite__card';
    document.querySelectorAll(spotlightSelectors).forEach(card => {
        card.classList.add('lux-spotlight');
        card.addEventListener('mousemove', (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--lx', `${e.clientX - r.left}px`);
            card.style.setProperty('--ly', `${e.clientY - r.top}px`);
        });
    });

    /* --- 3. Smooth Number Count-Up (About + Live GitHub Stats) --- */
    function animateNumber(targetVal, onFrame, duration = 1100) {
        if (reduce || !Number.isFinite(targetVal) || targetVal <= 0) {
            onFrame(targetVal);
            return;
        }
        const start = performance.now();
        function tick(now) {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            onFrame(Math.round(targetVal * eased));
            if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    const aboutNums = document.querySelectorAll('.about__stat-num');
    if (aboutNums.length && 'IntersectionObserver' in window) {
        const aboutObs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const textNode = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
                if (textNode) {
                    const target = parseInt(textNode.textContent.trim(), 10);
                    if (!Number.isNaN(target)) {
                        animateNumber(target, val => { textNode.textContent = String(val); }, 950);
                    }
                }
                aboutObs.unobserve(el);
            });
        }, { threshold: 0.45 });
        aboutNums.forEach(el => aboutObs.observe(el));
    }

    // Live GitHub counters: animate smoothly the moment real numbers arrive from API
    ['gh-repos', 'gh-followers', 'gh-contribs'].forEach(id => {
        const el = document.getElementById(id);
        if (!el || typeof MutationObserver === 'undefined') return;
        let animating = false;
        let lastAnimated = '';
        const mo = new MutationObserver(() => {
            if (animating) return;
            const raw = el.textContent.trim();
            if (!raw || raw === '--' || raw === lastAnimated) return;
            const num = parseInt(raw.replace(/,/g, ''), 10);
            if (Number.isNaN(num) || num <= 0) return;

            lastAnimated = num.toLocaleString('en-IN');
            animating = true;
            animateNumber(num, val => {
                el.textContent = val.toLocaleString('en-IN');
                if (val === num) setTimeout(() => { animating = false; }, 50);
            }, 1150);
        });
        mo.observe(el, { childList: true, characterData: true, subtree: true });
    });

    /* --- 4. GitHub Habit Grid Diagonal Wave Reveal --- */
    const habitGrid = document.getElementById('gh-habit-grid');
    if (habitGrid && !reduce) {
        let wavePlayed = false;

        function prepareWave() {
            const cells = habitGrid.querySelectorAll('.gh-habit-cell');
            if (!cells.length) return false;
            cells.forEach((cell, i) => {
                const col = i % 7;
                const row = Math.floor(i / 7);
                cell.style.setProperty('--wave-d', `${(col + row) * 34}ms`);
                cell.classList.add('is-wave-init');
            });
            return true;
        }

        function triggerWave() {
            if (wavePlayed) return;
            const cells = habitGrid.querySelectorAll('.gh-habit-cell');
            if (!cells.length) return;
            wavePlayed = true;
            cells.forEach(cell => cell.classList.add('is-wave-in'));
        }

        const habitObs = 'IntersectionObserver' in window
            ? new IntersectionObserver(entries => {
                if (entries[0].isIntersecting) triggerWave();
            }, { threshold: 0.25 })
            : null;
        if (habitObs) habitObs.observe(habitGrid);

        if (typeof MutationObserver !== 'undefined') {
            const gridMo = new MutationObserver(() => {
                wavePlayed = false;
                if (prepareWave()) {
                    const rect = habitGrid.getBoundingClientRect();
                    if (rect.top < window.innerHeight && rect.bottom > 0) triggerWave();
                }
            });
            gridMo.observe(habitGrid, { childList: true });
        }
    }


    /* --- 6. Subtle Golden Sparkle Burst on Key Actions --- */
    function sparkleBurst(el) {
        if (reduce || !el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;

        for (let i = 0; i < 10; i++) {
            const p = document.createElement('span');
            p.className = 'lux-sparkle';
            const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
            const dist  = 24 + Math.random() * 28;
            p.style.left = `${cx}px`;
            p.style.top  = `${cy}px`;
            p.style.setProperty('--tx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
            p.style.setProperty('--ty', `${(Math.sin(angle) * dist).toFixed(1)}px`);
            document.body.appendChild(p);
            setTimeout(() => p.remove(), 700);
        }
    }

    ['live-clap-btn', 'gb-submit-btn', 'jd-submit-btn', 'form-btn', 'ping-submit-btn'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener('click', () => sparkleBurst(btn));
    });
})();

/* ============================================================
18. LOADING SKELETON SCREENS (#24) + TYPOGRAPHY REVEAL (#4)
============================================================ */
;(function () {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* --- #24: Inject Shimmer Skeletons While Live APIs Load --- */
    function renderEventSkeletons(el) {
        if (!el) return;
        el.innerHTML = Array.from({ length: 3 }, () => `
            <div class="sk-card" aria-hidden="true">
                <div class="sk-avatar sk-shimmer"></div>
                <div class="sk-body">
                    <div class="sk-row">
                        <span class="sk-pill sk-shimmer"></span>
                        <span class="sk-line sk-line--sm sk-shimmer"></span>
                    </div>
                    <span class="sk-line sk-line--md sk-shimmer"></span>
                    <span class="sk-line sk-shimmer"></span>
                </div>
            </div>
        `).join('');
    }

    function renderRepoSkeletons(el) {
        if (!el) return;
        el.innerHTML = Array.from({ length: 2 }, () => `
            <div class="sk-card sk-card--stack" aria-hidden="true">
                <span class="sk-line sk-line--lg sk-shimmer"></span>
                <span class="sk-line sk-shimmer"></span>
                <div class="sk-row">
                    <span class="sk-line sk-line--sm sk-shimmer"></span>
                    <span class="sk-line sk-line--sm sk-shimmer"></span>
                </div>
            </div>
        `).join('');
    }

    function renderHabitSkeletons(el) {
        if (!el) return;
        el.innerHTML = Array.from({ length: 42 }, () =>
            '<span class="sk-habit-cell sk-shimmer" aria-hidden="true"></span>'
        ).join('');
    }

    function renderGuestbookSkeletons(el) {
        if (!el) return;
        el.innerHTML = Array.from({ length: 3 }, () => `
            <div class="sk-card sk-card--stack" aria-hidden="true">
                <div class="sk-row">
                    <span class="sk-line sk-line--sm sk-shimmer"></span>
                    <span class="sk-pill sk-shimmer"></span>
                </div>
                <span class="sk-line sk-line--md sk-shimmer"></span>
            </div>
        `).join('');
    }

    const ghEvents = document.getElementById('gh-events-list');
    const ghRepos  = document.getElementById('gh-repos-list');
    const ghHabit  = document.getElementById('gh-habit-grid');
    const gbList   = document.getElementById('gb-list');
    const ghRefreshBtn = document.getElementById('gh-refresh-btn');

    const isStillLoading = (el, cls) => {
        const box = el ? el.querySelector(cls) : null;
        return Boolean(box && /loading/i.test(box.textContent));
    };

    if (isStillLoading(ghEvents, '.gh-empty')) renderEventSkeletons(ghEvents);
    if (isStillLoading(ghRepos,  '.gh-empty')) renderRepoSkeletons(ghRepos);
    if (isStillLoading(ghHabit,  '.gh-empty')) renderHabitSkeletons(ghHabit);
    if (isStillLoading(gbList,   '.gb-empty')) renderGuestbookSkeletons(gbList);

    if (ghRefreshBtn) {
        ghRefreshBtn.addEventListener('click', () => {
            renderEventSkeletons(ghEvents);
            renderRepoSkeletons(ghRepos);
        }, true);
    }

    /* --- #4: Expressive Editorial Clip-Path Reveal on Section Titles --- */
    if (!reduce && 'IntersectionObserver' in window) {
        const titles = document.querySelectorAll('.section__title');
        if (titles.length) {
            titles.forEach(t => t.classList.add('lux-typo'));

            const titleObs = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-revealed');
                        titleObs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15 });

            titles.forEach(t => titleObs.observe(t));
        }
    }
})();












/* ============================================================
19. V2 HOLOGRAPHIC 3D NEURAL SKILLS CORE (Removable Block)
============================================================ */
;(function () {
    const skillHub = document.getElementById('skill-hub');
    if (!skillHub || !skillHub.parentElement) return;

    const container = skillHub.parentElement;

    // 1. Controls Bar: View Toggle + Category Focus Pills
    const controlsBar = document.createElement('div');
    controlsBar.className = 'skills-controls-bar';
    controlsBar.innerHTML = `
        <div class="skills-switch">
            <button type="button" class="skills-switch__btn is-active" data-view="globe">
                <i class="ri-global-line"></i> 3D Neural Core
            </button>
            <button type="button" class="skills-switch__btn" data-view="circuit">
                <i class="ri-node-tree"></i> Circuit View
            </button>
        </div>
        <div class="skills-cat-bar" id="skills-cat-bar">
            <button type="button" class="skills-cat-btn is-active" data-cat="all">All (16)</button>
            <button type="button" class="skills-cat-btn" data-cat="ai">AI / ML</button>
            <button type="button" class="skills-cat-btn" data-cat="web">Full-Stack</button>
            <button type="button" class="skills-cat-btn" data-cat="core">Data &amp; Core</button>
        </div>
    `;
    container.insertBefore(controlsBar, skillHub);

    // 2. Holographic Chamber + Crisp Glass Nodes + Inspector
    const globeWrap = document.createElement('div');
    globeWrap.className = 'skills-globe-wrap';
    globeWrap.innerHTML = `
        <div class="skills-globe-stage" id="skills-globe-stage">
            <span class="globe-corner globe-corner--tl"></span>
            <span class="globe-corner globe-corner--tr"></span>
            <span class="globe-corner globe-corner--bl"></span>
            <span class="globe-corner globe-corner--br"></span>

            <span class="skills-globe__hud-tl">
                <span class="skills-globe__live-dot"></span> NEURAL STACK · 3D
            </span>
            <span class="skills-globe__hud-tr">
                <i class="ri-drag-move-2-line"></i> Drag 360°
            </span>
            <span class="skills-globe__hud-bl" id="globe-telemetry">X: 014° · Y: 000° · 16 NODES</span>

            <canvas id="skills-globe-canvas" aria-hidden="true"></canvas>
            <div class="skills-globe-nodes" id="skills-globe-nodes"></div>
        </div>

        <div class="skills-globe__inspector" id="skills-globe-inspector">
            <div class="skills-globe__inspector-left">
                <div class="skills-globe__icon-box" id="globe-icon-box"><i class="ri-cpu-line"></i></div>
                <div>
                    <span class="skills-globe__tag" id="globe-tag">INTERACTIVE 3D STACK</span>
                    <strong class="skills-globe__skill-name" id="globe-name">16 Production &amp; AI Technologies</strong>
                    <p class="skills-globe__skill-note" id="globe-note">Drag to rotate the neural sphere, filter by domain, or click any node to inspect.</p>
                </div>
            </div>
            <div class="skills-globe__meter">
                <span class="skills-globe__meter-label" id="globe-meter-label">STACK READINESS · 94%</span>
                <div class="skills-globe__meter-track">
                    <span class="skills-globe__meter-fill" id="globe-meter-fill"></span>
                </div>
            </div>
        </div>
    `;
    container.insertBefore(globeWrap, skillHub);

    const stage       = document.getElementById('skills-globe-stage');
    const canvas      = document.getElementById('skills-globe-canvas');
    const ctx         = canvas.getContext('2d');
    const nodesLayer  = document.getElementById('skills-globe-nodes');
    const catBar      = document.getElementById('skills-cat-bar');
    const telemetryEl = document.getElementById('globe-telemetry');
    const iconBoxEl   = document.getElementById('globe-icon-box');
    const tagEl       = document.getElementById('globe-tag');
    const nameEl      = document.getElementById('globe-name');
    const noteEl      = document.getElementById('globe-note');
    const meterLblEl  = document.getElementById('globe-meter-label');
    const meterFillEl = document.getElementById('globe-meter-fill');
    const switchBtns  = controlsBar.querySelectorAll('.skills-switch__btn');
    const catBtns     = controlsBar.querySelectorAll('.skills-cat-btn');

    const skillsData = [
        { name: 'Python',           group: 'ai',   cat: 'AI / ML',    icon: 'ri-code-s-slash-line', level: 94, note: 'Primary language for ML pipelines, Pandas ETL, and AI backends.' },
        { name: 'Machine Learning', group: 'ai',   cat: 'AI / ML',    icon: 'ri-cpu-line',          level: 90, note: 'Delivered Employee Salary Prediction model during IBM Internship.' },
        { name: 'RAG & GenAI',      group: 'ai',   cat: 'AI / ML',    icon: 'ri-sparkling-2-line',  level: 92, note: 'Retrieval-Augmented Generation & live Gemini Voice AI workflows.' },
        { name: 'Agentic AI',       group: 'ai',   cat: 'AI / ML',    icon: 'ri-robot-line',        level: 88, note: 'Oracle Certified Foundations Associate in multi-agent AI systems.' },
        { name: 'React',            group: 'web',  cat: 'Full-Stack', icon: 'ri-reactjs-line',      level: 88, note: 'Component-driven interactive web interfaces and modular state design.' },
        { name: 'Node.js',          group: 'web',  cat: 'Full-Stack', icon: 'ri-nodejs-line',       level: 91, note: 'Production Express APIs, JWT security, and real-time integrations.' },
        { name: 'Express.js',       group: 'web',  cat: 'Full-Stack', icon: 'ri-terminal-box-line', level: 90, note: 'REST backend with Helmet, rate limiting, and Nodemailer automation.' },
        { name: 'MongoDB',          group: 'web',  cat: 'Full-Stack', icon: 'ri-leaf-line',         level: 90, note: 'Atlas cloud database powering live views, visitor wall, and contacts.' },
        { name: 'JavaScript',       group: 'web',  cat: 'Full-Stack', icon: 'ri-javascript-line',   level: 93, note: 'Modern ES6+, Canvas engines, async APIs, and micro-interactions.' },
        { name: 'HTML / CSS',       group: 'web',  cat: 'Full-Stack', icon: 'ri-html5-line',        level: 95, note: 'Responsive architecture, glassmorphism, and GPU-accelerated UI.' },
        { name: 'SQL / MySQL',      group: 'core', cat: 'Data & Core', icon: 'ri-database-2-line',  level: 86, note: 'Relational database schema & booking logic for PG-Life platform.' },
        { name: 'Power BI',         group: 'core', cat: 'Data & Core', icon: 'ri-bar-chart-box-line', level: 92, note: 'Analyzed 89,000+ Amazon sales records (Microsoft Elevate capstone).' },
        { name: 'Pandas / NumPy',   group: 'ai',   cat: 'AI / ML',    icon: 'ri-pulse-line',        level: 89, note: 'High-volume dataset cleaning, transformation, and feature engineering.' },
        { name: 'Java (DSA)',       group: 'core', cat: 'Data & Core', icon: 'ri-cup-line',         level: 89, note: 'Consistent Data Structures & Algorithms practice for software roles.' },
        { name: 'C++',              group: 'core', cat: 'Data & Core', icon: 'ri-code-box-line',    level: 84, note: 'Object-Oriented Programming and core computer science foundations.' },
        { name: 'Git & GitHub',     group: 'core', cat: 'Data & Core', icon: 'ri-git-branch-line',  level: 93, note: 'Branching workflows, open-source repos, and live commit tracking.' }
    ];

    // Evenly distribute 16 nodes on 3D Fibonacci Sphere
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const nodes = skillsData.map((item, i) => {
        const y = 1 - (i / (skillsData.length - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;

        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'globe-node';
        el.innerHTML = `<i class="${item.icon}"></i><span>${item.name}</span>`;
        nodesLayer.appendChild(el);

        return {
            ...item,
            el,
            x: Math.cos(theta) * r,
            y,
            z: Math.sin(theta) * r,
            px: 0, py: 0, pz: 0
        };
    });

    // Connect nearby 3D neighbors
    const edges = [];
    for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
            const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y, nodes[i].z - nodes[j].z);
            if (dist < 0.98) edges.push([i, j]);
        }
    }

    // Live Synaptic Energy Pulses traveling along 3D neural edges
    const pulses = Array.from({ length: 14 }, (_, i) => ({
        edgeIdx: Math.floor((i / 14) * edges.length),
        t: Math.random(),
        speed: 0.008 + Math.random() * 0.011,
        dir: Math.random() > 0.5 ? 1 : -1
    }));

    // Ambient 3D floating gold stardust around the sphere
    const stars = Array.from({ length: 42 }, () => {
        const a = Math.random() * Math.PI * 2;
        const b = Math.acos(2 * Math.random() - 1);
        const rad = 1.08 + Math.random() * 0.45;
        return {
            x: Math.sin(b) * Math.cos(a) * rad,
            y: Math.cos(b) * rad,
            z: Math.sin(b) * Math.sin(a) * rad,
            size: 1 + Math.random() * 1.6,
            phase: Math.random() * Math.PI * 2
        };
    });

    // Central 3D Rotating Golden Octahedron Reactor
    const coreVerts = [
        [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]
    ];
    const coreEdges = [
        [0,2],[0,3],[0,4],[0,5],
        [1,2],[1,3],[1,4],[1,5],
        [2,4],[4,3],[3,5],[5,2]
    ];

    let W = 800, H = 480, dpr = 1, radius = 175;
    let rotX = 0.24, rotY = 0;
    let velX = 0.0009, velY = 0.0046;
    let coreSpin = 0;
    let dragging = false, lastX = 0, lastY = 0, movedDist = 0;
    let hoveredIdx = -1, selectedIdx = -1;
    let activeCat = 'all';
    let currentView = 'globe';
    let inViewport = true;
    let rafId = null;

    function resizeGlobe() {
        const rect = stage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = rect.width;
        H = rect.height;
        radius = Math.min(W, H) * (W < 520 ? 0.34 : 0.36);
        canvas.width  = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function rotatePoint(x, y, z, rx = rotX, ry = rotY) {
        const cy = Math.cos(ry), sy = Math.sin(ry);
        const cx = Math.cos(rx), sx = Math.sin(rx);
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        return { x: x1, y: y2, z: z2 };
    }

    function project(p, rad = radius) {
        const fov = radius * 3.1;
        const scale = fov / (fov - p.z * rad);
        return {
            x: W / 2 + p.x * rad * scale,
            y: H / 2 + p.y * rad * scale,
            z: p.z,
            scale
        };
    }

    function drawOrbitalRing(tiltX, tiltZ, radMult, isDark, dashed = false) {
        ctx.save();
        ctx.beginPath();
        const segs = 72;
        for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const x = Math.cos(a), y = 0, z = Math.sin(a);
            const y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX);
            const z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX);
            const x2 = x * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
            const y2 = x * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);

            const pr = project(rotatePoint(x2, y2, z1), radius * radMult);
            if (i === 0) ctx.moveTo(pr.x, pr.y);
            else ctx.lineTo(pr.x, pr.y);
        }
        if (dashed) ctx.setLineDash([4, 7]);
        ctx.strokeStyle = isDark ? 'rgba(202, 163, 78, 0.20)' : 'rgba(138, 86, 0, 0.20)';
        ctx.lineWidth = dashed ? 1 : 1.25;
        ctx.stroke();
        ctx.restore();
    }

    function drawCenterCore(isDark) {
        const coreR = radius * 0.26;
        // Soft luminous core halo
        const halo = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, coreR * 2.5);
        if (isDark) {
            halo.addColorStop(0, 'rgba(243, 210, 122, 0.34)');
            halo.addColorStop(0.45, 'rgba(202, 163, 78, 0.10)');
            halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
            halo.addColorStop(0, 'rgba(202, 163, 78, 0.36)');
            halo.addColorStop(0.45, 'rgba(138, 86, 0, 0.10)');
            halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, coreR * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Rotating 3D Golden Octahedron Wireframe
        const pts = coreVerts.map(([x, y, z]) => {
            const p = rotatePoint(x, y, z, rotX * 0.8 + coreSpin * 0.7, -rotY * 0.6 - coreSpin * 1.1);
            return project(p, coreR);
        });

        ctx.beginPath();
        coreEdges.forEach(([a, b]) => {
            ctx.moveTo(pts[a].x, pts[a].y);
            ctx.lineTo(pts[b].x, pts[b].y);
        });
        ctx.strokeStyle = isDark ? 'rgba(243, 210, 122, 0.62)' : 'rgba(135, 83, 0, 0.55)';
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Crisp SK Core Emblem
        ctx.save();
        ctx.font = `400 ${Math.round(coreR * 0.68)}px "Instrument Serif", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isDark ? '#fff5dc' : '#422800';
        ctx.shadowColor = isDark ? 'rgba(243, 210, 122, 0.8)' : 'rgba(202, 163, 78, 0.45)';
        ctx.shadowBlur = 14;
        ctx.fillText('SK', W / 2, H / 2 + 1);
        ctx.restore();
    }

    function updateInspector(idx) {
        const item = idx >= 0 ? nodes[idx] : null;
        if (item) {
            if (iconBoxEl) iconBoxEl.innerHTML = `<i class="${item.icon}"></i>`;
            if (tagEl) tagEl.textContent = item.cat;
            if (nameEl) nameEl.textContent = item.name;
            if (noteEl) noteEl.textContent = item.note;
            if (meterLblEl) meterLblEl.textContent = `PROFICIENCY · ${item.level}%`;
            if (meterFillEl) meterFillEl.style.width = `${item.level}%`;
        } else {
            const count = activeCat === 'all' ? nodes.length : nodes.filter(n => n.group === activeCat).length;
            if (iconBoxEl) iconBoxEl.innerHTML = '<i class="ri-cpu-line"></i>';
            if (tagEl) tagEl.textContent = 'INTERACTIVE 3D STACK';
            if (nameEl) nameEl.textContent = `${count} Active Technologies`;
            if (noteEl) noteEl.textContent = 'Drag to rotate the neural sphere, filter by domain, or click any node to inspect.';
            if (meterLblEl) meterLblEl.textContent = 'STACK READINESS · 94%';
            if (meterFillEl) meterFillEl.style.width = '94%';
        }
    }

    // Bind Node Hover / Click
    nodes.forEach((n, idx) => {
        n.el.addEventListener('mouseenter', () => {
            hoveredIdx = idx;
            updateInspector(idx);
        });
        n.el.addEventListener('mouseleave', () => {
            if (hoveredIdx === idx) hoveredIdx = -1;
            updateInspector(selectedIdx);
        });
        n.el.addEventListener('click', (e) => {
            if (movedDist > 6) return;
            e.stopPropagation();
            selectedIdx = selectedIdx === idx ? -1 : idx;
            updateInspector(selectedIdx);
        });
    });

    function renderGlobe() {
        if (currentView !== 'globe' || !inViewport) {
            rafId = null;
            return;
        }

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        ctx.clearRect(0, 0, W, H);
        coreSpin += 0.011;

        if (!dragging) {
            rotY += velY;
            rotX += velX;
            velY += (0.0038 - velY) * 0.03;
            velX += (0.0007 - velX) * 0.03;
        }

        // Update Telemetry HUD
        if (telemetryEl) {
            const degX = String(Math.round((((rotX * 180) / Math.PI) % 360 + 360) % 360)).padStart(3, '0');
            const degY = String(Math.round((((rotY * 180) / Math.PI) % 360 + 360) % 360)).padStart(3, '0');
            const activeCount = activeCat === 'all' ? nodes.length : nodes.filter(n => n.group === activeCat).length;
            telemetryEl.textContent = `X: ${degX}° · Y: ${degY}° · ${activeCount} NODES`;
        }

        // 1. Ambient 3D Gold Stardust
        stars.forEach(s => {
            s.phase += 0.03;
            const pr = project(rotatePoint(s.x, s.y, s.z, rotX * 0.45, rotY * 0.45));
            const alpha = (0.2 + 0.5 * ((pr.z + 1) / 2)) * (0.55 + 0.45 * Math.sin(s.phase));
            ctx.fillStyle = isDark ? `rgba(243, 210, 122, ${alpha.toFixed(2)})` : `rgba(138, 86, 0, ${(alpha * 0.7).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(pr.x, pr.y, s.size * pr.scale * 0.8, 0, Math.PI * 2);
            ctx.fill();
        });

        // 2. Dual Gyro Orbital Rings
        drawOrbitalRing(0.18, 0.08, 1.04, isDark, false);
        drawOrbitalRing(Math.PI / 2.15, 0.45 + coreSpin * 0.15, 1.12, isDark, true);
        drawOrbitalRing(-Math.PI / 2.3, -0.4, 0.86, isDark, true);

        // 3. Project All 16 Skill Nodes
        const focusIdx = hoveredIdx >= 0 ? hoveredIdx : selectedIdx;
        nodes.forEach((n) => {
            const p = rotatePoint(n.x, n.y, n.z);
            const pr = project(p);
            n.px = pr.x;
            n.py = pr.y;
            n.pz = pr.z;
            n.scale = pr.scale;
        });

        // 4. Neural Connections
        edges.forEach(([a, b]) => {
            const na = nodes[a], nb = nodes[b];
            const catMatch = activeCat === 'all' || (na.group === activeCat && nb.group === activeCat);
            const isHi = focusIdx === a || focusIdx === b;
            const depth = ((na.pz + nb.pz) / 2 + 1) / 2;

            ctx.beginPath();
            ctx.moveTo(na.px, na.py);
            ctx.lineTo(nb.px, nb.py);
            if (isHi) {
                ctx.strokeStyle = isDark ? `rgba(243, 210, 122, ${0.48 + depth * 0.45})` : `rgba(135, 83, 0, ${0.48 + depth * 0.45})`;
                ctx.lineWidth = 1.65;
            } else if (catMatch) {
                ctx.strokeStyle = isDark ? `rgba(202, 163, 78, ${0.07 + depth * 0.18})` : `rgba(138, 86, 0, ${0.08 + depth * 0.20})`;
                ctx.lineWidth = 0.95;
            } else {
                ctx.strokeStyle = isDark ? 'rgba(202, 163, 78, 0.035)' : 'rgba(138, 86, 0, 0.04)';
                ctx.lineWidth = 0.6;
            }
            ctx.stroke();
        });

        // 5. Center Glowing 3D Crystal Core
        drawCenterCore(isDark);

        // 6. Live Synaptic Energy Pulses along Edges
        pulses.forEach(p => {
            p.t += p.speed * p.dir;
            if (p.t >= 1 || p.t <= 0) {
                p.edgeIdx = Math.floor(Math.random() * edges.length);
                p.dir = Math.random() > 0.5 ? 1 : -1;
                p.t = p.dir > 0 ? 0 : 1;
            }
            const [a, b] = edges[p.edgeIdx];
            const na = nodes[a], nb = nodes[b];
            if (activeCat !== 'all' && na.group !== activeCat && nb.group !== activeCat) return;

            const px = na.px + (nb.px - na.px) * p.t;
            const py = na.py + (nb.py - na.py) * p.t;
            const depth = ((na.pz + nb.pz) / 2 + 1) / 2;
            const rad = 2.6 + depth * 2.8;

            const g = ctx.createRadialGradient(px, py, 0, px, py, rad * 2.2);
            g.addColorStop(0, isDark ? 'rgba(255, 250, 224, 0.98)' : 'rgba(180, 114, 8, 0.95)');
            g.addColorStop(0.45, isDark ? 'rgba(243, 210, 122, 0.55)' : 'rgba(202, 163, 78, 0.45)');
            g.addColorStop(1, 'rgba(243, 210, 122, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, rad * 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        // 7. Position Crisp HTML Glass Skill Nodes with True 3D Depth
        nodes.forEach((n, idx) => {
            const depth = (n.pz + 1) / 2; // 0 (back) -> 1 (front)
            const isHi  = idx === focusIdx;
            const isDim = activeCat !== 'all' && n.group !== activeCat;
            const sc    = (0.72 + depth * 0.36) * (isHi ? 1.12 : 1);
            const alpha = isHi ? 1 : (0.26 + depth * 0.74);

            n.el.style.transform = `translate3d(${n.px.toFixed(1)}px, ${n.py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${sc.toFixed(3)})`;
            n.el.style.opacity   = alpha.toFixed(2);
            n.el.style.zIndex    = isHi ? '50' : String(Math.round(depth * 30) + 2);
            n.el.classList.toggle('is-highlighted', isHi);
            n.el.classList.toggle('is-dimmed', isDim);
        });

        rafId = requestAnimationFrame(renderGlobe);
    }

    function startLoop() {
        if (!rafId && currentView === 'globe' && inViewport) {
            rafId = requestAnimationFrame(renderGlobe);
        }
    }

    // Smooth 360° Drag Rotation across Entire Stage (Mouse & Touch)
    stage.addEventListener('pointerdown', (e) => {
        dragging = true;
        movedDist = 0;
        lastX = e.clientX;
        lastY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDist += Math.hypot(dx, dy);
        rotY += dx * 0.007;
        rotX -= dy * 0.007;
        velY = dx * 0.004;
        velX = -dy * 0.004;
        lastX = e.clientX;
        lastY = e.clientY;
    });

    window.addEventListener('pointerup', () => { dragging = false; });
    window.addEventListener('pointercancel', () => { dragging = false; });

    // Category Filter Switching
    catBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            catBtns.forEach(b => b.classList.remove('is-active'));
            btn.classList.add('is-active');
            activeCat = btn.dataset.cat;
            selectedIdx = -1;
            hoveredIdx = -1;
            velY = 0.014; // Subtle celebratory spin on filter switch
            updateInspector(-1);
        });
    });

    // View Switcher (3D Neural Core <-> Circuit View)
    function setView(view) {
        currentView = view;
        switchBtns.forEach(b => b.classList.toggle('is-active', b.dataset.view === view));
        globeWrap.classList.toggle('is-hidden-view', view !== 'globe');
        catBar.classList.toggle('is-hidden-view', view !== 'globe');
        skillHub.classList.toggle('is-hidden-view', view !== 'circuit');

        if (view === 'globe') {
            resizeGlobe();
            startLoop();
        } else {
            skillHub.classList.remove('is-visible');
            window.dispatchEvent(new Event('skillhub:redraw'));
            requestAnimationFrame(() => skillHub.classList.add('is-visible'));
        }
    }

    switchBtns.forEach(btn => btn.addEventListener('click', () => setView(btn.dataset.view)));

    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries) => {
            inViewport = entries[0].isIntersecting;
            if (inViewport) startLoop();
        }, { threshold: 0.05 });
        obs.observe(globeWrap);
    }

    window.addEventListener('resize', resizeGlobe);
    setView('globe');
})();



/* Experience Cards Mouse-Follow Golden Spotlight */
document.querySelectorAll('.exp-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--ex', `${e.clientX - r.left}px`);
        card.style.setProperty('--ey', `${e.clientY - r.top}px`);
    });
});






/* ============================================================
20. MICRO MOTION GRAPHICS (Arch Pipeline · Checkmarks · Voice Wave)
============================================================ */
;(function () {
    const checkSvg = () => `
        <span class="lux-check" aria-hidden="true">
            <svg viewBox="0 0 24 24">
                <circle class="lux-check__circle" cx="12" cy="12" r="10"></circle>
                <path class="lux-check__tick" d="M7.5 12.3l3 3 6-6.3"></path>
            </svg>
        </span>
    `;

    /* --- 1. System Architecture Modal Live Data Conduit --- */
    const archFlow = document.getElementById('arch-flow');
    if (archFlow && typeof MutationObserver !== 'undefined') {
        const archObs = new MutationObserver(() => {
            if (!archFlow.querySelector('.arch-arrow')) return;

            archFlow.querySelectorAll('.arch-node').forEach((node, i) => {
                node.style.setProperty('--node-i', String(i));
            });

            archFlow.querySelectorAll('.arch-arrow').forEach((arrow, i) => {
                const conduit = document.createElement('span');
                conduit.className = 'arch-conduit';
                conduit.style.setProperty('--edge-i', String(i));
                conduit.setAttribute('aria-hidden', 'true');
                conduit.innerHTML = `
                    <svg viewBox="0 0 38 20">
                        <line class="arch-conduit__track" x1="2" y1="10" x2="31" y2="10"></line>
                        <line class="arch-conduit__pulse" x1="2" y1="10" x2="31" y2="10"></line>
                        <polyline class="arch-conduit__head" points="27,5 33,10 27,15"></polyline>
                    </svg>
                `;
                arrow.replaceWith(conduit);
            });
        });
        archObs.observe(archFlow, { childList: true });
    }

    /* --- 2. Self-Drawing SVG Checkmarks on Form Success --- */
    // A. Main Contact Form
    const formSuccess = document.getElementById('form-success');
    if (formSuccess && typeof MutationObserver !== 'undefined') {
        const contactObs = new MutationObserver(() => {
            if (formSuccess.style.display !== 'none') {
                const oldIcon = formSuccess.querySelector('i, .lux-check');
                if (oldIcon) oldIcon.outerHTML = checkSvg();
            }
        });
        contactObs.observe(formSuccess, { attributes: true, attributeFilter: ['style'] });
    }

    // B. Quick Ping Form
    const pingStatus = document.getElementById('ping-status');
    if (pingStatus && typeof MutationObserver !== 'undefined') {
        const pingObs = new MutationObserver(() => {
            if (pingStatus.classList.contains('is-ok') && !pingStatus.querySelector('.lux-check')) {
                pingStatus.insertAdjacentHTML('afterbegin', checkSvg());
            }
        });
        pingObs.observe(pingStatus, { attributes: true, attributeFilter: ['class'] });
    }

    // C. Visitor Wall (MongoDB Guestbook)
    const gbStatus = document.getElementById('gb-status');
    if (gbStatus && typeof MutationObserver !== 'undefined') {
        const gbObs = new MutationObserver(() => {
            const txt = gbStatus.textContent.trim();
            if (/posted/i.test(txt) && !gbStatus.querySelector('.lux-check')) {
                gbStatus.insertAdjacentHTML('afterbegin', checkSvg());
            }
        });
        gbObs.observe(gbStatus, { childList: true, characterData: true, subtree: true });
    }

    /* --- 3. Live Voice Equalizer Wave (AI Concierge & 60s Tour) --- */
    const aiBrand = document.querySelector('.ai-island__brand');
    const aiOrb   = document.querySelector('.ai-island__orb');
    const aiTitle = document.querySelector('.ai-island__title');

    if (aiBrand && aiOrb && aiTitle && typeof MutationObserver !== 'undefined') {
        const eq = document.createElement('span');
        eq.className = 'lux-eq';
        eq.setAttribute('aria-hidden', 'true');
        eq.innerHTML = '<i></i><i></i><i></i><i></i>';
        aiTitle.appendChild(eq);

        const orbObs = new MutationObserver(() => {
            aiBrand.classList.toggle('is-speaking', aiOrb.classList.contains('is-speaking'));
        });
        orbObs.observe(aiOrb, { attributes: true, attributeFilter: ['class'] });
    }

    const tourHud   = document.getElementById('tour-hud');
    const tourMeta  = document.querySelector('.tour-hud__meta');
    const tourPause = document.getElementById('tour-pause');
    if (tourHud && tourMeta) {
        const tourEq = document.createElement('span');
        tourEq.className = 'lux-eq';
        tourEq.setAttribute('aria-hidden', 'true');
        tourEq.innerHTML = '<i></i><i></i><i></i><i></i>';
        tourMeta.appendChild(tourEq);

        if (tourPause) {
            tourPause.addEventListener('click', () => {
                const paused = tourPause.innerHTML.includes('ri-play');
                tourHud.classList.toggle('is-paused', paused);
            });
        }
    }
})();




/* ============================================================
21. STANDALONE CINEMATIC INTRO PAGE (Loading -> Cover -> Portfolio)
============================================================ */
;(function () {
    const INTRO_PHOTO = 'assets/images/my-photos.jpeg';
    const FALLBACK_PHOTO = 'assets/images/My passport size photo.png';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (document.getElementById('intro-page')) return;

    // Lock main portfolio UI & scroll while standalone Intro Cover Page is active
    document.body.classList.add('is-intro-active');
    window.scrollTo(0, 0);

    /* ----------------------------------------------------------
    A. KINETIC PRELOADER ENHANCEMENT (Word-by-Word + Laser Blast)
    ---------------------------------------------------------- */
    const preloader = document.getElementById('preloader');
    const bigNum    = document.getElementById('preloader-big-num');

    if (preloader && !preloader.querySelector('.preloader__statement')) {
        const stmt = document.createElement('div');
        stmt.className = 'preloader__statement';
        stmt.innerHTML = `
            <p class="preloader__statement-text">
                <span class="pre-w" data-at="0">EVERY</span>
                <span class="pre-w" data-at="14">LINE</span>
                <span class="pre-w" data-at="28">OF</span>
                <span class="pre-w" data-at="40">CODE</span>
                <span class="pre-w" data-at="54">DRIVES</span>
                <span class="pre-w pre-w--accent" data-at="70">REAL IMPACT.</span>
            </p>
        `;

        const bottomBar = document.createElement('div');
        bottomBar.className = 'preloader__bottom-bar';
        bottomBar.innerHTML = '<span class="preloader__bottom-fill" id="preloader-bottom-fill"></span>';

        const flash = document.createElement('div');
        flash.className = 'preloader__flash';
        flash.setAttribute('aria-hidden', 'true');

        preloader.append(stmt, bottomBar, flash);

        const words = stmt.querySelectorAll('.pre-w');
        const bottomFill = document.getElementById('preloader-bottom-fill');

        const syncPreloader = () => {
            const pct = parseInt((bigNum?.textContent || '0').trim(), 10) || 0;
            if (bottomFill) bottomFill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
            words.forEach(w => {
                if (pct >= parseInt(w.dataset.at || '0', 10)) w.classList.add('is-in');
            });
        };
        syncPreloader();

        if (bigNum && typeof MutationObserver !== 'undefined') {
            new MutationObserver(syncPreloader).observe(bigNum, {
                childList: true, characterData: true, subtree: true
            });
        }
    }

    /* ----------------------------------------------------------
    B. BUILD DEDICATED FULL-SCREEN INTRO COVER PAGE (#intro-page)
    ---------------------------------------------------------- */
    const intro = document.createElement('section');
    intro.className = 'intro-page';
    intro.id = 'intro-page';
    intro.setAttribute('aria-label', 'Portfolio Welcome Cover');

    intro.innerHTML = `
        <canvas class="intro-sparks" id="intro-sparks" aria-hidden="true"></canvas>

        <!-- Full-Screen Razor Gold Laser X Architecture -->
        <svg class="intro-geo-svg" id="intro-geo-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <linearGradient id="introObsidianGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#140d06" stop-opacity="0.72" />
                    <stop offset="50%" stop-color="#050403" stop-opacity="0.92" />
                    <stop offset="100%" stop-color="#191006" stop-opacity="0.65" />
                </linearGradient>
                <linearGradient id="introGoldLaser" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#7a4b00" stop-opacity="0.12" />
                    <stop offset="32%" stop-color="#e4b347" stop-opacity="0.92" />
                    <stop offset="50%" stop-color="#fff5d4" stop-opacity="1" />
                    <stop offset="70%" stop-color="#caa34e" stop-opacity="0.88" />
                    <stop offset="100%" stop-color="#6b4100" stop-opacity="0.12" />
                </linearGradient>
                <filter id="introLaserGlow" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="4.2" result="blur" />
                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>

            <!-- Glossy Obsidian Geometric Blades -->
            <polygon class="intro-geo-facet" points="560,-40 745,-40 1320,940 1135,940" />
            <polygon class="intro-geo-facet" points="1180,-40 1365,-40 735,940 550,940" />

            <!-- Crisp Glowing Gold Laser X Beams -->
            <path class="intro-laser-line" pathLength="1" style="--ld:0.06s" d="M 560,-40 L 1135,940" />
            <path class="intro-laser-line" pathLength="1" style="--ld:0.14s" d="M 745,-40 L 1320,940" />
            <path class="intro-laser-line" pathLength="1" style="--ld:0.10s" d="M 1180,-40 L 550,940" />
            <path class="intro-laser-line" pathLength="1" style="--ld:0.18s" d="M 1365,-40 L 735,940" />

            <!-- Live High-Voltage Energy Pulses Racing Along X -->
            <path class="intro-laser-pulse" pathLength="1" style="--ps:3.2s;--pd:0s"   d="M 560,-40 L 1135,940" />
            <path class="intro-laser-pulse" pathLength="1" style="--ps:3.7s;--pd:1.1s" d="M 1180,-40 L 550,940" />
            <path class="intro-laser-pulse" pathLength="1" style="--ps:4.0s;--pd:0.5s" d="M 745,-40 L 1320,940" />
            <path class="intro-laser-pulse" pathLength="1" style="--ps:3.5s;--pd:1.8s" d="M 1365,-40 L 735,940" />
        </svg>

        <!-- Minimal Standalone Top Bar -->
        <div class="intro-topbar">
            <div class="intro-brand">
                <span class="intro-brand__mark">SK.</span>
                <span>PORTFOLIO // 2026</span>
            </div>
            <div class="intro-topbar__right">
                <span class="intro-live-pill"><i></i>AVAILABLE FOR OPPORTUNITIES</span>
                <button type="button" class="intro-skip-btn" id="intro-skip-btn">
                    Enter <i class="ri-arrow-right-line"></i>
                </button>
            </div>
        </div>

        <!-- Centerpiece Split Showcase -->
        <div class="intro-stage">
            <div class="intro-copy">
                <div class="intro-mask">
                    <span class="intro-kicker">AI / ML &amp; FULL-STACK DEVELOPER</span>
                </div>
                <div class="intro-mask">
                    <h1 class="intro-name">Sanjeev <span>Kumar Singh</span></h1>
                </div>
                <div class="intro-mask">
                    <p class="intro-role">B.Tech CSE · Building intelligent AI/ML models and scalable full-stack web experiences.</p>
                </div>

                <div class="intro-metrics">
                    <div class="intro-metric">
                        <strong><b data-icount="3">0</b><span>+</span></strong>
                        <small>Projects</small>
                    </div>
                    <span class="intro-metric-sep" aria-hidden="true"></span>
                    <div class="intro-metric">
                        <strong><b data-icount="12">0</b><span>+</span></strong>
                        <small>Tech Stack</small>
                    </div>
                    <span class="intro-metric-sep" aria-hidden="true"></span>
                    <div class="intro-metric">
                        <strong><b data-icount="2">0</b><span>×</span></strong>
                        <small>IBM &amp; MS Intern</small>
                    </div>
                </div>

                <div class="intro-actions">
                    <button type="button" class="intro-btn intro-btn--primary" id="intro-enter-btn">
                        Enter Portfolio <i class="ri-arrow-right-up-line"></i>
                    </button>
                    <a href="assets/docs/Sanjeev Kumar Singh_Resume.pdf" class="intro-btn intro-btn--ghost" download>
                        <i class="ri-download-line"></i> Download CV
                    </a>
                </div>
            </div>

            <div class="intro-portrait-col">
                <div class="intro-orbit-ring" aria-hidden="true"></div>
                <div class="intro-portrait-glow" aria-hidden="true"></div>
                <div class="intro-portrait-wrap">
                    <div class="intro-portrait-mask">
                        <img
                            src="${INTRO_PHOTO}"
                            alt="Sanjeev Kumar Singh"
                            class="intro-portrait-img"
                            id="intro-portrait-img"
                            onerror="this.onerror=null;this.src='${FALLBACK_PHOTO}';"
                        />
                        <div class="intro-portrait-sheen" aria-hidden="true"></div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Clean Centered Bottom Scroll/Click Cue -->
        <div class="intro-footer">
            <button type="button" class="intro-scroll-cue" id="intro-scroll-cue">
                <span class="intro-mouse" aria-hidden="true"></span>
                <span>Scroll or Click to Enter Portfolio</span>
            </button>
        </div>
    `;

    document.body.appendChild(intro);

    /* ----------------------------------------------------------
    C. REVEAL SYNC WITH PRELOADER + STAT COUNT-UP
    ---------------------------------------------------------- */
    let revealedAt = 0;
    let dismissed  = false;
    let sparksRunning = true;

    function runIntroStats() {
        intro.querySelectorAll('[data-icount]').forEach(el => {
            const target = parseInt(el.dataset.icount, 10);
            if (reduce || !target) { el.textContent = String(target); return; }
            const start = performance.now();
            const dur = 1100;
            (function tick(now) {
                const p = Math.min((now - start) / dur, 1);
                el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
                if (p < 1) requestAnimationFrame(tick);
            })(start);
        });
    }

    function revealIntroPage() {
        if (intro.classList.contains('is-revealed')) return;
        revealedAt = Date.now();
        requestAnimationFrame(() => {
            intro.classList.add('is-revealed');
            setTimeout(runIntroStats, 420);
        });
    }

    if (preloader && !preloader.classList.contains('is-hidden')) {
        const obs = new MutationObserver(() => {
            if (preloader.classList.contains('is-hidden')) {
                revealIntroPage();
                obs.disconnect();
            }
        });
        obs.observe(preloader, { attributes: true, attributeFilter: ['class'] });
        setTimeout(revealIntroPage, 3400);
    } else {
        setTimeout(revealIntroPage, 120);
    }

    /* ----------------------------------------------------------
    D. SMOOTH CURTAIN LIFT INTO MAIN PORTFOLIO (#home -> #contact)
    ---------------------------------------------------------- */
    function dismissIntro() {
        if (dismissed) return;
        dismissed = true;
        sparksRunning = false;

        // Ensure main portfolio starts cleanly at #home
        window.scrollTo(0, 0);
        intro.classList.add('is-leaving');

        setTimeout(() => {
            document.body.classList.remove('is-intro-active');
            window.dispatchEvent(new Event('resize'));
        }, 200);

        setTimeout(() => {
            intro.remove();
        }, 950);
    }

    ['intro-enter-btn', 'intro-skip-btn', 'intro-scroll-cue'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', dismissIntro);
    });

    // Scroll Down (Wheel) or Swipe Up (Mobile) smoothly enters the Portfolio
    const canAutoDismiss = () =>
        !dismissed && revealedAt > 0 && (Date.now() - revealedAt) > 650 &&
        (intro.scrollTop + intro.clientHeight >= intro.scrollHeight - 6);

    intro.addEventListener('wheel', (e) => {
        if (e.deltaY > 28 && canAutoDismiss()) {
            e.preventDefault();
            dismissIntro();
        }
    }, { passive: false });

    let touchStartY = 0;
    intro.addEventListener('touchstart', (e) => {
        touchStartY = e.touches[0].clientY;
    }, { passive: true });

    intro.addEventListener('touchend', (e) => {
        const dy = touchStartY - e.changedTouches[0].clientY;
        if (dy > 55 && canAutoDismiss()) dismissIntro();
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
        if (!dismissed && (e.key === 'ArrowDown' || e.key === 'Enter') && canAutoDismiss()) {
            e.preventDefault();
            dismissIntro();
        }
    });

    /* ----------------------------------------------------------
    E. DUAL-LAYER 3D PARALLAX + 60fps GOLDEN BOKEH SPARKS
    ---------------------------------------------------------- */
    const geoSvg   = document.getElementById('intro-geo-svg');
    const photoImg = document.getElementById('intro-portrait-img');

    if (!reduce && geoSvg && photoImg && window.matchMedia('(pointer: fine)').matches) {
        intro.addEventListener('mousemove', (e) => {
            if (dismissed) return;
            const r  = intro.getBoundingClientRect();
            const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
            const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
            geoSvg.style.transform   = `translate3d(${(-nx * 16).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0) scale(1.03)`;
            photoImg.style.transform = `translate3d(${(nx * 10).toFixed(1)}px, ${(ny * 6).toFixed(1)}px, 0) scale(1.02)`;
        });

        intro.addEventListener('mouseleave', () => {
            geoSvg.style.transform   = '';
            photoImg.style.transform = '';
        });
    }

    const spCanvas = document.getElementById('intro-sparks');
    if (spCanvas && !reduce) {
        const ctx = spCanvas.getContext('2d');
        let w = 0, h = 0, dpr = 1;

        const sparkCount = window.innerWidth < 768 ? 16 : 44;
        const sparks = Array.from({ length: sparkCount }, () => {

            const depth = Math.random();
            return {
                x: Math.random(),
                y: Math.random(),
                r: 0.9 + depth * 3.2,
                vy: -(0.00018 + depth * 0.00046),
                vx: (Math.random() - 0.5) * 0.00022,
                phase: Math.random() * Math.PI * 2,
                bokeh: depth > 0.72
            };
        });

        function resizeSparks() {
            if (dismissed) return;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = intro.clientWidth || window.innerWidth;
            h = intro.clientHeight || window.innerHeight;
            spCanvas.width  = w * dpr;
            spCanvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function drawSparks() {
            if (!sparksRunning) return;
            ctx.clearRect(0, 0, w, h);
            for (let i = 0; i < sparks.length; i++) {
                const p = sparks[i];
                p.phase += 0.024;
                p.y += p.vy;
                p.x += p.vx + Math.sin(p.phase) * 0.00014;
                if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
                if (p.x < -0.04) p.x = 1.04;
                if (p.x > 1.04)  p.x = -0.04;

                const px = p.x * w;
                const py = p.y * h;
                const glow = 0.35 + 0.65 * Math.sin(p.phase);
                const rad = p.bokeh ? p.r * 3.1 : p.r * 2.0;

                const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
                g.addColorStop(0,    `rgba(255, 246, 214, ${(glow * (p.bokeh ? 0.48 : 0.86)).toFixed(2)})`);
                g.addColorStop(0.45, `rgba(230, 184, 76, ${(glow * 0.34).toFixed(2)})`);
                g.addColorStop(1,    'rgba(202, 163, 78, 0)');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(px, py, rad, 0, Math.PI * 2);
                ctx.fill();
            }
            requestAnimationFrame(drawSparks);
        }

        resizeSparks();
        window.addEventListener('resize', resizeSparks);
        requestAnimationFrame(drawSparks);
    }
})();







    /* --- Starting Page Photo Parallax & Smooth Entrance --- */
    const splashRoot = document.getElementById('intro-splash') || document.querySelector('.intro-splash, .splash-screen');
    if (splashRoot) {
        const leftCol = splashRoot.querySelector('.splash-left, .intro__content, .hero-intro__left') || splashRoot.firstElementChild;
        if (leftCol) {
            Array.from(leftCol.children).forEach(el => el.classList.add('splash-anim-item'));
        }

        const splashImg = splashRoot.querySelector('img');
        const photoStage = splashImg ? splashImg.parentElement : null;
        if (photoStage) {
            photoStage.classList.add('splash-photo-stage');
            splashRoot.addEventListener('mousemove', (e) => {
                const rect = splashRoot.getBoundingClientRect();
                const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
                photoStage.style.transform = `perspective(900px) rotateY(${nx * 5}deg) rotateX(${-ny * 5}deg)`;
            });
            splashRoot.addEventListener('mouseleave', () => {
                photoStage.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
            });
        }
    }






/* ============================================================
   ABOUT ME — 3D FLIP-BOOK (DESKTOP SPREAD + MOBILE SINGLE PAGE)
============================================================ */
(function initAboutFlipBook() {
    if (window.__skBookInit) return;
    window.__skBookInit = true;
    let bookStep = 0;

    const mobilePages = [
        null,
        `<div class="book-page book-page--ruled">
            <span class="book-page__num">01 // ABOUT ME</span>
            <h4>Who I Am</h4>
            <p>I&apos;m <strong>Sanjeev Kumar Singh</strong>, a final-year B.Tech CSE student passionate about building intelligent AI/ML models and scalable full-stack web applications.</p>
            <p>From ML salary prediction pipelines to interactive MERN + Gemini voice concierges, I engineer software that is fast and practical.</p>
            <div class="book-page__entry">
                <strong>Education</strong>
                <small>Sityog Institute of Technology &middot; B.Tech CSE (2023&ndash;2027)</small>
            </div>
            <span class="book-page__tap">Tap Next &rarr;</span>
        </div>`,
        `<div class="book-page book-page--ruled">
            <span class="book-page__num">02 // INTERNSHIPS &amp; IMPACT</span>
            <h4>Industry Experience</h4>
            <div class="book-page__entry">
                <strong>Microsoft Elevate &times; AICTE</strong>
                <small>Power BI Intern &middot; Feb &ndash; Mar 2026</small>
                <p>Cleaned 89,000+ e-commerce rows via Python ETL and built executive KPI dashboards.</p>
            </div>
            <div class="book-page__entry">
                <strong>IBM</strong>
                <small>Artificial Intelligence Intern &middot; Jun &ndash; Jul 2025</small>
                <p>Engineered end-to-end ML salary prediction pipelines with feature tuning.</p>
            </div>
            <span class="book-page__tap">Tap Next &rarr;</span>
        </div>`,
        `<div class="book-page book-page--ruled">
            <span class="book-page__num">03 // HIGHLIGHTS</span>
            <h4>By The Numbers</h4>
            <div class="book-page__metrics">
                <div><strong>3+</strong><span>Production Apps</span></div>
                <div><strong>89k+</strong><span>Rows Modeled</span></div>
                <div><strong>12+</strong><span>Core Tools</span></div>
                <div><strong>2027</strong><span>B.Tech CSE</span></div>
            </div>
            <p>Built projects spanning Employee Salary Prediction, Amazon Sales Analytics, PG-Life, and this Agentic AI Portfolio.</p>
            <span class="book-page__tap">Tap Next &rarr;</span>
        </div>`,
        `<div class="book-page book-page--ruled">
            <span class="book-page__num">04 // ARSENAL &amp; VISION</span>
            <h4>Core Technical Stack</h4>
            <ul class="book-page__list">
                <li><strong>AI &amp; Data:</strong> Python, Scikit-Learn, RAG Pipelines, Agentic AI, Power BI (DAX)</li>
                <li><strong>Full-Stack:</strong> React, Node.js, Express, MongoDB Atlas, REST APIs, SQL</li>
                <li><strong>Core CS:</strong> Java (DSA), C++, Git &amp; GitHub</li>
            </ul>
            <div class="book-page__quote">
                &ldquo;Focused on turning raw data and LLMs into fast, reliable products.&rdquo;
            </div>
            <div class="book-page__footer">
                <button type="button" class="book-page__btn" id="book-close-finish">Close Dossier &check;</button>
            </div>
        </div>`
    ];

    function isMobileBook() { return window.innerWidth < 780; }
    function maxStep() { return isMobileBook() ? 4 : 2; }

    function ensureBookStage() {
        let stage = document.getElementById('about-book-stage');
        // Replace stale stage if #book-mobile-sheet is missing
        if (stage && !stage.querySelector('#book-mobile-sheet')) {
            stage.remove();
            stage = null;
        }
        if (stage) return stage;

        const wrap = document.createElement('div');
        wrap.innerHTML = `
        <div class="book-stage" id="about-book-stage" aria-hidden="true">
            <div class="book-stage__backdrop" id="book-stage-close-bg"></div>
            <div class="book-stage__dialog">
                <button type="button" class="book-stage__close" id="book-stage-close" aria-label="Close Book">&times;</button>
                <div class="flipbook" id="about-flipbook" data-step="0">
                    <div class="book-mobile-sheet" id="book-mobile-sheet"></div>
                    <div class="flipbook__base-right">
                        <div class="book-page book-page--ruled">
                            <span class="book-page__num">04 // ARSENAL &amp; VISION</span>
                            <h4>Core Technical Stack</h4>
                            <ul class="book-page__list">
                                <li><strong>AI &amp; Data:</strong> Python, Scikit-Learn, RAG Pipelines, Agentic AI, Power BI (DAX)</li>
                                <li><strong>Full-Stack:</strong> React, Node.js, Express, MongoDB Atlas, REST APIs, SQL</li>
                                <li><strong>Core CS:</strong> Java (DSA), C++, Git &amp; GitHub</li>
                            </ul>
                            <div class="book-page__quote">&ldquo;Focused on turning raw data and LLMs into fast, reliable products.&rdquo;</div>
                            <div class="book-page__footer"><button type="button" class="book-page__btn" id="book-close-finish">Close Dossier &check;</button></div>
                        </div>
                    </div>
                    <div class="flipbook__leaf" id="book-leaf-2" style="z-index: 2;">
                        <div class="flipbook__face flipbook__face--front book-page book-page--ruled">
                            <span class="book-page__num">02 // INTERNSHIPS &amp; IMPACT</span>
                            <h4>Industry Experience</h4>
                            <div class="book-page__entry"><strong>Microsoft Elevate &times; AICTE</strong><small>Power BI Intern &middot; Feb &ndash; Mar 2026</small><p>Cleaned 89,000+ e-commerce rows via Python ETL and built executive KPI dashboards.</p></div>
                            <div class="book-page__entry"><strong>IBM</strong><small>Artificial Intelligence Intern &middot; Jun &ndash; Jul 2025</small><p>Engineered end-to-end ML salary prediction pipelines with feature tuning.</p></div>
                            <span class="book-page__tap">Click page to flip &rarr;</span>
                        </div>
                        <div class="flipbook__face flipbook__face--back book-page book-page--ruled">
                            <span class="book-page__num">03 // HIGHLIGHTS</span>
                            <h4>By The Numbers</h4>
                            <div class="book-page__metrics">
                                <div><strong>3+</strong><span>Production Apps</span></div>
                                <div><strong>89k+</strong><span>Rows Modeled</span></div>
                                <div><strong>12+</strong><span>Core Tools</span></div>
                                <div><strong>2027</strong><span>B.Tech CSE</span></div>
                            </div>
                            <p>Built projects spanning Employee Salary Prediction, Amazon Sales Analytics, PG-Life, and this Agentic AI Portfolio.</p>
                            <span class="book-page__tap">&larr; Click left page to go back</span>
                        </div>
                    </div>
                    <div class="flipbook__leaf" id="book-leaf-1" style="z-index: 3;">
                        <div class="flipbook__face flipbook__face--front book-cover-front">
                            <span class="book-cover-front__top">DOSSIER // 2026</span>
                            <div class="book-cover-front__emblem">SK.</div>
                            <h3>Sanjeev Kumar Singh</h3>
                            <p class="book-cover-front__role">AI/ML &amp; Full-Stack Developer</p>
                            <div class="book-cover-front__line"></div>
                            <span class="book-cover-front__meta">Aurangabad, Bihar &middot; B.Tech CSE (2023&ndash;2027)</span>
                            <span class="book-cover-front__cta">Click cover to open &rarr;</span>
                        </div>
                        <div class="flipbook__face flipbook__face--back book-page book-page--ruled">
                            <span class="book-page__num">01 // ABOUT ME</span>
                            <h4>Who I Am</h4>
                            <p>I&apos;m <strong>Sanjeev Kumar Singh</strong>, a final-year B.Tech CSE student passionate about building intelligent AI/ML models and scalable full-stack web applications.</p>
                            <p>From ML salary prediction pipelines to interactive MERN + Gemini voice concierges, I engineer software that is fast and practical.</p>
                            <div class="book-page__entry"><strong>Education</strong><small>Sityog Institute of Technology &middot; B.Tech CSE (2023&ndash;2027)</small></div>
                            <span class="book-page__tap">&larr; Click to close cover</span>
                        </div>
                    </div>
                </div>
                <div class="book-stage__controls">
                    <button type="button" class="book-nav-btn" id="book-prev-btn">&larr; Prev</button>
                    <span class="book-stage__indicator" id="book-step-label">Cover</span>
                    <button type="button" class="book-nav-btn" id="book-next-btn">Next &rarr;</button>
                </div>
            </div>
        </div>`;
        document.body.appendChild(wrap.firstElementChild);
        return document.getElementById('about-book-stage');
    }

    function syncBookState() {
        const flipbook    = document.getElementById('about-flipbook');
        const leaf1       = document.getElementById('book-leaf-1');
        const leaf2       = document.getElementById('book-leaf-2');
        const stepLabel   = document.getElementById('book-step-label');
        const mobileSheet = document.getElementById('book-mobile-sheet');
        if (!flipbook || !leaf1 || !leaf2) return;

        bookStep = Math.max(0, Math.min(maxStep(), bookStep));
        flipbook.setAttribute('data-step', String(bookStep));

        if (isMobileBook() && bookStep > 0) {
            flipbook.classList.add('is-mobile-reader');
            if (mobileSheet) mobileSheet.innerHTML = mobilePages[bookStep] || '';
            const mLabels = ['Cover', 'Page 1 of 4 · About Me', 'Page 2 of 4 · Internships', 'Page 3 of 4 · Highlights', 'Page 4 of 4 · Tech Stack'];
            if (stepLabel) stepLabel.textContent = mLabels[bookStep] || '';
            return;
        }

        flipbook.classList.remove('is-mobile-reader');
        if (mobileSheet) mobileSheet.innerHTML = '';
        leaf1.classList.toggle('is-flipped', bookStep >= 1);
        leaf2.classList.toggle('is-flipped', bookStep >= 2);
        leaf1.style.zIndex = bookStep >= 1 ? '1' : '3';
        leaf2.style.zIndex = bookStep >= 2 ? '3' : '2';

        const dLabels = ['Cover · Click book to open', 'Spread 1 of 2 · About & Internships', 'Spread 2 of 2 · Metrics & Tech Stack'];
        if (stepLabel) stepLabel.textContent = dLabels[bookStep] || '';
    }

    function openBookModal() {
        const stage = ensureBookStage();
        if (!stage) return;
        bookStep = 0;
        syncBookState();
        stage.classList.add('is-open');
        stage.setAttribute('aria-hidden', 'false');
        setTimeout(() => { bookStep = 1; syncBookState(); }, 260);
    }

    function closeBookModal() {
        const stage = document.getElementById('about-book-stage');
        if (!stage) return;
        if (document.activeElement && stage.contains(document.activeElement)) document.activeElement.blur();
        bookStep = 0;
        syncBookState();
        stage.classList.remove('is-open');
        stage.setAttribute('aria-hidden', 'true');
    }

    document.addEventListener('click', (e) => {
        if (e.target.closest('#about-book-trigger')) { e.preventDefault(); openBookModal(); return; }
        if (e.target.closest('#book-stage-close') || e.target.closest('#book-stage-close-bg') || e.target.closest('#book-close-finish')) { closeBookModal(); return; }
        if (e.target.closest('#book-next-btn')) { bookStep = Math.min(maxStep(), bookStep + 1); syncBookState(); return; }
        if (e.target.closest('#book-prev-btn')) { bookStep = Math.max(0, bookStep - 1); syncBookState(); return; }
        if (e.target.closest('#book-mobile-sheet') && !e.target.closest('button')) { bookStep = bookStep < 4 ? bookStep + 1 : 1; syncBookState(); return; }
        if (e.target.closest('#book-leaf-1')) { bookStep = bookStep === 0 ? 1 : 0; syncBookState(); return; }
        if (e.target.closest('#book-leaf-2')) { bookStep = bookStep === 1 ? 2 : 1; syncBookState(); }
    });

    document.addEventListener('keydown', (e) => {
        const stage = document.getElementById('about-book-stage');
        if (!stage || !stage.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeBookModal();
        else if (e.key === 'ArrowRight') { bookStep = Math.min(maxStep(), bookStep + 1); syncBookState(); }
        else if (e.key === 'ArrowLeft')  { bookStep = Math.max(0, bookStep - 1); syncBookState(); }
    });

    window.addEventListener('resize', () => {
        const stage = document.getElementById('about-book-stage');
        if (stage && stage.classList.contains('is-open')) syncBookState();
    });
})();

/* ============================================================
   STARTING PAGE — 100% RESPONSIVE STUDIO DESK & PORTRAIT
============================================================ */
(function initSplashCodingStage() {
    function mountStudioStage() {
        const marker = Array.from(document.querySelectorAll('button, a, div, span')).find(el => {
            const txt = (el.textContent || '').trim();
            return /^Enter Portfolio/i.test(txt) || /SCROLL OR CLICK TO ENTER PORTFOLIO/i.test(txt);
        });
        if (!marker) return;

        let splashRoot = marker.parentElement;
        while (splashRoot && splashRoot !== document.body) {
            const st = window.getComputedStyle(splashRoot);
            const rc = splashRoot.getBoundingClientRect();
            if ((st.position === 'fixed' || st.position === 'absolute' || rc.height >= window.innerHeight * 0.75) && splashRoot.querySelector('img')) break;
            splashRoot = splashRoot.parentElement;
        }
        if (!splashRoot || splashRoot === document.body) return;

        splashRoot.style.setProperty('overflow-x', 'hidden', 'important');
        splashRoot.style.setProperty('overflow-y', 'auto', 'important');
        splashRoot.querySelectorAll('.sk-studio-scaler, .sk-studio-stage').forEach(el => el.remove());

        const heading = Array.from(splashRoot.querySelectorAll('h1, h2, div')).find(el => /SANJEEV/i.test(el.textContent || '') && el.children.length <= 3);
        const leftCol = heading ? heading.parentElement : null;
        if (!leftCol || leftCol === splashRoot) return;

        leftCol.classList.add('sk-splash-left-responsive');
        Array.from(leftCol.children).forEach((child, idx) => {
            child.classList.add('sk-splash-stagger');
            child.style.animationDelay = `${0.08 + idx * 0.1}s`;
        });

        const gridParent = leftCol.parentElement;
        const portraitImg = splashRoot.querySelector('#intro-portrait-img') || Array.from(splashRoot.querySelectorAll('img')).find(img => img.getBoundingClientRect().width > 70);
        const photoSrc = portraitImg ? (portraitImg.getAttribute('src') || 'assets/images/my-photos.jpeg') : 'assets/images/my-photos.jpeg';


        let rightCol = Array.from(gridParent ? gridParent.children : []).find(el => el !== leftCol) || (portraitImg && portraitImg.parentElement);
        if (!rightCol || rightCol === splashRoot) return;

        if (gridParent) gridParent.classList.add('sk-splash-grid-responsive');
        rightCol.classList.add('sk-splash-right-responsive');

        const scaler = document.createElement('div');
        scaler.className = 'sk-studio-scaler';

        const stage = document.createElement('div');
        stage.className = 'sk-studio-stage';
        stage.innerHTML = `
            <div class="sk-portrait-hero">
                <div class="sk-portrait-hero__inner">
                    <img src="${photoSrc}" alt="Sanjeev Kumar Singh" fetchpriority="high" onerror="this.onerror=null;this.src='assets/images/My passport size photo.png';" />
                    <span class="sk-portrait-hero__badge">SANJEEV · AI/ML &amp; DEV</span>
                </div>
            </div>
            <div class="sk-room-scene">
                <div class="sk-room-wall"><div class="sk-wall-shelf"></div><div class="sk-wall-window"></div></div>
                <button type="button" class="sk-pull-switch" id="sk-pull-switch" aria-label="Toggle lamp light">
                    <span class="sk-pull-switch__wire"></span><span class="sk-pull-switch__knob"></span><span class="sk-pull-switch__label">PULL</span>
                </button>
                <svg class="sk-desk-svg" viewBox="0 0 590 465" fill="none">
                    <defs>
                        <linearGradient id="skWoodTop" x1="35" y1="245" x2="545" y2="345" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="#8f5b28"/><stop offset="48%" stop-color="#5e3a17"/><stop offset="100%" stop-color="#331e0b"/>
                        </linearGradient>
                        <linearGradient id="skWoodEdge" x1="16" y1="364" x2="564" y2="336" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="#543314"/><stop offset="50%" stop-color="#3a220c"/><stop offset="100%" stop-color="#1f1206"/>
                        </linearGradient>
                        <radialGradient id="skLampLightPool" cx="135" cy="292" r="165" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stop-color="#ffd97d" stop-opacity="0.72"/><stop offset="48%" stop-color="#f3b43f" stop-opacity="0.28"/><stop offset="100%" stop-color="#f3b43f" stop-opacity="0"/>
                        </radialGradient>
                        <linearGradient id="skLegGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#2b1d10"/><stop offset="100%" stop-color="#0b0805" stop-opacity="0.1"/>
                        </linearGradient>
                    </defs>
                    <rect x="34" y="374" width="13" height="76" rx="2" fill="url(#skLegGrad)"/>
                    <rect x="86" y="352" width="11" height="72" rx="2" fill="url(#skLegGrad)" opacity="0.65"/>
                    <rect x="528" y="348" width="13" height="84" rx="2" fill="url(#skLegGrad)"/>
                    <polygon class="sk-wood-top" points="44,246 526,226 564,334 16,364" fill="url(#skWoodTop)" stroke="rgba(255,224,155,0.34)" stroke-width="1.2"/>
                    <polygon class="sk-lamp-pool" points="44,246 526,226 564,334 16,364" fill="url(#skLampLightPool)"/>
                    <polygon class="sk-wood-edge" points="16,364 564,334 564,350 16,380" fill="url(#skWoodEdge)"/>
                    <polygon class="sk-wood-edge" points="526,226 564,334 564,350 526,240" fill="#211306"/>
                </svg>
                <div class="sk-desk-mat-layer">
                    <div class="sk-tilted-keyboard"><div class="sk-kb-grid-row sk-kb-grid-row--accent"></div><div class="sk-kb-grid-row"></div><div class="sk-kb-grid-row"></div><div class="sk-kb-grid-row sk-kb-grid-row--space"></div></div>
                    <div class="sk-tilted-notepad"></div><div class="sk-tilted-mouse"></div>
                </div>
                <div class="sk-desk-lamp" id="sk-desk-lamp">
                    <div class="sk-desk-lamp__head"><span class="sk-desk-lamp__bulb"></span></div>
                    <div class="sk-lamp-cone"></div><div class="sk-desk-lamp__arm-upper"></div><div class="sk-desk-lamp__arm-lower"></div><div class="sk-desk-lamp__base"></div>
                </div>
                <div class="sk-desk-books"><div class="sk-book sk-book--top"></div><div class="sk-book sk-book--mid"></div><div class="sk-book sk-book--bot"></div></div>
                <div class="sk-laptop-rig" id="sk-laptop-rig">
                    <span class="sk-sticky sk-sticky--mint"></span><span class="sk-sticky sk-sticky--gold"></span><span class="sk-sticky sk-sticky--coral"></span>
                    <div class="sk-laptop-lid">
                        <div class="sk-laptop-screen">
                            <div class="sk-laptop-bar"><span class="sk-laptop-dots"><i></i><i></i><i></i></span><span class="sk-laptop-file" id="sk-laptop-filename">sanjeev.config.js</span></div>
                            <div class="sk-laptop-ide"><div class="sk-laptop-gutter"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span></div><pre class="sk-laptop-code"><code id="sk-laptop-code-target"></code><span class="sk-code-cursor"></span></pre></div>
                        </div>
                    </div>
                    <div class="sk-monitor-stand"></div><div class="sk-monitor-foot"></div>
                </div>
                <div class="sk-desk-flower">
                    <svg class="sk-flower-svg" viewBox="0 0 110 120" fill="none">
                        <path d="M55 116 C46 82, 26 52, 16 26 C32 46, 48 76, 55 116 Z" fill="#4ade80"/>
                        <path d="M55 116 C50 76, 42 40, 38 12 C50 38, 55 74, 55 116 Z" fill="#16a34a"/>
                        <path d="M55 116 C56 72, 60 36, 66 10 C68 38, 62 76, 55 116 Z" fill="#86efac"/>
                        <path d="M55 116 C64 80, 82 50, 94 24 C84 52, 68 82, 55 116 Z" fill="#15803d"/>
                        <path d="M55 116 C40 90, 22 72, 10 58 C26 68, 44 88, 55 116 Z" fill="#22c55e"/>
                        <path d="M55 116 C70 90, 88 70, 100 54 C84 68, 68 88, 55 116 Z" fill="#4ade80"/>
                    </svg>
                    <div class="sk-flower-pot"></div>
                </div>
                <div class="sk-desk-cup"><div class="sk-cup-steam"><span></span><span></span></div><div class="sk-cup-body"></div></div>
            </div>
        `;

        scaler.appendChild(stage);
        rightCol.innerHTML = '';
        rightCol.appendChild(scaler);

        function fitStudioScale() {
            const vw = window.innerWidth;
            if (gridParent) {
                if (vw > 1024) {
                    gridParent.style.setProperty('display', 'grid', 'important');
                    gridParent.style.setProperty('grid-template-columns', 'minmax(280px, 0.82fr) minmax(380px, 1.28fr)', 'important');
                    rightCol.style.setProperty('order', '0', 'important');
                    leftCol.style.setProperty('order', '0', 'important');
                } else {
                    gridParent.style.removeProperty('grid-template-columns');
                }
            }
            const maxW = vw > 1024 ? Math.min(790, (rightCol.clientWidth || vw * 0.56)) : (vw - 20);
            const scale = Math.min(1, Math.max(0.36, maxW / 790));
            stage.style.transform = `scale(${scale.toFixed(4)})`;
            scaler.style.width = `${Math.round(790 * scale)}px`;
            scaler.style.height = `${Math.round(465 * scale)}px`;
        }

        fitStudioScale();
        window.addEventListener('resize', fitStudioScale);

        const pullBtn = document.getElementById('sk-pull-switch');
        const lampEl  = document.getElementById('sk-desk-lamp');
        function toggleLampLight() {
            stage.classList.toggle('is-lamp-off');
            if (pullBtn) { pullBtn.classList.remove('is-pulled'); void pullBtn.offsetWidth; pullBtn.classList.add('is-pulled'); }
        }
        if (pullBtn) pullBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleLampLight(); });
        if (lampEl)  lampEl.addEventListener('click', (e) => { e.stopPropagation(); toggleLampLight(); });

        const laptopRig = document.getElementById('sk-laptop-rig');
        if (laptopRig) {
            laptopRig.addEventListener('mouseenter', () => laptopRig.classList.add('is-zoomed'));
            laptopRig.addEventListener('mouseleave', () => laptopRig.classList.remove('is-zoomed'));
            laptopRig.addEventListener('click', (e) => { e.stopPropagation(); laptopRig.classList.toggle('is-zoomed'); });
        }

        const codeTarget = document.getElementById('sk-laptop-code-target');
        const fileTarget = document.getElementById('sk-laptop-filename');
        const snippets = [
            { file: 'sanjeev.config.js', lines: ['const engineer = {', '  name: "Sanjeev Kumar Singh",', '  role: "AI/ML & Full-Stack",', '  stack: ["Python", "React", "Node", "MongoDB"],', '  intern: ["IBM AI", "Microsoft PowerBI"],', '  status: "Ready to Build 🚀"', '};'] },
            { file: 'agentic_concierge.py', lines: ['async def run_portfolio_ai(query):', '  ctx = load_mongodb_telemetry()', '  intent = detect_ui_action(query)', '  reply = await gemini.generate(ctx)', '  return {"reply": reply, "ui": intent}'] }
        ];

        function escHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
        function highlightLine(raw) {
            const re = /("[^"]*")|\b(const|async|def|await|return)\b|\b(name|role|stack|intern|status|ctx|intent|reply)(?=\s*:)|\b(run_portfolio_ai|load_mongodb_telemetry|detect_ui_action|generate)\b/g;
            let out = '', last = 0, m;
            while ((m = re.exec(raw)) !== null) {
                out += escHtml(raw.slice(last, m.index));
                if (m[1]) out += `<span class="sk-code-str">${escHtml(m[1])}</span>`;
                else if (m[2]) out += `<span class="sk-code-kw">${escHtml(m[2])}</span>`;
                else if (m[3]) out += `<span class="sk-code-key">${escHtml(m[3])}</span>`;
                else if (m[4]) out += `<span class="sk-code-fn">${escHtml(m[4])}</span>`;
                last = re.lastIndex;
            }
            return out + escHtml(raw.slice(last));
        }

        let snipIdx = 0, charIdx = 0, deleting = false;
        function typeLaptopCode() {
            if (!codeTarget || !document.body.contains(codeTarget)) return;
            const cur = snippets[snipIdx];
            if (fileTarget) fileTarget.textContent = cur.file;
            const full = cur.lines.join('\n');
            codeTarget.innerHTML = full.slice(0, charIdx).split('\n').map(highlightLine).join('\n');
            if (!deleting) {
                if (charIdx < full.length) { charIdx++; setTimeout(typeLaptopCode, 34); }
                else { deleting = true; setTimeout(typeLaptopCode, 2200); }
            } else {
                if (charIdx > 0) { charIdx = Math.max(0, charIdx - 4); setTimeout(typeLaptopCode, 16); }
                else { deleting = false; snipIdx = (snipIdx + 1) % snippets.length; setTimeout(typeLaptopCode, 320); }
            }
        }
        typeLaptopCode();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountStudioStage);
    else mountStudioStage();
})();









/* ============================================================
   SKILLS — INTERACTIVE NEURAL SKILL CONSTELLATION CONTROLLER
============================================================ */
(function initNeuralSkillConstellation() {
    if (window.__skNeuralInit) return;
    window.__skNeuralInit = true;

    const NODES = [
        {
            id: 'python',
            label: 'Python',
            cat: 'ai',
            catName: 'AI / ML & Data',
            level: 94,
            x: 155,
            y: 112,
            summary: 'Primary language for machine learning pipelines, automated ETL data cleaning, and AI backend orchestration.',
            proofs: [
                'Microsoft Elevate × AICTE: Cleaned & transformed 89,000+ e-commerce records via Python ETL.',
                'IBM AI Internship: Built end-to-end ML salary prediction & feature engineering pipelines.'
            ]
        },
        {
            id: 'sklearn',
            label: 'Scikit-Learn',
            cat: 'ai',
            catName: 'AI / ML & Data',
            level: 90,
            x: 88,
            y: 235,
            summary: 'Supervised regression & classification modeling, hyperparameter tuning, and cross-validated evaluation.',
            proofs: [
                'Employee Salary Prediction: Trained & benchmarked Gradient Boosting & Random Forest regressors.',
                'Feature encoding & outlier pipelines delivering high R² accuracy on real-world compensation data.'
            ]
        },
        {
            id: 'rag',
            label: 'RAG & Gemini AI',
            cat: 'ai',
            catName: 'AI / ML & Data',
            level: 92,
            x: 318,
            y: 92,
            summary: 'Context-grounded LLM agents, structured intent routing, and real-time voice-enabled AI interfaces.',
            proofs: [
                'Agentic Portfolio Concierge: Engineered live Gemini assistant with UI navigation & recruiter modes.',
                'AI Skills House: Completed foundation certification in applied AI readiness & prompt engineering.'
            ]
        },
        {
            id: 'powerbi',
            label: 'Power BI & DAX',
            cat: 'ai',
            catName: 'AI / ML & Data',
            level: 89,
            x: 132,
            y: 356,
            summary: 'Interactive executive dashboards, custom DAX measures, star-schema data modeling, and KPI storytelling.',
            proofs: [
                'Amazon Sales Analytics: Designed multi-page revenue, profit margin & regional KPI dashboards.',
                'Microsoft Elevate Internship: Delivered production-grade BI reporting on 89k+ retail transactions.'
            ]
        },
        {
            id: 'sqlgit',
            label: 'SQL & Git',
            cat: 'core',
            catName: 'Core CS & Data',
            level: 88,
            x: 215,
            y: 235,
            summary: 'Relational schema design, analytical SQL queries, and clean Git/GitHub branching workflows.',
            proofs: [
                'PG-Life & Analytics Projects: Normalized relational tables & complex aggregation queries.',
                'Cloud Deployment: Managed multi-repo version control for Render & Vercel production builds.'
            ]
        },
        {
            id: 'node',
            label: 'Node & Express',
            cat: 'web',
            catName: 'Full-Stack Web',
            level: 91,
            x: 344,
            y: 224,
            summary: 'RESTful API engineering, secure AI proxy servers, rate-limiting, and real-time telemetry logging.',
            proofs: [
                'Portfolio Backend: Built Node/Express API gateway powering Gemini AI & visitor telemetry.',
                'HackSphere 2K25: Engineered rapid backend endpoints during a 24-hour campus hackathon.'
            ]
        },
        {
            id: 'mongodb',
            label: 'MongoDB Atlas',
            cat: 'web',
            catName: 'Full-Stack Web',
            level: 88,
            x: 302,
            y: 356,
            summary: 'Cloud NoSQL document modeling, aggregation pipelines, and persistent session/analytics storage.',
            proofs: [
                'Live Portfolio Telemetry: Stores real-time visitor interactions & AI concierge session insights.',
                'Full-Stack Web Apps: Designed indexed schemas for fast low-latency cloud reads/writes.'
            ]
        },
        {
            id: 'react',
            label: 'React.js',
            cat: 'web',
            catName: 'Full-Stack Web',
            level: 90,
            x: 505,
            y: 124,
            summary: 'Modular component architecture, reactive state management, and responsive single-page applications.',
            proofs: [
                'Interactive Web Interfaces: Built reusable UI components, filterable project views & state hooks.',
                'Internshala Web Dev Training: Mastered modern frontend architecture & REST API integration.'
            ]
        },
        {
            id: 'web',
            label: 'HTML / CSS / JS',
            cat: 'web',
            catName: 'Full-Stack Web',
            level: 95,
            x: 545,
            y: 252,
            summary: 'Custom 3D CSS perspective scenes, Web Speech voice APIs, and zero-dependency micro-interactions.',
            proofs: [
                '3D Studio Desk & Flip-Book: Engineered bespoke 3D perspective studio & interactive page-flip UI.',
                'PG-Life Web App: Built responsive multi-page accommodation platform from scratch.'
            ]
        },
        {
            id: 'java',
            label: 'Java (DSA)',
            cat: 'core',
            catName: 'Core CS & Data',
            level: 89,
            x: 478,
            y: 364,
            summary: 'Strong foundation in Data Structures, Algorithms, Object-Oriented Design, and complexity optimization.',
            proofs: [
                'Algorithmic Problem Solving: Solved 350+ problems across arrays, trees, graphs & dynamic programming.',
                'Technical Campus Prep: Focused preparation for TCS NQT & software engineering interviews.'
            ]
        }
    ];

    const EDGES = [
        ['python', 'sklearn'],
        ['python', 'rag'],
        ['python', 'powerbi'],
        ['python', 'sqlgit'],
        ['sklearn', 'sqlgit'],
        ['powerbi', 'sqlgit'],
        ['rag', 'node'],
        ['rag', 'react'],
        ['node', 'mongodb'],
        ['node', 'react'],
        ['node', 'web'],
        ['sqlgit', 'mongodb'],
        ['react', 'web'],
        ['web', 'java'],
        ['mongodb', 'java']
    ];

    function mountNeuralConstellation() {
        const skillsSection = document.getElementById('skills') ||
            Array.from(document.querySelectorAll('section')).find(s => /skills/i.test(s.id || s.className || ''));
        if (!skillsSection || skillsSection.querySelector('.sk-neural-showcase')) return;

        const container = skillsSection.querySelector('.container, .skills__container, div') || skillsSection;

        const showcase = document.createElement('div');
        showcase.className = 'sk-neural-showcase';
        showcase.innerHTML = `
            <div class="sk-neural-header">
                <div>
                    <span class="sk-neural-badge">Interactive AI Skill Graph</span>
                    <p class="sk-neural-sub">Click or hover any node to inspect real internship &amp; project proof</p>
                </div>
                <div class="sk-neural-filters" id="sk-neural-filters">
                    <button type="button" class="sk-neural-filter-btn is-active" data-filter="all">All Nodes (10)</button>
                    <button type="button" class="sk-neural-filter-btn" data-filter="ai">AI / ML &amp; Data</button>
                    <button type="button" class="sk-neural-filter-btn" data-filter="web">Full-Stack Web</button>
                    <button type="button" class="sk-neural-filter-btn" data-filter="core">Core CS</button>
                </div>
            </div>

            <div class="sk-neural-body">
                <div class="sk-neural-canvas" id="sk-neural-canvas">
                    <svg class="sk-neural-svg" viewBox="0 0 640 440" preserveAspectRatio="none">
                        <defs>
                            <linearGradient id="skSynapseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stop-color="#c47a26"/>
                                <stop offset="100%" stop-color="#f3d27a"/>
                            </linearGradient>
                        </defs>
                        <g id="sk-neural-edges"></g>
                    </svg>
                    <div id="sk-neural-nodes"></div>
                </div>

                <aside class="sk-neural-inspector" id="sk-neural-inspector" aria-live="polite"></aside>
            </div>
        `;

        // Insert right after the section title/header if present, else at top of container
        const secHeader = container.querySelector('.section__header, .section__subtitle, h2');
        if (secHeader && secHeader.parentElement === container) {
            secHeader.insertAdjacentElement('afterend', showcase);
        } else {
            container.insertBefore(showcase, container.firstChild);
        }

        const edgesLayer = document.getElementById('sk-neural-edges');
        const nodesLayer = document.getElementById('sk-neural-nodes');
        const inspector  = document.getElementById('sk-neural-inspector');

        let selectedId   = 'python';
        let activeFilter = 'all';

        const nodeMap = Object.fromEntries(NODES.map(n => [n.id, n]));

        // Render SVG Edges
        EDGES.forEach(([a, b]) => {
            const n1 = nodeMap[a];
            const n2 = nodeMap[b];
            if (!n1 || !n2) return;
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', String(n1.x));
            line.setAttribute('y1', String(n1.y));
            line.setAttribute('x2', String(n2.x));
            line.setAttribute('y2', String(n2.y));
            line.setAttribute('class', 'sk-synapse-line');
            line.dataset.a = a;
            line.dataset.b = b;
            edgesLayer.appendChild(line);
        });

        // Render Interactive HTML Nodes
        NODES.forEach(node => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sk-neural-node';
            btn.dataset.id = node.id;
            btn.dataset.cat = node.cat;
            btn.style.left = `${((node.x / 640) * 100).toFixed(2)}%`;
            btn.style.top  = `${((node.y / 440) * 100).toFixed(2)}%`;
            btn.innerHTML = `<span class="sk-neural-node__dot"></span><span>${node.label}</span>`;

            btn.addEventListener('click', () => {
                selectedId = node.id;
                renderGraphState(selectedId);
            });
            btn.addEventListener('mouseenter', () => renderGraphState(node.id));
            btn.addEventListener('mouseleave', () => renderGraphState(selectedId));

            nodesLayer.appendChild(btn);
        });

        function getNeighbors(id) {
            const set = new Set();
            EDGES.forEach(([a, b]) => {
                if (a === id) set.add(b);
                if (b === id) set.add(a);
            });
            return set;
        }

        function renderInspector(node) {
            const neighbors = Array.from(getNeighbors(node.id)).map(nid => nodeMap[nid]).filter(Boolean);
            inspector.innerHTML = `
                <div>
                    <div class="sk-inspector-top">
                        <span class="sk-inspector-cat">${node.catName}</span>
                        <span class="sk-inspector-score">${node.level}% PROFICIENCY</span>
                    </div>
                    <h3 class="sk-inspector-title">${node.label}</h3>
                    <div class="sk-inspector-bar">
                        <div class="sk-inspector-bar__fill" style="width: ${node.level}%;"></div>
                    </div>
                    <p class="sk-inspector-summary">${node.summary}</p>
                </div>

                <div>
                    <span class="sk-inspector-label">Proof of Work &amp; Impact</span>
                    <ul class="sk-inspector-proofs">
                        ${node.proofs.map(p => `<li>${p}</li>`).join('')}
                    </ul>
                </div>

                <div>
                    <span class="sk-inspector-label">Connected Synapses (Click to Jump)</span>
                    <div class="sk-inspector-synapses">
                        ${neighbors.map(nb => `<button type="button" class="sk-synapse-chip" data-jump="${nb.id}">${nb.label} &rarr;</button>`).join('')}
                    </div>
                </div>
            `;

            inspector.querySelectorAll('[data-jump]').forEach(chip => {
                chip.addEventListener('click', () => {
                    selectedId = chip.dataset.jump;
                    renderGraphState(selectedId);
                });
            });
        }

        function renderGraphState(focusId) {
            const focusNode = nodeMap[focusId] || NODES[0];
            const neighbors = getNeighbors(focusNode.id);

            nodesLayer.querySelectorAll('.sk-neural-node').forEach(btn => {
                const nid = btn.dataset.id;
                const ncat = btn.dataset.cat;
                const isSel = nid === focusNode.id;
                const isNb  = neighbors.has(nid);
                const matchesFilter = activeFilter === 'all' || ncat === activeFilter;

                btn.classList.toggle('is-selected', isSel);
                btn.classList.toggle('is-neighbor', !isSel && isNb);
                btn.classList.toggle('is-dimmed', !matchesFilter && !isSel);
            });

            edgesLayer.querySelectorAll('.sk-synapse-line').forEach(line => {
                const { a, b } = line.dataset;
                const linked = a === focusNode.id || b === focusNode.id;
                line.classList.toggle('is-linked', linked);
                line.classList.toggle('is-dimmed', !linked);
            });

            renderInspector(focusNode);
        }

        // Category Filter Buttons
        document.getElementById('sk-neural-filters').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-filter]');
            if (!btn) return;
            activeFilter = btn.dataset.filter;
            document.querySelectorAll('#sk-neural-filters .sk-neural-filter-btn').forEach(b => {
                b.classList.toggle('is-active', b === btn);
            });
            if (activeFilter !== 'all' && nodeMap[selectedId].cat !== activeFilter) {
                const firstInCat = NODES.find(n => n.cat === activeFilter);
                if (firstInCat) selectedId = firstInCat.id;
            }
            renderGraphState(selectedId);
        });

        renderGraphState(selectedId);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountNeuralConstellation);
    } else {
        mountNeuralConstellation();
    }
})();










/* ============================================================
   PROJECTS — LIVE ML SALARY PREDICTION DEMO (IBM AI)
============================================================ */
(function initMLSalaryDemo() {
    if (window.__skMLDemoInit) return;
    window.__skMLDemoInit = true;

    function mountMLSandbox() {
        // Remove any leftover JD elements if hot-reloaded
        document.querySelectorAll('#sk-jd-fab, #sk-jd-modal').forEach(el => el.remove());

        const projectsSection = document.getElementById('projects') ||
            Array.from(document.querySelectorAll('section')).find(s => /projects/i.test(s.id || s.className || ''));
        if (!projectsSection || projectsSection.querySelector('.sk-ml-sandbox')) return;

        const container = projectsSection.querySelector('.container, .projects__container, div') || projectsSection;

        const sandbox = document.createElement('div');
        sandbox.className = 'sk-ml-sandbox';
        sandbox.innerHTML = `
            <div class="sk-ml-header">
                <div>
                    <span class="sk-ml-badge">Live Project Demo · Employee Salary Prediction (IBM AI)</span>
                    <p class="sk-ml-sub">Interactive ML inference demo — adjust sample inputs to test market compensation prediction &amp; feature weights</p>
                </div>
                <span class="sk-ml-model-pill">Gradient Boosting · R² 0.91</span>
            </div>

            <div class="sk-ml-grid">
                <div class="sk-ml-controls">
                    <div class="sk-ml-field sk-ml-field--full">
                        <label for="sk-ml-exp">
                            <span>YEARS OF EXPERIENCE</span>
                            <strong id="sk-ml-exp-val">2 Years</strong>
                        </label>
                        <input type="range" id="sk-ml-exp" class="sk-ml-range" min="0" max="12" step="1" value="2" />
                    </div>

                    <div class="sk-ml-field">
                        <label for="sk-ml-role"><span>JOB ROLE</span></label>
                        <select id="sk-ml-role" class="sk-ml-select">
                            <option value="1.28">AI / ML Engineer</option>
                            <option value="1.18">Full-Stack Developer</option>
                            <option value="1.10">Data / Power BI Analyst</option>
                            <option value="1.15">Software Engineer (SDE)</option>
                        </select>
                    </div>

                    <div class="sk-ml-field">
                        <label for="sk-ml-edu"><span>EDUCATION LEVEL</span></label>
                        <select id="sk-ml-edu" class="sk-ml-select">
                            <option value="1.00">B.Tech CSE</option>
                            <option value="1.16">M.Tech / MS Specialization</option>
                            <option value="1.32">PhD / Research Track</option>
                        </select>
                    </div>

                    <div class="sk-ml-field sk-ml-field--full">
                        <label for="sk-ml-city"><span>MARKET / LOCATION TIER</span></label>
                        <select id="sk-ml-city" class="sk-ml-select">
                            <option value="1.22">Tier-1 Tech Hub (Bengaluru / Hyderabad / NCR)</option>
                            <option value="1.00">Tier-2 Emerging Tech City</option>
                            <option value="1.45">Remote Global / International</option>
                        </select>
                    </div>
                </div>

                <div class="sk-ml-output">
                    <div class="sk-ml-pred-box">
                        <span class="sk-ml-pred-label">Estimated Industry Benchmark</span>
                        <div class="sk-ml-pred-value" id="sk-ml-pred-lpa">₹11.4 LPA</div>
                        <div class="sk-ml-pred-meta" id="sk-ml-pred-range">Confidence Interval: ₹10.3 – ₹12.5 LPA</div>
                    </div>

                    <div class="sk-ml-imp-list" id="sk-ml-imp-list"></div>
                </div>
            </div>

            <p class="sk-ml-disclaimer">* Client-side ML simulation modeled on historical industry salary dataset for project demonstration purposes only.</p>
        `;

        container.appendChild(sandbox);

        const expEl  = document.getElementById('sk-ml-exp');
        const expVal = document.getElementById('sk-ml-exp-val');
        const roleEl = document.getElementById('sk-ml-role');
        const eduEl  = document.getElementById('sk-ml-edu');
        const cityEl = document.getElementById('sk-ml-city');
        const lpaOut = document.getElementById('sk-ml-pred-lpa');
        const rngOut = document.getElementById('sk-ml-pred-range');
        const impBox = document.getElementById('sk-ml-imp-list');

        function recalculateSalary() {
            const exp  = Number(expEl.value);
            const role = Number(roleEl.value);
            const edu  = Number(eduEl.value);
            const city = Number(cityEl.value);

            expVal.textContent = exp === 0 ? 'Fresher (0 Yrs)' : `${exp} ${exp === 1 ? 'Year' : 'Years'}`;

            const baseLpa = 5.2 + exp * 1.95;
            const predicted = baseLpa * role * edu * city;
            const low  = (predicted * 0.91).toFixed(1);
            const high = (predicted * 1.09).toFixed(1);

            lpaOut.textContent = `₹${predicted.toFixed(1)} LPA`;
            rngOut.textContent = `Confidence Interval: ₹${low} – ₹${high} LPA · Gradient Boosting`;

            const expW  = Math.min(95, Math.round(32 + exp * 5.2));
            const roleW = Math.round((role - 0.85) * 165);
            const cityW = Math.round((city - 0.80) * 125);
            const eduW  = Math.round((edu - 0.85) * 145);

            const weights = [
                { name: 'Experience Curve', pct: expW },
                { name: 'Role Demand Multiplier', pct: roleW },
                { name: 'Market / City Tier', pct: cityW },
                { name: 'Academic Credential', pct: eduW }
            ];

            impBox.innerHTML = weights.map(w => `
                <div class="sk-ml-imp-row">
                    <div class="sk-ml-imp-head"><span>${w.name}</span><span>${w.pct}% impact</span></div>
                    <div class="sk-ml-imp-track"><div class="sk-ml-imp-fill" style="width:${w.pct}%;"></div></div>
                </div>
            `).join('');
        }

        [expEl, roleEl, eduEl, cityEl].forEach(el => el.addEventListener('input', recalculateSalary));
        recalculateSalary();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountMLSandbox);
    } else {
        mountMLSandbox();
    }
})();
