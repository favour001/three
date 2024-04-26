import * as THREE from "three";
function hemisphereLight(){
    const color = new THREE.Color(0xD2D2D2)
    const backgroundColor = new THREE.Color(0x828282)
    const intensity = 0.75;
    const hemisphereLight:THREE.HemisphereLight = new THREE.HemisphereLight(color,backgroundColor,intensity);
    return hemisphereLight
}

export default hemisphereLight;