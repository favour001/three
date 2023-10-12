import {createBoxWithRoundedEdges} from "@/utils/util.js";

class Cube {
    private _roundedBoxGeometry:any;
    private _roundedBoxMaterial:any;
    private _roundedBox:any;
    private _name:string;
    private _width:number;
    private _height:number;
    private _depth:number;
    private _radius:number;
    private _smoothness:number;

    constructor() {
        this._width = 1;
        this._height = 1;
        this._depth = 1;
        this._radius = 0.1;
        this._smoothness = 3;
        this._name = "";
    }

    create(randomnum:number, THREE:any){
        this._name = `cube_${randomnum}`
        this._roundedBoxGeometry = createBoxWithRoundedEdges(this._width, this._height, this._depth, this._radius, this._smoothness);
        this._roundedBoxGeometry.computeVertexNormals();
        this._roundedBoxGeometry.translate(0, 0, 0);

        this._roundedBoxMaterial = new THREE.MeshLambertMaterial({
            color: 0x54545b
        });
        this._roundedBox = new THREE.Mesh(this._roundedBoxGeometry, this._roundedBoxMaterial.clone());
        this._roundedBox.name = this._name;
        return this._roundedBox;
    }

    reset() {
        this._name = "";
        this._roundedBoxGeometry = null;
        this._roundedBoxMaterial = null;
        this._roundedBox = null;
    }

}
export default Cube;