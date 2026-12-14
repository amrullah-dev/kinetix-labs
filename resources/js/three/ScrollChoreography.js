import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FACE_CAMERA = -Math.PI / 2;

/**
 * Pose keyframes, one per `[data-scene]` section. `sculpture` maps to
 * HeroSculpture.state (the bus scene), `rig` to SceneManager.rig.
 * `reveal` and `routeT` are left out on purpose: the process section scrubs them.
 */
export const KEYFRAMES = {
    hero: {
        sculpture: { offsetX: 3.6, yaw: -0.35, speed: 9, route: 0, lights: 0.4, scale: 0.6 },
        rig: { camX: -1, camY: 2.6, camZ: 11, lookX: 1.2, lookY: 1.5, lookZ: 0, fov: 35 },
    },
    manifesto: {
        // Side-on tracking shot at cruising speed, framed low so it runs under the paragraph.
        sculpture: { offsetX: 2.6, yaw: 0, speed: 15, route: 0, lights: 0.4, scale: 0.6 },
        rig: { camX: 0.6, camY: 1.6, camZ: 10.5, lookX: 0.6, lookY: 3.4, lookZ: 0, fov: 34 },
    },
    capabilities: {
        // High rear three-quarter, small and high: it drives through the empty space right of the heading.
        sculpture: { offsetX: 4.6, yaw: 0.65, speed: 10, route: 0, lights: 0.4, scale: 0.42 },
        rig: { camX: 1.5, camY: 4.4, camZ: 11, lookX: 0.6, lookY: -1.9, lookZ: 0, fov: 34 },
    },
    routes: {
        // Front three-quarter, headlights up, framed in the space beside the heading.
        sculpture: { offsetX: 4.2, yaw: -0.95, speed: 12, route: 0, lights: 0.9, scale: 0.4 },
        rig: { camX: -1.4, camY: 2, camZ: 11.5, lookX: 0.8, lookY: -1.8, lookZ: 0, fov: 35 },
    },
    process: {
        // Top-down route map on the right (step cards fill the left); the bus becomes a token on the line.
        sculpture: { offsetX: 4.8, yaw: 0, speed: 3, route: 1, lights: 0.4, scale: 0.62 },
        rig: { camX: 0.6, camY: 18, camZ: 3.6, lookX: 0.6, lookY: 0, lookZ: -1.2, fov: 38 },
    },
    studio: {
        // The bento grid is full width here, so the parked bus is framed low, under the tiles.
        sculpture: { offsetX: 2.4, yaw: -1.25, speed: 0, route: 0, lights: 0.2, scale: 0.45 },
        rig: { camX: 0, camY: 2.2, camZ: 13, lookX: 0, lookY: 3.6, lookZ: 0, fov: 35 },
    },
    contact: {
        // Nose to camera with headlights on, ready to board.
        // Framed low so the frosted cards above stay readable while it approaches.
        sculpture: { offsetX: 0.8, yaw: FACE_CAMERA, speed: 0, route: 0, lights: 1.6, scale: 0.5 },
        rig: { camX: 0, camY: 1.8, camZ: 12, lookX: 0, lookY: 3.4, lookZ: 0, fov: 34 },
    },
};

/**
 * Drives the 3D scene from scroll. Each section transition is a scrubbed
 * fromTo between the previous pose and the section's pose, so jumping to any
 * anchor (or reloading mid-page) always resolves to the correct state.
 */
export class ScrollChoreography {
    /**
     * @param {{ sculpture: import('./HeroSculpture.js').HeroSculpture, manager: import('./SceneManager.js').SceneManager }} deps
     */
    constructor({ sculpture, manager }) {
        this.sculpture = sculpture;
        this.manager = manager;
        this.triggers = [];
    }

    init() {
        const sections = [...document.querySelectorAll('[data-scene]')].filter((el) => KEYFRAMES[el.dataset.scene]);
        if (!sections.length) return this;

        const first = KEYFRAMES[sections[0].dataset.scene];
        Object.assign(this.sculpture.state, first.sculpture);
        Object.assign(this.manager.rig, first.rig);

        sections.slice(1).forEach((section, i) => {
            const from = KEYFRAMES[sections[i].dataset.scene];
            const to = KEYFRAMES[section.dataset.scene];

            const timeline = gsap.timeline({
                defaults: { ease: 'power2.inOut', immediateRender: false },
                scrollTrigger: {
                    trigger: section,
                    start: 'top bottom',
                    end: 'top 25%',
                    scrub: 1.1,
                },
            });

            timeline
                .fromTo(this.sculpture.state, { ...from.sculpture }, { ...to.sculpture }, 0)
                .fromTo(this.manager.rig, { ...from.rig }, { ...to.rig }, 0);

            this.triggers.push(timeline.scrollTrigger);
        });

        this.initRouteDrive();
        return this;
    }

    /** Within "Cara pesan": draw the route, then drive the bus token along it. */
    initRouteDrive() {
        const section = document.querySelector('[data-scene="process"]');
        if (!section) return;

        const timeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
                trigger: section,
                start: 'top 70%',
                end: 'bottom 60%',
                scrub: 0.8,
            },
        });

        timeline
            .fromTo(this.sculpture.state, { reveal: 0 }, { reveal: 1, duration: 0.45 }, 0)
            .fromTo(this.sculpture.state, { routeT: 0 }, { routeT: 1, duration: 0.85, ease: 'power1.inOut' }, 0.15);

        this.triggers.push(timeline.scrollTrigger);
    }

    dispose() {
        this.triggers.forEach((t) => t?.kill());
        this.triggers = [];
    }
}
