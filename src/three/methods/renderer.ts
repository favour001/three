import {
    ACESFilmicToneMapping,
    PCFSoftShadowMap,
    WebGPURenderer
} from 'three/webgpu';

const renderer = function (): WebGPURenderer {
    const gpuRenderer = new WebGPURenderer({
        antialias: true,
        powerPreference: 'high-performance'
    });
    gpuRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    gpuRenderer.shadowMap.enabled = true;
    gpuRenderer.shadowMap.type = PCFSoftShadowMap;
    gpuRenderer.toneMapping = ACESFilmicToneMapping;
    gpuRenderer.toneMappingExposure = 1.02;
    return gpuRenderer;
};

export default renderer;
