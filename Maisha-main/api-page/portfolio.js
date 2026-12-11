/* Portfolio layer: hero details, typing name, bottom sections, scroll cat */
(() => {
    const $ = (id) => document.getElementById(id);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    let nameText = 'rX Abdullah';

    // hide hero pieces until the loader is gone (stays visible if JS fails)
    document.body.classList.add('hero-pre');

    /* ---------- render everything that comes from settings.json ---------- */
    window.renderPortfolio = (s) => {
        const p = s.profile || {};
        nameText = s.name || nameText;

        const h1 = $('name');
        if (h1) h1.setAttribute('aria-label', nameText);
        if ($('role')) $('role').textContent = p.tagline || '';

        const ab = p.about || {};
        if ($('aboutTitle') && ab.title) $('aboutTitle').textContent = ab.title;
        if ($('aboutSub')) $('aboutSub').textContent = ab.sub || '';
        if ($('aboutText')) {
            $('aboutText').innerHTML = (ab.paragraphs || []).map((t) =>
                `<p class="about-p reveal-up">${esc(t)}</p>`).join('');
        }
        if ($('aboutGrid')) {
            $('aboutGrid').innerHTML = (p.details || []).map((d) => `
                <div class="rv"><div class="about-card">
                    <span class="about-ico"><i class="${esc(d.icon)}" aria-hidden="true"></i></span>
                    <div><small>${esc(d.label)}</small><b>${esc(d.value)}</b></div>
                </div></div>`).join('');
        }

        if ($('skillsList')) {
            $('skillsList').innerHTML = (s.skills || []).map((k, i) =>
                `<span class="skill-chip reveal-up" style="--i:${i}">${esc(k)}</span>`).join('');
        }

        if ($('projectsGrid')) {
            // only http(s) links count; no url (or a bad one) = plain, non-clickable card
            const safeUrl = (u) => { try { const x = new URL(String(u || '').trim()); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
            $('projectsGrid').innerHTML = (s.projects || []).map((pr) => {
                const url = safeUrl(pr.url);
                const open = url
                    ? `<a class="proj-card is-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(pr.name)}">`
                    : '<div class="proj-card">';
                const close = url ? '</a>' : '</div>';
                return `
                <div class="rv">${open}
                    <div class="proj-top">
                        <div class="proj-ico"><i class="${esc(pr.icon)}" aria-hidden="true"></i></div>
                        ${pr.platform ? `<span class="proj-platform">${esc(pr.platform)}</span>` : ''}
                    </div>
                    <h4>${esc(pr.name)}${url ? ' <i class="fa-solid fa-arrow-up-right-from-square proj-go" aria-hidden="true"></i>' : ''}</h4>
                    <p>${esc(pr.desc)}</p>
                    <div class="proj-tags">${(pr.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
                ${close}</div>`;
            }).join('');
        }

        const apiCount = (s.categories || []).reduce((n, c) => n + c.items.length, 0);
        const stats = [
            { n: apiCount, label: 'Live APIs' },
            { n: (s.categories || []).length, label: 'Categories' },
            { n: (s.projects || []).length, label: 'Projects' }
        ];
        if ($('statsGrid')) {
            $('statsGrid').innerHTML = stats.map((st) => `
                <div class="rv"><div class="stat-card">
                    <div class="stat-num" data-count="${st.n}">0</div>
                    <div class="stat-label">${esc(st.label)}</div>
                </div></div>`).join('');
            observeCounters();
        }

        if ($('contactLinks')) {
            $('contactLinks').innerHTML = (s.links || []).map((l) =>
                `<a class="cta-btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a>`).join('');
        }

        if ($('footerText')) {
            $('footerText').innerHTML = `&copy; ${new Date().getFullYear()} ${esc(nameText)} &middot; Crafted with <i class="fa-solid fa-heart" aria-hidden="true"></i>`;
        }
    };

    /* ---------- count-up numbers ---------- */
    function countUp(el) {
        const target = parseInt(el.dataset.count, 10) || 0;
        if (reduceMotion || target === 0) { el.textContent = target; return; }
        const start = performance.now();
        const dur = 1200;
        (function frame(now) {
            const t = Math.min(1, (now - start) / dur);
            el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
            if (t < 1) requestAnimationFrame(frame);
        })(start);
    }

    function observeCounters() {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (!e.isIntersecting) return;
                io.unobserve(e.target);
                countUp(e.target);
            });
        }, { threshold: 0.6 });
        document.querySelectorAll('.stat-num').forEach((el) => io.observe(el));
    }

    /* ---------- typing "rX Abdullah" - runs once, then goes normal ---------- */
    function startTyping() {
        const typed = $('typed');
        const caret = $('caret');
        if (!typed) return;

        if (reduceMotion) {
            typed.textContent = nameText;
            if (caret) caret.remove();
            return;
        }

        let i = 0;
        (function tick() {
            i += 1;
            typed.textContent = nameText.slice(0, i);
            if (i < nameText.length) {
                setTimeout(tick, 95 + Math.random() * 70);
            } else if (caret) {
                // let the cursor blink a moment, then fade it away for good
                setTimeout(() => {
                    caret.classList.add('done');
                    setTimeout(() => caret.remove(), 500);
                }, 1300);
                const h1 = $('name');
                if (h1) h1.classList.add('typed-done');
            }
        })();
    }

    window.addEventListener('portfolio:ready', () => {
        document.body.classList.add('hero-ready');
        setTimeout(startTyping, 350);
    }, { once: true });

    /* ---------- scroll cat ----------
       The cat's horizontal spot follows how far down the page you are.
       Scroll down -> it runs right, scroll up -> it runs back left,
       stop scrolling -> it catches up and sits right where you stopped. */
    (() => {
        const cat = $('scrollCat');
        if (!cat) return;
        const flip = cat.querySelector('.cat-flip');
        const CAT_W = 64;
        const EASE = 0.12;

        let x = 0;
        let target = 0;
        let facing = 1;
        let running = false;
        let raf = null;

        const maxX = () => Math.max(0, window.innerWidth - CAT_W - 10);

        function progress() {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            if (max <= 0) return 0;
            return Math.min(1, Math.max(0, window.scrollY / max));
        }

        function setRunning(state) {
            if (state === running) return;
            running = state;
            cat.classList.toggle('is-running', state);
            if (!state) flip.classList.remove('left');
        }

        function frame() {
            raf = null;
            const diff = target - x;

            if (reduceMotion) {
                x = target;
            } else if (Math.abs(diff) > 0.8) {
                x += diff * EASE;
                facing = diff > 0 ? 1 : -1;
                flip.classList.toggle('left', facing < 0);
                setRunning(true);
            } else {
                x = target;
                setRunning(false);
            }

            cat.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
            if (running) raf = requestAnimationFrame(frame);
        }

        function wake() {
            target = progress() * maxX();
            if (!raf) raf = requestAnimationFrame(frame);
        }

        window.addEventListener('scroll', wake, { passive: true });
        window.addEventListener('resize', wake, { passive: true });
        // page height changes once the API list renders
        window.addEventListener('portfolio:ready', () => { wake(); setTimeout(wake, 600); });
        wake();
    })();
})();
