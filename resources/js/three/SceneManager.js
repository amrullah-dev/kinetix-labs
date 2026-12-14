import {
    Clock,
    DirectionalLight,
    Fog,
    HemisphereLight,
    NoToneMapping,
    PCFSoftShadowMap,
    PerspectiveCamera,
    Scene,
    Vector3,
    WebGLRenderer,
} from 'three';

const BASE = 0xf8fafc;

/**
 * Owns the renderer, camera, lights and the render loop for the fixed canvas layer.
 * Subjects added via `add()` receive `update(dt, elapsed, ctx)` every frame.
 */
export class SceneManager {
    /**
     * @param {HTMLElement} container
     * @param {{ reducedMotion?: boolean, onFps?: (fps: number) => void }} [options]
     */
    constructor(container, { reducedMotion = false, onFps } = {}) {
        this.container = container;
        this.reducedMotion = reducedMotion;
        this.onFps = onFps;
        this.subjects = [];
        this.clock = new Clock();
        this.running = false;

        // Camera rig: plain numbers so GSAP can tween them directly.
        this.rig = { camX: -1, camY: 2.6, camZ: 11, lookX: 1.2, lookY: 1.5, lookZ: 0, fov: 35 };
        this.lookTarget = new Vector3();

        // Transparent canvas: the CSS aurora gradient shows through behind the 3D scene.
        this.renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        this.renderer.toneMapping = NoToneMapping;
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = PCFSoftShadowMap;
        container.appendChild(this.renderer.domElement);

        this.scene = new Scene();
        // Distant road fades into the off-white base rather than ending abruptly.
        this.scene.fog = new Fog(BASE, 16, 42);

        this.camera = new PerspectiveCamera(this.rig.fov, 1, 0.1, 120);

        // Daylight: sky/ground bounce plus a sun that casts the bus shadow.
        this.hemiLight = new HemisphereLight(0xffffff, 0xd6dcf0, 1.9);
        this.sun = new DirectionalLight(0xffffff, 2.1);
        this.sun.castShadow = true;
        this.sun.shadow.mapSize.set(1024, 1024);
        this.sun.shadow.camera.left = -8;
        this.sun.shadow.camera.right = 8;
        this.sun.shadow.camera.top = 8;
        this.sun.shadow.camera.bottom = -8;
        this.sun.shadow.camera.far = 40;
        this.sun.shadow.bias = -0.0006;
        this.sun.shadow.normalBias = 0.02;
        this.sunOffset = new Vector3(5, 10, 7);
        this.scene.add(this.hemiLight, this.sun, this.sun.target);

        this.fps = { frames: 0, elapsed: 0 };

        this.handleResize = this.handleResize.bind(this);
        this.handleVisibility = this.handleVisibility.bind(this);
        this.tick = this.tick.bind(this);

        window.addEventListener('resize', this.handleResize);
        document.addEventListener('visibilitychange', this.handleVisibility);
        this.handleResize();
    }

    /** Whether WebGL can be used at all in this browser. */
    static isSupported() {
        try {
            const canvas = document.createElement('canvas');
            return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
        } catch {
            return false;
        }
    }

    /** @param {{ object3d?: import('three').Object3D, update?: Function, onResize?: Function, dispose?: Function }} subject */
    add(subject) {
        this.subjects.push(subject);
        if (subject.object3d) this.scene.add(subject.object3d);
        subject.onResize?.(this.viewport);
        return subject;
    }

    /** Keep the shadow frustum centred on whatever the camera is framing. */
    followWithSun(position) {
        this.sun.target.position.copy(position);
        this.sun.position.copy(position).add(this.sunOffset);
    }

    get viewport() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        return { width, height, aspect: width / height };
    }

    handleResize() {
        const { width, height, aspect } = this.viewport;
        this.renderer.setSize(width, height, false);
        this.camera.aspect = aspect;
        this.camera.updateProjectionMatrix();
        this.subjects.forEach((s) => s.onResize?.(this.viewport));
        if (!this.running) this.renderOnce();
    }

    handleVisibility() {
        if (this.reducedMotion) return;
        if (document.hidden) this.stop();
        else this.start();
    }

    start() {
        if (this.running) return;
        this.running = true;
        this.clock.getDelta(); // drop the time spent paused
        this.renderer.setAnimationLoop(this.tick);
    }

    stop() {
        this.running = false;
        this.renderer.setAnimationLoop(null);
    }

    /** Reduced-motion path: draw a single still frame instead of looping. */
    renderOnce() {
        this.update(0, this.clock.elapsedTime);
        this.renderer.render(this.scene, this.camera);
    }

    applyRig() {
        const { rig, camera } = this;
        // Portrait screens: pull the camera back so the subject stays framed.
        const portraitPush = Math.max(0, 1.1 - this.viewport.aspect) * 7;
        camera.position.set(rig.camX, rig.camY, rig.camZ + portraitPush);
        if (camera.fov !== rig.fov) {
            camera.fov = rig.fov;
            camera.updateProjectionMatrix();
        }
        this.lookTarget.set(rig.lookX, rig.lookY, rig.lookZ);
        camera.lookAt(this.lookTarget);
    }

    update(dt, elapsed) {
        this.applyRig();
        const ctx = { viewport: this.viewport, reducedMotion: this.reducedMotion, manager: this };
        for (const subject of this.subjects) subject.update?.(dt, elapsed, ctx);
    }

    tick() {
        const dt = Math.min(this.clock.getDelta(), 1 / 20); // clamp spikes after tab switches
        this.update(dt, this.clock.elapsedTime);
        this.renderer.render(this.scene, this.camera);

        this.fps.frames += 1;
        this.fps.elapsed += dt;
        if (this.fps.elapsed >= 0.5) {
            this.onFps?.(Math.round(this.fps.frames / this.fps.elapsed));
            this.fps.frames = 0;
            this.fps.elapsed = 0;
        }
    }

    dispose() {
        this.stop();
        window.removeEventListener('resize', this.handleResize);
        document.removeEventListener('visibilitychange', this.handleVisibility);
        this.subjects.forEach((s) => s.dispose?.());
        this.renderer.dispose();
        this.renderer.domElement.remove();
    }
}
