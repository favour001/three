import { SkyShader } from './SkyShader';
import * as THREE from 'three';
import { default as CSM } from 'three-csm';
import SunCalc from 'suncalc'
export class Sky extends THREE.Object3D
{
    public updateOrder: number = 5;

    public sunPosition: THREE.Vector3 = new THREE.Vector3();
    public csm: CSM;

    set theta(value: number) {
        this._theta = value;
        this.refreshSunPosition();
    }

    set phi(value: number) {
        this._phi = value;
        this.refreshSunPosition();
        this.refreshHemiIntensity();
    }

    private _phi: number = 50;
    private _theta: number = 145;

    private hemiLight: THREE.HemisphereLight;
    private maxHemiIntensity: number = 0.9;
    private minHemiIntensity: number = 0.3;

    private skyMesh: THREE.Mesh;
    private skyMaterial: THREE.ShaderMaterial;

    private world;

    private sunDistance;

    constructor(world)
    {
        super();

        this.world = world;

        // Sky material
        this.skyMaterial = new THREE.ShaderMaterial({
            uniforms: THREE.UniformsUtils.clone(SkyShader.uniforms),
            fragmentShader: SkyShader.fragmentShader,
            vertexShader: SkyShader.vertexShader,
            side: THREE.BackSide
        });

        // Mesh
        this.skyMesh = new THREE.Mesh(
            new THREE.SphereBufferGeometry(1000, 24, 12),
            this.skyMaterial
        );
        this.attach(this.skyMesh);

        // Ambient light
        this.hemiLight = new THREE.HemisphereLight( 0xffffff, 0xffffff, 1.0 );
        this.refreshHemiIntensity();
        this.hemiLight.color.setHSL( 0.59, 0.4, 0.6 );
        this.hemiLight.groundColor.setHSL( 0.095, 0.2, 0.75 );
        this.hemiLight.position.set( 0, 50, 0 );
        this.world.scene.add( this.hemiLight );

        this.sunDistance = 200;
        // CSM
        // New version
        // let splitsCallback = (amount, near, far, target) =>
        // {
        // 	for (let i = amount - 1; i >= 0; i--)
        // 	{
        // 		target.push(Math.pow(1 / 3, i));
        // 	}
        // };

        // Legacy
        let splitsCallback = (amount, near, far) =>
        {
            let arr = [];

            for (let i = amount - 1; i >= 0; i--)
            {
                arr.push(Math.pow(1 / 4, i));
            }

            return arr;
        };

        this.csm = new CSM({
            fov: 80,
            far: 250,	// maxFar
            lightIntensity: 2.5,
            cascades: 3,
            shadowMapSize: 2048,
            camera: world.camera,
            parent: world.scene,
            mode: 'custom',
            customSplitsCallback: splitsCallback
        });
        this.csm.fade = true;

        this.refreshSunPosition();

        world.scene.add(this);
        // world.registerUpdatable(this);
    }

    public update(timeScale: number): void
    {
        this.position.copy(this.world.camera.position);
        this.refreshSunPosition();

        this.csm.update(this.world.camera.matrix);
        this.csm.lightDirection = new THREE.Vector3(-this.sunPosition.x, -this.sunPosition.y, -this.sunPosition.z).normalize();
    }

    public locationUpdate(): void {
        const sunPos = [];
        const pos = SunCalc.getPosition(this.now, this.latitude, this.longitude);
        sunPos.push(Object.assign({
            now: true,
            relative: 0,
            h: this.now.getHours(),
        }, pos))
        return sunPos;
    }

    public updateLocalSunPosition(): void{
        let [now] = this.locationUpdate()
        const h = Math.sin(now.altitude) * this.sunDistance;
        const r = Math.cos(now.altitude) * this.sunDistance;
        const bearing = now.azimuth - Math.PI / 2;
        const x = Math.cos(bearing) * r;
        const y = Math.sin(bearing) * r;
        return { x, h, y }
    }

    public refreshSunPosition(): void
    {

        let { x, h, y } = this.updateLocalSunPosition()

        this.sunPosition.set( x, h, y )

        this.skyMaterial.uniforms.sunPosition.value.copy(this.sunPosition);
        this.skyMaterial.uniforms.cameraPos.value.copy(this.world.camera.position);
    }

    public refreshHemiIntensity(): void
    {
        this.hemiLight.intensity = this.minHemiIntensity + Math.pow(1 - (Math.abs(this._phi - 90) / 90), 0.25) * (this.maxHemiIntensity - this.minHemiIntensity);
    }
}