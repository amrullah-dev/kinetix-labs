import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
    ArrowRight,
    ArrowUpRight,
    BadgeCheck,
    Building2,
    Bus,
    BusFront,
    CalendarClock,
    CircleCheck,
    Clock3,
    createIcons,
    Flag,
    Headset,
    Mail,
    Map as MapIcon,
    MapPin,
    Route,
    Send,
    Timer,
    TreePalm,
} from 'lucide';

import { SceneManager } from './three/SceneManager.js';
import { HeroSculpture } from './three/HeroSculpture.js';
import { ScrollChoreography } from './three/ScrollChoreography.js';
import {
    anchorLinks,
    clocks,
    counters,
    heroIntro,
    manifestoReveal,
    navbarState,
    processBars,
    scrollTelemetry,
} from './dom/animations.js';
import { initContactForm } from './dom/contactForm.js';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
// `?motion=full` forces the animated path for QA on machines with reduced motion enabled.
const forceMotion = new URLSearchParams(window.location.search).get('motion') === 'full';
const reducedMotion = !forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (forceMotion) root.classList.add('force-motion');

/** Smooth scroll, wired into GSAP's ticker so ScrollTrigger and Lenis share one clock. */
function initSmoothScroll() {
    if (reducedMotion) return null;

    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    return lenis;
}

/** WebGL layer. Returns null (and shows the CSS grid fallback) when unavailable. */
function initScene() {
    const container = document.getElementById('webgl');
    if (!container) return null;

    if (!SceneManager.isSupported()) {
        root.classList.add('no-webgl');
        return null;
    }

    const fpsEl = document.querySelector('[data-telemetry="fps"]');

    try {
        const manager = new SceneManager(container, {
            reducedMotion,
            onFps: (fps) => {
                if (fpsEl) fpsEl.textContent = String(fps);
            },
        });
        const sculpture = manager.add(new HeroSculpture());

        if (reducedMotion) {
            // Still frame only: no autonomous motion, no scroll-driven camera.
            manager.renderOnce();
        } else {
            new ScrollChoreography({ sculpture, manager }).init();
            manager.start();
        }

        return { manager, sculpture };
    } catch (error) {
        console.error('WebGL scene failed to initialise; using static fallback.', error);
        root.classList.add('no-webgl');
        return null;
    }
}

/** Swap `<i data-lucide>` placeholders for inline SVGs; only the icons used are bundled. */
function initIcons() {
    createIcons({
        icons: {
            ArrowRight,
            ArrowUpRight,
            BadgeCheck,
            Building2,
            Bus,
            BusFront,
            CalendarClock,
            CircleCheck,
            Clock3,
            Flag,
            Headset,
            Mail,
            Map: MapIcon,
            MapPin,
            Route,
            Send,
            Timer,
            TreePalm,
        },
        attrs: { 'aria-hidden': 'true', focusable: 'false' },
    });
}

function boot() {
    root.classList.add('app-ready');
    initIcons();
    // Lenis handles hash landing itself; the browser's own restore would fight it.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    const lenis = initSmoothScroll();
    const scene = initScene();

    heroIntro({ reducedMotion });
    manifestoReveal({ reducedMotion });
    processBars({ reducedMotion });
    counters({ reducedMotion });
    navbarState();
    scrollTelemetry();
    clocks();
    anchorLinks(lenis, { reducedMotion });

    initContactForm({
        onSuccess: () => scene?.sculpture.pulse(gsap),
    });

    // Fonts change line heights: recalc trigger positions once they're in, then land on the
    // hash target (e.g. after a non-JS form post) so the offset is measured on the final layout.
    const landOnHash = () => {
        const target = window.location.hash ? document.querySelector(window.location.hash) : null;
        if (!target || !lenis) return;
        lenis.scrollTo(target, { immediate: true, force: true });
        ScrollTrigger.update();
    };
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(() => {
        ScrollTrigger.refresh();
        landOnHash();
    });
    // ScrollTrigger refreshes itself on `load` and can restore an earlier scroll position: land again after it.
    if (document.readyState === 'complete') requestAnimationFrame(landOnHash);
    else window.addEventListener('load', () => requestAnimationFrame(landOnHash), { once: true });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
    boot();
}
