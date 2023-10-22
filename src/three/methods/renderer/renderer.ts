import * as THREE from "three";

const renderer = new THREE.WebGLRenderer( { alpha: true, antialias: true } );

renderer.setClearColor(0x2d2e32,1)

export default renderer;