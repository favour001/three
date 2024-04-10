import * as THREE from 'three';
class Camera{

    private _width:number = 0;
    private _height:number = 0;
    private _aspect:number = 0;
    private _fov:number = 0;
    private near:number = 0.1;
    private _far:number = 0;
    private _camera:any;
    name = '默认相机'
    position = new THREE.Vector3(100,100,100)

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


    create(width?:number,height?:number,fov?:number,far?:number){
        this._width = width || this.width;
        this._height = height || this.height;
        this._aspect = this._width / this._height;
        this._fov = fov || this.fov;
        this._far = far || this.far;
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
        this._camera.position.copy(this.position);

        //相机观察目标指向Threejs 3D空间中某个位置
        this._camera.lookAt(0, 0, 0); //坐标原点

        this.setName();

        return this._camera
    }

    setName(){
        this._camera.name = this.name
    }

    enableCamera(){
        this._camera.enablePan = true
        this._camera.enableRotate = true
        this._camera.enableZoom = true
    }

    disableCamera(){
        console.log(this._camera)
        this._camera.enablePan = false
        this._camera.enableRotate = false
        this._camera.enableZoom = false
    }

    update(){
        this._camera.aspect = this._aspect
        this._camera.updateProjectionMatrix()
    }
}

export default Camera;