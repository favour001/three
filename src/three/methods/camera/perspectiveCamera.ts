import * as THREE from 'three';
class PerspectiveCamera{
    private position = new THREE.Vector3(100,100,100)
    constructor() {
        this.name = '透视相机'
    }

    create(width,height){
        const camera = new THREE.PerspectiveCamera( 45, width / height, 70, 1000 );


        const helper = new THREE.CameraHelper( camera );
        helper.position.set(100,100,100)
        helper.name = this.name
        return helper
    }
}

export default PerspectiveCamera