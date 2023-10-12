class Sprite{
    private _spriteMaterial:any;
    private _sprite:any;
    private _name:string;

    constructor() {
        this._name = ""
    }

    create(randomnum:number,THREE:any){
        this._name = `sprite_${randomnum}`

        //创建精灵材质
        this._spriteMaterial = new THREE.SpriteMaterial({
            color:0xffffff
        })
        //创建精灵
        this._sprite = new THREE.Sprite(this._spriteMaterial);
        this._sprite.scale.set(1, 1, 1);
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

