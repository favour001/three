class Sprite{
    private _spriteMaterial:any;
    private _planeGeometry:any;
    private _sprite:any;
    private _name:string;

    constructor() {
        this._name = ""
    }

    create(randomnum:number,THREE:any){
        this._name = `sprite_${randomnum}`

        this._planeGeometry = new THREE.PlaneGeometry(25,25,1,1)
        //创建精灵材质
        this._spriteMaterial = new THREE.SpriteMaterial({
            color:0xffffff
        })
        //创建精灵
        this._sprite = new THREE.Sprite(this._spriteMaterial);
        this._sprite.geometry = this._planeGeometry;
        this._sprite.name = this._name;
        return this._sprite
    }

    reset(){
        this._name = '';
        this._spriteMaterial = null ;
        this._sprite = null;
    }
}

export default Sprite;

