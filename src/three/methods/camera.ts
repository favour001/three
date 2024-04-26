import * as THREE from 'three';
function camera(width:number,height:number){
    const fov:number = 45;
    const near = 0.1
    const far:number = 10000;
    const aspect = width / height;
    const position = new THREE.Vector3(50,50,50)
    const camera = new THREE.PerspectiveCamera(fov,aspect,near,far)
    camera.position.copy(position)
    camera.lookAt(0, 0, 0)
    camera.name = '默认相机'
    return camera
}

export default camera;