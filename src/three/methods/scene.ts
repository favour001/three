import * as THREE from 'three';
//场景
const scene = function (){
    const scene = new THREE.Scene();
    scene.castShadow = true
    scene.receiveShadow = true
    return scene;
}

export default scene