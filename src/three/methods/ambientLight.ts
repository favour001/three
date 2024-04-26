import * as THREE from "three";

function ambientLight(){
    const color = new THREE.Color(0xD2D2D2)
    const intensity = 0.75
    const ambientLight = new THREE.AmbientLight(color,intensity)
    return ambientLight
}

export default ambientLight;