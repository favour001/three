import {RoundedBoxBufferGeometry} from "@/three/methods/RoundedBoxBufferGeometry.js";

class Cube {
    private _roundedBoxGeometry:any;
    private _roundedBoxMaterial:any;
    private _roundedBox:any;
    private _name:string;
    private _width:number;
    private _height:number;
    private _depth:number;
    private _widthSegments:number;
    private _heightSegments:number;
    private _depthSegments:number;
    private _cornerRadius:number;
    private _cornerSegments:number;

    constructor() {
        this._width = 10;
        this._height = 10;
        this._depth = 10;
        this._widthSegments = 1;
        this._heightSegments = 1;
        this._depthSegments = 1;
        this._cornerRadius = 2;
        this._cornerSegments = 5;
        this._name = "";
    }

    create(randomnum:number, THREE:any){
        this._name = `cube_${randomnum}`
        this._roundedBoxGeometry = new RoundedBoxBufferGeometry(this._width, this._height, this._depth,this._widthSegments,this._heightSegments,this._depthSegments,this._cornerRadius,this._cornerSegments)

        this._roundedBoxMaterial = new THREE.MeshStandardMaterial({
            color: 0x54545b,
            shadowSide:THREE.DoubleSide
        });
        this._roundedBox = new THREE.Mesh(this._roundedBoxGeometry, this._roundedBoxMaterial);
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