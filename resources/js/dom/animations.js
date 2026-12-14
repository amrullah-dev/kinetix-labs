import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** The page's one orchestrated load moment: headline lines rise, details follow. */
export function heroIntro({ reducedMotion }) {
    const lines = document.querySelectorAll('[data-hero-line] > span');
    const fades = document.querySelectorAll('[data-hero-fade]');
    if (reducedMotion || !lines.length) return;

    gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.15 })
        .fromTo(lines, { yPercent: 105 }, { yPercent: 0, duration: 1.5, stagger: 0.11 })
        .fromTo(fades, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08, clearProps: 'transform' }, '-=1.0');
}

/** Manifesto words light up as the reader scrolls through them. */
export function manifestoReveal({ reducedMotion }) {
    const block = document.querySelector('[data-manifesto]');
    if (!block || reducedMotion) return;

    gsap.fromTo(block.querySelectorAll('.manifesto-word'), { opacity: 0.16 }, {
        opacity: 1,
        ease: 'none',
        stagger: 0.04,
        scrollTrigger: { trigger: block, start: 'top 78%', end: 'bottom 48%', scrub: true },
    });
}

/** Process is a real sequence, so its signal bars fill in order. */
export function processBars({ reducedMotion }) {
    const list = document.querySelector('[data-process]');
    if (!list) return;
    const bars = list.querySelectorAll('[data-process-bar]');

    if (reducedMotion) {
        gsap.set(bars, { scaleX: 1 });
        return;
    }

    gsap.to(bars, {
        scaleX: 1,
        ease: 'none',
        stagger: 0.5,
        scrollTrigger: { trigger: list, start: 'top 75%', end: 'bottom 70%', scrub: 0.6 },
    });
}

/** Studio figures count up once when they enter the viewport. */
export function counters({ reducedMotion }) {
    if (reducedMotion) return;

    document.querySelectorAll('[data-count-to]').forEach((el) => {
        const target = Number(el.dataset.countTo);
        if (!Number.isFinite(target)) return;
        const from = target > 1000 ? target - 40 : 0; // years count a short distance, not from zero
        const counter = { value: from };

        el.textContent = String(from);
        ScrollTrigger.create({
            trigger: el,
            start: 'top 88%',
            once: true,
            onEnter: () =>
                gsap.to(counter, {
                    value: target,
                    duration: 1.6,
                    ease: 'power3.out',
                    onUpdate: () => {
                        el.textContent = String(Math.round(counter.value));
                    },
                }),
        });
    });
}

/** The floating glass navbar lifts (stronger shadow, more opaque) once content scrolls under it. */
export function navbarState() {
    const shell = document.querySelector('[data-navbar-shell]');
    if (!shell) return;

    ScrollTrigger.create({
        start: 80,
        end: 'max',
        onToggle: ({ isActive }) => {
            shell.classList.toggle('!bg-white/85', isActive);
            shell.classList.toggle('!shadow-[0_12px_40px_-16px_rgba(30,41,80,0.35)]', isActive);
        },
    });
}

/** Scroll progress hairline + HUD telemetry (current scene and percentage). */
export function scrollTelemetry() {
    const bar = document.querySelector('[data-scroll-progress]');
    const progressEl = document.querySelector('[data-telemetry="progress"]');
    const sectionEl = document.querySelector('[data-telemetry="section"]');

    ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: ({ progress }) => {
            if (bar) bar.style.transform = `scaleX(${progress})`;
            if (progressEl) progressEl.textContent = String(Math.round(progress * 100)).padStart(3, '0');
        },
    });

    document.querySelectorAll('[data-scene]').forEach((section) => {
        ScrollTrigger.create({
            trigger: section,
            start: 'top 50%',
            end: 'bottom 50%',
            onToggle: ({ isActive }) => {
                if (isActive && sectionEl) sectionEl.textContent = section.dataset.sceneLabel ?? section.dataset.scene;
            },
        });
    });
}

/** Live local clocks for each studio, driven by IANA time zones. */
export function clocks() {
    const nodes = [...document.querySelectorAll('[data-clock]')];
    if (!nodes.length) return;

    const formatters = new Map();
    const render = () => {
        const now = new Date();
        nodes.forEach((node) => {
            const tz = node.dataset.clock;
            if (!formatters.has(tz)) {
                formatters.set(tz, new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
            }
            node.textContent = formatters.get(tz).format(now);
        });
    };

    render();
    setInterval(render, 1000);
}

/**
 * Anchor links scroll through Lenis when available so ScrollTrigger stays in sync.
 * @param {import('lenis').default | null} lenis
 */
export function anchorLinks(lenis, { reducedMotion }) {
    document.querySelectorAll('a[data-scroll-link][href^="#"]').forEach((link) => {
        link.addEventListener('click', (event) => {
            const id = link.getAttribute('href');
            const target = id === '#top' ? document.body : document.querySelector(id);
            if (!target) return;
            event.preventDefault();

            if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { duration: 1.6 });
            else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });

            history.replaceState(null, '', id);
            // Move focus for keyboard and screen reader users without a second jump.
            if (id !== '#top') {
                target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
            }
        });
    });
}
