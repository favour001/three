import * as THREE from "three";

function viewRenderer(){
    const viewRenderer = new THREE.WebGLRenderer( { alpha: true, antialias: true } );
    viewRenderer.setPixelRatio( window.devicePixelRatio );
    viewRenderer.setSize(72,72)
    return viewRenderer
}

export default viewRenderer