import {
    HalfFloatType,
    LinearFilter,
    Matrix4,
    Node,
    NodeMaterial,
    NodeUpdateType,
    PerspectiveCamera,
    QuadMesh,
    RenderTarget,
    RendererUtils,
    Vector2,
    Vector3
} from 'three/webgpu';
import {
    Break,
    Fn,
    If,
    Loop,
    abs,
    clamp,
    context,
    dot,
    exp,
    float,
    fract,
    getViewPosition,
    int,
    interleavedGradientNoise,
    isBackgroundDepth,
    length,
    max,
    min,
    mix,
    normalize,
    passTexture,
    perspectiveDepthToViewZ,
    positionWorld,
    pow,
    projectionDepth,
    remapClamp,
    screenCoordinate,
    screenUV,
    smoothstep,
    sqrt,
    sub,
    texture,
    texture3DLevel,
    uniform,
    uv,
    vec2,
    vec3,
    vec4
} from 'three/tsl';
import { CloudNoiseTextures, createCloudNoiseTextures } from './CloudNoiseGenerator';
import { SunSkySystem } from './SunSkySystem';

const _quadMesh = new QuadMesh(new NodeMaterial());
const _size = new Vector2();
let _rendererState: any;

export interface VolumetricCloudConfig {
    // Low-layer True 3D Volumetric Clouds
    lowCloudEnabled: boolean;
    coverage: number;         // 0.0 - 1.0
    baseHeight: number;       // 120 - 2500 (meters)
    thickness: number;        // 120 - 1800 (meters)
    density: number;          // 0.01 - 0.25
    cloudScale: number;       // 0.3 - 3.0
    detailErosion: number;    // 0.0 - 1.0
    silverLining: number;     // 0.0 - 2.0
    raymarchSteps: number;    // 20 - 96
    resolutionScale: number;  // 0.35 - 1.0

    // High-layer Cirrus Clouds
    cirrusEnabled: boolean;
    cirrusCoverage: number;   // 0.0 - 1.0
    cirrusHeight: number;     // 1800 - 8000 (meters)
    cirrusDensity: number;    // 0.0 - 1.5
    cirrusScale: number;      // 0.3 - 3.0

    // Cloud Shadows on City & Ground
    shadowEnabled: boolean;
    shadowStrength: number;   // 0.0 - 2.0
    shadowSoftness: number;   // 0.2 - 2.0

    // Wind & Aerial Perspective
    windSpeed: number;        // 0 - 80 (m/s visual drift)
    windAngleDeg: number;     // 0 - 360
    aerialPerspective: number;// 0.0 - 2.0
}

/**
 * Shared uniform & density evaluation context used by BOTH the Volumetric Cloud Post-Process Pass
 * and the DirectionalLight.colorNode World-Space Cloud Shadow projection so sky clouds and ground
 * shadows match 1:1 in shape, coverage, scale, and wind motion.
 */
export class VolumetricCloudSharedState {
    public readonly noises: CloudNoiseTextures;
    public readonly sunSky: SunSkySystem;

    // Low-layer uniforms
    public readonly uLowEnabled = uniform(1.0);
    public readonly uCoverage = uniform(0.52);
    public readonly uBaseHeight = uniform(380.0);
    public readonly uThickness = uniform(460.0);
    public readonly uDensity = uniform(0.065);
    public readonly uCloudScale = uniform(1.0);
    public readonly uDetailErosion = uniform(0.52);
    public readonly uSilverLining = uniform(1.15);
    public readonly uSteps = uniform(48);

    // High-layer cirrus uniforms
    public readonly uCirrusEnabled = uniform(1.0);
    public readonly uCirrusCoverage = uniform(0.45);
    public readonly uCirrusHeight = uniform(2600.0);
    public readonly uCirrusDensity = uniform(0.62);
    public readonly uCirrusScale = uniform(1.0);

    // Cloud shadow uniforms
    public readonly uShadowEnabled = uniform(1.0);
    public readonly uShadowStrength = uniform(1.05);
    public readonly uShadowSoftness = uniform(0.85);

    // Wind offset & atmosphere
    public readonly uWindOffsetLow = uniform(new Vector3(0, 0, 0));
    public readonly uWindOffsetHigh = uniform(new Vector2(0, 0));
    public readonly uWindDir2D = uniform(new Vector2(0.8, 0.6));
    public readonly uAerialPerspective = uniform(0.85);
    public readonly uFrameJitter = uniform(0.0);

    // Effective planetary shell curvature radius (meters) so horizon clouds curve naturally
    public readonly uPlanetRadius = uniform(55000.0);

    private _elapsedWindLow = new Vector3();
    private _elapsedWindHigh = new Vector2();
    private _frameIndex = 0;

    constructor(sunSky: SunSkySystem) {
        this.noises = createCloudNoiseTextures();
        this.sunSky = sunSky;
    }

    public syncConfig(cfg: VolumetricCloudConfig, deltaSec: number): void {
        this.uLowEnabled.value = cfg.lowCloudEnabled ? 1.0 : 0.0;
        this.uCoverage.value = cfg.coverage;
        this.uBaseHeight.value = cfg.baseHeight;
        this.uThickness.value = Math.max(80, cfg.thickness);
        this.uDensity.value = cfg.density;
        this.uCloudScale.value = cfg.cloudScale;
        this.uDetailErosion.value = cfg.detailErosion;
        this.uSilverLining.value = cfg.silverLining;
        this.uSteps.value = Math.round(cfg.raymarchSteps);

        this.uCirrusEnabled.value = cfg.cirrusEnabled ? 1.0 : 0.0;
        this.uCirrusCoverage.value = cfg.cirrusCoverage;
        this.uCirrusHeight.value = Math.max(cfg.baseHeight + cfg.thickness + 200, cfg.cirrusHeight);
        this.uCirrusDensity.value = cfg.cirrusDensity;
        this.uCirrusScale.value = cfg.cirrusScale;

        this.uShadowEnabled.value = cfg.shadowEnabled ? 1.0 : 0.0;
        this.uShadowStrength.value = cfg.shadowStrength;
        this.uShadowSoftness.value = cfg.shadowSoftness;
        this.uAerialPerspective.value = cfg.aerialPerspective;

        const rad = (cfg.windAngleDeg * Math.PI) / 180;
        const wx = Math.cos(rad);
        const wz = Math.sin(rad);
        this.uWindDir2D.value.set(wx, wz);

        const dt = Math.min(deltaSec, 0.1);
        this._elapsedWindLow.x += wx * cfg.windSpeed * dt;
        this._elapsedWindLow.z += wz * cfg.windSpeed * dt;
        this._elapsedWindLow.y += cfg.windSpeed * 0.08 * dt;

        // High-altitude jet stream moves gracefully at slightly shifted angle
        this._elapsedWindHigh.x += (wx * 0.92 - wz * 0.38) * cfg.windSpeed * 1.35 * dt;
        this._elapsedWindHigh.y += (wz * 0.92 + wx * 0.38) * cfg.windSpeed * 1.35 * dt;

        this.uWindOffsetLow.value.copy(this._elapsedWindLow);
        this.uWindOffsetHigh.value.copy(this._elapsedWindHigh);

        this._frameIndex = (this._frameIndex + 1) % 64;
        // Subtle golden-ratio phase offset
        this.uFrameJitter.value = (this._frameIndex * 0.61803398875) % 1.0;
    }

    /**
     * Builds the TSL 3D Cumulus/Stratocumulus density sampler function.
     * Uses `texture3DLevel(..., 0)` and `.level(0)` so WGSL allows calling inside non-uniform raymarch loops.
     */
    public buildLowCloudDensityFn(includeDetailErosion: boolean, spatialSmoothing: number = 1.0) {
        const baseTex = this.noises.baseShape3D;
        const detailTex = this.noises.detailErosion3D;
        const weatherTex = this.noises.weatherAndCirrus2D;

        const uCoverage = this.uCoverage;
        const uBaseHeight = this.uBaseHeight;
        const uThickness = this.uThickness;
        const uCloudScale = this.uCloudScale;
        const uDetailErosion = this.uDetailErosion;
        const uWindLow = this.uWindOffsetLow;
        const uWindDir = this.uWindDir2D;
        const uPlanetR = this.uPlanetRadius;

        return Fn(
            ([worldPos]: [any]) => {
                // Spherical shell altitude above surface
                const sphereCenter = vec3(0.0, uPlanetR.negate(), 0.0);
                const shellAlt = length(worldPos.sub(sphereCenter)).sub(uPlanetR);
                const hFrac = clamp(shellAlt.sub(uBaseHeight).div(uThickness), 0.0, 1.0);

                // Wind shear: cloud tops lean slightly downwind like real cumulus towers
                const shearOffset = vec3(uWindDir.x, 0.0, uWindDir.y).mul(hFrac.mul(55.0));
                const samplePos = worldPos.add(uWindLow).add(shearOffset);

                // Sample 2D macro weather field (distinct cumulus islands + clear blue sky corridors)
                const weatherScale = float(0.00024 * spatialSmoothing).mul(uCloudScale);
                const weatherUV = samplePos.xz.mul(weatherScale);
                const weather = texture(weatherTex, weatherUV).level(int(0));

                // Contrast-shaped macro weather mask: ~50% lush cumulus clusters + ~50% clear blue sky corridors at uCoverage=0.5
                const lowEdge = sub(0.60, uCoverage.mul(0.60));
                const highEdge = sub(0.84, uCoverage.mul(0.48));
                const macroCluster = smoothstep(lowEdge, highEdge, weather.r);
                const localCoverage = clamp(
                    macroCluster.mul(smoothstep(0.0, 0.08, uCoverage)).mul(mix(0.78, 1.18, uCoverage)),
                    0.0,
                    1.0
                );

                // Cumulus vertical height profile: crisp flat base + rounded variable-height cauliflower top
                const localMaxH = mix(0.52, 1.0, weather.g);
                const bottomProfile = smoothstep(0.0, 0.11, hFrac);
                const topProfile = float(1.0).sub(smoothstep(localMaxH.mul(0.58), localMaxH, hFrac));
                const heightGradient = bottomProfile.mul(topProfile);

                // Sample 3D Perlin-Worley base shape texture
                const shapeScale = float(0.00115 * spatialSmoothing).mul(uCloudScale);
                const shapeSample = texture3DLevel(baseTex, samplePos.mul(shapeScale), int(0));
                const lowFreqWorleyFBM = shapeSample.g
                    .mul(0.625)
                    .add(shapeSample.b.mul(0.25))
                    .add(shapeSample.a.mul(0.125));

                const baseCloud = remapClamp(
                    shapeSample.r,
                    sub(1.0, lowFreqWorleyFBM).mul(0.68),
                    1.0,
                    0.0,
                    1.0
                ).mul(heightGradient);

                // Carve clouds against coverage threshold
                const coverageThreshold = sub(1.0, localCoverage.mul(0.92));
                const cloudWithCoverage = remapClamp(baseCloud, coverageThreshold, 1.0, 0.0, 1.0)
                    .mul(localCoverage)
                    .toVar();

                if (includeDetailErosion) {
                    If(cloudWithCoverage.greaterThan(0.001), () => {
                        const detailScale = float(0.0044).mul(uCloudScale);
                        const detailUVW = samplePos.add(vec3(0.0, uWindLow.y.mul(1.8), 0.0)).mul(detailScale);
                        const highFreqFBM = texture3DLevel(detailTex, detailUVW, int(0)).a;

                        // Wispy tendrils at cloud bottom, billowy cauliflower lobes at cloud top
                        const highFreqMod = mix(
                            highFreqFBM,
                            sub(1.0, highFreqFBM),
                            clamp(hFrac.mul(4.5), 0.0, 1.0)
                        );
                        const erodeAmount = highFreqMod.mul(0.46).mul(uDetailErosion).mul(sub(1.0, cloudWithCoverage.mul(0.48)));
                        cloudWithCoverage.assign(remapClamp(cloudWithCoverage, erodeAmount, 1.0, 0.0, 1.0));
                    });
                }

                // Boundary guard outside [0, 1] slab
                const insideSlab = smoothstep(0.0, 0.02, hFrac).mul(sub(1.0, smoothstep(0.98, 1.0, hFrac)));
                return cloudWithCoverage.mul(insideSlab);
            },
            { worldPos: 'vec3', return: 'float' }
        );
    }

    /**
     * Builds the TSL High-Altitude Cirrus (卷云) optical density sampler at a point on the cirrus shell.
     */
    public buildCirrusDensityFn() {
        const weatherTex = this.noises.weatherAndCirrus2D;
        const uCirrusCov = this.uCirrusCoverage;
        const uCirrusScale = this.uCirrusScale;
        const uWindHigh = this.uWindOffsetHigh;

        return Fn(
            ([worldPos]: [any]) => {
                const uv1 = worldPos.xz.add(uWindHigh).mul(float(0.000075).mul(uCirrusScale));
                const uv2 = worldPos.xz
                    .mul(vec2(1.45, 0.85))
                    .sub(uWindHigh.mul(0.45))
                    .mul(float(0.00016).mul(uCirrusScale));

                const s1 = texture(weatherTex, uv1).level(int(0));
                const s2 = texture(weatherTex, uv2).level(int(0));

                // Combine broad cirrus bands (B) with fine mares-tail filaments (A)
                const streak = s1.b.mul(0.65).add(s2.a.mul(0.48)).mul(mix(0.65, 1.25, s2.b));
                const threshold = sub(1.05, uCirrusCov.mul(0.95));
                const mask = smoothstep(threshold, threshold.add(0.42), streak);
                return mask.mul(pow(clamp(streak, 0.0, 1.0), 1.35)).mul(smoothstep(0.0, 0.08, uCirrusCov));
            },
            { worldPos: 'vec3', return: 'float' }
        );
    }

    /**
     * Builds a TSL ColorNode for `DirectionalLight.colorNode` that projects real-time moving
     * cloud shadows from BOTH the 3D volumetric cloud slab and high cirrus layer onto every
     * lit object in the scene (buildings, roads, plazas, and user-imported GLTF models).
     */
    public createDirectionalLightCloudShadowNode() {
        const sampleShadowCloudDensity = this.buildLowCloudDensityFn(false, 0.82);
        const sampleCirrus = this.buildCirrusDensityFn();

        const uSunRadiance = this.sunSky.uSunDirectRadiance;
        const uLightDir = this.sunSky.uActiveLightDir;
        const uBaseH = this.uBaseHeight;
        const uThick = this.uThickness;
        const uDensity = this.uDensity;
        const uLowEnabled = this.uLowEnabled;
        const uCirrusEnabled = this.uCirrusEnabled;
        const uCirrusH = this.uCirrusHeight;
        const uCirrusDens = this.uCirrusDensity;
        const uShadowOn = this.uShadowEnabled;
        const uShadowStr = this.uShadowStrength;
        const uShadowSoft = this.uShadowSoftness;

        return Fn(() => {
            const transmittance = float(1.0).toVar();

            If(uShadowOn.greaterThan(0.5), () => {
                const L = normalize(uLightDir);
                const safeLy = max(0.12, L.y);
                const opticalDepth = float(0.0).toVar();

                // 2-layer ray projection through the low volumetric cloud slab along sun/moon vector
                If(uLowEnabled.greaterThan(0.5), () => {
                    const h1 = uBaseH.add(uThick.mul(0.28));
                    const h2 = uBaseH.add(uThick.mul(0.64));

                    const belowCloudMask = smoothstep(uBaseH.add(uThick), uBaseH, positionWorld.y);

                    const t1 = max(0.0, h1.sub(positionWorld.y).div(safeLy));
                    const t2 = max(0.0, h2.sub(positionWorld.y).div(safeLy));

                    const p1 = positionWorld.add(L.mul(t1));
                    const p2 = positionWorld.add(L.mul(t2));

                    // Softness multi-tap offset around sun projection for natural solar penumbra
                    const penumbraOffset = vec3(24.0, 0.0, 24.0).mul(uShadowSoft);
                    const d1 = sampleShadowCloudDensity(p1)
                        .add(sampleShadowCloudDensity(p1.add(penumbraOffset)))
                        .mul(0.5);
                    const d2 = sampleShadowCloudDensity(p2);

                    opticalDepth.addAssign(
                        d1.add(d2).mul(uDensity).mul(uThick).mul(0.42).mul(belowCloudMask)
                    );
                });

                // Subtle secondary shadow modulation from thick high-altitude cirrus bands
                If(uCirrusEnabled.greaterThan(0.5), () => {
                    const tCirrus = max(0.0, uCirrusH.sub(positionWorld.y).div(safeLy));
                    const pCirrus = positionWorld.add(L.mul(tCirrus));
                    const cDens = sampleCirrus(pCirrus);
                    opticalDepth.addAssign(cDens.mul(uCirrusDens).mul(0.22));
                });

                // Fade shadow contrast gently in extreme far distance
                const distFade = sub(1.0, smoothstep(1800.0, 4800.0, length(positionWorld.xz)));
                const rawShadow = exp(opticalDepth.mul(uShadowStr).negate());
                // Preserve realistic sky fill minimum so shadowed areas don't crush to pure black
                const clampedShadow = max(0.14, rawShadow);
                transmittance.assign(mix(1.0, clampedShadow, distFade));
            });

            return uSunRadiance.mul(transmittance);
        })();
    }

    public dispose(): void {
        this.noises.baseShape3D.dispose();
        this.noises.detailErosion3D.dispose();
        this.noises.weatherAndCirrus2D.dispose();
    }
}

/**
 * Custom WebGPU Offscreen Raymarching Pass Node (`HalfFloatType` scaled RenderTarget)
 * Outputs `vec4(premultipliedScatteredCloudRGB, cloudTransmittance)`
 */
export class VolumetricCloudPassNode extends Node {
    public resolutionScale: number = 0.55;

    private readonly _depthNode: any;
    private readonly _camera: PerspectiveCamera;
    private readonly _shared: VolumetricCloudSharedState;
    private readonly _cloudRenderTarget: RenderTarget;
    private readonly _material: NodeMaterial;
    private readonly _textureNode: any;

    private readonly _uCameraPos = uniform(new Vector3());
    private readonly _uCameraMatrixWorld = uniform(new Matrix4());
    private readonly _uCameraProjInv = uniform(new Matrix4());
    private readonly _uCameraNear = uniform(1.0);
    private readonly _uCameraFar = uniform(80000.0);
    public readonly uLowResTexelSize = uniform(new Vector2(1 / 960, 1 / 540));

    static get type(): string {
        return 'VolumetricCloudPassNode';
    }

    constructor(depthNode: any, camera: PerspectiveCamera, shared: VolumetricCloudSharedState) {
        super('vec4');

        this._depthNode = depthNode;
        this._camera = camera;
        this._shared = shared;

        this.updateBeforeType = NodeUpdateType.FRAME;

        this._cloudRenderTarget = new RenderTarget(1, 1, {
            depthBuffer: false,
            type: HalfFloatType
        });
        this._cloudRenderTarget.texture.name = 'WebGPUVolumetricCloudsRT';
        this._cloudRenderTarget.texture.minFilter = LinearFilter;
        this._cloudRenderTarget.texture.magFilter = LinearFilter;
        this._cloudRenderTarget.texture.generateMipmaps = false;

        this._material = new NodeMaterial();
        this._material.name = 'WebGPUVolumetricCloudsMaterial';

        this._textureNode = passTexture(this as any, this._cloudRenderTarget.texture);
    }

    public getTextureNode(): any {
        return this._textureNode;
    }

    public setSize(width: number, height: number): void {
        const w = Math.max(2, Math.round(width * this.resolutionScale));
        const h = Math.max(2, Math.round(height * this.resolutionScale));
        if (this._cloudRenderTarget.width !== w || this._cloudRenderTarget.height !== h) {
            this._cloudRenderTarget.setSize(w, h);
        }
        this.uLowResTexelSize.value.set(1.0 / w, 1.0 / h);
    }

    public updateBefore(frame: any): any {
        const { renderer } = frame;
        _rendererState = RendererUtils.resetRendererState(renderer, _rendererState);

        const size = renderer.getDrawingBufferSize(_size);
        this.setSize(size.width, size.height);

        this._camera.updateMatrixWorld();
        this._uCameraPos.value.setFromMatrixPosition(this._camera.matrixWorld);
        this._uCameraMatrixWorld.value.copy(this._camera.matrixWorld);
        this._uCameraProjInv.value.copy(this._camera.projectionMatrixInverse);
        this._uCameraNear.value = this._camera.near;
        this._uCameraFar.value = this._camera.far;

        _quadMesh.material = this._material;
        _quadMesh.name = 'WebGPUVolumetricCloudsQuad';

        // Clear to zero scattered light and 1.0 transmittance
        renderer.setClearColor(0x000000, 1);
        renderer.setRenderTarget(this._cloudRenderTarget);
        _quadMesh.render(renderer);

        RendererUtils.restoreRendererState(renderer, _rendererState);
    }

    public setup(builder: any): any {
        const shared = this._shared;
        const sunSky = shared.sunSky;

        const sampleCloudFull = shared.buildLowCloudDensityFn(true, 1.0);
        const sampleCloudFast = shared.buildLowCloudDensityFn(false, 1.0);
        const sampleCirrus = shared.buildCirrusDensityFn();

        // Henyey-Greenstein phase function
        const hgPhase = Fn(
            ([cosTheta, g]: [any, any]) => {
                const g2 = g.mul(g);
                const denom = pow(max(0.0001, float(1.0).add(g2).sub(float(2.0).mul(g).mul(cosTheta))), 1.5);
                return float(0.0795774715).mul(sub(1.0, g2)).div(denom);
            },
            { cosTheta: 'float', g: 'float', return: 'float' }
        );

        // Dual-lobe HG phase: strong forward silver-lining peak + realistic back-scatter lobe
        const dualLobePhase = Fn(
            ([cosTheta, silverStrength]: [any, any]) => {
                const forward = hgPhase(cosTheta, float(0.76)).mul(silverStrength);
                const silverPeak = hgPhase(cosTheta, float(0.93)).mul(0.22).mul(silverStrength);
                const backward = hgPhase(cosTheta, float(-0.28)).mul(0.45);
                return forward.add(silverPeak).add(backward);
            },
            { cosTheta: 'float', silverStrength: 'float', return: 'float' }
        );

        // Ray-Spherical Shell intersection handling camera below, inside, or above the cloud deck!
        const intersectCloudShell = Fn(
            ([rayOrigin, rayDir, innerAlt, outerAlt]: [any, any, any, any]) => {
                const R = shared.uPlanetRadius;
                const center = vec3(0.0, R.negate(), 0.0);
                const m = rayOrigin.sub(center);
                const b = dot(m, rayDir);
                const mDotM = dot(m, m);
                const rCam = sqrt(mDotM);

                const r0 = R.add(innerAlt);
                const r1 = R.add(outerAlt);

                const disc0 = b.mul(b).sub(mDotM.sub(r0.mul(r0)));
                const disc1 = b.mul(b).sub(mDotM.sub(r1.mul(r1)));

                const tStart = float(0.0).toVar();
                const tEnd = float(-1.0).toVar();

                If(disc1.greaterThan(0.0), () => {
                    const sqrt1 = sqrt(max(0.0, disc1));
                    const t1Near = b.negate().sub(sqrt1);
                    const t1Far = b.negate().add(sqrt1);

                    const sqrt0 = sqrt(max(0.0, disc0));
                    const t0Near = b.negate().sub(sqrt0);
                    const t0Far = b.negate().add(sqrt0);

                    If(rCam.lessThan(r0), () => {
                        // Camera below cloud base (normal ground / city aerial view)
                        tStart.assign(max(0.0, t0Far));
                        tEnd.assign(min(26000.0, t1Far));
                    })
                        .ElseIf(rCam.lessThanEqual(r1), () => {
                            // Camera flying INSIDE the 3D volumetric cloud layer
                            tStart.assign(0.0);
                            If(disc0.greaterThan(0.0).and(t0Near.greaterThan(0.0)), () => {
                                tEnd.assign(min(26000.0, t0Near));
                            }).Else(() => {
                                tEnd.assign(min(26000.0, t1Far));
                            });
                        })
                        .Else(() => {
                            // Camera high ABOVE the cloud deck looking down onto clouds & city
                            If(t1Far.greaterThan(0.0), () => {
                                tStart.assign(max(0.0, t1Near));
                                If(disc0.greaterThan(0.0).and(t0Near.greaterThan(0.0)), () => {
                                    tEnd.assign(min(26000.0, t0Near));
                                }).Else(() => {
                                    tEnd.assign(min(26000.0, t1Far));
                                });
                            });
                        });
                });

                return vec2(tStart, tEnd);
            },
            { rayOrigin: 'vec3', rayDir: 'vec3', innerAlt: 'float', outerAlt: 'float', return: 'vec2' }
        );

        const raymarchClouds = Fn(() => {
            const uvNode = uv();

            // Sample depth unconditionally in uniform control flow (WGSL requirement)
            const rawDepth = this._depthNode.sample(uvNode).r;
            const isSkyPixel = isBackgroundDepth(rawDepth);
            const projDepth = projectionDepth(rawDepth, this._uCameraNear, this._uCameraFar);

            // Reconstruct world-space ray direction via far plane point
            const farViewPos = getViewPosition(uvNode, float(1.0), this._uCameraProjInv);
            const farWorldPos = this._uCameraMatrixWorld.mul(vec4(farViewPos, 1.0)).xyz;
            const rayOrigin = this._uCameraPos;
            const rayDir = normalize(farWorldPos.sub(rayOrigin));

            // Scene geometry distance for skyscraper-in-cloud depth occlusion
            const geomViewPos = getViewPosition(uvNode, projDepth, this._uCameraProjInv);
            const geomWorldPos = this._uCameraMatrixWorld.mul(vec4(geomViewPos, 1.0)).xyz;
            const sceneDist = float(1e8).toVar();
            If(isSkyPixel.not(), () => {
                sceneDist.assign(length(geomWorldPos.sub(rayOrigin)));
            });

            const scatteredLight = vec3(0.0).toVar();
            const transmittance = float(1.0).toVar();

            const lightDir = normalize(sunSky.uActiveLightDir);
            const cosTheta = dot(rayDir, lightDir);
            const phaseVal = dualLobePhase(cosTheta, shared.uSilverLining);

            // Screen-space Interleaved Gradient Noise jitter for slice-free raymarching
            const jitter = fract(interleavedGradientNoise(screenCoordinate).add(shared.uFrameJitter));

            // ---------------------------------------------------------
            // 1. Low-Altitude True 3D Volumetric Clouds (Raymarching)
            // ---------------------------------------------------------
            If(shared.uLowEnabled.greaterThan(0.5).and(shared.uCoverage.greaterThan(0.005)), () => {
                const outerH = shared.uBaseHeight.add(shared.uThickness);
                const bounds = intersectCloudShell(rayOrigin, rayDir, shared.uBaseHeight, outerH);

                const tStart = bounds.x.toVar();
                const tEnd = min(bounds.y, sceneDist).toVar();

                // Skip rays pointing deep underground when camera is below clouds
                const endPosCheck = rayOrigin.add(rayDir.mul(max(0.0, tStart)));
                If(tEnd.greaterThan(tStart).and(endPosCheck.y.greaterThan(-120.0)), () => {
                    const marchLength = min(tEnd.sub(tStart), 14000.0);
                    const stepCountF = max(8.0, shared.uSteps);
                    const stepCountI = int(stepCountF);
                    const baseStepSize = marchLength.div(stepCountF);

                    const t = tStart.add(baseStepSize.mul(jitter)).toVar();
                    const sphereCenter = vec3(0.0, shared.uPlanetRadius.negate(), 0.0);

                    Loop(stepCountI, () => {
                        If(transmittance.lessThan(0.015).or(t.greaterThan(tEnd)), () => {
                            Break();
                        });

                        const pos = rayOrigin.add(rayDir.mul(t));
                        const density = sampleCloudFull(pos);

                        If(density.greaterThan(0.0015), () => {
                            const sigmaE = density.mul(shared.uDensity);
                            const stepTrans = exp(sigmaE.mul(baseStepSize).negate());

                            // 4-tap cone light march toward sun/moon for volumetric self-shadowing
                            const lightStep = shared.uThickness.mul(0.11);
                            const tauSun = float(0.0).toVar();
                            tauSun.addAssign(sampleCloudFast(pos.add(lightDir.mul(lightStep.mul(0.6)))));
                            tauSun.addAssign(sampleCloudFast(pos.add(lightDir.mul(lightStep.mul(1.6)))));
                            tauSun.addAssign(sampleCloudFast(pos.add(lightDir.mul(lightStep.mul(3.1)))));
                            tauSun.addAssign(sampleCloudFast(pos.add(lightDir.mul(lightStep.mul(5.5)))).mul(1.25));
                            const sunOpticalDepth = tauSun.mul(lightStep).mul(shared.uDensity).mul(1.15);

                            // 2-octave multiple scattering (bright silver-white cloud tops + deep dramatic bases)
                            const beer0 = exp(sunOpticalDepth.negate());
                            const beer1 = exp(sunOpticalDepth.mul(0.28).negate()).mul(0.58);
                            const powder = sub(1.0, exp(sigmaE.mul(baseStepSize).mul(2.4).negate()).mul(0.52));
                            const multiScatter = max(beer0, beer1).mul(powder);

                            const directTerm = sunSky.uCloudDirectColor
                                .mul(multiScatter)
                                .mul(float(0.35).add(phaseVal));

                            // Vertical ambient gradient inside cloud slab
                            const alt = length(pos.sub(sphereCenter)).sub(shared.uPlanetRadius);
                            const hNorm = clamp(alt.sub(shared.uBaseHeight).div(shared.uThickness), 0.0, 1.0);
                            const ambientTerm = mix(
                                sunSky.uCloudBottomAmbient,
                                sunSky.uCloudTopAmbient,
                                pow(hNorm, 0.75)
                            ).mul(mix(0.45, 1.15, exp(sunOpticalDepth.mul(-0.22))));

                            const localLuminance = directTerm.add(ambientTerm).toVar();

                            // Aerial perspective haze blend with distance so far horizon clouds fuse with sky
                            const hazeFactor = sub(
                                1.0,
                                exp(t.mul(-0.000028).mul(shared.uAerialPerspective))
                            );
                            localLuminance.assign(mix(localLuminance, sunSky.uHorizonHazeColor, hazeFactor.mul(0.75)));

                            // Exact analytical step integration
                            const integScatter = localLuminance.mul(sub(1.0, stepTrans));
                            scatteredLight.addAssign(transmittance.mul(integScatter));
                            transmittance.mulAssign(stepTrans);
                        });

                        t.addAssign(baseStepSize);
                    });
                });
            });

            // ---------------------------------------------------------
            // 2. High-Altitude Wispy Cirrus Layer (高层卷云)
            // ---------------------------------------------------------
            If(
                shared.uCirrusEnabled
                    .greaterThan(0.5)
                    .and(shared.uCirrusCoverage.greaterThan(0.005))
                    .and(transmittance.greaterThan(0.015)),
                () => {
                    const cirrusBounds = intersectCloudShell(
                        rayOrigin,
                        rayDir,
                        shared.uCirrusHeight,
                        shared.uCirrusHeight.add(120.0)
                    );
                    const tCirrus = cirrusBounds.x;

                    If(
                        cirrusBounds.y
                            .greaterThan(tCirrus)
                            .and(tCirrus.lessThan(sceneDist))
                            .and(tCirrus.lessThan(38000.0)),
                        () => {
                            const cirrusPos = rayOrigin.add(rayDir.mul(tCirrus));
                            If(cirrusPos.y.greaterThan(0.0), () => {
                                const cDensity = sampleCirrus(cirrusPos);
                                If(cDensity.greaterThan(0.002), () => {
                                    // Ice-crystal cirrus forward scattering + sunset salmon-gold afterglow
                                    const cirrusOpt = cDensity.mul(shared.uCirrusDensity).mul(0.85);
                                    const cirrusTrans = exp(cirrusOpt.negate());

                                    const icePhase = float(0.45).add(hgPhase(cosTheta, float(0.72)).mul(1.25));
                                    // High altitude catches sunset rays longer than low clouds
                                    const highAltWarmth = mix(
                                        sunSky.uCloudDirectColor,
                                        vec3(1.0, 0.58, 0.34).mul(1.8),
                                        smoothstep(0.18, -0.06, sunSky.uSunDirection.y).mul(
                                            sub(1.0, sunSky.uNightFactor)
                                        )
                                    );
                                    const cirrusColor = highAltWarmth
                                        .mul(icePhase)
                                        .mul(0.65)
                                        .add(sunSky.uCloudTopAmbient.mul(0.75))
                                        .toVar();

                                    const cirrusHaze = sub(
                                        1.0,
                                        exp(tCirrus.mul(-0.000022).mul(shared.uAerialPerspective))
                                    );
                                    cirrusColor.assign(
                                        mix(cirrusColor, sunSky.uHorizonHazeColor, cirrusHaze.mul(0.78))
                                    );

                                    scatteredLight.addAssign(
                                        transmittance.mul(cirrusColor).mul(sub(1.0, cirrusTrans))
                                    );
                                    transmittance.mulAssign(cirrusTrans);
                                });
                            });
                        }
                    );
                }
            );

            return vec4(scatteredLight, clamp(transmittance, 0.0, 1.0));
        });

        this._material.contextNode = context(builder.getSharedContext());
        this._material.fragmentNode = raymarchClouds();
        this._material.needsUpdate = true;

        return this._textureNode;
    }

    public dispose(): void {
        super.dispose();
        this._cloudRenderTarget.dispose();
        this._material.dispose();
    }
}

/**
 * High-level WebGPU Volumetric Cloud + Cirrus + Cloud Shadow System
 * Provides both the `DirectionalLight.colorNode` and the Depth-Aware Bilateral Upsample composite node.
 */
export class VolumetricCloudSystem {
    public readonly shared: VolumetricCloudSharedState;

    private _passNode: VolumetricCloudPassNode | null = null;

    constructor(sunSky: SunSkySystem) {
        this.shared = new VolumetricCloudSharedState(sunSky);

        // Attach world-space Volumetric & Cirrus Cloud Shadow projection directly to DirectionalLight!
        (sunSky.sunLight as any).colorNode = this.shared.createDirectionalLightCloudShadowNode();
    }

    /**
     * Creates the full-resolution RenderPipeline output node combining the beauty scene pass
     * with 5-tap depth-aware bilateral upsampled volumetric & cirrus clouds.
     */
    public createCompositeOutputNode(
        sceneColorNode: any,
        sceneDepthNode: any,
        camera: PerspectiveCamera
    ): any {
        if (this._passNode) {
            this._passNode.dispose();
        }

        const cloudPass = new VolumetricCloudPassNode(sceneDepthNode, camera, this.shared);
        this._passNode = cloudPass;
        const cloudTex = cloudPass.getTextureNode();
        const uTexel = cloudPass.uLowResTexelSize;

        const uNear = uniform(camera.near);
        const uFar = uniform(camera.far);

        return Fn(() => {
            const uvCenter = screenUV;
            const baseColor = sceneColorNode.sample(uvCenter);

            // 5-tap Depth-Aware Bilateral Upsample so skyscraper silhouettes piercing clouds stay razor-sharp
            const o1 = uvCenter.add(uTexel.mul(vec2(-0.6, -0.6)));
            const o2 = uvCenter.add(uTexel.mul(vec2(0.6, -0.6)));
            const o3 = uvCenter.add(uTexel.mul(vec2(-0.6, 0.6)));
            const o4 = uvCenter.add(uTexel.mul(vec2(0.6, 0.6)));

            // All depth & cloud taps in uniform control flow
            const d0 = projectionDepth(sceneDepthNode.sample(uvCenter).r, uNear, uFar);
            const d1 = projectionDepth(sceneDepthNode.sample(o1).r, uNear, uFar);
            const d2 = projectionDepth(sceneDepthNode.sample(o2).r, uNear, uFar);
            const d3 = projectionDepth(sceneDepthNode.sample(o3).r, uNear, uFar);
            const d4 = projectionDepth(sceneDepthNode.sample(o4).r, uNear, uFar);

            const vz0 = abs(perspectiveDepthToViewZ(d0, uNear, uFar));
            const vz1 = abs(perspectiveDepthToViewZ(d1, uNear, uFar));
            const vz2 = abs(perspectiveDepthToViewZ(d2, uNear, uFar));
            const vz3 = abs(perspectiveDepthToViewZ(d3, uNear, uFar));
            const vz4 = abs(perspectiveDepthToViewZ(d4, uNear, uFar));

            const c0 = cloudTex.sample(uvCenter);
            const c1 = cloudTex.sample(o1);
            const c2 = cloudTex.sample(o2);
            const c3 = cloudTex.sample(o3);
            const c4 = cloudTex.sample(o4);

            // Relative depth tolerance (~3% of view depth + 2m) preserves sharp architectural silhouettes
            const depthScale = float(1.0).div(max(2.0, vz0.mul(0.035)));
            const w0 = float(1.0);
            const w1 = exp(abs(vz1.sub(vz0)).mul(depthScale).negate()).mul(0.65);
            const w2 = exp(abs(vz2.sub(vz0)).mul(depthScale).negate()).mul(0.65);
            const w3 = exp(abs(vz3.sub(vz0)).mul(depthScale).negate()).mul(0.65);
            const w4 = exp(abs(vz4.sub(vz0)).mul(depthScale).negate()).mul(0.65);

            const wSum = w0.add(w1).add(w2).add(w3).add(w4);
            const cloudFiltered = c0
                .mul(w0)
                .add(c1.mul(w1))
                .add(c2.mul(w2))
                .add(c3.mul(w3))
                .add(c4.mul(w4))
                .div(wSum);

            const finalRGB = baseColor.rgb.mul(cloudFiltered.a).add(cloudFiltered.rgb);
            return vec4(finalRGB, 1.0);
        })();
    }

    public update(config: VolumetricCloudConfig, deltaSec: number): void {
        this.shared.syncConfig(config, deltaSec);
        if (this._passNode) {
            this._passNode.resolutionScale = config.resolutionScale;
        }
    }

    public dispose(): void {
        if (this._passNode) {
            this._passNode.dispose();
            this._passNode = null;
        }
        this.shared.dispose();
    }
}
