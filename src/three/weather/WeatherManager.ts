import {
    AmbientLight,
    HemisphereLight,
    PerspectiveCamera,
    RenderPipeline,
    Scene,
    WebGPURenderer
} from 'three/webgpu';
import { pass } from 'three/tsl';
import { SunMetrics, SunSkySystem } from './SunSkySystem';
import { VolumetricCloudSystem } from './VolumetricCloudSystem';
import { SmartCityShowcase } from './SmartCityShowcase';

export type WeatherPresetKey =
    | 'afternoon_cumulus'
    | 'clear_noon'
    | 'golden_sunset'
    | 'cloud_sea_pierce'
    | 'heavy_overcast'
    | 'starry_night';

export interface WeatherSystemConfig {
    preset: WeatherPresetKey;

    // Day/Night & Astronomical Sun Trajectory
    timeOfDay: number;        // 0 - 24
    autoPlayTime: boolean;
    timeSpeed: number;        // hours per real second (e.g. 0.4)
    dayOfYear: number;        // 1 - 365 (controls seasonal sunrise/sunset)
    latitude: number;         // degrees
    longitude: number;        // degrees
    autoSyncLights: boolean;

    // Physical Sky Atmosphere
    turbidity: number;
    rayleigh: number;
    mieCoefficient: number;
    mieDirectionalG: number;
    starIntensity: number;
    aerialPerspective: number;

    // Low-Altitude True 3D Volumetric Clouds
    lowCloudEnabled: boolean;
    coverage: number;
    baseHeight: number;
    thickness: number;
    density: number;
    cloudScale: number;
    detailErosion: number;
    silverLining: number;
    raymarchSteps: number;
    resolutionScale: number;

    // High-Altitude Cirrus Clouds
    cirrusEnabled: boolean;
    cirrusCoverage: number;
    cirrusHeight: number;
    cirrusDensity: number;
    cirrusScale: number;

    // Dynamic Cloud Shadows
    shadowEnabled: boolean;
    shadowStrength: number;
    shadowSoftness: number;

    // Wind Field & Test Stage
    windSpeed: number;
    windAngleDeg: number;
    showTestStage: boolean;
    showGrid: boolean;
}

export const DEFAULT_WEATHER_CONFIG: WeatherSystemConfig = {
    preset: 'afternoon_cumulus',

    timeOfDay: 15.85,
    autoPlayTime: false,
    timeSpeed: 0.45,
    dayOfYear: 172, // Summer Solstice season (~13.8h daylight)
    latitude: 31.23, // Shanghai / East China Smart City latitude
    longitude: 121.47,
    autoSyncLights: true,

    turbidity: 2.1,
    rayleigh: 2.15,
    mieCoefficient: 0.004,
    mieDirectionalG: 0.84,
    starIntensity: 1.15,
    aerialPerspective: 0.65,

    lowCloudEnabled: true,
    coverage: 0.5,
    baseHeight: 280,
    thickness: 390,
    density: 0.075,
    cloudScale: 1.05,
    detailErosion: 0.58,
    silverLining: 1.25,
    raymarchSteps: 48,
    resolutionScale: 0.55,

    cirrusEnabled: true,
    cirrusCoverage: 0.48,
    cirrusHeight: 2400,
    cirrusDensity: 0.72,
    cirrusScale: 1.0,

    shadowEnabled: true,
    shadowStrength: 1.3,
    shadowSoftness: 0.75,

    windSpeed: 22,
    windAngleDeg: 35,
    showTestStage: true,
    showGrid: false
};

export const WEATHER_PRESETS: Record<WeatherPresetKey, Partial<WeatherSystemConfig>> = {
    afternoon_cumulus: {
        timeOfDay: 15.85,
        turbidity: 2.1,
        rayleigh: 2.15,
        lowCloudEnabled: true,
        coverage: 0.5,
        baseHeight: 280,
        thickness: 390,
        density: 0.075,
        detailErosion: 0.58,
        silverLining: 1.25,
        cirrusEnabled: true,
        cirrusCoverage: 0.48,
        cirrusDensity: 0.72,
        shadowEnabled: true,
        shadowStrength: 1.3,
        windSpeed: 22
    },
    clear_noon: {
        timeOfDay: 12.4,
        turbidity: 2.2,
        rayleigh: 1.2,
        lowCloudEnabled: true,
        coverage: 0.24,
        baseHeight: 480,
        thickness: 360,
        density: 0.055,
        silverLining: 1.0,
        cirrusEnabled: true,
        cirrusCoverage: 0.28,
        cirrusDensity: 0.45,
        shadowEnabled: true,
        shadowStrength: 1.0,
        windSpeed: 14
    },
    golden_sunset: {
        timeOfDay: 18.62,
        turbidity: 5.5,
        rayleigh: 2.2,
        mieCoefficient: 0.011,
        lowCloudEnabled: true,
        coverage: 0.48,
        baseHeight: 380,
        thickness: 450,
        density: 0.064,
        silverLining: 1.55,
        cirrusEnabled: true,
        cirrusCoverage: 0.72,
        cirrusDensity: 0.85,
        shadowEnabled: true,
        shadowStrength: 1.1,
        windSpeed: 18
    },
    cloud_sea_pierce: {
        timeOfDay: 9.25,
        turbidity: 3.8,
        rayleigh: 1.5,
        lowCloudEnabled: true,
        coverage: 0.66,
        baseHeight: 205, // Low cloud deck so 465m central tower pierces right above the cloud sea!
        thickness: 290,
        density: 0.078,
        silverLining: 1.35,
        cirrusEnabled: true,
        cirrusCoverage: 0.35,
        cirrusDensity: 0.5,
        shadowEnabled: true,
        shadowStrength: 1.25,
        windSpeed: 26
    },
    heavy_overcast: {
        timeOfDay: 14.2,
        turbidity: 8.5,
        rayleigh: 0.9,
        lowCloudEnabled: true,
        coverage: 0.86,
        baseHeight: 310,
        thickness: 580,
        density: 0.105,
        detailErosion: 0.42,
        silverLining: 0.75,
        cirrusEnabled: true,
        cirrusCoverage: 0.78,
        cirrusDensity: 0.9,
        shadowEnabled: true,
        shadowStrength: 1.35,
        windSpeed: 34
    },
    starry_night: {
        timeOfDay: 21.75,
        turbidity: 2.5,
        rayleigh: 1.2,
        starIntensity: 1.35,
        lowCloudEnabled: true,
        coverage: 0.38,
        baseHeight: 400,
        thickness: 420,
        density: 0.058,
        silverLining: 1.25,
        cirrusEnabled: true,
        cirrusCoverage: 0.32,
        cirrusDensity: 0.5,
        shadowEnabled: true,
        shadowStrength: 0.85,
        windSpeed: 16
    }
};

export class WeatherManager {
    public readonly config: WeatherSystemConfig;
    public readonly sunSky: SunSkySystem;
    public readonly clouds: VolumetricCloudSystem;
    public readonly smartCity: SmartCityShowcase;
    public readonly renderPipeline: RenderPipeline;

    private readonly _scene: Scene;
    private readonly _camera: PerspectiveCamera;
    private readonly _ambientLight: AmbientLight;
    private readonly _hemisphereLight: HemisphereLight;
    private _onMetricsChanged?: (metrics: SunMetrics, timeOfDay: number) => void;

    constructor(
        renderer: WebGPURenderer,
        scene: Scene,
        camera: PerspectiveCamera,
        ambientLight: AmbientLight,
        hemisphereLight: HemisphereLight,
        initialConfig?: Partial<WeatherSystemConfig>
    ) {
        this.config = { ...DEFAULT_WEATHER_CONFIG, ...initialConfig };
        this._scene = scene;
        this._camera = camera;
        this._ambientLight = ambientLight;
        this._hemisphereLight = hemisphereLight;

        // 1. Astronomical Sun/Moon + WebGPU Physical Sky Dome
        this.sunSky = new SunSkySystem();
        this._scene.add(this.sunSky.skyMesh);
        this._scene.add(this.sunSky.sunLight);
        this._scene.add(this.sunSky.sunLight.target);

        // 2. True 3D Volumetric Clouds + High Cirrus + DirectionalLight Cloud Shadows
        this.clouds = new VolumetricCloudSystem(this.sunSky);

        // 3. Minimal Plane + Cube Stage + Optional WebGPU TSL Grid
        this.smartCity = new SmartCityShowcase();
        this.smartCity.stageGroup.visible = this.config.showTestStage;
        this.smartCity.gridMesh.visible = this.config.showGrid;
        this._scene.add(this.smartCity.stageGroup);
        this._scene.add(this.smartCity.gridMesh);

        // 4. WebGPU RenderPipeline (Beauty Pass + Half-Res Volumetric Raymarch + 5-Tap Depth-Aware Upsample)
        this.renderPipeline = new RenderPipeline(renderer);
        const scenePass = pass(this._scene, this._camera);
        const sceneColorNode = scenePass.getTextureNode('output');
        const sceneDepthNode = scenePass.getTextureNode('depth');

        this.renderPipeline.outputNode = this.clouds.createCompositeOutputNode(
            sceneColorNode,
            sceneDepthNode,
            this._camera
        );

        // Initial synchronization
        this.syncImmediate();
    }

    public setMetricsCallback(cb: (metrics: SunMetrics, timeOfDay: number) => void): void {
        this._onMetricsChanged = cb;
        cb(this.sunSky.metrics, this.config.timeOfDay);
    }

    public applyPreset(presetKey: WeatherPresetKey): void {
        const presetData = WEATHER_PRESETS[presetKey];
        if (!presetData) return;
        const keepStage = this.config.showTestStage;
        const keepGrid = this.config.showGrid;
        const keepAutoPlay = this.config.autoPlayTime;
        Object.assign(this.config, DEFAULT_WEATHER_CONFIG, presetData, {
            preset: presetKey,
            showTestStage: keepStage,
            showGrid: keepGrid,
            autoPlayTime: keepAutoPlay
        });
        this.syncImmediate();
    }

    public syncImmediate(): void {
        this.smartCity.stageGroup.visible = this.config.showTestStage;
        this.smartCity.gridMesh.visible = this.config.showGrid;

        const metrics = this.sunSky.update(
            {
                timeOfDay: this.config.timeOfDay,
                dayOfYear: this.config.dayOfYear,
                latitude: this.config.latitude,
                longitude: this.config.longitude,
                turbidity: this.config.turbidity,
                rayleigh: this.config.rayleigh,
                mieCoefficient: this.config.mieCoefficient,
                mieDirectionalG: this.config.mieDirectionalG,
                starIntensity: this.config.starIntensity
            },
            this.config.lowCloudEnabled ? this.config.coverage : 0,
            this._ambientLight,
            this._hemisphereLight,
            this.config.autoSyncLights
        );

        this.clouds.update(this.config, 0);

        if (this._onMetricsChanged) {
            this._onMetricsChanged(metrics, this.config.timeOfDay);
        }
    }

    public update(deltaSec: number): void {
        if (this.config.autoPlayTime) {
            this.config.timeOfDay = (this.config.timeOfDay + deltaSec * this.config.timeSpeed + 24) % 24;
        }

        const metrics = this.sunSky.update(
            {
                timeOfDay: this.config.timeOfDay,
                dayOfYear: this.config.dayOfYear,
                latitude: this.config.latitude,
                longitude: this.config.longitude,
                turbidity: this.config.turbidity,
                rayleigh: this.config.rayleigh,
                mieCoefficient: this.config.mieCoefficient,
                mieDirectionalG: this.config.mieDirectionalG,
                starIntensity: this.config.starIntensity
            },
            this.config.lowCloudEnabled ? this.config.coverage : 0,
            this._ambientLight,
            this._hemisphereLight,
            this.config.autoSyncLights
        );

        this.smartCity.stageGroup.visible = this.config.showTestStage;
        this.smartCity.gridMesh.visible = this.config.showGrid;

        this.clouds.update(this.config, deltaSec);

        if (this._onMetricsChanged) {
            this._onMetricsChanged(metrics, this.config.timeOfDay);
        }
    }

    public render(): void {
        this.renderPipeline.render();
    }

    public dispose(): void {
        this.clouds.dispose();
        this.sunSky.dispose();
        this.smartCity.dispose();
        this.renderPipeline.dispose();
    }
}
