import * as THREE from 'three';

function camera(width: number, height: number): THREE.PerspectiveCamera {
    const fov = 56;
    const near = 1.0;
    const far = 80000;
    const aspect = width / Math.max(1, height);
    const cam = new THREE.PerspectiveCamera(fov, aspect, near, far);
    cam.position.set(-95, 22, 125);
    cam.lookAt(8, 46, 0);
    cam.name = '默认相机';
    return cam;
}

export default camera;
