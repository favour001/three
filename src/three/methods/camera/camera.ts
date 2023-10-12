import * as THREE from 'three';
// let box = document.getElementById("box");
// console.log(box)
// let width = box?.offsetWidth as number;
// let height = box?.offsetHeight as number;
// let fov = 75;
// let aspect = width / height;
// let near = 1;
// let far = 10000;
// let camera = new THREE.PerspectiveCamera(fov,aspect,near,far);

class MICamera{

    private _width:number;
    private _height:number;
    private _aspect:number;
    private _fov:number;
    private near:number;
    private _far:number;
    private _camera:any;

    constructor(width?:number,height?:number,fov?:number,far?:number) {
        this._width = width || this.width;
        this._height = height || this.height;
        this._aspect = this._width / this._height;
        this._fov = fov || this.fov;
        this.near = 1;
        this._far = far || this.far;
        this._camera = ''
    }

    get width():number{
        return this._width;
    }

    set width(width:number){
        this._width = width;
    }

    get height():number{
        return this._height;
    }

    set height(height:number){
        this._height = height;
    }

    get aspect():number{
        return this._aspect;
    }

    set aspect(aspect:number){
        this._aspect = aspect;
    }

    get camera():any{
        return this._camera;
    }

    get fov():number{
        return this._fov;
    }

    set fov(fov:number){
        this._fov = fov;
    }

    get far():number{
        return this._far;
    }

    set far(far:number){
        this._far = far;
    }


    create(){
        /*
         * 实例化一个透视投影相机对象
         * @params fov 相机竖直方向视野角度
         * @params aspect 画布的宽高比
         * @params near 近裁界面
         * @params far  远裁截面
         */
        this._camera = new THREE.PerspectiveCamera(this.fov,this._aspect,this.near,this.far);

        //相机在Three.js三维坐标系中的位置
        // 根据需要设置相机位置具体值
        this._camera.position.set(30, 30, 30);

        //相机观察目标指向Threejs 3D空间中某个位置
        this._camera.lookAt(0, 0, 0); //坐标原点

    }

    update(){
        this._camera.aspect = this._aspect
        this._camera.updateProjectionMatrix()
    }
}

export default MICamera;