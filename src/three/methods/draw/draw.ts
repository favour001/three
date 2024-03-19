import * as THREE from 'three'
import Raycaster from '../raycaster/raycaster.ts'
import global from "@/utils/global.ts";
class Draw{
    raycaster = new Raycaster()
    getIntersects(event){
        return this.raycaster.getIntersectsOfPlane(event,window,global.camera)
    }

    onMouseDown(){


    }

    onMouseMove(){

    }
}

export default Draw;