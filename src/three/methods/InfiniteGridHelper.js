import * as THREE from 'three';

const MIN_ANGLE_RAD = 2 * Math.PI / 180;
const MAX_ANGLE_RAD = 20 * Math.PI / 180;

const _worldPosition = new THREE.Vector3();
const _targetPosition = new THREE.Vector3();
const _viewDirection = new THREE.Vector3();
const _focusPoint = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _centerNDC = new THREE.Vector2(0, 0);

const PLANE_CONFIG = {
    XZ: {
        axisU: new THREE.Vector3(1, 0, 0), // X -> red
        axisV: new THREE.Vector3(0, 0, 1), // Z -> blue
        normal: new THREE.Vector3(0, 1, 0),
        colorU: 'red',
        colorV: 'blue',
    },
    XY: {
        axisU: new THREE.Vector3(1, 0, 0), // X -> red
        axisV: new THREE.Vector3(0, 1, 0), // Y -> green
        normal: new THREE.Vector3(0, 0, 1),
        colorU: 'red',
        colorV: 'green',
    },
    YZ: {
        axisU: new THREE.Vector3(0, 1, 0), // Y -> green
        axisV: new THREE.Vector3(0, 0, 1), // Z -> blue
        normal: new THREE.Vector3(1, 0, 0),
        colorU: 'green',
        colorV: 'blue',
    },
};

const vertexShader = /* glsl */ `
    uniform vec3 uCenter;
    uniform vec3 uAxisU;
    uniform vec3 uAxisV;
    uniform float uPlaneRadius;
    uniform vec2 uGridOffset;
    uniform vec2 uAxisCenter;

    varying vec3 vWorldPos;
    varying vec2 vGridCoord;
    varying vec2 vAxisCoord;

    void main() {
        vec2 localXY = position.xy * uPlaneRadius;
        vec3 localPos = uCenter + uAxisU * localXY.x + uAxisV * localXY.y;
        vec4 worldPosition = modelMatrix * vec4(localPos, 1.0);

        vWorldPos = worldPosition.xyz;
        vGridCoord = uGridOffset + localXY;
        vAxisCoord = uAxisCenter + localXY;

        gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
`;

const fragmentShader = /* glsl */ `
    uniform float uSize0;
    uniform float uSize1;
    uniform float uSize2;
    uniform float uAlpha0;
    uniform float uAlpha1;
    uniform float uAlpha2;

    uniform float uMinorLineWidth;
    uniform float uMajorLineWidth;
    uniform float uAxisLineWidth;

    uniform vec3 uMinorColor;
    uniform vec3 uMajorColor;
    uniform vec3 uAxisUColor;
    uniform vec3 uAxisVColor;
    uniform float uAxisOpacity;
    uniform float uShowAxes;

    uniform vec3 uFadeCenter;
    uniform float uFadeStart;
    uniform float uFadeEnd;
    uniform float uAngleFade;

    varying vec3 vWorldPos;
    varying vec2 vGridCoord;
    varying vec2 vAxisCoord;

    float getGrid(vec2 coord, float size, float lineWidth) {
        vec2 uv = coord / size;
        vec2 d = fwidth(uv);
        vec2 safeD = max(d, vec2(1e-5));
        vec2 distPx = abs(fract(uv - 0.5) - 0.5) / safeD;
        float halfW = max(lineWidth - 1.0, 0.0) * 0.5;
        vec2 lineAlpha = 1.0 - clamp(distPx - halfW, 0.0, 1.0);
        // Per-axis Nyquist anti-moire fade so grazing angles never shimmer
        vec2 moireFade = 1.0 - smoothstep(0.2, 0.6, d);
        lineAlpha *= moireFade;
        return max(lineAlpha.x, lineAlpha.y);
    }

    void main() {
        float g0 = getGrid(vGridCoord, uSize0, uMinorLineWidth) * uAlpha0;
        float g1 = getGrid(vGridCoord, uSize1, uMajorLineWidth) * uAlpha1;
        float g2 = getGrid(vGridCoord, uSize2, uMajorLineWidth) * uAlpha2;

        float majorAlpha = max(g1, g2);
        float gridAlpha = max(g0, majorAlpha);
        float majorWeight = clamp(majorAlpha / max(gridAlpha, 1e-5), 0.0, 1.0);
        vec3 gridColor = mix(uMinorColor, uMajorColor, majorWeight);

        float axisAlpha = 0.0;
        vec3 axisColor = vec3(0.0);
        if (uShowAxes > 0.5) {
            vec2 axisDeriv = max(fwidth(vAxisCoord), vec2(1e-5));
            vec2 axisDistPx = abs(vAxisCoord) / axisDeriv;
            float axisHalfW = max(uAxisLineWidth - 1.0, 0.0) * 0.5;
            float axisU = 1.0 - clamp(axisDistPx.y - axisHalfW, 0.0, 1.0);
            float axisV = 1.0 - clamp(axisDistPx.x - axisHalfW, 0.0, 1.0);
            float axisCoverage = max(axisU, axisV);
            if (axisCoverage > 0.0) {
                axisColor = (uAxisUColor * axisU + uAxisVColor * axisV) / max(axisU + axisV, 1e-5);
                axisAlpha = axisCoverage * uAxisOpacity;
            }
        }

        // Porter-Duff over compositing: axes on top of grid lines without dark fringes
        float outAlpha = axisAlpha + gridAlpha * (1.0 - axisAlpha);
        vec3 outColor = (axisColor * axisAlpha + gridColor * gridAlpha * (1.0 - axisAlpha)) / max(outAlpha, 1e-5);

        float dist = length(vWorldPos - uFadeCenter);
        float distFade = 1.0 - smoothstep(uFadeStart, uFadeEnd, dist);
        outAlpha *= distFade * uAngleFade;

        if (outAlpha < 0.002) discard;

        gl_FragColor = vec4(outColor, outAlpha);
        #include <colorspace_fragment>
    }
`;

class InfiniteGridHelper extends THREE.Object3D {
    constructor(options = {}) {
        super();

        this.name = 'GridHelper';
        this.userData.isSystem = true;

        this.options = {
            minorColor: options.minorColor ?? 0x777777,
            majorColor: options.majorColor ?? 0x999999,
            minorOpacity: options.minorOpacity ?? 0.35,
            majorOpacity: options.majorOpacity ?? 0.6,
            axisOpacity: options.axisOpacity ?? 0.9,
            minorLineWidth: options.minorLineWidth ?? 1.0,
            majorLineWidth: options.majorLineWidth ?? 1.25,
            axisLineWidth: options.axisLineWidth ?? 1.8,
            showAxes: options.showAxes ?? true,
            redColor: options.redColor ?? 0xfd5b5d,
            greenColor: options.greenColor ?? 0x38e2b3,
            blueColor: options.blueColor ?? 0x2b99ff,
            subdivisions: options.subdivisions ?? 10,
        };

        this._axisColors = {
            red: new THREE.Color(this.options.redColor),
            green: new THREE.Color(this.options.greenColor),
            blue: new THREE.Color(this.options.blueColor),
        };

        this.orientation = 'XZ';
        this.gridScale = 1;
        this.relativeUnit = 1;
        this.raycastPlane = new THREE.Plane(PLANE_CONFIG.XZ.normal.clone(), 0);
        this._orbit = null;
        this._lastCamera = null;

        this.geometry = new THREE.PlaneGeometry(2, 2);
        this.material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            transparent: true,
            depthWrite: false,
            depthTest: true,
            side: THREE.DoubleSide,
            uniforms: {
                uCenter: { value: new THREE.Vector3() },
                uAxisU: { value: PLANE_CONFIG.XZ.axisU.clone() },
                uAxisV: { value: PLANE_CONFIG.XZ.axisV.clone() },
                uPlaneRadius: { value: 120 },
                uGridOffset: { value: new THREE.Vector2() },
                uAxisCenter: { value: new THREE.Vector2() },

                uSize0: { value: 1 },
                uSize1: { value: 10 },
                uSize2: { value: 100 },
                uAlpha0: { value: this.options.minorOpacity },
                uAlpha1: { value: this.options.majorOpacity },
                uAlpha2: { value: 0 },

                uMinorLineWidth: { value: this.options.minorLineWidth },
                uMajorLineWidth: { value: this.options.majorLineWidth },
                uAxisLineWidth: { value: this.options.axisLineWidth },

                uMinorColor: { value: new THREE.Color(this.options.minorColor) },
                uMajorColor: { value: new THREE.Color(this.options.majorColor) },
                uAxisUColor: { value: this._axisColors.red.clone() },
                uAxisVColor: { value: this._axisColors.blue.clone() },
                uAxisOpacity: { value: this.options.axisOpacity },
                uShowAxes: { value: this.options.showAxes ? 1 : 0 },

                uFadeCenter: { value: new THREE.Vector3() },
                uFadeStart: { value: 15 },
                uFadeEnd: { value: 95 },
                uAngleFade: { value: 1 },
            },
        });

        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.mesh.name = 'InfiniteGridMesh';
        this.mesh.frustumCulled = false;
        this.mesh.renderOrder = -1;
        this.mesh.raycast = () => {};
        this.mesh.onBeforeRender = (_renderer, _scene, camera) => {
            if (camera) {
                this.setGridScale(camera, this._orbit);
            }
        };

        this.add(this.mesh);
        this.setOrientation('XZ');
    }

    getRelativeUnit() {
        return this.relativeUnit;
    }

    setOrientation(orientation) {
        if (orientation === 'Off') {
            this.orientation = 'Off';
            this.mesh.visible = false;
            return;
        }

        const config = PLANE_CONFIG[orientation];
        if (!config) return;

        this.orientation = orientation;
        this.mesh.visible = true;
        this.raycastPlane.set(config.normal, 0);

        const uniforms = this.material.uniforms;
        uniforms.uAxisU.value.copy(config.axisU);
        uniforms.uAxisV.value.copy(config.axisV);
        uniforms.uAxisUColor.value.copy(this._axisColors[config.colorU]);
        uniforms.uAxisVColor.value.copy(this._axisColors[config.colorV]);

        if (this._lastCamera) {
            this.setGridScale(this._lastCamera, this._orbit);
        }
    }

    setGridScale(camera, orbit) {
        if (!camera) return;
        this._lastCamera = camera;
        if (orbit) this._orbit = orbit;

        if (this.orientation === 'Off') return;

        const config = PLANE_CONFIG[this.orientation];
        const { axisU, axisV, normal } = config;
        const uniforms = this.material.uniforms;

        camera.updateMatrixWorld();
        camera.getWorldPosition(_worldPosition);

        let refDist;
        let angleFade;
        let fadeStart;
        let fadeEnd;

        if (camera.isPerspectiveCamera) {
            if (orbit && orbit.target) {
                _targetPosition.copy(orbit.target);
            } else {
                camera.getWorldDirection(_viewDirection);
                const denom = _viewDirection.dot(normal);
                if (Math.abs(denom) > 1e-4) {
                    const t = -_worldPosition.dot(normal) / denom;
                    if (t > 0 && t < camera.far) {
                        _targetPosition.copy(_worldPosition).addScaledVector(_viewDirection, t);
                    } else {
                        _targetPosition.copy(_worldPosition).addScaledVector(_viewDirection, 10);
                    }
                } else {
                    _targetPosition.copy(_worldPosition).addScaledVector(_viewDirection, 10);
                }
            }

            const distToTarget = Math.max(_worldPosition.distanceTo(_targetPosition), 1e-4);
            const camHeight = Math.abs(_worldPosition.dot(normal));
            const targetHeight = Math.abs(_targetPosition.dot(normal));

            angleFade = THREE.MathUtils.clamp((camHeight / distToTarget) * 5.0, 0, 1);

            refDist = Math.max(distToTarget + 3.0 * targetHeight, 1e-4);
            this.gridScale = refDist / 1000;

            const maxFadeEnd = Math.max(camera.far * 0.85, 10);
            fadeEnd = Math.min(Math.max(refDist * 5.5, 0.5), maxFadeEnd);
            fadeStart = Math.min(refDist * 0.9, fadeEnd * 0.45);

            // Project target onto grid plane as radial fade & quad center
            _focusPoint.copy(_targetPosition).addScaledVector(normal, -_targetPosition.dot(normal));
        } else {
            // OrthographicCamera
            camera.getWorldDirection(_viewDirection);
            const elevAngle = Math.asin(THREE.MathUtils.clamp(Math.abs(_viewDirection.dot(normal)), 0, 1));
            angleFade = elevAngle < MAX_ANGLE_RAD
                ? THREE.MathUtils.clamp((elevAngle - MIN_ANGLE_RAD) / (MAX_ANGLE_RAD - MIN_ANGLE_RAD), 0, 1)
                : 1;

            const zoom = Math.max(camera.zoom || 1, 1e-4);
            const orthoWidth = Math.abs((camera.right ?? 10) - (camera.left ?? -10)) / zoom;
            const orthoHeight = Math.abs((camera.top ?? 10) - (camera.bottom ?? -10)) / zoom;
            const orthoExtent = Math.max(orthoWidth, orthoHeight, 1e-3);

            refDist = orthoExtent * 0.75;
            this.gridScale = 1 / zoom;

            fadeStart = orthoExtent * 1.8;
            fadeEnd = orthoExtent * 3.5;

            _raycaster.setFromCamera(_centerNDC, camera);
            if (!_raycaster.ray.intersectPlane(this.raycastPlane, _focusPoint)) {
                _focusPoint.copy(_worldPosition).addScaledVector(normal, -_worldPosition.dot(normal));
            }
        }

        // Seamless 3-level power-of-N LOD calculation
        const base = this.options.subdivisions;
        const logVal = Math.log(Math.max(refDist / base, 1e-5)) / Math.log(base);
        const level = Math.floor(logVal);
        const frac = logVal - level; // [0, 1)

        const size0 = Math.pow(base, level);
        const size1 = size0 * base;
        const size2 = size1 * base;

        const alpha0 = this.options.minorOpacity * (1.0 - frac);
        const alpha1 = THREE.MathUtils.lerp(this.options.majorOpacity, this.options.minorOpacity, frac);
        const alpha2 = this.options.majorOpacity * frac;

        // Float64 modular offset prevents float32 precision loss far from origin
        const centerU = _focusPoint.dot(axisU);
        const centerV = _focusPoint.dot(axisV);
        const snappedU = Math.floor(centerU / size2) * size2;
        const snappedV = Math.floor(centerV / size2) * size2;

        uniforms.uCenter.value.copy(_focusPoint);
        uniforms.uFadeCenter.value.copy(_focusPoint);
        uniforms.uAxisCenter.value.set(centerU, centerV);
        uniforms.uGridOffset.value.set(centerU - snappedU, centerV - snappedV);
        uniforms.uPlaneRadius.value = fadeEnd * 1.25;

        uniforms.uSize0.value = size0;
        uniforms.uSize1.value = size1;
        uniforms.uSize2.value = size2;
        uniforms.uAlpha0.value = alpha0;
        uniforms.uAlpha1.value = alpha1;
        uniforms.uAlpha2.value = alpha2;

        uniforms.uFadeStart.value = fadeStart;
        uniforms.uFadeEnd.value = fadeEnd;
        uniforms.uAngleFade.value = angleFade;

        this.relativeUnit = alpha0 > this.options.minorOpacity * 0.5 ? size0 : size1;
    }

    dispose() {
        this.mesh.onBeforeRender = () => {};
        this.geometry.dispose();
        this.material.dispose();
    }
}

export { InfiniteGridHelper };
