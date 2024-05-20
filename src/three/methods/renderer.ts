import * as THREE from "three";
import WebGL from 'three/examples/jsm/capabilities/WebGL.js'

const renderer = function (){
    if ( WebGL.isWebGLAvailable() === false ) {

        const warning = WebGL.getWebGLErrorMessage();
        document.getElementById( 'app' ).appendChild( warning );

    }
    let renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio( window.devicePixelRatio );
    renderer.autoClear = false;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // default THREE.PCFShadowMap
    return renderer
}

export default renderer