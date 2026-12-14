import {
    BoxGeometry,
    BufferAttribute,
    BufferGeometry,
    CatmullRomCurve3,
    CylinderGeometry,
    DynamicDrawUsage,
    Group,
    InstancedMesh,
    MathUtils,
    Matrix4,
    Mesh,
    MeshStandardMaterial,
    PlaneGeometry,
    Points,
    PointsMaterial,
    Quaternion,
    ShadowMaterial,
    TubeGeometry,
    Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const COLORS = {
    paper: 0xf8fafc,
    asphalt: 0xd5dbe5,
    marking: 0xffffff,
    body: 0xfdfdfe,
    glass: 0x1e2a44,
    ink: 0x0f172a,
    trim: 0x334155,
    steel: 0xc3cad6,
    signal: 0x3b5bdb, // accent: livery stripe and main route line
    mint: 0x34d399,
    tail: 0xf87171,
    lamp: 0xfff6dc,
    dot: 0x94a3b8,
};

const WHEEL_RADIUS = 0.36;
const DASH_COUNT = 36;
const DASH_SPACING = 2.6;
const POLE_COUNT = 16;
const POLE_SPACING = 6;
const ROAD_CENTER_Z = 0.95; // bus drives in the far lane at z = 0

/** Fictional route-map coordinates (x, z), loosely shaped like Java. */
const CITIES = {
    jakarta: [-5.6, -1.7],
    bandung: [-2.7, 0.9],
    tasik: [0.5, 1.9],
    yogyakarta: [5.0, 1.3],
    cirebon: [-0.8, -1.5],
    semarang: [3.4, -1.9],
};

/**
 * A procedural intercity coach on an endless road, plus a route map it can
 * "shrink into". Every pose is a blend of plain numeric params in `state`,
 * which ScrollChoreography tweens. This class never reads scroll position.
 */
export class HeroSculpture {
    constructor() {
        /** Tweenable pose parameters. */
        this.state = {
            offsetX: 3.6, // horizontal placement (scaled down on narrow screens)
            yaw: -0.35, // world rotation; -PI/2 points the bus at the camera
            speed: 9, // road units per second (drives dashes, poles, wheels)
            route: 0, // 0 = road scene, 1 = route-map scene
            reveal: 0, // how much of the route line is drawn (0..1)
            routeT: 0, // bus position along the route in map mode (0..1)
            lights: 0.4, // headlight glow
            scale: 0.6,
        };

        this.object3d = new Group();
        this.distance = 0;
        this.layoutFactor = 1;
        this.flare = 0;
        this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };

        this.materials = [];
        this.geometries = [];

        this.buildGround();
        this.buildRoad();
        this.buildBus();
        this.buildMap();

        // Scratch objects: no allocations in the frame loop.
        this._m = new Matrix4();
        this._p = new Vector3();
        this._q = new Quaternion();
        this._s = new Vector3(1, 1, 1);
        this._v = new Vector3();
        this._t = new Vector3();
        this._world = new Vector3();

        this.handlePointer = this.handlePointer.bind(this);
        window.addEventListener('pointermove', this.handlePointer, { passive: true });
    }

    /* ------------------------------------------------------------ helpers */

    material(params) {
        const m = new MeshStandardMaterial(params);
        this.materials.push(m);
        return m;
    }

    geometry(g) {
        this.geometries.push(g);
        return g;
    }

    mesh(geometry, material, { shadow = true } = {}) {
        const m = new Mesh(geometry, material);
        m.castShadow = shadow;
        m.receiveShadow = shadow;
        return m;
    }

    /* -------------------------------------------------------------- build */

    buildGround() {
        // Shadow-only ground: the aurora backdrop stays visible, only the bus shadow is drawn.
        this.groundMaterial = new ShadowMaterial({ color: 0x1e293b, opacity: 0.12 });
        const ground = new Mesh(this.geometry(new PlaneGeometry(160, 160)), this.groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.02;
        ground.receiveShadow = true;
        this.object3d.add(ground);
    }

    buildRoad() {
        this.road = new Group();
        this.roadMaterials = [];
        const fadeable = (params) => {
            const m = this.material({ ...params, transparent: true });
            this.roadMaterials.push(m);
            return m;
        };

        const asphalt = this.mesh(this.geometry(new PlaneGeometry(140, 3.9)), fadeable({ color: COLORS.asphalt, roughness: 0.95 }), { shadow: false });
        asphalt.rotation.x = -Math.PI / 2;
        asphalt.position.set(0, 0, ROAD_CENTER_Z);
        asphalt.receiveShadow = true;
        this.road.add(asphalt);

        const markingMat = fadeable({ color: COLORS.marking, roughness: 0.6 });
        for (const z of [ROAD_CENTER_Z - 1.82, ROAD_CENTER_Z + 1.82]) {
            const edge = this.mesh(this.geometry(new PlaneGeometry(140, 0.08)), markingMat, { shadow: false });
            edge.rotation.x = -Math.PI / 2;
            edge.position.set(0, 0.005, z);
            edge.receiveShadow = true;
            this.road.add(edge);
        }

        // Centre-line dashes scroll past to sell speed.
        const dashGeometry = this.geometry(new PlaneGeometry(1.3, 0.1));
        dashGeometry.rotateX(-Math.PI / 2);
        this.dashes = new InstancedMesh(dashGeometry, markingMat, DASH_COUNT);
        this.dashes.instanceMatrix.setUsage(DynamicDrawUsage);
        this.dashes.frustumCulled = false;
        this.dashes.receiveShadow = true;
        this.road.add(this.dashes);

        // Roadside posts (far side) for parallax.
        const postGeometry = this.geometry(new BoxGeometry(0.09, 1.5, 0.09));
        postGeometry.translate(0, 0.75, 0);
        this.posts = new InstancedMesh(postGeometry, fadeable({ color: COLORS.trim, roughness: 0.6 }), POLE_COUNT);
        this.posts.instanceMatrix.setUsage(DynamicDrawUsage);
        this.posts.frustumCulled = false;
        this.posts.castShadow = true;
        this.road.add(this.posts);

        // Low reflector bollards (near side), each with an orange cap.
        const bollardGeometry = this.geometry(new BoxGeometry(0.12, 0.42, 0.12));
        bollardGeometry.translate(0, 0.21, 0);
        this.bollards = new InstancedMesh(bollardGeometry, fadeable({ color: COLORS.body, roughness: 0.5 }), POLE_COUNT);
        this.bollards.instanceMatrix.setUsage(DynamicDrawUsage);
        this.bollards.frustumCulled = false;
        this.bollards.castShadow = true;
        this.road.add(this.bollards);

        this.object3d.add(this.road);
    }

    buildBus() {
        this.bus = new Group();
        this.busBody = new Group(); // bobs on its suspension
        this.bus.add(this.busBody);

        const bodyMat = this.material({ color: COLORS.body, roughness: 0.32, metalness: 0.08 });
        const glassMat = this.material({ color: COLORS.glass, roughness: 0.12, metalness: 0.5 });
        const trimMat = this.material({ color: COLORS.trim, roughness: 0.55 });
        const steelMat = this.material({ color: COLORS.steel, roughness: 0.35, metalness: 0.6 });
        this.signalMat = this.material({ color: COLORS.signal, emissive: COLORS.signal, emissiveIntensity: 0.25, roughness: 0.4 });
        this.lampMat = this.material({ color: COLORS.lamp, emissive: COLORS.lamp, emissiveIntensity: 0.4 });
        this.tailMat = this.material({ color: COLORS.tail, emissive: COLORS.tail, emissiveIntensity: 0.6 });
        this.mintMat = this.material({ color: COLORS.mint, roughness: 0.4 });

        const add = (geometry, material, x, y, z) => {
            const m = this.mesh(this.geometry(geometry), material);
            m.position.set(x, y, z);
            this.busBody.add(m);
            return m;
        };

        // Body shell, side window band, windscreen, livery stripes.
        add(new RoundedBoxGeometry(5.2, 1.5, 1.25, 4, 0.14), bodyMat, 0, 1.0, 0);
        add(new BoxGeometry(4.3, 0.52, 1.27), glassMat, -0.35, 1.3, 0);
        add(new BoxGeometry(0.08, 0.92, 1.08), glassMat, 2.58, 1.18, 0);
        add(new BoxGeometry(5.06, 0.14, 1.272), this.signalMat, 0, 0.86, 0);
        add(new BoxGeometry(5.06, 0.05, 1.272), this.mintMat, 0, 0.75, 0);

        // Door on the near side, just behind the front axle.
        add(new BoxGeometry(0.62, 1.02, 0.02), glassMat, 1.85, 0.93, 0.63);

        // Roof AC unit and front bumper.
        add(new RoundedBoxGeometry(1.7, 0.16, 0.86, 2, 0.05), steelMat, -0.5, 1.82, 0);
        add(new BoxGeometry(0.12, 0.26, 1.2), trimMat, 2.6, 0.38, 0);
        add(new BoxGeometry(0.12, 0.26, 1.2), trimMat, -2.6, 0.38, 0);

        // Headlights and tail lights.
        for (const z of [-0.42, 0.42]) {
            add(new BoxGeometry(0.04, 0.12, 0.26), this.lampMat, 2.62, 0.56, z);
            add(new BoxGeometry(0.04, 0.3, 0.1), this.tailMat, -2.62, 0.62, z * 1.25);
        }

        // Wheels: a pivot per wheel so the tyre spins around Z.
        this.wheels = [];
        const tyreGeometry = this.geometry(new CylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, 0.28, 28));
        tyreGeometry.rotateX(Math.PI / 2);
        const hubGeometry = this.geometry(new CylinderGeometry(0.17, 0.17, 0.3, 18));
        hubGeometry.rotateX(Math.PI / 2);
        const spokeGeometry = this.geometry(new BoxGeometry(0.42, 0.06, 0.31));
        const tyreMat = this.material({ color: COLORS.ink, roughness: 0.85 });

        for (const x of [-1.65, 1.75]) {
            for (const z of [-0.56, 0.56]) {
                const pivot = new Group();
                pivot.position.set(x, WHEEL_RADIUS, z);
                const tyre = this.mesh(tyreGeometry, tyreMat);
                const hub = this.mesh(hubGeometry, steelMat, { shadow: false });
                const spoke = this.mesh(spokeGeometry, trimMat, { shadow: false });
                pivot.add(tyre, hub, spoke);
                this.bus.add(pivot);
                this.wheels.push(pivot);
            }
        }

        this.object3d.add(this.bus);
    }

    buildMap() {
        this.map = new Group();
        this.map.position.y = 0.01;
        this.mapMaterials = [];

        const point = ([x, z]) => new Vector3(x, 0.02, z);

        // Land: a dotted island silhouette.
        const dots = [];
        for (let x = -8; x <= 8; x += 0.32) {
            for (let z = -3.6; z <= 3.6; z += 0.32) {
                const nz = (z - x * 0.05) / 2.9;
                const wobble = 0.08 * Math.sin(x * 1.7) + 0.06 * Math.cos(z * 2.3);
                if ((x / 7.6) ** 2 + nz ** 2 < 1 + wobble) dots.push(x, 0, z);
            }
        }
        const dotGeometry = this.geometry(new BufferGeometry());
        dotGeometry.setAttribute('position', new BufferAttribute(new Float32Array(dots), 3));
        this.dotMaterial = new PointsMaterial({ color: COLORS.dot, size: 0.05, transparent: true, opacity: 0, depthWrite: false });
        this.map.add(new Points(dotGeometry, this.dotMaterial));

        // Main route (Jakarta–Bandung–Tasikmalaya–Yogyakarta) in signal orange.
        this.routeCurve = new CatmullRomCurve3(
            ['jakarta', 'bandung', 'tasik', 'yogyakarta'].map((c) => point(CITIES[c])),
            false,
            'centripetal',
        );
        this.routeTube = this.buildTube(this.routeCurve, COLORS.signal, 0.07);

        // Northern line to Semarang, drawn in ink.
        const northCurve = new CatmullRomCurve3(['jakarta', 'cirebon', 'semarang'].map((c) => point(CITIES[c])), false, 'centripetal');
        this.northTube = this.buildTube(northCurve, COLORS.ink, 0.04);

        // City markers: ink disc with a paper centre.
        const discGeometry = this.geometry(new CylinderGeometry(0.2, 0.2, 0.06, 28));
        const coreGeometry = this.geometry(new CylinderGeometry(0.09, 0.09, 0.07, 20));
        const discMat = this.mapMaterial({ color: COLORS.ink });
        const coreMat = this.mapMaterial({ color: COLORS.paper });
        Object.values(CITIES).forEach((coords) => {
            const disc = new Mesh(discGeometry, discMat);
            const core = new Mesh(coreGeometry, coreMat);
            disc.position.copy(point(coords));
            core.position.copy(point(coords)).setY(0.04);
            this.map.add(disc, core);
        });

        this.object3d.add(this.map);
    }

    mapMaterial(params) {
        const m = this.material({ roughness: 0.6, ...params, transparent: true, opacity: 0 });
        this.mapMaterials.push(m);
        return m;
    }

    buildTube(curve, color, radius) {
        const radial = 8;
        const segments = 240;
        const geometry = this.geometry(new TubeGeometry(curve, segments, radius, radial, false));
        const mesh = new Mesh(geometry, this.mapMaterial({ color, emissive: color, emissiveIntensity: 0.15 }));
        mesh.userData.indexStride = radial * 6;
        mesh.userData.indexTotal = geometry.index.count;
        geometry.setDrawRange(0, 0);
        this.map.add(mesh);
        return mesh;
    }

    /* ------------------------------------------------------------ runtime */

    handlePointer(event) {
        this.pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
        this.pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
    }

    /** Headlight flash, e.g. after a successful booking request. */
    pulse(gsap) {
        gsap.fromTo(this, { flare: 3 }, { flare: 0, duration: 1.6, ease: 'expo.out' });
    }

    onResize({ aspect }) {
        // Desktop: subject sits right of the text column. Narrow: centred behind it.
        this.layoutFactor = MathUtils.clamp((aspect - 0.85) / 0.75, 0, 1);
    }

    setTubeReveal(tube, amount) {
        const { indexStride, indexTotal } = tube.userData;
        const count = Math.floor((indexTotal / indexStride) * MathUtils.clamp(amount, 0, 1)) * indexStride;
        tube.geometry.setDrawRange(0, count);
    }

    updateRoad() {
        const span = DASH_COUNT * DASH_SPACING;
        for (let i = 0; i < DASH_COUNT; i++) {
            const x = MathUtils.euclideanModulo(i * DASH_SPACING - this.distance, span) - span / 2;
            this._m.makeTranslation(x, 0.006, ROAD_CENTER_Z);
            this.dashes.setMatrixAt(i, this._m);
        }
        this.dashes.instanceMatrix.needsUpdate = true;

        const postSpan = POLE_COUNT * POLE_SPACING;
        for (let i = 0; i < POLE_COUNT; i++) {
            const x = MathUtils.euclideanModulo(i * POLE_SPACING - this.distance, postSpan) - postSpan / 2;
            this._m.makeTranslation(x, 0, ROAD_CENTER_Z - 2.45);
            this.posts.setMatrixAt(i, this._m);
            this._m.makeTranslation(x + POLE_SPACING / 2, 0, ROAD_CENTER_Z + 2.35);
            this.bollards.setMatrixAt(i, this._m);
        }
        this.posts.instanceMatrix.needsUpdate = true;
        this.bollards.instanceMatrix.needsUpdate = true;
    }

    update(dt, elapsed, { reducedMotion, manager }) {
        const s = this.state;
        const route = MathUtils.clamp(s.route, 0, 1);

        if (!reducedMotion) {
            this.distance += s.speed * dt;
            const ease = 1 - Math.pow(0.002, dt); // frame-rate independent damping
            this.pointer.x += (this.pointer.tx - this.pointer.x) * ease;
            this.pointer.y += (this.pointer.ty - this.pointer.y) * ease;
        }

        // World placement
        this.object3d.position.set(s.offsetX * this.layoutFactor, 0, 0);
        this.object3d.rotation.set(this.pointer.y * 0.02, s.yaw + this.pointer.x * 0.06, 0);
        this.object3d.scale.setScalar(s.scale * (0.72 + 0.28 * this.layoutFactor));

        // Road scene
        this.road.visible = route < 0.999;
        if (this.road.visible) this.updateRoad();
        this.roadMaterials.forEach((m) => {
            m.opacity = 1 - route;
        });

        // Map scene
        this.map.visible = route > 0.001;
        this.mapMaterials.forEach((m) => {
            m.opacity = route;
        });
        this.dotMaterial.opacity = route * 0.7;
        this.setTubeReveal(this.routeTube, s.reveal);
        this.setTubeReveal(this.northTube, s.reveal * 1.15 - 0.15);

        // Bus: on the road it stays put while the world moves; on the map it drives the route.
        const t = MathUtils.clamp(s.routeT, 0, 1);
        this.routeCurve.getPointAt(t, this._v);
        this.routeCurve.getTangentAt(t, this._t);
        const mapYaw = Math.atan2(-this._t.z, this._t.x);
        this.bus.position.set(this._v.x * route, 0.02 * route, this._v.z * route);
        this.bus.rotation.y = mapYaw * route;
        this.bus.scale.setScalar(MathUtils.lerp(1, 0.28, route));

        const bob = reducedMotion ? 0 : Math.sin(elapsed * 9) * 0.012 * Math.min(s.speed / 10, 1);
        this.busBody.position.y = bob;

        const spin = -this.distance / WHEEL_RADIUS;
        this.wheels.forEach((w) => {
            w.rotation.z = spin;
        });

        this.lampMat.emissiveIntensity = s.lights + this.flare;
        this.signalMat.emissiveIntensity = 0.25 + this.flare * 0.3;

        this.bus.getWorldPosition(this._world);
        manager.followWithSun(this._world);
    }

    dispose() {
        window.removeEventListener('pointermove', this.handlePointer);
        this.geometries.forEach((g) => g.dispose());
        this.materials.forEach((m) => m.dispose());
        this.dotMaterial.dispose();
        this.groundMaterial.dispose();
    }
}
