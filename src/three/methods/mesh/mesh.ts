import * as THREE from 'three';

class MIMesh{
    private _geometry:any;
    private _material:any;
    private mesh:any

    constructor(geometry:any, material:any){
        this._geometry = geometry;
        this._material = material;
        this.mesh = ""
    }
    init(){
        this.mesh = new THREE.Mesh(this._geometry, this._material);
        return this.mesh;
    }
}

export default MIMesh;