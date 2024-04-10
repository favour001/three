import * as THREE from "three";
import global from "@/utils/global.ts";

class HemisphereLight{
    color = new THREE.Color(0xD2D2D2);
    backgroundColor = new THREE.Color(0x828282)
    intensity = 0.75
    hemisphereLight: THREE.HemisphereLight
    create(){
        this.hemisphereLight = new THREE.HemisphereLight(this.color,this.backgroundColor,this.intensity);
    }

    destroy(){

        this.ambientLight.dispose()
        global.hemisphereLight = ''
    }
}

export default HemisphereLight;