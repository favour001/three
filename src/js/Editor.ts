import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import Stats from 'three/examples/jsm/libs/stats.module.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

// 系统组件
import renderer from '@/three/methods/renderer';
import scene from '@/three/methods/scene';
import camera from '@/three/methods/camera.ts';
import transform from '@/three/methods/transform.ts';
import view from '@/three/methods/view.ts';
import hemisphereLight from '@/three/methods/hemisphereLight.ts';
import ambientLight from '@/three/methods/ambientLight.ts';
import viewRenderer from '@/three/methods/viewRenderer.ts';

// WebGPU 天气与体积云系统
import { WeatherManager } from '@/three/weather/WeatherManager';

class Editor {
    container: HTMLElement;
    viewContainer: HTMLElement;
    renderer: WebGPURenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    orbitControl: OrbitControls;
    hemisphereLight: THREE.HemisphereLight;
    ambientLight: THREE.AmbientLight;
    clock: THREE.Clock;
    viewRenderer: THREE.WebGLRenderer;
    stats: Stats;
    view: any;
    transform: any;
    weatherManager!: WeatherManager;
    backendName: string = 'WebGPU';

    constructor(container: HTMLElement, viewContainer: HTMLElement) {
        this.container = container;
        this.viewContainer = viewContainer;
        this.renderer = renderer();
        this.scene = scene();
        this.camera = camera(container.offsetWidth, container.offsetHeight);

        this.orbitControl = new OrbitControls(this.camera, this.renderer.domElement);
        this.orbitControl.enableDamping = true;
        this.orbitControl.dampingFactor = 0.06;
        this.orbitControl.maxDistance = 6500;
        this.orbitControl.minDistance = 8;
        this.orbitControl.maxPolarAngle = Math.PI * 0.495;
        this.orbitControl.target.set(8, 46, 0);
        this.orbitControl.update();

        this.transform = transform(this.renderer, this.camera, this.orbitControl);
        this.viewRenderer = viewRenderer();
        this.view = view(this.viewRenderer, this.camera, viewContainer);
        this.stats = new Stats();
        this.hemisphereLight = hemisphereLight();
        this.ambientLight = ambientLight();
        this.clock = new THREE.Clock();
    }

    async init(): Promise<void> {
        const width = Math.max(1, this.container.offsetWidth);
        const height = Math.max(1, this.container.offsetHeight);
        this.renderer.setSize(width, height);

        await this.renderer.init();

        const isWebGPUBackend = Boolean((this.renderer as any).backend?.isWebGPUBackend);
        this.backendName = isWebGPUBackend ? 'WebGPU' : 'WebGL2 Fallback';

        this.scene.add(this.transform);
        this.scene.add(this.ambientLight);
        this.scene.add(this.hemisphereLight);

        // 初始化 WebGPU 真·体积云 + 高层卷云 + 太阳昼夜轨迹 + 云影 + 智慧城市系统
        this.weatherManager = new WeatherManager(
            this.renderer,
            this.scene,
            this.camera,
            this.ambientLight,
            this.hemisphereLight
        );

        // Place FPS Stats cleanly near bottom-left so it doesn't collide with left tree panel
        this.stats.domElement.style.position = 'absolute';
        this.stats.domElement.style.left = '262px';
        this.stats.domElement.style.top = 'auto';
        this.stats.domElement.style.bottom = '16px';
        this.stats.domElement.style.zIndex = '6';

        this.container.appendChild(this.renderer.domElement);
        this.viewContainer.appendChild(this.viewRenderer.domElement);
        this.container.appendChild(this.stats.domElement);

        window.addEventListener('resize', () => {
            const w = Math.max(1, this.container?.offsetWidth || window.innerWidth);
            const h = Math.max(1, this.container?.offsetHeight || window.innerHeight);
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
        });

        this.renderer.setAnimationLoop(this.animate.bind(this));
    }

    load(): void {
        const loader = new GLTFLoader();
        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath('./draco/');
        loader.setDRACOLoader(dracoLoader);
        loader.load('../../public/LittlestTokyo.glb', (gltf: any) => {
            const model = gltf.scene;
            gltf.scene.traverse((obj: any) => {
                if (obj.isMesh) {
                    obj.castShadow = true;
                    obj.receiveShadow = true;
                }
            });
            model.position.set(0, 2, 0);
            model.scale.set(0.01, 0.01, 0.01);
            this.scene.add(model);
        });
    }

    animate(): void {
        this.orbitControl.update();
        this.view.center.copy(this.orbitControl.target);
        const delta = this.clock.getDelta();

        if (this.view.animating) {
            this.view.update(delta);
        }

        if (this.weatherManager) {
            this.weatherManager.update(delta);
        }

        this.render();
    }

    render(): void {
        if (this.weatherManager) {
            this.weatherManager.render();
        } else {
            this.renderer.render(this.scene, this.camera);
        }

        this.stats.update();
        this.view.render(this.viewRenderer);
    }
}

export default Editor;
