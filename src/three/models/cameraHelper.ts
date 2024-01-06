import * as THREE from 'three';
class CameraHelper{
    private _cameraHelper:any;
    constructor() {
        this._cameraHelper = ''
    }
    create(){
        const camera = new THREE.PerspectiveCamera(75,window.innerWidth / window.innerHeight,0.1,1000);
        this._cameraHelper = new THREE.CameraHelper(camera);
        return this._cameraHelper
    }
    reset(){
        this._cameraHelper = ''
    }
}

export default CameraHelper