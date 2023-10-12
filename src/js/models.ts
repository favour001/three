import Sprite from "@/three/models/sprite.ts";
import Cube from "@/three/models/cube.ts";

let models:any = {
    'sprite':{
        name:'精灵',
        f:Sprite
    },
    'beziercurve':{
        name:'贝塞尔曲线',
        f:() => {}
    },
    'cube':{
        name:'立方体',
        f:Cube
    }
}

export default models;