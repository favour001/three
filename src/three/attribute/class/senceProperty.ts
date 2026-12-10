import * as THREE from 'three';
import { transformColor } from '@/utils/util.js';
import { HEX_REG } from '@/js/constant.ts';
import * as data from '@/three/data/index.ts';
import { WeatherPresetKey, WeatherSystemConfig } from '@/three/weather/WeatherManager';
import { SunMetrics } from '@/three/weather/SunSkySystem';

const WEATHER_KEY_MAP: Record<string, keyof WeatherSystemConfig> = {
    'scene.weather.timeOfDay': 'timeOfDay',
    'scene.weather.autoPlayTime': 'autoPlayTime',
    'scene.weather.timeSpeed': 'timeSpeed',
    'scene.weather.dayOfYear': 'dayOfYear',
    'scene.weather.latitude': 'latitude',
    'scene.weather.longitude': 'longitude',
    'scene.weather.lowCloudEnabled': 'lowCloudEnabled',
    'scene.weather.coverage': 'coverage',
    'scene.weather.baseHeight': 'baseHeight',
    'scene.weather.thickness': 'thickness',
    'scene.weather.density': 'density',
    'scene.weather.cloudScale': 'cloudScale',
    'scene.weather.detailErosion': 'detailErosion',
    'scene.weather.silverLining': 'silverLining',
    'scene.weather.raymarchSteps': 'raymarchSteps',
    'scene.weather.resolutionScale': 'resolutionScale',
    'scene.weather.cirrusEnabled': 'cirrusEnabled',
    'scene.weather.cirrusCoverage': 'cirrusCoverage',
    'scene.weather.cirrusHeight': 'cirrusHeight',
    'scene.weather.cirrusDensity': 'cirrusDensity',
    'scene.weather.cirrusScale': 'cirrusScale',
    'scene.weather.shadowEnabled': 'shadowEnabled',
    'scene.weather.shadowStrength': 'shadowStrength',
    'scene.weather.shadowSoftness': 'shadowSoftness',
    'scene.weather.windSpeed': 'windSpeed',
    'scene.weather.windAngleDeg': 'windAngleDeg',
    'scene.weather.turbidity': 'turbidity',
    'scene.weather.rayleigh': 'rayleigh',
    'scene.weather.mieCoefficient': 'mieCoefficient',
    'scene.weather.aerialPerspective': 'aerialPerspective',
    'scene.weather.starIntensity': 'starIntensity',
    'scene.weather.showTestStage': 'showTestStage',
    'scene.weather.showGrid': 'showGrid',
    'scene.weather.autoSyncLights': 'autoSyncLights'
};

class SceneProperty {
    data: any;
    editor: any;

    constructor(type: string, editor: any) {
        this.data = (data as any)[type];
        this.editor = editor;
    }

    init() {
        const backendLabel =
            this.editor.backendName === 'WebGPU' ? 'WebGPU · TSL' : `${this.editor.backendName} · TSL`;
        this.data['scene.weather.backend'].value = backendLabel;

        if (this.editor.weatherManager) {
            this.syncDataFromWeatherConfig();
            this.editor.weatherManager.setMetricsCallback((metrics: SunMetrics, timeOfDay: number) => {
                this.updateMetricsDisplay(metrics, timeOfDay);
            });
        }
    }

    private updateMetricsDisplay(metrics: SunMetrics, timeOfDay: number) {
        this.data['scene.weather.periodInfo'].value = `${metrics.formattedTime} · ${metrics.periodLabel}`;
        this.data['scene.weather.sunTimesInfo'].value = `${metrics.sunriseTime} / ${metrics.sunsetTime}`;
        this.data['scene.weather.dayNightInfo'].value = `昼 ${metrics.daylightDuration} · 夜 ${metrics.nightDuration}`;
        this.data['scene.weather.sunAngleInfo'].value = `高 ${metrics.sunAltitudeDeg}° · 方 ${metrics.sunAzimuthDeg}°`;

        if (this.editor.weatherManager?.config.autoPlayTime) {
            this.data['scene.weather.timeOfDay'].value = Number(timeOfDay.toFixed(2));
        }
    }

    private syncDataFromWeatherConfig() {
        const wm = this.editor.weatherManager;
        if (!wm) return;
        const cfg = wm.config;
        for (const [code, propKey] of Object.entries(WEATHER_KEY_MAP)) {
            if (this.data[code] && cfg[propKey] !== undefined) {
                this.data[code].value = cfg[propKey];
            }
        }
        this.data['scene.weather.preset'].value = cfg.preset;
    }

    private applyWeatherField(code: string, val: any) {
        if (code === 'scene.weather.exposure') {
            this.data[code].value = val;
            this.editor.renderer.toneMappingExposure = Number(val);
            return true;
        }

        if (code === 'scene.ambientLight.intensity.number') {
            this.data[code].value = val;
            if (this.editor.weatherManager) {
                this.editor.weatherManager.config.autoSyncLights = false;
                this.data['scene.weather.autoSyncLights'].value = false;
            }
            this.editor.ambientLight.intensity = Number(val);
            return true;
        }

        if (code === 'scene.hemisphereLight.intensity.number') {
            this.data[code].value = val;
            if (this.editor.weatherManager) {
                this.editor.weatherManager.config.autoSyncLights = false;
                this.data['scene.weather.autoSyncLights'].value = false;
            }
            this.editor.hemisphereLight.intensity = Number(val);
            return true;
        }

        const mappedKey = WEATHER_KEY_MAP[code];
        if (mappedKey && this.editor.weatherManager) {
            this.data[code].value = val;
            (this.editor.weatherManager.config as any)[mappedKey] = val;
            this.editor.weatherManager.syncImmediate();
            return true;
        }
        return false;
    }

    updateSelect(value: any, object3d: any) {
        if (object3d.code === 'scene.weather.preset' && this.editor.weatherManager) {
            this.editor.weatherManager.applyPreset(value as WeatherPresetKey);
            this.syncDataFromWeatherConfig();
        }
    }

    updateNumber(value: any, object3d: any) {
        if (this.applyWeatherField(object3d.code, value)) return;
    }

    updateSlider(value: any, object3d: any) {
        if (this.applyWeatherField(object3d.code, value)) return;
    }

    updateRadio(payload: any, object3d: any) {
        const boolVal = typeof payload === 'object' && payload !== null ? payload.value : Boolean(payload);
        if (this.applyWeatherField(object3d.code, boolVal)) return;
    }

    updateColor(value: any, object3d: any) {
        const color: any = transformColor(value);
        const rgbStr = `rgb(${color.r},${color.g},${color.b})`;
        const threeColor = new THREE.Color(rgbStr);

        if (object3d.code === 'scene.ambientLight.color.rgb') {
            this.data['scene.ambientLight.color.rgb'].value = rgbStr;
            this.data['scene.ambientLight.color.hex'].value = color.hex;
            if (this.editor.weatherManager) {
                this.editor.weatherManager.config.autoSyncLights = false;
                this.data['scene.weather.autoSyncLights'].value = false;
            }
            this.editor.ambientLight.color.copy(threeColor);
        } else if (object3d.code === 'scene.hemisphereLight.skyColor.rgb') {
            this.data['scene.hemisphereLight.skyColor.rgb'].value = rgbStr;
            this.data['scene.hemisphereLight.skyColor.hex'].value = color.hex;
            if (this.editor.weatherManager) {
                this.editor.weatherManager.config.autoSyncLights = false;
                this.data['scene.weather.autoSyncLights'].value = false;
            }
            this.editor.hemisphereLight.color.copy(threeColor);
        }
    }

    updateInput(value: string, object3d: any) {
        let hexInput = value.indexOf('#') < 0 ? `#${value}` : value;
        if (!HEX_REG.test(hexInput)) return;
        const color: any = transformColor(hexInput);
        const rgbStr = `rgb(${color.r},${color.g},${color.b})`;
        const threeColor = new THREE.Color(rgbStr);

        if (object3d.code === 'scene.ambientLight.color.hex') {
            this.data['scene.ambientLight.color.hex'].value = color.hex;
            this.data['scene.ambientLight.color.rgb'].value = rgbStr;
            this.editor.ambientLight.color.copy(threeColor);
        } else if (object3d.code === 'scene.hemisphereLight.skyColor.hex') {
            this.data['scene.hemisphereLight.skyColor.hex'].value = color.hex;
            this.data['scene.hemisphereLight.skyColor.rgb'].value = rgbStr;
            this.editor.hemisphereLight.color.copy(threeColor);
        }
    }

    updateUpload(_value: any, _object3d: any) {}
}

export default SceneProperty;
