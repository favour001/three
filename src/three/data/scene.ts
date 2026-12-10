import { reactive } from 'vue';
import { DEFAULT_WEATHER_CONFIG } from '@/three/weather/WeatherManager';

const cfg = DEFAULT_WEATHER_CONFIG;

const scene = reactive<Record<string, any>>({
    // --- WebGPU 天气系统总控 ---
    'scene.weather.preset': { value: cfg.preset },
    'scene.weather.backend': { value: 'WebGPU · TSL' },

    // --- 太阳与昼夜轨迹实时指标 ---
    'scene.weather.periodInfo': { value: '15:51 · 白昼日照' },
    'scene.weather.sunTimesInfo': { value: '04:50 / 19:01' },
    'scene.weather.dayNightInfo': { value: '昼 14h 11m / 夜 09h 49m' },
    'scene.weather.sunAngleInfo': { value: '高 41.2° / 方 258.4°' },

    // --- 太阳与昼夜参数 ---
    'scene.weather.timeOfDay': { value: cfg.timeOfDay },
    'scene.weather.autoPlayTime': { value: cfg.autoPlayTime },
    'scene.weather.timeSpeed': { value: cfg.timeSpeed },
    'scene.weather.dayOfYear': { value: cfg.dayOfYear },
    'scene.weather.latitude': { value: cfg.latitude },
    'scene.weather.longitude': { value: cfg.longitude },

    // --- 真·体积云 (低层) ---
    'scene.weather.lowCloudEnabled': { value: cfg.lowCloudEnabled },
    'scene.weather.coverage': { value: cfg.coverage },
    'scene.weather.baseHeight': { value: cfg.baseHeight },
    'scene.weather.thickness': { value: cfg.thickness },
    'scene.weather.density': { value: cfg.density },
    'scene.weather.cloudScale': { value: cfg.cloudScale },
    'scene.weather.detailErosion': { value: cfg.detailErosion },
    'scene.weather.silverLining': { value: cfg.silverLining },
    'scene.weather.raymarchSteps': { value: cfg.raymarchSteps },
    'scene.weather.resolutionScale': { value: cfg.resolutionScale },

    // --- 高层卷云 ---
    'scene.weather.cirrusEnabled': { value: cfg.cirrusEnabled },
    'scene.weather.cirrusCoverage': { value: cfg.cirrusCoverage },
    'scene.weather.cirrusHeight': { value: cfg.cirrusHeight },
    'scene.weather.cirrusDensity': { value: cfg.cirrusDensity },
    'scene.weather.cirrusScale': { value: cfg.cirrusScale },

    // --- 动态云影与高空风场 ---
    'scene.weather.shadowEnabled': { value: cfg.shadowEnabled },
    'scene.weather.shadowStrength': { value: cfg.shadowStrength },
    'scene.weather.shadowSoftness': { value: cfg.shadowSoftness },
    'scene.weather.windSpeed': { value: cfg.windSpeed },
    'scene.weather.windAngleDeg': { value: cfg.windAngleDeg },

    // --- 物理大气与夜晚星空 ---
    'scene.weather.turbidity': { value: cfg.turbidity },
    'scene.weather.rayleigh': { value: cfg.rayleigh },
    'scene.weather.mieCoefficient': { value: cfg.mieCoefficient },
    'scene.weather.aerialPerspective': { value: cfg.aerialPerspective },
    'scene.weather.starIntensity': { value: cfg.starIntensity },

    // --- 场景与环境光照 ---
    'scene.weather.showTestStage': { value: cfg.showTestStage },
    'scene.weather.showGrid': { value: cfg.showGrid },
    'scene.weather.autoSyncLights': { value: cfg.autoSyncLights },
    'scene.weather.exposure': { value: 1.02 },

    // --- 保留框架原有场景配置项 ---
    'scene.backgroudColor.rgba': { value: 'rgba(45,46,50,1)' },
    'scene.backgroudColor.hex': { value: '2D2E32', _value: '2D2E32' },
    'scene.backgroudColor.opacity': { value: 100 },
    'scene.hdri': {
        image: { value: '' },
        texture: { value: '' }
    },
    'scene.hdriRotate.rotateY': { value: 0 },
    'scene.ambientLight.color.rgb': { value: 'rgb(210,210,210)' },
    'scene.ambientLight.color.hex': { value: 'D2D2D2' },
    'scene.ambientLight.intensity.number': { value: 0.42 },
    'scene.hemisphereLight.skyColor.rgb': { value: 'rgb(139,182,235)' },
    'scene.hemisphereLight.skyColor.hex': { value: '8BB6EB' },
    'scene.hemisphereLight.groundColor.rgb': { value: 'rgb(71,86,107)' },
    'scene.hemisphereLight.groundColor.hex': { value: '47566B' },
    'scene.hemisphereLight.intensity.number': { value: 0.9 },
    'scene.fog.useBG': { value: false },
    'scene.fog.color.rgb': { value: 'rgb(255,255,255)' },
    'scene.fog.color.hex': { value: 'FFFFFF' },
    'scene.fog.near.number': { value: 0 },
    'scene.fog.far.number': { value: 2000 }
});

export { scene };
