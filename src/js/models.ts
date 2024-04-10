import Sprite from "@/three/models/sprite.ts";
import Cube from "@/three/models/cube.ts";
import CameraHelper from '@/three/models/cameraHelper.ts';
// import { mdiCubeOutline, mdiSquare, mdiVectorPolyline, mdiCamera  } from '@mdi/js'

let models:any = {
    'sprite':{
        name:'精灵',
        icon:'square',
        f:Sprite
    },
    'beziercurve':{
        name:'贝塞尔曲线',
        icon:'beziercurve',
        f:() => {}
    },
    'cube':{
        name:'立方体',
        icon:'cube',
        f:Cube
    },
    'cameraHelper':{
        name:'相机',
        icon:'camera',
        f:CameraHelper
    }
}

export default models;