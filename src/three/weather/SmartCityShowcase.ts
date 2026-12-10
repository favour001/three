import {
    BoxGeometry,
    Color,
    DoubleSide,
    Group,
    Mesh,
    MeshStandardMaterial,
    NodeMaterial,
    PlaneGeometry
} from 'three/webgpu';
import {
    Fn,
    abs,
    cameraPosition,
    exp,
    fract,
    fwidth,
    length,
    min,
    mix,
    positionWorld,
    smoothstep,
    sub,
    vec3,
    vec4
} from 'three/tsl';

/**
 * Minimalist Test Stage: A single Ground Plane + a single Cube (+ optional WebGPU coordinate grid)
 * to cleanly observe Sun/Moon day-night shadows, 3D Volumetric Clouds, High Cirrus, and Cloud Shadows.
 */
export class SmartCityShowcase {
    public readonly stageGroup: Group;
    public readonly groundMesh: Mesh;
    public readonly cubeMesh: Mesh;
    public readonly gridMesh: Mesh;

    private readonly _disposables: Array<{ dispose: () => void }> = [];

    constructor() {
        this.stageGroup = new Group();
        this.stageGroup.name = 'Minimal_Plane_And_Cube_Stage';
        this.stageGroup.userData = { isSystem: true };

        // 1. Expansive 50km x 50km Ground Plane (receives both Cube shadow and Volumetric Cloud Shadows)
        const planeGeo = new PlaneGeometry(50000, 50000, 1, 1);
        planeGeo.rotateX(-Math.PI / 2);
        const planeMat = new MeshStandardMaterial({
            color: new Color(0x889099),
            roughness: 0.86,
            metalness: 0.04
        });

        this.groundMesh = new Mesh(planeGeo, planeMat);
        this.groundMesh.name = '地面平面';
        this.groundMesh.receiveShadow = true;
        this.groundMesh.userData = { isSystem: true };
        this.stageGroup.add(this.groundMesh);

        // 2. Single Cube resting on the plane
        const cubeSize = 30;
        const cubeGeo = new BoxGeometry(cubeSize, cubeSize, cubeSize);
        const cubeMat = new MeshStandardMaterial({
            color: new Color(0xe4e9f0),
            roughness: 0.42,
            metalness: 0.08
        });
        this.cubeMesh = new Mesh(cubeGeo, cubeMat);
        this.cubeMesh.name = '测试立方体';
        this.cubeMesh.position.set(0, cubeSize * 0.5, 0);
        this.cubeMesh.castShadow = true;
        this.cubeMesh.receiveShadow = true;
        this.cubeMesh.userData = { isSystem: true };
        this.stageGroup.add(this.cubeMesh);

        this._disposables.push(planeGeo, planeMat, cubeGeo, cubeMat);

        // 3. Optional WebGPU TSL Coordinate Grid
        this.gridMesh = this.buildWebGPUGrid();
        this.gridMesh.visible = false;
    }

    private buildWebGPUGrid(): Mesh {
        const geo = new PlaneGeometry(4000, 4000, 1, 1);
        geo.rotateX(-Math.PI / 2);

        const mat = new NodeMaterial();
        mat.transparent = true;
        mat.depthWrite = false;
        mat.side = DoubleSide;

        mat.fragmentNode = Fn(() => {
            const coord = positionWorld.xz;

            const d10 = fwidth(coord.div(10.0));
            const g10 = abs(fract(coord.div(10.0).sub(0.5)).sub(0.5)).div(d10);
            const line10 = sub(1.0, min(min(g10.x, g10.y), 1.0));

            const d100 = fwidth(coord.div(100.0));
            const g100 = abs(fract(coord.div(100.0).sub(0.5)).sub(0.5)).div(d100);
            const line100 = sub(1.0, min(min(g100.x, g100.y), 1.0));

            const dist = length(positionWorld.xz.sub(cameraPosition.xz));
            const fade = exp(dist.mul(-0.0018));

            const axisX = sub(1.0, smoothstep(0.0, 0.45, abs(positionWorld.z)));
            const axisZ = sub(1.0, smoothstep(0.0, 0.45, abs(positionWorld.x)));

            const baseCol = mix(vec3(0.35, 0.39, 0.45), vec3(0.65, 0.72, 0.82), line100).toVar();
            baseCol.assign(mix(baseCol, vec3(0.95, 0.35, 0.35), axisX));
            baseCol.assign(mix(baseCol, vec3(0.22, 0.58, 1.0), axisZ));

            const alpha = min(1.0, line10.mul(0.22).add(line100.mul(0.5))).mul(fade);
            return vec4(baseCol, alpha);
        })();

        const mesh = new Mesh(geo, mat);
        mesh.position.y = 0.08;
        mesh.name = 'WebGPU_InfiniteGrid';
        mesh.userData = { isSystem: true };
        this._disposables.push(geo, mat);
        return mesh;
    }

    public dispose(): void {
        for (const item of this._disposables) {
            item.dispose();
        }
        this._disposables.length = 0;
    }
}
